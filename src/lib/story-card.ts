import QRCode from "qrcode";
import { logoLinePath } from "@/design-system/components/Logo";
import { photos, type Photo, type PhotoId } from "@/data/taste/imagery";
import type { TasteArchetype, Villa } from "@/data/villas";
import { chosenLabels, type TasteProfile } from "@/lib/taste-profile";

export const STORY_W = 1080;
export const STORY_H = 1920;

const CREAM = "#fffef7";
const INK = "#121212";

const SERIF = "'Cardo', Georgia, serif";
const SANS = "'Hanken Grotesk', system-ui, sans-serif";

// The exact mood photographs from "What kind of space are you drawn to?" (TasteSection).
const moodFor: Record<TasteArchetype, PhotoId> = {
  "Mediterranean Soul": "rivieraPool",
  "Secluded Luxury": "desertNight",
  "Nature Immersion": "safariTent",
  "Minimal Zen": "aerialPool",
  "Sculptural Escape": "rockPool",
  "Family Sanctuary": "earthCourtyard",
  "Modern Statement": "gardenLounge",
  "Art House Living": "slowAfternoon",
};

const origin = () => (typeof window === "undefined" ? "https://archtaste.com" : window.location.origin);

export const storyQrUrl = () => `${origin()}/?utm_source=instagram_story&utm_medium=qr`;

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

const drawCover = (ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number, pos = "50% 50%", zoom = 1) => {
  const [px, py] = pos.split(" ").map((v) => parseFloat(v) / 100);
  const scale = Math.max(w / img.width, h / img.height) * zoom;
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.drawImage(img, (w - dw) * (Number.isFinite(px) ? px : 0.5), (h - dh) * (Number.isFinite(py) ? py : 0.5), dw, dh);
};

const wrapLines = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines?: number) => {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (maxLines && lines.length >= maxLines) break;
    } else {
      line = test;
    }
  }
  if (line && (!maxLines || lines.length < maxLines)) lines.push(line);
  return lines;
};

/**
 * Renders a minimal, gallery-grade 1080×1920 (9:16) Instagram Story PNG using:
 * - The current archtaste thin-line logo mark (`logoLinePath`)
 * - The matching mood photograph from "What kind of space are you drawn to?"
 * - Clean airy typography with generous spacing and a scannable QR code
 */
