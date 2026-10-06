import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const criteria = [
  { title: "Architectural Integrity", description: "Every villa must demonstrate exceptional design quality — a clear architectural vision executed with precision and care." },
  { title: "Design Language", description: "We seek homes with a distinct aesthetic identity, not generic luxury. Each villa should have a point of view." },
  { title: "Emotional Atmosphere", description: "A great villa creates feeling — calm, drama, warmth, or wonder. We select for emotional resonance, not just amenity lists." },
  { title: "Spatial Experience", description: "How light moves through rooms, how thresholds shape transitions, how indoor meets outdoor — these spatial qualities define a stay." },
  { title: "Hospitality Quality", description: "Design alone isn't enough. Every villa must deliver exceptional service, comfort, and local knowledge." },
];

const AboutPage = () => (
  <div className="min-h-screen">
    <Navbar />
    <div className="pt-20 md:pt-24 section-padding">
      <div className="max-w-5xl mx-auto">
        <p className="text-label mb-4">About</p>
        <h1 className="text-editorial-lg mb-8">Our Curation Method</h1>

        <div className="max-w-2xl mb-20">
          <p className="text-body-refined text-muted-foreground leading-[1.8] mb-6">
            archtaste is not a marketplace. We are a curated portfolio of architectural distinction — 40 villas, each one personally visited, photographed, and selected against five rigorous criteria.
          </p>
          <p className="text-body-refined text-muted-foreground leading-[1.8] mb-6">
            We believe that where you stay shapes how you feel. A villa is not a commodity — it is a spatial experience, an atmosphere, a design proposition. Our role is to connect discerning travellers with the homes that reflect their aesthetic identity.
          </p>
          <p className="text-body-refined text-muted-foreground leading-[1.8]">
            Every villa in our collection tells a story through its architecture, materials, and relationship to landscape. We look for homes that move people — not just shelter them.
          </p>
        </div>

        <p className="text-label mb-8">The Five Criteria</p>
        <div className="flex flex-col gap-12">
          {criteria.map((item, i) => (
            <div key={item.title} className="grid grid-cols-1 md:grid-cols-12 gap-6 border-t border-border pt-8">
              <span className="md:col-span-1 text-label text-muted-foreground/40">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="md:col-span-3 font-serif text-xl">{item.title}</h3>
              <p className="md:col-span-8 text-body-refined text-muted-foreground">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
    <Footer />
  </div>
);

export default AboutPage;
