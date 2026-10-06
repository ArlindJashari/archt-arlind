import { Lightbulb, Lock, TreePine, Unplug, Users, Wine, type LucideIcon } from "lucide-react";
import type { Feeling } from "@/data/villas";

const icons: Record<Feeling, LucideIcon> = {
  disconnect: Unplug,
  inspired: Lightbulb,
  celebrate: Wine,
  nature: TreePine,
  family: Users,
  privacy: Lock,
};

const FeelingIcon = ({ id, className = "w-5 h-5" }: { id: Feeling; className?: string }) => {
  const Icon = icons[id];
  return <Icon className={className} strokeWidth={1.5} aria-hidden="true" />;
};

export default FeelingIcon;
