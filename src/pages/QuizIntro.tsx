import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import { TastePhoto } from "@/components/taste/TastePhoto";
import { ImageFrame, Body, Button, Caption, Container, Dots, DisplayXL, Eyebrow, NumberedList, Section, SectionHeader, Text, cn } from "@/design-system";
import { profiles } from "@/data/taste/profiles";
import type { PhotoId } from "@/data/taste/imagery";
import { track } from "@/lib/analytics";
import { usePageTitle } from "@/hooks/use-page-title";

const scenes: PhotoId[] = ["olivePool", "mountainPool", "tuscanDusk", "jungleDeck"];

const steps = [
  { title: "Choose what draws you", description: "Seven short questions, answered with photographs: where you stay, the architecture and rooms you love, the mood and the purpose of the trip. Skip any you're unsure of." },
  { title: "See your taste profile", description: "A profile written from your own answers: your places, styles, atmosphere, the kind of stay and the one feature that matters most." },
  { title: "Share it, then wait for the places", description: "Send your profile card to friends. Leave your email and you'll be first to hear when places matched to your taste open." },
];

/** /quiz: the invitation. The questions live at /quiz/play. */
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
      <Section className="pb-10 md:pb-16">
        <Container className="grid items-center gap-12 md:grid-cols-2 md:gap-16">
          <div>
            <Eyebrow className="mb-5">The Archtaste quiz</Eyebrow>
            <DisplayXL className="max-w-[12ch]">Discover your taste in places.</DisplayXL>
            <Body className="mt-6 max-w-md">
              Seven questions. Under a minute. A personal profile of how you feel about places, architecture, interiors and travel, written from your own answers.
            </Body>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
              <Button asChild size="lg" className="w-full sm:w-auto" onClick={() => track("cta_click", { location: "intro" })}>
                <Link to="/quiz/play">
                  Discover your taste <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Caption>No account needed · Result shown instantly</Caption>
            </div>
          </div>

          <div className="mx-auto w-full max-w-sm md:mr-0">
            <ImageFrame className="aspect-[3/4]">
              {scenes.map((id, i) => (
                <TastePhoto
                  key={id}
                  id={id}
                  eager={i === 0}
                  className={cn("absolute inset-0 transition-opacity duration-slow ease-ds-out", i === active ? "opacity-100" : "opacity-0")}
                />
              ))}
            </ImageFrame>
            <Dots shape="round" tone="ink" count={scenes.length} active={active} onSelect={setActive} label="Scene" className="mt-5 justify-center text-[5px]" />
          </div>
        </Container>
      </Section>

      <Section className="pt-0 md:pt-0">
        <Container>
          <SectionHeader title="Taste is easier to see than to say." lead="Ask someone what they like and they'll say “modern” or “cosy”. Show them a doorway and they know at once. The quiz reads those instincts." />
          <NumberedList layout="columns" items={steps} />
        </Container>
      </Section>

      <Section tone="sunk" className="overflow-hidden">
        <Container>
          <SectionHeader
            title="Nine ways of loving a place."
            lead="A taste rarely fits one word. Browse the tastes we curate for; your own profile is written from your answers."
            action={{ label: "See all nine tastes →", to: "/profiles" }}
          />
        </Container>
        <ul className="no-scrollbar flex snap-x snap-mandatory scroll-px-gutter gap-3 overflow-x-auto px-gutter md:gap-5">
          {profiles.map((p) => (
            <li key={p.id} className="w-[58vw] max-w-72 shrink-0 snap-start">
              <Link to={`/p/${p.id}`} className="group block">
                <ImageFrame className="aspect-[3/4]">
                  <TastePhoto id={p.hero} className="size-full" imgClassName="transition-transform duration-slow ease-ds-out group-hover:scale-105" />
                </ImageFrame>
                <Text variant="title" className="mt-3">
                  {p.name}
                </Text>
                <Text variant="small" tone="soft">
                  {p.tagline}
                </Text>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="deep">
        <Container className="grid gap-10 md:grid-cols-2 md:items-end md:gap-20">
          <div>
            <Eyebrow tone="inverse" className="mb-4 opacity-60">
              From Architecture Wave
            </Eyebrow>
            <Text variant="headline" tone="inverse" balance>
              Built on the world's most-loved architecture and travel imagery.
            </Text>
          </div>
          <div>
            <Text variant="body" tone="inverse" className="max-w-md opacity-70">
              Archtaste grows out of Architecture Wave, the architecture and travel platform followed by more than a million people. We're starting with taste, and curating the places to match it.
            </Text>
            <Button asChild size="lg" variant="inverse" className="mt-8" onClick={() => track("cta_click", { location: "footer-band" })}>
              <Link to="/quiz/play">Discover your taste</Link>
            </Button>
          </div>
        </Container>
      </Section>
    </PageLayout>
  );
};

export default QuizIntro;
