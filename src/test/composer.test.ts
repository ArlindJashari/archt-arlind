import { describe, it, expect } from "vitest";
import { composedParts, readParts } from "@/components/home/HeroComposer";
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

  it("asks the taste quiz's questions too, and reads each answer", () => {
    const line = "I want to disappear, by the sea, just the two of us, next summer, to rest, a minimalist house, natural interiors, a villa of our own, with a spa";
    expect(composedParts(line)).toMatchObject({ purpose: "to rest", style: "a minimalist house", interior: "natural interiors", stay: "a villa of our own", feature: "with a spa" });
    const i = readIntent(line, now);
    expect(i.feeling).toBe("disconnect");
    expect(i.themes).toEqual(["sea", "modern", "organic", "spa"]);
    expect(i.guests).toBe(2);
    expect(readIntent("an architectural landmark").themes).toEqual(["landmark"]);
    expect(readIntent("eclectic interiors").themes).toEqual(["art"]);
    expect(readIntent("a chalet").themes).toEqual(["mountains"]);
  });
});

describe("typing keeps the questions", () => {
  it("reads what the words already answer", () => {
    expect(readParts("I want to disappear with my wife by the sea in july")).toEqual({ feeling: "I want to disappear", where: "by the sea", who: "just the two of us", when: "next summer" });
    expect(readParts("a romantic chalet in the alps at christmas with a sauna")).toMatchObject({ feeling: "I want romance", where: "in the mountains", when: "at Christmas", stay: "a chalet", feature: "with a spa" });
    expect(readParts("minimalist house, rustic interiors, for 6, pool")).toMatchObject({ style: "a minimalist house", interior: "rustic interiors", who: "for 6", feature: "with a private pool" });
  });
  it("lights nothing the words do not say", () => {
    expect(readParts("I want")).toEqual({});
    expect(readParts("for 5 people")).toEqual({});
  });
  it("a tapped line is read as its parts", () => {
    expect(readParts("I want to celebrate, for 10")).toEqual({ feeling: "I want to celebrate", who: "for 10" });
  });
});
