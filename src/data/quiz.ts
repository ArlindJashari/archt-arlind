import type { TasteArchetype } from "./villas";

export interface QuizQuestion {
  id: string;
  question: string;
  options: { label: string; value: string; archetypes: TasteArchetype[] }[];
}

export const quizQuestions: QuizQuestion[] = [
  {
    id: "textures",
    question: "Do you prefer raw textures or refined finishes?",
    options: [
      { label: "Raw and tactile — exposed stone, rough plaster, weathered wood", value: "raw", archetypes: ["Sculptural Escape", "Nature Immersion", "Mediterranean Soul"] },
      { label: "Refined and polished — smooth surfaces, precise details", value: "refined", archetypes: ["Modern Statement", "Minimal Zen", "Art House Living"] },
      { label: "A balance of both — warmth with sophistication", value: "balanced", archetypes: ["Mediterranean Soul", "Family Sanctuary", "Secluded Luxury"] },
    ],
  },
  {
    id: "materials",
    question: "Which material speaks to you most?",
    options: [
      { label: "Stone — ancient, grounding, timeless", value: "stone", archetypes: ["Mediterranean Soul", "Secluded Luxury"] },
      { label: "Wood — warm, organic, enveloping", value: "wood", archetypes: ["Nature Immersion", "Family Sanctuary", "Minimal Zen"] },
      { label: "Glass — transparent, luminous, expansive", value: "glass", archetypes: ["Modern Statement", "Nature Immersion"] },
      { label: "Concrete — bold, sculptural, uncompromising", value: "concrete", archetypes: ["Sculptural Escape", "Modern Statement"] },
    ],
  },
  {
    id: "privacy",
    question: "Do you seek privacy or social energy?",
    options: [
      { label: "Total seclusion — I want to disappear", value: "seclusion", archetypes: ["Secluded Luxury", "Minimal Zen", "Nature Immersion"] },
      { label: "Intimate privacy — just me and my people", value: "intimate", archetypes: ["Mediterranean Soul", "Sculptural Escape", "Art House Living"] },
      { label: "Social and vibrant — space for gathering", value: "social", archetypes: ["Family Sanctuary", "Mediterranean Soul"] },
    ],
  },
  {
    id: "morning",
    question: "Would you rather wake up in silence or near a vibrant scene?",
    options: [
      { label: "In absolute silence, with only nature", value: "silence", archetypes: ["Minimal Zen", "Nature Immersion", "Secluded Luxury"] },
      { label: "To gentle village sounds and distant church bells", value: "gentle", archetypes: ["Mediterranean Soul", "Family Sanctuary"] },
      { label: "Near creative energy — a town, a harbor, a culture", value: "vibrant", archetypes: ["Art House Living", "Modern Statement"] },
    ],
  },
  {
    id: "style",
    question: "What inspires you most in a space?",
    options: [
      { label: "Minimalism — less is everything", value: "minimal", archetypes: ["Minimal Zen", "Sculptural Escape"] },
      { label: "Warmth — tactile, layered, inviting", value: "warmth", archetypes: ["Mediterranean Soul", "Family Sanctuary", "Nature Immersion"] },
      { label: "Boldness — dramatic gestures and statements", value: "bold", archetypes: ["Modern Statement", "Sculptural Escape", "Art House Living"] },
      { label: "Nature — organic forms and living materials", value: "nature", archetypes: ["Nature Immersion", "Secluded Luxury"] },
    ],
  },
  {
    id: "occasion",
    question: "What is this stay for?",
    options: [
      { label: "A personal retreat — rest and reset", value: "retreat", archetypes: ["Minimal Zen", "Secluded Luxury", "Nature Immersion"] },
      { label: "A romantic escape", value: "romantic", archetypes: ["Mediterranean Soul", "Sculptural Escape", "Secluded Luxury"] },
      { label: "A family gathering", value: "family", archetypes: ["Family Sanctuary", "Mediterranean Soul"] },
      { label: "A celebration with friends", value: "celebration", archetypes: ["Art House Living", "Modern Statement", "Mediterranean Soul"] },
    ],
  },
];

export function calculateResults(answers: Record<string, string>): { primary: TasteArchetype; secondary?: TasteArchetype; description: string } {
  const scores: Record<TasteArchetype, number> = {
    "Minimal Zen": 0,
    "Mediterranean Soul": 0,
    "Modern Statement": 0,
    "Nature Immersion": 0,
    "Sculptural Escape": 0,
    "Art House Living": 0,
    "Family Sanctuary": 0,
    "Secluded Luxury": 0,
  };

  for (const [questionId, answerValue] of Object.entries(answers)) {
    const question = quizQuestions.find((q) => q.id === questionId);
    if (!question) continue;
    const option = question.options.find((o) => o.value === answerValue);
    if (!option) continue;
    for (const arch of option.archetypes) {
      scores[arch] += 1;
    }
  }

  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const primary = sorted[0][0] as TasteArchetype;
  const secondary = sorted[1][1] > 0 ? (sorted[1][0] as TasteArchetype) : undefined;

  const descriptions: Record<TasteArchetype, string> = {
    "Minimal Zen": "You are drawn to spatial clarity, silence, and the beauty of restraint. Your ideal stay strips away the unnecessary to reveal what truly matters.",
    "Mediterranean Soul": "You are drawn to warm materiality, soft light, indoor-outdoor living, and homes that feel grounded, elegant, and deeply restorative.",
    "Modern Statement": "You seek bold architectural gestures, innovative materials, and spaces that challenge convention while delivering uncompromising luxury.",
    "Nature Immersion": "You crave the dissolution of boundaries between inside and outside. Your ideal home breathes with the landscape.",
    "Sculptural Escape": "You see architecture as art. Curved walls, dramatic shadows, and spatial poetry define your ideal retreat.",
    "Art House Living": "You want to live surrounded by creativity — curated interiors, gallery walls, and spaces that spark imagination.",
    "Family Sanctuary": "You value generous spaces that bring people together — long tables, open gardens, and rooms designed for shared joy.",
    "Secluded Luxury": "You seek complete privacy, remote beauty, and the luxury of absolute disconnection from the world.",
  };

  return { primary, secondary, description: descriptions[primary] };
}
