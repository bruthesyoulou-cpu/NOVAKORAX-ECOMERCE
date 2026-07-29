'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ShieldCheck, Users, CreditCard, Lock, Cpu, Activity, ArrowRight, ArrowLeft, Bell, RefreshCw, Truck } from 'lucide-react';
import AdminOverviewTab from '@/components/admin/admin-hub/AdminOverviewTab';
import AdminProfilesTab from '@/components/admin/admin-hub/AdminProfilesTab';
import AdminFinanceTab from '@/components/admin/admin-hub/AdminFinanceTab';
import AdminSecurityTab from '@/components/admin/admin-hub/AdminSecurityTab';
import AdminMasterAITab from '@/components/admin/admin-hub/AdminMasterAITab';
import NotificationsControl from '@/components/admin/NotificationsControl';
import AdminUpdatesTab from '@/components/admin/AdminUpdatesTab';
import { 
  DeliveryMapTracker, 
  DeliveryStatsPanel, 
  FoundationDonationTracker, 
  DeliveryBillingReport, 
  DeliveryAIPreferences,
  SYSTEM_COURIERS 
} from '@/components/delivery';

type AdminSuperHubProps = {
  isDarkMode: boolean;
  onBack: () => void;
  isEditable?: boolean;
};

export default function AdminSuperHub({ isDarkMode, onBack, isEditable = true }: AdminSuperHubProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'profiles' | 'finance' | 'security' | 'master-ai' | 'notifications' | 'updates' | 'delivery'>('overview');

  return (
    <div className="space-y-6">
      
      {/* En-tête principal du Panel Admin */}
      <header className="mb-6 border-b border-orange-900/50 pb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="group flex items-center justify-center w-10 h-10 rounded-full border border-orange-500/20 text-orange-500 hover:border-orange-500 hover:bg-orange-500/10 transition-all duration-300 hover:scale-110 cursor-pointer"
            title="Retour au Dashboard"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform duration-300" />
          </button>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-widest text-orange-500 flex items-center gap-2">
              <ShieldCheck size={28} /> CENTRE DE CONTRÔLE ADMINISTRATEUR
            </h1>
            <p className="text-xs text-slate-400 mt-1">Supervision universelle, gestion des profils, finances, sécurité et IA Master de Novakorax.</p>
          </div>
        </div>
      </header>

      {/* Navigation par onglets admin */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {[
          { id: 'overview', label: 'Vue d’ensemble', icon: Activity },
          { id: 'profiles', label: 'Profils & Rôles', icon: Users },
          { id: 'finance', label: 'Finances & Litiges', icon: CreditCard },
          { id: 'security', label: 'Sécurité & API', icon: Lock },
          { id: 'master-ai', label: 'IA Master & Coords', icon: Cpu },
          { id: 'delivery', label: '22. Novakorax Delivery', icon: Truck },
          { id: 'notifications', label: 'Alertes & IA Master', icon: Bell },
          { id: 'updates', label: 'Mises à Jour & Déploiements', icon: RefreshCw },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === tab.id 
                  ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black shadow-[0_0_15px_rgba(0,229,255,0.4)]' 
                  : 'bg-white/5 hover:bg-white/10 text-slate-400'
              }`}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Affichage conditionnel des sous-onglets Admin */}
      <div className="space-y-6">
        {activeTab === 'overview' && <AdminOverviewTab isDarkMode={isDarkMode} onNavigateToSection={(tabId) => setActiveTab(tabId as any)} />}
        {activeTab === 'profiles' && <AdminProfilesTab isDarkMode={isDarkMode} />}
        {activeTab === 'finance' && <AdminFinanceTab isDarkMode={isDarkMode} />}
        {activeTab === 'security' && <AdminSecurityTab isDarkMode={isDarkMode} />}
        {activeTab === 'master-ai' && <AdminMasterAITab isDarkMode={isDarkMode} />}
        
        {activeTab === 'delivery' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="p-6 rounded-3xl bg-black/40 border border-white/10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <h3 className="text-sm font-black uppercase tracking-wider flex items-center gap-2 text-cyan-400">
                  <Truck size={18} /> Livreurs Actifs sur le Terrain ({SYSTEM_COURIERS.length})
                </h3>
                <span className="text-[11px] text-slate-400 font-mono">Actualisation en direct</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {SYSTEM_COURIERS.map((courier) => (
                  <div key={courier.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{courier.name}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">{courier.badge}</span>
                      </div>
                      <p className="text-xs text-slate-400 font-mono">{courier.phone} • Note : {courier.rating} ⭐</p>
                    </div>
                    <span className="px-3 py-1 rounded-xl bg-emerald-500/20 text-emerald-400 text-xs font-mono font-bold">
                      Actif 🟢
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <DeliveryStatsPanel isDarkMode={isDarkMode} />
              <DeliveryMapTracker isDarkMode={isDarkMode} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <DeliveryBillingReport isDarkMode={isDarkMode} />
              <DeliveryAIPreferences isDarkMode={isDarkMode} />
            </div>

            <FoundationDonationTracker isDarkMode={isDarkMode} />
          </div>
        )}

        {activeTab === 'notifications' && <NotificationsControl isDarkMode={isDarkMode} />}
        {activeTab === 'updates' && <AdminUpdatesTab isDarkMode={isDarkMode} />}
      </div>

    </div>
  );
}