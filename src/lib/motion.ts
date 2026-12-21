// Read at interaction time so changes to the OS setting apply immediately.
export function prefersReducedMotion() {
  return document.documentElement.dataset.motion === "off" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
export const motion = {
  openProduct: 140,
  navigation: 280,
  carousel: { slide: 600, fade: 500, easing: "cubic-bezier(.22,.8,.2,1)" },
} as const;
