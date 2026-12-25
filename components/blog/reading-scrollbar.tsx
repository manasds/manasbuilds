"use client";

import { useEffect, useRef } from "react";
import styles from "./reading-scrollbar.module.css";

export function ReadingScrollbar() {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const slider = ref.current!;
    const root = document.documentElement;

    function updatePosition() {
      slider.valueAsNumber = Math.round(window.scrollY);
      const percent = Math.round(
        (slider.valueAsNumber / Number(slider.max)) * 100,
      );
      slider.setAttribute("aria-valuetext", `${percent}%`);
    }

    function measure() {
      const distance = root.scrollHeight - root.clientHeight;
      slider.hidden = distance <= 0;
      slider.max = String(Math.max(1, distance));
      updatePosition();
    }

    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", updatePosition, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", updatePosition);
    };
  }, []);

  return (
    <input
      ref={ref}
      hidden
      type="range"
      aria-label="Reading position"
      aria-orientation="vertical"
      className={styles.slider}
      onInput={(event) => window.scrollTo(0, event.currentTarget.valueAsNumber)}
    />
  );
}
