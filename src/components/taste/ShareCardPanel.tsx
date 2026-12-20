import { useEffect, useMemo, useRef, useState } from "react";
import { Copy, Download, MessageCircle, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button, Text, cn } from "@/design-system";
import type { TasteProfile } from "@/data/taste/profiles";
import { canNativeShareFile, canvasToBlob, cardFileName, cardSizes, downloadBlob, profileShareUrl, renderShareCard, shareText, whatsappUrl, type CardFormat } from "@/lib/share";
import { track } from "@/lib/analytics";

export interface ShareCardPanelProps {
  profile: TasteProfile;
  secondary?: TasteProfile;
  className?: string;
}

export const ShareCardPanel = ({ profile, secondary, className }: ShareCardPanelProps) => {
  const [format, setFormat] = useState<CardFormat>("story");
  const [src, setSrc] = useState<string>();
  const [failed, setFailed] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>();

  useEffect(() => {
    let cancelled = false;
    setSrc(undefined);
    setFailed(false);
    renderShareCard(profile, secondary, format)
      .then((canvas) => {
        if (cancelled) return;
        canvasRef.current = canvas;
        setSrc(canvas.toDataURL("image/png"));
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [profile, secondary, format]);

  const { w, h } = cardSizes[format];
  const url = useMemo(() => profileShareUrl(profile.id), [profile.id]);

  const getBlob = async () => {
    if (!canvasRef.current) throw new Error("Card not ready");
    return canvasToBlob(canvasRef.current);
  };

  const download = async () => {
    try {
      downloadBlob(await getBlob(), cardFileName(profile, format));
      track("share_download", { profile: profile.id, format });
    } catch {
      toast.error("Couldn't create the image. Please try again.");
    }
  };

  const share = async () => {
    try {
      const blob = await getBlob();
      const file = new File([blob], cardFileName(profile, format), { type: "image/png" });
      track("share_click", { profile: profile.id, method: "native", format });
      if (canNativeShareFile(file)) {
        await navigator.share({ files: [file], text: shareText(profile), url });
        track("share_complete", { profile: profile.id, method: "native" });
      } else if (navigator.share) {
        await navigator.share({ text: shareText(profile), url });
      } else {
        // Desktop browsers without the Web Share API: hand over the image instead.
        downloadBlob(blob, cardFileName(profile, format));
        toast("Image saved. Add it to your Story or post.");
      }
    } catch (e) {
      if ((e as DOMException)?.name !== "AbortError") toast.error("Sharing didn't work. You can download the image instead.");
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast("Link copied");
      track("share_click", { profile: profile.id, method: "copy" });
    } catch {
      toast.error("Couldn't copy. Long-press the link to copy it.");
    }
  };

  return (
    <div className={cn("grid items-start gap-8 md:grid-cols-[minmax(0,320px)_1fr] md:gap-14", className)}>
      <div className="mx-auto w-full max-w-xs md:max-w-none">
        <div className="overflow-hidden rounded-tile bg-canvas-sunk shadow-float" style={{ aspectRatio: `${w} / ${h}` }}>
          {src ? <img src={src} alt={`Your Archtaste card: ${profile.name}`} className="h-full w-full animate-ds-rise" /> : <div className="h-full w-full animate-pulse" aria-busy="true" />}
          {failed && <Text variant="caption" tone="soft" className="p-4">The card couldn't be drawn in this browser.</Text>}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div role="group" aria-label="Card format" className="inline-flex w-fit rounded-control border border-ink/15 p-1">
          {(
            [
              ["story", "Story 9:16"],
              ["post", "Post 4:5"],
            ] as [CardFormat, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={format === key}
              onClick={() => setFormat(key)}
              className={cn("rounded-chip px-3 py-1.5 text-caption font-semibold transition-colors duration-base", format === key ? "bg-ink text-canvas" : "text-ink-soft hover:text-ink")}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <Button size="lg" onClick={share} disabled={!src}>
            <Share2 className="size-4" /> Share
          </Button>
          <Button size="lg" variant="outline" onClick={download} disabled={!src}>
            <Download className="size-4" /> Save image
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href={whatsappUrl(profile)} target="_blank" rel="noopener noreferrer" onClick={() => track("share_click", { profile: profile.id, method: "whatsapp" })}>
              <MessageCircle className="size-4" /> WhatsApp
            </a>
          </Button>
          <Button size="lg" variant="ghost" onClick={copy}>
            <Copy className="size-4" /> Copy link
          </Button>
        </div>
        <Text variant="caption" tone="subtle" className="max-w-sm">
          On your phone, Share opens Instagram Stories, WhatsApp and more. Elsewhere, save the image and post it. The QR code opens this identity and gives friends a way to discover their own.
        </Text>
      </div>
    </div>
  );
};
