import { useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { villas } from "@/data/villas";
import VillaCard from "@/components/VillaCard";

const FeaturedVillas = () => {
  const track = useRef<HTMLDivElement>(null);

  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <section className="section-padding">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-end justify-between gap-6 mb-8">
          <div>
            <h2 className="section-title mb-1">New villas</h2>
            <Link to="/explore" className="text-lg font-medium hover:opacity-70 transition-opacity">
              See all villas →
            </Link>
          </div>
          <div className="hidden md:flex gap-2">
            <button
              type="button"
              onClick={() => scroll(-1)}
              aria-label="Previous villas"
              className="w-10 h-10 rounded-full border border-border flex items-center justify-center hover:bg-secondary transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              aria-label="Next villas"
              className="w-10 h-10 rounded-full border border-border flex items-center justify-center hover:bg-secondary transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div ref={track} className="flex gap-5 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2">
          {villas.map((villa) => (
            <VillaCard key={villa.id} villa={villa} className="shrink-0 snap-start w-[78%] sm:w-[calc(50%-10px)] lg:w-[31%]" />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedVillas;
