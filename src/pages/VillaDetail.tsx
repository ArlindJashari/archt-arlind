import { useMemo, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import { VillaResult } from "@/components/VillaResult";
import { VillaGrid } from "@/components/search/SearchParts";
import { BookingBar } from "@/components/villa/BookingBar";
import { Copy, Headline, Label, Marquee, MasonryPhoto, Numbered, PhotoBand, PhotoTile, RevealWords, Row, Stat } from "@/components/villa/Editorial";
import { VillaHero } from "@/components/villa/VillaHero";
import { villas } from "@/data/villas";
import { villaProfiles } from "@/data/villaProfiles";
import { openBooking } from "@/lib/booking";
import { OFF_SEASON_DISCOUNT, isLowSeason, monthNames, offSeasonPrice } from "@/lib/search";
import { Button, Container, Lightbox, PageHeader, PinGrid, Section, Text, type LightboxPhoto } from "@/design-system";

/**
 * A villa, presented the way an architecture studio presents a project: the house full screen, then a free
 * editorial page on a Swiss grid (hairlines, tiny uppercase labels, calm headlines, photographs placed in their
 * own columns, the house by numbers, numbered lists), an invitation on a dark band, kindred houses, and a
 * booking bar fixed to the bottom of the screen.
 */

// "The Après Hearth" -> "AH": the code a studio gives a project ("#AH01").
const initials = (name: string) =>
  name
    .replace(/^The\s+/i, "")
    .split(/\s+/)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 3);

// Masonry heights cycle through this rhythm (as on the home page), so the columns never line up into rows.
const rhythm = [0.8, 1.1, 0.7, 0.95, 1.15, 0.75];

// ["Rustic timber", "Local stone", "Warm finishes"] -> "Rustic timber, local stone and warm finishes."
const materialsLine = (materials: string[]) => {
  const words = materials.map((m, i) => (i ? m.charAt(0).toLowerCase() + m.slice(1) : m));
  return `${words.length > 1 ? `${words.slice(0, -1).join(", ")} and ${words.at(-1)}` : words[0]}.`;
};

