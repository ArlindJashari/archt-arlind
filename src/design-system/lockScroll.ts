let locks = 0;
let before = "";

/**
 * Holds the page still under an overlay; call what it returns to let go. Locks are counted, so overlays that open
 * over one another, or close in any order (a menu, a sheet, a change of page), never leave the page stuck.
 */
export const lockScroll = () => {
  const root = document.documentElement;
  if (locks++ === 0) {
    before = root.style.overflow;
    root.style.overflow = "hidden";
  }
  let held = true;
  return () => {
    if (!held) return;
    held = false;
    if (--locks === 0) root.style.overflow = before;
  };
};
