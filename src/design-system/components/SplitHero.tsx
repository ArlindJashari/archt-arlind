import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "../cn";
import { Dots } from "./Dots";
import { FeatureCard, type FeatureCardProps } from "./FeatureCard";
import { LinkList, type LinkListItem } from "./LinkList";
import { Logo, LogoMark } from "./Logo";
import { MenuButton } from "./MenuButton";
import { Text } from "./Text";

/**
 * Renders its children twice, stacked: ink on the canvas half, white on the image half.
 * Each copy is clipped to its own side of the split line, so the text changes colour exactly where the surfaces meet.
 */
export const SplitContrast = ({
  children,
  at = "50%",
  className,
  style,
}: {
  children: ReactNode;
  at?: string;
  /** Applied to both copies; use it to position the content (e.g. `justify-start`). */
  className?: string;
  style?: CSSProperties;
}) => (
  <div className="pointer-events-none absolute inset-0">
    <div
      className={cn("absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-ink", className)}
      style={{ ...style, clipPath: `inset(0 calc(100% - ${at}) 0 0)` }}
    >
      {children}
    </div>
    <div
      aria-hidden="true"
      className={cn("absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-on-image/90", className)}
      style={{ ...style, clipPath: `inset(0 0 0 ${at})` }}
    >
      {children}
    </div>
  </div>
);

const useDesktop = () => {
  const query = "(min-width: 768px)";
  const [desktop, setDesktop] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setDesktop(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return desktop;
};

// The desktop composition is drawn on a 546 x 389 board. --u is one board pixel, scaled to whichever side limits.
const u = (n: number) => `calc(${n} * var(--u))`;
const boardVars = { "--u": "max(0.8px, min(calc(100cqw / 546), calc(100cqh / 389)))" } as CSSProperties;

export interface SplitHeroProps {
  image: string;
  imageAlt?: string;
  headline: string;
  description?: string;
  links?: LinkListItem[];
  feature?: Omit<FeatureCardProps, "variant">;
  slides?: { count: number; active: number; onSelect?: (i: number) => void };
  onMenu?: () => void;
  menuOpen?: boolean;
  /** Height of the hero. Defaults to the viewport; pass e.g. `h-[640px]` to embed it. */
  className?: string;
}

/**
 * Hero variant B: cream and photo split 50/50 with a headline that crosses the seam,
 * links bottom-left, a floating feature card and carousel dots over the photo.
 * From 768px up every size is proportional to the reference board; below that it stacks and the colour flip is dropped.
 */
export const SplitHero = ({ image, imageAlt = "", headline, description, links, feature, slides, onMenu, menuOpen, className }: SplitHeroProps) => {
  const desktop = useDesktop();

  if (!desktop) {
    return (
      <section className={cn("relative grid min-h-[100svh] grid-rows-[auto_1fr] bg-canvas text-ink", className)}>
        <div className="relative flex min-h-[60svh] flex-col items-center justify-center px-gutter pb-20 pt-24 text-center">
          <div className="absolute left-0 top-0 px-gutter pt-6">
            <Logo wordmark={false} />
          </div>
          <Text variant="display-xl" as="h1" tone="inherit" balance className="max-w-[12ch]">
            {headline}
          </Text>
          {description && (
            <Text variant="small" as="p" tone="inherit" className="mt-5 max-w-[34ch] text-balance font-medium leading-snug">
              {description}
            </Text>
          )}
          {links && <LinkList items={links} className="absolute bottom-6 left-0 px-gutter" />}
        </div>
        <div className="relative min-h-[60svh]">
          <img src={image} alt={imageAlt} className="absolute inset-0 size-full object-cover" />
          <div className="absolute right-0 top-0 z-10 px-gutter pt-4 text-on-image">
            <MenuButton open={menuOpen} onClick={onMenu} />
          </div>
          {feature && <FeatureCard variant="floating" {...feature} className="absolute bottom-12 left-4 right-4 w-auto max-w-none" />}
          {slides && <Dots shape="round" className="absolute bottom-5 left-1/2 -translate-x-1/2 text-[5px]" count={slides.count} active={slides.active} onSelect={slides.onSelect} />}
        </div>
      </section>
    );
  }

  return (
    <section className={cn("relative h-[100svh] min-h-[480px] overflow-hidden bg-canvas text-ink [container-type:size]", className)}>
      <div className="absolute inset-0" style={boardVars}>
        <img src={image} alt={imageAlt} className="absolute inset-y-0 right-0 h-full w-1/2 object-cover" />

        <LogoMark className="absolute w-auto" style={{ left: u(18), top: u(16), height: `max(18px, ${u(15)})` }} />

        <div className="absolute z-10 text-on-image" style={{ right: `calc(${u(21)} - 20px)`, top: `calc(${u(21)} - 20px)`, fontSize: `max(14px, ${u(10)})` }}>
          <MenuButton open={menuOpen} onClick={onMenu} className="mr-0" />
        </div>

        {links && (
          <div className="absolute" style={{ left: u(15), bottom: u(13), fontSize: `max(11px, ${u(5.6)})` }}>
            <LinkList items={links} size="inherit" />
          </div>
        )}

        {feature && <FeatureCard variant="floating" {...feature} className="absolute max-w-none" style={{ right: u(32), bottom: u(29), width: `max(280px, ${u(208)})` }} />}

        {slides && (
          <div className="absolute -translate-x-1/2" style={{ left: "75%", bottom: `calc(${u(18)} - 0.5em)`, fontSize: `max(4px, ${u(3.6)})` }}>
            <Dots shape="round" count={slides.count} active={slides.active} onSelect={slides.onSelect} />
          </div>
        )}

        <SplitContrast className="justify-start" style={{ paddingTop: u(131) }}>
          <Text variant="display-xl" as="h1" tone="inherit" balance className="text-center" style={{ fontSize: `max(34px, ${u(35.4)})`, lineHeight: 0.96, letterSpacing: "-0.05em", maxWidth: u(300) }}>
            {headline}
          </Text>
          {description && (
            <Text variant="small" as="p" tone="inherit" className="font-medium" style={{ fontSize: `max(11px, ${u(5.5)})`, lineHeight: 1.4, marginTop: u(8), maxWidth: u(240) }}>
              {description}
            </Text>
          )}
        </SplitContrast>
      </div>
    </section>
  );
};
