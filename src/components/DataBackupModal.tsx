import { useEffect, useState, type ChangeEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Download,
  HardDrive,
  Upload,
  X,
} from 'lucide-react';
import type {
  BackupImportMode,
  LearningBackupData,
  LearningBackupV1,
  PersistenceSummary,
} from '../types/book';
import {
  buildLearningBackup,
  triggerBackupDownload,
  validateLearningBackupJson,
  validateLocalBookBundleJson,
} from '../utils/backup';
import {
  idbGetPersistenceSummary,
  idbImportBookBundle,
  type ImportedBookBundle,
} from '../utils/db';

interface DataBackupModalProps {
  currentData: LearningBackupData;
  onRestoreBackup: (backup: LearningBackupV1, mode: BackupImportMode) => void;
  onImportedBookBundle: (bundle: ImportedBookBundle) => void;
  onClose: () => void;
}

export function DataBackupModal({
  currentData,
  onRestoreBackup,
  onImportedBookBundle,
  onClose,
}: DataBackupModalProps) {
  const [summary, setSummary] = useState<PersistenceSummary | null>(null);
  const [parsedBackup, setParsedBackup] = useState<LearningBackupV1 | null>(null);
  const [importMode, setImportMode] = useState<BackupImportMode>('merge');
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  const refreshSummary = () => {
    void idbGetPersistenceSummary().then(setSummary);
  };

  useEffect(() => {
    refreshSummary();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleExport = () => {
    const backup = buildLearningBackup(currentData);
    triggerBackupDownload(backup);
    setStatusMessage({
      kind: 'success',
      text: `Exported personal backup (${currentData.savedVocab.length} words, ${currentData.savedSentences.length} sentences, ${currentData.notes.length} notes, ${Object.keys(currentData.exerciseAttempts).length} exercises).`,
    });
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const text = await file.text();
    const res = validateLearningBackupJson(text);
    if (!res.ok) {
      setParsedBackup(null);
      setStatusMessage({ kind: 'error', text: res.error });
      return;
    }

    setParsedBackup(res.backup);
    setConfirmReplace(false);
    setStatusMessage(null);
  };

  const handleApplyRestore = () => {
    if (!parsedBackup) return;
    if (importMode === 'replace' && !confirmReplace) return;
    onRestoreBackup(parsedBackup, importMode);
    setStatusMessage({
      kind: 'success',
      text:
        importMode === 'merge'
          ? 'Backup merged into IndexedDB and local storage.'
          : 'Learning data replaced cleanly from backup.',
    });
    setParsedBackup(null);
    setConfirmReplace(false);
    refreshSummary();
  };

  const handleBookBundleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const text = await file.text();
    const res = validateLocalBookBundleJson(text);
    if (!res.ok) {
      setStatusMessage({ kind: 'error', text: res.error });
      return;
    }

    const stored = await idbImportBookBundle(res.bundle);
    onImportedBookBundle(res.bundle);
    refreshSummary();
    setStatusMessage({
      kind: 'success',
      text: `Imported local textbook bundle into browser IndexedDB (${stored.chaptersStored} chapters, ${stored.segmentsStored} segment files).`,
    });
  };

  const practisedCount = Object.values(currentData.exerciseAttempts).filter(
    (a) => a.attempts > 0,
  ).length;
  const readCount = Object.values(currentData.readSections).filter(Boolean).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Local Storage and Backup"
      className="app-ui-chrome fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border shadow-xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-primary)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-4 py-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4" style={{ color: 'var(--accent)' }} />
            <h2 className="text-sm font-semibold">Local Persistence &amp; Backup</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 hover:opacity-75"
            style={{ color: 'var(--text-secondary)' }}
            aria-label="Close backup modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-4 text-sm">
          {statusMessage && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs"
              style={{
                backgroundColor:
                  statusMessage.kind === 'error' ? 'rgba(220, 38, 38, 0.08)' : 'var(--accent-soft)',
                borderColor:
                  statusMessage.kind === 'error' ? 'rgba(220, 38, 38, 0.35)' : 'var(--accent)',
                color: 'var(--text-primary)',
              }}
            >
              {statusMessage.kind === 'error' ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {/* IndexedDB Status Summary */}
          <section
            className="rounded-lg border p-3.5"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                <HardDrive className="h-3.5 w-3.5" />
                <span>Browser Storage (IndexedDB)</span>
              </div>
              <span
                className="rounded px-2 py-0.5 text-[11px] font-medium"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent)',
                }}
              >
                {summary
                  ? summary.indexedDbAvailable
                    ? `Active (${summary.dbName})`
                    : 'localStorage fallback'
                  : 'Checking...'}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
              <div>
                <div style={{ color: 'var(--text-secondary)' }}>Saved words</div>
                <div className="font-semibold tabular-nums">{currentData.savedVocab.length}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-secondary)' }}>Saved sentences</div>
                <div className="font-semibold tabular-nums">{currentData.savedSentences.length}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-secondary)' }}>Practised exercises</div>
                <div className="font-semibold tabular-nums">{practisedCount}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-secondary)' }}>Notes &amp; bookmarks</div>
                <div className="font-semibold tabular-nums">
                  {currentData.notes.length} notes · {currentData.bookmarks.length} marks
                </div>
              </div>
              <div>
                <div style={{ color: 'var(--text-secondary)' }}>Sections read</div>
                <div className="font-semibold tabular-nums">{readCount}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-secondary)' }}>Cached offline</div>
                <div className="font-semibold tabular-nums">
                  {summary ? `${summary.cachedChapterCount} chapters` : '—'}
                </div>
              </div>
            </div>
          </section>

          {/* Export Personal Backup */}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
              Export Learning Backup (Version 1 JSON)
            </h3>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Saves your reading position, typography &amp; audio settings, bookmarks, personal notes, read sections, saved vocabulary with spaced-repetition intervals, and exercise history. Copyrighted textbook content is never included in backup files.
            </p>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--accent)',
                borderColor: 'var(--accent)',
                color: '#ffffff',
              }}
            >
              <Download className="h-3.5 w-3.5" />
              Export Backup (.json)
            </button>
          </section>

          {/* Import / Restore Personal Backup */}
          <section
            className="space-y-3 border-t pt-4"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <h3 className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
              Restore Learning Backup (.json)
            </h3>
            <label
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors hover:opacity-85"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Choose Backup JSON File</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            {parsedBackup && (
              <div
                className="space-y-3 rounded-lg border p-3 text-xs"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--accent)',
                }}
              >
                <div>
                  <div className="font-semibold">Valid Backup Loaded (Schema v{parsedBackup.schemaVersion})</div>
                  <div className="mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    Exported {new Date(parsedBackup.exportedAt).toLocaleString()} ·{' '}
                    {parsedBackup.data.savedVocab.length} words ·{' '}
                    {parsedBackup.data.savedSentences.length} sentences ·{' '}
                    {parsedBackup.data.notes.length} notes ·{' '}
                    {parsedBackup.data.bookmarks.length} bookmarks ·{' '}
                    {Object.keys(parsedBackup.data.exerciseAttempts).length} exercise records
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'merge'}
                      onChange={() => {
                        setImportMode('merge');
                        setConfirmReplace(false);
                      }}
                    />
                    <span>
                      <strong>Merge</strong> with current progress (recommended — keeps existing items)
                    </span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'replace'}
                      onChange={() => setImportMode('replace')}
                    />
                    <span>
                      <strong>Replace</strong> all current learning data with backup
                    </span>
                  </label>
                </div>

                {importMode === 'replace' && (
                  <label className="flex items-center gap-2 rounded border px-2.5 py-1.5 text-red-700 dark:text-red-300" style={{ borderColor: 'rgba(220,38,38,0.35)' }}>
                    <input
                      type="checkbox"
                      checked={confirmReplace}
                      onChange={(e) => setConfirmReplace(e.target.checked)}
                    />
                    <span>Confirm replacing current bookmarks, notes, vocabulary, and attempts</span>
                  </label>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={importMode === 'replace' && !confirmReplace}
                    onClick={handleApplyRestore}
                    className="rounded-md px-3 py-1.5 font-semibold text-white disabled:opacity-45"
                    style={{ backgroundColor: 'var(--accent)' }}
                  >
                    Apply Restore
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setParsedBackup(null);
                      setConfirmReplace(false);
                    }}
                    className="rounded-md border px-3 py-1.5"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Optional Local Book Bundle Import into IndexedDB */}
          <details
            className="border-t pt-3 text-xs"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <summary
              className="cursor-pointer font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              Standalone Offline Textbook Import (IndexedDB)
            </summary>
            <p className="mt-2 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              When running without the local dev server (for example from a static preview), you can import your locally extracted textbook bundle JSON directly into your browser&apos;s private IndexedDB storage. Nothing is uploaded anywhere.
            </p>
            <label
              className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 font-medium"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Import Extracted Book Bundle (.json)</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleBookBundleFile}
                className="sr-only"
              />
            </label>
          </details>
        </div>
      </div>
    </div>
  );
}
