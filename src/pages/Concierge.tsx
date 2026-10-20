import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import conciergeImage from "@/assets/concierge.jpg";

const services = [
  { title: "Private Chef", description: "From intimate dinners to multi-course celebrations, crafted by local culinary artisans." },
  { title: "Airport Transfer", description: "Seamless arrivals and departures with private chauffeur service." },
  { title: "Wellness & Spa", description: "In-villa treatments, spa access, and holistic wellness programs." },
  { title: "Yoga & Mindfulness", description: "Private sessions in settings designed for inner peace." },
  { title: "Local Cultural Access", description: "Private tours, artisan visits, and behind-the-scenes cultural experiences." },
  { title: "Celebration Planning", description: "Birthdays, anniversaries, proposals — designed with precision and soul." },
  { title: "Family Services", description: "Childcare, family activities, and flexible scheduling for all ages." },
  { title: "Boat & Excursions", description: "Private sailing, island hopping, and curated day trips." },
];

const ConciergePage = () => (
  <div className="min-h-screen">
    <Navbar />
    <div className="pt-20 md:pt-24">
      <div className="relative h-[50vh] min-h-[400px]">
        <img src={conciergeImage} alt="Concierge service" className="w-full h-full object-cover" width={1920} height={800} />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 section-padding pb-12">
          <div className="max-w-7xl mx-auto">
            <p className="text-label mb-4">Concierge</p>
            <h1 className="text-editorial-lg max-w-xl">From the perfect villa to the perfect stay</h1>
          </div>
        </div>
      </div>

      <div className="section-padding">
        <div className="max-w-7xl mx-auto">
          <p className="text-body-refined text-muted-foreground max-w-xl mb-16">
            Every archtaste stay comes with a dedicated concierge who knows the villa, the region, and the art of tailoring. We don't just arrange — we design your experience.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((service) => (
              <div key={service.title} className="border-t border-border pt-6">
                <h3 className="font-serif text-lg mb-2">{service.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{service.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-20 text-center">
            <Link to="/contact" className="bg-primary text-primary-foreground px-7 py-3.5 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">
              Plan My Stay
            </Link>
          </div>
        </div>
      </div>
    </div>
    <Footer />
  </div>
);

export default ConciergePage;
