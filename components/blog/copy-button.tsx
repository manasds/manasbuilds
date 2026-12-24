"use client";

import { Check, Copy, Link2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function CopyButton(props: { code: string } | { anchor: string }) {
  const [status, setStatus] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const isLink = "anchor" in props;
  const Icon = status === "Copied" ? Check : isLink ? Link2 : Copy;

  async function copy() {
    const text = isLink
      ? location.origin + location.pathname + "#" + props.anchor
      : props.code;
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied");
    } catch {
      setStatus("Copy failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(""), 2000);
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={isLink ? "Copy section link" : "Copy code"}
      className={
        isLink
          ? "inline-flex cursor-pointer items-center gap-1 rounded p-1 align-middle text-neutral-500 hover:text-foreground md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
          : "flex cursor-pointer items-center gap-1.5 rounded px-2 py-1.5 text-neutral-300 hover:bg-white/10 hover:text-white"
      }
    >
      <Icon size={15} aria-hidden />
      <span
        aria-live="polite"
        className="font-mono text-xs font-normal tracking-normal"
      >
        {status || (isLink ? "" : "Copy")}
      </span>
    </button>
  );
}
