import { Link } from "react-router-dom";
import { villas } from "@/data/villas";

const FeaturedVillas = () => (
  <section className="section-padding">
    <div className="max-w-7xl mx-auto">
      <p className="text-label mb-4">Featured Villas</p>
      <h2 className="text-editorial-lg mb-16 max-w-2xl">Handpicked for architectural distinction</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {villas.map((villa) => (
          <Link key={villa.id} to={`/villa/${villa.id}`} className="group hover-lift">
            <div className="image-reveal aspect-[4/3] mb-5">
              <img
                src={villa.image}
                alt={villa.name}
                className="w-full h-full object-cover"
                loading="lazy"
                width={1200}
                height={700}
              />
            </div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-label">{villa.archetype}</span>
              <span className="text-muted-foreground text-xs">·</span>
              <span className="text-xs text-muted-foreground">{villa.location}, {villa.country}</span>
            </div>
            <h3 className="font-serif text-xl mb-2 group-hover:opacity-70 transition-opacity">{villa.name}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-3 line-clamp-2">{villa.shortDescription}</p>
            <p className="text-xs italic text-olive">{villa.matchTag}</p>
          </Link>
        ))}
      </div>
    </div>
  </section>
);

export default FeaturedVillas;
