import { describe, it, expect } from "vitest";
import { villas } from "@/data/villas";
import { filterVillas, rankVillas } from "@/lib/search";
import { villaHasTheme } from "@/lib/themes";

describe("ranking villas by fit", () => {
  it("puts a house sized for the party ahead of a far larger one", () => {
    const ranked = rankVillas(filterVillas({ guests: 4 }), { guests: 4 });
    const first = ranked.slice(0, 3).map((v) => v.guests);
    expect(Math.max(...first)).toBeLessThanOrEqual(8);
  });

  it("leads with villas whose main feeling is the one asked for", () => {
    const ranked = rankVillas(filterVillas({ feeling: "family" }), { feeling: "family" });
    expect(ranked[0].feelings[0]).toBe("family");
  });

  it("keeps every match and the curated order when nothing is asked", () => {
    expect(rankVillas(villas, {}).map((v) => v.id)).toEqual(villas.map((v) => v.id));
  });
});

describe("themes match the right houses", () => {
  it("never calls a mountain or lake house a sea house", () => {
    const sea = villas.filter((v) => villaHasTheme(v, "sea"));
    expect(sea.some((v) => /verbier|courchevel|val d'is|lake/i.test(v.location))).toBe(false);
    expect(sea.length).toBeGreaterThan(5);
  });

  it("finds the mountain houses as mountain houses, and only them", () => {
    const mountains = villas.filter((v) => villaHasTheme(v, "mountains"));
    expect(mountains.every((v) => /verbier|courchevel|val d'is/i.test(v.location))).toBe(true);
  });
});
