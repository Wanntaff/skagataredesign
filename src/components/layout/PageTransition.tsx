"use client";

import React, { useRef, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const hasMountedRef = useRef(false);

  useEffect(() => {
    hasMountedRef.current = true;
  }, []);

  // Avoid hiding SSR LCP content behind initial opacity:0 on first page paint
  const initialState =
    !hasMountedRef.current || prefersReducedMotion
      ? false
      : { opacity: 0, y: 8 };

  return (
    <motion.div
      key={pathname}
      initial={initialState}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.28,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="w-full max-w-full overflow-x-clip flex-1 flex flex-col"
    >
      {children}
    </motion.div>
  );
}
