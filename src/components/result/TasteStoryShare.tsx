import { useEffect, useRef, useState } from "react";
import { Download, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button, Container, Section, Text } from "@/design-system";
import type { Villa } from "@/data/villas";
import type { TasteProfile } from "@/lib/taste-profile";
import { renderTasteStoryCard } from "@/lib/story-card";
import { canNativeShareFile, canvasToBlob, downloadBlob } from "@/lib/share";
import { track } from "@/lib/analytics";

export interface TasteStoryShareProps {
  profile: TasteProfile;
  topMatch: Villa;
}

/**
 * Soho House editorial 2-column feature split (like "Your guide to New Year's Eve at Soho House")
 * showcasing the user's personalized 9:16 Instagram Story card with scannable QR code on the right,
 * and clean serif headline + body copy + solid black pill Share CTA on the left.
 */
export const TasteStoryShare = ({ profile, topMatch }: TasteStoryShareProps) => {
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
                <Share2 className="size-4" strokeWidth={1.75} />
                Share to Story
              </Button>
              <Button variant="outline" onClick={handleDownload} disabled={!previewSrc}>
                <Download className="size-4" strokeWidth={1.75} />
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
