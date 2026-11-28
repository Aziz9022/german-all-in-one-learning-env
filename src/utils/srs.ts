import type {
  ConceptMasteryStatus,
  ExerciseAttemptRecord,
  ExerciseItem,
  SrsState,
} from '../types/book';

export function createInitialSrsState(): SrsState {
  return {
    intervalDays: 0,
    ease: 2.5,
    reps: 0,
    lapses: 0,
    dueAt: new Date().toISOString(),
    lastOutcome: null,
  };
}

/**
 * Simple performance-based spaced repetition update.
 */
export function advanceSrsState(
  prev: SrsState,
  outcome: 'again' | 'good' | 'easy',
): SrsState {
  const now = Date.now();
  if (outcome === 'again') {
    return {
      intervalDays: 0,
      ease: Math.max(1.3, Number((prev.ease - 0.2).toFixed(2))),
      reps: 0,
      lapses: prev.lapses + 1,
      dueAt: new Date(now).toISOString(),
      lastOutcome: 'again',
    };
  }

  let nextInterval = 1;
  if (prev.reps === 0) {
    nextInterval = outcome === 'easy' ? 2 : 1;
  } else if (prev.reps === 1) {
    nextInterval = outcome === 'easy' ? 5 : 3;
  } else {
    const mult = outcome === 'easy' ? prev.ease * 1.25 : prev.ease;
    nextInterval = Math.max(1, Math.round(prev.intervalDays * mult));
  }

  const nextEase =
    outcome === 'easy'
      ? Math.min(3.0, Number((prev.ease + 0.1).toFixed(2)))
      : prev.ease;

  return {
    intervalDays: nextInterval,
    ease: nextEase,
    reps: prev.reps + 1,
    lapses: prev.lapses,
    dueAt: new Date(now + nextInterval * 86_400_000).toISOString(),
    lastOutcome: outcome,
  };
}

export function isSrsDue(srs: SrsState): boolean {
  return new Date(srs.dueAt).getTime() <= Date.now();
}

/**
 * Computes genuine chapter/concept status strictly from reading + exercise performance.
 * Never marks a concept as understood merely because the page was opened.
 */
export function computeChapterMasteryStatus(
  chapterExercises: ExerciseItem[],
  attemptsMap: Record<string, ExerciseAttemptRecord>,
  hasReadSectionInChapter: boolean,
): ConceptMasteryStatus {
  const attempted = chapterExercises
    .map((ex) => attemptsMap[ex.id])
    .filter((rec): rec is ExerciseAttemptRecord => !!rec && rec.attempts > 0);

  if (attempted.length === 0) {
    return hasReadSectionInChapter ? 'read' : 'unread';
  }

  const hasUnresolvedMistake = attempted.some((a) => !a.lastCorrect);
  if (hasUnresolvedMistake) {
    return 'needs_revision';
  }

  // Provisionally understood only when >= 2 exercises (or all if < 2) are currently correct
  const needed = Math.min(2, chapterExercises.length);
  if (attempted.length >= needed && attempted.every((a) => a.lastCorrect)) {
    return 'understood_provisionally';
  }

  return 'practised';
}

export function masteryStatusLabel(status: ConceptMasteryStatus): string {
  switch (status) {
    case 'read':
      return 'Read (not yet practised)';
    case 'practised':
      return 'Practised';
    case 'understood_provisionally':
      return 'Understood provisionally';
    case 'needs_revision':
      return 'Needs revision';
    default:
      return 'Not started';
  }
}
