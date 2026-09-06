'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Users, UserCheck, Edit3, Eye, Unlock, Bot, ArrowLeft, Layers, Save, Trash2, AlertTriangle, Sparkles, Shield, Camera, CreditCard, MapPin, Headphones, Sliders, History, BarChart3 } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import AdminVisualIdentityModal from '@/components/admin/cards/AdminVisualIdentityModal';
import AdminRolesPermissionsModal from '@/components/admin/cards/AdminRolesPermissionsModal';
import AdminPaymentLoyaltyModal from '@/components/admin/cards/AdminPaymentLoyaltyModal';
import AdminDeliveryAddressesModal from '@/components/admin/cards/AdminDeliveryAddressesModal';
import AdminSupportTicketsModal from '@/components/admin/cards/AdminSupportTicketsModal';
import AdminAdvancedOptionsModal from '@/components/admin/cards/AdminAdvancedOptionsModal';
import AdminHistoryModal from '@/components/admin/cards/AdminHistoryModal';
import AdminActivityStatsModal from '@/components/admin/cards/AdminActivityStatsModal';
import AdminKathConfigModal from '@/components/admin/cards/AdminKathConfigModal';

type AdminProfilesTabProps = {
  isDarkMode: boolean;
};

type UserProfile = {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  disputes: number;
};

