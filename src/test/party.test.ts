import { describe, expect, it } from "vitest";
import { readIntent, stayLength } from "@/lib/intent";
import { findVillas } from "@/lib/search";

/**
 * Who is coming, the way people actually write it: one person named, several, slang, someone else's partner,
 * a gift, a group without a count; and the budgets and slips that come with them.
 */
const party: [string, number | undefined, string | undefined][] = [
  // one person named: the writer and them
  ["I want to disconnect for a week with my friend", 2, "friends"],
  ["I want to dissapear with my father", 2, "family"],
  ["with my dad", 2, "family"],
  ["with my mom", 2, "family"],
  ["with my mum", 2, "family"],
  ["with my brother", 2, "family"],
  ["with my sister", 2, "family"],
  ["with my son", 2, "family"],
  ["with my daughter", 2, "family"],
  ["with my grandma", 2, "family"],
  ["with my best friend", 2, "friends"],
  ["with my bestie", 2, "friends"],
  ["me and my friend", 2, "friends"],
  ["my friend and I", 2, "friends"],
  ["with my colleague", 2, "friends"],
  ["with my boss", 2, "friends"],
  // partners, slang included
  ["with my wife", 2, "couple"],
  ["with my fiance", 2, "couple"],
  ["with my gf", 2, "couple"],
  ["with my bf", 2, "couple"],
  ["with my hubby", 2, "couple"],
  ["with my love", 2, "couple"],
  ["with my other half", 2, "couple"],
  // several
  ["with my parents", 3, "family"],
  ["with my mother and father", 3, "family"],
  ["with my mum and dad", 3, "family"],
  ["with my in-laws", 3, "family"],
  ["with my two sons", 3, "family"],
  ["with my 2 best friends", 3, "friends"],
  ["with my sister and her husband", 3, "family"],
  ["my friend and his wife", 3, "friends"],
  ["with my boyfriend and his parents", 4, "family"],
  ["with my mum, dad and my 2 sisters", 5, "family"],
  ["my wife and 2 friends", 4, "friends"],
  ["me, my wife and 2 kids", 4, "family"],
  // a gift: the writer stays home
  ["a villa for my parents", 2, "family"],
  // a group with no count: the kind, not a number
  ["with my kids and my wife", undefined, "family"],
  ["with my cousins", undefined, "family"],
  ["with my friends", undefined, "friends"],
  ["a weekend with my girlfriends", undefined, "friends"],
  // totals written out still lead
  ["15 friends birthday", 15, "friends"],
  ["2 adults + 1 infant", 2, "family"],
  ["family of 5 with my parents", 5, "family"],
  // slips
  ["with my freind", 2, "friends"],
  ["with my fahter", 2, "family"],
  ["with my girlfreind", 2, "couple"],
];

describe("who is coming", () => {
  it.each(party)("%s", (line, guests, company) => {
    const i = readIntent(line);
    expect(i.guests).toBe(guests);
    expect(i.company).toBe(company);
  });

  it("someone else's partner is no romance", () => {
    expect(readIntent("with my sister and her husband").feeling).toBeUndefined();
    expect(readIntent("with my husband").feeling).toBe("privacy");
  });

  it("changes the villas shown as the people are added", () => {
    const run = (line: string) => {
      const i = readIntent(line);
      return findVillas({ feeling: i.feeling, guests: i.guests, company: i.company }, { line }).results.map((v) => v.id).join();
    };
    const alone = run("I want to disappear for a week");
    expect(run("I want to disappear for a week with my father")).not.toBe(alone);
    expect(run("I want to disappear for a week with my friend")).not.toBe(alone);
  });
});

describe("feelings, with slips", () => {
  it.each([
    ["I want to dissapear for a week", "disconnect"],
    ["I want to disapear", "disconnect"],
    ["i want to disconect", "disconnect"],
    ["somewhere to unplug", "disconnect"],
    ["I want to vanish", "disconnect"],
    ["off grid for a while", "disconnect"],
    ["I want to celabrate", "celebrate"],
    ["something adventurous", "nature"],
  ])("%s", (line, feeling) => expect(readIntent(line).feeling).toBe(feeling));
});

describe("budgets, as people put them", () => {
  it.each([
    ["i have 8000", 8000],
    ["we can afford 12k", 12000],
    ["5 grand", 5000],
    ["budget 20k for 2 weeks", 10000],
    ["a weekend for 3000", 10500],
    ["10 nights 9000", 6300],
    ["under 8000 for the week", 8000],
    ["italy 6000", 6000],
  ])("%s", (line, weekly) => expect(readIntent(line).budget?.weekly).toBe(weekly));

  it("never reads a year, a size or a party as money", () => {
    for (const line of ["summer 2027", "300 m2 garden", "for 4 people", "2 bedrooms"]) expect(readIntent(line).budget).toBeUndefined();
  });

  it("no budget at all: no ceiling, the finest first", () => {
    const i = readIntent("luxury, no budget");
    expect(i.budget).toBeUndefined();
    expect(i.sort).toBe("premium");
  });

  it("reads how long the stay is", () => {
    expect([stayLength("for 2 weeks"), stayLength("10 nights"), stayLength("a fortnight"), stayLength("a weekend"), stayLength("for a week")]).toEqual([14, 10, 14, 2, 7]);
  });
});
