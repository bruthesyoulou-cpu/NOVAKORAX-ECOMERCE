'use client';

import React, { useState, useEffect } from 'react';
import { Package, X, Send, MapPin, Phone, User, DollarSign, Target, CheckCircle2, Search, Crosshair, RefreshCw } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { triggerHapticClick } from '@/utils/haptic';
import { toast } from 'sonner';

type CreateParcelModalProps = {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
};

export default function CreateParcelModal({ isOpen, onClose, isDarkMode }: CreateParcelModalProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    receiverName: '',
    receiverPhone: '',
    receiverAddress: '',
    parcelType: 'standard',
    cashToCollect: ''
  });

  // Autocomplete states
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

  // Map Picker states
  const [showMapPicker, setShowMapPicker] = useState(false);

  useEffect(() => {
    if (!showMapPicker) return;
    
    // Inject Leaflet CSS
    const linkId = 'leaflet-css-create-parcel';
    if (!document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    // Inject Leaflet JS
    const scriptId = 'leaflet-js-create-parcel';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = initMap;
      document.head.appendChild(script);
    } else {
      if ((window as any).L) {
        initMap();
      } else {
        const script = document.getElementById(scriptId) as HTMLScriptElement;
        script.addEventListener('load', initMap);
      }
    }

    let map: any = null;

    function initMap() {
      const L = (window as any).L;
      if (!L) return;

      const mapContainer = document.getElementById('parcel-map-picker');
      if (!mapContainer) return;
      if (mapContainer.innerHTML !== '') {
        mapContainer.innerHTML = ''; 
      }

      map = L.map('parcel-map-picker').setView([-4.2634, 15.2429], 13); // Brazzaville par défaut

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
      }).addTo(map);

      // Géolocalisation pour centrer sur la position de l'utilisateur
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((pos) => {
          map.setView([pos.coords.latitude, pos.coords.longitude], 15);
        });
      }

      // Sélection au clic
      map.on('click', async (e: any) => {
        const { lat, lng } = e.latlng;
        toast.loading("Recherche de l'adresse...");
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
          const data = await res.json();
          toast.dismiss();
          
          if (data && data.display_name) {
            setFormData(prev => ({ ...prev, receiverAddress: data.display_name }));
            setShowMapPicker(false);
            setSearchResults([]); // Reset autocomplete
            toast.success("Adresse capturée avec succès !");
            triggerHapticClick();
          } else {
            setFormData(prev => ({ ...prev, receiverAddress: `${lat.toFixed(5)}, ${lng.toFixed(5)}` }));
            setShowMapPicker(false);
            toast.success("Coordonnées capturées !");
            triggerHapticClick();
          }
        } catch (err) {
          toast.dismiss();
          toast.error("Erreur de géocodage.");
        }
      });
    }

    return () => {
      if (map) {
        map.remove();
      }
    };
  }, [showMapPicker]);

  const handleAddressChange = (val: string) => {
    setFormData({ ...formData, receiverAddress: val });
    if (searchTimeout) clearTimeout(searchTimeout);
    if (val.length > 3) {
      setIsSearching(true);
      const timeout = setTimeout(async () => {
        try {
          // Limitation de la recherche au Congo par défaut avec countrycodes=cg (optionnel, on garde global pour l'instant)
          const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(val)}&limit=5`);
          const data = await res.json();
          setSearchResults(data);
        } catch (err) {
          console.error(err);
        } finally {
          setIsSearching(false);
        }
      }, 800);
      setSearchTimeout(timeout);
    } else {
      setSearchResults([]);
    }
  };

  const selectSuggestion = (address: string) => {
    triggerHapticClick();
    setFormData({ ...formData, receiverAddress: address });
    setSearchResults([]);
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    triggerHapticClick();

    try {
      const { data: { user } } = await supabase.auth.getUser();
      const senderId = user?.id || '00000000-0000-0000-0000-000000000000';
      const orderNumber = `CMD-${Math.floor(1000 + Math.random() * 9000)}`;

      const { error } = await supabase
        .from('deliveries')
        .insert([{
          order_number: orderNumber,
          sender_id: senderId,
          receiver_name: formData.receiverName,
          receiver_phone: formData.receiverPhone,
          receiver_address: formData.receiverAddress,
          parcel_type: formData.parcelType,
          cash_to_collect: parseFloat(formData.cashToCollect) || 0,
          status: 'pending'
        }]);

      if (error) throw error;

      toast.success(`Colis ${orderNumber} enregistré en Base de Données !`);
      
      const channel = supabase.channel('novakorax-delivery-gps');
      await channel.send({
        type: 'broadcast',
        event: 'new_parcel_alert',
        payload: { orderNumber, receiverAddress: formData.receiverAddress }
      });
      supabase.removeChannel(channel);

      onClose();
      setFormData({
        receiverName: '',
        receiverPhone: '',
        receiverAddress: '',
        parcelType: 'standard',
        cashToCollect: ''
      });
      setSearchResults([]);

    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Erreur critique lors de la création du colis.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
      <div className={`relative w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden ${
        isDarkMode ? 'bg-[#0A101F] border-cyan-500/30' : 'bg-white border-slate-200'
      }`}>
        
        {/* Vue Alternative : Map Picker */}
        {showMapPicker ? (
          <div className="flex flex-col h-[500px]">
            <div className={`p-4 flex items-center justify-between border-b ${
              isDarkMode ? 'border-white/10 bg-white/5' : 'border-slate-100 bg-slate-50'
            }`}>
              <h3 className={`font-bold text-sm uppercase flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                <Crosshair size={16} className="text-cyan-400" /> Touchez la carte pour pointer l'adresse
              </h3>
              <button 
                onClick={() => setShowMapPicker(false)}
                className={`p-1.5 rounded-full ${isDarkMode ? 'bg-white/10 text-white' : 'bg-slate-200 text-slate-800'}`}
              >
                <X size={16} />
              </button>
            </div>
            <div id="parcel-map-picker" className="flex-1 w-full bg-slate-800 relative z-0"></div>
          </div>
        ) : (
          /* Vue Normale : Formulaire */
          <>
            <div className={`p-5 flex items-center justify-between border-b ${
              isDarkMode ? 'border-white/10 bg-white/5' : 'border-slate-100 bg-slate-50'
            }`}>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400">
                  <Package size={20} />
                </div>
                <div>
                  <h2 className={`font-black uppercase tracking-wider ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    Création de Dispatch
                  </h2>
                  <p className="text-xs text-slate-400 font-mono">Connexion BDD Supabase • Zéro Mock</p>
                </div>
              </div>
              <button 
                onClick={() => { triggerHapticClick(); onClose(); }}
                className={`p-2 rounded-full transition-colors ${
                  isDarkMode ? 'hover:bg-white/10 text-slate-400' : 'hover:bg-slate-200 text-slate-500'
                }`}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="space-y-4">
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <User size={12} /> Destinataire
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="Nom complet"
                      value={formData.receiverName}
                      onChange={(e) => setFormData({...formData, receiverName: e.target.value})}
                      className={`w-full p-3 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 ${
                        isDarkMode 
                          ? 'bg-black/50 border-white/10 text-white focus:border-cyan-500 focus:ring-cyan-500/20' 
                          : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-cyan-500 focus:ring-cyan-500/20'
                      }`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Phone size={12} /> Téléphone
                    </label>
                    <input
                      required
                      type="tel"
                      placeholder="+242 06..."
                      value={formData.receiverPhone}
                      onChange={(e) => setFormData({...formData, receiverPhone: e.target.value})}
                      className={`w-full p-3 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 ${
                        isDarkMode 
                          ? 'bg-black/50 border-white/10 text-white focus:border-cyan-500 focus:ring-cyan-500/20' 
                          : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-cyan-500 focus:ring-cyan-500/20'
                      }`}
                    />
                  </div>
                </div>

                <div className="space-y-1.5 relative">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Target size={12} /> Adresse de Livraison (GPS/Manuel)
                  </label>
                  <div className="relative flex items-center gap-2">
                    <div className="relative flex-1">
                      {isSearching ? (
                        <RefreshCw size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-400 animate-spin" />
                      ) : (
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      )}
                      
                      <input
                        required
                        type="text"
                        placeholder="Ex: Poto-Poto, Rue des Mboshi"
                        value={formData.receiverAddress}
                        onChange={(e) => handleAddressChange(e.target.value)}
                        className={`w-full pl-10 p-3 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 ${
                          isDarkMode 
                            ? 'bg-black/50 border-white/10 text-white focus:border-cyan-500 focus:ring-cyan-500/20' 
                            : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-cyan-500 focus:ring-cyan-500/20'
                        }`}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowMapPicker(true)}
                      className={`p-3 rounded-xl border transition-all ${
                        isDarkMode 
                          ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20' 
                          : 'bg-cyan-50 border-cyan-200 text-cyan-600 hover:bg-cyan-100'
                      }`}
                      title="Pointer sur la carte GPS"
                    >
                      <MapPin size={20} />
                    </button>
                  </div>

                  {/* Dropdown de suggestions Nominatim */}
                  {searchResults.length > 0 && (
                    <div className={`absolute left-0 right-14 top-full mt-2 z-10 rounded-xl border shadow-xl max-h-48 overflow-y-auto ${
                      isDarkMode ? 'bg-[#0f172a] border-cyan-500/30' : 'bg-white border-slate-200'
                    }`}>
                      {searchResults.map((res: any, idx: number) => (
                        <div 
                          key={idx}
                          onClick={() => selectSuggestion(res.display_name)}
                          className={`p-3 text-xs cursor-pointer border-b last:border-b-0 transition-colors ${
                            isDarkMode 
                              ? 'border-white/5 hover:bg-white/5 text-slate-300' 
                              : 'border-slate-100 hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          {res.display_name}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Package size={12} /> Type de Colis
                    </label>
                    <select
                      value={formData.parcelType}
                      onChange={(e) => setFormData({...formData, parcelType: e.target.value})}
                      className={`w-full p-3 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 ${
                        isDarkMode 
                          ? 'bg-black/50 border-white/10 text-white focus:border-cyan-500 focus:ring-cyan-500/20' 
                          : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-cyan-500 focus:ring-cyan-500/20'
                      }`}
                    >
                      <option value="standard">Standard</option>
                      <option value="express">Express 🚀</option>
                      <option value="fragile">Fragile 🍷</option>
                      <option value="cold">Chaîne du froid ❄️</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <DollarSign size={12} /> À Encaisser (FCFA)
                    </label>
                    <input
                      type="number"
                      placeholder="0.00"
                      value={formData.cashToCollect}
                      onChange={(e) => setFormData({...formData, cashToCollect: e.target.value})}
                      className={`w-full p-3 rounded-xl border text-sm transition-all focus:outline-none focus:ring-2 ${
                        isDarkMode 
                          ? 'bg-black/50 border-white/10 text-white focus:border-cyan-500 focus:ring-cyan-500/20' 
                          : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-cyan-500 focus:ring-cyan-500/20'
                      }`}
                    />
                  </div>
                </div>

              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full p-4 rounded-xl font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg ${
                  loading
                    ? 'bg-slate-500 cursor-not-allowed opacity-70'
                    : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white hover:scale-[1.02]'
                }`}
              >
                {loading ? (
                  <RefreshCw size={18} className="animate-spin" />
                ) : (
                  <>
                    <Send size={18} />
                    Émettre le Dispatch au réseau (Supabase)
                  </>
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
