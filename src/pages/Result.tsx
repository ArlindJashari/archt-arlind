import { useEffect, useMemo } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import { Button, Container, ListingCard, ListingGrid, Section, Text, usePhone } from "@/design-system";
import { VillaCardListing, VillaFeedItem } from "@/components/VillaResult";
import { TastePhoto } from "@/components/taste/TastePhoto";
import { TasteStoryShare, TasteStoryTrigger } from "@/components/result/TasteStoryShare";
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
 * /result: built with the unified Archtaste design system —
 * 1) Centered sunk-stone typographic hero
 * 2) Regional 4-column square-photo listing grids using VillaCardListing (FeedItem on phones)
 * 3) 7-dimension Taste Profile grid in the same ListingGrid + ListingCard language
 * 4) Instagram Story share section
 * 5) Sunk-stone 2-column bottom split CTA
 */
const ResultPage = () => {
  const navigate = useNavigate();
  const phone = usePhone();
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
      {/* 1. Compact centered sunk-surface typographic hero */}
      <Section tone="sunk" flush className="py-10 text-center md:py-12">
        <Container className="max-w-xl">
          <Text as="h1" variant="headline" balance>
            Your taste profile
          </Text>
          <Text variant="body" tone="soft" balance className="mx-auto mt-3 max-w-lg">
            {describeProfile(profile)}
          </Text>
          <TasteStoryTrigger profile={profile} topMatch={topMatch} className="mt-5" />
        </Container>
      </Section>

      {/* 2. Regional 4-Column Square Grids (same ListingCard language as Collections, Journal & Tastes) */}
      <Section>
        <Container className="space-y-16 md:space-y-24">
          {sections.map((section, sectionIdx) => (
            <section key={section.title}>
              <Text as="h2" variant="headline" className="mb-6 md:mb-8">
                {section.title}
              </Text>
              {phone ? (
                <div className="flex flex-col gap-6">
                  {section.items.map((villa, i) => (
                    <VillaFeedItem key={villa.id} villa={villa} priority={sectionIdx === 0 && i < 2} />
                  ))}
                </div>
              ) : (
                <ListingGrid>
                  {section.items.map((villa, i) => (
                    <VillaCardListing key={villa.id} villa={villa} priority={sectionIdx === 0 && i < 4} />
                  ))}
                </ListingGrid>
              )}
            </section>
          ))}

          {/* 3. Your 7 Taste Dimensions — same ListingGrid + ListingCard language */}
          <section className="border-t border-ink/10 pt-14 md:pt-20">
            <div className="mb-6 flex flex-col justify-between gap-2 md:mb-8 md:flex-row md:items-baseline">
              <Text as="h2" variant="headline">
                Your preferences
              </Text>
              <Text variant="small" tone="soft">
                {answered} of {tasteQuestions.length} answered{profile.skipped.length ? ` · ${profile.skipped.length} skipped` : ""}
              </Text>
            </div>

            <ListingGrid>
              {tasteQuestions.map((q, i) => {
                const choices = answersOf(profile, q.dimension)
                  .map((v) => choiceFor(q.dimension, v))
                  .filter((c): c is NonNullable<typeof c> => !!c);
                const skipped = profile.skipped.includes(q.dimension);
                return (
                  <ListingCard
                    key={q.dimension}
                    to={`/?step=${i + 1}`}
                    onClick={() => clearQuizDraft()}
                    aria-label={`Change ${q.name.toLowerCase()}`}
                    name={q.name}
                    meta={choices.length > 0 ? choices.map((c) => c.label).join(" · ") : skipped ? "Skipped" : "Not set"}
                    media={
                      <span className="flex size-full gap-px">
                        {choices.length ? (
                          choices.map((c) => (
                            <TastePhoto
                              key={c.value}
                              id={c.photo}
                              className="h-full min-w-0 flex-1"
                              imgClassName="transition-transform duration-slow ease-ds-out group-hover:scale-105"
                            />
                          ))
                        ) : (
                          <Text as="span" variant="caption" tone="subtle" className="m-auto">
                            {skipped ? "Skipped" : "Not answered"}
                          </Text>
                        )}
                      </span>
                    }
                  />
                );
              })}
            </ListingGrid>
          </section>
        </Container>
      </Section>

      {/* 4. Instagram Story share section with scannable QR code */}
      <TasteStoryShare profile={profile} topMatch={topMatch} />

      {/* 5. Sunk-surface 2-column bottom split CTA */}
      <Section tone="sunk">
        <Container>
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-between py-2 lg:col-span-5">
              <Text as="h2" variant="display" balance>
                Stay somewhere that feels like you
              </Text>
              <div className="mt-10 max-w-md lg:mt-0">
                <Text variant="body" tone="soft">
                  Your taste profile is kept on this device and updates whenever you refine an answer. Retake the quiz anytime or explore our full collection of architectural houses.
                </Text>
                <div className="mt-7 flex flex-wrap items-center gap-2">
                  <Button asChild size="lg">
                    <Link to="/collections">Explore all houses</Link>
                  </Button>
                  <Button variant="outline" size="lg" onClick={retake}>
                    Retake the quiz
                  </Button>
                </div>
              </div>
            </div>

            <div className="aspect-[4/5] overflow-hidden rounded-tile bg-canvas lg:col-span-7 lg:aspect-auto lg:min-h-[36rem]">
              <img
                src={topMatch.image}
                alt={topMatch.name}
                className="size-full object-cover"
              />
            </div>
          </div>
        </Container>
      </Section>
    </PageLayout>
  );
};

export default ResultPage;
