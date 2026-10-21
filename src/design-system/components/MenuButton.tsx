import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "../cn";

export interface MenuButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  open?: boolean;
}

/** Hamburger that turns into a close icon. Colour follows the parent's text colour. */
export const MenuButton = forwardRef<HTMLButtonElement, MenuButtonProps>(({ open = false, className, ...props }, ref) => (
  <button
    ref={ref}
    type="button"
    aria-label={open ? "Close menu" : "Open menu"}
    aria-expanded={open}
    className={cn("relative -mr-2 grid size-10 text-base place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-current", className)}
    {...props}
  >
    <span className="relative block h-[0.875em] w-[1em]">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={cn(
            "absolute left-0 h-[1.5px] w-full bg-current transition-all duration-base ease-ds-out",
            open ? "top-1/2 -translate-y-1/2" : i === 0 ? "top-0" : i === 1 ? "top-1/2 -translate-y-1/2" : "bottom-0",
            open && (i === 0 ? "rotate-45" : i === 1 ? "opacity-0" : "-rotate-45")
          )}
        />
      ))}
    </span>
  </button>
));
MenuButton.displayName = "MenuButton";
