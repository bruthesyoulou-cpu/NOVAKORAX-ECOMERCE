'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { FileText, Download, Search, ShieldAlert, CheckCircle2, Trash2, UserCog, Database } from "lucide-react";

type AuditLogsProps = {
  isDarkMode: boolean;
};

type LogItem = {
  id: string;
  admin: string;
  action: string;
  category: 'Sécurité' | 'Vendeur' | 'Finances' | 'Système';
  date: string;
  status: 'Succès' | 'Alerte' | 'Critique';
};

export default function AuditLogs({ isDarkMode }: AuditLogsProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');

  const [logs, setLogs] = useState<LogItem[]>([
    { id: 'LOG-9482', admin: 'Bruthes Myguel (Admin)', action: 'Validation du profil Vendeur Pro #NX-882', category: 'Vendeur', date: '2026-07-23 14:15', status: 'Succès' },
    { id: 'LOG-9481', admin: 'Système KATH IA', action: 'Détection automatique de tentative de connexion anormale', category: 'Sécurité', date: '2026-07-23 12:04', status: 'Alerte' },
    { id: 'LOG-9480', admin: 'Bruthes Myguel (Admin)', action: 'Mise à jour des permissions du rôle Superviseur', category: 'Système', date: '2026-07-22 18:30', status: 'Succès' },
    { id: 'LOG-9479', admin: 'Superviseur Général', action: 'Suppression d’un ticket support résolu #FHT-44', category: 'Système', date: '2026-07-22 09:12', status: 'Succès' },
    { id: 'LOG-9478', admin: 'Bruthes Myguel (Admin)', action: 'Validation du versement campagne FHT Fondation', category: 'Finances', date: '2026-07-21 16:45', status: 'Succès' },
    // Journalisation automatique raccordée au Hub Vendeur & IA Master HEAVEN TERRENCE
    { id: 'LOG-9483', admin: 'IA Master HEAVEN TERRENCE', action: 'Approbation automatique suite au délai 48h (Boutique Novakorax Streetwear)', category: 'Vendeur', date: '2026-07-24 18:00', status: 'Succès' },
  ]);

  const handleExportPDF = () => {
    toast.success("Rapport d'audit exporté au format PDF avec succès !");
  };

  const handleExportCSV = () => {
    toast.success("Journal des actions exporté au format CSV avec succès !");
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.action.toLowerCase().includes(searchTerm.toLowerCase()) || log.admin.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'Tous' || log.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-xl animate-fadeIn shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0A1F44]/80 border-[#00E5FF]/30 text-white shadow-black/60' : 'bg-white/90 border-[#FF7A00]/30 text-slate-900 shadow-slate-300'
    }`}>
      
      {/* En-tête du module */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-orange-900/50 pb-6">
        <div>
          <h2 className="text-xl font-bold tracking-widest text-orange-500 flex items-center gap-2">
            <FileText size={20} className="text-[#00E5FF]" /> AUDIT & JOURNAL DES ACTIONS ADMIN
          </h2>
          <p className="text-xs text-slate-400 mt-1">Traçabilité complète et sécurisée de toutes les opérations de la plateforme.</p>
        </div>

        {/* Boutons d'exportation */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportPDF}
            className="px-4 py-2 rounded-xl border border-[#00E5FF]/30 bg-[#00E5FF]/10 text-[#00E5FF] text-xs font-bold flex items-center gap-2 hover:bg-[#00E5FF]/20 transition-all cursor-pointer shadow-sm"
          >
            <Download size={14} /> Exporter PDF
          </button>
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 rounded-xl border border-[#FF7A00]/30 bg-[#FF7A00]/10 text-[#FF7A00] text-xs font-bold flex items-center gap-2 hover:bg-[#FF7A00]/20 transition-all cursor-pointer shadow-sm"
          >
            <Database size={14} /> Exporter CSV
          </button>
        </div>
      </div>

      {/* Barre de recherche et filtres de catégorie */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher par action ou administrateur..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-white/10 bg-black/30 text-xs text-white focus:border-[#00E5FF] outline-none"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-2 rounded-xl border border-white/10 bg-black/30 text-xs text-white focus:border-[#00E5FF] outline-none cursor-pointer"
        >
          <option value="Tous" className="bg-slate-900">Toutes les catégories</option>
          <option value="Sécurité" className="bg-slate-900">Sécurité</option>
          <option value="Vendeur" className="bg-slate-900">Vendeur</option>
          <option value="Finances" className="bg-slate-900">Finances</option>
          <option value="Système" className="bg-slate-900">Système</option>
        </select>
      </div>

      {/* Tableau du journal d'audit */}
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-black/20">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-white/10 bg-white/5 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              <th className="p-3.5">ID Log</th>
              <th className="p-3.5">Administrateur</th>
              <th className="p-3.5">Action Effectuée</th>
              <th className="p-3.5">Catégorie</th>
              <th className="p-3.5">Date & Heure</th>
              <th className="p-3.5 text-right">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 font-mono">
            {filteredLogs.length > 0 ? (
              filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-3.5 text-[#00E5FF] font-bold">{log.id}</td>
                  <td className="p-3.5 text-white font-sans">{log.admin}</td>
                  <td className="p-3.5 text-slate-300 font-sans">{log.action}</td>
                  <td className="p-3.5">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-semibold bg-white/10 text-slate-200 border border-white/10">
                      {log.category}
                    </span>
                  </td>
                  <td className="p-3.5 text-slate-400 text-[11px]">{log.date}</td>
                  <td className="p-3.5 text-right">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-sans font-semibold border ${
                      log.status === 'Succès' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                      log.status === 'Alerte' ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' :
                      'bg-rose-500/10 text-rose-400 border-rose-500/30'
                    }`}>
                      {log.status === 'Succès' && <CheckCircle2 size={10} />}
                      {log.status === 'Alerte' && <ShieldAlert size={10} />}
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="p-6 text-center text-slate-400 italic">
                  Aucun journal d'audit ne correspond à vos critères.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}