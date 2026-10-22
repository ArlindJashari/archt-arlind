import QRCode from "qrcode";
import { photos, type Photo } from "@/data/taste/imagery";
import type { TasteProfile } from "@/data/taste/profiles";

export type CardFormat = "story" | "post";
export const cardSizes: Record<CardFormat, { w: number; h: number }> = {
  /** Instagram / WhatsApp Stories, TikTok */
  story: { w: 1080, h: 1920 },
  /** Instagram feed (4:5) */
  post: { w: 1080, h: 1350 },
};

const origin = () => (typeof window === "undefined" ? "https://archtaste.com" : window.location.origin);

/** Where a scan of the card's QR code lands: the landing page, tagged so we can see card-driven acquisition. */
export const cardQrUrl = (profileId: string) => `${origin()}/?utm_source=share&utm_medium=qr&utm_campaign=${profileId}`;
/** The link that goes with a shared card: a public page for the profile. */
export const profileShareUrl = (profileId: string, medium = "link") => `${origin()}/p/${profileId}?utm_source=share&utm_medium=${medium}`;
export const shareText = (profile: TasteProfile) => `My taste in places: ${profile.name}. “${profile.tagline}” What's yours?`;
export const whatsappUrl = (profile: TasteProfile) => `https://wa.me/?text=${encodeURIComponent(`${shareText(profile)} ${profileShareUrl(profile.id, "whatsapp")}`)}`;

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

const FONT = "Figtree, system-ui, sans-serif";
const font = (weight: number, size: number) => `${weight} ${size}px ${FONT}`;

/** Paint `photo` over the whole canvas like CSS object-fit: cover, honouring its focal point and zoom. */
const drawCover = (ctx: CanvasRenderingContext2D, img: HTMLImageElement, photo: Photo, w: number, h: number) => {
  const [px, py] = (photo.pos ?? "50% 50%").split(" ").map((v) => parseFloat(v) / 100);
  const scale = Math.max(w / img.width, h / img.height) * (photo.zoom ?? 1);
  const dw = img.width * scale;
  const dh = img.height * scale;
  ctx.drawImage(img, (w - dw) * px, (h - dh) * py, dw, dh);
};

const wrap = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number) => {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
};

const roundRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
};

// The Archtaste mark (same path as design-system LogoMark, drawn on a 14x20 grid).
const MARK = "M7 0C3.1 0 0 3 0 6.8c0 2.2 1 4 2.6 5.3L3.4 20h7.2l.8-7.9C13 10.8 14 9 14 6.8 14 3 10.9 0 7 0Z";

const CREAM = "#f1ece6";
const INK = "#1d1b19";

