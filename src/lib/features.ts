/**
 * Parts of the site that can be switched off while they are not offered.
 *
 * The concierge service is paused: its page (/concierge) is hidden from the menus and footer, the address sends
 * people home, and every "Ask our concierge" becomes "Contact us" (the Contact page). Set to true to bring it all
 * back as it was.
 */
export const conciergeOpen = false;

/**
 * The floating chat button and its panel (the AI concierge) on every page. Off for now; set to true to show it again.
 */
export const chatWidget = false;

/** Where "ask a person" leads while the concierge is paused, and what it is called. */
export const askLink = conciergeOpen ? { to: "/concierge", label: "Ask our concierge" } : { to: "/contact", label: "Contact us" };
