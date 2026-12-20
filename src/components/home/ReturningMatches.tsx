import { useMemo } from "react";
import { Link } from "react-router-dom";
import { VillaCardListing } from "@/components/VillaResult";
import { loadResult } from "@/lib/taste-store";
import { resolveResult } from "@/lib/taste-engine";
import { rankVillasForIdentity, resolveIdentity } from "@/lib/identity-matching";
import { Button, Container, Eyebrow, ListingGrid, Section, Text } from "@/design-system";

const ReturningMatches = () => {
  const data = useMemo(() => {
    const saved = loadResult();
    if (!saved) return null;
    const identity = resolveIdentity(resolveResult(saved.answers)).primary;
    return { identity, matches: rankVillasForIdentity(identity).slice(0, 3) };
  }, []);

  if (!data) return null;

  return (
    <Section>
      <Container>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow className="mb-3">Welcome back, {data.identity.name}</Eyebrow>
            <Text as="h2" variant="headline">A few places already speak your language.</Text>
            <Text variant="small" tone="soft" className="mt-2">Your spatial identity is ready. Here are three houses selected around it.</Text>
          </div>
          <Link to="/matches?source=quiz" className="min-h-11 inline-flex items-center text-small underline-offset-4 hover:underline">See all your matches</Link>
        </div>
        <ListingGrid>
          {data.matches.map((match, index) => (
            <li key={match.villa.id} className="min-w-0">
              <VillaCardListing villa={match.villa} priority={index < 2} />
              <Text variant="caption" tone="soft" className="mt-2">{match.reason}</Text>
            </li>
          ))}
        </ListingGrid>
      </Container>
    </Section>
  );
};

export default ReturningMatches;
