import { useEffect, useRef, useState, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { Download, Instagram, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button, Container, Section, Text, cn } from "@/design-system";
import type { Villa } from "@/data/villas";
import type { TasteProfile } from "@/lib/taste-profile";
import { renderTasteStoryCard } from "@/lib/story-card";
import { canNativeShareFile, canvasToBlob, downloadBlob } from "@/lib/share";
import { track } from "@/lib/analytics";

export interface TasteStoryShareProps {
  profile: TasteProfile;
  topMatch: Villa;
}

const useTasteStory = (profile: TasteProfile, topMatch: Villa) => {
  const [previewSrc, setPreviewSrc] = useState<string>();
  const [failed, setFailed] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>();

  useEffect(() => {
    let cancelled = false;
    setPreviewSrc(undefined);
    setFailed(false);
    renderTasteStoryCard(profile, topMatch)
      .then((canvas) => {
        if (cancelled) return;
        canvasRef.current = canvas;
        setPreviewSrc(canvas.toDataURL("image/png"));
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [profile, topMatch]);

  const fileName = `archtaste-story-${topMatch.archetype.toLowerCase().replace(/\s+/g, "-")}.png`;

  const getBlob = async () => {
    if (!canvasRef.current) throw new Error("Story image not ready");
    return canvasToBlob(canvasRef.current);
  };

  const handleShare = async () => {
    try {
      const blob = await getBlob();
      const file = new File([blob], fileName, { type: "image/png" });
      track("share_click", { profile: topMatch.archetype, method: "native", format: "story" });
      if (canNativeShareFile(file)) {
        await navigator.share({
          files: [file],
          title: "My taste in places · archtaste",
          text: `My architectural taste is ${topMatch.archetype}. Discover yours on archtaste.`,
        });
        track("share_complete", { profile: topMatch.archetype, method: "native" });
      } else {
        downloadBlob(blob, fileName);
        toast("Story image saved — ready to post on Instagram Stories.");
      }
    } catch (e) {
      if ((e as DOMException)?.name !== "AbortError") {
        toast.error("Sharing didn't work. Try saving the image instead.");
      }
    }
  };

  const handleDownload = async () => {
    try {
      downloadBlob(await getBlob(), fileName);
      toast("Story image saved (1080 × 1920)");
      track("share_download", { profile: topMatch.archetype, format: "story" });
    } catch {
      toast.error("Couldn't create the image. Please try again.");
    }
  };

  return { previewSrc, failed, handleShare, handleDownload };
};

/**
 * Minimal IG Story trigger for the /result hero. Hovering opens a floating 9:16 Instagram Story card preview
 * that follows the pointer smoothly and stays clamped inside the viewport until the pointer leaves the button.
 */
export const TasteStoryTrigger = ({ profile, topMatch, className }: TasteStoryShareProps & { className?: string }) => {
  const { previewSrc, failed, handleShare } = useTasteStory(profile, topMatch);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const CARD_W = 220;
  const CARD_H = 408; // 204px inner width * (16/9) ≈ 363px + frame padding
  const GAP = 20;
  const PAD = 16;

  const updatePos = (e: MouseEvent<HTMLButtonElement>) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let x = e.clientX + GAP;
    if (x + CARD_W + PAD > vw) x = e.clientX - CARD_W - GAP;
    x = Math.max(PAD, Math.min(vw - CARD_W - PAD, x));
    const y = Math.max(PAD, Math.min(vh - CARD_H - PAD, e.clientY - CARD_H / 2));
    setPos({ x, y });
  };

  return (
    <div className={cn("relative inline-flex", className)}>
      <button
        type="button"
        onClick={handleShare}
        disabled={!previewSrc}
        aria-expanded={open}
        onMouseEnter={(e) => {
          updatePos(e);
          setOpen(true);
        }}
        onMouseMove={updatePos}
        onMouseLeave={() => setOpen(false)}
        onBlur={() => setOpen(false)}
        className={cn(
          "inline-flex h-9 items-center gap-2 border border-ink/15 bg-canvas px-4 text-caption font-medium text-ink transition-colors duration-fast",
          "hover:border-ink/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-50"
        )}
      >
        <Instagram className="size-3.5 shrink-0" strokeWidth={1.5} aria-hidden />
        <span>Share to IG Story</span>
      </button>

      {open &&
        createPortal(
          <div
            role="tooltip"
            className="pointer-events-none fixed left-0 top-0 z-overlay will-change-transform"
            style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
          >
            <div className="w-[220px] animate-fade-in border border-ink/15 bg-canvas p-2 shadow-float">
              <div className="overflow-hidden bg-canvas-sunk" style={{ aspectRatio: "9 / 16" }}>
                {previewSrc ? (
                  <img
                    src={previewSrc}
                    alt={`Instagram Story card preview for ${topMatch.archetype}`}
                    className="size-full object-cover"
                  />
                ) : failed ? (
                  <div className="flex size-full items-center justify-center p-4 text-center">
                    <Text variant="caption" tone="soft">
                      Couldn’t generate the story preview.
                    </Text>
                  </div>
                ) : (
                  <div className="size-full animate-pulse bg-canvas-sunk" aria-busy="true" />
                )}
              </div>
              <Text as="p" variant="micro" tone="soft" className="mt-2 text-center">
                Click to share or save (9:16)
              </Text>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

/**
 * Soho House editorial 2-column feature split (like "Your guide to New Year's Eve at Soho House")
 * showcasing the user's personalized 9:16 Instagram Story card with scannable QR code on the right,
 * and clean serif headline + body copy + solid black pill Share CTA on the left.
 */
export const TasteStoryShare = ({ profile, topMatch }: TasteStoryShareProps) => {
  const { previewSrc, failed, handleShare, handleDownload } = useTasteStory(profile, topMatch);

  return (
    <Section className="border-t border-ink/10">
      <Container>
        <div className="mx-auto grid max-w-4xl grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_auto] lg:gap-12">
          {/* Left: Editorial copy + design-system CTAs */}
          <div className="mx-auto max-w-md lg:mx-0">
            <Text as="h2" variant="headline" balance>
              Share your taste in places
            </Text>
            <Text variant="body" tone="soft" className="mt-4">
              Your personalized Instagram Story card is ready — featuring your aesthetic, your closest house match, and a QR code so friends can discover their own taste on archtaste.
            </Text>
            <div className="mt-7 flex flex-wrap items-center gap-2">
              <Button onClick={handleShare} disabled={!previewSrc}>
                <Share2 className="size-4" strokeWidth={1.5} />
                Share to Story
              </Button>
              <Button variant="outline" onClick={handleDownload} disabled={!previewSrc}>
                <Download className="size-4" strokeWidth={1.5} />
                Save image
              </Button>
            </div>
          </div>

          {/* Right: Crisp 9:16 Instagram Story card preview */}
          <div className="flex justify-center">
            <div className="w-[300px] overflow-hidden rounded-tile bg-canvas-sunk shadow-float sm:w-[340px]" style={{ aspectRatio: "9 / 16" }}>
              {previewSrc ? (
                <img
                  src={previewSrc}
                  alt={`Instagram Story card for ${topMatch.archetype}`}
                  className="size-full animate-fade-in object-cover"
                />
              ) : failed ? (
                <div className="flex size-full items-center justify-center p-6 text-center">
                  <Text variant="small" tone="soft">
                    Couldn’t generate the story preview in this browser.
                  </Text>
                </div>
              ) : (
                <div className="size-full animate-pulse bg-canvas-sunk" aria-busy="true" />
              )}
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
};
