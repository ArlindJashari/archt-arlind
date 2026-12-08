import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeroSection from "@/components/home/HeroSection";
import TasteSection from "@/components/home/TasteSection";
import AboutSection from "@/components/home/AboutSection";
import ReadySection from "@/components/home/ReadySection";
import FaqSection from "@/components/home/FaqSection";

const Index = () => (
  <div className="min-h-screen bg-canvas text-ink">
    <Navbar />
    <div className="relative z-10 bg-canvas">
      <HeroSection />
      <AboutSection />
      <TasteSection />
      <ReadySection />
      <FaqSection />
    </div>
    <Footer />
  </div>
);

export default Index;
