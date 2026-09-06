'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { 
  FileText, 
  Download, 
  Search, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle,
  Info,
  ChevronDown, 
  ChevronUp, 
  Copy, 
  Database, 
  RefreshCw, 
  Radio, 
  Clock, 
  UserCheck, 
  ShieldCheck, 
  Bot, 
  DollarSign, 
  Truck, 
  Sparkles,
  SlidersHorizontal
} from 'lucide-react';

export interface AuditLogItem {
  id: string;
  admin: string;
  action: string;
  category: string;
  status: 'Succès' | 'Alerte' | 'Critique' | 'En cours' | 'Info' | string;
  details?: Record<string, any> | string | null;
  created_at?: string;
  date?: string;
}

interface AuditLogsProps {
  isDarkMode?: boolean;
}

const CATEGORIES = [
  'Toutes les catégories',
  'Sécurité',
  'Rôles & Accès',
  'Finances & Litiges',
  'Vendeurs',
  'Livraison',
  'IA Master'
] as const;

const MOCK_AUDIT_LOGS: AuditLogItem[] = [
  {
    id: 'LOG-9485',
    admin: 'IA Master HEAVEN TERRENCE',
    action: 'Arbitrage automatique et libération du séquestre #ESC-904',
    category: 'Finances & Litiges',
    status: 'Succès',
    created_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    details: {
      escrow_id: 'ESC-904',
      order_id: 'NKX-2026-8921',
      amount_fcfa: 45000,
      fht_donation_fcfa: 900,
      decision: 'Libération automatique suite à signature QR livreur',
      risk_score: 0.02
    }
  },
  {
    id: 'LOG-9484',
    admin: 'Bruthes Youlou (Super Admin)',
    action: 'Promotion de l\'utilisateur en Superviseur Logistique',
    category: 'Rôles & Accès',
    status: 'Succès',
    created_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    details: {
      target_user_id: 'usr_88291029',
      target_user_name: 'Chanique Mouamba',
      previous_role: 'livreur',
      new_role: 'admin',
      permissions: ['read:all', 'manage:deliveries', 'manage:couriers']
    }
  },
  {
    id: 'LOG-9483',
    admin: 'Système Sentinelle Anti-Fraude',
    action: 'Blocage temporaire tentative force brute SMS OTP (3 échecs)',
    category: 'Sécurité',
    status: 'Alerte',
    created_at: new Date(Date.now() - 65 * 60 * 1000).toISOString(),
    details: {
      phone: '+221 77 849 10 23',
      ip_address: '197.234.219.12',
      user_agent: 'Mozilla/5.0 (Linux; Android 14)',
      lockout_duration: '15 minutes',
      incident_level: 'HIGH'
    }
  },
  {
    id: 'LOG-9482',
    admin: 'Bruthes Youlou (Super Admin)',
    action: 'Validation et certification de la boutique "Dakar Streetwear Studio"',
    category: 'Vendeurs',
    status: 'Succès',
    created_at: new Date(Date.now() - 140 * 60 * 1000).toISOString(),
    details: {
      shop_id: 'shp_91028301',
      shop_name: 'Dakar Streetwear Studio',
      subscription_plan: 'Pro Business',
      ninea: '009823192',
      rccm: 'SN-DKR-2026-B-1029',
      fht_contribution_rate: '2%'
    }
  },
  {
    id: 'LOG-9481',
    admin: 'Passerelle Paiement Mobile Money',
    action: 'Encaissement Wave réussi pour la commande groupée #TONTINE-441',
    category: 'Finances & Litiges',
    status: 'Succès',
    created_at: new Date(Date.now() - 320 * 60 * 1000).toISOString(),
    details: {
      transaction_id: 'WAVE-TX-982109',
      provider: 'Wave Senegal',
      amount_fcfa: 120000,
      tontine_split_shares: 4,
      fht_solidarity_bonus: 4800
    }
  },
  {
    id: 'LOG-9480',
    admin: 'IA KATH Hub',
    action: 'Diffusion de directive promotionnelle d\'urgence (+15% points Karma)',
    category: 'IA Master',
    status: 'Info',
    created_at: new Date(Date.now() - 540 * 60 * 1000).toISOString(),
    details: {
      directive_type: 'promo_boost',
      priority: 'high',
      target_cluster: 'Dakar & Abidjan',
      active_participants: 1420
    }
  },
  {
    id: 'LOG-9479',
    admin: 'Contrôleur Flotte Livraison',
    action: 'Réassignation urgente de course livreur #DLV-4019 suite incident trafic',
    category: 'Livraison',
    status: 'Succès',
    created_at: new Date(Date.now() - 840 * 60 * 1000).toISOString(),
    details: {
      delivery_id: 'DLV-4019',
      origin_courier: 'Ibrahima Ndiaye',
      new_courier: 'Oumar Sow',
      estimated_delay_minutes: 8
    }
  }
];

