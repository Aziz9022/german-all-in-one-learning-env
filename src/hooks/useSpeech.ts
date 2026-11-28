import { useCallback, useEffect, useRef, useState } from 'react';
import type { AudioPreferences, SpeechQueueItem, SpeechRate, SpeechStatus } from '../types/book';
import {
  chunkTextForSpeech,
  filterGermanVoices,
  isSpeechSupported,
  selectGermanVoice,
} from '../utils/speech';
import { loadAudioPrefs, saveAudioPrefs } from '../utils/storage';

export interface SpeechControllerState {
  supported: boolean;
  germanVoices: SpeechSynthesisVoice[];
  selectedVoice: SpeechSynthesisVoice | null;
  prefs: AudioPreferences;
  status: SpeechStatus;
  activeSegmentId: string | null;
  activeText: string | null;
  activeSpeaker: string | null;
  queueIndex: number;
  queueLength: number;
  warning: string | null;
  speakItem: (text: string, options?: { segId?: string | null; rateOverride?: SpeechRate }) => void;
  speakSequence: (items: SpeechQueueItem[], rateOverride?: SpeechRate) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  replay: () => void;
  setRate: (rate: SpeechRate) => void;
  setVoiceURI: (voiceURI: string) => void;
  replacePrefs: (next: AudioPreferences) => void;
  clearWarning: () => void;
}

