const criteria = [
  { title: "Architectural Integrity", description: "Every villa is selected for its design merit — from material choices to spatial composition." },
  { title: "Design Language", description: "We look for homes with a clear aesthetic point of view, not generic luxury." },
  { title: "Emotional Atmosphere", description: "A villa must evoke feeling — calm, drama, warmth, or wonder." },
  { title: "Spatial Experience", description: "How light moves through rooms, how indoor meets outdoor, how space shapes your day." },
  { title: "Hospitality Quality", description: "Design alone isn't enough. Every stay must deliver exceptional service and comfort." },
];

const CurationSection = () => (
  <section className="section-padding">
    <div className="max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
        <div>
          <h2 className="section-title mb-4">Our curation method</h2>
          <p className="text-editorial-md mb-6">A curated few. Each one, unforgettable.</p>
          <p className="text-body-refined text-muted-foreground max-w-md">
            We don't list hundreds of properties. We curate a living portfolio of architectural excellence, personally visited and selected against five rigorous criteria.
          </p>
        </div>

        <div className="flex flex-col gap-8">
          {criteria.map((item, index) => (
            <div key={item.title} className="flex gap-6 items-start">
              <span className="text-label text-muted-foreground/40 mt-1">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="text-lg font-semibold mb-1">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default CurationSection;
