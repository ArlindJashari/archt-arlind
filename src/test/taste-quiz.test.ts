import { beforeEach, describe, expect, it } from "vitest";
import { dimensionOrder, dimensionValues, tasteQuestions } from "@/data/taste/quiz";
import { photos } from "@/data/taste/imagery";
import {
  answersOf,
  completeProfile,
  describeProfile,
  emptyProfile,
  loadQuizDraft,
  loadTasteProfile,
  parseProfile,
  saveQuizDraft,
  toggleChoice,
  updateTasteProfile,
  withAnswers,
  withSkipped,
  type TasteProfile,
} from "@/lib/taste-profile";

const answer = (p: TasteProfile, d: (typeof dimensionOrder)[number], ...values: string[]) => withAnswers(p, d, values);

describe("the questions", () => {
  it("are seven, one per dimension, in order", () => {
    expect(tasteQuestions.map((q) => q.dimension)).toEqual(dimensionOrder);
  });
  it("allow one answer for atmosphere and feature, up to two for the rest", () => {
    const single = tasteQuestions.filter((q) => q.max === 1).map((q) => q.dimension);
    expect(single).toEqual(["atmosphere", "feature"]);
  });
  it("offer exactly the four choices of each dimension, each with a photograph", () => {
    for (const q of tasteQuestions) {
      expect(q.choices.map((c) => c.value)).toEqual([...dimensionValues[q.dimension]]);
      for (const c of q.choices) expect(photos[c.photo]).toBeDefined();
    }
  });
});

describe("choosing", () => {
  it("a two-answer question takes one or two, and refuses a third", () => {
    let r = toggleChoice([], "sea", 2);
    expect(r).toEqual({ next: ["sea"], blocked: false });
    r = toggleChoice(r.next, "city", 2);
    expect(r.next).toEqual(["sea", "city"]);
    r = toggleChoice(r.next, "mountains", 2);
    expect(r).toEqual({ next: ["sea", "city"], blocked: true });
  });
  it("tapping a chosen answer again deselects it", () => {
    expect(toggleChoice(["sea", "city"], "sea", 2).next).toEqual(["city"]);
    expect(toggleChoice(["romantic"], "romantic", 1).next).toEqual([]);
  });
  it("a one-answer question keeps exactly one: another choice replaces it", () => {
    expect(toggleChoice(["romantic"], "adventurous", 1)).toEqual({ next: ["adventurous"], blocked: false });
  });
});

describe("the profile", () => {
  it("stores two-answer questions as arrays and one-answer questions as single values", () => {
    let p = answer(emptyProfile(), "environment", "sea", "mountains");
    p = answer(p, "atmosphere", "quiet-secluded");
    expect(p.environment).toEqual(["sea", "mountains"]);
    expect(p.atmosphere).toBe("quiet-secluded");
    expect(answersOf(p, "atmosphere")).toEqual(["quiet-secluded"]);
  });
  it("represents skipped questions as empty values, and remembers them as skipped", () => {
    let p = answer(emptyProfile(), "interior", "rustic");
    p = withSkipped(p, "interior");
    p = withSkipped(p, "feature");
    expect(p.interior).toEqual([]);
    expect(p.feature).toBeNull();
    expect(p.skipped).toEqual(["interior", "feature"]);
    // Answering later clears the mark.
    expect(answer(p, "feature", "views").skipped).toEqual(["interior"]);
  });
  it("holds a value for all seven dimensions even when nothing was answered", () => {
    const p = emptyProfile();
    for (const d of dimensionOrder) expect(d in p).toBe(true);
  });
  it("reads back only what the quiz knows", () => {
    const p = parseProfile({ ...emptyProfile(), environment: ["sea", "moon", "sea", "city", "countryside"], atmosphere: ["romantic", "adventurous"], feature: "jacuzzi" })!;
    expect(p.environment).toEqual(["sea", "city"]);
    expect(p.atmosphere).toBe("romantic");
    expect(p.feature).toBeNull();
    expect(parseProfile({ version: 2 })).toBeNull();
    expect(parseProfile("nonsense")).toBeNull();
  });
});

describe("the description", () => {
  it("is written from the answers given", () => {
    let p = answer(emptyProfile(), "environment", "sea", "mountains");
    p = answer(p, "architecture", "minimalist");
    p = answer(p, "interior", "warm-natural");
    p = answer(p, "atmosphere", "quiet-secluded");
    p = answer(p, "purpose", "relaxation", "wellness");
    p = answer(p, "stay", "private-villa");
    p = answer(p, "feature", "views");
    expect(describeProfile(p)).toBe(
      "You are drawn to the sea and the mountains, and to minimalist architecture, with warm, natural interiors. You like a stay that feels quiet and secluded, and you travel to relax and for wellness. A private villa suits you best, and an exceptional view matters most."
    );
  });
  it("leaves out what was skipped, and changes with the answers", () => {
    const a = describeProfile(answer(emptyProfile(), "atmosphere", "social-lively"));
    const b = describeProfile(answer(emptyProfile(), "atmosphere", "romantic"));
    expect(a).toBe("You like a stay that feels social and lively.");
    expect(b).not.toBe(a);
    expect(describeProfile(answer(emptyProfile(), "stay", "cabin-chalet", "boutique-hotel"))).toBe("A cabin or chalet and a boutique hotel suit you best.");
  });
  it("says so plainly when everything was skipped", () => {
    expect(describeProfile(emptyProfile())).toMatch(/skipped every question/);
  });
});

describe("keeping it", () => {
  beforeEach(() => localStorage.clear());

  it("keeps a quiz in progress apart from the finished profile", () => {
    const done = completeProfile(answer(emptyProfile(), "environment", "city"));
    saveQuizDraft({ profile: emptyProfile(), step: 3, editing: false });
    expect(loadTasteProfile()?.environment).toEqual(["city"]);
    expect(loadTasteProfile()?.completedAt).toBe(done.completedAt);
    expect(loadQuizDraft()?.step).toBe(3);
  });
  it("finishing turns the draft into the profile and clears it", () => {
    saveQuizDraft({ profile: answer(emptyProfile(), "feature", "views"), step: 6, editing: false });
    completeProfile(loadQuizDraft()!.profile);
    expect(loadTasteProfile()?.feature).toBe("views");
    expect(loadQuizDraft()).toBeNull();
  });
  it("can be updated afterwards", () => {
    completeProfile(answer(emptyProfile(), "feature", "views"));
    updateTasteProfile({ feature: "private-pool", purpose: ["adventure"] });
    expect(loadTasteProfile()).toMatchObject({ feature: "private-pool", purpose: ["adventure"] });
  });
  it("an unfinished draft is never shown as a profile", () => {
    saveQuizDraft({ profile: answer(emptyProfile(), "feature", "views"), step: 2, editing: false });
    expect(loadTasteProfile()).toBeNull();
  });
});
