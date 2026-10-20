import { useParams, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PhotoGallery from "@/components/PhotoGallery";
import { villas } from "@/data/villas";

const VillaDetail = () => {
  const { id } = useParams();
  const villa = villas.find((v) => v.id === id);

  if (!villa) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="pt-32 text-center section-padding">
          <h1 className="text-editorial-lg mb-4">Villa not found</h1>
          <Link to="/explore" className="text-sm font-semibold underline underline-offset-4">Back to Explore</Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <PhotoGallery photos={villa.gallery ?? [villa.image]} name={villa.name} note={villa.photoNote} />

      {/* Content */}
      <div className="max-w-5xl mx-auto section-padding">
        {/* Header */}
        <div className="mb-16">
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="text-label bg-secondary px-3 py-1.5 rounded-md">{villa.archetype}</span>
            {villa.secondaryArchetype && <span className="text-label bg-secondary px-3 py-1.5 rounded-md">{villa.secondaryArchetype}</span>}
          </div>
          <h1 className="text-editorial-xl mb-4">{villa.name}</h1>
          <p className="text-label text-muted-foreground">{villa.location}, {villa.country}</p>
        </div>

        {/* Poetic Opening */}
        <div className="mb-16 border-l-2 border-olive pl-8">
          <p className="text-editorial-sm italic text-muted-foreground">{villa.shortDescription}</p>
        </div>

        {/* Architecture Story */}
        <div className="mb-16">
          <p className="text-label mb-4">The Architecture</p>
          <p className="text-body-refined text-muted-foreground max-w-2xl leading-[1.8]">{villa.longStory}</p>
          <div className="flex flex-wrap gap-2 mt-6">
            {villa.materials.map((m) => (
              <span key={m} className="text-sm border border-border px-3.5 py-1.5 rounded-full text-muted-foreground">{m}</span>
            ))}
          </div>
        </div>

        {/* Feels Like */}
        <div className="mb-16 bg-secondary p-8 md:p-12 rounded-xl">
          <p className="text-label mb-4">What This Villa Feels Like</p>
          <p className="text-editorial-sm italic">{villa.feelsLike}</p>
        </div>

        {/* Best For */}
        <div className="mb-16">
          <p className="text-label mb-4">Best For</p>
          <p className="text-body-refined">{villa.bestFor}</p>
        </div>

        {/* Why Guests Choose It */}
        <div className="mb-16">
          <p className="text-label mb-6">Why Guests Choose It</p>
          <div className="flex flex-col gap-4">
            {villa.whyGuestsChooseIt.map((reason, i) => (
              <div key={i} className="flex gap-4 items-start">
                <span className="text-muted-foreground/40 text-label mt-0.5">{String(i + 1).padStart(2, "0")}</span>
                <p className="text-body-refined">{reason}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Experiences */}
        <div className="mb-16">
          <p className="text-label mb-4">Experiences Available</p>
          <div className="flex flex-wrap gap-2">
            {villa.experienceTags.map((tag) => (
              <span key={tag} className="text-sm border border-border px-4 py-2 rounded-full">{tag}</span>
            ))}
          </div>
        </div>

        {/* Practical Details */}
        <div className="mb-16 border-t border-border pt-12">
          <p className="text-label mb-8">Practical Details</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Guests</p>
              <p className="font-serif text-lg">Up to {villa.guests}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Bedrooms</p>
              <p className="font-serif text-lg">{villa.bedrooms}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">From</p>
              <p className="font-serif text-lg">
                {villa.priceFrom ? `€${villa.priceFrom.toLocaleString()}/week` : "Price on request"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Location</p>
              <p className="font-serif text-lg">{villa.location}</p>
            </div>
          </div>
          <div className="mt-8">
            <p className="text-xs text-muted-foreground mb-2">Amenities</p>
            <div className="flex flex-wrap gap-2">
              {villa.amenities.map((a) => (
                <span key={a} className="text-sm bg-secondary px-3.5 py-1.5 rounded-full">{a}</span>
              ))}
            </div>
          </div>
        </div>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link to="/contact" className="bg-primary text-primary-foreground px-7 py-3.5 rounded-xl text-sm font-semibold text-center hover:opacity-90 transition-opacity">
            Check Availability
          </Link>
          <Link to="/contact" className="border border-border px-7 py-3.5 rounded-xl text-sm font-semibold text-center hover:bg-secondary transition-colors">
            Speak with a Curator
          </Link>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default VillaDetail;
