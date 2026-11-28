import { AlertTriangle, Pause, Play, RotateCcw, Square, Volume2 } from 'lucide-react';
import type { SpeechRate } from '../types/book';
import type { SpeechControllerState } from '../hooks/useSpeech';

interface AudioPopoverProps {
  speech: SpeechControllerState;
  onClose: () => void;
}

const RATES: SpeechRate[] = [0.75, 0.85, 1.0, 1.15];

export function AudioPopover({ speech, onClose }: AudioPopoverProps) {
  return (
    <>
      <div className="fixed inset-0 z-40" aria-hidden="true" onClick={onClose} />
      <div
        role="dialog"
        aria-label="German audio and speech synthesis settings"
        className="app-ui-chrome fixed right-3 top-14 z-50 w-80 max-w-[calc(100vw-1.5rem)] rounded-xl border p-4 shadow-xl space-y-3.5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Volume2 className="h-4 w-4" style={{ color: 'var(--accent)' }} />
            <h2 className="text-sm font-semibold">German Audio (TTS)</h2>
          </div>
          <span
            className="rounded px-1.5 py-0.5 text-[10px] font-medium"
            style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-secondary)' }}
          >
            Synthetic Speech
          </span>
        </div>

        <p className="text-[11px] leading-snug" style={{ color: 'var(--text-secondary)' }}>
          Generated via your browser&apos;s SpeechSynthesis engine (not original companion CD recordings).
        </p>

        {/* Honest warning if no German voice is available */}
        {speech.germanVoices.length === 0 ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border p-2.5 text-xs"
            style={{
              backgroundColor: 'var(--bg-muted)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <span>
              {speech.warning ||
                'No German (de-DE) voice detected on this device. Install a German voice in your OS/browser settings; English voices will not be used.'}
            </span>
          </div>
        ) : (
          <div>
            <label
              htmlFor="german-voice-select"
              className="mb-1 block text-xs font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              German voice ({speech.germanVoices.length} available)
            </label>
            <select
              id="german-voice-select"
              value={speech.selectedVoice?.voiceURI ?? ''}
              onChange={(e) => speech.setVoiceURI(e.target.value)}
              className="w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              {speech.germanVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Speech rate */}
        <div>
          <span className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            Playback speed
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {RATES.map((r) => {
              const active = speech.prefs.rate === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => speech.setRate(r)}
                  aria-pressed={active}
                  className="rounded-lg border py-1.5 text-xs font-semibold tabular-nums transition-colors"
                  style={{
                    borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                    backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                    color: active ? 'var(--accent)' : 'var(--text-primary)',
                  }}
                >
                  {r}x
                </button>
              );
            })}
          </div>
        </div>

        {/* Active playback controls */}
        <div
          className="flex flex-wrap items-center gap-1.5 border-t pt-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {speech.status === 'playing' ? (
            <button
              type="button"
              onClick={speech.pause}
              className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <Pause className="h-3.5 w-3.5" /> Pause
            </button>
          ) : speech.status === 'paused' ? (
            <button
              type="button"
              onClick={speech.resume}
              className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium"
              style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
            >
              <Play className="h-3.5 w-3.5" /> Resume
            </button>
          ) : null}

          {speech.status !== 'idle' && (
            <button
              type="button"
              onClick={speech.stop}
              className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <Square className="h-3.5 w-3.5" /> Stop
            </button>
          )}

          <button
            type="button"
            onClick={speech.replay}
            disabled={!speech.activeText && speech.status === 'idle' && speech.germanVoices.length === 0}
            className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium disabled:opacity-45"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <RotateCcw className="h-3.5 w-3.5" /> Replay
          </button>
        </div>
      </div>
    </>
  );
}
