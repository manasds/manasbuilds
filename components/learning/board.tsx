"use client";

import { motion, useMotionValue } from "motion/react";
import { useRef, type ReactNode } from "react";
import styles from "./board.module.css";

export default function Board({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  function center() {
    x.set(0);
    y.set(0);
  }

  return (
    <section ref={canvas} aria-label="Learning canvas" className={styles.canvas}>
      <h1 className="sr-only">Learning</h1>
      <motion.div
        id="folder"
        drag
        dragConstraints={canvas}
        dragElastic={0}
        dragMomentum={false}
        style={{ x, y }}
        onDoubleClick={center}
        onKeyDown={(event) => {
          if (event.key === "Escape") center();
        }}
        tabIndex={0}
        role="group"
        aria-label="Folder demo. Drag to move, double-click or press Escape to center."
        className="cursor-grab touch-none rounded-md select-none active:cursor-grabbing [&_img]:pointer-events-none"
      >
        {children}
      </motion.div>
    </section>
  );
}
