'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ArrowLeft, RefreshCw, Send, List, Shield, HelpCircle, CheckCircle, Play, AlertCircle } from 'lucide-react';
import Link from 'next/link';

type Release = {
  id: string;
  version: string;
  build_number: number;
  changelog: string;
  status: 'draft' | 'deploying' | 'stable';
  created_at: string;
};

const DEFAULT_RELEASES: Release[] = [
  {
    id: 'rel-1',
    version: 'v2.4.0',
    build_number: 240,
    changelog: 'Mise en place de la synchronisation en temps réel du panier collaboratif et sécurisation RLS.',
    status: 'stable',
    created_at: '24 Juil 2026'
  },
  {
    id: 'rel-2',
    version: 'v2.3.5',
    build_number: 235,
    changelog: 'Durcissement des formulaires anti-énumération et masquage des erreurs d\'authentification verbeuses.',
    status: 'stable',
    created_at: '15 Juil 2026'
  }
];

export default function ReleasesPage() {
  const [releases, setReleases] = useState<Release[]>([]);
  const [newVersion, setNewVersion] = useState('');
  const [newBuildNumber, setNewBuildNumber] = useState('');
  const [newChangelog, setNewChangelog] = useState('');
  const [newStatus, setNewStatus] = useState<'draft' | 'deploying' | 'stable'>('draft');

  useEffect(() => {
    const saved = localStorage.getItem('novakorax_app_releases');
    if (saved) {
      try {
        setReleases(JSON.parse(saved));
      } catch (e) {
        setReleases(DEFAULT_RELEASES);
      }
    } else {
      setReleases(DEFAULT_RELEASES);
      localStorage.setItem('novakorax_app_releases', JSON.stringify(DEFAULT_RELEASES));
    }
  }, []);

  const handleCreateRelease = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVersion || !newBuildNumber || !newChangelog) {
      toast.error("Veuillez remplir tous les champs du formulaire.");
      return;
    }

    const newReleaseEntry: Release = {
      id: `rel-${Date.now()}`,
      version: newVersion,
      build_number: parseInt(newBuildNumber),
      changelog: newChangelog,
      status: newStatus,
      created_at: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
    };

    const updated = [newReleaseEntry, ...releases];
    setReleases(updated);
    localStorage.setItem('novakorax_app_releases', JSON.stringify(updated));

    // Si le statut est stable, on diffuse également l'alerte
    if (newStatus === 'stable') {
      localStorage.setItem('novakorax_active_update_notice', JSON.stringify({
        version: newVersion,
        changelog: newChangelog
      }));
      window.dispatchEvent(new Event('storage'));
      toast.success(`🚀 Version ${newVersion} marquée comme stable et notifiée aux clients !`);
    } else {
      toast.success(`📦 Version ${newVersion} enregistrée avec le statut [${newStatus}].`);
    }

    // Réinitialisation du formulaire
    setNewVersion('');
    setNewBuildNumber('');
    setNewChangelog('');
    setNewStatus('draft');
  };

  const handleBroadcastNotice = (release: Release) => {
    localStorage.setItem('novakorax_active_update_notice', JSON.stringify({
      version: release.version,
      changelog: release.changelog
    }));
    window.dispatchEvent(new Event('storage'));
    toast.success(`📡 Notice de mise à jour pour la version ${release.version} diffusée en direct à tous les utilisateurs connectés !`);
  };

  return (
    <div className="min-h-screen bg-[#090D16] text-[#F3F4F6] p-6 sm:p-10 font-sans space-y-8">
      {/* En-tête de page */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="group flex items-center justify-center w-10 h-10 rounded-full border border-orange-500/30 text-orange-400 hover:border-orange-500 hover:bg-orange-500/10 transition-all duration-300 hover:scale-110"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-black uppercase tracking-wider text-orange-500">
              Gestionnaire de Versions & Déploiements
            </h1>
            <p className="text-xs text-slate-400">Publiez les notes de versions et diffusez les mises à jour à chaud.</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Formulaire de publication */}
        <div className="lg:col-span-1 p-6 rounded-3xl bg-[#0A1F44]/90 border border-white/10 space-y-6">
          <div className="border-b border-white/5 pb-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-orange-400 flex items-center gap-2">
              <Send size={16} /> Publier un Build
            </h3>
          </div>

          <form onSubmit={handleCreateRelease} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs text-slate-400 font-mono">Numéro de version (ex: v2.4.1) :</label>
              <input
                type="text"
                required
                value={newVersion}
                onChange={(e) => setNewVersion(e.target.value)}
                placeholder="v2.4.1"
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-orange-500 font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400 font-mono">Numéro de build (ex: 241) :</label>
              <input
                type="number"
                required
                value={newBuildNumber}
                onChange={(e) => setNewBuildNumber(e.target.value)}
                placeholder="241"
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-orange-500 font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400 font-mono">Statut du déploiement :</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as any)}
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-orange-500"
              >
                <option value="draft">Brouillon (Draft)</option>
                <option value="deploying">En cours de déploiement (Deploying)</option>
                <option value="stable">Stable & Diffusé (Stable)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400 font-mono">Release Notes / Changements :</label>
              <textarea
                rows={4}
                required
                value={newChangelog}
                onChange={(e) => setNewChangelog(e.target.value)}
                placeholder="Décrivez les nouveautés de cette mise à jour..."
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-orange-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-600 text-white font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all shadow-[0_0_15px_rgba(249,115,22,0.3)] cursor-pointer"
            >
              Créer & Déployer
            </button>
          </form>
        </div>

        {/* Historique des Builds */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-[#0A1F44]/90 border border-white/10 space-y-6">
          <div className="border-b border-white/5 pb-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-orange-400 flex items-center gap-2">
              <List size={16} /> Journal des Versions
            </h3>
          </div>

          <div className="space-y-4">
            {releases.length === 0 ? (
              <div className="text-center py-10 space-y-2">
                <AlertCircle size={32} className="mx-auto text-slate-500" />
                <p className="text-xs text-slate-400">Aucun build de version n'est encore enregistré.</p>
              </div>
            ) : (
              releases.map((release) => (
                <div
                  key={release.id}
                  className="p-5 rounded-2xl bg-black/40 border border-white/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-orange-500/40 transition-colors"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-white">{release.version}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-slate-400">
                        Build: {release.build_number}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono uppercase font-bold border ${
                        release.status === 'stable'
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                          : release.status === 'deploying'
                          ? 'bg-amber-500/20 text-amber-400 border-amber-500/30 animate-pulse'
                          : 'bg-slate-500/20 text-slate-400 border-slate-500/30'
                      }`}>
                        {release.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 max-w-[450px] leading-relaxed">
                      {release.changelog}
                    </p>
                    <p className="text-[10px] text-slate-500 font-mono">Date : {release.created_at}</p>
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    <button
                      onClick={() => handleBroadcastNotice(release)}
                      className="px-3.5 py-2 rounded-xl bg-orange-500/10 border border-orange-500/30 text-orange-400 hover:bg-orange-500/20 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <Send size={12} /> Diffuser Notice
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
