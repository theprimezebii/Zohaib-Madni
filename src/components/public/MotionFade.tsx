"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface MotionFadeProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function MotionFade({ children, delay = 0, className = "" }: MotionFadeProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}