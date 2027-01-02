"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./reading-scrollbar.module.css";

const intervals = 40;

function RippleRail({ children }: { children: React.ReactNode }) {
  const [hover, setHover] = useState<number | null>(null);

  return (
    <div
      className={styles.rail}
      onPointerMove={(event) => {
        const { top, height } = event.currentTarget.getBoundingClientRect();
        setHover(((event.clientY - top) / height) * intervals);
      }}
      onPointerLeave={() => setHover(null)}
    >
      <div aria-hidden="true" className={styles.ticks}>
        {Array.from({ length: intervals + 1 }, (_, index) => {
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
                opacity: (major ? 0.36 : 0.23) + weight * 0.62,
                transform: `scale(${1 + weight * (38 / width - 1)}, ${active ? 3 : 1})`,
              }}
            />
          );
        })}
      </div>
      {children}
    </div>
  );
}

export function ReadingScrollbar() {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const slider = ref.current!;
    const root = document.documentElement;

    function updatePosition() {
      slider.valueAsNumber = Math.round(window.scrollY);
      const progress = slider.valueAsNumber / Number(slider.max);
      slider.parentElement?.style.setProperty("--progress", String(progress));
      slider.setAttribute("aria-valuetext", `${Math.round(progress * 100)}%`);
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
    <RippleRail>
      <input
        ref={ref}
        hidden
        type="range"
        aria-label="Reading position"
        aria-orientation="vertical"
        className={styles.slider}
        onInput={(event) =>
          window.scrollTo(0, event.currentTarget.valueAsNumber)
        }
      />
    </RippleRail>
  );
}