export function useSpeech(): SpeechControllerState {
  const supported = isSpeechSupported();
  const [germanVoices, setGermanVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [prefs, setPrefs] = useState<AudioPreferences>(loadAudioPrefs);
  const [status, setStatus] = useState<SpeechStatus>('idle');
  const [activeSegmentId, setActiveSegmentId] = useState<string | null>(null);
  const [activeText, setActiveText] = useState<string | null>(null);
  const [activeSpeaker, setActiveSpeaker] = useState<string | null>(null);
  const [queueIndex, setQueueIndex] = useState(0);
  const [queueLength, setQueueLength] = useState(0);
  const [warning, setWarning] = useState<string | null>(null);

  const runIdRef = useRef(0);
  const lastPlaybackRef = useRef<{ items: SpeechQueueItem[]; rate?: SpeechRate } | null>(null);

  // Detect available German voices (handles async voiceschanged event)
  useEffect(() => {
    if (!supported) {
      setWarning('Speech synthesis is not supported in this browser.');
      return;
    }

    const syncVoices = () => {
      const all = window.speechSynthesis.getVoices();
      const de = filterGermanVoices(all);
      setGermanVoices(de);
      if (all.length > 0 && de.length === 0) {
        setWarning(
          'No German (de-DE) voice was detected in this browser. Install a German voice in your system settings; English voices are not used for German audio.',
        );
      } else if (de.length > 0) {
        setWarning(null);
      }
    };

    syncVoices();
    window.speechSynthesis.addEventListener('voiceschanged', syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', syncVoices);
    };
  }, [supported]);

  useEffect(() => {
    saveAudioPrefs(prefs);
  }, [prefs]);

  const selectedVoice = selectGermanVoice(germanVoices, prefs.voiceURI);

  const stop = useCallback(() => {
    runIdRef.current += 1;
    if (supported) {
      window.speechSynthesis.cancel();
    }
    setStatus('idle');
    setActiveSegmentId(null);
    setActiveText(null);
    setActiveSpeaker(null);
    setQueueIndex(0);
    setQueueLength(0);
  }, [supported]);

  // Cancel speech cleanly on unmount
  useEffect(() => {
    return () => {
      if (isSpeechSupported()) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const playSequenceInternal = useCallback(
    (items: SpeechQueueItem[], rateOverride?: SpeechRate) => {
      if (!supported) {
        setWarning('Speech synthesis is not supported in this browser.');
        return;
      }

      const freshGerman = filterGermanVoices(window.speechSynthesis.getVoices());
      if (freshGerman.length > 0 && germanVoices.length === 0) {
        setGermanVoices(freshGerman);
      }
      const voice = selectGermanVoice(
        freshGerman.length > 0 ? freshGerman : germanVoices,
        prefs.voiceURI,
      );

      // Strictly refuse to silently fall back to an English voice
      if (!voice) {
        setWarning(
          'Cannot play German audio: no German (de-DE) voice is available in this browser.',
        );
        return;
      }

      const cleanItems = items.filter((it) => it.text.trim().length > 0);
      if (cleanItems.length === 0) return;

      lastPlaybackRef.current = { items: cleanItems, rate: rateOverride };

      // Prevent overlapping playback
      runIdRef.current += 1;
      const myRunId = runIdRef.current;
      window.speechSynthesis.cancel();

      const rateToUse = rateOverride ?? prefs.rate;
      setWarning(null);
      setStatus('playing');
      setQueueLength(cleanItems.length);

      // Flatten items into safe chunked utterances while preserving item boundaries
      const utterancePlan: Array<{
        chunk: string;
        itemIdx: number;
        item: SpeechQueueItem;
      }> = [];
      cleanItems.forEach((item, idx) => {
        const chunks = chunkTextForSpeech(item.text);
        for (const chunk of chunks) {
          utterancePlan.push({ chunk, itemIdx: idx, item });
        }
      });

      if (utterancePlan.length === 0) {
        setStatus('idle');
        return;
      }

      const speakAt = (planIdx: number) => {
        if (runIdRef.current !== myRunId) return;
        if (planIdx >= utterancePlan.length) {
          setStatus('idle');
          setActiveSegmentId(null);
          setActiveText(null);
          setActiveSpeaker(null);
          setQueueIndex(0);
          setQueueLength(0);
          return;
        }

        const step = utterancePlan[planIdx];
        setQueueIndex(step.itemIdx + 1);
        setActiveSegmentId(step.item.segId ?? null);
        setActiveText(step.item.text);
        setActiveSpeaker(step.item.speaker ?? null);

        const utt = new SpeechSynthesisUtterance(step.chunk);
        utt.voice = voice;
        utt.lang = voice.lang || 'de-DE';
        utt.rate = rateToUse;

        utt.onend = () => {
          if (runIdRef.current !== myRunId) return;
          speakAt(planIdx + 1);
        };
        utt.onerror = (ev) => {
          if (runIdRef.current !== myRunId) return;
          if (ev.error === 'canceled' || ev.error === 'interrupted') return;
          setStatus('idle');
          setActiveSegmentId(null);
          setWarning(`Speech synthesis error (${ev.error}).`);
        };

        window.speechSynthesis.speak(utt);
      };

      speakAt(0);
    },
    [supported, germanVoices, prefs.voiceURI, prefs.rate],
  );

  const speakItem = useCallback(
    (text: string, options?: { segId?: string | null; rateOverride?: SpeechRate }) => {
      playSequenceInternal(
        [{ text, segId: options?.segId ?? null }],
        options?.rateOverride,
      );
    },
    [playSequenceInternal],
  );

  const speakSequence = useCallback(
    (items: SpeechQueueItem[], rateOverride?: SpeechRate) => {
      playSequenceInternal(items, rateOverride);
    },
    [playSequenceInternal],
  );

  const pause = useCallback(() => {
    if (!supported || status !== 'playing') return;
    window.speechSynthesis.pause();
    setStatus('paused');
  }, [supported, status]);

  const resume = useCallback(() => {
    if (!supported || status !== 'paused') return;
    window.speechSynthesis.resume();
    setStatus('playing');
  }, [supported, status]);

  const replay = useCallback(() => {
    if (!lastPlaybackRef.current) return;
    playSequenceInternal(
      lastPlaybackRef.current.items,
      lastPlaybackRef.current.rate,
    );
  }, [playSequenceInternal]);

  const setRate = useCallback((rate: SpeechRate) => {
    setPrefs((prev) => ({ ...prev, rate }));
  }, []);

  const setVoiceURI = useCallback((voiceURI: string) => {
    setPrefs((prev) => ({ ...prev, voiceURI }));
  }, []);

  const replacePrefs = useCallback((next: AudioPreferences) => {
    setPrefs(next);
  }, []);

  const clearWarning = useCallback(() => setWarning(null), []);

  return {
    supported,
    germanVoices,
    selectedVoice,
    prefs,
    status,
    activeSegmentId,
    activeText,
    activeSpeaker,
    queueIndex,
    queueLength,
    warning,
    speakItem,
    speakSequence,
    pause,
    resume,
    stop,
    replay,
    setRate,
    setVoiceURI,
    replacePrefs,
    clearWarning,
  };
}
