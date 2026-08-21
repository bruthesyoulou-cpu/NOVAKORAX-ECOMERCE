"use client";

import { useEffect } from "react";

interface ShortcutCallbacks {
  onToggleCommandPalette: () => void;
  onToggleCart: () => void;
  onToggleTheme: () => void;
  onCloseAll: () => void;
  onToggleAdmin: () => void;
  isAdmin?: boolean;
}

export function useKeyboardShortcuts({
  onToggleCommandPalette,
  onToggleCart,
  onToggleTheme,
  onCloseAll,
  onToggleAdmin,
  isAdmin = false,
}: ShortcutCallbacks) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 1. Désactiver dans les champs de saisie (inputs, textareas, contenteditables)
      const target = e.target as HTMLElement;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      const isModifier = e.metaKey || e.ctrlKey;
      const isShift = e.shiftKey;

      // ⌘ + K / Ctrl + K : Palette de commandes
      if (isModifier && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onToggleCommandPalette();
      }

      // ⌘ + J / Ctrl + J : Panier Collaboratif
      if (isModifier && e.key.toLowerCase() === "j") {
        e.preventDefault();
        onToggleCart();
      }

      // ⌘ + Shift + L / Ctrl + Shift + L : Thème
      if (isModifier && isShift && e.key.toLowerCase() === "l") {
        e.preventDefault();
        onToggleTheme();
      }

      // ⌘ + Shift + A / Ctrl + Shift + A : Panel Admin (réservé aux admins)
      if (isModifier && isShift && e.key.toLowerCase() === "a") {
        if (isAdmin) {
          e.preventDefault();
          onToggleAdmin();
        }
      }

      // Escape : Fermer tout
      if (e.key === "Escape") {
        onCloseAll();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    onToggleCommandPalette,
    onToggleCart,
    onToggleTheme,
    onCloseAll,
    onToggleAdmin,
    isAdmin,
  ]);
}
