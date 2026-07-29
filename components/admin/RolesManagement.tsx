'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Shield, UserPlus, CheckCircle, Lock, Unlock, Trash2, Edit3 } from "lucide-react";

type RolesManagementProps = {
  isDarkMode: boolean;
};

type RoleItem = {
  id: string;
  name: string;
  level: string;
  permissions: {
    users: boolean;
    vendors: boolean;
    finance: boolean;
    settings: boolean;
  };
};

export default function RolesManagement({ isDarkMode }: RolesManagementProps) {
  const [isLocked, setIsLocked] = useState<boolean>(true);
  const [roles, setRoles] = useState<RoleItem[]>([
    { id: '1', name: 'Superviseur Général', level: 'Niveau 2', permissions: { users: true, vendors: true, finance: true, settings: false } },
    { id: '2', name: 'Modérateur Marketplace', level: 'Niveau 1', permissions: { users: true, vendors: true, finance: false, settings: false } },
    { id: '3', name: 'Support Technique FHT', level: 'Niveau 1', permissions: { users: true, vendors: false, finance: false, settings: false } },
  ]);

  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleLevel, setNewRoleLevel] = useState('Niveau 1');

  const handlePermissionToggle = (roleId: string, permKey: keyof RoleItem['permissions']) => {
    if (isLocked) return;
    setRoles(roles.map(r => {
      if (r.id === roleId) {
        return {
          ...r,
          permissions: { ...r.permissions, [permKey]: !r.permissions[permKey] }
        };
      }
      return r;
    }));
    toast.success("Permissions mises à jour en direct !");
  };

  const handleAddRole = () => {
    if (!newRoleName.trim()) {
      toast.error("Veuillez saisir un nom de rôle valide.");
      return;
    }
    const newRole: RoleItem = {
      id: Date.now().toString(),
      name: newRoleName,
      level: newRoleLevel,
      permissions: { users: true, vendors: false, finance: false, settings: false }
    };
    setRoles([...roles, newRole]);
    setNewRoleName('');
    toast.success(`Nouveau rôle "${newRoleName}" créé avec succès !`);
  };

  const handleDeleteRole = (id: string) => {
    if (isLocked) return;
    setRoles(roles.filter(r => r.id !== id));
    toast.info("Rôle supprimé du système.");
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl animate-fadeIn shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0A1F44]/80 border-[#00E5FF]/30 text-white shadow-black/60' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900 shadow-slate-300'
    }`}>
      
      {/* En-tête du module */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-orange-900/50 pb-6">
        <div>
          <h2 className="text-xl font-bold tracking-widest text-orange-500 flex items-center gap-2">
            <Shield size={20} className="text-[#00E5FF]" /> GESTION DES RÔLES & PERMISSIONS
          </h2>
          <p className="text-xs text-slate-400 mt-1">Créez des sous-rôles et attribuez dynamiquement les accès administratifs.</p>
        </div>

        <button
          onClick={() => {
            setIsLocked(!isLocked);
            toast.info(isLocked ? "Mode édition des rôles déverrouillé." : "Permissions verrouillées.");
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-bold transition-all duration-300 cursor-pointer shadow-lg ${
            isLocked 
              ? 'border-white/10 bg-black/40 text-slate-300 hover:border-[#00E5FF] hover:text-[#00E5FF]' 
              : 'border-[#FF7A00] bg-[#FF7A00]/20 text-[#FF7A00] shadow-[0_0_15px_rgba(255,122,0,0.4)] animate-pulse'
          }`}
        >
          {isLocked ? <Lock size={14} /> : <Unlock size={14} />}
          <span>{isLocked ? "Déverrouiller l'édition" : "Verrouillé"}</span>
        </button>
      </div>

      {/* Création d'un nouveau rôle (Actif uniquement si déverrouillé) */}
      {!isLocked && (
        <div className="p-4 rounded-2xl border border-[#00E5FF]/30 bg-black/30 space-y-3 animate-fadeIn">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#00E5FF] flex items-center gap-1.5">
            <UserPlus size={14} /> Créer un nouveau sous-rôle
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              placeholder="Nom du rôle (ex: Superviseur Stock)"
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
              className="px-3 py-2 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-[#00E5FF] outline-none"
            />
            <select
              value={newRoleLevel}
              onChange={(e) => setNewRoleLevel(e.target.value)}
              className="px-3 py-2 rounded-xl border border-white/10 bg-black/40 text-xs text-white focus:border-[#00E5FF] outline-none cursor-pointer"
            >
              <option value="Niveau 1" className="bg-slate-900">Niveau 1 (Standard)</option>
              <option value="Niveau 2" className="bg-slate-900">Niveau 2 (Avancé)</option>
              <option value="Niveau 3" className="bg-slate-900">Niveau 3 (Expert)</option>
            </select>
            <button
              onClick={handleAddRole}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.3)]"
            >
              Ajouter le rôle
            </button>
          </div>
        </div>
      )}

      {/* Liste des rôles et matrice des permissions */}
      <div className="space-y-4">
        {roles.map((role) => (
          <div key={role.id} className="p-5 rounded-2xl border border-white/10 bg-black/20 space-y-4 hover:border-orange-500/40 transition-all">
            <div className="flex justify-between items-center">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-white">{role.name}</h4>
                  <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/30">
                    {role.level}
                  </span>
                </div>
              </div>
              {!isLocked && (
                <button
                  onClick={() => handleDeleteRole(role.id)}
                  className="p-2 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-all cursor-pointer"
                  title="Supprimer ce rôle"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>

            {/* Grille dynamique des permissions */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/5">
              {[
                { key: 'users', label: 'Gestion Utilisateurs' },
                { key: 'vendors', label: 'Hub Vendeurs' },
                { key: 'finance', label: 'Finances & Paiements' },
                { key: 'settings', label: 'Paramètres Globaux' },
              ].map((perm) => (
                <label
                  key={perm.key}
                  className={`flex items-center space-x-2 p-2.5 rounded-xl border text-[11px] transition-all ${
                    role.permissions[perm.key as keyof RoleItem['permissions']]
                      ? 'border-[#00E5FF]/40 bg-[#00E5FF]/10 text-white font-semibold'
                      : 'border-white/5 bg-black/30 text-slate-400'
                  } ${isLocked ? 'cursor-default' : 'cursor-pointer hover:border-white/30'}`}
                >
                  <input
                    type="checkbox"
                    disabled={isLocked}
                    checked={role.permissions[perm.key as keyof RoleItem['permissions']]}
                    onChange={() => handlePermissionToggle(role.id, perm.key as keyof RoleItem['permissions'])}
                    className="accent-[#00E5FF] cursor-pointer"
                  />
                  <span className="truncate">{perm.label}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}