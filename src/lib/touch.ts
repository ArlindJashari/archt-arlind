/**
 * Phones and tablets: a touch screen, where focusing a text field brings up the on-screen keyboard (over the
 * page on iOS and recent Android, so whatever sits at the bottom of the screen goes behind it).
 */
export const touchScreen = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

/** Put the keyboard away (by leaving the text field), so what it covered can be seen and tapped. */
export const closeKeyboard = () => {
  const el = document.activeElement;
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) el.blur();
};
