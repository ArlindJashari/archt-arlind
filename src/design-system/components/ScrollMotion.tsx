import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/**
 * Site-wide motion, mounted once inside the router:
 * - eased ("lazy") wheel scrolling via Lenis;
 * - scroll reveal: the blocks of every Section (and the footer) rise in as they enter the viewport,
 *   and the items of grids, masonry and chip rows stagger in.
 *
 * Pages need no markup. Content already on screen when a page loads is left alone (so the hero never moves).
 * Opt a subtree out with `data-reveal="off"`. Everything is skipped under prefers-reduced-motion.
 */

const STAGGER_MS = 70;
const MAX_STAGGER = 4;
// A block whose class matches is a group: its children reveal one by one instead of all at once.
const GROUP = /(^|\s)(grid|columns-\d|flex-wrap)(\s|$)/;
// Wheel and touch inside these keep native scrolling (menus, dialogs, chat panels): dialogs, and any box that can
// itself scroll the way the gesture goes. A box that merely could scroll (a sideways row of photos under a vertical
// wheel, a list shorter than its frame) must not: handing such a wheel to the browser and then back to the eased
// scroll made the page catch for a moment (scrolling down from the home hero, over its row of vibes).
let lastWheel = { x: 0, y: 0 };
const canScroll = (el: HTMLElement, axis: "x" | "y") => {
  const room = axis === "y" ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth;
  if (room <= 1) return false;
  const overflow = getComputedStyle(el)[axis === "y" ? "overflowY" : "overflowX"];
  return overflow === "auto" || overflow === "scroll";
};
const keepsNativeScroll = (el: HTMLElement) =>
  el.matches("[role=dialog]") || canScroll(el, Math.abs(lastWheel.x) > Math.abs(lastWheel.y) ? "x" : "y");

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Descend through single-child wrappers (Container, boards) to the element holding the actual blocks. */
const contentRoot = (el: Element) => {
  let node = el;
  while (node.children.length === 1) node = node.children[0];
  return node;
};

/**
 * The blocks to reveal inside a section. A group's items stagger. A block that starts on screen but runs
 * far below the fold (a sidebar + results layout, say) is opened up so its lower parts still animate.
 */
const targetsOf = (root: Element, depth = 0) => {
  const out: { el: HTMLElement; index: number }[] = [];
  for (const child of Array.from(contentRoot(root).children)) {
    if (!(child instanceof HTMLElement)) continue;
    const cls = child.getAttribute("class") ?? "";
    const rect = child.getBoundingClientRect();
    if (GROUP.test(cls) && child.children.length > 1) {
      Array.from(child.children).forEach((c, i) => c instanceof HTMLElement && out.push({ el: c, index: i }));
    } else if (rect.top < window.innerHeight && rect.bottom > window.innerHeight * 1.5 && depth < 3) {
      out.push(...targetsOf(child, depth + 1));
    } else {
      out.push({ el: child, index: 0 });
    }
  }
  return out;
};

