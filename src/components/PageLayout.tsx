import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

/** Chrome for every inner page: fixed navbar, offset main, footer. Pages are stacks of Sections inside. */
const PageLayout = ({ children }: { children: ReactNode }) => (
  <div className="flex min-h-screen flex-col bg-canvas text-ink">
    <Navbar />
    <main className="flex-1 pt-16 md:pt-20">{children}</main>
    <Footer />
  </div>
);

export default PageLayout;
