import { Link } from "react-router-dom";
import conciergeImage from "@/assets/concierge.jpg";

const ConciergeSection = () => (
  <section className="relative">
    <div className="grid grid-cols-1 lg:grid-cols-2">
      <div className="aspect-square lg:aspect-auto">
        <img src={conciergeImage} alt="Luxury concierge service" className="w-full h-full object-cover" loading="lazy" width={1200} height={800} />
      </div>
      <div className="section-padding flex flex-col justify-center bg-primary text-primary-foreground dark:bg-card dark:text-foreground">
        <p className="text-label opacity-50 mb-4">Concierge</p>
        <h2 className="text-editorial-lg mb-6">From the perfect villa to the perfect stay</h2>
        <p className="text-body-refined opacity-70 max-w-md mb-4">
          Our concierge team crafts every detail of your experience — tailored dining, wellness retreats, local discoveries, celebrations, and seamless logistics.
        </p>
        <p className="text-body-refined opacity-70 max-w-md mb-10">
          Because the architecture of your stay extends far beyond the walls.
        </p>
        <Link to="/contact" className="bg-primary-foreground text-primary dark:bg-primary dark:text-primary-foreground px-7 py-3.5 rounded-xl text-sm font-semibold self-start hover:opacity-90 transition-opacity">
          Plan My Stay
        </Link>
      </div>
    </div>
  </section>
);

export default ConciergeSection;
