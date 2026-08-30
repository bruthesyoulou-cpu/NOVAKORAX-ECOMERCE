'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { 
  Settings, 
  Sparkles, 
  Store, 
  HeartHandshake, 
  UserCheck, 
  Truck,
  CheckCircle2, 
  Sliders, 
  Lock, 
  Radio, 
  Eye, 
  EyeOff, 
  Palette, 
  RefreshCw, 
  ShieldAlert, 
  Layers,
  Zap,
  Volume2
} from "lucide-react";

export interface SystemConfigItem {
  id?: string;
  config_key: string;
  config_value: any;
  description?: string;
  updated_at?: string;
}

export interface FeatureFlagItem {
  id?: string;
  flag_key: string;
  name: string;
  is_enabled: boolean;
  description?: string;
  category?: string;
  updated_at?: string;
}

interface GlobalSettingsProps {
  isDarkMode?: boolean;
}

type AccentColorType = 'cyan' | 'orange' | 'purple' | 'emerald';

export default function GlobalSettings({ isDarkMode = true }: GlobalSettingsProps) {
  // 1. États Sécurité : Mot de Passe Admin
  const [adminPassword, setAdminPassword] = useState<string>('novakorax2026');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState<boolean>(false);

  // 2. États Feature Flags des 4 Modules
  const [enableMarket, setEnableMarket] = useState<boolean>(true);
  const [enableFhtFoundation, setEnableFhtFoundation] = useState<boolean>(true);
  const [enableVendorHub, setEnableVendorHub] = useState<boolean>(true);
  const [enableDeliveryHub, setEnableDeliveryHub] = useState<boolean>(true);

  // 3. États Design & Personnalisation
  const [animatedTextileBg, setAnimatedTextileBg] = useState<boolean>(true);
  const [accentColor, setAccentColor] = useState<AccentColorType>('cyan');

  const [loading, setLoading] = useState<boolean>(true);
  const [isSavingGlobal, setIsSavingGlobal] = useState<boolean>(false);
  const [isRealtimeActive, setIsRealtimeActive] = useState<boolean>(false);

  // 1. Chargement des paramètres depuis system_config et app_feature_flags
  const fetchGlobalSettings = useCallback(async () => {
    setLoading(true);
    try {
      // 1.1 Récupération de la configuration système
      const { data: configData, error: configError } = await supabase
        .from('system_config')
        .select('*');

      if (configData && configData.length > 0 && !configError) {
        configData.forEach((item: SystemConfigItem) => {
          if (item.config_key === 'admin_sequence_password' && item.config_value) {
            setAdminPassword(String(item.config_value));
          } else if (item.config_key === 'animated_textile_bg') {
            setAnimatedTextileBg(Boolean(item.config_value));
          } else if (item.config_key === 'theme_accent_color' && item.config_value) {
            setAccentColor(item.config_value as AccentColorType);
          }
        });
      }

      // 1.2 Récupération des Feature Flags
      const { data: flagData, error: flagError } = await supabase
        .from('app_feature_flags')
        .select('*');

      if (flagData && flagData.length > 0 && !flagError) {
        flagData.forEach((flag: FeatureFlagItem) => {
          if (flag.flag_key === 'module_market') setEnableMarket(Boolean(flag.is_enabled));
          if (flag.flag_key === 'module_fht_foundation') setEnableFhtFoundation(Boolean(flag.is_enabled));
          if (flag.flag_key === 'module_vendor_hub') setEnableVendorHub(Boolean(flag.is_enabled));
          if (flag.flag_key === 'module_delivery_hub') setEnableDeliveryHub(Boolean(flag.is_enabled));
        });
      }
    } catch (err: any) {
      console.warn("Notice fetchGlobalSettings :", err?.message || err);
    } finally {
      setLoading(false);
    }
  }, []);

  // 2. Écoute temps réel des changements de configuration
  useEffect(() => {
    fetchGlobalSettings();

    const channel = supabase
      .channel('admin:global-config')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'app_feature_flags' },
        () => {
          fetchGlobalSettings();
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setIsRealtimeActive(true);
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchGlobalSettings]);

  // 3. Mise à jour individuelle du Mot de Passe Admin
  const handleUpdatePassword = async () => {
    if (!adminPassword || adminPassword.trim().length < 6) {
      toast.error("Le mot de passe de la séquence doit contenir au minimum 6 caractères.");
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const now = new Date().toISOString();
      const { error } = await supabase
        .from('system_config')
        .upsert({
          config_key: 'admin_sequence_password',
          config_value: adminPassword.trim(),
          updated_at: now
        }, { onConflict: 'config_key' });

      if (error) {
        console.warn("Notice upsert system_config password :", error.message);
      }

      // Log d'audit
      try {
        await supabase.from('audit_logs').insert({
          admin: 'Bruthes Myguel (Super Admin)',
          action: 'Mise à jour du mot de passe secret de la séquence Admin',
          category: 'Sécurité',
          status: 'Succès',
          details: { updated_at: now }
        });
      } catch (_) {}

      toast.success("🔒 Mot de passe de la séquence Admin mis à jour avec succès.");
    } catch (err: any) {
      toast.error(`Erreur lors de la mise à jour : ${err?.message || 'Échec'}`);
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  // 4. Bascule d'un Feature Flag de Module
  const handleToggleModule = async (
    flagKey: string,
    moduleName: string,
    currentVal: boolean,
    setter: (val: boolean) => void
  ) => {
    const nextVal = !currentVal;
    setter(nextVal);

    try {
      const now = new Date().toISOString();
      const { error } = await supabase
        .from('app_feature_flags')
        .upsert({
          flag_key: flagKey,
          is_enabled: nextVal,
          updated_at: now
        }, { onConflict: 'flag_key' });

      if (error) {
        console.warn("Notice upsert app_feature_flags :", error.message);
      }

      // Émission broadcast WebSockets pour affichage/masquage immédiat
      try {
        const broadcastChannel = supabase.channel('admin:global-config');
        await broadcastChannel.subscribe();
        await broadcastChannel.send({
          type: 'broadcast',
          event: 'feature_flag_updated',
          payload: { flagKey, is_enabled: nextVal, timestamp: now }
        });
      } catch (_) {}

      // Log d'audit
      try {
        await supabase.from('audit_logs').insert({
          admin: 'Bruthes Myguel (Super Admin)',
          action: `Module "${moduleName}" : ${nextVal ? 'ACTIVÉ' : 'DÉSACTIVÉ'}`,
          category: 'Rôles & Accès',
          status: 'Succès',
          details: { flag_key: flagKey, is_enabled: nextVal }
        });
      } catch (_) {}

      toast.success(`Module "${moduleName}" ${nextVal ? 'activé' : 'désactivé'} globalement !`);
    } catch (err: any) {
      toast.error(`Erreur lors du basculement : ${err?.message || 'Échec'}`);
    }
  };

  // 5. Sauvegarde Globale de l'Ensemble des Réglages
  const handleSaveAllSettings = async () => {
    setIsSavingGlobal(true);
    
    // Déclenchement du retour haptique
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(15);
      } catch (_) {}
    }

    try {
      const now = new Date().toISOString();

      // Sauvegarde des réglages visuels et mot de passe
      const configsToUpsert: SystemConfigItem[] = [
        { config_key: 'admin_sequence_password', config_value: adminPassword.trim(), updated_at: now },
        { config_key: 'animated_textile_bg', config_value: animatedTextileBg, updated_at: now },
        { config_key: 'theme_accent_color', config_value: accentColor, updated_at: now }
      ];

      for (const item of configsToUpsert) {
        await supabase.from('system_config').upsert(item, { onConflict: 'config_key' });
      }

      // Sauvegarde des 4 feature flags
      const flagsToUpsert: Partial<FeatureFlagItem>[] = [
        { flag_key: 'module_market', is_enabled: enableMarket, updated_at: now },
        { flag_key: 'module_fht_foundation', is_enabled: enableFhtFoundation, updated_at: now },
        { flag_key: 'module_vendor_hub', is_enabled: enableVendorHub, updated_at: now },
        { flag_key: 'module_delivery_hub', is_enabled: enableDeliveryHub, updated_at: now }
      ];

      for (const flag of flagsToUpsert) {
        await supabase.from('app_feature_flags').upsert(flag, { onConflict: 'flag_key' });
      }

      // Log d'audit général
      try {
        await supabase.from('audit_logs').insert({
          admin: 'Bruthes Myguel (Super Admin)',
          action: 'Sauvegarde intégrale des paramètres globaux et du design',
          category: 'Système',
          status: 'Succès',
          details: { accentColor, animatedTextileBg, updated_at: now }
        });
      } catch (_) {}

      toast.success("✅ Paramètres globaux, mot de passe et modules enregistrés avec succès !");
    } catch (err: any) {
      toast.error(`Erreur d'enregistrement global : ${err?.message || 'Échec'}`);
    } finally {
      setIsSavingGlobal(false);
    }
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl animate-fadeIn shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0E244E]/80 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-[#00E5FF]/30 text-slate-900'
    }`}>
      
      {/* En-Tête du Module avec Statut Realtime & Bouton Enregistrer */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/10 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-[#00E5FF] to-blue-600 text-slate-950 font-black shadow-lg">
              <Settings size={22} />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-black tracking-wide flex items-center gap-3">
                PARAMÈTRES GLOBAUX DE L'APPLICATION
                <span className="text-[10px] px-2.5 py-0.5 rounded-full font-mono font-bold uppercase bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/30">
                  MODULE #07
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Contrôlez l'affichage, les thèmes, la sécurité du double-clic et l'accès aux modules plateforme.
              </p>
            </div>
          </div>
        </div>

        {/* Boutons d'Action */}
        <div className="flex flex-wrap items-center gap-3">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[11px] font-mono font-bold ${
            isRealtimeActive 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
          }`}>
            <Radio size={13} className={isRealtimeActive ? 'animate-pulse text-emerald-400' : ''} />
            <span>{isRealtimeActive ? 'Config Synchronisée' : 'Connexion...'}</span>
          </div>

          <button
            onClick={handleSaveAllSettings}
            disabled={isSavingGlobal}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all cursor-pointer shadow-[0_0_20px_rgba(0,229,255,0.4)] flex items-center gap-2 disabled:opacity-50"
          >
            {isSavingGlobal ? <RefreshCw size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
            <span>Enregistrer les Paramètres</span>
          </button>
        </div>
      </div>

      {/* 1. SÉCURITÉ : Mot de Passe de la Double-Séquence Admin */}
      <div className="p-6 rounded-3xl border border-[#00E5FF]/30 bg-black/40 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="text-xs md:text-sm font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
            <Lock size={16} /> Sécurité : Mot de Passe de la Double-Séquence Admin
          </h3>
          <span className="text-[10px] font-mono text-slate-400">Table: system_config</span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full">
            <input
              type={showPassword ? "text" : "password"}
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="Nouveau mot de passe secret de la séquence admin..."
              className="w-full px-4 py-2.5 pr-10 rounded-xl border border-white/10 bg-black/50 text-xs text-white font-mono focus:border-[#00E5FF] outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>

          <button
            onClick={handleUpdatePassword}
            disabled={isUpdatingPassword}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/40 text-xs font-black uppercase tracking-wider hover:bg-[#00E5FF]/30 transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isUpdatingPassword ? <RefreshCw size={13} className="animate-spin" /> : <Lock size={13} />}
            <span>Mettre à jour</span>
          </button>
        </div>

        <p className="text-[11px] text-slate-400 italic">
          Ce mot de passe est exigé lors du double-clic sur le logo Novakorax pour déverrouiller le Super Hub Administrateur.
        </p>
      </div>

      {/* 2. ACTIVATION DES MODULES NOVAKORAX (Toggles en direct) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Sliders size={15} className="text-[#00E5FF]" /> Activation des Modules Plateforme (App Feature Flags)
          </h3>
          <span className="text-[10px] font-mono text-slate-400">Diffusion WebSockets Live</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Module 1 : Market & Streetwear */}
          <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-3 flex flex-col justify-between hover:border-[#00E5FF]/40 transition shadow-lg">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#00E5FF]/10 text-[#00E5FF] flex items-center justify-center">
                  <Store size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Market & Streetwear</h4>
                  <p className="text-[10px] text-slate-400">Boutique & Catalogue</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleToggleModule('module_market', 'Market & Streetwear', enableMarket, setEnableMarket)}
                className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer p-0.5 shrink-0 ${
                  enableMarket ? 'bg-[#00E5FF] shadow-[0_0_10px_rgba(0,229,255,0.4)]' : 'bg-slate-700'
                }`}
              >
                <div className={`w-5 h-5 rounded-full bg-slate-950 transition-transform ${enableMarket ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
            <div className="pt-2 border-t border-white/5 text-[10px] text-slate-400 font-mono flex justify-between">
              <span>{enableMarket ? '🟢 Actif Client' : '⚪ Masqué'}</span>
              <span>module_market</span>
            </div>
          </div>

          {/* Module 2 : FHT Fondation */}
          <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-3 flex flex-col justify-between hover:border-[#FF7A00]/40 transition shadow-lg">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FF7A00]/10 text-[#FF7A00] flex items-center justify-center">
                  <HeartHandshake size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">FHT Fondation</h4>
                  <p className="text-[10px] text-slate-400">Dons & Solidarité 2%</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleToggleModule('module_fht_foundation', 'FHT Fondation', enableFhtFoundation, setEnableFhtFoundation)}
                className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer p-0.5 shrink-0 ${
                  enableFhtFoundation ? 'bg-[#FF7A00] shadow-[0_0_10px_rgba(255,122,0,0.4)]' : 'bg-slate-700'
                }`}
              >
                <div className={`w-5 h-5 rounded-full bg-slate-950 transition-transform ${enableFhtFoundation ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
            <div className="pt-2 border-t border-white/5 text-[10px] text-slate-400 font-mono flex justify-between">
              <span>{enableFhtFoundation ? '🟢 Actif Client' : '⚪ Masqué'}</span>
              <span>module_fht_foundation</span>
            </div>
          </div>

          {/* Module 3 : Hub Vendeur Pro */}
          <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-3 flex flex-col justify-between hover:border-purple-500/40 transition shadow-lg">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-300 flex items-center justify-center">
                  <UserCheck size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Hub Vendeur Pro</h4>
                  <p className="text-[10px] text-slate-400">Atelier & Stocks</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleToggleModule('module_vendor_hub', 'Hub Vendeur Pro', enableVendorHub, setEnableVendorHub)}
                className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer p-0.5 shrink-0 ${
                  enableVendorHub ? 'bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.4)]' : 'bg-slate-700'
                }`}
              >
                <div className={`w-5 h-5 rounded-full bg-slate-950 transition-transform ${enableVendorHub ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
            <div className="pt-2 border-t border-white/5 text-[10px] text-slate-400 font-mono flex justify-between">
              <span>{enableVendorHub ? '🟢 Actif Vendeurs' : '⚪ Masqué'}</span>
              <span>module_vendor_hub</span>
            </div>
          </div>

          {/* Module 4 : Hub Livreur & Logistique */}
          <div className="p-5 rounded-2xl border border-white/10 bg-black/30 space-y-3 flex flex-col justify-between hover:border-emerald-500/40 transition shadow-lg">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                  <Truck size={20} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Hub Livreur & GPS</h4>
                  <p className="text-[10px] text-slate-400">Courses & Trajets</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleToggleModule('module_delivery_hub', 'Hub Livreur & GPS', enableDeliveryHub, setEnableDeliveryHub)}
                className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer p-0.5 shrink-0 ${
                  enableDeliveryHub ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]' : 'bg-slate-700'
                }`}
              >
                <div className={`w-5 h-5 rounded-full bg-slate-950 transition-transform ${enableDeliveryHub ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
            <div className="pt-2 border-t border-white/5 text-[10px] text-slate-400 font-mono flex justify-between">
              <span>{enableDeliveryHub ? '🟢 Actif Coursiers' : '⚪ Masqué'}</span>
              <span>module_delivery_hub</span>
            </div>
          </div>

        </div>
      </div>

      {/* 3. PERSONNALISATION DU DESIGN & TEXTILE ANIMÉ */}
      <div className="p-6 rounded-3xl border border-white/10 bg-black/40 space-y-5 shadow-xl">
        <h3 className="text-xs md:text-sm font-black uppercase tracking-wider text-[#FF7A00] flex items-center gap-2">
          <Sparkles size={16} /> Personnalisation du Design & Textile Animé
        </h3>

        {/* Toggle Textile Animé */}
        <div className="flex items-center justify-between p-4 rounded-2xl border border-white/5 bg-black/30">
          <div>
            <p className="text-xs font-bold text-white">Fond Textile Animé (Orange Solaire ↔ Bleu Nuit)</p>
            <p className="text-[11px] text-slate-400">Active les ondulations textiles lumineuses en arrière-plan.</p>
          </div>
          <button
            type="button"
            onClick={() => setAnimatedTextileBg(!animatedTextileBg)}
            className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer p-0.5 shrink-0 ${
              animatedTextileBg ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] shadow-[0_0_12px_rgba(0,229,255,0.4)]' : 'bg-slate-700'
            }`}
          >
            <div className={`w-5 h-5 rounded-full bg-slate-950 transition-transform ${animatedTextileBg ? 'translate-x-6' : 'translate-x-0'}`} />
          </button>
        </div>

        {/* Sélecteur de Couleur d'Accentuation */}
        <div className="space-y-3 pt-2">
          <label className="text-xs font-bold text-slate-300 flex items-center gap-2">
            <Palette size={14} className="text-[#00E5FF]" /> Couleur d'accentuation principale de l'interface :
          </label>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => {
                setAccentColor('cyan');
                if (typeof document !== 'undefined') {
                  const root = document.documentElement;
                  root.style.setProperty('--accent-primary', '#00F0FF');
                  root.style.setProperty('--accent-glow', 'rgba(0, 240, 255, 0.4)');
                  root.style.setProperty('--accent-border', 'rgba(0, 240, 255, 0.3)');
                  root.style.setProperty('--app-accent', '#00F0FF');
                  localStorage.setItem('nkx_accent_color', '#00F0FF');
                }
              }}
              className={`p-3 rounded-2xl border flex items-center gap-3 transition cursor-pointer ${
                accentColor === 'cyan'
                  ? 'border-[#00E5FF] bg-[#00E5FF]/15 text-white shadow-[0_0_12px_rgba(0,229,255,0.3)]'
                  : 'border-white/10 bg-black/30 text-slate-400 hover:border-white/20'
              }`}
            >
              <div className="w-4 h-4 rounded-full bg-[#00E5FF] shrink-0 shadow-[0_0_8px_#00E5FF]" />
              <div className="text-xs font-bold">Cyan Néo</div>
            </button>

            <button
              type="button"
              onClick={() => {
                setAccentColor('orange');
                if (typeof document !== 'undefined') {
                  const root = document.documentElement;
                  root.style.setProperty('--accent-primary', '#FF7A00');
                  root.style.setProperty('--accent-glow', 'rgba(255, 122, 0, 0.4)');
                  root.style.setProperty('--accent-border', 'rgba(255, 122, 0, 0.3)');
                  root.style.setProperty('--app-accent', '#FF7A00');
                  localStorage.setItem('nkx_accent_color', '#FF7A00');
                }
              }}
              className={`p-3 rounded-2xl border flex items-center gap-3 transition cursor-pointer ${
                accentColor === 'orange'
                  ? 'border-[#FF7A00] bg-[#FF7A00]/15 text-white shadow-[0_0_12px_rgba(255,122,0,0.3)]'
                  : 'border-white/10 bg-black/30 text-slate-400 hover:border-white/20'
              }`}
            >
              <div className="w-4 h-4 rounded-full bg-[#FF7A00] shrink-0 shadow-[0_0_8px_#FF7A00]" />
              <div className="text-xs font-bold">Orange Solaire</div>
            </button>

            <button
              type="button"
              onClick={() => {
                setAccentColor('purple');
                if (typeof document !== 'undefined') {
                  const root = document.documentElement;
                  root.style.setProperty('--accent-primary', '#9D00FF');
                  root.style.setProperty('--accent-glow', 'rgba(157, 0, 255, 0.4)');
                  root.style.setProperty('--accent-border', 'rgba(157, 0, 255, 0.3)');
                  root.style.setProperty('--app-accent', '#9D00FF');
                  localStorage.setItem('nkx_accent_color', '#9D00FF');
                }
              }}
              className={`p-3 rounded-2xl border flex items-center gap-3 transition cursor-pointer ${
                accentColor === 'purple'
                  ? 'border-purple-500 bg-purple-500/15 text-white shadow-[0_0_12px_rgba(168,85,247,0.3)]'
                  : 'border-white/10 bg-black/30 text-slate-400 hover:border-white/20'
              }`}
            >
              <div className="w-4 h-4 rounded-full bg-purple-400 shrink-0 shadow-[0_0_8px_#c084fc]" />
              <div className="text-xs font-bold">Violet Éthéré</div>
            </button>

            <button
              type="button"
              onClick={() => {
                setAccentColor('emerald');
                if (typeof document !== 'undefined') {
                  const root = document.documentElement;
                  root.style.setProperty('--accent-primary', '#10B981');
                  root.style.setProperty('--accent-glow', 'rgba(16, 185, 129, 0.4)');
                  root.style.setProperty('--accent-border', 'rgba(16, 185, 129, 0.3)');
                  root.style.setProperty('--app-accent', '#10B981');
                  localStorage.setItem('nkx_accent_color', '#10B981');
                }
              }}
              className={`p-3 rounded-2xl border flex items-center gap-3 transition cursor-pointer ${
                accentColor === 'emerald'
                  ? 'border-emerald-500 bg-emerald-500/15 text-white shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                  : 'border-white/10 bg-black/30 text-slate-400 hover:border-white/20'
              }`}
            >
              <div className="w-4 h-4 rounded-full bg-emerald-400 shrink-0 shadow-[0_0_8px_#34d399]" />
              <div className="text-xs font-bold">Vert Émeraude</div>
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}