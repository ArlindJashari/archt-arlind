import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { cn, type FeedTab } from "@/design-system";

/** Chrome for every inner page: fixed navbar, offset main, footer. Pages are stacks of Sections inside. */
const PageLayout = ({ children, tabs, searchAction }: { children: ReactNode; tabs?: FeedTab[]; searchAction?: ReactNode }) => {
  // On phones the search pill (52px) and a page's tabs (48px) sit in the header too, so main starts lower. A villa
  // opens under the bar alone.
  const { pathname } = useLocation();
  const bare = pathname.startsWith("/villa/");
  return (
    <div className={cn("flex min-h-screen flex-col bg-canvas text-ink", !bare && (tabs ? "max-sm:[--ds-nav-h:156px]" : "max-sm:[--ds-nav-h:108px]"))}>
      <Navbar tabs={tabs} searchAction={searchAction} />
      <main className="relative z-10 flex-1 bg-canvas pt-[var(--ds-nav-h)]">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default PageLayout;
