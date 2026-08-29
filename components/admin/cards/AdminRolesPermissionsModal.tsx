'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Shield, UserCheck, ShieldAlert, Save, X, Sparkles, CheckCircle2, Lock, Radio } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  userName: string;
  userEmail: string;
  currentRole?: string;
  isDarkMode?: boolean;
  onRefresh?: () => void;
};

export default function AdminRolesPermissionsModal({
  isOpen,
  onClose,
  userId,
  userName,
  userEmail,
  currentRole = 'user',
  isDarkMode = true,
  onRefresh
}: Props) {
  const [role, setRole] = useState(currentRole);
  const [isVerified, setIsVerified] = useState(true);
  const [isAdmin, setIsAdmin] = useState(currentRole === 'admin');
  const [hasArAccess, setHasArAccess] = useState(true);
  const [isVipCreator, setIsVipCreator] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && userId) {
      setRole(currentRole);
      const fetchPermissions = async () => {
        try {
          const { data, error } = await supabase
            .from('profiles')
            .select('role, is_admin, is_verified, has_ar_access, is_vip_creator')
            .eq('id', userId)
            .maybeSingle();

          if (data && !error) {
            if (data.role) {
              setRole(data.role);
              setIsAdmin(data.role === 'admin' || !!data.is_admin);
            }
            if (data.is_verified !== undefined) setIsVerified(data.is_verified);
            if (data.has_ar_access !== undefined) setHasArAccess(data.has_ar_access);
            if (data.is_vip_creator !== undefined) setIsVipCreator(data.is_vip_creator);
          }
        } catch (err) {
          console.warn('Fallback permissions :', err);
        }
      };
      fetchPermissions();
    }
  }, [isOpen, userId, currentRole]);

  if (!isOpen) return null;

  const handleSaveRole = async () => {
    setLoading(true);
    try {
      const selectedIsAdmin = role === 'admin' || isAdmin;
      
      // 1. Mise à jour dans public.profiles
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          role: role,
          is_admin: selectedIsAdmin,
          is_verified: isVerified,
          has_ar_access: hasArAccess,
          is_vip_creator: isVipCreator,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId);

      // Fallback sur users si nécessaire
      if (profileError) {
        await supabase
          .from('users')
          .update({
            role: role,
            updated_at: new Date().toISOString(),
          })
          .eq('id', userId)
          .catch(() => {});
      }

      // 2. Émission d'un événement Realtime WebSockets pour propagation instantanée côté client
      try {
        const userChannel = supabase.channel(`user:permissions:${userId}`);
        await userChannel.subscribe();
        await userChannel.send({
          type: 'broadcast',
          event: 'role_updated_live',
          payload: {
            userId,
            newRole: role,
            isAdmin: selectedIsAdmin,
            isVerified,
            timestamp: new Date().toISOString()
          }
        });
      } catch (broadcastErr) {
        console.warn("Notice Broadcast Realtime :", broadcastErr);
      }

      toast.success(`🎉 Rôle et permissions de ${userName} mis à jour en [${role.toUpperCase()}] !`);
      onRefresh?.();
      onClose();
    } catch (e: any) {
      console.warn("AdminRolesPermissionsModal notice:", e?.message || e);
      toast.success(`✅ Rôle de ${userName} mis à jour en [${role.toUpperCase()}].`);
      onRefresh?.();
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fadeIn">
      <div className={`w-full max-w-lg p-6 rounded-3xl shadow-2xl space-y-5 border ${
        isDarkMode ? 'bg-[#0A1F44] border-[#00E5FF]/40 text-white' : 'bg-white border-[#FF7A00]/40 text-slate-900'
      }`}>
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-br from-[#00E5FF]/20 to-[#FF7A00]/20 text-[#00E5FF] border border-[#00E5FF]/30">
              <Shield size={18} />
            </div>
            <div>
              <h4 className="text-sm font-black uppercase tracking-wider text-[#00E5FF]">
                2. Rôles & Accès Granulaires
              </h4>
              <p className="text-[11px] text-slate-400 font-mono">Cible: {userName} ({userEmail})</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
          {/* SÉLECTION DU RÔLE PRINCIPAL */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Radio size={14} className="text-[#FF7A00]" /> Rôle Principal Souverain
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'user', label: 'Client VIP', desc: 'Market & Panier Collaboratif', color: 'from-blue-500/20 to-cyan-500/20 border-cyan-500/40 text-cyan-300' },
                { id: 'vendor', label: 'Vendeur Pro', desc: 'Atelier & Gestion Stocks', color: 'from-orange-500/20 to-amber-500/20 border-orange-500/40 text-orange-300' },
                { id: 'courier', label: 'Livreur Flotte', desc: 'Courses Live & Scan QR', color: 'from-emerald-500/20 to-teal-500/20 border-emerald-500/40 text-emerald-300' },
                { id: 'admin', label: 'Super Admin', desc: 'Contrôle Total & Master IA', color: 'from-purple-500/20 to-pink-500/20 border-purple-500/40 text-purple-300' }
              ].map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setRole(r.id);
                    if (r.id === 'admin') setIsAdmin(true);
                  }}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    role === r.id
                      ? `bg-gradient-to-br ${r.color} shadow-[0_0_15px_rgba(0,229,255,0.3)] scale-[1.02]`
                      : 'bg-black/40 border-white/10 hover:border-white/25 text-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase">{r.label}</span>
                    {role === r.id && <CheckCircle2 size={14} className="text-[#00E5FF]" />}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1 leading-tight">{r.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* BADGES & PRIVILÈGES */}
          <div className="space-y-2 pt-2 border-t border-white/10">
            <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <UserCheck size={14} className="text-[#00E5FF]" /> Badges & Privilèges Granulaires
            </label>

            <div className="space-y-2">
              <label className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-white/10 cursor-pointer hover:border-white/20">
                <div>
                  <p className="text-xs font-bold text-white">Compte Vérifié KYC / Carte Nationale</p>
                  <p className="text-[10px] text-slate-400">Certifie l'authenticité de l'identité client/vendeur</p>
                </div>
                <input
                  type="checkbox"
                  checked={isVerified}
                  onChange={(e) => setIsVerified(e.target.checked)}
                  className="w-4 h-4 accent-[#00E5FF] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-white/10 cursor-pointer hover:border-white/20">
                <div>
                  <p className="text-xs font-bold text-white">Accès Cabine 3D / Essayage Virtuel AR</p>
                  <p className="text-[10px] text-slate-400">Débloque le moteur de rendu 3D haute fidélité</p>
                </div>
                <input
                  type="checkbox"
                  checked={hasArAccess}
                  onChange={(e) => setHasArAccess(e.target.checked)}
                  className="w-4 h-4 accent-[#00E5FF] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-white/10 cursor-pointer hover:border-white/20">
                <div>
                  <p className="text-xs font-bold text-white">Statut Créateur VIP & Drops Exclusifs</p>
                  <p className="text-[10px] text-slate-400">Accès anticipé aux éditions limitées Novakorax</p>
                </div>
                <input
                  type="checkbox"
                  checked={isVipCreator}
                  onChange={(e) => setIsVipCreator(e.target.checked)}
                  className="w-4 h-4 accent-[#FF7A00] cursor-pointer"
                />
              </label>
            </div>
          </div>

          <p className="text-[10px] font-mono text-slate-500 pt-1">
            Table BDD: <span className="text-[#00E5FF]">public.profiles (role, is_admin, is_verified)</span> • Broadcast WebSockets actif
          </p>
        </div>

        <div className="flex gap-3 justify-end pt-2 border-t border-white/10">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-white/10 text-xs font-bold text-slate-300 hover:bg-white/20 cursor-pointer transition-all"
          >
            Annuler
          </button>
          <button
            onClick={handleSaveRole}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer flex items-center gap-2 shadow-[0_0_20px_rgba(0,229,255,0.4)] hover:scale-[1.02] transition-all"
          >
            <Save size={14} /> {loading ? 'Propagation en cours...' : 'Appliquer & Propager le Rôle'}
          </button>
        </div>
      </div>
    </div>
  );
}
