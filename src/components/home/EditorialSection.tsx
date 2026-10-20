import { Link } from "react-router-dom";
import { editorialArticles } from "@/data/villas";

const EditorialSection = () => (
  <section className="section-padding">
    <div className="max-w-7xl mx-auto">
      <h2 className="section-title mb-1">From the journal</h2>
      <Link to="/journal" className="inline-block text-lg font-medium mb-8 hover:opacity-70 transition-opacity">
        See all our latest stories →
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {editorialArticles.slice(0, 3).map((article) => (
          <div key={article.title} className="group cursor-pointer hover-lift">
            <div className="image-reveal aspect-[3/2] mb-5">
              <img src={article.image} alt={article.title} className="w-full h-full object-cover" loading="lazy" width={1200} height={700} />
            </div>
            <h3 className="text-xl font-bold group-hover:opacity-70 transition-opacity">{article.title}</h3>
            <p className="text-base text-muted-foreground">{article.subtitle}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default EditorialSection;
