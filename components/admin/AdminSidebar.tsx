"use client";

import React, { useState } from "react";
import { Menu, X, ArrowLeft, BarChart3, Package, Layers, ShieldCheck, Star, Store, Heart, RefreshCw, CreditCard, Settings, LogOut, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { useAuthSignOut } from "@/hooks/useAuthSignOut";

interface MenuItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string; size?: number }>;
}

interface AdminSidebarProps {
  activeTab: string;
  onTabChange: (tabId: any) => void;
  isDarkMode: boolean;
  onBack: () => void;
  accentColorHex?: string;
}

export default function AdminSidebar({
  activeTab,
  onTabChange,
  isDarkMode,
  onBack,
  accentColorHex = "#00E5FF",
}: AdminSidebarProps) {
  const { handleSignOut } = useAuthSignOut();
  // Mobile drawer open state
  const [isOpenMobile, setIsOpenMobile] = useState(false);
  // Tablet/Desktop collapse toggle state (true = collapsed, false = expanded)
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems: MenuItem[] = [
    { id: "stats", label: "Rapport Global & Stats", icon: BarChart3 },
    { id: "vendors", label: "Gestion des Vendeurs", icon: Package },
    { id: "promos", label: "Gestion des Campagnes & Promos", icon: Layers },
    { id: "moderation", label: "Modération IA Médias", icon: ShieldCheck },
    { id: "reviews", label: "Notes & Avis Clients", icon: Star },
    { id: "official_store", label: "Boutique Officielle Admin", icon: Store },
    { id: "foundation_admin", label: "Panel Fondation FHT", icon: Heart },
    { id: "updates", label: "Mises à jour de l'app", icon: RefreshCw },
    { id: "subscriptions", label: "Souscriptions & Paiements", icon: CreditCard },
    { id: "settings", label: "Paramètres Système & Thème", icon: Settings },
  ];

  const handleTabSelect = (tabId: string, label: string) => {
    onTabChange(tabId);
    setIsOpenMobile(false);
    toast.info(`Espace admin : ${label}`);
  };

  const sidebarBg = isDarkMode ? "bg-[#071630] border-white/10" : "bg-white border-slate-200";
  const textClass = isDarkMode ? "text-slate-300" : "text-slate-700";

  return (
    <>
      {/* ─────────────────────────────────────────────────────────────────
         BARRE SUPÉRIEURE MOBILE (Hamburger accessible au pouce)
         ───────────────────────────────────────────────────────────────── */}
      <div
        className={`md:hidden flex items-center justify-between p-4 border-b shrink-0 h-[64px] ${sidebarBg}`}
      >
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#00E5FF] to-[#FF7A00] flex items-center justify-center shadow-lg">
            <span className="text-slate-950 font-black text-sm">NK</span>
          </div>
          <div>
            <h1 className="text-sm font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] to-[#FF7A00]">
              NOVAKORAX
            </h1>
            <p className="text-[8px] uppercase tracking-wider text-slate-400">
              Admin Hub
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsOpenMobile(!isOpenMobile)}
          style={{ borderColor: accentColorHex }}
          className="p-2.5 rounded-xl border flex items-center justify-center touch-manipulation min-w-[48px] min-h-[48px] bg-white/5"
        >
          {isOpenMobile ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* ─────────────────────────────────────────────────────────────────
         TIROIR DÉROULANT MOBILE (Drawer Sheet)
         ───────────────────────────────────────────────────────────────── */}
      {isOpenMobile && (
        <div
          className={`md:hidden fixed inset-x-0 top-[64px] bottom-0 z-40 p-5 overflow-y-auto animate-slideUp flex flex-col justify-between ${sidebarBg} max-h-[calc(100dvh-64px)]`}
        >
          <div className="space-y-4">
            <button
              onClick={onBack}
              className="w-full flex items-center gap-2.5 px-4 py-3 rounded-xl border border-rose-500/20 text-rose-400 bg-rose-500/5 hover:bg-rose-500/10 transition-colors touch-manipulation min-h-[48px] text-xs font-bold uppercase tracking-wider"
            >
              <ArrowLeft size={16} />
              <span>Quitter le Panel Admin</span>
            </button>

            <p className="text-[10px] uppercase font-mono text-slate-500 tracking-wider px-1 pt-2">
              Menu d'administration
            </p>

            <nav className="space-y-1.5">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleTabSelect(item.id, item.label)}
                    style={isActive ? { backgroundColor: accentColorHex, color: "#0A1F44", boxShadow: `0 0 15px ${accentColorHex}55` } : {}}
                    className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-bold transition-all touch-manipulation min-h-[48px] ${
                      isActive
                        ? "font-black"
                        : isDarkMode
                        ? "bg-white/5 border border-transparent text-slate-300 hover:bg-white/10 hover:text-white"
                        : "bg-slate-50 border border-slate-100 text-slate-600 hover:bg-slate-100 hover:text-black"
                    }`}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="pt-6 border-t border-white/5 space-y-3">
            <button
              onClick={() => handleSignOut()}
              className="w-full flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl border border-red-500/30 text-red-400 bg-red-500/10 hover:bg-red-500/20 transition-colors touch-manipulation min-h-[48px] text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              <LogOut size={16} />
              <span>Déconnexion</span>
            </button>
            <p className="text-[10px] font-mono text-center text-slate-500">
              Novakorax Control Engine v2.0
            </p>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────
         SIDEBAR DESKTOP / TABLETTE (Compactée ou Dépliée)
         ───────────────────────────────────────────────────────────────── */}
      <aside
        className={`hidden md:flex flex-col justify-between p-6 select-none border-r transition-all duration-300 ${sidebarBg} ${
          isCollapsed ? "w-24" : "w-72"
        }`}
      >
        <div className="space-y-6">
          {/* Logo Section */}
          <div className="flex items-center justify-between">
            <div className={`flex items-center gap-3 ${isCollapsed ? "justify-center w-full" : ""}`}>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#00E5FF] to-[#FF7A00] flex items-center justify-center shadow-lg shrink-0">
                <span className="text-slate-950 font-black">NK</span>
              </div>
              {!isCollapsed && (
                <div>
                  <h1 className="text-base font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] via-[#FF7A00] to-[#0A1F44]">
                    NOVAKORAX
                  </h1>
                  <p className="text-[9px] uppercase tracking-wider text-slate-400">
                    Control Center
                  </p>
                </div>
              )}
            </div>

            {/* Collapse Trigger (Tooltips) */}
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className={`hidden md:flex p-1.5 rounded-lg border border-white/10 hover:bg-white/5 text-slate-400 hover:text-white cursor-pointer ${
                isCollapsed ? "mx-auto mt-2" : ""
              }`}
            >
              {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>
          </div>

          {/* Retour Hub */}
          <button
            onClick={onBack}
            className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-xl border border-rose-500/20 text-rose-400 bg-rose-500/5 hover:bg-rose-500/10 transition-colors cursor-pointer text-xs font-bold uppercase tracking-wider ${
              isCollapsed ? "justify-center" : ""
            }`}
            title="Retour au Dashboard"
          >
            <ArrowLeft size={16} className="shrink-0" />
            {!isCollapsed && <span>Retour au Hub</span>}
          </button>

          {/* Navigation */}
          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabSelect(item.id, item.label)}
                  style={isActive ? { backgroundColor: accentColorHex, color: "#0A1F44", boxShadow: `0 0 15px ${accentColorHex}55` } : {}}
                  className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-xs font-bold transition-all cursor-pointer relative group ${
                    isCollapsed ? "justify-center" : ""
                  } ${
                    isActive
                      ? "font-black"
                      : isDarkMode
                      ? "bg-white/5 border border-transparent text-slate-300 hover:bg-white/10 hover:text-white"
                      : "bg-slate-50 border border-slate-100 text-slate-600 hover:bg-slate-100 hover:text-black"
                  }`}
                >
                  <Icon size={18} className="shrink-0" />
                  {!isCollapsed && <span>{item.label}</span>}

                  {/* Tablet Tooltip if Collapsed */}
                  {isCollapsed && (
                    <div className="absolute left-full ml-4 px-3 py-2 rounded-lg bg-slate-950 text-white text-[10px] uppercase tracking-wider font-mono border border-[#00E5FF]/20 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all pointer-events-none whitespace-nowrap z-55 shadow-[0_0_15px_rgba(0,0,229,0.3)]">
                      {item.label}
                    </div>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 border-t border-white/5 space-y-3">
          <button
            onClick={() => handleSignOut()}
            className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-xl border border-red-500/30 text-red-400 bg-red-500/10 hover:bg-red-500/20 transition-colors cursor-pointer text-xs font-bold uppercase tracking-wider ${
              isCollapsed ? "justify-center px-0" : ""
            }`}
            title="Déconnexion"
          >
            <LogOut size={16} className="shrink-0" />
            {!isCollapsed && <span>Déconnexion</span>}
          </button>

          {!isCollapsed && (
            <p className="text-[9px] font-mono text-slate-500 text-center">
              Novakorax Control v2.0
            </p>
          )}
        </div>
      </aside>
    </>
  );
}
