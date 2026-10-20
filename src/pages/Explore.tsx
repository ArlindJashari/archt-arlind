import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import VillaCard from "@/components/VillaCard";
import FeelingIcon from "@/components/FeelingIcon";
import { villas, tasteArchetypes, feelings, type TasteArchetype, type Feeling } from "@/data/villas";

const ExplorePage = () => {
  const [searchParams] = useSearchParams();
  const initialTaste = searchParams.get("taste") as TasteArchetype | null;
  const initialFeeling = searchParams.get("feeling") as Feeling | null;

  const [selectedTaste, setSelectedTaste] = useState<TasteArchetype | null>(initialTaste);
  const [selectedFeeling, setSelectedFeeling] = useState<Feeling | null>(initialFeeling);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(searchParams.get("country"));
  const [minGuests, setMinGuests] = useState<number | null>(Number(searchParams.get("guests")) || null);

  const filtered = useMemo(() => {
    let result = villas;
    if (selectedCountry) {
      result = result.filter((v) => v.country === selectedCountry);
    }
    if (minGuests) {
      result = result.filter((v) => v.guests >= minGuests);
    }
    if (selectedTaste) {
      result = result.filter((v) => v.archetype === selectedTaste || v.secondaryArchetype === selectedTaste);
    }
    if (selectedFeeling) {
      result = result.filter((v) => v.feelings.includes(selectedFeeling));
    }
    return result;
  }, [selectedTaste, selectedFeeling, selectedCountry, minGuests]);

  const countries = useMemo(() => [...new Set(villas.map((v) => v.country))].sort(), []);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-20 md:pt-24">
        <div className="section-padding pb-0">
          <div className="max-w-7xl mx-auto">
            <p className="text-label mb-4">Explore</p>
            <h1 className="text-editorial-lg mb-6">Discover by architectural taste</h1>
            <p className="text-body-refined text-muted-foreground max-w-xl mb-12">
              Begin with the kind of space that speaks to you. Refine by feeling, then by practicalities.
            </p>

            <div className="mb-8">
              <p className="text-label mb-4">Taste Archetype</p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedTaste(null)}
                  className={`px-4 py-2 text-sm font-medium border rounded-full transition-colors ${!selectedTaste ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-foreground/30"}`}
                >
                  All
                </button>
                {tasteArchetypes.map((a) => (
                  <button
                    key={a.name}
                    onClick={() => setSelectedTaste(a.name)}
                    className={`px-4 py-2 text-sm font-medium border rounded-full transition-colors ${selectedTaste === a.name ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-foreground/30"}`}
                  >
                    {a.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-8">
              <p className="text-label mb-4">Country</p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedCountry(null)}
                  className={`px-4 py-2 text-sm font-medium border rounded-full transition-colors ${!selectedCountry ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-foreground/30"}`}
                >
                  All
                </button>
                {countries.map((c) => (
                  <button
                    key={c}
                    onClick={() => setSelectedCountry(c)}
                    className={`px-4 py-2 text-sm font-medium border rounded-full transition-colors ${selectedCountry === c ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-foreground/30"}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-12">
              <p className="text-label mb-4">Experience</p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedFeeling(null)}
                  className={`px-4 py-2 text-sm font-medium border rounded-full transition-colors ${!selectedFeeling ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-foreground/30"}`}
                >
                  All
                </button>
                {feelings.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setSelectedFeeling(f.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border rounded-full transition-colors ${selectedFeeling === f.id ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-foreground/30"}`}
                  >
                    <FeelingIcon id={f.id} className="w-4 h-4" />
                    {f.label.replace("I want to ", "").replace("I want ", "")}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="section-padding pt-0">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-wrap items-center gap-4 mb-8">
              <p className="text-sm text-muted-foreground">{filtered.length} villa{filtered.length !== 1 ? "s" : ""} found</p>
              {minGuests && (
                <button
                  onClick={() => setMinGuests(null)}
                  className="text-xs border border-border px-3 py-1 hover:bg-secondary transition-colors"
                  aria-label="Remove guest filter"
                >
                  Sleeps {minGuests}+ guests ✕
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((villa) => (
                <VillaCard key={villa.id} villa={villa} showDescription />
              ))}
            </div>

            {filtered.length === 0 && (
              <div className="text-center py-20">
                <h3 className="font-serif text-2xl mb-4">No villas match this combination</h3>
                <p className="text-muted-foreground mb-6">Try adjusting your filters to discover more options.</p>
                <button onClick={() => { setSelectedTaste(null); setSelectedFeeling(null); setSelectedCountry(null); setMinGuests(null); }} className="rounded-xl text-sm font-semibold border border-border px-6 py-3 hover:bg-secondary transition-colors">
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ExplorePage;