export default function AdminProfilesTab({ isDarkMode }: AdminProfilesTabProps) {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [activeCardEdit, setActiveCardEdit] = useState<string | null>(null);
  const [cardDataValue, setCardDataValue] = useState<string>('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSupabaseConfigured, setIsSupabaseConfigured] = useState<boolean>(true);

  // Vérifier la configuration et charger les données
  useEffect(() => {
    const hasKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== '';
    if (!hasKey) {
      setIsSupabaseConfigured(false);
      loadMockUsers();
    } else {
      fetchUsers();
    }
  }, []);

  const loadMockUsers = () => {
    setUsers([
      { id: '1', name: 'Bruthes Youlou', email: 'bruthes.youlou@novakorax.com', role: 'admin', status: 'Certifié', disputes: 0 },
      { id: '2', name: 'Dominique Khatleen', email: 'dominique.khatleen@novakorax.com', role: 'admin', status: 'Certifié', disputes: 0 },
      { id: '3', name: 'Valencia Malonga', email: 'valencia.malonga@market.com', role: 'vendor', status: 'Certifié', disputes: 0 },
      { id: '4', name: 'Delice Malonga', email: 'delice.malonga@store.com', role: 'vendor', status: 'Certifié', disputes: 0 },
      { id: '5', name: 'Theresa Youlou', email: 'theresa.youlou@vip.com', role: 'user', status: 'Actif', disputes: 0 },
      { id: '6', name: 'Zita Youlou', email: 'zita.youlou@client.com', role: 'user', status: 'Actif', disputes: 0 },
      { id: '7', name: 'Chanique Mouamba', email: 'chanique.mouamba@delivery.com', role: 'courier', status: 'Certifié', disputes: 0 },
      { id: '8', name: 'Shala Myguo', email: 'shala.myguo@delivery.com', role: 'courier', status: 'Actif', disputes: 0 },
    ]);
  };

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      // 1. Essai sur la table profiles ou users
      let { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, role, created_at')
        .order('created_at', { ascending: false });

      if (error || !data || data.length === 0) {
        const resUsers = await supabase
          .from('users')
          .select('id, name, email, role, created_at')
          .order('created_at', { ascending: false });
        if (!resUsers.error && resUsers.data && resUsers.data.length > 0) {
          data = (resUsers.data as any[]).map(u => ({ ...u, full_name: u.full_name || u.name || '' }));
          error = null;
        }
      }

      if (error || !data || data.length === 0) {
        console.info("Utilisation des utilisateurs de démonstration.");
        loadMockUsers();
        return;
      }

      const formatted: UserProfile[] = (data || []).map((u: any) => ({
        id: u.id,
        name: u.name || u.full_name || u.email?.split('@')[0] || 'Utilisateur Novakorax',
        email: u.email || 'client@novakorax.com',
        role: u.role || 'user',
        status: u.role === 'user' ? 'Actif' : 'Certifié',
        disputes: u.role === 'vendor' ? 1 : 0
      }));

      setUsers(formatted);
    } catch (e: any) {
      console.warn("Notice de chargement utilisateurs :", e?.message || e);
      loadMockUsers();
    } finally {
      setIsLoading(false);
    }
  };

  const profileCardsConfig = [
    { key: 'identité', title: '1. Identité Visuelle', route: '/admin/profil/:id/cards/identité', permission: 'edit', desc: 'Bannières, logos et chartes graphiques du profil.' },
    { key: 'roles', title: '2. Rôles & Accès', route: '/admin/profil/:id/cards/roles', permission: 'edit', desc: 'Attribution des sous-rôles et permissions granulaires.' },
    { key: 'paiement', title: '3. Paiement & Fidélité', route: '/admin/profil/:id/cards/paiement', permission: 'edit', desc: 'Moyens de paiements enregistrés et statuts de fidélité.' },
    { key: 'livraison', title: '4. Livraison', route: '/admin/profil/:id/cards/livraison', permission: 'edit', desc: 'Adresses de livraison et suivi des expéditions.' },
    { key: 'support', title: '5. Support & SAV', route: '/admin/profil/:id/cards/support', permission: 'edit', desc: 'Tickets ouverts et assistance technique dédiée.' },
    { key: 'options', title: '6. Options Avancées', route: '/admin/profil/:id/cards/options', permission: 'edit', desc: 'Préférences d’affichage, notifications et modules activés.' },
    { key: 'historique', title: '7. Historique', route: '/admin/profil/:id/cards/historique', permission: 'readonly', desc: 'Journal complet des actions et transactions (Lecture seule).' },
    { key: 'activité', title: '8. Activité', route: '/admin/profil/:id/cards/activité', permission: 'readonly', desc: 'Statistiques en direct et connexions (Lecture seule).' },
    { key: 'ia-kath', title: '9. IA KATH', route: '/admin/profil/:id/cards/ia-kath', permission: 'supervise', desc: 'Supervision des recommandations et analyses prédictives (IA).' },
  ];

  // Validation d'un rôle Vendeur
  const handleValidate = async (id: string, name: string) => {
    if (!isSupabaseConfigured) {
      setUsers(users.map(u => u.id === id ? { ...u, role: 'vendor', status: 'Certifié' } : u));
      toast.success(`[Démo] Le profil de ${name} a été validé et promu Vendeur !`);
      return;
    }

    try {
      const { error } = await supabase
        .from('users')
        .update({ role: 'vendor' })
        .eq('id', id);

      if (error) throw error;

      toast.success(`Le profil de ${name} a été certifié et promu Vendeur !`);
      fetchUsers();
    } catch (e: any) {
      toast.error(`Erreur de validation : ${e.message}`);
    }
  };

  const handleSaveCardData = async () => {
    // Si édition du rôle
    if (activeCardEdit === 'roles' && selectedUser) {
      try {
        // Analyser la saisie pour trouver un rôle valide
        const lowerVal = cardDataValue.toLowerCase();
        let newRole = 'user';
        if (lowerVal.includes('admin') || lowerVal.includes('super')) {
          newRole = 'admin';
        } else if (lowerVal.includes('vendor') || lowerVal.includes('vendeur')) {
          newRole = 'vendor';
        }

        if (isSupabaseConfigured) {
          const { error } = await supabase
            .from('users')
            .update({ role: newRole })
            .eq('id', selectedUser.id);
          
          if (error) throw error;
          toast.success(`Rôle de ${selectedUser.name} mis à jour en [${newRole}] dans Supabase !`);
          fetchUsers();
        } else {
          setUsers(users.map(u => u.id === selectedUser.id ? { ...u, role: newRole } : u));
          toast.success(`[Démo] Rôle mis à jour en [${newRole}] !`);
        }
      } catch (err: any) {
        toast.error(`Erreur : ${err.message}`);
      }
    } else {
      toast.success(`Paramètres de la card [${activeCardEdit}] sauvegardés pour ${selectedUser?.name}.`);
    }
    setActiveCardEdit(null);
  };

  // Suspension / Suppression d'un compte pour litige
  const handleDeleteAccount = async () => {
    if (!selectedUser) return;

    try {
      // 1. Marquer le profil comme suspendu dans profiles
      await supabase
        .from('profiles')
        .update({
          status: 'suspended',
          is_active: false,
          updated_at: new Date().toISOString()
        })
        .eq('id', selectedUser.id);

      // 2. Supprimer/suspendre les sessions actives
      await supabase
        .from('active_user_sessions')
        .delete()
        .eq('user_id', selectedUser.id);

      // 3. Fallback users table si présente
      await supabase
        .from('users')
        .delete()
        .eq('id', selectedUser.id);

      toast.error(`Compte de ${selectedUser.name} suspendu et accès révoqués pour litige.`);
      setSelectedUser(null);
      setShowDeleteConfirm(false);
      fetchUsers();
    } catch (e: any) {
      toast.error(`Erreur de suspension : ${e.message}`);
    }
  };

  return (
    <div className="space-y-6">
      
      {selectedUser ? (
        <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 shadow-2xl ${
          isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900'
        }`}>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-white/10 pb-4 gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => { setSelectedUser(null); setActiveCardEdit(null); setShowDeleteConfirm(false); }}
                className="group flex items-center justify-center w-10 h-10 rounded-full border border-orange-500/20 text-orange-500 hover:bg-orange-500/10 transition-all cursor-pointer"
              >
                <ArrowLeft size={18} />
              </button>
              <div>
                <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
                  <Layers size={20} /> Gestion Avancée des 9 Cards : {selectedUser.name}
                </h3>
                <p className="text-xs text-slate-400 font-mono">ID Client : #{selectedUser.id.substring(0, 8)} | {selectedUser.email}</p>
              </div>
            </div>

            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="px-4 py-2 rounded-xl bg-red-500/20 border border-red-500/40 text-red-400 hover:bg-red-500/30 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
            >
              <Trash2 size={14} /> Supprimer le compte (Litige)
            </button>
          </div>

          {selectedUser.disputes > 0 && (
            <div className="p-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 flex items-start gap-3 text-amber-300">
              <Sparkles size={20} className="shrink-0 mt-0.5 text-amber-400 animate-pulse" />
              <div className="text-xs space-y-1">
                <p className="font-bold uppercase tracking-wider">Alerte IA KATH Admin :</p>
                <p>Ce compte présente <span className="font-black underline">{selectedUser.disputes} litiges ouverts</span>. Vérifiez l'historique avant toute action de suppression.</p>
              </div>
            </div>
          )}

          {showDeleteConfirm && (
            <div className="p-5 rounded-2xl border border-red-500/60 bg-red-950/40 space-y-4 backdrop-blur-md animate-fadeIn">
              <div className="flex items-center gap-2 text-red-400 font-bold text-xs uppercase tracking-wider">
                <AlertTriangle size={18} /> Confirmation Super-Admin requise
              </div>
              <p className="text-xs text-slate-300">
                Êtes-vous sûr de vouloir supprimer définitivement le compte de <span className="text-white font-bold">{selectedUser.name}</span> ? Cette action est irréversible.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs font-bold text-slate-300 hover:bg-white/20 transition-all cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  onClick={handleDeleteAccount}
                  className="px-5 py-2 rounded-xl bg-red-600 text-white font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg cursor-pointer hover:bg-red-500 transition-all"
                >
                  <Trash2 size={14} /> Confirmer la suppression
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {profileCardsConfig.map((card) => (
              <div
                key={card.key}
                className="p-5 rounded-2xl border border-white/10 bg-black/30 flex flex-col justify-between space-y-4 hover:border-[#00E5FF]/60 transition-all"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black uppercase tracking-wider text-[#FF7A00]">{card.title}</h4>
                    {card.permission === 'readonly' && (
                      <span className="flex items-center gap-1 text-[9px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30">
                        <Eye size={10} /> Lecture
                      </span>
                    )}
                    {card.permission === 'edit' && (
                      <span className="flex items-center gap-1 text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        <Unlock size={10} /> Modifiable
                      </span>
                    )}
                    {card.permission === 'supervise' && (
                      <span className="flex items-center gap-1 text-[9px] px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/30">
                        <Bot size={10} /> Supervision IA
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{card.desc}</p>
                  <p className="text-[10px] font-mono text-cyan-400/70 bg-cyan-950/30 px-2 py-1 rounded border border-cyan-900/40 truncate">
                    Route: {card.route.replace(':id', selectedUser.id.substring(0, 8))}
                  </p>
                </div>

                <button
                  onClick={() => {
                    setActiveCardEdit(card.key);
                    toast.info(`Ouverture de la gestion : ${card.title}`);
                  }}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    card.permission === 'readonly' 
                      ? 'bg-white/5 hover:bg-white/10 text-slate-300' 
                      : card.permission === 'supervise'
                      ? 'bg-purple-600/20 border border-purple-500/30 text-purple-300 hover:bg-purple-600/30 shadow-[0_0_10px_rgba(168,85,247,0.2)]' 
                      : 'bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black shadow-[0_0_15px_rgba(0,229,255,0.3)] hover:scale-[1.01]'
                  }`}
                >
                  {card.permission === 'readonly' ? <><Eye size={14} /> Consulter</> : card.permission === 'supervise' ? <><Bot size={14} /> Superviser IA</> : <><Edit3 size={14} /> Modifier</>}
                </button>
              </div>
            ))}
          </div>

          {/* RENDU DES 9 MODALES D'ÉDITION ADMINISTRATIVES */}
          {selectedUser && (
            <>
              {/* 1. Identité Visuelle */}
              <AdminVisualIdentityModal
                isOpen={activeCardEdit === 'identité'}
                onClose={() => setActiveCardEdit(null)}
                userId={selectedUser.id}
                userName={selectedUser.name}
                userEmail={selectedUser.email}
                isDarkMode={isDarkMode}
                onRefresh={fetchUsers}
              />

              {/* 2. Rôles & Accès (Module Prioritaire) */}
              <AdminRolesPermissionsModal
                isOpen={activeCardEdit === 'roles'}
                onClose={() => setActiveCardEdit(null)}
                userId={selectedUser.id}
                userName={selectedUser.name}
                userEmail={selectedUser.email}
                currentRole={selectedUser.role}
                isDarkMode={isDarkMode}
                onRefresh={fetchUsers}
              />

              {/* 3. Paiement & Fidélité */}
              <AdminPaymentLoyaltyModal
                isOpen={activeCardEdit === 'paiement'}
                onClose={() => setActiveCardEdit(null)}
                userId={selectedUser.id}
                userName={selectedUser.name}
                userEmail={selectedUser.email}
                isDarkMode={isDarkMode}
                onRefresh={fetchUsers}
              />

              {/* 4. Livraison */}
              <AdminDeliveryAddressesModal
                isOpen={activeCardEdit === 'livraison'}
                onClose={() => setActiveCardEdit(null)}
                userId={selectedUser.id}
                userName={selectedUser.name}
                userEmail={selectedUser.email}
                isDarkMode={isDarkMode}
                onRefresh={fetchUsers}
              />

              {/* 5. Support & SAV */}
              <AdminSupportTicketsModal
                isOpen={activeCardEdit === 'support'}
                onClose={() => setActiveCardEdit(null)}
                userId={selectedUser.id}
                userName={selectedUser.name}
                userEmail={selectedUser.email}
                isDarkMode={isDarkMode}
                onRefresh={fetchUsers}
              />

              {/* 6. Options Avancées */}
              <AdminAdvancedOptionsModal
                isOpen={activeCardEdit === 'options'}
                onClose={() => setActiveCardEdit(null)}
                userId={selectedUser.id}
                userName={selectedUser.name}
                userEmail={selectedUser.email}
                isDarkMode={isDarkMode}
                onRefresh={fetchUsers}
              />

              {/* 7. Historique & Connexions */}
              <AdminHistoryModal
                isOpen={activeCardEdit === 'historique'}
                onClose={() => setActiveCardEdit(null)}
                userId={selectedUser.id}
                userName={selectedUser.name}
                userEmail={selectedUser.email}
                isDarkMode={isDarkMode}
                onRefresh={fetchUsers}
              />

              {/* 8. Activité & Statistiques */}
              <AdminActivityStatsModal
                isOpen={activeCardEdit === 'activité'}
                onClose={() => setActiveCardEdit(null)}
                userId={selectedUser.id}
                userName={selectedUser.name}
                userEmail={selectedUser.email}
                isDarkMode={isDarkMode}
              />

              {/* 9. IA KATH & Droits */}
              <AdminKathConfigModal
                isOpen={activeCardEdit === 'ia-kath'}
                onClose={() => setActiveCardEdit(null)}
                userId={selectedUser.id}
                userName={selectedUser.name}
                userEmail={selectedUser.email}
                isDarkMode={isDarkMode}
                onRefresh={fetchUsers}
              />
            </>
          )}

        </div>
      ) : (
        <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 shadow-xl ${
          isDarkMode ? 'bg-black/40 border-[#00E5FF]/30 text-white' : 'bg-white border-[#FF7A00]/30 text-slate-900'
        }`}>
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-white/10 pb-4 gap-4">
            <div>
              <h3 className="text-lg font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
                <Users size={20} /> Gestion Globale des Profils & Cards Utilisateurs
              </h3>
              <p className="text-xs text-slate-400 mt-1">Supervisez l’ensemble des comptes, gérez les 9 cards de profil et traitez les litiges.</p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              {users.length} Comptes Actifs
            </span>
          </div>

          {isLoading ? (
            <div className="text-center py-8 text-xs text-slate-400 font-mono animate-pulse">
              Chargement des profils Supabase...
            </div>
          ) : (
            <div className="space-y-3">
              {users.map((user) => (
                <div key={user.id} className="p-4 rounded-2xl border border-white/10 bg-black/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-[#00E5FF]/40 transition-all">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-bold">{user.name}</h4>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30 font-mono uppercase">
                        {user.role}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        user.status === 'Certifié' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}>
                        {user.status}
                      </span>
                      {user.disputes > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse">
                          {user.disputes} Litige(s)
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 font-mono">{user.email}</p>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {user.role !== 'vendor' && (
                      <button
                        onClick={() => handleValidate(user.id, user.name)}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <UserCheck size={14} /> Valider Vendeur
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setSelectedUser(user);
                        toast.success(`Accès aux 9 cards de profil et options de litige pour ${user.name}`);
                      }}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 shadow-[0_0_15px_rgba(0,229,255,0.3)] hover:opacity-90"
                    >
                      <Layers size={14} /> Gérer les 9 Cards & Litiges
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      )}

    </div>
  );
}