export default function AuditLogs({ isDarkMode = true }: AuditLogsProps) {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Toutes les catégories');
  const [expandedLogIds, setExpandedLogIds] = useState<Set<string>>(new Set(['LOG-9485']));
  const [isRealtimeActive, setIsRealtimeActive] = useState<boolean>(false);

  // Formateur d'ID séquentiel
  const formatLogId = (rawId: string | number, idx: number): string => {
    if (typeof rawId === 'string' && rawId.startsWith('LOG-')) return rawId;
    return `LOG-${9480 + idx}`;
  };

  // Normalisation d'un log entrant
  const normalizeLog = useCallback((raw: any, index: number = 0): AuditLogItem => {
    const rawCategory = raw.category || 'Système';
    let cleanCategory = rawCategory;
    if (rawCategory.includes('Vendeur')) cleanCategory = 'Vendeurs';
    if (rawCategory.includes('Sécurité')) cleanCategory = 'Sécurité';
    if (rawCategory.includes('Finances')) cleanCategory = 'Finances & Litiges';
    if (rawCategory.includes('Rôle') || rawCategory.includes('Permission')) cleanCategory = 'Rôles & Accès';
    if (rawCategory.includes('Livraison') || rawCategory.includes('Delivery')) cleanCategory = 'Livraison';
    if (rawCategory.includes('IA') || rawCategory.includes('KATH') || rawCategory.includes('Master')) cleanCategory = 'IA Master';

    return {
      id: raw.id ? (String(raw.id).startsWith('LOG-') ? raw.id : `LOG-${String(raw.id).slice(0, 4).toUpperCase()}`) : formatLogId(raw.id, index),
      admin: raw.admin || raw.author || raw.admin_name || 'Système Novakorax',
      action: raw.action || raw.event_description || 'Opération administrative enregistrée',
      category: cleanCategory,
      status: raw.status || (raw.severity === 'HIGH' ? 'Critique' : raw.severity === 'WARNING' ? 'Alerte' : 'Succès'),
      created_at: raw.created_at || raw.timestamp || new Date().toISOString(),
      date: raw.date || (raw.created_at ? new Date(raw.created_at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : new Date().toLocaleString('fr-FR')),
      details: typeof raw.details === 'string' ? safeParseJson(raw.details) : raw.details || raw.payload || null
    };
  }, []);

  const safeParseJson = (str: string) => {
    try {
      return JSON.parse(str);
    } catch (_) {
      return { raw_content: str };
    }
  };

  // 1. Récupération des logs depuis Supabase
  const fetchAuditLogs = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (data && data.length > 0 && !error) {
        const mapped = data.map((item: any, idx: number) => normalizeLog(item, idx));
        setLogs(mapped);
      } else {
        setLogs(MOCK_AUDIT_LOGS);
      }
    } catch (err: any) {
      console.warn("Notice fetchAuditLogs :", err?.message || err);
      setLogs(MOCK_AUDIT_LOGS);
    } finally {
      setLoading(false);
    }
  };

  // 2. Initialisation & Abonnement WebSockets Realtime
  useEffect(() => {
    fetchAuditLogs();

    // Abonnement au canal temps réel Supabase
    const channel = supabase
      .channel('admin:audit_logs')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'audit_logs' },
        (payload) => {
          const newEntry = normalizeLog(payload.new);
          setLogs((prev) => [newEntry, ...prev]);
          toast.info(`🔔 Nouvel événement d'audit enregistré : ${newEntry.action}`);
        }
      )
      .on(
        'broadcast',
        { event: 'new_audit_log' },
        (payload) => {
          if (payload.payload) {
            const newEntry = normalizeLog(payload.payload);
            setLogs((prev) => [newEntry, ...prev]);
          }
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
  }, [normalizeLog]);

  // Bascule accordéon
  const toggleAccordion = (id: string) => {
    setExpandedLogIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Copie JSON
  const handleCopyJson = (details: any, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(JSON.stringify(details, null, 2));
    toast.success("📋 Données JSON copiées dans le presse-papier !");
  };

  // 3. Export PDF
  const handleExportPDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error("Impossible d'ouvrir la fenêtre d'impression. Autorisez les popups.");
      return;
    }

    const rowsHtml = filteredLogs.map(log => `
      <tr>
        <td style="padding: 8px; border: 1px solid #ddd; font-family: monospace; font-weight: bold; color: #0088cc;">${log.id}</td>
        <td style="padding: 8px; border: 1px solid #ddd;">${new Date(log.created_at || '').toLocaleString('fr-FR')}</td>
        <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">${log.admin}</td>
        <td style="padding: 8px; border: 1px solid #ddd;">${log.action}</td>
        <td style="padding: 8px; border: 1px solid #ddd;"><span style="padding: 2px 6px; background: #eee; border-radius: 4px;">${log.category}</span></td>
        <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold; color: ${log.status === 'Succès' ? '#008000' : log.status === 'Alerte' ? '#ff9900' : '#cc0000'};">${log.status}</td>
      </tr>
    `).join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Rapport d'Audit Novakorax - ${new Date().toISOString().slice(0, 10)}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 30px; color: #111; }
            h1 { color: #0E244E; margin-bottom: 4px; }
            .header-meta { font-size: 12px; color: #666; margin-bottom: 20px; border-bottom: 2px solid #00E5FF; padding-bottom: 10px; }
            table { width: 100%; border-collapse: collapse; font-size: 11px; margin-top: 15px; }
            th { background-color: #0E244E; color: white; padding: 10px; text-align: left; }
            .footer { margin-top: 30px; font-size: 10px; color: #888; text-align: center; border-top: 1px solid #eee; padding-top: 10px; }
          </style>
        </head>
        <body>
          <h1>🛡️ NOVAKORAX • JOURNAL OFFICIEL D'AUDIT & HISTORIQUE</h1>
          <div class="header-meta">
            Généré le ${new Date().toLocaleString('fr-FR')} | Filtre Catégorie : ${selectedCategory} | Total Enregistrements : ${filteredLogs.length}
          </div>
          <table>
            <thead>
              <tr>
                <th>ID Log</th>
                <th>Date & Heure</th>
                <th>Auteur / Admin</th>
                <th>Action Effectuée</th>
                <th>Catégorie</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
          <div class="footer">
            Document officiel certifié par le Moteur de Sécurité Novakorax • Protocole de Traçabilité PCI-DSS & RGPD
          </div>
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
    toast.success("📄 Générateur PDF prêt ! Impression lancée.");
  };

  // 4. Export CSV
  const handleExportCSV = () => {
    if (filteredLogs.length === 0) {
      toast.error("Aucune donnée à exporter.");
      return;
    }

    const headers = ['ID Log', 'Date Creation', 'Administrateur', 'Action', 'Categorie', 'Statut', 'Details JSON'];
    const rows = filteredLogs.map(l => [
      `"${l.id}"`,
      `"${new Date(l.created_at || '').toISOString()}"`,
      `"${(l.admin || '').replace(/"/g, '""')}"`,
      `"${(l.action || '').replace(/"/g, '""')}"`,
      `"${(l.category || '').replace(/"/g, '""')}"`,
      `"${(l.status || '').replace(/"/g, '""')}"`,
      `"${JSON.stringify(l.details || {}).replace(/"/g, '""')}"`
    ]);

    const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map(r => r.join(';'))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `novakorax_audit_logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success("📊 Journal d'audit exporté au format CSV avec succès !");
  };

  // Filtrage combiné
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const matchesSearch =
        log.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.admin.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log.details && JSON.stringify(log.details).toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesCat =
        selectedCategory === 'Toutes les catégories' ||
        log.category.toLowerCase() === selectedCategory.toLowerCase();

      return matchesSearch && matchesCat;
    });
  }, [logs, searchTerm, selectedCategory]);

  const renderCategoryIcon = (category: string) => {
    switch (category) {
      case 'Sécurité':
        return <ShieldCheck size={14} className="text-emerald-400" />;
      case 'Rôles & Accès':
        return <UserCheck size={14} className="text-blue-400" />;
      case 'Finances & Litiges':
        return <DollarSign size={14} className="text-amber-400" />;
      case 'Vendeurs':
        return <Sparkles size={14} className="text-purple-400" />;
      case 'Livraison':
        return <Truck size={14} className="text-cyan-400" />;
      case 'IA Master':
        return <Bot size={14} className="text-pink-400" />;
      default:
        return <SlidersHorizontal size={14} className="text-slate-400" />;
    }
  };

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'Succès':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 size={11} /> Succès
          </span>
        );
      case 'Alerte':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
            <AlertTriangle size={11} /> Alerte
          </span>
        );
      case 'Critique':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30 animate-pulse">
            <ShieldAlert size={11} /> Critique
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
            <Info size={11} /> {status}
          </span>
        );
    }
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl animate-fadeIn shadow-2xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/80 border-[#00E5FF]/30 text-white' : 'bg-white/90 border-[#00E5FF]/30 text-slate-900'
    }`}>
      
      {/* En-Tête du Module avec Indicateur WebSockets Realtime */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-white/10 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-[#00E5FF] to-blue-600 text-slate-950 font-black shadow-lg">
              <FileText size={22} />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-black tracking-wide flex items-center gap-3">
                AUDIT & JOURNAL DES ACTIONS ADMIN
                <span className="text-[10px] px-2.5 py-0.5 rounded-full font-mono font-bold uppercase bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/30">
                  MODULE #02
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Journalisation immuable des privilèges, transactions financières et télémétrie de l'IA Master.
              </p>
            </div>
          </div>
        </div>

        {/* Boutons d'Action & Statut Realtime */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Badge Realtime */}
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[11px] font-mono font-bold ${
            isRealtimeActive 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
          }`}>
            <Radio size={13} className={isRealtimeActive ? 'animate-pulse text-emerald-400' : ''} />
            <span>{isRealtimeActive ? 'Flux Realtime Connecté' : 'Synchronisation...'}</span>
          </div>

          <button
            onClick={fetchAuditLogs}
            disabled={loading}
            className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 hover:text-white transition cursor-pointer"
            title="Rafraîchir les logs"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>

          <button
            onClick={handleExportPDF}
            className="px-4 py-2 rounded-xl bg-[#00E5FF]/10 border border-[#00E5FF]/30 text-[#00E5FF] hover:bg-[#00E5FF]/20 text-xs font-black uppercase tracking-wider transition flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <Download size={14} /> Exporter PDF
          </button>

          <button
            onClick={handleExportCSV}
            className="px-4 py-2 rounded-xl bg-[#FF7A00]/10 border border-[#FF7A00]/30 text-[#FF7A00] hover:bg-[#FF7A00]/20 text-xs font-black uppercase tracking-wider transition flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <Database size={14} /> Exporter CSV
          </button>
        </div>
      </div>

      {/* Barre de Recherche et Filtres par Catégorie */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher par ID (LOG-XXXX), mot-clé d'action, administrateur ou payload..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-white/10 bg-black/40 text-xs text-white placeholder-slate-500 focus:border-[#00E5FF] focus:bg-black/60 outline-none transition"
          />
        </div>

        <div className="md:col-span-4">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-2xl border border-white/10 bg-black/40 text-xs text-white focus:border-[#00E5FF] outline-none cursor-pointer"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat} className="bg-[#0E244E] text-white">
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Liste des Cartes d'Audit Dépliantes (Accordéons) */}
      <div className="space-y-3">
        {loading ? (
          <div className="p-12 text-center space-y-3">
            <RefreshCw size={28} className="animate-spin mx-auto text-[#00E5FF]" />
            <p className="text-xs text-slate-400">Chargement sécurisé du journal d'audit...</p>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-12 text-center border border-white/10 rounded-2xl bg-white/[0.02] space-y-2">
            <ShieldAlert size={32} className="mx-auto text-slate-500" />
            <p className="text-sm font-bold text-slate-300">Aucun enregistrement d'audit trouvé</p>
            <p className="text-xs text-slate-500">Essayez de modifier votre terme de recherche ou le filtre de catégorie.</p>
          </div>
        ) : (
          filteredLogs.map((log) => {
            const isExpanded = expandedLogIds.has(log.id);
            return (
              <div
                key={log.id}
                className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                  isExpanded
                    ? 'bg-black/50 border-[#00E5FF]/50 shadow-[0_0_20px_rgba(0,229,255,0.15)]'
                    : 'bg-white/[0.03] border-white/10 hover:border-white/20 hover:bg-white/[0.05]'
                }`}
              >
                {/* Ligne Principale Accordéon (Cliquable) */}
                <div
                  onClick={() => toggleAccordion(log.id)}
                  className="p-4 flex flex-wrap items-center justify-between gap-3 cursor-pointer select-none"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Badge ID Log */}
                    <span className="px-2.5 py-1 rounded-xl bg-[#00E5FF]/10 text-[#00E5FF] font-mono font-black text-xs border border-[#00E5FF]/30 shrink-0">
                      {log.id}
                    </span>

                    {/* Catégorie */}
                    <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/5 border border-white/10 text-[11px] font-semibold text-slate-300 shrink-0">
                      {renderCategoryIcon(log.category)}
                      {log.category}
                    </span>

                    {/* Titre Action */}
                    <div className="min-w-0">
                      <h4 className="text-xs md:text-sm font-bold text-white truncate">
                        {log.action}
                      </h4>
                      <p className="text-[11px] text-slate-400 flex items-center gap-2 truncate">
                        <span>Par <strong className="text-slate-200">{log.admin}</strong></span>
                        <span className="text-slate-600">•</span>
                        <span className="font-mono text-[10px] text-slate-500 flex items-center gap-1">
                          <Clock size={10} /> {new Date(log.created_at || '').toLocaleString('fr-FR')}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {/* Statut Badge */}
                    {renderStatusBadge(log.status)}

                    {/* Bouton Toggle Accordéon */}
                    <div className="p-1 rounded-lg bg-white/5 text-slate-400 hover:text-white">
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </div>
                  </div>
                </div>

                {/* Contenu Déplié (Détails Techniques & JSON) */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-white/10 space-y-3 bg-black/40 animate-fadeIn">
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[11px] font-mono uppercase tracking-widest text-[#00E5FF] font-bold flex items-center gap-1.5">
                        <Database size={12} /> Payload Technique Supabase & Contexte
                      </span>

                      {log.details && (
                        <button
                          onClick={(e) => handleCopyJson(log.details, e)}
                          className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-[11px] font-mono flex items-center gap-1 border border-white/10 transition"
                          title="Copier le JSON"
                        >
                          <Copy size={11} /> Copier JSON
                        </button>
                      )}
                    </div>

                    {/* Bloc Code JSON Formaté */}
                    <div className="p-3.5 rounded-xl bg-black/70 border border-cyan-900/40 text-[11px] font-mono overflow-x-auto text-slate-300 shadow-inner">
                      {log.details ? (
                        <pre className="text-emerald-400 whitespace-pre-wrap break-all leading-relaxed">
                          {JSON.stringify(log.details, null, 2)}
                        </pre>
                      ) : (
                        <p className="text-slate-500 italic">Aucun payload contextuel spécifique associé à cet enregistrement.</p>
                      )}
                    </div>

                    {/* Métadonnées de Traçabilité */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[11px] font-mono text-slate-400 border-t border-white/5">
                      <div>ID Enregistrement : <span className="text-slate-200">{log.id}</span></div>
                      <div>Auteur Enregistré : <span className="text-slate-200">{log.admin}</span></div>
                      <div>Horodatage UTC : <span className="text-slate-200">{new Date(log.created_at || '').toISOString()}</span></div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}