export const ScrollMotion = () => {
  const { pathname } = useLocation();
  const lenis = useRef<Lenis | null>(null);

  // Smooth scrolling.
  useEffect(() => {
    if (reducedMotion()) return;
    // Lenis reads the wheel on the window; this sees it first, so `keepsNativeScroll` knows which way it goes.
    const onWheel = (e: WheelEvent) => (lastWheel = { x: e.deltaX, y: e.deltaY });
    window.addEventListener("wheel", onWheel, { capture: true, passive: true });
    // `prevent` is asked of every element under the pointer (Lenis walks the event path itself).
    const instance = new Lenis({ lerp: 0.09, autoRaf: true, prevent: keepsNativeScroll });
    lenis.current = instance;
    return () => {
      window.removeEventListener("wheel", onWheel, { capture: true });
      instance.destroy();
      lenis.current = null;
    };
  }, []);

  // Parallax, measured against the element's parent so its own movement never feeds back:
  // - `data-parallax` (optionally `="0.12"`, the share of its frame it travels): an image drifts against the
  //   scroll inside its clipped frame, scaled up so the drift never shows an edge;
  // - `data-parallax-shift="40"` (px): a layer moves that far faster than the scroll (negative: slower);
  // - `data-parallax-x="12"` (px) and `data-parallax-rotate="8"` (deg): sideways drift and turn, same timing.
  // All of them are at rest when the parent is centred in the viewport.
  useEffect(() => {
    if (reducedMotion()) return;
    let frame = 0;
    const selector = "[data-parallax], [data-parallax-shift], [data-parallax-x], [data-parallax-rotate]";
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
        const box = (el.parentElement ?? el).getBoundingClientRect();
        if (box.bottom < 0 || box.top > vh) return;
        // -1 when the parent enters at the bottom, 1 when it leaves at the top.
        const progress = Math.max(-1, Math.min(1, (vh / 2 - (box.top + box.height / 2)) / (vh / 2 + box.height / 2)));
        const { parallax, parallaxShift, parallaxX, parallaxRotate } = el.dataset;
        if (parallax !== undefined) {
          const speed = parseFloat(parallax) || 0.08;
          el.style.translate = `0 ${(progress * speed * box.height).toFixed(1)}px`;
          el.style.scale = String(1 + speed * 2);
          return;
        }
        const x = -progress * (parseFloat(parallaxX ?? "") || 0);
        const y = -progress * (parseFloat(parallaxShift ?? "") || 0);
        el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
        if (parallaxRotate) el.style.rotate = `${(-progress * parseFloat(parallaxRotate)).toFixed(2)}deg`;
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    onScroll();
    // Captured, so scrolling inside a panel (the hero's search results) moves its layers too.
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  // New page: start at the top, then arm the reveals for whatever the page renders.
  useEffect(() => {
    if (lenis.current) lenis.current.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
    if (reducedMotion()) return;

    const reveal = (el: HTMLElement) => {
      io.unobserve(el);
      el.classList.add("ds-revealed");
      // Hand transitions back to the element (hover states etc.) once it has arrived.
      const delay = parseFloat(el.style.transitionDelay) || 0;
      window.setTimeout(() => {
        el.classList.remove("ds-reveal", "ds-revealed");
        el.style.transitionDelay = "";
      }, 900 + delay);
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // Reveal on entry, and also anything a fast scroll carried straight past (it never "intersected").
          if (!entry.isIntersecting && entry.boundingClientRect.top > 0) continue;
          reveal(entry.target as HTMLElement);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    // A long jump (an anchor, a flick, scrollIntoView) can leave blocks above or inside the viewport that
    // never crossed the observer's edge; after each scroll, reveal whatever is no longer below the fold.
    let catchUp = 0;
    const onScroll = () => {
      cancelAnimationFrame(catchUp);
      catchUp = requestAnimationFrame(() =>
        document.querySelectorAll<HTMLElement>(".ds-reveal:not(.ds-revealed)").forEach((el) => {
          if (el.getBoundingClientRect().top < window.innerHeight * 0.92) reveal(el);
        })
      );
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const scan = () => {
      const roots = document.querySelectorAll<HTMLElement>("section:not([data-reveal-armed]), footer:not([data-reveal-armed]) > :last-child");
      roots.forEach((root) => {
        if (root.closest("[data-reveal='off'], [role=dialog]") || root.parentElement?.closest("section")) return;
        // A section flush with the top of the page is a hero: it has its own choreography.
        if (root.tagName === "SECTION" && root.getBoundingClientRect().top + window.scrollY < 1) return;
        (root.tagName === "SECTION" ? root : root.parentElement!).setAttribute("data-reveal-armed", "");
        for (const { el, index } of targetsOf(root)) {
          // Already visible, or animating on its own: leave it be.
          if (el.getBoundingClientRect().top < window.innerHeight || /(^|\s)animate-/.test(el.getAttribute("class") ?? "")) continue;
          el.classList.add("ds-reveal");
          // Stagger within a row-sized run, so items far down a long grid are not held back.
          if (index % MAX_STAGGER) el.style.transitionDelay = `${(index % MAX_STAGGER) * STAGGER_MS}ms`;
          io.observe(el);
        }
      });
    };

    // Pages render after this effect and some content arrives later, so scan on the next frame and on DOM changes.
    const frame = requestAnimationFrame(scan);
    let pending = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(scan);
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(pending);
      cancelAnimationFrame(catchUp);
      window.removeEventListener("scroll", onScroll);
      mo.disconnect();
      io.disconnect();
      document.querySelectorAll("[data-reveal-armed]").forEach((el) => el.removeAttribute("data-reveal-armed"));
      document.querySelectorAll<HTMLElement>(".ds-reveal").forEach((el) => {
        el.classList.remove("ds-reveal", "ds-revealed");
        el.style.transitionDelay = "";
      });
    };
  }, [pathname]);

  return null;
};
