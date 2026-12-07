import { describe, expect, it } from "vitest";
import { INITIAL_STATE, nextState } from "./srs";

const now = new Date("2026-01-01T00:00:00Z");
const days = (d: Date) => Math.round((d.getTime() - now.getTime()) / 86400000);

describe("nextState", () => {
  it("schedules a first good review for 1 day, then 6", () => {
    const a = nextState(INITIAL_STATE, "good", now);
    expect(days(a.dueAt)).toBe(1);
    const b = nextState(a, "good", now);
    expect(days(b.dueAt)).toBe(6);
  });

  it("grows the interval by ease after the second review", () => {
    const c = nextState({ ease: 2.5, intervalDays: 6, repetitions: 2, lapses: 0 }, "good", now);
    expect(c.intervalDays).toBe(15);
  });

  it("resets on again and lowers ease, never below 1.3", () => {
    const s = nextState({ ease: 1.35, intervalDays: 30, repetitions: 5, lapses: 0 }, "again", now);
    expect(s.repetitions).toBe(0);
    expect(s.lapses).toBe(1);
    expect(s.intervalDays).toBe(1);
    expect(s.ease).toBe(1.3);
  });

  it("easy beats good beats hard on a mature card", () => {
    const base = { ease: 2.5, intervalDays: 10, repetitions: 4, lapses: 0 };
    const hard = nextState(base, "hard", now).intervalDays;
    const good = nextState(base, "good", now).intervalDays;
    const easy = nextState(base, "easy", now).intervalDays;
    expect(hard).toBeLessThan(good);
    expect(good).toBeLessThan(easy);
  });
});
