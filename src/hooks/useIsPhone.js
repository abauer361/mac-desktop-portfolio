import { useSyncExternalStore } from "react";

// Small screens (the old mobile breakpoint) plus any touch-first device, so
// tablets and phones held sideways count too. A computer with a mouse or
// trackpad always gets the desktop unless its window is 768px or narrower.
// Keep this in step with the media query in src/phone-wallpaper.css.
const query = "(max-width: 768px), (hover: none) and (pointer: coarse)";

const subscribe = (onChange) => {
  const media = window.matchMedia(query);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

export const useIsPhone = () =>
  useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
