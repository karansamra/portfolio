"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Site-wide animation policy: every Framer Motion animation automatically respects the
 * visitor's `prefers-reduced-motion` setting (transform/layout animations are disabled,
 * opacity fades are kept).
 */
export default function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
