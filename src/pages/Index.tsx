import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import HeroSection from "@/components/home/HeroSection";
import ReturningMatches from "@/components/home/ReturningMatches";
import TasteSection from "@/components/home/TasteSection";
import AboutSection from "@/components/home/AboutSection";
import ReadySection from "@/components/home/ReadySection";
import FaqSection from "@/components/home/FaqSection";

const Index = () => (
  <div className="min-h-screen bg-canvas text-ink max-lg:pb-[calc(4rem+env(safe-area-inset-bottom))]">
    <Navbar />
    <div className="relative z-10 bg-canvas">
      <HeroSection />
      <ReturningMatches />
      <AboutSection />
      <TasteSection />
      <ReadySection />
      <FaqSection />
    </div>
    <Footer />
    <BottomNav />
  </div>
);

export default Index;
