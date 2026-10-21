import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router-dom";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../cn";
import { Button } from "./Button";

const card = cva("flex text-ink", {
  variants: {
    variant: {
      /** Sits on top of photography. */
      floating: "bg-canvas shadow-float",
      /** Sits on a page surface. */
      flat: "border border-ink/10 bg-canvas",
    },
  },
  defaultVariants: { variant: "floating" },
});

export interface FeatureCardProps extends VariantProps<typeof card> {
  image: string;
  imageAlt?: string;
  title: string;
  description: string;
  action?: { label: string; to?: string; onClick?: () => void };
  /** Applied to the sizing wrapper. Give it a width (e.g. `w-[26rem]`); everything inside scales with it. */
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

// Everything inside is sized in container-query units (cqw = 1% of the card width), so the card keeps its
// proportions at any size. Floors keep the copy readable when the card is small.
const cq = (value: number, min: number, max: number) => `clamp(${min}px, ${value}cqw, ${max}px)`;

/** Thumbnail + title + short copy + one action. Proportions measured from the reference. */
export const FeatureCard = ({ variant, image, imageAlt = "", title, description, action, className, style }: FeatureCardProps) => {
  const buttonStyle = {
    height: cq(7.2, 28, 40),
    padding: `0 ${cq(4.3, 12, 20)}`,
    fontSize: cq(2.7, 11, 14),
    fontWeight: 500,
  };
  return (
    <div className={cn("w-full max-w-[26rem]", className)} style={{ containerType: "inline-size", ...style }}>
      <article className={card({ variant })} style={{ borderRadius: cq(3.6, 12, 22), padding: cq(2.3, 6, 12), gap: cq(5.3, 10, 24) }}>
        <img src={image} alt={imageAlt} className="shrink-0 object-cover" style={{ width: "46.2cqw", aspectRatio: "96 / 91", borderRadius: cq(2.8, 8, 16) }} />
        <div className="flex min-w-0 flex-1 flex-col justify-between" style={{ padding: `${cq(2.2, 4, 10)} ${cq(3.6, 6, 16)} ${cq(1.8, 4, 8)} 0` }}>
          <div>
            <h3 className="font-semibold tracking-tight" style={{ fontSize: cq(3.4, 12, 18), lineHeight: 1.2 }}>
              {title}
            </h3>
            <p className="text-ink/80" style={{ fontSize: cq(2.8, 10, 15), lineHeight: 1.38, marginTop: cq(2, 4, 10) }}>
              {description}
            </p>
          </div>
          {action &&
            (action.to ? (
              <Button asChild size="sm" shape="pill" className="w-fit px-0" style={buttonStyle}>
                <Link to={action.to}>{action.label}</Link>
              </Button>
            ) : (
              <Button size="sm" shape="pill" className="w-fit px-0" style={buttonStyle} onClick={action.onClick}>
                {action.label}
              </Button>
            ))}
        </div>
      </article>
    </div>
  );
};
