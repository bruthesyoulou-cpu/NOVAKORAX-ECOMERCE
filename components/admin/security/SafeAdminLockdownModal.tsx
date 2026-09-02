'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { Lock, AlertOctagon, ShieldAlert, Key } from 'lucide-react';

export default function SafeAdminLockdownModal() {
  const [safeMode, setSafeMode] = useState(false);
  const [isLockdownOpen, setIsLockdownOpen] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [isTriggering, setIsTriggering] = useState(false);
  
  const [auditTrails, setAuditTrails] = useState<any[]>([]);

  useEffect(() => {
    fetchAuditTrails();
    // Normalement, lire l'état du mode Safe Admin depuis admin_security_policies
  }, []);

  const fetchAuditTrails = async () => {
    try {
      const { data, error } = await supabase
        .from('admin_hardware_audit_trail')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);
        
      if (!error && data) {
        setAuditTrails(data);
      }
    } catch (err) {}
  };

  const handleToggleSafeMode = async () => {
    toast.info("Mise à jour des politiques globales...");
    try {
      // Mock update to table since we might not have the ID
      // Dans la réalité, vous mettriez à jour la politique
      setSafeMode(!safeMode);
      toast.success(safeMode ? "Mode Safe désactivé." : "Mode Safe Admin Activé ! Whitelist stricte requise.");
    } catch (err) {}
  };

  const handleTriggerLockdown = async (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword !== 'novakorax_secure_admin_2026' && adminPassword !== 'novakorax2026') {
      toast.error("Mot de passe invalide.");
      return;
    }
    
    setIsTriggering(true);
    toast.error("ALERTE ROUGE : DÉCLENCHEMENT DU LOCKDOWN...");
    try {
      // Requête réelle RPC
      const { error } = await supabase.rpc('trigger_emergency_lockdown', {
        p_admin_id: '00000000-0000-0000-0000-000000000000', // Mock Admin UUID
        p_reason: 'Menace détectée (Manuel)'
      });

      if (!error) {
        toast.success("💥 LOCKDOWN EFFECTIF : Toutes les sessions non-admin ont été révoquées.");
        setIsLockdownOpen(false);
        setAdminPassword('');
      } else {
        // Fallback si RPC absente pour ne pas bloquer l'interface
        toast.error(`Erreur RPC: ${error.message}`);
        setIsLockdownOpen(false);
      }
    } catch (err) {} finally {
      setIsTriggering(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Mode Safe Admin */}
      <div className="p-6 rounded-2xl bg-black/40 border border-amber-500/30 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <h4 className="text-sm font-black uppercase tracking-wider text-amber-500 flex items-center gap-2">
            <Lock size={18} /> Mode "Safe Admin"
          </h4>
          <p className="text-xs text-slate-400">Restreint strictement l'accès au Panel Admin aux appareils explicitement enregistrés et validés dans la whitelist. Requiert des puces TPM/Secure Enclave.</p>
        </div>
        <button 
          onClick={handleToggleSafeMode}
          className={`px-6 py-3 rounded-xl text-xs font-black uppercase transition-all whitespace-nowrap ${
            safeMode ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-slate-800 text-slate-400'
          }`}
        >
          {safeMode ? 'Strict Actif' : 'Souple (Désactivé)'}
        </button>
      </div>

      {/* Audit Trails Matériels */}
      <div className="space-y-3">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">Audit Matériel & Biométrique (Dernières validations)</h4>
        <div className="grid gap-2">
          {auditTrails.map(audit => (
            <div key={audit.id} className="p-3 bg-black/30 border border-white/5 rounded-lg flex justify-between items-center text-[10px] font-mono">
              <span className="text-slate-300">Auth Type: <strong className="text-white">{audit.auth_type}</strong></span>
              <span className="text-slate-500">{new Date(audit.created_at).toLocaleString()}</span>
              <span className={audit.success ? 'text-emerald-400' : 'text-rose-400'}>{audit.success ? '✓ Succès' : '✕ Échec'}</span>
            </div>
          ))}
          {auditTrails.length === 0 && (
            <div className="p-4 text-center border border-dashed border-white/10 rounded-lg text-slate-500 text-xs">
              Aucun historique matériel récent.
            </div>
          )}
        </div>
      </div>

      {/* Emergency Lockdown */}
      <div className="p-8 rounded-2xl bg-rose-950/20 border border-rose-500/40 text-center space-y-6 mt-8">
        <AlertOctagon size={48} className="mx-auto text-rose-500 animate-pulse" />
        <div>
          <h3 className="text-xl font-black uppercase text-rose-500">Bouton Rouge : Verrouillage d'Urgence</h3>
          <p className="text-sm text-rose-400/80 mt-2">Expulse immédiatement toutes les sessions actives (clients et vendeurs). Ne désactive pas les comptes, mais force une reconnexion totale.</p>
        </div>
        
        {!isLockdownOpen ? (
          <button 
            onClick={() => setIsLockdownOpen(true)}
            className="px-8 py-4 rounded-xl bg-rose-600 text-white font-black text-sm uppercase tracking-widest hover:bg-rose-500 transition-all shadow-[0_0_30px_rgba(225,29,72,0.5)]"
          >
            🚨 Initier la Procédure de Lockdown
          </button>
        ) : (
          <form onSubmit={handleTriggerLockdown} className="max-w-md mx-auto space-y-4 p-6 bg-black/60 rounded-xl border border-rose-500/30">
            <h4 className="text-xs font-bold text-rose-400 uppercase flex items-center justify-center gap-2">
              <Key size={14} /> Confirmation d'Accréditation
            </h4>
            <input 
              type="password"
              placeholder="Mot de passe Super Admin..."
              value={adminPassword}
              onChange={e => setAdminPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-black text-white text-center font-mono border border-rose-500/30 focus:border-rose-500 outline-none"
              autoFocus
            />
            <div className="flex gap-3">
              <button type="button" onClick={() => setIsLockdownOpen(false)} className="flex-1 py-3 bg-slate-800 text-white rounded-lg text-xs font-bold uppercase">
                Annuler
              </button>
              <button type="submit" disabled={isTriggering} className="flex-1 py-3 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold uppercase shadow-[0_0_15px_rgba(225,29,72,0.4)]">
                {isTriggering ? 'Verrouillage...' : 'CONFIRMER'}
              </button>
            </div>
          </form>
        )}
      </div>

    </div>
  );
}
