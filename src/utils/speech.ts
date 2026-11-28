/**
 * Browser SpeechSynthesis utilities for German pronunciation.
 * Strictly filters for German (`de-*`) voices, prevents overlapping playback,
 * and chunks long utterances safely.
 */

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

/**
 * Returns only German voices (`de*`), sorted with `de-DE` first,
 * followed by `de-AT`, `de-CH`, and any other `de` variant.
 * Never returns English or non-German voices.
 */
export function filterGermanVoices(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  const german = voices.filter((v) => v.lang.toLowerCase().startsWith('de'));
  const rank = (v: SpeechSynthesisVoice): number => {
    const lang = v.lang.toLowerCase();
    if (lang === 'de-de' || lang === 'de_de') return 0;
    if (lang.startsWith('de-de')) return 1;
    if (lang.startsWith('de-at')) return 2;
    if (lang.startsWith('de-ch')) return 3;
    return 4;
  };
  return [...german].sort((a, b) => {
    const rDiff = rank(a) - rank(b);
    if (rDiff !== 0) return rDiff;
    if (a.localService !== b.localService) return a.localService ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}

/**
 * Picks the user's preferred German voice or the best `de-DE` fallback.
 * Returns null if no German voice exists (never falls back to English).
 */
export function selectGermanVoice(
  germanVoices: SpeechSynthesisVoice[],
  preferredURI: string | null,
): SpeechSynthesisVoice | null {
  if (germanVoices.length === 0) return null;
  if (preferredURI) {
    const match = germanVoices.find((v) => v.voiceURI === preferredURI);
    if (match) return match;
  }
  return germanVoices[0];
}

/**
 * Cleans ellipses/placeholders and splits long German sentences into safe
 * <= 180-character chunks at punctuation or word boundaries to prevent
 * browser SpeechSynthesis timeout stalls.
 */
export function chunkTextForSpeech(rawText: string, maxLen = 180): string[] {
  const cleaned = rawText
    .replace(/\s*\.\s*\.\s*\.\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const sentenceParts = cleaned.split(/(?<=[.!?;:])\s+/);
  const chunks: string[] = [];

  for (const part of sentenceParts) {
    if (part.length <= maxLen) {
      chunks.push(part);
      continue;
    }
    const words = part.split(' ');
    let buf = '';
    for (const w of words) {
      if (!buf) {
        buf = w;
      } else if (buf.length + 1 + w.length <= maxLen) {
        buf += ` ${w}`;
      } else {
        chunks.push(buf);
        buf = w;
      }
    }
    if (buf) chunks.push(buf);
  }

  return chunks;
}
