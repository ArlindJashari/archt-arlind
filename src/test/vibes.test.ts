import { describe, it, expect } from "vitest";
import { readIntent } from "@/lib/intent";
import { pickVibes, vibesHeading, vibes } from "@/data/vibes";

const now = new Date(2026, 9, 30);
const vibesFor = (line: string) => {
  const i = readIntent(line, now);
  return pickVibes({ feeling: i.feeling, company: i.company, themes: i.themes, notThemes: i.avoid.themes, adultsOnly: i.avoid.adultsOnly, line });
};

describe("company", () => {
  it.each([
    ["I want to celebrate with my wife", "couple"],
    ["anniversary in greece", "couple"],
    ["just the two of us", "couple"],
    ["for two weeks in august", undefined],
    ["I want to disappear alone", "alone"],
    ["just me", "alone"],
    ["celebrate with 8 friends", "friends"],
    ["two couples in ibiza", "friends"],
    ["family with 2 kids", "family"],
    ["no kids please, a quiet week", undefined],
    ["a villa for 6", undefined],
  ])("%s", (line, company) => expect(readIntent(line, now).company).toBe(company));
});

describe("vibes", () => {
  it("celebrating with a wife shows moments for two, never a family or friends scene", () => {
    const v = vibesFor("I want to celebrate with my wife")!;
    expect(v.length).toBe(8);
    v.forEach((x) => expect(x.company ?? ["couple"]).toContain("couple"));
    expect(vibesHeading("celebrate", "couple")).toBe("Celebrating, the two of you");
  });
  it("disappearing opens on the chosen far-away photographs", () => {
    const v = vibesFor("I want to disappear")!;
    v.forEach((x) => expect(x.feelings).toContain("disconnect"));
    expect(v.slice(0, 5).map((x) => x.id).sort()).toEqual(["horses-hills", "horses-shore", "jungle-balcony", "porch-reading", "safari-sundowner"]);
  });
  it("animals call up the horses and the herd, even with no feeling named", () => {
    const ids = vibesFor("somewhere with horses")!.map((x) => x.id);
    expect(ids.slice(0, 3).sort()).toEqual(["horses-hills", "horses-shore", "safari-sundowner"]);
  });
  it("relaxing disconnects", () => {
    expect(vibesFor("I just want to relax")!.map((x) => x.id)).toContain("porch-reading");
  });
  it("friends get friends, families get families", () => {
    vibesFor("party with friends")!.forEach((x) => expect(x.company ?? ["friends"]).toContain("friends"));
    vibesFor("family holiday with the kids")!.forEach((x) => expect(x.company ?? ["family"]).toContain("family"));
  });
  it("a line naming nothing keeps the hero's own row", () => {
    expect(vibesFor("villa")).toBeNull();
  });
  it("every vibe has a unique id", () => {
    expect(new Set(vibes.map((v) => v.id)).size).toBe(vibes.length);
  });
});

describe("chosen photographs lead", () => {
  it("a trip with a wife opens on the couple photographs", () => {
    const ids = vibesFor("I want to travel with my wife")!.map((v) => v.id);
    expect(ids.slice(0, 5).sort()).toEqual(["garden-stroll", "jungle-pool", "lawn-sunset", "tuscan-chairs", "window-lunch"]);
  });
});

describe("celebrating", () => {
  it("opens on the toast and the boat", () => {
    expect(vibesFor("I want to celebrate")!.slice(0, 2).map((v) => v.id)).toEqual(["terrace-toast", "boat-champagne"]);
    expect(vibesFor("celebrate with my wife")!.slice(0, 2).map((v) => v.id)).toEqual(["terrace-toast", "boat-champagne"]);
  });
  it("a boat puts the deck first", () => {
    expect(vibesFor("celebrate on a yacht")![0].id).toBe("boat-champagne");
  });
});
