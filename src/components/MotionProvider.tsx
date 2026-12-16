"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/**
 * Site-wide Motion defaults. `reducedMotion="user"`: when the OS asks for reduced motion,
 * transform/layout animations are skipped (opacity and colour still fade), in every component and demo.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
