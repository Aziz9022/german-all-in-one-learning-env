import { AlertTriangle, Pause, Play, RotateCcw, Square, Volume2, X } from 'lucide-react';
import type { SpeechRate } from '../types/book';
import type { SpeechControllerState } from '../hooks/useSpeech';

interface AudioMiniBarProps {
  speech: SpeechControllerState;
}

const RATES: SpeechRate[] = [0.75, 0.85, 1.0, 1.15];

export function AudioMiniBar({ speech }: AudioMiniBarProps) {
  const showWarning = speech.status === 'idle' && speech.warning && speech.germanVoices.length === 0;
  if (speech.status === 'idle' && !showWarning) return null;

  return (
    <div
      role="region"
      aria-label="Active audio playback"
      className="app-ui-chrome flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2 text-xs"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
        color: 'var(--text-primary)',
      }}
    >
      {showWarning ? (
        <div className="flex flex-1 items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
            <span>{speech.warning}</span>
          </div>
          <button
            type="button"
            onClick={speech.clearWarning}
            aria-label="Dismiss audio warning"
            className="rounded p-1 hover:opacity-75"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <>
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <Volume2 className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                {speech.activeSpeaker && (
                  <span className="font-semibold" style={{ color: 'var(--accent)' }}>
                    {speech.activeSpeaker}:
                  </span>
                )}
                <span className="truncate font-medium">{speech.activeText}</span>
              </div>
              <div className="flex items-center gap-2 text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                <span>Synthetic browser speech</span>
                {speech.queueLength > 1 && (
                  <span>
                    · Line {speech.queueIndex} of {speech.queueLength}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {speech.status === 'playing' ? (
              <button
                type="button"
                onClick={speech.pause}
                className="inline-flex items-center gap-1 rounded border px-2 py-1 font-medium"
                style={{ borderColor: 'var(--border-subtle)' }}
                aria-label="Pause audio"
              >
                <Pause className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Pause</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={speech.resume}
                className="inline-flex items-center gap-1 rounded border px-2 py-1 font-medium"
                style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
                aria-label="Resume audio"
              >
                <Play className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Resume</span>
              </button>
            )}

            <button
              type="button"
              onClick={speech.stop}
              className="inline-flex items-center gap-1 rounded border px-2 py-1 font-medium"
              style={{ borderColor: 'var(--border-subtle)' }}
              aria-label="Stop audio"
            >
              <Square className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Stop</span>
            </button>

            <button
              type="button"
              onClick={speech.replay}
              className="inline-flex items-center gap-1 rounded border px-2 py-1 font-medium"
              style={{ borderColor: 'var(--border-subtle)' }}
              aria-label="Replay audio"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <select
              aria-label="Playback speed"
              value={speech.prefs.rate}
              onChange={(e) => speech.setRate(Number(e.target.value) as SpeechRate)}
              className="rounded border px-1.5 py-1 text-[11px] font-semibold"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              {RATES.map((r) => (
                <option key={r} value={r}>
                  {r}x
                </option>
              ))}
            </select>
          </div>
        </>
      )}
    </div>
  );
}
