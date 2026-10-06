import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { tasteArchetypes } from "@/data/villas";
import { getTasteImage, getTasteVillas } from "@/lib/taste";

const SLIDE_MS = 1800;

const TasteCard = ({ archetype }: { archetype: { name: string; descriptor: string } }) => {
  const { matches, cover } = getTasteVillas(archetype.name);
  const [hovered, setHovered] = useState(false);
  const [index, setIndex] = useState(0);

  const sliding = hovered && matches.length > 0;
  const current = sliding ? matches[index] : null;
  const names = matches.slice(0, 2).map((v) => v.name).join(" · ");
  const more = matches.length - 2;
  const exploreHref = `/explore?taste=${encodeURIComponent(archetype.name)}`;

  useEffect(() => {
    if (!hovered || matches.length < 2) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % matches.length), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [hovered, index, matches.length]);

  useEffect(() => {
    if (!hovered || matches.length < 2) return;
    const preload = new Image();
    preload.src = matches[(index + 1) % matches.length].image;
  }, [hovered, index, matches]);

  const handleLeave = () => {
    setHovered(false);
    setIndex(0);
  };

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleLeave}
      className="group relative overflow-hidden aspect-[3/4] hover-lift"
    >
      <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-105">
        <img
          src={getTasteImage(archetype.name)}
          alt={cover ? `${cover.name}, ${archetype.name}` : archetype.name}
          className="w-full h-full object-cover"
          loading="lazy"
          width={800}
          height={1000}
        />
        {current && (
          <img
            key={current.id}
            src={current.image}
            alt={`${current.name}, ${current.location}`}
            className="absolute inset-0 w-full h-full object-cover animate-fade-in-slow"
          />
        )}
      </div>

      <div
        className={`absolute inset-0 bg-gradient-to-t from-charcoal/95 via-charcoal/65 via-45% to-charcoal/5 transition-opacity duration-500 ${
          matches.length > 0 ? "group-hover:opacity-70" : ""
        }`}
      />

      <Link
        to={current ? `/villa/${current.id}` : exploreHref}
        aria-label={current ? current.name : `Discover ${archetype.name} villas`}
        className="absolute inset-0 z-10"
      />

      <div className="absolute bottom-0 left-0 right-0 z-20 p-6 pointer-events-none [text-shadow:0_1px_10px_rgb(0_0_0/0.55)]">
        <h3 className="font-serif text-xl text-warm-white mb-2">{archetype.name}</h3>

        <div className={matches.length > 0 ? "group-hover:hidden" : ""}>
          <p className="text-sm text-warm-white/90 leading-relaxed line-clamp-2">{archetype.descriptor}</p>
          {matches.length > 0 && (
            <p className="text-xs italic text-warm-white/90 mt-3 line-clamp-2">
              {names}
              {more > 0 && ` +${more}`}
            </p>
          )}
        </div>

        {matches.length > 1 && (
          <div className="hidden group-hover:flex items-center gap-1.5" aria-hidden="true">
            {matches.map((v, i) => (
              <span
                key={v.id}
                className={`h-0.5 flex-1 max-w-6 rounded-full transition-colors duration-300 ${i === index ? "bg-warm-white" : "bg-warm-white/35"}`}
              />
            ))}
          </div>
        )}

        <Link
          to={exploreHref}
          className="inline-block pointer-events-auto text-label text-warm-white/75 mt-3 hover:text-warm-white transition-colors"
        >
          Discover villas →
        </Link>
      </div>
    </div>
  );
};

const TasteSection = () => (
  <section className="section-padding">
    <div className="max-w-7xl mx-auto">
      <p className="text-label mb-4">Discover by Taste</p>
      <h2 className="text-editorial-lg mb-4 max-w-2xl">What kind of space are you drawn to?</h2>
      <p className="text-body-refined text-muted-foreground mb-16 max-w-xl">
        Begin your journey through architectural character, not geography.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {tasteArchetypes.map((archetype) => (
          <TasteCard key={archetype.name} archetype={archetype} />
        ))}
      </div>
    </div>
  </section>
);

export default TasteSection;
