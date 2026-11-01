import type { Feeling } from "@/data/villas";

/** Each feeling's emoji, tossed up on Collections when it is chosen (see components/search/FeelingBurst). */
export const feelingEmoji: Record<Feeling, string[]> = {
  celebrate: ["🎉", "🥂", "🍾", "🎊", "✨", "🎈"],
  disconnect: ["🌙", "🍃", "☁️", "🕯️", "🌊"],
  inspired: ["✨", "💡", "🎨", "🌅", "📖"],
  nature: ["🌿", "🌲", "🌸", "🦋", "🍃"],
  family: ["🍝", "🏖️", "🪁", "🧸", "🍦"],
  privacy: ["🌴", "🤫", "🔑", "🕶️", "🌙"],
};
