import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { TornEdge } from "@/design-system";

/** Chrome for every inner page: fixed navbar, offset main, footer. Pages are stacks of Sections inside. */
const PageLayout = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-screen flex-col bg-canvas text-ink">
    <Navbar />
    <main className="relative z-10 flex-1 bg-canvas pt-[var(--ds-nav-h)]">
      {children}
      <TornEdge className="absolute inset-x-0 top-full" />
    </main>
    <Footer />
  </div>
);

export default PageLayout;
