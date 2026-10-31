import { describe, it, expect } from "vitest";
import { composedParts } from "@/components/home/HeroComposer";
import { readIntent } from "@/lib/intent";

const now = new Date(2026, 9, 30);

describe("building the line by tapping", () => {
  it("treats an empty line as composable", () => {
    expect(composedParts("")).toEqual({});
  });

  it("recognises a tapped line, part by part", () => {
    expect(composedParts("I want to disappear, by the sea, just the two of us, next summer")).toEqual({
      feeling: "I want to disappear",
      where: "by the sea",
      who: "just the two of us",
      when: "next summer",
    });
  });

  it("hands a typed line back to typing", () => {
    expect(composedParts("I want to disappear by the sea with my wife")).toBeNull();
  });

  it("reads every tapped sentence the way it was meant", () => {
    const i = readIntent("I want time with family, in Italy, for 6, at Christmas", now);
    expect([i.feeling, i.country, i.guests, i.when?.month]).toEqual(["family", "Italy", 6, 12]);
    const j = readIntent("I want to disappear, by the sea, just the two of us, next summer", now);
    expect([j.feeling, j.themes, j.guests, j.when?.month]).toEqual(["disconnect", ["sea"], 2, 7]);
  });
});
