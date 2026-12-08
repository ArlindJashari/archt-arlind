import { useEffect, useState } from "react";
import { ImageFrame, Text } from "@/design-system";
import { TastePhoto } from "./TastePhoto";
import type { PhotoId } from "@/data/taste/imagery";

export interface RevealInterludeProps {
  /** The photos the person chose, in order. They cross-fade inside the frame. */
  photoIds: PhotoId[];
  /** Their strongest traits, revealed one by one. */
  traits: string[];
}

/** The beat between the last answer and the result: one frame fills with their own choices while their traits surface. */
export const RevealInterlude = ({ photoIds, traits }: RevealInterludeProps) => {
  const [photo, setPhoto] = useState(0);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const swap = window.setInterval(() => setPhoto((p) => (p + 1) % photoIds.length), 420);
    const reveal = window.setInterval(() => setShown((n) => Math.min(n + 1, traits.length)), 650);
    return () => {
      window.clearInterval(swap);
      window.clearInterval(reveal);
    };
  }, [photoIds.length, traits.length]);

  return (
    <div role="status" aria-live="polite" className="fixed inset-0 z-overlay flex flex-col items-center justify-center gap-8 bg-canvas px-gutter text-ink animate-fade-in">
      <ImageFrame className="aspect-square w-56 md:w-96">
        {photoIds.map((id, i) => (
          <TastePhoto key={`${id}-${i}`} id={id} className={`absolute inset-0 transition-opacity duration-base ease-ds-out ${i === photo ? "opacity-100" : "opacity-0"}`} />
        ))}
      </ImageFrame>
      <div className="text-center">
        <Text variant="small" tone="soft" className="mb-3">
          Reading your taste
        </Text>
        <div className="flex min-h-[5.5rem] flex-col items-center gap-1">
          {traits.slice(0, shown).map((t) => (
            <Text key={t} variant="lead" className="animate-fade-in">
              {t}
            </Text>
          ))}
        </div>
      </div>
    </div>
  );
};
