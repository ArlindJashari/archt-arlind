import { Compass, Sparkles, Phone } from "lucide-react";

const steps = [
  {
    icon: Compass,
    title: "Discover your taste",
    description: "Explore architectural styles, moods, and spaces that resonate with you — or take our Taste Quiz for a guided recommendation.",
  },
  {
    icon: Sparkles,
    title: "Explore curated matches",
    description: "Browse a refined selection of villas that align with your aesthetic identity and desired experience.",
  },
  {
    icon: Phone,
    title: "Craft your stay with concierge",
    description: "Our team designs every detail — from the villa to the experiences — ensuring your stay is as personal as the space itself.",
  },
];

const HowItWorks = () => (
  <section className="section-padding bg-secondary">
    <div className="max-w-5xl mx-auto text-center">
      <p className="text-label mb-4">How It Works</p>
      <h2 className="text-editorial-lg mb-16">A journey guided by taste,<br />not algorithms</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
        {steps.map((step, index) => (
          <div key={step.title} className="flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-background flex items-center justify-center mb-6">
              <step.icon className="w-6 h-6 text-foreground" />
            </div>
            <span className="text-label text-muted-foreground mb-3">Step {index + 1}</span>
            <h3 className="font-serif text-xl mb-3">{step.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">{step.description}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default HowItWorks;
