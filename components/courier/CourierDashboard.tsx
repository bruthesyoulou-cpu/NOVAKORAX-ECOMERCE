'use client';

import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import {
  Menu, MapPin, Navigation, Package, CheckCircle, Clock, Wifi, WifiOff,
  Send, Loader2, Bot, ChevronRight, Star, TrendingUp, Banknote, MessageCircle, X
} from 'lucide-react';
import CourierDrawerMenu from './CourierDrawerMenu';
import InAppDeliveryChat from '@/components/chat/InAppDeliveryChat';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { useRobustGeolocation } from '@/hooks/useRobustGeolocation';
import { useScreenWakeLock } from '@/hooks/useScreenWakeLock';
import { saveOfflineAction, syncOfflineActions } from '@/lib/offlineSync';
import { triggerHapticSuccess, triggerHapticWarning, triggerHapticClick } from '@/utils/haptic';
import { supabase } from '@/utils/supabaseClient';

type CourierDashboardProps = {
  isDarkMode?: boolean;
};

type ActiveDelivery = {
  id: string;
  orderId: string;
  client: string;
  clientPhone: string;
  pickupAddress: string;
  dropoffAddress: string;
  items: string;
  amount: string;
  status: 'awaiting_pickup' | 'picked_up' | 'in_transit' | 'delivered';
};

type ChatMessage = {
  role: 'user' | 'ai';
  content: string;
};

const MOCK_DELIVERIES: ActiveDelivery[] = [
  {
    id: 'del-001',
    orderId: 'NVK-20260821-A1',
    client: 'Aminata Coulibaly',
    clientPhone: '+225 05 123 456',
    pickupAddress: 'Boutique Novakorax, Cocody Riviera (Abidjan)',
    dropoffAddress: '14 Rue des Ambassadeurs, Marcory',
    items: 'Hoodie Premium x2, Cap Streetwear',
    amount: '45 000 FCFA',
    status: 'awaiting_pickup'
  },
  {
    id: 'del-002',
    orderId: 'NVK-20260821-B3',
    client: 'Ibrahim Bamba',
    clientPhone: '+225 07 654 321',
    pickupAddress: 'Drop Point Nord, Adjamé',
    dropoffAddress: '7 Boulevard du 7 Décembre, Plateau',
    items: 'Sneakers Limited Ed.',
    amount: '78 000 FCFA',
    status: 'awaiting_pickup'
  }
];

