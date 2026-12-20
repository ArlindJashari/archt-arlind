import { describe, expect, it } from "vitest";
import { questions } from "@/data/taste/questions";
import { photos } from "@/data/taste/imagery";
import { allTraits } from "@/data/taste/traits";
import { identities, identityForProfileId } from "@/data/taste/identities";
import { buildVector, resolveResult, type Answers } from "@/lib/taste-engine";
import { guessIdentityFromPrompt, identityAxes, promptConstraints, rankVillasForIdentity, resolveIdentity } from "@/lib/identity-matching";
import { villas, tasteArchetypes } from "@/data/villas";

const sampleAnswers: Answers = Object.fromEntries(
  questions.map((question) => [question.id, [question.options[0].id]])
);

describe("the active visual quiz", () => {
  it("contains twelve scenario-based scenes", () => {
    expect(questions).toHaveLength(12);
    expect(new Set(questions.map((question) => question.id)).size).toBe(12);
  });

  it("shows four or five photographic choices in every scene", () => {
    for (const question of questions) {
      expect(question.options.length).toBeGreaterThanOrEqual(4);
      expect(question.options.length).toBeLessThanOrEqual(5);
      for (const option of question.options) expect(photos[option.photo]).toBeDefined();
    }
  });

  it("uses only registered trait keys and caps the multi-select scene at two", () => {
    expect(questions.filter((question) => question.max === 2)).toHaveLength(1);
    for (const question of questions) {
      for (const option of question.options) {
        for (const key of Object.keys(option.weights)) expect(allTraits).toContain(key);
      }
    }
  });
});

describe("the eight public identities", () => {
  it("uses the same eight archetype names as the villa collection", () => {
    expect(identities).toHaveLength(8);
    expect(identities.map((identity) => identity.name).sort()).toEqual(tasteArchetypes.map((item) => item.name).sort());
  });

  it("maps all nine internal profiles into a public identity", () => {
    const internalIds = ["quiet-purist", "canopy-dweller", "terracotta-wanderer", "shadow-sculptor", "horizon-seeker", "gallery-wanderer", "long-table-host", "clear-line-modernist", "candlelit-romantic"];
    for (const id of internalIds) expect(identities.some((identity) => identity.profileIds.includes(id))).toBe(true);
    expect(identities.find((identity) => identity.id === "mediterranean-soul")?.profileIds).toHaveLength(2);
    expect(identityForProfileId("candlelit-romantic")?.id).toBe("mediterranean-soul");
  });
});

describe("the reveal and matches", () => {
  it("derives four readable axes with bounded values", () => {
    const axes = identityAxes(buildVector(sampleAnswers));
    expect(axes).toHaveLength(4);
    for (const item of axes) {
      expect(item.score).toBeGreaterThanOrEqual(0);
      expect(item.score).toBeLessThanOrEqual(100);
    }
  });

  it("resolves a scored result to one of the eight public identities", () => {
    const result = resolveResult(sampleAnswers);
    expect(identities.some((identity) => identity.id === resolveIdentity(result).primary.id)).toBe(true);
  });

  it("interprets a natural-language prompt as a provisional spatial identity", () => {
    const guess = guessIdentityFromPrompt("A quiet house by the sea, with warm stone and long afternoons");
    expect(["minimal-zen", "mediterranean-soul"]).toContain(guess.identity.id);
    expect(guess.fallback).toBe(false);
  });

  it("extracts explicit guest counts and ISO dates from the prompt", () => {
    expect(promptConstraints("A quiet place for 6 guests, 2027-09-14")).toEqual({ guests: 6, when: "2027-09-14" });
    expect(promptConstraints("Somewhere quiet by the sea")).toEqual({ guests: undefined, when: undefined });
  });

  it("returns a shortlist with a grounded explanation for each selected villa", () => {
    for (const identity of identities) {
      const matches = rankVillasForIdentity(identity, villas);
      expect(matches.length).toBe(5);
      for (const match of matches) {
        expect(match.villa.id).toBeTruthy();
        expect(match.reason).toContain(identity.name);
      }
    }
  });
});
