"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function CopyButton({ code }: { code: string }) {
  const [status, setStatus] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const Icon = status === "Copied" ? Check : Copy;

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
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
      aria-label="Copy code"
      className="flex cursor-pointer items-center gap-1.5 rounded px-2 py-1.5 text-neutral-300 hover:bg-white/10 hover:text-white"
    >
      <Icon size={15} aria-hidden />
      <span
        aria-live="polite"
        className="font-mono text-xs font-normal tracking-normal"
      >
        {status || "Copy"}
      </span>
    </button>
  );
}
