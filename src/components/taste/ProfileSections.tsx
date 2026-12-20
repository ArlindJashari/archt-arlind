import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ImageFrame, Button, Chip, Container, Eyebrow, Section, Text, cn } from "@/design-system";
import { TastePhoto } from "./TastePhoto";
import type { TasteProfile } from "@/data/taste/profiles";
import { dimensions, traitLabels } from "@/data/taste/traits";
import type { DominantTrait } from "@/lib/taste-engine";
import { traitDimension } from "@/lib/taste-engine";
import type { TraitKey } from "@/data/taste/traits";

export const ProfileHero = ({ profile, secondary, eyebrow, children }: { profile: TasteProfile; secondary?: TasteProfile; eyebrow: string; children?: ReactNode }) => (
  <section className="relative isolate flex min-h-[calc(100dvh-4rem)] items-end overflow-hidden bg-deep text-on-image md:min-h-[calc(100dvh-5rem)]">
    <TastePhoto id={profile.hero} eager className="absolute inset-0 -z-20 animate-ds-rise" imgClassName="scale-105" />
    <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-deep/90 via-deep/35 to-deep/10" />
    <Container className="pb-12 pt-32 md:pb-20">
      <Eyebrow tone="inherit" className="mb-4 animate-ds-rise opacity-80" style={{ animationDelay:"200ms" }}>
        {eyebrow}
      </Eyebrow>
      <Text as="h1" variant="display-xl" tone="inherit" balance className="max-w-[14ch] animate-ds-rise" style={{ animationDelay: "350ms" }}>
        {profile.name}
      </Text>
      <Text variant="title" tone="inherit" className="mt-4 max-w-md animate-ds-rise font-medium opacity-90" style={{ animationDelay: "500ms" }}>
        {profile.tagline}
      </Text>
      {secondary && (
        <Text variant="small" tone="inherit" className="mt-3 animate-ds-rise opacity-75" style={{ animationDelay: "600ms" }}>
          With a strong streak of {secondary.name}
        </Text>
      )}
      {children && (
        <div className="mt-8 animate-ds-rise" style={{ animationDelay: "700ms" }}>
          {children}
        </div>
      )}
    </Container>
  </section>
);

const FactList = ({ title, items }: { title: string; items: string[] }) => (
  <div>
    <Eyebrow className="mb-4">
      {title}
    </Eyebrow>
    <ul className="flex flex-col gap-2.5">
      {items.map((item) => (
        <li key={item} className="border-t border-ink/10 pt-2.5 text-body">
          {item}
        </li>
      ))}
    </ul>
  </div>
);

/** Atmospheres, experiences and property types for a profile. */
export const ProfileFacts = ({ profile }: { profile: TasteProfile }) => (
  <Section>
    <Container>
      <div className="grid gap-10 md:grid-cols-3 md:gap-12">
        <FactList title="Atmospheres you're drawn to" items={profile.atmospheres} />
        <FactList title="Experiences that suit you" items={profile.experiences} />
        <FactList title="Places you may be drawn to" items={profile.properties} />
      </div>
    </Container>
  </Section>
);

export const ProfileGallery = ({ profile }: { profile: TasteProfile }) => (
  <Section tone="sunk">
    <Container>
      <Eyebrow className="mb-6">
        The world of {profile.name}
      </Eyebrow>
      <div className="grid grid-cols-3 items-end gap-3 md:gap-6">
        {profile.gallery.map((id, i) => (
          <ImageFrame key={id} className={cn("aspect-[3/4]", i === 1 && "md:aspect-[3/4.4]")}>
            <TastePhoto id={id} className="h-full w-full" />
          </ImageFrame>
        ))}
      </div>
    </Container>
  </Section>
);

/** The person's own strongest preference in each dimension, as quiet rows with a share bar. */
export const DominantPreferences = ({ dominant, limit = 5 }: { dominant: DominantTrait[]; limit?: number }) => (
  <div>
    <Eyebrow className="mb-4">
      Your dominant preferences
    </Eyebrow>
    <ul className="flex flex-col">
      {dominant.slice(0, limit).map((d) => (
        <li key={d.dimension} className="border-t border-ink/10 py-3">
          <div className="flex items-baseline justify-between gap-4">
            <Text variant="title" as="span">
              {traitLabels[d.trait]}
            </Text>
            <Text variant="caption" tone="subtle" as="span">
              {dimensions[d.dimension].label}
            </Text>
          </div>
          <div className="mt-2 h-0.5 rounded-full bg-ink/10" role="presentation">
            <div className="h-full rounded-full bg-ink transition-[width] duration-slow ease-ds-out" style={{ width: `${Math.round(Math.max(0.12, d.share) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  </div>
);

export const EvidenceChips = ({ traits }: { traits: TraitKey[] }) => (
  <div className="flex flex-wrap gap-2">
    {traits.map((t) => (
      <Chip key={t} variant="outline" title={dimensions[traitDimension(t)].label}>
        {traitLabels[t]}
      </Chip>
    ))}
  </div>
);

export const TakeQuizCta = ({ heading, lead }: { heading: string; lead: string }) => (
  <Section tone="deep">
    <Container className="text-center">
      <Text variant="headline" tone="inverse" balance className="mx-auto max-w-2xl">
        {heading}
      </Text>
      <Text variant="body" tone="inverse" className="mx-auto mt-4 max-w-md opacity-70">
        {lead}
      </Text>
      <Button asChild size="lg" variant="inverse" className="mt-8">
        <Link to="/quiz?utm_source=profile">Discover your spatial identity</Link>
      </Button>
    </Container>
  </Section>
);
