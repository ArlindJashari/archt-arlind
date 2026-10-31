import type { Villa } from "@/data/villas";
import { villaProfiles } from "@/data/villaProfiles";
import type { Company } from "./intent";
import { villaText } from "./themes";

/**
 * Who a villa is for (on your own, as a couple, with friends, with the family), worked out from what the
 * house says about itself, so a line with "my wife" brings up houses for two and "the kids" family houses.
 * Every villa is read the same way, including villas added later, from three kinds of signal:
 *
 * - its words: who it is "best for" counts most, then its atmosphere, amenities and stories ("playground",
 *   "romantic", "gatherings");
 * - its size: two bedrooms is a house for two, eight is a house for a crowd;
 * - its feelings: a privacy house suits a couple, a celebration house a group.
 *
 * Where the reading is wrong (a family house whose text never says so, photographs full of children),
 * `company` in `villaProfiles` sets the answer by hand and wins over the reading.
 */

const signals: Record<Company, RegExp> = {
  couple: /\bcouples?\b|romantic|romance|honeymoon|intimate|for two|anniversar/,
  family: /famil|\bkids?\b|children|\bchild\b|playground|bunk|multi-generational|grandparent/,
  friends: /friends|\bgroups?\b|gatherings?|celebrat|part(?:y|ies)|reunion/,
  alone: /solitude|seclu(?:sion|ded)|\bretreat\b|\balone\b|creative minds|transformation|raw calm/,
};

const SUITS = 2;

/** How well the villa suits each kind of party; 2 or more is a fit. */
export const companyScores = (v: Villa): Record<Company, number> => {
  const best = v.bestFor.toLowerCase();
  const text = villaText(v);
  const score = {} as Record<Company, number>;
  for (const c of Object.keys(signals) as Company[]) score[c] = (signals[c].test(best) ? 2 : 0) + (signals[c].test(text) ? 1 : 0);

  // Size: the bedrooms say who can share the house.
  if (v.bedrooms <= 2) {
    score.couple += 2;
    score.alone += 1;
  } else if (v.bedrooms <= 3) {
    score.couple += 1;
    score.alone += 0.5;
  } else if (v.bedrooms >= 5) {
    score.family += 1;
    score.friends += 1;
    score.couple -= v.bedrooms >= 7 ? 2 : 1;
    score.alone -= 2;
  }

  // Feelings the house is chosen for.
  if (v.feelings.includes("privacy")) score.couple += 1;
  if (v.feelings.includes("disconnect")) score.alone += 1;
  if (v.feelings.includes("family")) score.family += 1.5;
  if (v.feelings.includes("celebrate")) score.friends += 1.5;

  const set = villaProfiles[v.id]?.company;
  if (set) for (const c of Object.keys(score) as Company[]) score[c] = set.includes(c) ? Math.max(score[c], SUITS + 1) : Math.min(score[c], 0);
  return score;
};

export const villaSuits = (v: Villa, c: Company) => companyScores(v)[c] >= SUITS;

/** The parties a villa suits, best first: shown and tested, and handy when tagging by hand. */
export const villaCompany = (v: Villa): Company[] => {
  const score = companyScores(v);
  return (Object.keys(score) as Company[]).filter((c) => score[c] >= SUITS).sort((a, b) => score[b] - score[a]);
};
