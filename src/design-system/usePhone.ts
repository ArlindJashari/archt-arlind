import { useSyncExternalStore } from "react";

const query = "(max-width: 639px)";

const subscribe = (onChange: () => void) => {
  const mq = window.matchMedia(query);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

/** True below Tailwind's `sm`: the width that gets the phone layout (search pill, tabs, feed). */
const compactQuery = "(max-width: 1023px)";

const subscribeCompact = (onChange: () => void) => {
  const mq = window.matchMedia(compactQuery);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

/** True below Tailwind's `lg`: phones and tablets, which share the compact chrome (bottom bar, one-row header). */
export const useCompact = () => useSyncExternalStore(subscribeCompact, () => window.matchMedia(compactQuery).matches, () => false);

export const usePhone = () => useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
