import { RotateCcw, Sun, Moon, Monitor } from 'lucide-react';
import type {
  FontFamilyChoice,
  ParagraphSpacingChoice,
  ReadingWidthChoice,
  ThemeMode,
  TypographyPreferences,
} from '../types/book';
import { DEFAULT_TYPOGRAPHY } from '../utils/storage';

interface TypographyPopoverProps {
  prefs: TypographyPreferences;
  onChange: (next: TypographyPreferences) => void;
  onClose: () => void;
}

export function TypographyPopover({ prefs, onChange, onClose }: TypographyPopoverProps) {
  const update = <K extends keyof TypographyPreferences>(key: K, val: TypographyPreferences[K]) => {
    onChange({ ...prefs, [key]: val });
  };

  const themes: Array<{ value: ThemeMode; label: string; icon: typeof Sun }> = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ];

  const fonts: Array<{ value: FontFamilyChoice; label: string }> = [
    { value: 'system', label: 'System' },
    { value: 'sans', label: 'Sans-serif' },
    { value: 'serif', label: 'Serif' },
  ];

  const spacings: Array<{ value: ParagraphSpacingChoice; label: string }> = [
    { value: 'compact', label: 'Compact' },
    { value: 'comfortable', label: 'Balanced' },
    { value: 'spacious', label: 'Spacious' },
  ];

  const widths: Array<{ value: ReadingWidthChoice; label: string }> = [
    { value: 'narrow', label: 'Narrow' },
    { value: 'medium', label: 'Medium' },
    { value: 'wide', label: 'Wide' },
  ];

  return (
    <>
      <div
        className="fixed inset-0 z-40"
        aria-hidden="true"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-label="Reading and typography settings"
        className="app-ui-chrome fixed right-3 top-14 z-50 w-80 max-w-[calc(100vw-1.5rem)] rounded-xl border p-4 shadow-xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Reading Appearance</h2>
          <button
            type="button"
            onClick={() => onChange(DEFAULT_TYPOGRAPHY)}
            className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs transition-colors hover:opacity-80"
            style={{ color: 'var(--text-secondary)', backgroundColor: 'var(--bg-muted)' }}
            title="Reset typography defaults"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>

        {/* Theme */}
        <div className="mb-4">
          <span className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            Theme
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {themes.map(({ value, label, icon: Icon }) => {
              const active = prefs.theme === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => update('theme', value)}
                  aria-pressed={active}
                  className="flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors"
                  style={{
                    borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                    backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                    color: active ? 'var(--accent)' : 'var(--text-primary)',
                  }}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Font Size 80% - 160% */}
        <div className="mb-4">
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="font-size-range" className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              Font size
            </label>
            <span className="text-xs font-semibold tabular-nums">{prefs.fontSize}%</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => update('fontSize', Math.max(80, prefs.fontSize - 5))}
              className="rounded border px-2 py-0.5 text-xs font-semibold"
              style={{ borderColor: 'var(--border-subtle)' }}
              aria-label="Decrease font size"
            >
              A-
            </button>
            <input
              id="font-size-range"
              type="range"
              min={80}
              max={160}
              step={5}
              value={prefs.fontSize}
              onChange={(e) => update('fontSize', Number(e.target.value))}
              className="h-1.5 flex-1 cursor-pointer accent-[var(--accent)]"
            />
            <button
              type="button"
              onClick={() => update('fontSize', Math.min(160, prefs.fontSize + 5))}
              className="rounded border px-2 py-0.5 text-xs font-semibold"
              style={{ borderColor: 'var(--border-subtle)' }}
              aria-label="Increase font size"
            >
              A+
            </button>
          </div>
        </div>

        {/* Font Family */}
        <div className="mb-4">
          <span className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            Font family
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {fonts.map(({ value, label }) => {
              const active = prefs.fontFamily === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => update('fontFamily', value)}
                  aria-pressed={active}
                  className="rounded-lg border px-2 py-1.5 text-xs font-medium"
                  style={{
                    borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                    backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                    color: active ? 'var(--accent)' : 'var(--text-primary)',
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Line Spacing */}
        <div className="mb-4">
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="line-height-range" className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              Line spacing
            </label>
            <span className="text-xs font-semibold tabular-nums">{prefs.lineHeight.toFixed(2)}</span>
          </div>
          <input
            id="line-height-range"
            type="range"
            min={1.4}
            max={2.0}
            step={0.05}
            value={prefs.lineHeight}
            onChange={(e) => update('lineHeight', Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer accent-[var(--accent)]"
          />
        </div>

        {/* Paragraph Spacing */}
        <div className="mb-4">
          <span className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            Paragraph spacing
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {spacings.map(({ value, label }) => {
              const active = prefs.paragraphSpacing === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => update('paragraphSpacing', value)}
                  aria-pressed={active}
                  className="rounded-lg border px-2 py-1.5 text-xs font-medium"
                  style={{
                    borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                    backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                    color: active ? 'var(--accent)' : 'var(--text-primary)',
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Reading Width */}
        <div>
          <span className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            Reading width
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {widths.map(({ value, label }) => {
              const active = prefs.contentWidth === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => update('contentWidth', value)}
                  aria-pressed={active}
                  className="rounded-lg border px-2 py-1.5 text-xs font-medium"
                  style={{
                    borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                    backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                    color: active ? 'var(--accent)' : 'var(--text-primary)',
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
