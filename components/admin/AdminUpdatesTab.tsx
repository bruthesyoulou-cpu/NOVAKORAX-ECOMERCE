'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { RefreshCw, Cpu, Shield, Sparkles, CheckCircle2, AlertTriangle, Layers, Clock, RotateCcw, Send, Download, Package } from 'lucide-react';
import IconGallery from '@/components/ui/icons/IconGallery';
import Link from 'next/link';
import FeatureFlagsGrid from '@/components/admin/FeatureFlagsGrid';

type AdminUpdatesTabProps = {
  isDarkMode: boolean;
};

export default function AdminUpdatesTab({ isDarkMode }: AdminUpdatesTabProps) {
  const [currentVersion, setCurrentVersion] = useState('v2.4.0');
  const [isInstalling, setIsInstalling] = useState(false);
  const [activeAdminSubTab, setActiveAdminSubTab] = useState<'updates' | 'group-buying' | 'raffles' | 'icons'>('updates');

  // Paramètres Achat Groupé
  const [groupBuyTarget, setGroupBuyTarget] = useState('5');
  const [groupBuyDiscount, setGroupBuyDiscount] = useState('15');
  const [groupBuyFhtMultiplier, setGroupBuyFhtMultiplier] = useState('2.0');

  // Paramètres Raffles
  const [raffleScore, setRaffleScore] = useState('600');
  const [raffleItem, setRaffleItem] = useState("Veste Cyberpunk Collector FHT #001");
  const [raffleTickets, setRaffleTickets] = useState('100');

  // Liste des composants individuels et cards isolées gérables par l'IA Master
  const [componentsList, setComponentsList] = useState([
    {
      id: 'CMP-01',
      name: 'Card Paiement & Fidélité',
      type: 'Composant / Card',
      version: 'v2.4.1-pay',
      status: 'Mise à jour isolée disponible',
      compatibility: '100%',
    },
    {
      id: 'CMP-02',
      name: 'Card Market (Novakorax Store)',
      type: 'Composant / Card',
      version: 'v1.9.6-market',
      status: 'Mise à jour isolée disponible',
      compatibility: '100%',
    },
    {
      id: 'CMP-03',
      name: 'Card FHT (Heaven Terrence Foundation)',
      type: 'Composant / Card',
      version: 'v1.2.1-fht',
      status: 'À jour',
      compatibility: '100%',
    },
    {
      id: 'CMP-04',
      name: 'Hub Vendeur & Logistique',
      type: 'Module / Card',
      version: 'v2.1.0-vendor',
      status: 'Mise à jour isolée disponible',
      compatibility: '99.9%',
    },
  ]);

  const [updates, setUpdates] = useState([
    {
      id: 'UPD-2026-01',
      target: 'Globale (Toute l’application & Noyau)',
      version: 'v2.4.0',
      status: 'Prêt au déploiement',
      compatibility: '99.8% (Vérifié par IA Sécurité)',
      scheduledTime: 'Immédiat',
    },
  ]);

  const [selectedTarget, setSelectedTarget] = useState<string>('Globale');
  const [targetVersion, setTargetVersion] = useState<string>('v2.4.1');
  const [scheduleMode, setScheduleMode] = useState<string>('Immédiat');

  // Mise à jour isolée d'un composant ou d'une card spécifique sans toucher à tout l'app
  const handleUpdateComponent = (compName: string, compVersion: string) => {
    toast.success(`IA Master : Composant [${compName}] mis à jour vers la version [${compVersion}] avec succès sans impacter le reste de l'app !`);
    setComponentsList(componentsList.map(c => c.name === compName ? { ...c, status: 'À jour (Isolé)' } : c));
  };

  // Installation de la mise à jour globale du noyau
  const handleInstallMainUpdate = () => {
    setIsInstalling(true);
    toast.info("IA Master HEAVEN TERRENCE : Déploiement global de la version v2.4.1 en cours...");
    
    setTimeout(() => {
      setIsInstalling(false);
      setCurrentVersion('v2.4.1');
      toast.success("Mise à jour globale du noyau installée avec succès !");
    }, 1500);
  };

  const handleDeployUpdate = (target: string, version: string) => {
    toast.success(`Déploiement de la version [${version}] appliqué avec succès sur la cible : [${target}].`);
    setUpdates(updates.map(u => u.target.toLowerCase().includes(target.toLowerCase()) || target === 'Globale' ? { ...u, version, status: 'Déployé & Actif' } : u));
  };

  const handleRollback = (id: string, target: string) => {
    toast.error(`Rollback de sécurité exécuté : Retour à la version stable précédente pour [${target}].`);
    setCurrentVersion('v2.4.0');
    setUpdates(updates.map(u => u.id === id ? { ...u, status: 'Version Précédente (Rollback)' } : u));
  };

  return (
    <div className="space-y-6">
      
      {/* En-tête du module de déploiement IA Master */}
      <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl space-y-6 shadow-2xl ${
        isDarkMode ? 'bg-[#0A1F44]/90 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900'
      }`}>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/10 pb-4 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#00E5FF] to-[#FF7A00] flex items-center justify-center text-slate-950 shadow-[0_0_20px_rgba(0,229,255,0.4)]">
              <RefreshCw size={24} className={isInstalling ? "animate-spin" : ""} />
            </div>
            <div>
              <h3 className="text-xl font-black uppercase tracking-widest text-[#00E5FF] flex items-center gap-2">
                Gestionnaire de Mises à Jour & Campagnes Novakorax
              </h3>
              <p className="text-xs text-slate-400">
                Supervision des mises à jour du noyau, achats groupés dégressifs et tirages au sort (Raffles Anti-Bots).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveAdminSubTab('updates')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeAdminSubTab === 'updates' ? 'bg-[#00E5FF] text-slate-950 font-black shadow-md' : 'bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              Mises à Jour Noyau
            </button>
            <button
              onClick={() => setActiveAdminSubTab('group-buying')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeAdminSubTab === 'group-buying' ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-black shadow-md' : 'bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              👥 Achat Groupé
            </button>
            <button
              onClick={() => setActiveAdminSubTab('raffles')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeAdminSubTab === 'raffles' ? 'bg-gradient-to-r from-purple-500 to-[#FF7A00] text-slate-950 font-black shadow-md' : 'bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              🎲 Raffles Anti-Bots
            </button>
            <button
              onClick={() => setActiveAdminSubTab('icons')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeAdminSubTab === 'icons' ? 'bg-gradient-to-r from-amber-400 to-[#FF7A00] text-slate-950 font-black shadow-md' : 'bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              🎨 Galerie d'Icônes
            </button>
          </div>
        </div>

        {activeAdminSubTab === 'group-buying' ? (
          /* Innovation 2 Admin : Paramétrage Achat Groupé Dégressif */
          <div className="space-y-6 animate-fadeIn">
            <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-black uppercase text-cyan-300">👥 Paramétrage des Seuils d'Achat Groupé</h4>
                <p className="text-[11px] text-slate-300">Définit les règles de dégressivité tarifaire et le multiplicateur de dons à la Fondation FHT.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
                <label className="text-xs font-bold text-slate-300 block">Seuil d'amis requis</label>
                <input
                  type="number"
                  value={groupBuyTarget}
                  onChange={(e) => setGroupBuyTarget(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-cyan-400 font-mono"
                />
                <span className="text-[10px] text-slate-500">Par défaut : 5 co-acheteurs</span>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
                <label className="text-xs font-bold text-slate-300 block">Remise dégressive (%)</label>
                <input
                  type="number"
                  value={groupBuyDiscount}
                  onChange={(e) => setGroupBuyDiscount(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-cyan-400 font-mono"
                />
                <span className="text-[10px] text-slate-500">Appliquée dès que le seuil est atteint (-15%)</span>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
                <label className="text-xs font-bold text-slate-300 block">Multiplicateur Don FHT</label>
                <input
                  type="number"
                  step="0.5"
                  value={groupBuyFhtMultiplier}
                  onChange={(e) => setGroupBuyFhtMultiplier(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-cyan-400 font-mono"
                />
                <span className="text-[10px] text-slate-500">Ex: 2.0x reversé automatiquement</span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => toast.success("Paramètres d'achat groupé enregistrés et synchronisés sur les paniers partagés !")}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 shadow-md cursor-pointer"
              >
                Enregistrer la Configuration
              </button>
            </div>
          </div>
        ) : activeAdminSubTab === 'raffles' ? (
          /* Innovation 4 Admin : Paramétrage des Raffles Anti-Bots */
          <div className="space-y-6 animate-fadeIn">
            <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-black uppercase text-purple-300">🎲 Configuration des Tirages au Sort (Raffles VRF)</h4>
                <p className="text-[11px] text-slate-300">Protège les pièces limitées des robots d'achat via le Korax Score et un tirage certifié.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
                <label className="text-xs font-bold text-slate-300 block">Article Collector</label>
                <input
                  type="text"
                  value={raffleItem}
                  onChange={(e) => setRaffleItem(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-purple-400"
                />
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
                <label className="text-xs font-bold text-slate-300 block">Korax Score Minimal</label>
                <input
                  type="number"
                  value={raffleScore}
                  onChange={(e) => setRaffleScore(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-purple-400 font-mono"
                />
                <span className="text-[10px] text-slate-500">Ex: 600 pts (Filtre anti-bots)</span>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
                <label className="text-xs font-bold text-slate-300 block">Nombre Total de Tickets</label>
                <input
                  type="number"
                  value={raffleTickets}
                  onChange={(e) => setRaffleTickets(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none focus:border-purple-400 font-mono"
                />
                <span className="text-[10px] text-slate-500">Édition limitée</span>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => toast.success("🎲 Tirage VRF exécuté ! Le gagnant légitime a été sélectionné de manière aléatoire et certifiée.")}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 shadow-md cursor-pointer"
              >
                Déclencher le Tirage VRF
              </button>
            </div>
          </div>
        ) : activeAdminSubTab === 'icons' ? (
          <div className="animate-fadeIn">
            <IconGallery />
          </div>
        ) : (
          /* Vue standard de déploiement de version */
          <div className="space-y-6 animate-fadeIn">
            {/* Raccourci vers le Super Hub Admin de publication */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-orange-500/20 via-purple-500/10 to-transparent border border-orange-500/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h4 className="text-sm font-black uppercase text-white">🚀 Centre de Commandement Super Hub Admin</h4>
                <p className="text-xs text-slate-400 mt-0.5">Accédez aux modules avancés de gestion de versions, événements & drops VIP et Feature Flags.</p>
              </div>
              <div className="flex gap-2">
                <Link
                  href="/admin/super-hub/releases"
                  className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-slate-950 font-black text-xs uppercase transition-all shadow-md"
                >
                  Versions & Builds
                </Link>
                <Link
                  href="/admin/super-hub/events-media"
                  className="px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-500 text-slate-950 font-black text-xs uppercase transition-all shadow-md"
                >
                  Drops VIP & Médias
                </Link>
              </div>
            </div>

            {/* Bloc 1 : Version Actuelle et MAJ Globale */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl border border-white/10 bg-black/30 flex justify-between items-center">
                <div>
                  <span className="text-xs text-slate-400">Version Actuelle du Noyau</span>
                  <h3 className="text-sm font-bold text-emerald-400 font-mono mt-0.5">
                    {currentVersion} <span className="text-slate-300 font-normal">(Stable & Sécurisé)</span>
                  </h3>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <CheckCircle2 size={14} /> {currentVersion === 'v2.4.1' ? 'À jour' : 'Stable'}
                </span>
              </div>

              <div className="p-5 rounded-2xl border border-cyan-500/30 bg-cyan-950/20 flex justify-between items-center gap-4">
                <div>
                  <h4 className="text-xs font-bold text-white">Mise à jour globale disponible : v2.4.1</h4>
                  <p className="text-[11px] text-slate-300 mt-0.5">Correctifs de sécurité et mise à jour de tout le système.</p>
                </div>
                <button
                  onClick={handleInstallMainUpdate}
                  disabled={isInstalling || currentVersion === 'v2.4.1'}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_0_20px_rgba(0,229,255,0.4)] hover:opacity-90 transition-all cursor-pointer disabled:opacity-50 shrink-0"
                >
                  <Download size={14} className={isInstalling ? "animate-bounce" : ""} />
                  {isInstalling ? "Installation..." : currentVersion === 'v2.4.1' ? "INSTALLÉ" : "INSTALLER GLOBALE"}
                </button>
              </div>
            </div>

        {/* Bloc 2 : NOUVEAU - Mises à jour ciblées par Composant et par Card (Sans refaire toute l'app) */}
        <div className="p-5 rounded-2xl border border-[#00E5FF]/30 bg-black/40 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
              <Package size={16} /> Mises à jour isolées par Composant & par Card
            </h4>
            <span className="text-[10px] text-slate-400 bg-white/5 px-2.5 py-1 rounded-lg">Sans réinstallation globale</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {componentsList.map((comp) => (
              <div key={comp.id} className="p-3.5 rounded-xl border border-white/10 bg-black/30 flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{comp.name}</span>
                    <span className="text-[10px] font-mono text-cyan-400 font-semibold">{comp.version}</span>
                  </div>
                  <p className="text-[11px] text-slate-400">Statut : <span className={comp.status.includes('À jour') ? 'text-emerald-400' : 'text-amber-400'}>{comp.status}</span></p>
                </div>
                <button
                  onClick={() => handleUpdateComponent(comp.name, comp.version)}
                  disabled={comp.status.includes('À jour')}
                  className="px-3 py-2 rounded-lg bg-[#00E5FF]/20 border border-[#00E5FF]/40 text-[#00E5FF] hover:bg-[#00E5FF]/30 text-[11px] font-bold transition-all cursor-pointer disabled:opacity-50 shrink-0"
                >
                  {comp.status.includes('À jour') ? 'À jour' : 'MAJ Isolé'}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Bloc 3 : Panneau de déploiement et historique */}
        <div className="p-5 rounded-2xl border border-cyan-500/30 bg-cyan-950/20 space-y-4">
          <h4 className="text-xs font-black uppercase tracking-wider text-[#FF7A00] flex items-center gap-2">
            <Cpu size={16} /> Déploiement Avancé par l'IA Master
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-mono uppercase">Cible du déploiement</label>
              <select
                value={selectedTarget}
                onChange={(e) => setSelectedTarget(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
              >
                <option value="Globale">Globale (Toute l'application)</option>
                <option value="Card Paiement">Card Paiement & Fidélité</option>
                <option value="Card Market">Card Market (Store)</option>
                <option value="Card FHT">Card FHT (Fondation)</option>
                <option value="Hub Vendeur">Hub Vendeur</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-mono uppercase">Version cible</label>
              <input
                type="text"
                value={targetVersion}
                onChange={(e) => setTargetVersion(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-mono uppercase">Planification</label>
              <select
                value={scheduleMode}
                onChange={(e) => setScheduleMode(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-black/50 border border-white/10 text-xs text-white focus:outline-none focus:border-[#00E5FF]"
              >
                <option value="Immédiat">Déployer Immédiatement</option>
                <option value="Programme 03h00">Programmer (03:00 AM)</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={() => handleDeployUpdate(selectedTarget, targetVersion)}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_0_20px_rgba(0,229,255,0.4)] hover:opacity-90 transition-all cursor-pointer"
            >
              <Send size={14} /> Déployer avec IA Master ({selectedTarget})
            </button>
          </div>
        </div>

        {/* Historique et Rollbacks */}
        <div className="space-y-4">
          <h4 className="text-xs font-black uppercase tracking-wider text-[#FF7A00] flex items-center gap-2">
            <Layers size={16} /> Suivi des Déploiements & Rollback
          </h4>

          <div className="space-y-3">
            {updates.map((upd) => (
              <div
                key={upd.id}
                className="p-4 rounded-2xl border border-white/10 bg-black/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-[#00E5FF]/40 transition-all"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white/10 text-slate-300">
                      {upd.id}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/30">
                      {upd.target}
                    </span>
                    <span className="text-[10px] font-mono text-cyan-400 font-bold">
                      {upd.version}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      {upd.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">Compatibilité IA Sécurité : <span className="text-white font-semibold">{upd.compatibility}</span></p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={() => handleRollback(upd.id, upd.target)}
                    className="px-4 py-2 rounded-xl bg-red-500/20 border border-red-500/40 text-red-400 hover:bg-red-500/30 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <RotateCcw size={14} /> Rollback
                  </button>
                  <button
                    onClick={() => handleDeployUpdate(upd.target, upd.version)}
                    className="px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/30 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <CheckCircle2 size={14} /> Forcer Synchro
                  </button>
                </div>
              </div>
            ))}
             </div>
            
            {/* Feature Flags Grid de pilotage à chaud */}
            <div className="pt-6 border-t border-white/10">
              <FeatureFlagsGrid isDarkMode={isDarkMode} />
            </div>
          </div>
        </div>
        )}

      </div>

    </div>
  );
}