'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { 
  ArrowLeft, 
  Activity, 
  Wifi, 
  WifiOff, 
  Users, 
  Store, 
  Radio, 
  Play, 
  CheckCircle, 
  Server, 
  Database, 
  Cpu, 
  Clock, 
  Terminal, 
  AlertTriangle 
} from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/utils/supabaseClient';
import { triggerHapticClick, triggerHapticSuccess } from '@/utils/haptic';

type PingResult = {
  database_ms: number;
  admin_hub_ms: number;
  vendor_space_ms: number;
  courier_terrain_ms: number;
  client_app_ms: number;
  total_e2e_ms: number;
};

type CriticalEvent = {
  id: string;
  timestamp: string;
  source: 'SYSTEM' | 'COURIER' | 'VENDOR' | 'CLIENT';
  message: string;
  severity: 'INFO' | 'WARN' | 'CRITICAL';
};

export default function SystemHealthPage() {
  const [webSocketStatus, setWebSocketStatus] = useState<'CONNECTED' | 'CONNECTING' | 'DISCONNECTED'>('CONNECTING');
  const [onlineCouriersCount, setOnlineCouriersCount] = useState<number>(0);
  const [activeShopsCount, setActiveShopsCount] = useState<number>(0);
  const [criticalEventRate, setCriticalEventRate] = useState<number>(100);
  
  const [isPingActive, setIsPingActive] = useState(false);
  const [pingStep, setPingStep] = useState<number>(0); // 0: Idle, 1: Admin, 2: Vendor, 3: Courier, 4: Client, 5: Completed
  const [pingResults, setPingResults] = useState<PingResult | null>(null);

  const [liveEvents, setLiveEvents] = useState<CriticalEvent[]>([
    { id: '1', timestamp: new Date(Date.now() - 1000 * 60 * 12).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), source: 'SYSTEM', message: 'Démarrage du broker d\'événements temps-réel.', severity: 'INFO' },
    { id: '2', timestamp: new Date(Date.now() - 1000 * 60 * 5).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), source: 'COURIER', message: 'Coursier LVR-4309 connecté (Wake Lock actif).', severity: 'INFO' },
  ]);

  // 1. Établir et suivre la connexion Supabase Realtime en direct
  useEffect(() => {
    const channel = supabase.channel('system_health_monitoring');

    channel.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        setWebSocketStatus('CONNECTED');
      } else if (status === 'CLOSED' || status === 'TIMED_OUT') {
        setWebSocketStatus('DISCONNECTED');
      } else {
        setWebSocketStatus('CONNECTING');
      }
    });

    // Écouter les alertes critiques en direct
    const criticalEventsChannel = supabase.channel('admin:critical-events');
    criticalEventsChannel.on('broadcast', { event: 'incident_report' }, ({ payload }) => {
      const newEvent: CriticalEvent = {
        id: Math.random().toString(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        source: 'COURIER',
        message: payload.message || 'Signal d\'incident reçu.',
        severity: payload.severity || 'CRITICAL'
      };
      setLiveEvents(prev => [newEvent, ...prev.slice(0, 14)]);
      toast.warning(`🚨 Alerte terrain reçue : ${newEvent.message}`);
    });
    criticalEventsChannel.subscribe();

    // 2. Charger les compteurs réels de la BDD au démarrage
    const fetchCounters = async () => {
      try {
        const [shopsRes, couriersRes] = await Promise.all([
          supabase.from('shops').select('id', { count: 'exact', head: true }),
          supabase.from('couriers').select('id', { count: 'exact', head: true }).eq('status', 'active')
        ]);
        if (shopsRes.count !== null) setActiveShopsCount(shopsRes.count);
        if (couriersRes.count !== null) setOnlineCouriersCount(couriersRes.count);
      } catch (err) {
        console.warn("Échec du chargement des compteurs système :", err);
      }
    };

    fetchCounters();

    // Actualiser les compteurs toutes les 15 secondes
    const interval = setInterval(fetchCounters, 15000);

    return () => {
      channel.unsubscribe();
      criticalEventsChannel.unsubscribe();
      clearInterval(interval);
    };
  }, []);

  // 3. Déclencher le test de ping E2E interactif
  const triggerPingTest = async () => {
    if (isPingActive) return;
    triggerHapticClick();
    setIsPingActive(true);
    setPingResults(null);
    
    // Étape 1 : Admin Send Ping
    setPingStep(1);
    
    try {
      // Lancer la requête API
      const res = await fetch('/api/admin/system-ping');
      const data = await res.json();
      
      if (!data.success) throw new Error("Échec du diagnostic système");

      const latency: PingResult = data.latency;
      
      // Simuler l'animation de propagation réseau de 500ms par saut
      setTimeout(() => {
        setPingStep(2); // Vendeur
        setTimeout(() => {
          setPingStep(3); // Livreur
          setTimeout(() => {
            setPingStep(4); // Client
            setTimeout(() => {
              setPingStep(5); // Finalisé
              setPingResults(latency);
              setIsPingActive(false);
              triggerHapticSuccess();
              toast.success("Test Ping E2E complété avec succès !");
              
              // Mettre à jour les compteurs en direct depuis la réponse API
              if (data.stats) {
                setOnlineCouriersCount(data.stats.active_couriers);
                setActiveShopsCount(data.stats.active_shops);
                setCriticalEventRate(data.stats.critical_events_rate);
              }
            }, 450);
          }, 450);
        }, 450);
      }, 450);

    } catch (err: any) {
      setIsPingActive(false);
      setPingStep(0);
      toast.error(err.message || "Erreur de communication avec l'API de diagnostic");
    }
  };

  return (
    <div className="min-h-screen bg-[#090D16] text-[#F3F4F6] p-6 sm:p-10 font-sans space-y-8">
      {/* En-tête */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="group flex items-center justify-center w-10 h-10 rounded-full border border-cyan-500/30 text-cyan-400 hover:border-cyan-500 hover:bg-cyan-500/10 transition-all duration-300 hover:scale-110"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-black uppercase tracking-wider text-cyan-400 flex items-center gap-2">
              <Activity className="h-6 w-6 text-cyan-400 animate-pulse" /> Diagnostic & Santé Système
            </h1>
            <p className="text-xs text-slate-400">Surveillance des liaisons temps réel entre les 4 pôles Novakorax.</p>
          </div>
        </div>

        {/* WebSocket Realtime Status Indicator */}
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[11px] font-bold font-mono transition-all duration-300 ${
          webSocketStatus === 'CONNECTED' 
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
            : webSocketStatus === 'CONNECTING'
            ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 animate-pulse'
            : 'bg-red-500/10 border-red-500/30 text-red-400'
        }`}>
          {webSocketStatus === 'CONNECTED' ? (
            <>
              <Wifi size={14} className="animate-bounce" />
              <span>REALTIME CONNECTÉ</span>
            </>
          ) : (
            <>
              <WifiOff size={14} />
              <span>{webSocketStatus === 'CONNECTING' ? 'RECONNEXION...' : 'DÉCONNECTÉ'}</span>
            </>
          )}
        </div>
      </header>

      {/* Grid Principal des Compteurs & Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-5 rounded-2xl bg-[#0A1F44]/40 border border-white/5 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold font-mono uppercase tracking-wider">WebSocket Realtime</span>
            <Server size={18} className="text-cyan-400" />
          </div>
          <h2 className="text-xl font-black text-white font-mono">SUPABASE</h2>
          <p className="text-[10px] text-emerald-400 font-mono">Actif, Flux de push direct</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0A1F44]/40 border border-white/5 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold font-mono uppercase tracking-wider">Livreurs en Ligne</span>
            <Users size={18} className="text-purple-400" />
          </div>
          <h2 className="text-2xl font-black text-white font-mono">{onlineCouriersCount}</h2>
          <p className="text-[10px] text-slate-400 font-mono">Disponible(s) sur le terrain</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0A1F44]/40 border border-white/5 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold font-mono uppercase tracking-wider">Boutiques Actives</span>
            <Store size={18} className="text-orange-400" />
          </div>
          <h2 className="text-2xl font-black text-white font-mono">{activeShopsCount}</h2>
          <p className="text-[10px] text-slate-400 font-mono">Boutiques marchandes</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0A1F44]/40 border border-white/5 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold font-mono uppercase tracking-wider">Bus Critique</span>
            <Radio size={18} className="text-pink-400" />
          </div>
          <h2 className="text-2xl font-black text-white font-mono">{criticalEventRate}%</h2>
          <p className="text-[10px] text-pink-400 font-mono">Taux événements SOS</p>
        </div>
      </div>

      {/* Section interactive de PING E2E */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Module de Ping E2E (Interactive Network Map) */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-[#0A1F44]/90 border border-white/10 space-y-6">
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-cyan-400 flex items-center gap-2">
              <Cpu size={16} /> Test Diagnostic d'Intégrité Réseau E2E
            </h3>
            <button
              onClick={triggerPingTest}
              disabled={isPingActive}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 flex items-center gap-1.5 cursor-pointer ${
                isPingActive 
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                  : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400 shadow-[0_0_15px_rgba(0,229,255,0.35)] hover:scale-105'
              }`}
            >
              <Play size={12} className={isPingActive ? 'animate-spin' : ''} />
              {isPingActive ? 'Ping en cours...' : 'Lancer un Test Ping E2E'}
            </button>
          </div>

          {/* Visualisation de la propagation du signal réseau */}
          <div className="py-10 flex flex-col justify-center items-center relative overflow-hidden">
            
            {/* Traceurs Réseau d'Intégration */}
            <div className="flex flex-col sm:flex-row items-center justify-between w-full max-w-xl gap-8 sm:gap-4 relative z-10">
              
              {/* NŒUD 1 : ADMIN MASTER */}
              <div className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-center transition-all duration-500 ${
                pingStep >= 1 ? 'border-cyan-400 bg-cyan-950/20 text-cyan-300 shadow-[0_0_15px_rgba(0,229,255,0.25)] scale-105' : 'border-white/10 bg-slate-900/40 text-slate-400'
              }`}>
                <div className="w-10 h-10 rounded-full bg-slate-950 flex items-center justify-center border border-current mb-2">
                  <Server size={18} />
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider">1. Admin / IA</span>
                <span className="text-[9px] font-mono text-slate-500 mt-1">
                  {pingResults ? `${pingResults.admin_hub_ms}ms` : pingStep === 1 ? 'Calcul...' : 'En attente'}
                </span>
              </div>

              {/* LIGNE DE CONNECTIVITÉ 1 -> 2 */}
              <div className="hidden sm:block flex-1 h-[2px] bg-slate-800 relative">
                <div className={`absolute inset-0 bg-gradient-to-r from-cyan-400 to-purple-400 transition-all duration-500 ${
                  pingStep >= 2 ? 'w-full opacity-100' : 'w-0 opacity-0'
                }`} />
              </div>

              {/* NŒUD 2 : ESPACE VENDEUR */}
              <div className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-center transition-all duration-500 ${
                pingStep >= 2 ? 'border-purple-400 bg-purple-950/20 text-purple-300 shadow-[0_0_15px_rgba(168,85,247,0.25)] scale-105' : 'border-white/10 bg-slate-900/40 text-slate-400'
              }`}>
                <div className="w-10 h-10 rounded-full bg-slate-950 flex items-center justify-center border border-current mb-2">
                  <Store size={18} />
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider">2. Vendeurs</span>
                <span className="text-[9px] font-mono text-slate-500 mt-1">
                  {pingResults ? `${pingResults.vendor_space_ms}ms` : pingStep === 2 ? 'Calcul...' : 'En attente'}
                </span>
              </div>

              {/* LIGNE DE CONNECTIVITÉ 2 -> 3 */}
              <div className="hidden sm:block flex-1 h-[2px] bg-slate-800 relative">
                <div className={`absolute inset-0 bg-gradient-to-r from-purple-400 to-orange-400 transition-all duration-500 ${
                  pingStep >= 3 ? 'w-full opacity-100' : 'w-0 opacity-0'
                }`} />
              </div>

              {/* NŒUD 3 : ESPACE LIVREUR */}
              <div className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-center transition-all duration-500 ${
                pingStep >= 3 ? 'border-orange-400 bg-orange-950/20 text-orange-300 shadow-[0_0_15px_rgba(249,115,22,0.25)] scale-105' : 'border-white/10 bg-slate-900/40 text-slate-400'
              }`}>
                <div className="w-10 h-10 rounded-full bg-slate-950 flex items-center justify-center border border-current mb-2">
                  <Activity size={18} />
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider">3. Livreurs GPS</span>
                <span className="text-[9px] font-mono text-slate-500 mt-1">
                  {pingResults ? `${pingResults.courier_terrain_ms}ms` : pingStep === 3 ? 'Calcul...' : 'En attente'}
                </span>
              </div>

              {/* LIGNE DE CONNECTIVITÉ 3 -> 4 */}
              <div className="hidden sm:block flex-1 h-[2px] bg-slate-800 relative">
                <div className={`absolute inset-0 bg-gradient-to-r from-orange-400 to-emerald-400 transition-all duration-500 ${
                  pingStep >= 4 ? 'w-full opacity-100' : 'w-0 opacity-0'
                }`} />
              </div>

              {/* NŒUD 4 : ESPACE CLIENT */}
              <div className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-center transition-all duration-500 ${
                pingStep >= 4 ? 'border-emerald-400 bg-emerald-950/20 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.25)] scale-105' : 'border-white/10 bg-slate-900/40 text-slate-400'
              }`}>
                <div className="w-10 h-10 rounded-full bg-slate-950 flex items-center justify-center border border-current mb-2">
                  <Users size={18} />
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider">4. Clients</span>
                <span className="text-[9px] font-mono text-slate-500 mt-1">
                  {pingResults ? `${pingResults.client_app_ms}ms` : pingStep === 4 ? 'Calcul...' : 'En attente'}
                </span>
              </div>
            </div>

            {/* Arrière-plan réseau matriciel */}
            <div className="absolute inset-0 flex justify-around items-center opacity-5 pointer-events-none">
              <div className="w-96 h-96 rounded-full bg-cyan-500 filter blur-3xl animate-pulse" />
              <div className="w-96 h-96 rounded-full bg-purple-500 filter blur-3xl animate-pulse" />
            </div>
          </div>

          {/* Résultats de diagnostic */}
          {pingResults && (
            <div className="p-5 rounded-2xl bg-black/40 border border-emerald-500/20 space-y-4 animate-fadeIn">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                <CheckCircle size={16} /> Diagnostic E2E Confirmé (Nominal)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 text-center font-mono">
                <div className="p-2 rounded-xl bg-white/5 border border-white/5">
                  <div className="text-[9px] text-slate-400 font-bold uppercase mb-1">BDD</div>
                  <span className="text-xs text-white">{pingResults.database_ms} ms</span>
                </div>
                <div className="p-2 rounded-xl bg-white/5 border border-white/5">
                  <div className="text-[9px] text-slate-400 font-bold uppercase mb-1">Admin</div>
                  <span className="text-xs text-white">{pingResults.admin_hub_ms} ms</span>
                </div>
                <div className="p-2 rounded-xl bg-white/5 border border-white/5">
                  <div className="text-[9px] text-slate-400 font-bold uppercase mb-1">Vendeur</div>
                  <span className="text-xs text-white">{pingResults.vendor_space_ms} ms</span>
                </div>
                <div className="p-2 rounded-xl bg-white/5 border border-white/5">
                  <div className="text-[9px] text-slate-400 font-bold uppercase mb-1">Livreur</div>
                  <span className="text-xs text-white">{pingResults.courier_terrain_ms} ms</span>
                </div>
                <div className="p-2 rounded-xl bg-white/5 border border-white/5">
                  <div className="text-[9px] text-slate-400 font-bold uppercase mb-1">Client</div>
                  <span className="text-xs text-white">{pingResults.client_app_ms} ms</span>
                </div>
                <div className="p-2 rounded-xl bg-[#10B981]/15 border border-[#10B981]/30">
                  <div className="text-[9px] text-emerald-400 font-bold uppercase mb-1">Cumul E2E</div>
                  <span className="text-xs font-black text-emerald-400">{pingResults.total_e2e_ms} ms</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Panneau de Logs & Journal d'Événements SOS Critique */}
        <div className="lg:col-span-1 p-6 rounded-3xl bg-[#0A1F44]/90 border border-white/10 flex flex-col h-[400px]">
          <div className="border-b border-white/5 pb-3 shrink-0">
            <h3 className="text-sm font-black uppercase tracking-wider text-pink-400 flex items-center gap-2">
              <Terminal size={16} /> Flux d'Événements Live
            </h3>
          </div>

          <div className="flex-1 overflow-y-auto pt-4 space-y-3 font-mono text-[10px] scrollbar-thin">
            {liveEvents.map((evt) => (
              <div key={evt.id} className="p-2.5 rounded-lg bg-black/35 border border-white/5 space-y-1">
                <div className="flex justify-between items-center text-[9px] font-bold">
                  <span className={`px-1.5 py-0.5 rounded font-mono ${
                    evt.severity === 'CRITICAL' 
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                      : evt.severity === 'WARN' 
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                  }`}>
                    {evt.severity}
                  </span>
                  <span className="text-slate-500">{evt.timestamp}</span>
                </div>
                <p className="text-slate-300 leading-normal">
                  <span className="text-cyan-400">[{evt.source}]</span> {evt.message}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
