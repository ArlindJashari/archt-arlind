import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import heroImage from "@/assets/hero-villa.jpg";
import { villas, tasteArchetypes, type Feeling } from "@/data/villas";
import { getTasteImage } from "@/lib/taste";

const promptExamples = [
  "disconnect from everything",
  "spend a holiday with 5 family members",
  "be inspired by architecture",
  "bring my team of 10 on a company retreat",
  "plan a romantic holiday with my wife",
  "wake up beside the lake in Italy",
  "celebrate with people I love",
  "ski in the mountains of Switzerland",
  "reconnect with nature",
  "retreat to the coast of Portugal",
  "disappear for a while",
  "recharge in the Alps of France",
  "find stillness in Bali, Indonesia",
  "feel the sea breeze in Greece",
  "find total privacy",
];

const keywordToFeeling: { keywords: string[]; feeling: Feeling }[] = [
  { keywords: ["disconnect", "disappear", "escape", "silence", "quiet", "alone"], feeling: "disconnect" },
  { keywords: ["inspire", "creativ", "art", "design"], feeling: "inspired" },
  { keywords: ["celebrat", "party", "gather", "friends"], feeling: "celebrate" },
  { keywords: ["nature", "jungle", "forest", "garden", "outdoor"], feeling: "nature" },
  { keywords: ["famil", "kids", "children"], feeling: "family" },
  { keywords: ["privacy", "privat", "secluded", "romantic", "wife", "husband", "couple", "honeymoon", "anniversary"], feeling: "privacy" },
];

const countryAliases: Record<string, string> = {
  swiss: "Switzerland",
  greek: "Greece",
  italian: "Italy",
  french: "France",
  portuguese: "Portugal",
  indonesian: "Indonesia",
};

const guestPatterns = [
  /\b(\d{1,2})\s*(?:of\s+(?:my|our)\s+)?(?:family|team|friends|people|guests|colleagues|members|adults)/,
  /\b(?:team|group|party|family)\s+of\s+(\d{1,2})\b/,
];

const findCountry = (q: string) => {
  const direct = villas.find((v) => new RegExp(`\\b${v.country.toLowerCase()}\\b`).test(q));
  if (direct) return direct.country;
  const alias = Object.keys(countryAliases).find((a) => new RegExp(`\\b${a}\\b`).test(q));
  if (alias) return countryAliases[alias];
  const byPlace = villas.find((v) => q.includes(v.location.toLowerCase().replace(/\s*\d+$/, "")));
  return byPlace?.country;
};

const findGuests = (q: string) => {
  for (const pattern of guestPatterns) {
    const n = Number(q.match(pattern)?.[1]);
    if (n >= 2 && n <= 30) return n;
  }
  return undefined;
};

const HeroSection = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [exampleIndex, setExampleIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const cycle = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setExampleIndex((i) => (i + 1) % promptExamples.length);
        setVisible(true);
      }, 300);
    }, 2800);
    return () => clearInterval(cycle);
  }, []);

  const tasteThumbs = useMemo(
    () => tasteArchetypes.map((a) => ({ name: a.name, image: getTasteImage(a.name) })),
    []
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.toLowerCase();
    const match = keywordToFeeling.find(({ keywords }) => keywords.some((k) => new RegExp(`\\b${k}`).test(q)));
    const params = new URLSearchParams();
    if (match) params.set("feeling", match.feeling);
    const country = findCountry(q);
    if (country) params.set("country", country);
    const guests = findGuests(q);
    if (guests) params.set("guests", String(guests));
    const search = params.toString();
    navigate(search ? `/explore?${search}` : "/explore");
  };

  return (
    <section className="relative min-h-[820px] md:min-h-[900px] flex items-end pt-32">
      <div className="absolute inset-0">
        <img src={heroImage} alt="Luxury Mediterranean villa with infinity pool overlooking the sea at golden hour" className="w-full h-full object-cover" width={1920} height={1080} />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/35 to-transparent" />
      </div>

      <div className="relative z-10 section-padding pb-12 md:pb-16 w-full max-w-[1440px] mx-auto">
        <p className="text-label text-warm-white/70 mb-6 animate-fade-in" style={{ animationDelay: "0.2s" }}>
          Architecture · Taste · Experience
        </p>
        <h1 className="text-editorial-xl text-warm-white mb-6 max-w-4xl animate-fade-in" style={{ animationDelay: "0.4s" }}>
          Find a villa by<br />architectural taste
        </h1>
        <p className="text-body-refined text-warm-white/80 max-w-xl mb-10 animate-fade-in" style={{ animationDelay: "0.6s" }}>
          A curated collection of 40 exclusive villas, selected for their design, feeling, atmosphere, and unforgettable experiences.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 mb-10 animate-fade-in" style={{ animationDelay: "0.8s" }}>
          <Link to="/explore" className="bg-warm-white text-charcoal px-8 py-4 text-label text-center hover:bg-warm-white/90 transition-colors">
            Explore by Taste
          </Link>
          <Link to="/quiz" className="border border-warm-white/40 text-warm-white px-8 py-4 text-label text-center hover:bg-warm-white/10 transition-colors">
            Take the Taste Quiz
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="max-w-2xl mb-8 animate-fade-in" style={{ animationDelay: "1s" }}>
          <div className="relative flex items-center bg-warm-white/10 backdrop-blur-md border border-warm-white/20 rounded-full pl-5 md:pl-6 pr-2 py-2 focus-within:border-warm-white/50 transition-colors">
            <Sparkles className="w-4 h-4 text-warm-white/50 shrink-0 mr-3" />
            <div className="relative flex-1 min-w-0">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Describe the stay you're looking for"
                className="w-full bg-transparent text-warm-white outline-none py-2 text-sm md:text-base"
              />
              {!query && (
                <div className="pointer-events-none absolute inset-0 flex items-center gap-1.5 text-warm-white/50 text-sm md:text-base overflow-hidden">
                  <span className="shrink-0">I want to</span>
                  <span
                    className={`font-serif italic text-warm-white/85 truncate transition-all duration-300 ${visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"}`}
                  >
                    {promptExamples[exampleIndex]}
                  </span>
                </div>
              )}
            </div>
            <button
              type="submit"
              aria-label="Search villas"
              className="shrink-0 w-10 h-10 rounded-full bg-warm-white text-charcoal flex items-center justify-center hover:bg-warm-white/90 transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="animate-fade-in" style={{ animationDelay: "1.2s" }}>
          <p className="text-label text-warm-white/50 mb-3">Showcasing the vibe</p>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {tasteThumbs.map((t) => (
              <Link
                key={t.name}
                to={`/explore?taste=${encodeURIComponent(t.name)}`}
                className="group relative shrink-0 w-28 h-20 md:w-32 md:h-24 rounded-lg overflow-hidden"
              >
                <img src={t.image} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/35 via-50% to-transparent" />
                <p className="absolute bottom-1.5 left-2 right-2 text-warm-white text-[11px] font-medium leading-tight line-clamp-2 [text-shadow:0_1px_6px_rgb(0_0_0/0.6)]">
                  {t.name}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
