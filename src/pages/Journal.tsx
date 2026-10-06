import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { editorialArticles } from "@/data/villas";

const JournalPage = () => (
  <div className="min-h-screen">
    <Navbar />
    <div className="pt-20 md:pt-24 section-padding">
      <div className="max-w-7xl mx-auto">
        <p className="text-label mb-4">Journal</p>
        <h1 className="text-editorial-lg mb-6 max-w-2xl">Inspiration for the architecturally minded traveller</h1>
        <p className="text-body-refined text-muted-foreground max-w-xl mb-16">
          Stories about space, light, material, and the art of living well in beautiful places.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {editorialArticles.map((article, i) => (
            <div key={article.title} className={`group cursor-pointer hover-lift ${i === 0 ? "md:col-span-2" : ""}`}>
              <div className={`image-reveal ${i === 0 ? "aspect-[21/9]" : "aspect-[3/2]"} mb-5`}>
                <img src={article.image} alt={article.title} className="w-full h-full object-cover" loading="lazy" width={1200} height={700} />
              </div>
              <p className="text-label mb-2">{article.subtitle}</p>
              <h3 className={`font-serif ${i === 0 ? "text-3xl" : "text-xl"} group-hover:opacity-70 transition-opacity`}>{article.title}</h3>
            </div>
          ))}
        </div>
      </div>
    </div>
    <Footer />
  </div>
);

export default JournalPage;
