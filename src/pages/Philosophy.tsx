import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PageLayout from "@/components/PageLayout";
import dockDive from "@/assets/letter-dock-dive.jpg";
import ponyRiver from "@/assets/letter-pony-river.jpg";
import arrivalDogs from "@/assets/letter-arrival-dogs.jpg";
import estateHorses from "@/assets/letter-estate-horses.jpg";
import snowDeparture from "@/assets/letter-snow-departure.jpg";
import motorbikeRide from "@/assets/letter-motorbike-ride.jpg";
import pierJump from "@/assets/letter-pier-jump.jpg";
import longTable from "@/assets/letter-long-table.jpg";
import { Button, Container, Logo, Section, Text, cn } from "@/design-system";

// Letter body copy: one comfortable reading size, generous leading, full ink.
const paragraph = "text-title font-normal leading-relaxed";

interface Snapshot {
  src: string;
  alt: string;
  /** Which margin of the letter it sits in. */
  side: "left" | "right";
  /** A slight turn, as if tucked in by hand (deg). */
  turn: number;
}

/**
 * A small photo tucked beside the letter, in the shape of a Pinterest pin: tall, rounded, in a thin paper border.
 * Every photo shares one black-and-white, high-contrast treatment, so the set reads as one album.
 */
const Print = ({ photo, className }: { photo: Snapshot; className?: string }) => (
  <figure className={cn("w-32 rounded-tile border border-ink/10 bg-canvas p-1.5 lg:w-36", className)} style={{ rotate: `${photo.turn}deg` }}>
    <img src={photo.src} alt={photo.alt} loading="lazy" className="aspect-[2/3] w-full rounded-chip object-cover contrast-[1.1] grayscale" />
  </figure>
);

const snapshots: Record<string, Snapshot> = {
  dockDive: { src: dockDive, alt: "Two boys diving off a wooden dock into a lake, a dog and a friend watching", side: "left", turn: -4 },
  ponyRiver: { src: ponyRiver, alt: "A boy riding a pony through a river, two dogs swimming beside them", side: "right", turn: 3 },
  arrivalDogs: { src: arrivalDogs, alt: "A man arriving at a white clapboard house, two dogs at his heels", side: "left", turn: 3 },
  estateHorses: { src: estateHorses, alt: "Tea set out by a lake, horses grazing before a brick manor", side: "right", turn: -3 },
  snowDeparture: { src: snowDeparture, alt: "Two small dogs beside a vintage convertible and luggage in the snow", side: "left", turn: -2 },
  motorbikeRide: { src: motorbikeRide, alt: "A couple riding a motorbike along a palm-lined road, hair in the wind", side: "right", turn: 4 },
  pierJump: { src: pierJump, alt: "Friends and a dog leaping off a wooden pier into the water", side: "left", turn: 3 },
  longTable: { src: longTable, alt: "Family and friends laughing around a long table by a lake", side: "right", turn: -3 },
};
// In reading order, so each margin follows the paragraphs it illustrates.
const order = ["dockDive", "ponyRiver", "arrivalDogs", "estateHorses", "snowDeparture", "motorbikeRide", "pierJump", "longTable"];

/** One margin of the letter on wide screens: its prints spaced down the sheet's height, drifting as you scroll. */
const Margin = ({ side }: { side: Snapshot["side"] }) => (
  <div
    aria-hidden
    className="absolute inset-y-32 hidden flex-col justify-around xl:flex"
    // Out past the sheet's edge into the page margin.
    style={side === "left" ? { right: "calc(100% + 4rem)" } : { left: "calc(100% + 4rem)" }}
  >
    {order
      .map((key) => snapshots[key])
      .filter((photo) => photo.side === side)
      .map((photo) => (
        <div key={photo.src} data-parallax-shift="28">
          <Print photo={photo} />
        </div>
      ))}
  </div>
);

/** One paragraph of the letter. On narrow screens the photographs that belong to it follow it, small. */
const Passage = ({ children, photos = [], className }: { children: ReactNode; photos?: Snapshot[]; className?: string }) => (
  <div>
    <Text as="p" className={cn(paragraph, className)}>
      {children}
    </Text>
    {photos.length > 0 && (
      <div aria-hidden className="mt-6 flex justify-center gap-4 xl:hidden">
        {photos.map((photo) => (
          <Print key={photo.src} photo={photo} />
        ))}
      </div>
    )}
  </div>
);

/** The philosophy as a letter: one sheet on the page, a single column, read from the first line to the signature. */
const PhilosophyPage = () => (
  <PageLayout>
    <Section tone="sunk">
      <Container>
        <article className="relative mx-auto max-w-3xl rounded-card border border-ink/10 bg-canvas px-6 py-12 sm:px-12 md:px-20 md:py-20">
          <Margin side="left" />
          <Margin side="right" />
          <header className="border-b border-ink/10 pb-10 md:pb-12">
            <Text variant="micro" tone="subtle" as="h1" className="uppercase tracking-eyebrow">
              Our Philosophy
            </Text>
            <Text variant="headline" as="p" balance className="mt-5">
              Where you stay shapes how you feel.
            </Text>
          </header>

          <div className="mt-10 flex flex-col gap-7 md:mt-12">
            {/* The opening line starts with a large initial, as a printed letter does. */}
            <Passage className="first-letter:float-left first-letter:mr-3 first-letter:mt-1.5 first-letter:text-display-xl first-letter:font-medium first-letter:leading-none">
              We believe that the places we choose to stay shape the way we experience the world and ourselves.
            </Passage>
            <Passage
              photos={[snapshots.dockDive, snapshots.ponyRiver]}
            >
              Through our journey with <strong className="font-semibold">Architecture Wave</strong>, we have discovered extraordinary places, each with its own character, atmosphere and story. Some invite us to slow down. Others
              awaken curiosity, inspire creativity or bring us closer to nature.
            </Passage>
            <Passage photos={[snapshots.arrivalDogs]}>
              We created Archtaste around this belief: finding the right place is about more than choosing a destination. It is about understanding your taste, your sense of beauty and how you want to feel.
            </Passage>
            <Passage photos={[snapshots.estateHorses]}>
              We look beyond beautiful interiors and impressive architecture. We seek places with a distinct identity, where design, nature, atmosphere and experience come together to create something meaningful.
            </Passage>
            <Passage photos={[snapshots.snowDeparture, snapshots.motorbikeRide]}>
              Our selection is guided by the belief that beauty is personal, and that everyone deserves to discover places that resonate with their own sense of taste.
            </Passage>
            <Passage photos={[snapshots.pierJump, snapshots.longTable]}>
              Because sometimes, the right place offers more than a beautiful stay. It gives you space to reconnect, discover something new and return with a different perspective.
            </Passage>
          </div>

          {/* The sign-off: the last line, then the mark as a signature. */}
          <footer className="mt-12 border-t border-ink/10 pt-10 md:mt-14">
            <Text variant="title" as="p">
              Find places that feel like you.
            </Text>
            <Logo className="mt-8 [&_svg]:h-7" />
          </footer>
        </article>

        <div className="mt-10 flex flex-wrap justify-center gap-2 md:mt-12">
          <Button asChild shape="pill" size="lg">
            <Link to="/quiz">
              Discover your taste
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" shape="pill" size="lg">
            <Link to="/collections">See the collections</Link>
          </Button>
        </div>
      </Container>
    </Section>
  </PageLayout>
);

export default PhilosophyPage;
