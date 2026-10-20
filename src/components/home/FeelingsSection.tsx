import { Link } from "react-router-dom";
import { feelings } from "@/data/villas";
import FeelingIcon from "@/components/FeelingIcon";

const FeelingsSection = () => (
  <section className="section-padding bg-secondary">
    <div className="max-w-7xl mx-auto">
      <h2 className="section-title mb-1 max-w-2xl">How do you want to feel?</h2>
      <p className="text-lg font-medium text-muted-foreground mb-8">Experiences by feeling</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {feelings.map((feeling) => (
          <Link
            key={feeling.id}
            to={`/explore?feeling=${feeling.id}`}
            className="group flex items-center gap-5 p-6 bg-background border border-border rounded-xl hover:border-foreground/30 transition-all duration-300 hover-lift"
          >
            <span className="shrink-0 w-12 h-12 flex items-center justify-center rounded-lg border border-border text-foreground group-hover:bg-foreground group-hover:text-background group-hover:border-foreground transition-colors duration-300">
              <FeelingIcon id={feeling.id} className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-lg font-semibold group-hover:opacity-70 transition-opacity">{feeling.label}</h3>
              <p className="text-label mt-1 group-hover:text-foreground transition-colors">Explore →</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  </section>
);

export default FeelingsSection;
