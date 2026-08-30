"use client";

import React from "react";

/**
 * ResponsiveLayout
 * ─────────────────────────────────────────────────────────────────
 * Conteneur racine reutilisable pour toutes les pages et vues de
 * l'application Novakorax. Il garantit :
 *   • Pas de debordement horizontal (overflow-x: hidden)
 *   • Hauteur dynamique 100dvh (evite les sauts Safari iOS)
 *   • Padding safe-area pour les encoches iOS et barres Android
 *   • Largeur 100% sans min-width fixe en pixels
 *   • Flex column pour que le footer reste toujours en bas
 *
 * Usage :
 *   <ResponsiveLayout as="main" className="bg-slate-900">
 *     ...
 *   </ResponsiveLayout>
 */

type ResponsiveLayoutProps = {
  children: React.ReactNode;
  /** Classes Tailwind supplementaires */
  className?: string;
  /** Balise HTML a rendre — defaut : div */
  as?: any;
};

export default function ResponsiveLayout({
  children,
  className = "",
  as = "div",
}: ResponsiveLayoutProps) {
  const Tag: any = as || "div";
  return (
    <Tag
      className={[
        "w-full max-w-full",
        "min-h-screen-dvh",
        "flex flex-col",
        "overflow-x-hidden",
        // Safe areas iOS (encoche) & Android (barre de gestes)
        "pt-safe pl-safe pr-safe pb-safe",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </Tag>
  );
}

/* ─────────────────────────────────────────────────────────────────
   ResponsiveContainer
   Conteneur interieur avec padding lateral fluide 320px → 4K.
   ───────────────────────────────────────────────────────────────── */
type ResponsiveContainerProps = {
  children: React.ReactNode;
  className?: string;
  /** Si true, supprime le padding lateral (plein bord) */
  fullBleed?: boolean;
};

export function ResponsiveContainer({
  children,
  className = "",
  fullBleed = false,
}: ResponsiveContainerProps) {
  return (
    <div
      className={[
        "w-full max-w-full",
        !fullBleed && "px-3 sm:px-6 lg:px-10 xl:px-16 2xl:px-20",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   ResponsiveGrid
   Grille auto-adaptative : 1 colonne (mobile) → N colonnes (xl).
   Evite toute width fixe en pixels pour ne pas provoquer de scroll.
   ───────────────────────────────────────────────────────────────── */
type ResponsiveGridProps = {
  children: React.ReactNode;
  className?: string;
  /** Nombre max de colonnes (mobile = toujours 1) */
  cols?: 2 | 3 | 4 | 5;
};

const colsMap: Record<number, string> = {
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
  5: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
};

export function ResponsiveGrid({
  children,
  className = "",
  cols = 4,
}: ResponsiveGridProps) {
  return (
    <div
      className={[
        "grid gap-4 w-full",
        colsMap[cols] ?? colsMap[4],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  );
}