export async function renderTasteStoryCard(profile: TasteProfile, topMatch: Villa): Promise<HTMLCanvasElement> {
  const w = STORY_W;
  const h = STORY_H;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  await Promise.all([
    document.fonts.load(`400 112px ${SERIF}`),
    document.fonts.load(`400 46px ${SERIF}`),
    document.fonts.load(`500 38px ${SANS}`),
    document.fonts.load(`400 32px ${SANS}`),
  ]).catch(() => undefined);

  const heroPhoto = photos[moodFor[topMatch.archetype] ?? "rivieraPool"] as Photo;

  const [bgImg, qrDataUrl] = await Promise.all([
    loadImage(heroPhoto.src),
    QRCode.toDataURL(storyQrUrl(), {
      margin: 1,
      width: 360,
      color: { dark: INK, light: CREAM },
    }),
  ]);
  const qrImg = await loadImage(qrDataUrl);

  // 1. Full-bleed architectural mood photograph
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, w, h);
  drawCover(ctx, bgImg, w, h, heroPhoto.pos, heroPhoto.zoom ?? 1);

  // Gentle top scrim + clean bottom editorial gradient (upper 55% stays luminous and open)
  const topGrad = ctx.createLinearGradient(0, 0, 0, h * 0.22);
  topGrad.addColorStop(0, "rgba(12,11,10,0.48)");
  topGrad.addColorStop(1, "rgba(12,11,10,0)");
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, w, h * 0.22);

  const botGrad = ctx.createLinearGradient(0, h * 0.42, 0, h);
  botGrad.addColorStop(0, "rgba(12,11,10,0)");
  botGrad.addColorStop(0.45, "rgba(12,11,10,0.62)");
  botGrad.addColorStop(0.78, "rgba(12,11,10,0.88)");
  botGrad.addColorStop(1, "rgba(12,11,10,0.95)");
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, h * 0.42, w, h * 0.58);

  const pad = 88;
  const safeTop = 160;
  const safeBottom = 180;
  const maxW = w - pad * 2;

  // 2. Top-left: current thin-line archtaste logo mark + wordmark
  const logoScale = 1.05; // 48x60 -> ~50x63px
  ctx.save();
  ctx.translate(pad, safeTop);
  ctx.scale(logoScale, logoScale);
  ctx.strokeStyle = CREAM;
  ctx.lineWidth = 2.4 / logoScale;
  ctx.lineJoin = "miter";
  ctx.stroke(new Path2D(logoLinePath));
  ctx.restore();

  ctx.fillStyle = CREAM;
  ctx.font = `500 38px ${SANS}`;
  ctx.textBaseline = "middle";
  ctx.fillText("archtaste", pad + 48 * logoScale + 22, safeTop + 30 * logoScale);

  // 3. Bottom footer: minimal promo + crisp QR square
  const qrBox = 196;
  const footerY = h - safeBottom - qrBox;

  ctx.fillStyle = CREAM;
  ctx.fillRect(w - pad - qrBox, footerY, qrBox, qrBox);
  ctx.drawImage(qrImg, w - pad - qrBox + 14, footerY + 14, qrBox - 28, qrBox - 28);

  const promoW = maxW - qrBox - 52;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = CREAM;
  ctx.font = `400 46px ${SERIF}`;
  const promoLines = wrapLines(ctx, "Discover your taste in places.", promoW, 2);
  promoLines.forEach((l, i) => ctx.fillText(l, pad, footerY + 62 + i * 54));

  ctx.font = `400 26px ${SANS}`;
  ctx.globalAlpha = 0.72;
  ctx.fillText("Scan to discover yours  ·  archtaste.com", pad, footerY + qrBox - 12);
  ctx.globalAlpha = 1;

  // 4. Clean hairline divider with generous breathing room
  const dividerY = footerY - 68;
  ctx.fillStyle = "rgba(255,254,247,0.22)";
  ctx.fillRect(pad, dividerY, maxW, 1.5);

  // 5. Minimal taste block built upwards from the divider with airy spacing
  const matchY = dividerY - 68;
  ctx.fillStyle = CREAM;
  ctx.globalAlpha = 0.7;
  ctx.font = `400 28px ${SANS}`;
  ctx.fillText(`Closest house  —  ${topMatch.name}, ${topMatch.country}`, pad, matchY);

  // Single clean trait line (no boxy stacked chips)
  const traitsLine = chosenLabels(profile).slice(0, 3).join("   ·   ");
  const traitsY = matchY - 54;
  if (traitsLine) {
    ctx.globalAlpha = 0.9;
    ctx.font = `400 32px ${SANS}`;
    ctx.fillText(traitsLine, pad, traitsY);
  }
  ctx.globalAlpha = 1;

  // Display Serif Headline (their architectural taste)
  ctx.font = `400 112px ${SERIF}`;
  const titleLines = wrapLines(ctx, topMatch.archetype, maxW, 2);
  const titleLineH = 116;
  const titleBottom = (traitsLine ? traitsY : matchY) - 66;
  titleLines.forEach((l, i) => ctx.fillText(l, pad - 3, titleBottom - (titleLines.length - 1 - i) * titleLineH));
  const titleTop = titleBottom - (titleLines.length - 1) * titleLineH - 92;

  // Subtle tracked eyebrow above headline
  ctx.font = `500 24px ${SANS}`;
  ctx.globalAlpha = 0.68;
  const eyebrow = "MY TASTE IN PLACES".split("").join(" ");
  ctx.fillText(eyebrow, pad, titleTop - 36);
  ctx.globalAlpha = 1;

  return canvas;
}
