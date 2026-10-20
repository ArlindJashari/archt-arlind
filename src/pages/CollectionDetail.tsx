import { Link, useParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import VillaCard from "@/components/VillaCard";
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
          <Link to="/collections" className="text-sm font-semibold underline underline-offset-4">Back to Collections</Link>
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
                <VillaCard key={villa.id} villa={villa} showDescription />
              ))}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default CollectionDetail;
