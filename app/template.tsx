import type { ReactNode } from "react";

/**
 * Page transition. `template.tsx` re-mounts on every navigation, which restarts this CSS
 * animation — so we get a route-change fade/slide with zero JavaScript, and the server-rendered
 * HTML is fully visible even before hydration (the keyframes live in globals.css and are
 * disabled under `prefers-reduced-motion`).
 */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-transition">{children}</div>;
}
