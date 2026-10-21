import type { Villa } from "@/data/villas";
import { Chip, MediaTile, Text } from "@/design-system";

interface VillaCardProps {
  villa: Villa;
  className?: string;
  showDescription?: boolean;
  /** Width / height of the image. Vary it across a row. */
  ratio?: number;
}

/** A villa as a design-system media tile: image, archetype chip, name, place, price. */
const VillaCard = ({ villa, className, showDescription = false, ratio = 4 / 3 }: VillaCardProps) => (
  <MediaTile
    to={`/villa/${villa.id}`}
    src={villa.image}
    alt={villa.name}
    title={villa.name}
    meta={`${villa.location}, ${villa.country}`}
    detail={villa.priceFrom ? `From €${villa.priceFrom.toLocaleString()} / week` : "Price on request"}
    ratio={ratio}
    className={className}
    overlay={
      <Chip variant="inverse" size="sm" className="absolute left-3 top-3">
        {villa.archetype}
      </Chip>
    }
    footer={
      showDescription ? (
        <Text variant="caption" tone="soft" className="mt-2 line-clamp-2">
          {villa.shortDescription}
        </Text>
      ) : undefined
    }
  />
);

export default VillaCard;
