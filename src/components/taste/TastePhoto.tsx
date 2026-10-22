import { photos, type Photo, type PhotoId } from "@/data/taste/imagery";
import { cn } from "@/design-system";

export interface TastePhotoProps {
  id: PhotoId;
  className?: string;
  imgClassName?: string;
  /** Load immediately (above the fold). Everything else is lazy. */
  eager?: boolean;
}

/** Renders a slot from the imagery manifest, applying its crop. Fills its parent: give the parent a size. */
export const TastePhoto = ({ id, className, imgClassName, eager }: TastePhotoProps) => {
  const photo: Photo = photos[id];
  return (
    <div className={cn("overflow-hidden bg-canvas-sunk", className)}>
      <img
        src={photo.src}
        alt={photo.alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        className={cn("h-full w-full object-cover", imgClassName)}
        style={{ objectPosition: photo.pos, transform: photo.zoom ? `scale(${photo.zoom})` : undefined, transformOrigin: photo.pos ?? "50% 50%" }}
      />
    </div>
  );
};
