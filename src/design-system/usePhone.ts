import { useSyncExternalStore } from "react";

const query = "(max-width: 639px)";

const subscribe = (onChange: () => void) => {
  const mq = window.matchMedia(query);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

/** True below Tailwind's `sm`: the width that gets the phone layout (search pill, tabs, feed). */
export const usePhone = () => useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
