/**
 * Maps the direction a link declares (`transitionTypes` on <Link>) to the CSS
 * class of the animation to run (see the view-transition rules in
 * app/globals.css). Navigations that declare nothing, such as a search, a
 * refresh after an action or a Suspense boundary revealing, do not slide.
 */
export const DIRECTIONAL = {
  "nav-forward": "nav-forward",
  "nav-back": "nav-back",
  default: "none",
} as const;
