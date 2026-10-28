import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeroSection from "@/components/home/HeroSection";
import TasteSection from "@/components/home/TasteSection";
import AboutSection from "@/components/home/AboutSection";
import ReadySection from "@/components/home/ReadySection";
import FaqSection from "@/components/home/FaqSection";
import { TornEdge } from "@/design-system";

const Index = () => (
  <div className="min-h-screen bg-canvas text-ink">
    <Navbar />
    {/* Above the footer, so the torn edge at its bottom overlaps the meadow. */}
    <div className="relative z-10 bg-canvas">
      <HeroSection />
      <AboutSection />
      <TasteSection />
      <ReadySection />
      <FaqSection />
      <TornEdge className="absolute inset-x-0 top-full" />
    </div>
    <Footer />
  </div>
);

export default Index;
