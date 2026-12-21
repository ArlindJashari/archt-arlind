import { useMemo, useState } from "react";
import { useParams, useSearchParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Menu } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import { VillaFeedItem } from "@/components/VillaResult";
import { photoWords } from "@/components/villa/PhotoWords";
import { BookingBar } from "@/components/villa/BookingBar";
import { StayInvite } from "@/components/villa/StayInvite";
import { useStay } from "@/components/villa/useStay";
import { VillaHero } from "@/components/villa/VillaHero";
import { Feature, Statement, Trio } from "@/components/villa/VillaSections";
import { villaPhotos } from "@/data/villaMood";
import { villas } from "@/data/villas";
import { villaProfiles } from "@/data/villaProfiles";
import { highlights } from "@/lib/highlights";
import { OFF_SEASON_DISCOUNT, isLowSeason, monthNames, offSeasonPrice } from "@/lib/search";
import { Button, Container, Lightbox, PageHeader, PhotoRow, Section, Text, usePhone, type LightboxPhoto } from "@/design-system";

/**
 * A villa, laid out like a Soho Home house page on the light canvas: a wide photograph with the name centred; the
 * house in one large sentence; a big photograph beside its story; why guests choose it; its rooms as a row of
 * photographs; what it comes with; three photographs at different heights; an invitation; kindred houses; and a
 * booking bar flat across the foot of the screen.
 */

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const upperFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const VillaDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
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
  const words = photoWords(own.map((p) => ({ src: p.src, caption: p.caption ?? "" })), (i) => open(own, i));
  const reasons = villa.whyGuestsChooseIt.map((r) => upperFirst(r).replace(/\.$/, ""));
  const tags = villa.whyGuestsChooseIt.map((_, i) => villa.experienceTags[i] ?? upperFirst(villa.atmosphere[i] ?? "")).filter(Boolean);
  // The page's photographs after the hero, each used once where the shoot is large enough.
  const shot = (i: number) => gallery[i % gallery.length] ?? photos.interior;
  const show = (src: string) => open(all, Math.max(0, gallery.indexOf(src)));
  const price = villa.priceFrom ? `From €${villa.priceFrom.toLocaleString()} a week` : "Price on request";

  const goBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate("/collections");
  };

  const mobileBack = (
    <button
      type="button"
      onClick={goBack}
      aria-label="Back"
      className="-ml-2.5 flex size-11 shrink-0 items-center justify-center text-ink transition-opacity duration-fast hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      <ArrowLeft className="size-6" strokeWidth={1.5} />
    </button>
  );

  const mobileMenu = (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event("archtaste:open-menu"))}
      aria-label="Open menu"
      aria-haspopup="dialog"
      className="ml-auto -mr-2.5 flex size-11 shrink-0 items-center justify-center text-ink transition-opacity duration-fast hover:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      <Menu className="size-6" strokeWidth={1.5} />
    </button>
  );

  return (
    <PageLayout headerLeft={mobileBack} headerRow={mobileMenu}>
      <VillaHero villa={villa} photo={photos.hero} count={gallery.length} onPhotos={() => open(all, 0)} />

      <Statement
        note={
          <>
            <p>
              {villa.guests} guests · {villa.bedrooms} bedrooms · {price}
            </p>
            {facts.length > 0 && <p className="mt-1">{facts.join(" · ")}</p>}
          </>
        }
      >
        {villa.name} is more than a house to stay in — it's {lowerFirst(villa.feelsLike).replace(/\.$/, "")}.
      </Statement>

      {offer && (
        <Text variant="small" className="mx-auto mb-12 max-w-2xl border-y border-ink/15 px-gutter py-4 text-center">
          −{Math.round(OFF_SEASON_DISCOUNT * 100)}% off-season. In {offer.month}, the house's quiet season: from €{offer.price.toLocaleString()} a week instead of €{villa.priceFrom!.toLocaleString()}.
        </Text>
      )}

      <Feature large={photos.interior} small={shot(1)} onOpen={show}>
        <p>{villa.longStory}</p>
        <p>Best for {lowerFirst(villa.bestFor)}.</p>
      </Feature>

      {reasons.length > 0 && (
        <Statement note={["Why guests choose it", ...tags].join(" · ")}>
          {reasons.map((r) => (
            <span key={r}>{words(r, 1)}. </span>
          ))}
        </Statement>
      )}

      {gallery.length > 1 && <PhotoRow title={`Inside ${villa.name}`} items={all.map((p, i) => ({ id: p.src, image: p.src, name: p.caption, onClick: () => open(all, i) }))} />}

      <Text variant="small" className="mx-auto max-w-4xl px-gutter pt-12 text-center md:pt-20">
        {included.map(upperFirst).join(" · ")}
        <span className="mt-4 block text-ink-soft">Visited and chosen in person by our curators, who know the house well and answer your questions within 24 hours.</span>
      </Text>

      <Trio photos={[2, 3, 4].map(shot).filter((src, i, list) => list.indexOf(src) === i)} onOpen={show} />

      <StayInvite villa={villa} state={stayState} offerMonth={offer?.month} />

      {kindred.length > 0 &&
        (phone ? (
          <Section>
            <Container className="flex flex-col gap-6">
              <Text as="h2" variant="title">
                Villas with a similar soul
              </Text>
              {kindred.map((v) => (
                <VillaFeedItem key={v.id} villa={v} />
              ))}
            </Container>
          </Section>
        ) : (
          <PhotoRow
            title="Villas with a similar soul"
            aside={
              <Link to={`/collections?taste=${encodeURIComponent(villa.archetype)}`} className="mr-4 text-small underline-offset-4 hover:underline">
                Explore all
              </Link>
            }
            items={kindred.map((v) => ({ id: v.id, image: v.image, name: v.name, meta: `${v.location} · Sleeps ${v.guests}`, to: `/villa/${v.id}` }))}
          />
        ))}

      {villa.photoNote && (
        <Text variant="caption" tone="subtle" className="px-gutter py-6">
          {villa.photoNote}
        </Text>
      )}

      {/* Room for the booking bar at the end of the page. */}
      <div aria-hidden className="h-20" />
      <BookingBar villa={villa} state={stayState} />

      <Lightbox photos={viewing?.set ?? []} index={viewing?.index ?? null} onIndex={(index) => setViewing((v) => (v && index !== null ? { ...v, index } : null))} label={villa.name} />
    </PageLayout>
  );
};

export default VillaDetail;
