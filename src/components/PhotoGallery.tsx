import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Grid2x2, Pause, Play, X } from "lucide-react";

const SLIDE_MS = 2000;

interface PhotoGalleryProps {
  photos: string[];
  name: string;
  note?: string;
}

const PhotoGallery = ({ photos, name, note }: PhotoGalleryProps) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [playing, setPlaying] = useState(true);
  const [heroIndex, setHeroIndex] = useState(0);
  const [prevHero, setPrevHero] = useState(0);
  const [hovered, setHovered] = useState(false);
  const stripRef = useRef<HTMLDivElement>(null);
  const isOpen = openIndex !== null;
  const count = photos.length;

  const goHero = useCallback(
    (i: number) => {
      setPrevHero(heroIndex);
      setHeroIndex(i);
    },
    [heroIndex]
  );

  useEffect(() => {
    if (isOpen || hovered || count < 2) return;
    const timer = setTimeout(() => goHero((heroIndex + 1) % count), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [isOpen, hovered, count, heroIndex, goHero]);

  useEffect(() => {
    if (count < 2) return;
    const preload = new Image();
    preload.src = photos[(heroIndex + 1) % count];
  }, [heroIndex, photos, count]);

  useEffect(() => {
    if (openIndex === null) return;
    setHeroIndex(openIndex);
    setPrevHero(openIndex);
  }, [openIndex]);

  useEffect(() => {
    const strip = stripRef.current;
    const thumb = strip?.children[heroIndex] as HTMLElement | undefined;
    if (!strip || !thumb) return;
    strip.scrollTo({ left: thumb.offsetLeft - strip.clientWidth / 2 + thumb.clientWidth / 2, behavior: "smooth" });
  }, [heroIndex]);

  const step = useCallback(
    (dir: 1 | -1) => setOpenIndex((i) => (i === null ? i : (i + dir + count) % count)),
    [count]
  );

  const openAt = (i: number) => {
    setPlaying(true);
    setOpenIndex(i);
  };

  useEffect(() => {
    if (openIndex === null || !playing || count < 2) return;
    const timer = setTimeout(() => step(1), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [openIndex, playing, count, step]);

  useEffect(() => {
    if (openIndex === null || count < 2) return;
    const preload = new Image();
    preload.src = photos[(openIndex + 1) % count];
  }, [openIndex, photos, count]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenIndex(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, step]);

  return (
    <>
      <div
        className="h-[70vh] min-h-[500px] relative overflow-hidden"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <button
          type="button"
          onClick={() => openAt(heroIndex)}
          aria-label={`Open photo gallery for ${name}`}
          className="absolute inset-0 w-full h-full cursor-zoom-in"
        >
          {prevHero !== heroIndex && (
            <img src={photos[prevHero]} alt="" className="absolute inset-0 w-full h-full object-cover" />
          )}
          <img
            key={photos[heroIndex]}
            src={photos[heroIndex]}
            alt={`${name}, photo ${heroIndex + 1}`}
            className="absolute inset-0 w-full h-full object-cover animate-fade-in-slow"
            width={1920}
            height={1080}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/50 to-transparent" />
        </button>

        {count > 1 && (
          <p className="absolute bottom-6 left-6 md:bottom-8 md:left-12 text-label text-warm-white/80 pointer-events-none">
            {String(heroIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </p>
        )}

        <button
          type="button"
          onClick={() => openAt(heroIndex)}
          className="absolute bottom-6 right-6 md:bottom-8 md:right-12 flex items-center gap-2 bg-warm-white text-charcoal px-5 py-3 rounded-xl text-sm font-semibold hover:bg-warm-white/90 transition-colors"
        >
          <Grid2x2 className="w-4 h-4" />
          {count > 1 ? `View all ${count} photos` : "View photo"}
        </button>
      </div>

      {note && (
        <p className="max-w-5xl mx-auto px-6 md:px-12 lg:px-20 pt-4 text-xs text-muted-foreground">{note}</p>
      )}

      {count > 1 && (
        <div className="max-w-5xl mx-auto px-6 md:px-12 lg:px-20 pt-10">
          <div ref={stripRef} className="relative flex gap-2 overflow-x-auto no-scrollbar">
            {photos.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => goHero(i)}
                aria-label={`Show photo ${i + 1}`}
                className={`relative shrink-0 w-24 h-16 md:w-32 md:h-20 overflow-hidden rounded-lg transition-opacity duration-500 ${i === heroIndex ? "opacity-100 ring-1 ring-foreground" : "opacity-50 hover:opacity-90"}`}
              >
                <img src={src} alt="" loading="lazy" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-[100] bg-charcoal/95 flex flex-col" role="dialog" aria-modal="true" aria-label={`${name} photos`}>
          <div className="flex items-center justify-between px-6 md:px-10 h-16 shrink-0 text-warm-white">
            <p className="text-label text-warm-white/70">
              {name} · {openIndex + 1} / {count}
            </p>
            <div className="flex items-center gap-2">
              {count > 1 && (
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? "Pause slideshow" : "Play slideshow"}
                  className="flex items-center gap-2 px-3 py-2 text-label text-warm-white/80 hover:text-warm-white transition-colors"
                >
                  {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {playing ? "Pause" : "Play"}
                </button>
              )}
              <button type="button" onClick={() => setOpenIndex(null)} aria-label="Close gallery" className="p-2 hover:opacity-70 transition-opacity">
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="relative flex-1 min-h-0 flex items-center justify-center px-4 md:px-20" onClick={() => setOpenIndex(null)}>
            <img
              key={photos[openIndex]}
              src={photos[openIndex]}
              alt={`${name}, photo ${openIndex + 1}`}
              onClick={(e) => e.stopPropagation()}
              className="max-w-full max-h-full object-contain animate-fade-in-slow"
            />
            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); step(-1); }}
                  aria-label="Previous photo"
                  className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-warm-white/10 hover:bg-warm-white/20 text-warm-white flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); step(1); }}
                  aria-label="Next photo"
                  className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-warm-white/10 hover:bg-warm-white/20 text-warm-white flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {count > 1 && (
            <div className="shrink-0 h-24 px-4 md:px-10 py-3 flex gap-2 overflow-x-auto no-scrollbar [&>:first-child]:ml-auto [&>:last-child]:mr-auto">
              {photos.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setOpenIndex(i)}
                  aria-label={`Go to photo ${i + 1}`}
                  ref={i === openIndex ? (el) => el?.scrollIntoView({ inline: "center", block: "nearest" }) : undefined}
                  className={`shrink-0 w-20 h-full overflow-hidden rounded-md transition-opacity ${i === openIndex ? "opacity-100 ring-1 ring-warm-white" : "opacity-40 hover:opacity-80"}`}
                >
                  <img src={src} alt="" loading="lazy" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default PhotoGallery;
