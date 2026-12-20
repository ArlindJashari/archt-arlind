import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { conciergeOpen } from "@/lib/features";
import Index from "./pages/Index";
import Quiz from "./pages/Quiz";
import Result from "./pages/Result";
import Matches from "./pages/Matches";
import Profiles from "./pages/Profiles";
import PublicProfile from "./pages/PublicProfile";
import VillaDetail from "./pages/VillaDetail";
import Collections from "./pages/Collections";
import Concierge from "./pages/Concierge";
import Journal from "./pages/Journal";
import Philosophy from "./pages/Philosophy";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import Membership from "./pages/Membership";
import AIConcierge from "./components/AIConcierge";
import DesignSystem from "./pages/DesignSystem";
import { captureAttribution } from "./lib/analytics";
import { ScrollMotion } from "@/design-system";

const queryClient = new QueryClient();

// The villa finder used to live at /explore: old links (and their filters) land on /collections.
const ExploreRedirect = () => <Navigate to={{ pathname: "/collections", search: useLocation().search }} replace />;

// There is no page before the quiz: /quiz opens the first question (keeping any ?utm_source).
const QuizRedirect = () => <Navigate to={{ pathname: "/quiz/play", search: useLocation().search }} replace />;

const App = () => {
  // First-touch attribution (utm_source, ref) is captured on whichever page a visitor lands.
  useEffect(() => captureAttribution(), []);
  return (
  <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} storageKey="archtaste-theme">
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner />
      <BrowserRouter>
        <ScrollMotion />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/quiz" element={<QuizRedirect />} />
          <Route path="/quiz/play" element={<Quiz />} />
          <Route path="/result" element={<Result />} />
          <Route path="/matches" element={<Matches />} />
          <Route path="/profiles" element={<Profiles />} />
          <Route path="/p/:id" element={<PublicProfile />} />
          <Route path="/villa/:id" element={<VillaDetail />} />
          <Route path="/collections" element={<Collections />} />
          <Route path="/explore" element={<ExploreRedirect />} />
          <Route path="/collections/:id" element={<Navigate to="/collections" replace />} />
          {/* Paused for now (lib/features): the address sends people home. */}
          <Route path="/concierge" element={conciergeOpen ? <Concierge /> : <Navigate to="/" replace />} />
          <Route path="/journal" element={<Journal />} />
          <Route path="/philosophy" element={<Philosophy />} />
          <Route path="/about" element={<Navigate to="/philosophy" replace />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/membership" element={<Membership />} />
          <Route path="/sign-in" element={<Membership />} />
          <Route path="/design-system" element={<DesignSystem />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        {conciergeOpen && <AIConcierge />}
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
  </ThemeProvider>
  );
};

export default App;
