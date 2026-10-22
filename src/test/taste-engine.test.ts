import { describe, it, expect } from "vitest";
import { questions } from "@/data/taste/questions";
import { profiles } from "@/data/taste/profiles";
import { allTraits, type TraitKey } from "@/data/taste/traits";
import { photos } from "@/data/taste/imagery";
import { buildVector, resolveResult, scoreProfiles, isComplete, type Answers } from "@/lib/taste-engine";

// Deterministic PRNG so the distribution checks are repeatable.
const rng = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const randomAnswers = (r: () => number): Answers =>
  Object.fromEntries(questions.map((q) => [q.id, [q.options[Math.floor(r() * q.options.length)].id]]));

describe("taste data integrity", () => {
  it("uses only known traits and photos", () => {
    const known = new Set<string>(allTraits);
    for (const q of questions) for (const o of q.options) {
      expect(photos[o.photo], `${q.id}/${o.id} photo`).toBeDefined();
      for (const t of Object.keys(o.weights)) expect(known.has(t), `${q.id}/${o.id} ${t}`).toBe(true);
    }
    for (const p of profiles) {
      for (const t of Object.keys(p.prototype)) expect(known.has(t), `${p.id} ${t}`).toBe(true);
      for (const id of [p.hero, ...p.gallery]) expect(photos[id], `${p.id} ${id}`).toBeDefined();
    }
  });
  it("has 10 to 15 questions with 4 or 5 options and unique ids", () => {
    expect(questions.length).toBeGreaterThanOrEqual(10);
    expect(questions.length).toBeLessThanOrEqual(15);
    for (const q of questions) expect([4, 5]).toContain(q.options.length);
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
    expect(new Set(profiles.map((p) => p.id)).size).toBe(profiles.length);
  });
});

describe("scoring", () => {
  it("is deterministic and ignores invalid or surplus picks", () => {
    const a = randomAnswers(rng(1));
    expect(resolveResult(a).primary.id).toBe(resolveResult(a).primary.id);
    const q = questions[0];
    const withJunk = { ...a, [q.id]: [a[q.id][0], "not-an-option", q.options[1].id] };
    expect(buildVector(withJunk)).toEqual(buildVector({ ...a, [q.id]: [a[q.id][0]] }));
  });
  it("splits a two-pick question's weight so each question has equal influence", () => {
    const q = questions.find((x) => x.max === 2)!;
    const one = buildVector({ [q.id]: [q.options[0].id] }, [q]);
    const two = buildVector({ [q.id]: [q.options[0].id, q.options[1].id] }, [q]);
    const sum = (v: Record<string, number | undefined>) => Object.values(v).reduce<number>((s, n) => s + (n ?? 0), 0);
    const w = (o: (typeof q.options)[number]) => Object.values(o.weights).reduce((s, n) => s + n, 0);
    expect(sum(one)).toBeCloseTo(w(q.options[0]));
    expect(sum(two)).toBeCloseTo((w(q.options[0]) + w(q.options[1])) / 2);
  });
  it("reports completeness", () => {
    expect(isComplete({})).toBe(false);
    expect(isComplete(randomAnswers(rng(2)))).toBe(true);
  });
});

describe("framework quality", () => {
  // For each profile, take the answer at every question whose weights best match its prototype.
  const idealAnswers = (p: (typeof profiles)[number]): Answers =>
    Object.fromEntries(
      questions.map((q) => {
        const score = (o: (typeof q.options)[number]) => Object.entries(o.weights).reduce((s, [t, w]) => s + w * (p.prototype[t as TraitKey] ?? 0), 0);
        const best = [...q.options].sort((a, b) => score(b) - score(a))[0];
        return [q.id, [best.id]];
      })
    );

  it("lets every profile win as primary", () => {
    for (const p of profiles) expect(resolveResult(idealAnswers(p)).primary.id, p.id).toBe(p.id);
  });

  it("is robust: changing any single answer on an ideal path rarely changes the primary", () => {
    let stable = 0, total = 0;
    for (const p of profiles) {
      const base = idealAnswers(p);
      for (const q of questions) for (const o of q.options) {
        total++;
        if (resolveResult({ ...base, [q.id]: [o.id] }).primary.id === p.id) stable++;
      }
    }
    expect(stable / total).toBeGreaterThan(0.85);
  });

  it("spreads random answerers across profiles without one dominating", () => {
    const r = rng(42);
    const counts: Record<string, number> = {};
    const N = 4000;
    let withSecondary = 0;
    for (let i = 0; i < N; i++) {
      const res = resolveResult(randomAnswers(r));
      counts[res.primary.id] = (counts[res.primary.id] ?? 0) + 1;
      if (res.secondary) withSecondary++;
    }
    for (const p of profiles) {
      const share = (counts[p.id] ?? 0) / N;
      expect(share, `${p.id} ${share.toFixed(3)}`).toBeGreaterThan(0.05);
      expect(share, `${p.id} ${share.toFixed(3)}`).toBeLessThan(0.22);
    }
    const sec = withSecondary / N;
    expect(sec).toBeGreaterThan(0.25);
    expect(sec).toBeLessThan(0.8);
    console.info("distribution", Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, +(v / N).toFixed(3)])), "secondary", sec.toFixed(2));
  });

  it("ranks all profiles", () => {
    expect(scoreProfiles(buildVector(randomAnswers(rng(3))))).toHaveLength(profiles.length);
  });
});
