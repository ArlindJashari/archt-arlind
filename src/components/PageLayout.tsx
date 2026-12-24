import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import { cn, type FeedTab } from "@/design-system";

/** Chrome for every inner page: fixed navbar, offset main, footer. Pages are stacks of Sections inside. */
const PageLayout = ({ children, tabs, headerLeft, headerRow, chipsRow, desktopChipsRow, searchBar }: { children: ReactNode; tabs?: FeedTab[]; headerLeft?: ReactNode; headerRow?: ReactNode; chipsRow?: ReactNode; desktopChipsRow?: ReactNode; searchBar?: ReactNode }) => {
  // On phones and tablets a page's tabs (48px) or its chips (a 56px header and a 56px row) sit in the header, so main starts lower. A villa
  // opens under the bar alone, with no bottom bar (its booking bar takes that edge).
  const { pathname } = useLocation();
  const bare = pathname.startsWith("/villa/");
  return (
    <div className={cn(// The booking bar is fixed over the foot of a villa page: room for it goes under the footer.
      "flex min-h-screen flex-col bg-canvas text-ink [html[data-booking-bar]_&]:pb-20", desktopChipsRow ? "lg:[--ds-nav-h:133px]" : searchBar ? "lg:[--ds-nav-h:76px]" : "lg:[--ds-nav-h:68px]", !bare && "max-lg:pb-[calc(4rem+env(safe-area-inset-bottom))]", !bare && tabs && "max-lg:[--ds-nav-h:100px]", chipsRow && "max-lg:[--ds-nav-h:116px]")}>
      <Navbar tabs={tabs} headerLeft={headerLeft} headerRow={headerRow} chipsRow={chipsRow} desktopChipsRow={desktopChipsRow} searchBar={searchBar} />
      <main className="relative z-10 flex-1 bg-canvas pt-[var(--ds-nav-h)]">
        {children}
      </main>
      <Footer />
      {!bare && <BottomNav />}
    </div>
  );
};

export default PageLayout;
