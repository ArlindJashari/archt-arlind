import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { collections, villas } from "@/data/villas";

const CollectionsPage = () => (
  <div className="min-h-screen">
    <Navbar />
    <div className="pt-20 md:pt-24 section-padding">
      <div className="max-w-7xl mx-auto">
        <p className="text-label mb-4">Collections</p>
        <h1 className="text-editorial-lg mb-6 max-w-2xl">Curated portfolios of architectural excellence</h1>
        <p className="text-body-refined text-muted-foreground max-w-xl mb-16">
          Each collection tells a story — a shared sensibility, a common thread of design, atmosphere, or way of living.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {collections.map((collection) => {
            const collectionVillas = villas.filter((v) => collection.villaIds.includes(v.id));
            const coverImage = collectionVillas[0]?.image;

            return (
              <div key={collection.id} className="group hover-lift">
                <Link to={`/collections/${collection.id}`} className="block">
                  <div className="image-reveal aspect-[16/9] mb-5">
                    {coverImage && (
                      <img src={coverImage} alt={collection.name} className="w-full h-full object-cover" loading="lazy" width={1200} height={700} />
                    )}
                  </div>
                  <h3 className="font-serif text-2xl mb-2 group-hover:opacity-70 transition-opacity">{collection.name}</h3>
                  <p className="text-body-refined text-muted-foreground mb-3">{collection.description}</p>
                  <p className="text-label text-muted-foreground group-hover:text-foreground transition-colors">
                    View all {collectionVillas.length} villa{collectionVillas.length !== 1 ? "s" : ""} →
                  </p>
                </Link>

                <div className="mt-4 flex gap-3 overflow-x-auto">
                  {collectionVillas.map((v) => (
                    <Link key={v.id} to={`/villa/${v.id}`} className="flex-shrink-0 w-24">
                      <img src={v.image} alt={v.name} className="w-24 h-16 object-cover" loading="lazy" width={96} height={64} />
                      <p className="text-xs mt-1 truncate">{v.name}</p>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
    <Footer />
  </div>
);

export default CollectionsPage;
