import { useEffect, useMemo } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import { Button } from "@/design-system";
import { TastePhoto } from "@/components/taste/TastePhoto";
import { TasteStoryShare } from "@/components/result/TasteStoryShare";
import { tasteQuestions, choiceFor } from "@/data/taste/quiz";
import { villas, type Villa } from "@/data/villas";
import {
  answeredCount,
  answersOf,
  clearQuizDraft,
  describeProfile,
  loadTasteProfile,
  type TasteProfile,
} from "@/lib/taste-profile";
import { track } from "@/lib/analytics";
import { usePageTitle } from "@/hooks/use-page-title";

/**
 * Scores every house in the collection against the guest's quiz answers so the houses shown on /result
 * genuinely reflect their environment, architecture, interior, atmosphere, purpose, and feature preferences.
 */
const scoreVilla = (villa: Villa, profile: TasteProfile): number => {
  let score = 0;
  const hay = [
    villa.archetype,
    villa.secondaryArchetype ?? "",
    villa.location,
    villa.country,
    villa.shortDescription,
    villa.feelsLike,
    ...villa.atmosphere,
    ...villa.experienceTags,
    ...villa.materials,
    ...villa.amenities,
    ...villa.feelings,
  ]
    .join(" ")
    .toLowerCase();

  const keywords: Record<string, string[]> = {
    sea: ["sea", "coast", "island", "ocean", "beach", "mediterranean", "greece", "bay"],
    mountains: ["mountain", "alp", "chalet", "ski", "ridge", "switzerland", "peak", "lake"],
    countryside: ["countryside", "olive", "vineyard", "garden", "tuscany", "italy", "meadow", "valley"],
    city: ["city", "urban", "art house", "gallery", "courtyard", "design"],
    minimalist: ["minimal", "zen", "concrete", "clean", "calm", "quiet", "modern"],
    traditional: ["stone", "mediterranean", "heritage", "vineyard", "olive", "historic", "classic"],
    contemporary: ["modern", "concrete", "sculptural", "statement", "architect", "glass"],
    organic: ["nature", "wood", "timber", "earth", "jungle", "tree", "botanical", "organic"],
    "warm-natural": ["warm", "stone", "linen", "wood", "natural", "sun", "terracotta"],
    rustic: ["rustic", "hearth", "fireplace", "timber", "farm", "vineyard", "countryside"],
    "modern-refined": ["modern", "refined", "minimal", "sleek", "concrete", "cinema", "statement"],
    eclectic: ["art", "gallery", "studio", "library", "inspired", "sculptural", "character"],
    "quiet-secluded": ["privacy", "secluded", "disconnect", "quiet", "hideaway", "sanctuary"],
    "social-lively": ["celebrate", "bar", "table", "terrace", "bbq", "family", "sunset"],
    romantic: ["sunset", "candle", "intimate", "secluded", "disconnect", "terrace", "view"],
    adventurous: ["nature", "jungle", "ski", "paddle", "explore", "mountain", "sea access"],
    relaxation: ["disconnect", "pool", "sun", "terrace", "privacy", "slow", "garden"],
    exploration: ["inspired", "art", "culture", "nature", "vineyard", "coast"],
    wellness: ["spa", "sauna", "hammam", "yoga", "jacuzzi", "salt-water", "gym"],
    adventure: ["ski", "paddle", "jungle", "nature", "tennis", "sea access"],
    "private-villa": ["villa", "pool", "privacy", "secluded", "sanctuary"],
    "boutique-hotel": ["inspired", "art", "bar", "terrace", "lounge"],
    "cabin-chalet": ["chalet", "fireplace", "hearth", "ski", "tree", "mountain"],
    "architectural-stay": ["sculptural", "concrete", "modern statement", "minimal zen", "art house"],
    "private-pool": ["pool", "infinity pool", "heated pool", "salt-water pool", "jungle pool"],
    "spa-wellness": ["spa", "sauna", "hammam", "jacuzzi", "yoga", "fitness"],
    views: ["view", "sunset", "horizon", "cliff", "lake-view", "sea", "terrace"],
    architecture: ["architect", "sculptural", "concrete", "minimal", "modern", "art"],
  };

  for (const q of tasteQuestions) {
    for (const val of answersOf(profile, q.dimension)) {
      const terms = keywords[val] ?? [val];
      for (const t of terms) {
        if (hay.includes(t)) score += 2;
      }
    }
  }

  return score;
};