export async function renderShareCard(profile: TasteProfile, secondary: TasteProfile | undefined, format: CardFormat): Promise<HTMLCanvasElement> {
  const { w, h } = cardSizes[format];
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  await Promise.all([document.fonts.load(font(600, 100)), document.fonts.load(font(400, 40)), document.fonts.load(font(500, 30))]).catch(() => undefined);

  const photo = photos[profile.hero] as Photo;
  const [img, qrUrl] = await Promise.all([loadImage(photo.src), QRCode.toDataURL(cardQrUrl(profile.id), { margin: 1, width: 360, color: { dark: INK, light: CREAM } })]);
  const qr = await loadImage(qrUrl);

  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, w, h);
  drawCover(ctx, img, photo, w, h);

  // Legibility: a soft vignette at the top for the logo and a deep fade at the bottom for the copy.
  const top = ctx.createLinearGradient(0, 0, 0, h * 0.22);
  top.addColorStop(0, "rgba(14,20,26,0.55)");
  top.addColorStop(1, "rgba(14,20,26,0)");
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, w, h * 0.22);
  const bottom = ctx.createLinearGradient(0, h * 0.32, 0, h);
  bottom.addColorStop(0, "rgba(14,20,26,0)");
  bottom.addColorStop(0.55, "rgba(14,20,26,0.72)");
  bottom.addColorStop(1, "rgba(14,20,26,0.94)");
  ctx.fillStyle = bottom;
  ctx.fillRect(0, h * 0.32, w, h * 0.68);

  const pad = 84;
  const safeTop = format === "story" ? 150 : 84; // Stories UI covers the very top
  const safeBottom = format === "story" ? 190 : 84;

  // Logo
  ctx.save();
  ctx.translate(pad, safeTop);
  ctx.scale(3.6, 3.6);
  ctx.fillStyle = CREAM;
  ctx.fill(new Path2D(MARK));
  ctx.fillStyle = "rgba(14,20,26,0.9)"; // the keyhole, as in the design-system mark
  ctx.beginPath();
  ctx.ellipse(7, 7.5, 2.6, 2.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = CREAM;
  ctx.font = font(600, 46);
  ctx.textBaseline = "middle";
  ctx.fillText("archtaste", pad + 14 * 3.6 + 22, safeTop + 36);

  // Footer: CTA + QR
  const qrSize = 230;
  const footerY = h - safeBottom - qrSize;
  ctx.fillStyle = CREAM;
  roundRect(ctx, w - pad - qrSize, footerY, qrSize, qrSize, 22);
  ctx.fill();
  ctx.drawImage(qr, w - pad - qrSize + 12, footerY + 12, qrSize - 24, qrSize - 24);

  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = CREAM;
  ctx.font = font(600, 54);
  const ctaLines = wrap(ctx, "Discover your taste in places.", w - pad * 2 - qrSize - 50);
  ctaLines.forEach((l, i) => ctx.fillText(l, pad, footerY + 62 + i * 64));
  ctx.globalAlpha = 0.7;
  ctx.font = font(500, 32);
  const host = origin().replace(/^https?:\/\//, "");
  ctx.fillText(`${host} · 12 images, 2 minutes`, pad, footerY + qrSize - 8);
  ctx.globalAlpha = 1;

  // Divider
  const dividerY = footerY - 56;
  ctx.fillStyle = "rgba(241,236,230,0.28)";
  ctx.fillRect(pad, dividerY, w - pad * 2, 2);

  // Profile block, built upwards from the divider
  const maxW = w - pad * 2;
  ctx.fillStyle = CREAM;
  const chips = profile.atmospheres.slice(0, 3);
  ctx.font = font(500, 34);
  let chipX = pad;
  const chipY = dividerY - 56 - 56;
  chips.forEach((c) => {
    const cw = ctx.measureText(c).width + 56;
    ctx.strokeStyle = "rgba(241,236,230,0.55)";
    ctx.lineWidth = 2;
    roundRect(ctx, chipX, chipY, cw, 64, 12);
    ctx.stroke();
    ctx.fillText(c, chipX + 28, chipY + 43);
    chipX += cw + 16;
  });

  ctx.font = font(400, 44);
  ctx.globalAlpha = 0.88;
  const desc = wrap(ctx, profile.tagline, maxW);
  const descTop = chipY - 44 - (desc.length - 1) * 58;
  desc.forEach((l, i) => ctx.fillText(l, pad, descTop + i * 58));
  ctx.globalAlpha = 1;

  const nameSize = format === "story" ? 132 : 116;
  ctx.font = font(600, nameSize);
  const nameLines = wrap(ctx, profile.name, maxW);
  const nameLead = nameSize * 1.02;
  const nameBottom = descTop - 74;
  nameLines.forEach((l, i) => ctx.fillText(l, pad - 4, nameBottom - (nameLines.length - 1 - i) * nameLead));
  const nameTop = nameBottom - (nameLines.length - 1) * nameLead - nameSize * 0.8;

  ctx.font = font(600, 30);
  ctx.globalAlpha = 0.75;
  const label = secondary ? `MY TASTE IN PLACES · WITH ${secondary.name.replace(/^The /, "").toUpperCase()}` : "MY TASTE IN PLACES";
  ctx.fillText(label.split("").join(" "), pad, nameTop - 40);
  ctx.globalAlpha = 1;

  return canvas;
}

export const canvasToBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not export the image"))), "image/png"));

export const cardFileName = (profile: TasteProfile, format: CardFormat) => `archtaste-${profile.id}-${format}.png`;

export const canNativeShareFile = (file: File) => typeof navigator !== "undefined" && !!navigator.canShare && navigator.canShare({ files: [file] });

export const downloadBlob = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
