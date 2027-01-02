"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./reading-scrollbar.module.css";

const pitch = 10;
const maxIntervals = 40;

export function ReadingScrollbar() {
  const ref = useRef<HTMLInputElement>(null);
  const [intervals, setIntervals] = useState(maxIntervals);
  const [marker, setMarker] = useState(0);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const slider = ref.current!;
    const root = document.documentElement;
    let count = maxIntervals;

    function updatePosition() {
      slider.valueAsNumber = Math.round(window.scrollY);
      const progress = slider.valueAsNumber / Number(slider.max);
      // Only the visible marker snaps. The native range keeps pixel precision.
      setMarker(Math.round(progress * count));
      slider.setAttribute("aria-valuetext", `${Math.round(progress * 100)}%`);
    }

    function measure() {
      const distance = root.scrollHeight - root.clientHeight;
      slider.hidden = distance <= 0;
      slider.max = String(Math.max(1, distance));
      count = Math.min(
        maxIntervals,
        Math.max(1, Math.floor(root.clientHeight / (2 * pitch))),
      );
      setIntervals(count);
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
    <div className={styles.rail} style={{ height: (intervals + 1) * pitch }}>
      <div aria-hidden="true" className={styles.ticks}>
        {Array.from({ length: intervals + 1 }, (_, index) => {
          if (index === marker) return <span key="marker" data-marker />;
          const major = index % 5 === 0;
          const width = major ? 16 : 8;
          const weight =
            hover === null ? 0 : Math.exp(-((index - hover) ** 2) / 6);
          const active = hover !== null && index === Math.round(hover);
          return (
            <span
              key={index}
              style={{
                width,
                transform: `scale(${1 + weight * (38 / width - 1)}, ${active ? 3 : 1})`,
                opacity: (major ? 0.36 : 0.23) + weight * 0.62,
              }}
            />
          );
        })}
      </div>
      <input
        ref={ref}
        hidden
        type="range"
        aria-label="Reading position"
        aria-orientation="vertical"
        className={styles.slider}
        onPointerMove={(event) => {
          const { top, height } = event.currentTarget.getBoundingClientRect();
          const position =
            ((event.clientY - top) / height) * (intervals + 1) - 0.5;
          setHover(Math.max(0, Math.min(intervals, position)));
        }}
        onPointerLeave={() => setHover(null)}
        onPointerCancel={() => setHover(null)}
        onInput={(event) =>
          window.scrollTo(0, event.currentTarget.valueAsNumber)
        }
      />
    </div>
  );
}
