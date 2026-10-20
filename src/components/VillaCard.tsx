import { Link } from "react-router-dom";
import type { Villa } from "@/data/villas";

interface VillaCardProps {
  villa: Villa;
  className?: string;
  showDescription?: boolean;
}

const VillaCard = ({ villa, className = "", showDescription = false }: VillaCardProps) => (
  <Link to={`/villa/${villa.id}`} className={`group block ${className}`}>
    <div className="relative aspect-[4/3] rounded-xl overflow-hidden mb-3">
      <img
        src={villa.image}
        alt={villa.name}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        loading="lazy"
        width={1200}
        height={900}
      />
      <span className="absolute top-3 right-3 bg-white text-neutral-900 text-sm font-semibold px-3 py-1.5 rounded-lg">
        {villa.archetype}
      </span>
      <span className="absolute bottom-3 left-3 bg-accent text-accent-foreground text-sm font-semibold px-3 py-1.5 rounded-lg">
        {villa.priceFrom ? `From €${villa.priceFrom.toLocaleString()} / week` : "Price on request"}
      </span>
    </div>
    <h3 className="text-lg font-bold uppercase leading-tight tracking-tight">{villa.name}</h3>
    <p className="text-base text-muted-foreground">
      {villa.location}, {villa.country}
    </p>
    {showDescription && <p className="text-sm text-muted-foreground line-clamp-2 mt-2">{villa.shortDescription}</p>}
  </Link>
);

export default VillaCard;
