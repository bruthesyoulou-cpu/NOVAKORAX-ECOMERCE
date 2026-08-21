"use client";

import React from "react";
import { useOS } from "@/hooks/useOS";

type KbdKey = "modifier" | "shift" | "alt" | "ctrl" | "cmd" | string;

interface KbdBadgeProps {
  /** Liste de touches a afficher dans le badge, ex: ['modifier', 'K'] ou ['modifier', 'shift', 'L'] */
  keys: KbdKey[];
  className?: string;
  isDarkMode?: boolean;
}

export default function KbdBadge({
  keys,
  className = "",
  isDarkMode = true,
}: KbdBadgeProps) {
  const { isMac, modifierKey } = useOS();

  const getLabel = (key: KbdKey): string => {
    const k = key.toLowerCase();
    if (k === "modifier") return modifierKey;
    if (k === "shift") return isMac ? "⇧" : "Shift";
    if (k === "alt") return isMac ? "⌥" : "Alt";
    if (k === "ctrl") return "Ctrl";
    if (k === "cmd") return "⌘";
    return key.toUpperCase();
  };

  return (
    <kbd
      className={[
        "inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[10px] font-mono font-bold border transition-colors select-none",
        isDarkMode
          ? "bg-slate-900 border-white/10 text-slate-400"
          : "bg-slate-100 border-slate-200 text-slate-500",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {keys.map((key, idx) => (
        <React.Fragment key={idx}>
          {idx > 0 && <span className="opacity-40 font-sans">+</span>}
          <span>{getLabel(key)}</span>
        </React.Fragment>
      ))}
    </kbd>
  );
}
