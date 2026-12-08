import { useEffect, useState } from "react";
import PageLayout from "@/components/PageLayout";
import { TastePhoto } from "@/components/taste/TastePhoto";
import { FeatureSplit, PhotoBanner, PhotoRow, Text, TextLink, TextSplit, cn } from "@/design-system";
import { profiles } from "@/data/taste/profiles";
import { photos, type PhotoId } from "@/data/taste/imagery";
import { track } from "@/lib/analytics";
import { usePageTitle } from "@/hooks/use-page-title";

const scenes: PhotoId[] = ["introSeaVilla", "introSandHouse", "introJunglePool", "introFirepit"];

/** This page's own photograph for each of the nine tastes. */
const tastePhoto: Record<string, PhotoId> = {
  "quiet-purist": "introQuiet",
  "canopy-dweller": "introCanopy",
  "terracotta-wanderer": "introTerracotta",
  "shadow-sculptor": "introShadow",
  "horizon-seeker": "introHorizon",
  "gallery-wanderer": "introGallery",
  "long-table-host": "introLongTable",
  "clear-line-modernist": "introClearLine",
  "candlelit-romantic": "introCandle",
};

/** The staggered wall: what the questions ask, each in its own size, as Soho Home hangs a room. */
const wall: { id: PhotoId; name: string; shape: string }[][] = [
  [
    { id: "introIslandVilla", name: "Where you stay", shape: "aspect-[4/3] md:w-[38%]" },
    { id: "introPalmDoor", name: "The architecture", shape: "aspect-[4/5] md:w-[21%]" },
    { id: "introSeaRoom", name: "The rooms", shape: "aspect-[8/7] md:w-[28%]" },
  ],
  [
    { id: "introOliveDusk", name: "The mood", shape: "aspect-[4/5] md:w-[28%]" },
    { id: "introCapeCourt", name: "The reason you go", shape: "aspect-[4/3] md:w-[38%]" },
    { id: "introSunkenLounge", name: "The one feature", shape: "aspect-[4/5] md:w-[18%]" },
  ],
];

const photo = (id: PhotoId, eager?: boolean) => <TastePhoto id={id} eager={eager} className="size-full" />;

const Start = ({ location, children }: { location: string; children: string }) => (
  <TextLink to="/quiz/play" onClick={() => track("cta_click", { location })}>
    {children}
  </TextLink>
);

/** /quiz: the invitation, laid out after Soho Home's front page. The questions live at /quiz/play. */
const QuizIntro = () => {
  usePageTitle("archtaste · Discover your taste in places");
  const [active, setActive] = useState(0);

  useEffect(() => {
    track("landing_view");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % scenes.length), 6500);
    return () => window.clearInterval(id);
  }, []);

  return (
    <PageLayout>
      <PhotoBanner
        place="foot"
        className="-mt-[calc(var(--ds-nav-h)-var(--ds-strip-h))] h-[calc(100svh-var(--ds-strip-h))] min-h-[32rem]"
        media={scenes.map((id, i) => (
          <TastePhoto key={id} id={id} eager={i === 0} className={cn("absolute inset-0 transition-opacity duration-slow ease-ds-out", i === active ? "opacity-100" : "opacity-0")} />
        ))}
      >
        <Text as="h1" variant="headline" tone="inherit" balance>
          Discover your taste in places
        </Text>
        <Start location="intro">Take the quiz</Start>
      </PhotoBanner>

      <PhotoRow square title="Nine tastes" items={profiles.map((p) => ({ id: p.id, image: photos[tastePhoto[p.id] ?? p.hero].src, name: p.name, to: `/p/${p.id}` }))} />

      <PhotoBanner className="h-[75vw] max-h-[45rem] min-h-[26rem] md:h-[50vw]" media={photo("introLanternLounge")}>
        <Text as="h2" variant="headline" tone="inherit" balance>
          Taste is easier to see than to say
        </Text>
        <Text variant="small" tone="inherit" className="mt-3 max-w-md">
          Seven questions, answered with photographs. Under a minute, and no account needed.
        </Text>
        <Start location="statement">Start now</Start>
      </PhotoBanner>

      <section aria-labelledby="wall-title" className="px-6 py-12">
        <Text as="h2" id="wall-title" variant="title" className="mb-5 font-sans font-light">
          Choose with your eyes
        </Text>
        <div className="grid grid-cols-2 items-start gap-3 md:flex md:flex-col md:items-stretch md:gap-12">
          {wall.map((row, r) => (
            <ul key={r} className="contents md:flex md:items-start md:justify-between md:gap-3">
              {row.map((t) => (
                <li key={t.id} className={t.shape.replace(/aspect-\S+ /, "")}>
                  <div className={t.shape.split(" ")[0]}>{photo(t.id)}</div>
                  <Text variant="small" className="mt-3">
                    {t.name}
                  </Text>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </section>

      <FeatureSplit title="Your taste profile" inset={photo("introTallWindows")} media={photo("introMistPool")}>
        <Text variant="small" tone="inherit">
          Written from your own answers: your places, styles, atmosphere, the kind of stay and the one feature that matters most. Share the card with friends, and leave your email to hear first when places matched to it open.
        </Text>
        <Start location="profile">Discover yours</Start>
      </FeatureSplit>

      <section className="grid gap-6 px-6 py-12 md:grid-cols-2 md:gap-3">
        {[
          { to: "/profiles", id: "introMintHouse" as PhotoId, title: "See all nine tastes" },
          { to: "/journal", id: "introCourtHall" as PhotoId, title: "Stories from the journal" },
        ].map((c) => (
          <TextLink key={c.to} to={c.to} className="group block">
            <span className="block aspect-[4/3] overflow-hidden">{photo(c.id)}</span>
            <Text as="span" variant="lead" className="mt-3 block group-hover:underline">
              {c.title}
            </Text>
          </TextLink>
        ))}
      </section>

      <TextSplit title="From Architecture Wave" media={photo("introDuskTerrace")}>
        <Text variant="small">The architecture and travel platform followed by more than a million people. We're starting with taste, and curating the places to match it.</Text>
        <Start location="footer-band">Discover your taste</Start>
      </TextSplit>
    </PageLayout>
  );
};

export default QuizIntro;
