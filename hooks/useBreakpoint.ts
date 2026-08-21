"use client";

import { useState, useEffect } from "react";

/**
 * useBreakpoint
 * ─────────────────────────────────────────────────────────────────
 * Hook reactif retournant le breakpoint Tailwind courant.
 * Utile pour conditionner le rendu JSX selon la taille d'ecran.
 *
 * Breakpoints alignes sur globals.css :
 *   xs  : >= 375px
 *   sm  : >= 640px
 *   md  : >= 768px
 *   lg  : >= 1024px
 *   xl  : >= 1280px
 *   2xl : >= 1536px
 *   3xl : >= 1920px
 *   4xl : >= 2560px
 */

export type Breakpoint =
  | "base"
  | "xs"
  | "sm"
  | "md"
  | "lg"
  | "xl"
  | "2xl"
  | "3xl"
  | "4xl";

const BREAKPOINTS: [Breakpoint, number][] = [
  ["4xl", 2560],
  ["3xl", 1920],
  ["2xl", 1536],
  ["xl",  1280],
  ["lg",  1024],
  ["md",   768],
  ["sm",   640],
  ["xs",   375],
  ["base",   0],
];

function getBreakpoint(width: number): Breakpoint {
  for (const [name, minWidth] of BREAKPOINTS) {
    if (width >= minWidth) return name;
  }
  return "base";
}

/** Retourne le breakpoint courant sous forme de string */
export function useBreakpoint(): Breakpoint {
  const [bp, setBp] = useState<Breakpoint>("base");

  useEffect(() => {
    const update = () => setBp(getBreakpoint(window.innerWidth));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return bp;
}

/** true si l'ecran est mobile (< 640px) */
export function useIsMobile(): boolean {
  const bp = useBreakpoint();
  return bp === "base" || bp === "xs";
}

/** true si l'ecran est tablette (640px – 1023px) */
export function useIsTablet(): boolean {
  const bp = useBreakpoint();
  return bp === "sm" || bp === "md";
}

/** true si l'ecran est desktop (>= 1024px) */
export function useIsDesktop(): boolean {
  const bp = useBreakpoint();
  return ["lg", "xl", "2xl", "3xl", "4xl"].includes(bp);
}

/** Retourne true si la largeur est >= au breakpoint cible */
export function useMinBreakpoint(target: Breakpoint): boolean {
  const bp = useBreakpoint();
  const order: Breakpoint[] = [
    "base", "xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl",
  ];
  return order.indexOf(bp) >= order.indexOf(target);
}
