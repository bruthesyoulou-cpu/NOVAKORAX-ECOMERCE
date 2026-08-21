"use client";

import React from "react";
import { ArrowRight } from "lucide-react";

interface AdminSection {
  id: number;
  title: string;
  icon: string;
  desc: string;
  badge?: string;
}

interface AdminSuperHubGridProps {
  sections: AdminSection[];
  onSelectSection: (id: number) => void;
  isDarkMode?: boolean;
}

export default function AdminSuperHubGrid({
  sections,
  onSelectSection,
  isDarkMode = true,
}: AdminSuperHubGridProps) {
  const borderClass = isDarkMode ? "border-orange-500/20" : "border-slate-200";
  const bgClass = isDarkMode
    ? "bg-[#0E244E]/40 border-white/5 hover:border-orange-500/50 hover:bg-[#0E244E]/60 shadow-[0_0_20px_rgba(0,0,0,0.3)] hover:shadow-[0_0_30px_rgba(255,122,0,0.15)]"
    : "bg-white border-slate-200 hover:border-orange-500/50 hover:bg-slate-50 hover:shadow-md";

  return (
    <div
      className={[
        "grid gap-4 w-full",
        // Spécification responsive fluide : 1 (Mobile) → 2 (Tablette) → 3 (Laptop) → 4 (Écran large)
        "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4",
      ].join(" ")}
    >
      {sections.map((section) => (
        <div
          key={section.id}
          onClick={() => onSelectSection(section.id)}
          className={[
            "p-5 rounded-2xl border backdrop-blur-xl cursor-pointer transition-all duration-300 transform hover:scale-[1.02] flex flex-col justify-between h-full select-none",
            bgClass,
          ].join(" ")}
        >
          <div className="space-y-3">
            {/* Icône et ID */}
            <div className="flex items-center justify-between">
              <span className="text-3xl filter drop-shadow-[0_0_8px_rgba(0,229,255,0.4)] select-none">
                {section.icon}
              </span>
              <span className="text-[10px] font-mono font-black text-slate-500">
                M{section.id.toString().padStart(2, "0")}
              </span>
            </div>

            {/* Titre */}
            <h3 className="text-sm font-black uppercase tracking-wider text-orange-500">
              {section.title}
            </h3>

            {/* Description */}
            <p className="text-xs text-slate-400 leading-relaxed font-medium">
              {section.desc}
            </p>
          </div>

          {/* Bouton d'action */}
          <div className="pt-4 mt-auto flex justify-end">
            <div
              className={[
                "flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider transition-colors",
                isDarkMode ? "text-[#00E5FF] hover:text-white" : "text-orange-600 hover:text-orange-800",
              ].join(" ")}
            >
              <span>Ouvrir</span>
              <ArrowRight size={12} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