const VillaDetail = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const villa = villas.find((v) => v.id === id);
  const [viewing, setViewing] = useState<{ set: LightboxPhoto[]; index: number } | null>(null);

  const kindred = useMemo(
    () => (villa ? villas.filter((v) => v.id !== villa.id && (v.archetype === villa.archetype || v.feelings.some((f) => villa.feelings.includes(f)))).slice(0, 4) : []),
    [villa]
  );

  if (!villa) {
    return (
      <PageLayout>
        <Section>
          <Container className="text-center">
            <PageHeader align="center" title="Villa not found" className="mb-8" />
            <Button asChild variant="outline">
              <Link to="/collections">Back to collections</Link>
            </Button>
          </Container>
        </Section>
      </PageLayout>
    );
  }

  const profile = villaProfiles[villa.id];
  const gallery = villa.gallery ?? [villa.image];
  const photo = (i: number) => gallery[i] ?? villa.image;
  const heroSrc = profile?.hero !== undefined ? photo(profile.hero) : villa.image;
  const architecture = profile?.architecture ?? [];
  const amenities = profile?.amenities ?? [];
  const moments = profile?.moments ?? [];
  const code = `#${initials(villa.name)}`;

  // Every photograph once, the hero first: sections draw from this, so a house with few photos still has some.
  const pool = [...new Set([heroSrc, ...architecture.map((p) => photo(p.i)), ...moments.map(photo), ...amenities.map((p) => photo(p.i)), ...gallery])];
  const pick = (n: number) => pool[n % pool.length];

  const all: LightboxPhoto[] = gallery.map((src) => ({ src }));
  const open = (set: LightboxPhoto[], index: number) => setViewing({ set, index });
  const openAt = (src: string) => open(all, Math.max(0, gallery.indexOf(src)));

  // Arriving from an off-season offer in the search (?offer=<month>): honoured only if that month really is
  // the villa's quiet season and it has a published price.
  const offerMonth = Number(searchParams.get("offer"));
  const offer = offerMonth >= 1 && offerMonth <= 12 && villa.priceFrom && isLowSeason(villa, offerMonth) ? { month: monthNames[offerMonth - 1], price: offSeasonPrice(villa)! } : null;

  const aboutPhoto = moments.length ? photo(moments[0]) : pick(1);
  // The architecture as project tiles: the curated shots with their captions, or whatever photographs there are.
  const tiles = architecture.length ? architecture.map((p) => ({ src: photo(p.i), caption: p.caption })) : pool.slice(0, 2).map((src) => ({ src, caption: undefined }));
  const included = [...villa.amenities, ...amenities.map((a) => a.caption)].filter((a, i, list) => list.findIndex((b) => b.toLowerCase() === a.toLowerCase()) === i);
  const days = moments.map(photo);
  // The full-width bands: the house's own hero shot after its introduction, then a last view of it.
  const bandAfterArchitecture = architecture.length > 1 ? photo(architecture[architecture.length - 1].i) : pick(2);
  // The running band: the house in a few words.
  const marquee = [villa.location, ...(profile?.traits ?? []), villa.archetype, villa.country];

  let n = 0;
  const next = () => ++n;

  return (
    <PageLayout>
      <VillaHero villa={villa} />

      <Marquee words={marquee} />

      {/* The project line, as a studio heads a case study: three facts across the top of the page. */}
      <div className="grid grid-cols-2 gap-6 px-gutter py-8 text-ink md:grid-cols-12">
        <Label className="md:col-span-3">
          {code} &ensp;{villa.name}
        </Label>
        <Label className="text-right md:col-span-5 md:text-center">
          {villa.archetype}
          {villa.secondaryArchetype && ` · ${villa.secondaryArchetype}`}
        </Label>
        <Label className="col-span-2 opacity-60 md:col-span-4 md:text-right">
          {villa.location}, {villa.country}
        </Label>
      </div>

      {offer && (
        <div className="px-gutter pb-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-ink/15 py-4">
            <span className="rounded-full bg-ink px-2.5 py-1 text-micro font-semibold text-canvas">−{Math.round(OFF_SEASON_DISCOUNT * 100)}% off-season</span>
            <Text variant="small" className="flex-1">
              {offer.month} is the house's quiet season, so a stay that starts then is {Math.round(OFF_SEASON_DISCOUNT * 100)}% less: from €{offer.price.toLocaleString()} a week instead of €
              {villa.priceFrom!.toLocaleString()}.
            </Text>
          </div>
        </div>
      )}

      {/* About the house: the headline and copy in one column, the photograph in its own. */}
      <Row id="about" index={next()} label="About the house">
        <div className="grid gap-10 md:grid-cols-9 md:gap-6">
          <div className="flex flex-col gap-8 md:col-span-4">
            <Headline>{villa.shortDescription}</Headline>
            <Copy>
              <p>{villa.feelsLike}</p>
              <p>{villa.longStory}</p>
              <p>
                <span className="opacity-60">Best for </span>
                {villa.bestFor.charAt(0).toLowerCase() + villa.bestFor.slice(1)}.
              </p>
            </Copy>
          </div>
          <div className="md:col-span-5">
            <PhotoTile src={aboutPhoto} code={`${code}01`} caption={profile?.traits.join(" · ")} ratio="aspect-[4/5]" onOpen={() => openAt(aboutPhoto)} />
          </div>
        </div>
      </Row>

      {/* The house itself, across the whole page. */}
      <PhotoBand src={heroSrc} code={code} caption={`${villa.name} · ${villa.location}`} onOpen={() => openAt(heroSrc)} />

      {/* The house by numbers. */}
      <Row index={next()} label="By numbers">
        <Headline className="max-w-md">{villa.name} by numbers</Headline>
        <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
          <Stat value={villa.guests} label="guests, at most" />
          <Stat value={villa.bedrooms} label="bedrooms" />
          {villa.priceFrom ? <Stat value={Math.round(villa.priceFrom / 100) / 10} prefix="€" suffix="k" label="a week, from" /> : <Stat value={villa.amenities.length} label="amenities" />}
          <Stat value={gallery.length} label={gallery.length === 1 ? "photograph" : "photographs"} />
        </div>
      </Row>

      {/* The architecture, as project tiles. */}
      <Row id="architecture" index={next()} label="Architecture">
        <div className="grid gap-6 md:grid-cols-9">
          <Headline className="md:col-span-5">{materialsLine(villa.materials)}</Headline>
        </div>
        <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2">
          {tiles.map((t, i) => (
            <PhotoTile key={t.src} src={t.src} code={`${code}${String(i + 2).padStart(2, "0")}`} caption={t.caption} ratio={i % 3 === 0 ? "aspect-[4/3]" : "aspect-[5/4]"} onOpen={() => openAt(t.src)} />
          ))}
        </div>
        <div className="mt-12">
          <Label className="mb-2 block opacity-60">Materials</Label>
          <Numbered items={villa.materials} />
        </div>
      </Row>

      {bandAfterArchitecture !== heroSrc && <PhotoBand src={bandAfterArchitecture} code={`${code}${String(tiles.length + 2).padStart(2, "0")}`} caption={architecture.at(-1)?.caption} onOpen={() => openAt(bandAfterArchitecture)} />}

      {/* What comes with the house: a numbered list, like a studio's terms. */}
      <Row id="included" index={next()} label="Included">
        <Headline className="max-w-md">Yours for the stay</Headline>
        <div className="mt-10">
          <Numbered items={included.slice(0, 12)} aside={() => "Included"} />
        </div>
      </Row>

      {/* The days there. */}
      {days.length > 1 && (
        <Row index={next()} label="The days here">
          <Headline className="max-w-md">Light, views and the small rituals of a stay</Headline>
          {/* The home page's masonry: heights in a rhythm, columns drifting at their own pace. */}
          <PinGrid className="mt-10">
            {days.map((src, i) => (
              <MasonryPhoto key={src} src={src} ratio={rhythm[i % rhythm.length]} onOpen={() => open(days.map((s) => ({ src: s })), i)} />
            ))}
          </PinGrid>
        </Row>
      )}

      {/* Why guests choose it: a statement, signed. */}
      <Row index={next()} label="Why guests choose it">
        <div className="grid gap-6 md:grid-cols-9">
          <div className="md:col-span-7">
            {/* Lights up word by word as it is read. */}
            <RevealWords text={villa.whyGuestsChooseIt.map((r) => `${r.charAt(0).toUpperCase()}${r.slice(1)}.`).join(" ")} style={{ lineHeight: 1.05, letterSpacing: "-0.03em" }} />
            <div className="mt-10 flex flex-col gap-1">
              <Label>The archtaste curators</Label>
              <Label className="opacity-60">{villa.experienceTags.join(" · ")}</Label>
            </div>
          </div>
        </div>
      </Row>

      {/* The invitation, on a dark band across the page. */}
      <Row index={next()} label="Stay here" tone="deep">
        <div className="grid gap-10 md:grid-cols-9 md:gap-6">
          <Headline className="md:col-span-5">Tell us your dates, and we'll prepare the house for you.</Headline>
          <div className="flex flex-col items-start gap-6 md:col-span-4">
            <Copy>
              <p>A curator who knows {villa.name} replies within 24 hours, with the house's availability and everything it can arrange for your stay.</p>
            </Copy>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={openBooking} className="flex items-center gap-2 rounded-full bg-canvas px-6 py-3 text-small font-semibold text-ink transition-opacity duration-fast hover:opacity-90">
                Choose your dates
                <ArrowRight className="size-4" />
              </button>
              <Link to="/concierge" className="flex items-center rounded-full border border-on-deep/30 px-6 py-3 text-small font-semibold transition-colors duration-fast hover:border-on-deep/70">
                Ask our concierge
              </Link>
            </div>
          </div>
        </div>
      </Row>

      {/* Kindred houses, as Collections shows villas. */}
      {kindred.length > 0 && (
        <Row index={next()} label="Kindred characters">
          <div className="mb-8 flex items-baseline justify-between gap-4">
            <Headline>Villas with a similar soul</Headline>
            <Link to={`/collections?taste=${encodeURIComponent(villa.archetype)}`} className="shrink-0 text-small underline-offset-4 hover:underline">
              Explore all
            </Link>
          </div>
          <VillaGrid>
            {kindred.map((v) => (
              <VillaResult key={v.id} villa={v} />
            ))}
          </VillaGrid>
        </Row>
      )}

      {villa.photoNote && (
        <Text variant="caption" tone="subtle" className="px-gutter pb-6">
          {villa.photoNote}
        </Text>
      )}

      {/* Room for the booking bar at the end of the page. */}
      <div aria-hidden className="h-24" />
      <BookingBar villa={villa} />

      <Lightbox photos={viewing?.set ?? []} index={viewing?.index ?? null} onIndex={(index) => setViewing((v) => (v && index !== null ? { ...v, index } : null))} label={villa.name} />
    </PageLayout>
  );
};

export default VillaDetail;
