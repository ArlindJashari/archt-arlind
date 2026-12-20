import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import { VillaCardListing } from "@/components/VillaResult";
import { Button, Container, Eyebrow, ListingGrid, Section, Text } from "@/design-system";
import { identityById, identities } from "@/data/taste/identities";
import { loadResult } from "@/lib/taste-store";
import { resolveResult } from "@/lib/taste-engine";
import { guessIdentityFromPrompt, promptConstraints, rankVillasForIdentity, resolveIdentity } from "@/lib/identity-matching";
import { usePageTitle } from "@/hooks/use-page-title";
import { track } from "@/lib/analytics";

const MatchesPage = () => {
  const [params, setParams] = useSearchParams();
  const prompt = params.get("prompt") ?? "";
  const [draft, setDraft] = useState(prompt);
  const saved = useMemo(() => loadResult(), []);
  const quizResult = useMemo(() => saved ? resolveResult(saved.answers) : null, [saved]);
  const quizIdentity = quizResult ? resolveIdentity(quizResult).primary : undefined;
  const requestedIdentity = params.get("identity") ? identityById(params.get("identity")!) : undefined;
  const guess = useMemo(() => guessIdentityFromPrompt(prompt), [prompt]);
  const identity = requestedIdentity ?? quizIdentity ?? guess.identity;
  const provisional = !quizIdentity && !requestedIdentity;
  const constraints = useMemo(() => promptConstraints(prompt), [prompt]);
  const matches = useMemo(() => rankVillasForIdentity(identity, undefined, { prompt, guests: constraints.guests, limit: 5 }), [identity, prompt, constraints.guests]);

  usePageTitle("Villas for " + identity.name + " · archtaste");

  const refine = (event: FormEvent) => {
    event.preventDefault();
    const next = new URLSearchParams(params);
    if (draft.trim()) next.set("prompt", draft.trim());
    else next.delete("prompt");
    setParams(next, { replace: true });
    track("prompt_refine", { source: provisional ? "prompt" : "quiz", identity: identity.id });
  };

  useEffect(() => {
    track("match_view", { identity: identity.id, count: matches.length, source: provisional ? "provisional" : "quiz" });
  }, [identity.id, matches.length, provisional]);

  const detailHref = (villaId: string) => {
    const query = new URLSearchParams({ identity: identity.id, source: provisional ? "prompt" : requestedIdentity ? "profile" : "quiz" });
    if (constraints.guests) query.set("guests", String(constraints.guests));
    if (constraints.when) query.set("when", constraints.when);
    if (prompt) query.set("note", prompt);
    return "/villa/" + villaId + "?" + query.toString();
  };

  const chooseIdentity = (id: string) => {
    const next = new URLSearchParams(params);
    next.set("identity", id);
    setParams(next, { replace: true });
  };

  return (
    <PageLayout>
      <Section>
        <Container>
          <Eyebrow className="mb-3">{provisional ? "A first reading of your words" : "Your spatial identity"}</Eyebrow>
          <Text as="h1" variant="display-xl" balance>{identity.name}</Text>
          <Text variant="title" className="mt-3 max-w-2xl">{identity.tagline}</Text>
          <Text variant="body" tone="soft" className="mt-4 max-w-2xl">{identity.description}</Text>

          {provisional && (
            <div className="mt-6 max-w-2xl border-y border-ink/10 py-4">
              <Text variant="small" weight="semibold">This is a provisional identity.</Text>
              <Text variant="small" tone="soft" className="mt-1">Your words give us a useful starting point. Confirm or discover the deeper pattern in 12 visual scenes.</Text>
              <Button asChild size="lg" className="mt-4">
                <Link to="/quiz/play">Confirm your identity · 2 min</Link>
              </Button>
            </div>
          )}

          <form onSubmit={refine} className="mt-10 flex max-w-3xl flex-col gap-3 sm:flex-row">
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              aria-label="Refine your villa matches"
              placeholder="Dates, who's coming, a place you've dreamed of…"
              className="min-h-12 min-w-0 flex-1 border-b border-ink/30 bg-transparent px-1 text-body outline-none placeholder:text-ink-soft focus:border-ink"
            />
            <Button type="submit" size="lg" disabled={!draft.trim()}>Refine matches</Button>
          </form>
          <Text variant="caption" tone="soft" className="mt-3">
            Your note is used to reorder the shortlist, not converted into a wall of filters.
            {constraints.guests ? " Showing homes that sleep at least " + constraints.guests + "." : ""}
            {constraints.when ? " Your requested date will be carried into the enquiry." : ""}
          </Text>
        </Container>
      </Section>

      {provisional && (
        <Section tone="sunk">
          <Container>
            <Eyebrow className="mb-4">Explore another direction</Eyebrow>
            <div className="flex flex-wrap gap-2">
              {identities.map((item) => (
                <button key={item.id} type="button" aria-pressed={item.id === identity.id} onClick={() => chooseIdentity(item.id)}
                  className={"min-h-10 border px-4 text-small transition-colors " + (item.id === identity.id ? "border-ink bg-ink text-canvas" : "border-ink/20 hover:border-ink")}>
                  {item.name}
                </button>
              ))}
            </div>
          </Container>
        </Section>
      )}

      <Section>
        <Container>
          <div className="mb-8">
            <Eyebrow className="mb-3">A considered shortlist</Eyebrow>
            <Text as="h2" variant="headline">A few houses worth your attention.</Text>
            <Text variant="small" tone="soft" className="mt-2">The first five are ranked by architectural character and atmosphere, with your words used as a refinement.</Text>
          </div>
          <ListingGrid>
            {matches.map((match, index) => (
              <li key={match.villa.id} className="min-w-0">
                <VillaCardListing
                  villa={match.villa}
                  priority={index < 3}
                  to={detailHref(match.villa.id)}
                  onClick={() => track("villa_match_open", { identity: identity.id, villa: match.villa.id, source: provisional ? "prompt" : requestedIdentity ? "profile" : "quiz" })}
                />
                <Text variant="caption" tone="soft" className="mt-2">{provisional ? "Why it may suit you: " : "Why it’s yours: "}{match.reason}</Text>
              </li>
            ))}
          </ListingGrid>
          {matches.length === 0 && (
            <Text variant="body" tone="soft">No homes in this collection fit that group size. Try a smaller group or contact us to discuss the wider collection.</Text>
          )}
        </Container>
      </Section>

      <Section tone="sunk">
        <Container className="text-center">
          <Text as="h2" variant="headline">A place should feel like yours before you arrive.</Text>
          <Text variant="small" tone="soft" className="mx-auto mt-3 max-w-xl">Discover the full collection, or take the visual quiz to make this identity your own.</Text>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild><Link to="/quiz/play">Discover my identity</Link></Button>
            <Button asChild variant="outline"><Link to="/collections">The full collection</Link></Button>
          </div>
        </Container>
      </Section>
    </PageLayout>
  );
};

export default MatchesPage;