export default function CourierDashboard({ isDarkMode = true }: CourierDashboardProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'route' | 'history' | 'wallet' | 'ai'>('route');
  const [deliveries, setDeliveries] = useState<ActiveDelivery[]>(MOCK_DELIVERIES);
  const [selectedDelivery, setSelectedDelivery] = useState<ActiveDelivery | null>(null);
  const [chatDeliveryId, setChatDeliveryId] = useState<string | null>(null);

  // Réseau & GPS
  const { isOnline, quality } = useNetworkStatus();
  const { startGpsTracking, stopGpsTracking, coords } = useRobustGeolocation();
  const { requestWakeLock, releaseWakeLock } = useScreenWakeLock();

  // IA Logistique
  const [aiMessages, setAiMessages] = useState<ChatMessage[]>([
    { role: 'ai', content: "Bonjour ! Je suis votre IA Logistique Novakorax 🚚. Posez-moi une question sur votre tournée, les embouteillages ou la meilleure séquence de livraisons." }
  ]);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Earnings simulés
  const earnings = { today: '12 500', week: '67 000', fhtTotal: '1 340', streak: 4 };

  useEffect(() => {
    startGpsTracking();
    requestWakeLock();
    return () => { stopGpsTracking(); releaseWakeLock(); };
  }, []);

  // Auto-scroll du chat IA
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiMessages]);

  // Gestion de la mise à jour de statut (avec fallback hors-ligne IndexedDB)
  const handleStatusUpdate = async (delivery: ActiveDelivery, newStatus: ActiveDelivery['status']) => {
    const updated = deliveries.map(d => d.id === delivery.id ? { ...d, status: newStatus } : d);
    setDeliveries(updated);
    setSelectedDelivery(prev => prev?.id === delivery.id ? { ...prev, status: newStatus } : prev);

    const actionType = newStatus === 'picked_up' ? 'pickup' : 'dropoff';
    const data = { deliveryId: delivery.id, orderId: delivery.orderId, timestamp: Date.now() };

    if (isOnline) {
      try {
        await supabase.from('deliveries').update({ status: newStatus === 'in_transit' ? 'in_transit' : 'delivered' }).eq('id', delivery.id);
        triggerHapticSuccess();
        toast.success(newStatus === 'picked_up' ? '📦 Colis récupéré ! En route vers le client.' : '✅ Livraison confirmée !');
      } catch {
        await saveOfflineAction(actionType, data);
        triggerHapticWarning();
        toast.warning('Erreur réseau. Action mise en cache hors-ligne.');
      }
    } else {
      await saveOfflineAction(actionType, data);
      triggerHapticWarning();
      toast.warning('Mode hors-ligne : action sauvegardée. Synchro automatique au retour du réseau.');
    }
  };

  // Réponses de l'IA Logistique
  const handleAiSend = async () => {
    if (!aiInput.trim()) return;
    const userMsg = aiInput.trim();
    setAiMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setAiInput('');
    setAiLoading(true);
    triggerHapticClick();

    await new Promise(r => setTimeout(r, 1000));

    const lower = userMsg.toLowerCase();
    let response = '';
    if (lower.includes('embouteillage') || lower.includes('bouchon') || lower.includes('route')) {
      response = "🗺️ D'après les données trafic en temps réel, je vous conseille d'éviter le Boulevard VGE entre 17h et 19h. Alternative recommandée : passez par la route de l'Indénié — gain estimé : 18 minutes. 🚀";
    } else if (lower.includes('séquence') || lower.includes('ordre') || lower.includes('tournée')) {
      response = "🏆 Ordre de livraisons optimal calculé :\n1. 📦 DEL-001 → Marcory (14 km) — Priorité haute\n2. 📦 DEL-002 → Plateau (6 km) — Chemin retour\n\nEn suivant cette séquence, vous économisez 5 km de carburant et 22 minutes.";
    } else if (lower.includes('rentable') || lower.includes('gain') || lower.includes('argent')) {
      response = "💰 Analyse des gains en cours...\n\nVotre zone la plus rentable aujourd'hui : **Cocody → Plateau** (3,5 FCFA/km). Conseil : acceptez les commandes longue distance entre 10h-13h pour maximiser votre prime de distance. Vous êtes à 18 000 FCFA de votre objectif hebdomadaire ! 🎯";
    } else if (lower.includes('météo') || lower.includes('pluie')) {
      response = "⛈️ Attention : fortes pluies prévues à 16h00 sur Abidjan Sud. Je vous recommande d'effectuer les livraisons en zone Nord avant 15h30, et de rester proche de votre abri si les conditions se dégradent. Votre sécurité est prioritaire. 🤝";
    } else {
      response = "🤖 Compris ! En tant qu'IA Logistique Novakorax, je peux vous aider à :\n• Recalculer votre itinéraire en temps réel\n• Séquencer vos tournées pour maximiser vos gains\n• Vous alerter des embouteillages et aléas météo\n\nQue souhaitez-vous optimiser ?";
    }

    setAiMessages(prev => [...prev, { role: 'ai', content: response }]);
    setAiLoading(false);
  };

  const statusBadge = (status: ActiveDelivery['status']) => {
    const config = {
      awaiting_pickup: { label: 'En attente pickup', color: 'bg-amber-500/20 text-amber-300' },
      picked_up: { label: 'Colis récupéré', color: 'bg-cyan-500/20 text-cyan-400' },
      in_transit: { label: 'En transit', color: 'bg-blue-500/20 text-blue-400' },
      delivered: { label: 'Livré ✅', color: 'bg-emerald-500/20 text-emerald-400' }
    };
    return config[status] || config.awaiting_pickup;
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col">

      {/* BARRE DE STATUT RÉSEAU */}
      <div className={`px-4 py-1.5 text-[9px] font-mono font-bold text-center transition-all ${
        isOnline ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/20 text-red-400 animate-pulse'
      }`}>
        {isOnline
          ? `🟢 En ligne — Signal : ${quality.toUpperCase()} • GPS : ${coords?.source === 'gps' ? 'Précision Élevée' : coords?.source === 'network' ? 'Réseau' : 'Manuel'}`
          : '🔴 MODE HORS-LIGNE — Actions sauvegardées localement (IndexedDB). Synchro auto dès le retour réseau.'
        }
      </div>

      {/* EN-TÊTE PRINCIPAL */}
      <header className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-white/10 bg-[#030712]/95 backdrop-blur-xl sticky top-0 z-30">
        <button
          onClick={() => setDrawerOpen(true)}
          className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all cursor-pointer"
          title="Menu livreur"
        >
          <div className="flex flex-col gap-1 w-5">
            <div className="h-0.5 w-full bg-white rounded-full" />
            <div className="h-0.5 w-3 bg-cyan-400 rounded-full" />
            <div className="h-0.5 w-full bg-white rounded-full" />
          </div>
        </button>

        <div className="text-center">
          <h1 className="text-xs font-black uppercase tracking-wider text-white">Tableau de Bord</h1>
          <p className="text-[9px] text-slate-400 font-mono">
            {coords ? `GPS: ${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}` : 'Localisation en cours...'}
          </p>
        </div>

        <div className="flex flex-col items-end gap-0.5">
          {isOnline
            ? <Wifi size={16} className="text-emerald-400" />
            : <WifiOff size={16} className="text-red-400 animate-pulse" />
          }
          <span className={`text-[8px] font-mono font-bold ${isOnline ? 'text-emerald-400' : 'text-red-400'}`}>
            {isOnline ? 'En ligne' : 'Offline'}
          </span>
        </div>
      </header>

      {/* NAVIGATION ONGLETS */}
      <div className="flex border-b border-white/10 bg-black/30 sticky top-[57px] z-20">
        {[
          { id: 'route',   label: '🗺️ Tournée' },
          { id: 'history', label: '📋 Historique' },
          { id: 'wallet',  label: '💰 Gains' },
          { id: 'ai',      label: '🤖 IA' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 py-2.5 text-[10px] font-bold transition-all cursor-pointer ${
              activeTab === tab.id
                ? 'text-[#00E5FF] border-b-2 border-[#00E5FF]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* CONTENU PRINCIPAL */}
      <main className="flex-1 overflow-y-auto p-4 space-y-4">

        {/* ===== ONGLET TOURNÉE ===== */}
        {activeTab === 'route' && (
          <div className="space-y-4">
            {/* Carte GPS simulée */}
            <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#0A1F44] h-48 flex items-center justify-center relative">
              <div className="absolute inset-0 opacity-10"
                style={{ backgroundImage: 'repeating-linear-gradient(0deg, #00E5FF 0, #00E5FF 1px, transparent 0, transparent 50%),repeating-linear-gradient(90deg, #00E5FF 0, #00E5FF 1px, transparent 0, transparent 50%)', backgroundSize: '40px 40px' }}
              />
              <div className="z-10 text-center space-y-2">
                <Navigation size={32} className="mx-auto text-[#00E5FF] animate-pulse" />
                <p className="text-xs font-bold text-white">GPS Google Maps</p>
                <p className="text-[9px] text-slate-400 font-mono">
                  {coords ? `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}` : 'Acquisition du signal...'}
                </p>
                {coords && coords.source !== 'gps' && (
                  <span className="text-[8px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded font-bold">
                    ⚠️ GPS Secours ({coords.source === 'network' ? 'IP Réseau' : 'Manuel'})
                  </span>
                )}
              </div>
            </div>

            {/* Liste des livraisons */}
            <h3 className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Commandes du jour ({deliveries.length})
            </h3>
            {deliveries.map(delivery => (
              <div key={delivery.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-mono font-bold text-cyan-400">{delivery.orderId}</span>
                    <p className="text-sm font-bold text-white">{delivery.client}</p>
                  </div>
                  <span className={`text-[9px] px-2 py-1 rounded-lg font-black uppercase ${statusBadge(delivery.status).color}`}>
                    {statusBadge(delivery.status).label}
                  </span>
                </div>

                <div className="space-y-1 text-[11px] text-slate-300">
                  <div className="flex gap-1.5"><Package size={12} className="text-amber-400 mt-0.5 flex-shrink-0" /><span><b>Pickup :</b> {delivery.pickupAddress}</span></div>
                  <div className="flex gap-1.5"><MapPin size={12} className="text-[#00E5FF] mt-0.5 flex-shrink-0" /><span><b>Livraison :</b> {delivery.dropoffAddress}</span></div>
                  <div className="flex gap-1.5"><span className="text-[10px] text-slate-400">📦 {delivery.items}</span><span className="ml-auto font-bold text-emerald-400">{delivery.amount}</span></div>
                </div>

                <div className="flex gap-2">
                  {delivery.status === 'awaiting_pickup' && (
                    <button
                      onClick={() => handleStatusUpdate(delivery, 'picked_up')}
                      className="flex-1 py-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-black uppercase hover:bg-amber-500/30 cursor-pointer"
                    >
                      📦 Récupérer le colis
                    </button>
                  )}
                  {delivery.status === 'picked_up' && (
                    <button
                      onClick={() => handleStatusUpdate(delivery, 'in_transit')}
                      className="flex-1 py-2 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30 text-[10px] font-black uppercase hover:bg-blue-500/30 cursor-pointer"
                    >
                      🚀 Démarrer livraison
                    </button>
                  )}
                  {delivery.status === 'in_transit' && (
                    <button
                      onClick={() => handleStatusUpdate(delivery, 'delivered')}
                      className="flex-1 py-2 rounded-xl bg-emerald-500 text-slate-950 text-[10px] font-black uppercase hover:bg-emerald-600 cursor-pointer"
                    >
                      ✅ Confirmer livraison
                    </button>
                  )}

                  {/* Bouton Chat Client */}
                  <button
                    onClick={() => { triggerHapticClick(); setChatDeliveryId(delivery.id); }}
                    className="px-3 py-2 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/30 hover:bg-purple-500/30 cursor-pointer transition-all"
                    title="Ouvrir le chat avec le client"
                  >
                    <MessageCircle size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ===== ONGLET HISTORIQUE ===== */}
        {activeTab === 'history' && (
          <div className="space-y-3">
            <h3 className="text-[10px] font-black uppercase tracking-wider text-slate-400">Courses terminées</h3>
            {[
              { date: 'Hier 18:42', client: 'K. Traoré', zone: 'Yopougon', amount: '2 500', tip: '500' },
              { date: 'Hier 15:10', client: 'M. Gnamba', zone: 'Abobo',    amount: '3 000', tip: '0'   },
              { date: '20/08 11:30', client: 'F. Assi',  zone: 'Cocody',   amount: '5 000', tip: '1000' },
            ].map((course, i) => (
              <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <CheckCircle size={12} className="text-emerald-400" />
                    <span className="text-xs font-bold text-white">{course.client}</span>
                    <span className="text-[9px] text-slate-400 font-mono">{course.date}</span>
                  </div>
                  <p className="text-[10px] text-slate-400">📍 {course.zone}</p>
                </div>
                <div className="text-right space-y-0.5">
                  <p className="text-xs font-bold text-emerald-400">+{course.amount} FCFA</p>
                  {parseInt(course.tip) > 0 && (
                    <p className="text-[9px] text-amber-300">⭐ +{course.tip} (Pourboire)</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ===== ONGLET PORTEFEUILLE ===== */}
        {activeTab === 'wallet' && (
          <div className="space-y-4">
            {/* Total du jour */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#0A1F44] to-[#040F27] border border-[#00E5FF]/20 text-center">
              <p className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Gains du jour</p>
              <p className="text-4xl font-black text-[#00E5FF] my-1">{earnings.today} FCFA</p>
              <p className="text-[10px] text-slate-400 font-mono">Semaine : <b className="text-white">{earnings.week} FCFA</b></p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-center">
                <p className="text-[9px] text-amber-300 uppercase font-mono">Dons FHT Collectés</p>
                <p className="text-lg font-black text-amber-300">{earnings.fhtTotal}</p>
                <p className="text-[8px] text-slate-400">FCFA reversés 🤝</p>
              </div>
              <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 text-center">
                <p className="text-[9px] text-purple-300 uppercase font-mono">Série Fiabilité</p>
                <p className="text-lg font-black text-purple-300">{earnings.streak} jours</p>
                <p className="text-[8px] text-slate-400">🔥 Bonus +5% actif</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2 text-xs">
              <div className="flex justify-between font-bold"><span>Livraisons terminées</span><span className="text-emerald-400">12</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Taux de satisfaction</span><span className="text-amber-300">⭐ 4.9/5</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Km parcourus</span><span>87 km</span></div>
            </div>
          </div>
        )}

        {/* ===== ONGLET IA LOGISTIQUE ===== */}
        {activeTab === 'ai' && (
          <div className="flex flex-col h-[calc(100vh-200px)]">
            <div className="flex items-center gap-2 mb-4">
              <Bot size={18} className="text-[#00E5FF]" />
              <h3 className="text-xs font-black uppercase tracking-wider text-white">IA Logistique Novakorax</h3>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-1">
              {aiMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-[#00E5FF] text-slate-950 font-medium rounded-br-sm'
                      : 'bg-white/10 text-white rounded-bl-sm border border-white/10'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {aiLoading && (
                <div className="flex justify-start">
                  <div className="px-4 py-2.5 rounded-2xl bg-white/10 border border-white/10 flex items-center gap-2">
                    <Loader2 size={12} className="animate-spin text-cyan-400" />
                    <span className="text-[10px] text-slate-400 font-mono">IA analyse en cours...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <form
              onSubmit={(e) => { e.preventDefault(); handleAiSend(); }}
              className="flex gap-2"
            >
              <input
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="Posez votre question logistique..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
              <button
                type="submit"
                disabled={aiLoading || !aiInput.trim()}
                className="px-3 py-2.5 rounded-xl bg-[#00E5FF] text-slate-950 font-bold disabled:opacity-50 cursor-pointer hover:opacity-90"
              >
                <Send size={14} />
              </button>
            </form>
          </div>
        )}

      </main>

      {/* MENU DRAWER */}
      <CourierDrawerMenu
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        courierName="Moussa Diallo"
        courierPhone="+221 77 567 89 01"
        vehicleType="scooter"
        rating={4.9}
        isDarkMode={isDarkMode}
        onTabSelect={(tab) => { setActiveTab(tab); setDrawerOpen(false); }}
        activeTab={activeTab}
      />

      {/* PANNEAU CHAT FLOTTANT */}
      {chatDeliveryId && (
        <>
          {/* Overlay semi-transparent */}
          <div
            onClick={() => setChatDeliveryId(null)}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          />
          {/* Panneau de chat */}
          <div className="fixed inset-x-3 bottom-3 z-50 top-16">
            <InAppDeliveryChat
              orderId={chatDeliveryId}
              currentRole="courier"
              currentUserName="Moussa Diallo"
              onClose={() => setChatDeliveryId(null)}
            />
          </div>
        </>
      )}
    </div>
  );
}
