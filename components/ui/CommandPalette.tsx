"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search, Navigation, Settings, ShieldAlert, Heart, ShoppingBag, Terminal } from "lucide-react";
import KbdBadge from "./KbdBadge";

interface CommandItem {
  id: string;
  title: string;
  description: string;
  category: "Navigation" | "Préférences" | "Admin" | "Actions";
  icon: React.ComponentType<{ className?: string }>;
  shortcut?: string[];
  action: () => void;
  adminOnly?: boolean;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  isAdmin: boolean;
  onToggleTheme: () => void;
  onOpenCart: () => void;
  onNavigate: (section: string) => void;
}

export default function CommandPalette({
  isOpen,
  onClose,
  isDarkMode,
  isAdmin,
  onToggleTheme,
  onOpenCart,
  onNavigate,
}: CommandPaletteProps) {
  const [search, setSearch] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Définition des commandes
  const commands: CommandItem[] = [
    {
      id: "nav-home",
      title: "Aller à l'Accueil drops",
      description: "Retourner à la page principale et aux drops",
      category: "Navigation",
      icon: Navigation,
      action: () => {
        onNavigate("home");
        onClose();
      },
    },
    {
      id: "nav-market",
      title: "Ouvrir le Market",
      description: "Parcourir le catalogue streetwear de luxe",
      category: "Navigation",
      icon: ShoppingBag,
      action: () => {
        onNavigate("market");
        onClose();
      },
    },
    {
      id: "nav-fht",
      title: "Fondation Heaven Terrence (FHT)",
      description: "Consulter les projets solidaires et dons",
      category: "Navigation",
      icon: Heart,
      action: () => {
        onNavigate("fht");
        onClose();
      },
    },
    {
      id: "action-cart",
      title: "Ouvrir le Panier Collaboratif",
      description: "Voir les articles et les co-acheteurs",
      category: "Navigation",
      icon: ShoppingBag,
      shortcut: ["modifier", "J"],
      action: () => {
        onOpenCart();
        onClose();
      },
    },
    {
      id: "pref-theme",
      title: "Basculer le Thème (Clair / Sombre)",
      description: "Changer le mode d'affichage visuel global",
      category: "Préférences",
      icon: Settings,
      shortcut: ["modifier", "shift", "L"],
      action: () => {
        onToggleTheme();
        onClose();
      },
    },
    {
      id: "admin-hub",
      title: "Accéder au Super Hub Admin",
      description: "Outils de sécurité, KYC, et paramétrage",
      category: "Admin",
      icon: ShieldAlert,
      shortcut: ["modifier", "shift", "A"],
      adminOnly: true,
      action: () => {
        onNavigate("admin");
        onClose();
      },
    },
  ];

  // Filtrage des commandes selon le rôle et la recherche
  const filteredCommands = commands.filter((cmd) => {
    if (cmd.adminOnly && !isAdmin) return false;
    if (search.trim() === "") return true;
    const s = search.toLowerCase();
    return (
      cmd.title.toLowerCase().includes(s) ||
      cmd.description.toLowerCase().includes(s) ||
      cmd.category.toLowerCase().includes(s)
    );
  });

  // Focus automatique du champ de recherche
  useEffect(() => {
    if (isOpen) {
      setSearch("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Fermer si clic en dehors
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isOpen, onClose]);

  // Navigation au clavier
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < filteredCommands.length - 1 ? prev + 1 : 0
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev > 0 ? prev - 1 : filteredCommands.length - 1
        );
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          filteredCommands[selectedIndex].action();
        }
      } else if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, filteredCommands, selectedIndex, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      {/* Container de la palette */}
      <div
        ref={containerRef}
        className={`w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden flex flex-col max-h-[60vh] ${
          isDarkMode
            ? "bg-[#0A1F44] border-[#00E5FF]/30 text-white"
            : "bg-white border-slate-200 text-slate-900"
        }`}
      >
        {/* Champ de recherche */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10 relative">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Rechercher une commande, une page..."
            className="w-full bg-transparent border-none text-sm outline-none placeholder:text-slate-500"
          />
          <button
            onClick={onClose}
            className="text-xs px-2 py-1 rounded bg-white/5 border border-white/10 text-slate-400 hover:text-white"
          >
            Échap
          </button>
        </div>

        {/* Liste des commandes */}
        <div className="flex-1 overflow-y-auto p-2 scrollbar-hide space-y-3">
          {filteredCommands.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 font-mono">
              Aucun raccourci ou commande trouvé.
            </div>
          ) : (
            // Regroupement par catégories
            ["Navigation", "Préférences", "Actions", "Admin"].map((cat) => {
              const catCmds = filteredCommands.filter((c) => c.category === cat);
              if (catCmds.length === 0) return null;

              return (
                <div key={cat} className="space-y-1">
                  <p className="text-[9px] uppercase tracking-wider text-slate-500 font-black px-2.5 pt-2 pb-1">
                    {cat}
                  </p>
                  {catCmds.map((cmd) => {
                    // Trouver l'index global pour la sélection
                    const globalIdx = filteredCommands.indexOf(cmd);
                    const isSelected = globalIdx === selectedIndex;
                    const Icon = cmd.icon;

                    return (
                      <div
                        key={cmd.id}
                        onClick={cmd.action}
                        className={`flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-[#00E5FF]/15 border border-[#00E5FF]/30 text-white"
                            : "border border-transparent hover:bg-white/5"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`p-2 rounded-lg shrink-0 ${
                              isSelected
                                ? "bg-[#00E5FF]/20 text-[#00E5FF]"
                                : "bg-white/5 text-slate-400"
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold truncate">
                              {cmd.title}
                            </p>
                            <p className="text-[10px] text-slate-400 truncate">
                              {cmd.description}
                            </p>
                          </div>
                        </div>

                        {/* Raccourci clavier de la commande */}
                        {cmd.shortcut && (
                          <KbdBadge
                            keys={cmd.shortcut}
                            isDarkMode={isDarkMode}
                            className="shrink-0 ml-4"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        {/* Footer avec astuces */}
        <div className="flex items-center justify-between px-4 py-2 bg-black/20 border-t border-white/5 text-[10px] text-slate-500 font-mono">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <span className="font-bold">↑↓</span> naviguer
            </span>
            <span className="flex items-center gap-1">
              <span className="font-bold">↵</span> valider
            </span>
          </div>
          <span className="flex items-center gap-1">
            <Terminal size={11} className="text-[#00E5FF]" /> Theresa Cmd Engine
          </span>
        </div>
      </div>
    </div>
  );
}