const europeCountries = new Set(["France", "Switzerland", "Portugal", "Spain", "Greece"]);

/**
 * /result: faithful mix of Soho House /houses and /bedrooms —
 * 1) Centered full-bleed warm stone (#EBE3DB) typographic hero (/houses)
 * 2) Sticky 4-segment bordered filter bar + detached full-pill CTA (/bedrooms)
 * 3) Regional 4-column 1:1 square-photo editorial grids with Cardo serif region headings
 *    and clean Title / Location / bold Explore cards (/bedrooms + /houses)
 * 4) 7-dimension Taste Profile grid in the same 4-column 1:1 square language
 * 5) Full-bleed warm peach-cream (#FFEBD4) 2-column editorial split with outline pill button (/bedrooms)
 */
const ResultPage = () => {
  const navigate = useNavigate();
  const profile = useMemo(() => loadTasteProfile(), []);

  usePageTitle("Your taste profile · archtaste");

  useEffect(() => {
    if (profile) track("result_view", { answered: answeredCount(profile), skipped: profile.skipped.length });
  }, [profile]);

  const rankedVillas = useMemo(() => {
    if (!profile) return villas;
    return [...villas]
      .map((villa) => ({ villa, score: scoreVilla(villa, profile) }))
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.villa);
  }, [profile]);

  // Group into Soho House-style regional sections.
  const sections = useMemo(() => {
    const topFour = rankedVillas.slice(0, 4);
    const rest = rankedVillas.slice(4);
    const italy = rest.filter((v) => v.country === "Italy");
    const europe = rest.filter((v) => europeCountries.has(v.country));
    const further = rest.filter((v) => v.country !== "Italy" && !europeCountries.has(v.country));

    return [
      { title: "Closest to your taste", items: topFour },
      { title: "Italy", items: italy },
      { title: "Europe", items: europe },
      { title: "Further afield", items: further },
    ].filter((s) => s.items.length > 0);
  }, [rankedVillas]);

  if (!profile) return <Navigate to="/" replace />;

  const answered = answeredCount(profile);
  const topMatch = rankedVillas[0];

  const retake = () => {
    clearQuizDraft();
    navigate("/");
  };

  return (
    <PageLayout>
      {/* 1. Soho House /houses centered warm-stone typographic hero */}
      <header className="bg-[#EBE3DB] px-gutter py-16 text-center dark:bg-[#191714] md:py-20">
        <div className="mx-auto max-w-[600px]">
          <h1 className="font-serif text-[2.5rem] font-normal leading-[1.15] text-[#121212] dark:text-[#fffef7] md:text-[3.25rem]">
            Your taste profile
          </h1>
          <p className="mt-5 text-[15px] leading-[1.6] text-[#494949] dark:text-ink-soft md:text-[16px]">
            {describeProfile(profile)}
          </p>
        </div>
      </header>

      {/* 2. Soho House /bedrooms + /houses Regional 4-Column Square Grids */}
      <div className="space-y-16 px-gutter pb-20 pt-14 md:space-y-24 md:pb-28 md:pt-20">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="mb-7 font-serif text-[2rem] font-normal leading-[1.15] text-ink md:mb-8 md:text-[2.75rem]">
              {section.title}
            </h2>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-12 md:grid-cols-3 md:gap-x-4 md:gap-y-14 lg:grid-cols-4 lg:gap-x-[18px] lg:gap-y-16">
              {section.items.map((villa) => (
                <li key={villa.id} className="min-w-0">
                  <Link to={`/villa/${villa.id}`} className="group block">
                    <div className="aspect-square overflow-hidden bg-[#F0EEEB] dark:bg-canvas-sunk">
                      <img
                        src={villa.image}
                        alt={villa.name}
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-700 ease-ds-out group-hover:scale-[1.03]"
                      />
                    </div>
                    <h3 className="mt-3 font-sans text-[16px] font-normal leading-snug text-[#121212] dark:text-ink md:text-[18px]">
                      {villa.name}
                    </h3>
                    <p className="mt-1 text-[13px] font-normal text-[#494949] dark:text-ink-soft md:text-[14px]">
                      {villa.location}, {villa.country}
                    </p>
                    <span className="mt-2.5 inline-block text-[14px] font-bold text-[#000000] underline-offset-4 group-hover:underline dark:text-ink">
                      Explore
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {/* 4. Your 7 Taste Dimensions — same 4-column 1:1 square language */}
        <section className="border-t border-[#E5E5E5] pt-14 dark:border-ink/15 md:pt-20">
          <div className="mb-7 flex flex-col justify-between gap-2 md:mb-8 md:flex-row md:items-baseline">
            <h2 className="font-serif text-[2rem] font-normal leading-[1.15] text-ink md:text-[2.75rem]">
              Your preferences
            </h2>
            <p className="text-[14px] text-[#494949] dark:text-ink-soft">
              {answered} of {tasteQuestions.length} answered{profile.skipped.length ? ` · ${profile.skipped.length} skipped` : ""}
            </p>
          </div>

          <ul className="grid grid-cols-2 gap-x-3 gap-y-12 md:grid-cols-3 md:gap-x-4 md:gap-y-14 lg:grid-cols-4 lg:gap-x-[18px] lg:gap-y-16">
            {tasteQuestions.map((q, i) => {
              const choices = answersOf(profile, q.dimension)
                .map((v) => choiceFor(q.dimension, v))
                .filter((c): c is NonNullable<typeof c> => !!c);
              const skipped = profile.skipped.includes(q.dimension);
              return (
                <li key={q.dimension} className="min-w-0">
                  <Link
                    to={`/?step=${i + 1}`}
                    onClick={() => clearQuizDraft()}
                    aria-label={`Change ${q.name.toLowerCase()}`}
                    className="group block"
                  >
                    <div className="flex aspect-square gap-px overflow-hidden bg-[#F0EEEB] dark:bg-canvas-sunk">
                      {choices.length ? (
                        choices.map((c) => (
                          <TastePhoto
                            key={c.value}
                            id={c.photo}
                            className="h-full min-w-0 flex-1"
                            imgClassName="transition-transform duration-700 ease-ds-out group-hover:scale-[1.03]"
                          />
                        ))
                      ) : (
                        <span className="m-auto text-[13px] text-[#6C6C6C] dark:text-ink-subtle">
                          {skipped ? "Skipped" : "Not answered"}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-3 font-sans text-[16px] font-normal leading-snug text-[#121212] dark:text-ink md:text-[18px]">
                      {q.name}
                    </h3>
                    <p className="mt-1 text-[13px] font-normal text-[#494949] dark:text-ink-soft md:text-[14px]">
                      {choices.length > 0 ? choices.map((c) => c.label).join(" · ") : skipped ? "Skipped" : "Not set"}
                    </p>
                    <span className="mt-2.5 inline-block text-[14px] font-bold text-[#000000] underline-offset-4 group-hover:underline dark:text-ink">
                      Change
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {/* 4. Soho House editorial Instagram Story share section with scannable QR code */}
      <TasteStoryShare profile={profile} topMatch={topMatch} />

      {/* 5. Soho House /bedrooms warm peach-cream (#FFEBD4) 2-column bottom split CTA */}
      <section className="bg-[#FFEBD4] px-gutter py-16 dark:bg-[#221c17] md:py-24">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between py-2 lg:col-span-5">
            <h2 className="font-serif text-[2.75rem] font-normal leading-[1.08] text-[#121212] dark:text-[#fffef7] md:text-[4rem]">
              Stay somewhere that feels like you
            </h2>
            <div className="mt-12 max-w-md lg:mt-0">
              <p className="text-[16px] leading-[1.6] text-[#121212]/80 dark:text-[#fffef7]/80 md:text-[18px]">
                Your taste profile is kept on this device and updates whenever you refine an answer. Retake the quiz anytime or explore our full collection of architectural houses.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-2">
                <Button asChild>
                  <Link to="/collections">Explore all houses</Link>
                </Button>
                <Button variant="outline" onClick={retake}>
                  Retake the quiz
                </Button>
              </div>
            </div>
          </div>

          <div className="aspect-[4/5] overflow-hidden bg-[#EBE3DB] dark:bg-canvas-sunk lg:col-span-7 lg:aspect-auto lg:min-h-[680px]">
            <img
              src={topMatch.image}
              alt={topMatch.name}
              className="size-full object-cover"
            />
          </div>
        </div>
      </section>
    </PageLayout>
  );
};

export default ResultPage;
