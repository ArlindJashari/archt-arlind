import { useMemo, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import { VillaFeedItem, VillaResult } from "@/components/VillaResult";
import { VillaGrid } from "@/components/search/SearchParts";
import { BookingBar } from "@/components/villa/BookingBar";
import { Headline, Row } from "@/components/villa/Editorial";
import { StayInvite } from "@/components/villa/StayInvite";
import { useStay } from "@/components/villa/useStay";
import { VillaHero } from "@/components/villa/VillaHero";
import { FactsStrip, Gallery, Services, Statement } from "@/components/villa/VillaSections";
import { villaPhotos } from "@/data/villaMood";
import { villas } from "@/data/villas";
import { villaProfiles } from "@/data/villaProfiles";
import { highlights } from "@/lib/highlights";
import { OFF_SEASON_DISCOUNT, isLowSeason, monthNames, offSeasonPrice } from "@/lib/search";
import { Button, Container, Lightbox, PageHeader, Section, Text, usePhone, type LightboxPhoto } from "@/design-system";

/**
 * A villa, presented like a luxury house's listing on the site's warm dark (night): the house full screen with its name
 * large, its facts and a card for the rate and dates anchored to the foot; a line on what sets it apart in the
 * collection; a statement over a photograph that fades into the page, with its strengths as numbered rows; its
 * services as icons; a gallery one photograph at a time; an invitation; kindred houses; and a booking bar fixed to
 * the bottom of the screen (on wide screens, once the hero's card has scrolled away).
 */

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const upperFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const VillaDetail = () => {
  const { id } = useParams();
  const phone = usePhone();
  const [searchParams] = useSearchParams();
  const villa = villas.find((v) => v.id === id);
  const [viewing, setViewing] = useState<{ set: LightboxPhoto[]; index: number } | null>(null);
  // The stay being planned, shared by the hero's card, the invitation and the booking bar.
  const stayState = useStay(villa);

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
  // The house's own photo shoot where it has one, otherwise the shared mood set.
  const photos = villaPhotos(villa, profile);
  const gallery = photos.gallery.map((p) => p.src);
  const amenities = profile?.amenities ?? [];

  const all: LightboxPhoto[] = photos.gallery.map(({ src, caption }) => ({ src, caption }));
  const open = (set: LightboxPhoto[], index: number) => setViewing({ set, index });
  // The house's own photographs, as the profile captions them: words in its text that name one show it.
  const own: LightboxPhoto[] = [...(profile?.architecture ?? []), ...(profile?.amenities ?? [])].flatMap(({ i, caption }) => (villa.gallery?.[i] ? [{ src: villa.gallery[i], caption }] : []));

  // Arriving from an off-season offer in the search (?offer=<month>): honoured only if that month really is
  // the villa's quiet season and it has a published price.
  const offerMonth = Number(searchParams.get("offer"));
  const offer = offerMonth >= 1 && offerMonth <= 12 && villa.priceFrom && isLowSeason(villa, offerMonth) ? { month: monthNames[offerMonth - 1], price: offSeasonPrice(villa)! } : null;

  // Under the hero, what no other section says: how the house stands out in the collection.
  const facts = highlights(villa, villas);
  const included =[...villa.amenities, ...amenities.map((a) => a.caption)].filter((a, i, list) => list.findIndex((b) => b.toLowerCase() === a.toLowerCase()) === i);
  const strengths = villa.whyGuestsChooseIt.map((title, i) => ({ title, aside: villa.experienceTags[i] ?? upperFirst(villa.atmosphere[i] ?? "") }));

  return (
    <PageLayout>
      <VillaHero villa={villa} photo={photos.hero} photos={gallery} onPhotos={(i) => open(all, i)} stay={stayState.stay} requested={stayState.requested} />

      {facts.length > 0 && <FactsStrip facts={facts} />}

      {offer && (
        <div className="bg-night px-gutter py-6 text-on-deep">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center">
            <span className=" bg-on-deep px-2.5 py-1 text-micro font-semibold text-night">−{Math.round(OFF_SEASON_DISCOUNT * 100)}% off-season</span>
            <Text variant="small" tone="inherit" className="opacity-85">
              In {offer.month}, the house's quiet season: from €{offer.price.toLocaleString()} a week instead of €{villa.priceFrom!.toLocaleString()}.
            </Text>
          </div>
        </div>
      )}

      <Statement
        photo={photos.interior}
        statement={`${villa.name} is more than a house to stay in — it's ${lowerFirst(villa.feelsLike).replace(/\.$/, "")}.`}
        note={[villa.longStory, `Best for ${lowerFirst(villa.bestFor)}.`]}
        strengths={strengths}
        photos={own.map((p) => ({ src: p.src, caption: p.caption ?? "" }))}
        onPhoto={(i) => open(own, i)}
      />

      <Services items={included.slice(0, 9)} promise="A house visited and chosen in person by our curators, who know it well and answer your questions within 24 hours." />

      {gallery.length > 1 && <Gallery photos={all} onOpen={(i) => open(all, i)} />}

      {/* The invitation, on the same warm dark: what to do next, given the stay planned so far. */}
      <StayInvite villa={villa} state={stayState} offerMonth={offer?.month} />

      {/* Kindred houses, on the light page, as Collections shows villas. */}
      {kindred.length > 0 && (
        <Row index={2} label="Kindred characters">
          <div className="mb-8 flex items-baseline justify-between gap-4">
            <Headline>Villas with a similar soul</Headline>
            <Link to={`/collections?taste=${encodeURIComponent(villa.archetype)}`} className="shrink-0 text-small underline-offset-4 hover:underline">
              Explore all
            </Link>
          </div>
          {phone ? (
            <div className="flex flex-col gap-6">
              {kindred.map((v) => (
                <VillaFeedItem key={v.id} villa={v} />
              ))}
            </div>
          ) : (
            <VillaGrid>
              {kindred.map((v) => (
                <VillaResult key={v.id} villa={v} />
              ))}
            </VillaGrid>
          )}
        </Row>
      )}

      {villa.photoNote && (
        <Text variant="caption" tone="subtle" className="px-gutter pb-6">
          {villa.photoNote}
        </Text>
      )}

      {/* Room for the booking bar at the end of the page. */}
      <div aria-hidden className="h-24" />
      <BookingBar villa={villa} state={stayState} />

      <Lightbox photos={viewing?.set ?? []} index={viewing?.index ?? null} onIndex={(index) => setViewing((v) => (v && index !== null ? { ...v, index } : null))} label={villa.name} />
    </PageLayout>
  );
};

export default VillaDetail;
