import { useMemo, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { ArrowRight, Check, Images } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import VillaCard from "@/components/VillaCard";
import { villas, type Villa } from "@/data/villas";
import { villaProfiles, type ProfilePhoto } from "@/data/villaProfiles";
import { OFF_SEASON_DISCOUNT, isLowSeason, monthNames, offSeasonPrice } from "@/lib/search";
import {
  Button,
  Chip,
  Container,
  Eyebrow,
  Lightbox,
  NumberedList,
  PageHeader,
  Section,
  SectionHeader,
  Stat,
  Text,
  cn,
  type LightboxPhoto,
} from "@/design-system";

// Heights cycle so a row of photos never lines up like a contact sheet.
const rowRatios = ["aspect-[4/5]", "aspect-[3/4]", "aspect-[4/5]", "aspect-[5/6]"];

/** A captioned photo that opens the lightbox: the editorial "project" tile of the architecture and amenity rows. */
const CaptionedPhoto = ({ src, caption, label, ratio, onOpen }: { src: string; caption: string; label: string; ratio: string; onOpen: () => void }) => (
  <button type="button" onClick={onOpen} className="group block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
    <div className={cn("overflow-hidden rounded-tile bg-canvas-sunk", ratio)}>
      <img src={src} alt={caption} loading="lazy" className="size-full object-cover transition-transform duration-slow ease-ds-out group-hover:scale-105" />
    </div>
    <div className="mt-3 flex items-baseline justify-between gap-3">
      <Text variant="small" weight="semibold">
        {caption}
      </Text>
      <Text as="span" variant="micro" tone="subtle" className="shrink-0 uppercase tracking-eyebrow">
        {label}
      </Text>
    </div>
  </button>
);

const VillaDetail = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const villa = villas.find((v) => v.id === id);
  const [viewing, setViewing] = useState<{ set: LightboxPhoto[]; index: number } | null>(null);

  const kindred = useMemo(
    () => (villa ? villas.filter((v) => v.id !== villa.id && (v.archetype === villa.archetype || v.feelings.some((f) => villa.feelings.includes(f)))).slice(0, 3) : []),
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

  const all: LightboxPhoto[] = gallery.map((src) => ({ src }));
  const toSet = (items: ProfilePhoto[]) => items.map((p) => ({ src: photo(p.i), caption: p.caption }));
  const architecture = profile?.architecture ?? [];
  const amenities = profile?.amenities ?? [];
  const moments = profile?.moments ?? [];
  const momentSet = moments.map((i) => ({ src: photo(i) }));

  const open = (set: LightboxPhoto[], index: number) => setViewing({ set, index });

  // Arriving from an off-season offer in the search (?offer=<month>): honoured only if that month really is
  // the villa's quiet season and it has a published price.
  const offerMonth = Number(searchParams.get("offer"));
  const offer = offerMonth >= 1 && offerMonth <= 12 && villa.priceFrom && isLowSeason(villa, offerMonth) ? { month: monthNames[offerMonth - 1], price: offSeasonPrice(villa)! } : null;

  return (
    <PageLayout>
      {/* Hero: the house, and its character as a name. */}
      <Section flush className="pt-3 md:pt-4">
        <Container>
          <div className="relative overflow-hidden rounded-frame bg-canvas-sunk" style={{ height: "min(84svh, 880px)", minHeight: "520px" }}>
            <img data-parallax="0.08" src={heroSrc} alt={villa.name} className="absolute inset-0 size-full object-cover" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-deep/80 via-deep/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex flex-col gap-6 p-6 md:flex-row md:items-end md:justify-between md:p-10 lg:p-14">
              <div className="max-w-3xl">
                <Text variant="micro" tone="image" className="mb-4 uppercase tracking-eyebrow opacity-90">
                  {villa.location}, {villa.country}
                </Text>
                <Text variant="display-xl" tone="image" as="h1" balance>
                  {villa.name}.
                </Text>
                {profile && (
                  <Text variant="title" tone="image" weight="regular" className="mt-5 max-w-xl opacity-90">
                    “{profile.motto}”
                  </Text>
                )}
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {profile?.traits.map((t) => (
                  <Chip key={t} variant="inverse" size="md">
                    {t}
                  </Chip>
                ))}
                {gallery.length > 1 && (
                  <Button variant="inverse" shape="pill" onClick={() => open(all, 0)}>
                    <Images className="size-4" />
                    All {gallery.length} photos
                  </Button>
                )}
              </div>
            </div>
          </div>
          {villa.photoNote && (
            <Text variant="caption" tone="subtle" className="mt-3">
              {villa.photoNote}
            </Text>
          )}

          {/* The practical essentials, straight under the photo. */}
          <div className="mt-8 grid grid-cols-2 items-end gap-x-8 gap-y-6 border-b border-ink/10 pb-8 md:mt-10 md:grid-cols-[repeat(4,auto)_1fr] md:gap-x-14">
            <Stat label="Sleeps" value={`Up to ${villa.guests}`} />
            <Stat label="Bedrooms" value={villa.bedrooms} />
            <Stat
              label={offer ? `From, in ${offer.month}` : "From"}
              value={
                offer ? (
                  <>
                    <span className="mr-2 font-normal text-ink-soft line-through">€{villa.priceFrom!.toLocaleString()}</span>€{offer.price.toLocaleString()} / week
                  </>
                ) : villa.priceFrom ? (
                  `€${villa.priceFrom.toLocaleString()} / week`
                ) : (
                  "On request"
                )
              }
            />
            <Stat label="Taste" value={villa.archetype} />
            <div className="col-span-2 flex flex-wrap gap-2 md:col-span-1 md:justify-end">
              <Button asChild shape="pill">
                <Link to={offer ? `/contact?villa=${villa.id}&offer=${offerMonth}` : "/contact"}>
                  {offer ? "Ask for this rate" : "Check availability"}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild shape="pill" variant="outline">
                <Link to="/contact">Speak with a curator</Link>
              </Button>
            </div>
          </div>
          {offer && (
            <div className="mt-6 flex animate-ds-rise flex-wrap items-center gap-x-4 gap-y-2 rounded-card border border-ink/15 px-5 py-4">
              <span className="rounded-full bg-ink px-2.5 py-1 text-micro font-semibold text-canvas">−{Math.round(OFF_SEASON_DISCOUNT * 100)}% off-season</span>
              <Text variant="small" className="flex-1">
                {offer.month} is the house's quiet season, so for your stay it is {Math.round(OFF_SEASON_DISCOUNT * 100)}% less: from €{offer.price.toLocaleString()} a week instead of €
                {villa.priceFrom!.toLocaleString()}.
              </Text>
            </div>
          )}
        </Container>
      </Section>

      {/* Its character. */}
      <Section>
        <Container className={cn("grid gap-10 md:gap-16", moments.length > 0 && "md:grid-cols-2 md:items-center")}>
          <div className="max-w-2xl">
            <Eyebrow className="mb-5">Meet {villa.name}</Eyebrow>
            <Text variant="headline" as="h2" balance>
              {villa.shortDescription}
            </Text>
            <Text variant="body" tone="soft" className="mt-6">
              {villa.feelsLike}
            </Text>
            <div className="mt-8 border-t border-ink/10 pt-6">
              <Text variant="micro" tone="subtle" className="mb-2 uppercase tracking-eyebrow">
                Best for
              </Text>
              <Text variant="body">{villa.bestFor}</Text>
            </div>
          </div>
          {moments.length > 0 && (
            <button type="button" onClick={() => open(momentSet, 0)} className="group overflow-hidden rounded-frame bg-canvas-sunk focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
              <div className="aspect-[4/5] overflow-hidden">
                <img data-parallax src={photo(moments[0])} alt="" loading="lazy" className="size-full object-cover" />
              </div>
            </button>
          )}
        </Container>
      </Section>

      {/* The architecture. */}
      <Section className="pt-0 md:pt-0">
        <Container>
          <SectionHeader title="The architecture" lead={villa.longStory} />
          {architecture.length > 0 && (
            <div className="grid grid-cols-2 items-end gap-x-4 gap-y-8 md:gap-x-6 lg:grid-cols-4">
              {architecture.map((p, i) => (
                <CaptionedPhoto key={p.i} src={photo(p.i)} caption={p.caption} label={String(i + 1).padStart(2, "0")} ratio={rowRatios[i % rowRatios.length]} onOpen={() => open(toSet(architecture), i)} />
              ))}
            </div>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <Text as="span" variant="micro" tone="subtle" className="mr-2 uppercase tracking-eyebrow">
              Materials
            </Text>
            {villa.materials.map((m) => (
              <Chip key={m} variant="outline">
                {m}
              </Chip>
            ))}
          </div>
        </Container>
      </Section>

      {/* What comes with the house. */}
      <Section tone="sunk">
        <Container>
          <SectionHeader title="Yours for the stay" lead="Everything the house puts at your disposal, from the pool to the smallest ritual." />
          {amenities.length > 0 && (
            <div className="mb-10 grid grid-cols-2 items-end gap-x-4 gap-y-8 md:mb-12 md:gap-x-6 lg:grid-cols-4">
              {amenities.map((p, i) => (
                <CaptionedPhoto key={p.i} src={photo(p.i)} caption={p.caption} label="Included" ratio={rowRatios[(i + 1) % rowRatios.length]} onOpen={() => open(toSet(amenities), i)} />
              ))}
            </div>
          )}
          <ul className="grid grid-cols-1 gap-x-8 gap-y-3 border-t border-ink/10 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {villa.amenities.map((a) => (
              <li key={a} className="flex items-center gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-ink/15">
                  <Check className="size-3.5" />
                </span>
                <Text as="span" variant="small">
                  {a}
                </Text>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* The atmosphere, shot the way the house is lived: a square grid, like its feed. */}
      {moments.length > 1 && (
        <Section>
          <Container>
            <SectionHeader title="The days here" lead="Light, views and the small rituals of a stay." />
            <div className="grid grid-cols-2 gap-1.5 md:grid-cols-3 md:gap-2">
              {moments.map((i, n) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => open(momentSet, n)}
                  aria-label={`Open photo ${n + 1} of ${moments.length}`}
                  className="group relative aspect-square overflow-hidden rounded-chip bg-canvas-sunk focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  <img src={photo(i)} alt="" loading="lazy" className="size-full object-cover transition-transform duration-slow ease-ds-out group-hover:scale-105" />
                  <span aria-hidden className="absolute inset-0 bg-deep/0 transition-colors duration-base group-hover:bg-deep/15" />
                </button>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* Why people choose it. */}
      <Section className={cn(moments.length <= 1 && "pt-0 md:pt-0")}>
        <Container className="grid gap-10 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <div>
            <Eyebrow className="mb-5">Why guests choose it</Eyebrow>
            <Text variant="headline" as="h2" balance>
              What {villa.name} does best.
            </Text>
            <div className="mt-8 flex flex-wrap gap-2">
              {villa.experienceTags.map((tag) => (
                <Chip key={tag} variant="soft">
                  {tag}
                </Chip>
              ))}
            </div>
          </div>
          <NumberedList items={villa.whyGuestsChooseIt.map((reason) => ({ title: reason }))} />
        </Container>
      </Section>

      {/* The invitation. */}
      <Section tone="deep">
        <Container className="flex flex-col items-center text-center">
          <Eyebrow tone="inverse" className="mb-5">
            {villa.location}, {villa.country}
          </Eyebrow>
          <Text variant="display" tone="inverse" as="h2" balance className="max-w-3xl">
            Ready to meet {villa.name}?
          </Text>
          <Text variant="body" tone="inverse" className="mt-5 max-w-lg opacity-80">
            Tell us your dates and who is coming. A curator who knows the house replies within 24 hours.
          </Text>
          <div className="mt-8 flex flex-wrap justify-center gap-2">
            <Button asChild variant="inverse" shape="pill" size="lg">
              <Link to="/contact">Check availability</Link>
            </Button>
          </div>
        </Container>
      </Section>

      {kindred.length > 0 && (
        <Section>
          <Container>
            <SectionHeader title="Kindred characters" lead="Villas with a similar soul." action={{ label: "Explore all", to: `/collections?taste=${encodeURIComponent(villa.archetype)}` }} />
            <div className="grid grid-cols-1 items-start gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {kindred.map((v: Villa, i) => (
                <VillaCard key={v.id} villa={v} ratio={[1.3, 1.05, 1.2][i]} className="w-full" />
              ))}
            </div>
          </Container>
        </Section>
      )}

      <Lightbox photos={viewing?.set ?? []} index={viewing?.index ?? null} onIndex={(index) => setViewing((v) => (v && index !== null ? { ...v, index } : null))} label={villa.name} />
    </PageLayout>
  );
};

export default VillaDetail;
