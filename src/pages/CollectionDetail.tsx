import { Link, useParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { collections, villas } from "@/data/villas";

const CollectionDetail = () => {
  const { id } = useParams();
  const collection = collections.find((c) => c.id === id);

  if (!collection) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="pt-32 text-center section-padding">
          <h1 className="text-editorial-lg mb-4">Collection not found</h1>
          <Link to="/collections" className="text-label border-b border-foreground pb-1">Back to Collections</Link>
        </div>
        <Footer />
      </div>
    );
  }

  const collectionVillas = villas.filter((v) => collection.villaIds.includes(v.id));

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-20 md:pt-24 section-padding">
        <div className="max-w-7xl mx-auto">
          <Link to="/collections" className="text-label hover:text-foreground transition-colors">← All Collections</Link>
          <h1 className="text-editorial-lg mt-6 mb-6 max-w-2xl">{collection.name}</h1>
          <p className="text-body-refined text-muted-foreground max-w-xl mb-4">{collection.description}</p>
          <p className="text-label mb-16">
            {collectionVillas.length} villa{collectionVillas.length !== 1 ? "s" : ""}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {collectionVillas.map((villa) => (
              <Link key={villa.id} to={`/villa/${villa.id}`} className="group hover-lift">
                <div className="image-reveal aspect-[4/3] mb-5">
                  <img src={villa.image} alt={villa.name} className="w-full h-full object-cover" loading="lazy" width={1200} height={700} />
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-label">{villa.archetype}</span>
                  <span className="text-xs text-muted-foreground">· {villa.location}, {villa.country}</span>
                </div>
                <h3 className="font-serif text-xl mb-2 group-hover:opacity-70 transition-opacity">{villa.name}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{villa.shortDescription}</p>
                <p className="text-xs italic text-olive">{villa.matchTag}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default CollectionDetail;
