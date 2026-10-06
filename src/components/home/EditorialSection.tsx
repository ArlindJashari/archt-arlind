import { editorialArticles } from "@/data/villas";

const EditorialSection = () => (
  <section className="section-padding">
    <div className="max-w-7xl mx-auto">
      <p className="text-label mb-4">Journal</p>
      <h2 className="text-editorial-lg mb-16">Inspiration, curated</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {editorialArticles.slice(0, 3).map((article) => (
          <div key={article.title} className="group cursor-pointer hover-lift">
            <div className="image-reveal aspect-[3/2] mb-5">
              <img src={article.image} alt={article.title} className="w-full h-full object-cover" loading="lazy" width={1200} height={700} />
            </div>
            <p className="text-label mb-2">{article.subtitle}</p>
            <h3 className="font-serif text-xl group-hover:opacity-70 transition-opacity">{article.title}</h3>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default EditorialSection;
