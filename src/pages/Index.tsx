import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeroSection from "@/components/home/HeroSection";
import TasteSection from "@/components/home/TasteSection";
import HowItWorks from "@/components/home/HowItWorks";
import FeaturedVillas from "@/components/home/FeaturedVillas";
import FeelingsSection from "@/components/home/FeelingsSection";
import CurationSection from "@/components/home/CurationSection";
import ConciergeSection from "@/components/home/ConciergeSection";
import EditorialSection from "@/components/home/EditorialSection";

const Index = () => (
  <div className="min-h-screen bg-canvas text-ink">
    <Navbar />
    <HeroSection />
    <FeaturedVillas />
    <TasteSection />
    <FeelingsSection />
    <HowItWorks />
    <ConciergeSection />
    <CurationSection />
    <EditorialSection />
    <Footer />
  </div>
);

export default Index;
