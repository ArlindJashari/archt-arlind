import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import { VillaCardListing } from "@/components/VillaResult";
import { identities, identityById } from "@/data/taste/identities";
import { villas } from "@/data/villas";
import { loadResult } from "@/lib/taste-store";
import { resolveResult } from "@/lib/taste-engine";
import { rankVillasForIdentity, resolveIdentity } from "@/lib/identity-matching";
import { Button, Container, Eyebrow, ListingGrid, Section, Text } from "@/design-system";
import { usePageTitle } from "@/hooks/use-page-title";

const CollectionsPage = () => {
  const [params, setParams] = useSearchParams();
  const [savedIdentityId] = useState(() => {
    const saved = loadResult();
    return saved ? resolveIdentity(resolveResult(saved.answers)).primary.id : "";
  });

  const selectedId = params.has("identity") ? (params.get("identity") ?? "all") : savedIdentityId;
  const identity = selectedId && selectedId !== "all" ? identityById(selectedId) : undefined;
  const when = params.get("when") ?? "";
  const guests = params.get("guests") ?? "";
  const guestCount = guests ? Number(guests) : undefined;

  usePageTitle(identity ? "The full collection · " + identity.name + " · archtaste" : "The full villa collection · archtaste");

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const results = useMemo(() => {
    if (identity) {
      return rankVillasForIdentity(identity, villas, { guests: guestCount, limit: 100 }).map((match) => match.villa);
    }
    return villas.filter((villa) => !guestCount || villa.guests >= guestCount);
  }, [identity, guestCount]);

  const detailHref = (id: string) => {
    const query = new URLSearchParams();
    if (identity) query.set("identity", identity.id);
    query.set("source", "collection");
    if (when) query.set("when", when);
    if (guests) query.set("guests", guests);
    const suffix = query.toString();
    return "/villa/" + id + (suffix ? "?" + suffix : "");
  };

  return (
    <PageLayout>
      <Section>
        <Container>
          <Eyebrow className="mb-3">The full collection</Eyebrow>
          <Text as="h1" variant="display-xl" balance>{identity ? "Houses for " + identity.name + "." : "Every house, chosen for its character."}</Text>
          <Text variant="body" tone="soft" className="mt-4 max-w-2xl">
            Browse the whole collection, or start with the spatial identity that feels closest to you. We rank by architecture and atmosphere, not by a wall of amenity filters.
          </Text>
        </Container>
      </Section>

      <Section tone="sunk">
        <Container>
          <Eyebrow className="mb-4">Start with a spatial identity</Eyebrow>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={!identity}
              onClick={() => update("identity", "all")}
              className={"min-h-10 border px-4 text-small transition-colors " + (!identity ? "border-ink bg-ink text-canvas" : "border-ink/20 hover:border-ink")}
            >
              All houses
            </button>
            {identities.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={identity?.id === item.id}
                onClick={() => update("identity", item.id)}
                className={"min-h-10 border px-4 text-small transition-colors " + (identity?.id === item.id ? "border-ink bg-ink text-canvas" : "border-ink/20 hover:border-ink")}
              >
                {item.name}
              </button>
            ))}
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <div className="grid gap-5 border-b border-ink/10 pb-6 md:grid-cols-[minmax(0,1fr)_minmax(12rem,0.5fr)] md:items-end">
            <div>
              <Eyebrow className="mb-3">The practical details</Eyebrow>
              <Text as="h2" variant="headline">When would you like to go?</Text>
              <Text variant="caption" tone="soft" className="mt-2">We use these details to prepare your enquiry. Availability is confirmed with each house.</Text>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-2 text-caption text-ink-soft">
                When
                <input
                  type="date"
                  value={when}
                  onChange={(event) => update("when", event.target.value)}
                  className="min-h-11 min-w-0 border-b border-ink/30 bg-transparent px-1 text-small text-ink outline-none focus:border-ink"
                />
              </label>
              <label className="flex flex-col gap-2 text-caption text-ink-soft">
                Guests
                <select
                  value={guests}
                  onChange={(event) => update("guests", event.target.value)}
                  className="min-h-11 min-w-0 border-b border-ink/30 bg-transparent px-1 text-small text-ink outline-none focus:border-ink"
                >
                  <option value="">Any party size</option>
                  {[2, 4, 6, 8, 10, 12, 14, 16, 20].map((number) => (
                    <option key={number} value={number}>{number} guests</option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="mb-7 mt-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Text as="h2" variant="headline">{results.length} {results.length === 1 ? "house" : "houses"} to explore.</Text>
              <Text variant="caption" tone="soft" className="mt-2">
                {identity ? "Ranked for your " + identity.name + " direction." : "Every villa in our current collection."}
              </Text>
            </div>
            {(when || guests) && (
              <button type="button" onClick={() => {
                const next = new URLSearchParams(params);
                next.delete("when");
                next.delete("guests");
                setParams(next, { replace: true });
              }} className="min-h-10 text-small underline-offset-4 hover:underline">
                Clear dates and guests
              </button>
            )}
          </div>

          {results.length > 0 ? (
            <ListingGrid>
              {results.map((villa, index) => (
                <li key={villa.id} className="min-w-0">
                  <VillaCardListing villa={villa} priority={index < 6} to={detailHref(villa.id)} />
                </li>
              ))}
            </ListingGrid>
          ) : (
            <div className="py-16 text-center">
              <Text variant="title">No houses fit that group size.</Text>
              <Text variant="small" tone="soft" className="mt-2">Try a smaller group, or contact us to discuss the wider collection.</Text>
              <Button variant="outline" className="mt-6" onClick={() => update("guests", "")}>Show all capacities</Button>
            </div>
          )}
        </Container>
      </Section>
    </PageLayout>
  );
};

export default CollectionsPage;
