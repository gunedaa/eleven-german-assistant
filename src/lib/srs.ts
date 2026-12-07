// SM-2 style spaced repetition. Pure functions, no I/O.

export type Rating = "again" | "hard" | "good" | "easy";
export const RATINGS: Rating[] = ["again", "hard", "good", "easy"];

export interface SrsState {
  ease: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
}

export const INITIAL_STATE: SrsState = {
  ease: 2.5,
  intervalDays: 0,
  repetitions: 0,
  lapses: 0,
};

const MIN_EASE = 1.3;
const DAY_MS = 24 * 60 * 60 * 1000;

export function nextState(
  state: SrsState,
  rating: Rating,
  now: Date = new Date(),
): SrsState & { dueAt: Date } {
  if (rating === "again") {
    return {
      ease: Math.max(MIN_EASE, state.ease - 0.2),
      intervalDays: 1,
      repetitions: 0,
      lapses: state.lapses + 1,
      dueAt: new Date(now.getTime() + DAY_MS),
    };
  }

  const repetitions = state.repetitions + 1;
  let intervalDays: number;
  if (repetitions === 1) intervalDays = rating === "easy" ? 3 : 1;
  else if (repetitions === 2) intervalDays = rating === "easy" ? 8 : 6;
  else {
    const multiplier =
      rating === "hard" ? 1.2 : rating === "easy" ? state.ease * 1.3 : state.ease;
    intervalDays = Math.round(state.intervalDays * multiplier);
  }
  intervalDays = Math.max(1, intervalDays);

  const easeDelta = rating === "hard" ? -0.15 : rating === "easy" ? 0.15 : 0;
  return {
    ease: Math.max(MIN_EASE, state.ease + easeDelta),
    intervalDays,
    repetitions,
    lapses: state.lapses,
    dueAt: new Date(now.getTime() + intervalDays * DAY_MS),
  };
}
