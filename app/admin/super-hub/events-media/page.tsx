'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ArrowLeft, Plus, Calendar, Image as ImageIcon, Video, Trash2, ShieldAlert, Sparkles, Upload, Eye, ToggleLeft, ToggleRight } from 'lucide-react';
import Link from 'next/link';
import MediaUploaderModal from '@/components/admin/MediaUploaderModal';

type AppEvent = {
  id: string;
  title: string;
  description: string;
  event_type: 'vip_drop' | 'live_shopping' | 'donation_campaign';
  countdown_target: string;
  status: 'upcoming' | 'active' | 'ended';
  image_url?: string;
};

type MediaAsset = {
  url: string;
  type: 'image' | 'video';
  name: string;
  resolution?: string;
  size: string;
  optimized: boolean;
  date: string;
};

const DEFAULT_EVENTS: AppEvent[] = [
  {
    id: 'evt-1',
    title: 'VIP Drop: Veste Cyberpunk Obsidian FHT',
    description: 'Edition ultra-limitée minée sur la blockchain Heaven Terrence.',
    event_type: 'vip_drop',
    countdown_target: new Date(Date.now() + 86400000 * 2).toISOString(), // Dans 2 jours
    status: 'upcoming',
    image_url: 'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?q=80&w=300'
  },
  {
    id: 'evt-2',
    title: 'Live Shopping: Streetwear & Korax Score Drop',
    description: 'Session en direct pour échanger vos points de karma solidaires.',
    event_type: 'live_shopping',
    countdown_target: new Date(Date.now() + 86400000).toISOString(), // Dans 1 jour
    status: 'active',
    image_url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=300'
  }
];

const DEFAULT_MEDIA: MediaAsset[] = [
  {
    url: 'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?q=80&w=300',
    type: 'image',
    name: 'obsidian_jacket_banner.png',
    resolution: '1200x800',
    size: '1.2 MB',
    optimized: false,
    date: '24 Juil 2026 - 12:45'
  },
  {
    url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=300',
    type: 'image',
    name: 'live_shopping_teaser.webp',
    resolution: '1080x1080',
    size: '340 KB',
    optimized: true,
    date: '25 Juil 2026 - 10:15'
  }
];

export default function EventsMediaPage() {
  const [events, setEvents] = useState<AppEvent[]>([]);
  const [mediaList, setMediaList] = useState<MediaAsset[]>([]);
  const [isUploaderOpen, setIsUploaderOpen] = useState(false);

  // Formulaire événement
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [eventType, setEventType] = useState<'vip_drop' | 'live_shopping' | 'donation_campaign'>('vip_drop');
  const [countdownTarget, setCountdownTarget] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    // Charger événements
    const savedEvents = localStorage.getItem('novakorax_app_events');
    if (savedEvents) {
      try {
        setEvents(JSON.parse(savedEvents));
      } catch (e) {
        setEvents(DEFAULT_EVENTS);
      }
    } else {
      setEvents(DEFAULT_EVENTS);
      localStorage.setItem('novakorax_app_events', JSON.stringify(DEFAULT_EVENTS));
    }

    // Charger médias
    const savedMedia = localStorage.getItem('novakorax_admin_media_assets');
    if (savedMedia) {
      try {
        setMediaList(JSON.parse(savedMedia));
      } catch (e) {
        setMediaList(DEFAULT_MEDIA);
      }
    } else {
      setMediaList(DEFAULT_MEDIA);
      localStorage.setItem('novakorax_admin_media_assets', JSON.stringify(DEFAULT_MEDIA));
    }
  }, []);

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !countdownTarget) {
      toast.error("Veuillez renseigner au moins le titre et la date de l'événement.");
      return;
    }

    const newEvent: AppEvent = {
      id: `evt-${Date.now()}`,
      title,
      description,
      event_type: eventType,
      countdown_target: new Date(countdownTarget).toISOString(),
      status: 'upcoming',
      image_url: imageUrl || 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?q=80&w=300'
    };

    const updated = [newEvent, ...events];
    setEvents(updated);
    localStorage.setItem('novakorax_app_events', JSON.stringify(updated));

    // Propagation globale de l'événement
    window.dispatchEvent(new CustomEvent('novakorax_new_event_published', { detail: newEvent }));
    window.dispatchEvent(new Event('storage'));

    toast.success(`📅 Événement "${title}" planifié avec succès !`);

    // Reset
    setTitle('');
    setDescription('');
    setCountdownTarget('');
    setImageUrl('');
  };

  const handleToggleEventStatus = (id: string) => {
    const updated = events.map(evt => {
      if (evt.id === id) {
        const nextStatus = evt.status === 'upcoming' ? 'active' : evt.status === 'active' ? 'ended' : 'upcoming';
        toast.info(`Statut de l'événement mis à jour vers [${nextStatus}]`);
        return { ...evt, status: nextStatus as any };
      }
      return evt;
    });
    setEvents(updated);
    localStorage.setItem('novakorax_app_events', JSON.stringify(updated));
    window.dispatchEvent(new Event('storage'));
  };

  const handleDeleteEvent = (id: string) => {
    const updated = events.filter(evt => evt.id !== id);
    setEvents(updated);
    localStorage.setItem('novakorax_app_events', JSON.stringify(updated));
    toast.success("Événement supprimé.");
  };

  const handleSelectMedia = (url: string, type: 'image' | 'video', info?: any) => {
    setImageUrl(url); // Auto-remplir l'image de l'événement
    
    // Mettre à jour la galerie locale
    const newAsset: MediaAsset = {
      url,
      type,
      name: info?.name || 'media_upload',
      resolution: info?.resolution,
      size: info?.size || 'N/A',
      optimized: !!info?.optimized,
      date: new Date().toLocaleString()
    };
    
    const updatedMedia = [newAsset, ...mediaList];
    setMediaList(updatedMedia);
    localStorage.setItem('novakorax_admin_media_assets', JSON.stringify(updatedMedia));
  };

  return (
    <div className="min-h-screen bg-[#090D16] text-[#F3F4F6] p-6 sm:p-10 font-sans space-y-8">
      {/* En-tête */}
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
              Drops VIP & Gestionnaire de Médias
            </h1>
            <p className="text-xs text-slate-400">Planifiez les lancements solidaires FHT et gérez vos visuels.</p>
          </div>
        </div>
        <button
          onClick={() => setIsUploaderOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-500 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-lg"
        >
          <Upload size={14} /> Ouvrir l'Asset Studio
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Créateur d'événements */}
        <div className="lg:col-span-1 p-6 rounded-3xl bg-[#0A1F44]/90 border border-white/10 space-y-6">
          <div className="border-b border-white/5 pb-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-orange-400 flex items-center gap-2">
              <Plus size={16} /> Planifier un Drop / Événement
            </h3>
          </div>

          <form onSubmit={handleCreateEvent} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs text-slate-400 font-mono">Titre de l'événement :</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Drop Veste Obsidian..."
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400 font-mono">Type d'événement :</label>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value as any)}
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none"
              >
                <option value="vip_drop">Drop VIP Limitée</option>
                <option value="live_shopping">Session Live Shopping</option>
                <option value="donation_campaign">Campagne de Don solidaire FHT</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400 font-mono">Cible Compte à Rebours (countdown) :</label>
              <input
                type="datetime-local"
                required
                value={countdownTarget}
                onChange={(e) => setCountdownTarget(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400 font-mono">URL Image Bannière :</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none font-mono"
                />
                <button
                  type="button"
                  onClick={() => setIsUploaderOpen(true)}
                  className="px-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-xs"
                  title="Sélectionner ou téléverser depuis l'Asset Studio"
                >
                  <ImageIcon size={16} />
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400 font-mono">Description / Notes :</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Détaillez le déroulement du drop..."
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-600 text-white font-black text-xs uppercase tracking-wider hover:opacity-95 transition-all shadow-lg cursor-pointer"
            >
              Créer l'Événement
            </button>
          </form>
        </div>

        {/* Liste des Événements & Galerie */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Section Événements Actifs */}
          <div className="p-6 rounded-3xl bg-[#0A1F44]/90 border border-white/10 space-y-4">
            <h3 className="text-sm font-black uppercase tracking-wider text-orange-400 flex items-center gap-2">
              <Calendar size={16} /> Événements programmés ({events.length})
            </h3>
            
            <div className="space-y-3">
              {events.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">Aucun événement de planifié.</p>
              ) : (
                events.map(evt => (
                  <div key={evt.id} className="p-4 rounded-2xl bg-black/40 border border-white/15 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <img src={evt.image_url} alt="Banner" className="w-14 h-14 object-cover rounded-xl border border-white/10 shrink-0" />
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold text-white">{evt.title}</h4>
                        <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded ${
                          evt.event_type === 'vip_drop' ? 'bg-cyan-500/10 text-cyan-400' : 'bg-purple-500/10 text-purple-400'
                        }`}>
                          {evt.event_type}
                        </span>
                        <p className="text-[10px] text-slate-400 font-mono">Date cible : {new Date(evt.countdown_target).toLocaleString()}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleEventStatus(evt.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                          evt.status === 'active' 
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : evt.status === 'ended'
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : 'bg-white/5 text-slate-400'
                        }`}
                      >
                        {evt.status}
                      </button>
                      <button
                        onClick={() => handleDeleteEvent(evt.id)}
                        className="p-2 rounded-xl bg-white/5 hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Section Assets Médias */}
          <div className="p-6 rounded-3xl bg-[#0A1F44]/90 border border-white/10 space-y-4">
            <h3 className="text-sm font-black uppercase tracking-wider text-[#00E5FF] flex items-center gap-2">
              <ImageIcon size={16} /> Asset Studio / Galerie CDN
            </h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {mediaList.map((media, idx) => (
                <div key={idx} className="group relative p-2 rounded-2xl bg-black/40 border border-white/10 hover:border-cyan-500/40 transition-all flex flex-col space-y-2">
                  <div className="aspect-video w-full rounded-xl bg-black/50 overflow-hidden border border-white/5 relative">
                    <img src={media.url} alt="Media" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => { setImageUrl(media.url); toast.success("Image sélectionnée pour le formulaire."); }}
                        className="px-2.5 py-1 rounded bg-[#00E5FF] text-slate-950 font-black text-[9px] uppercase"
                      >
                        Sélectionner
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1 px-1">
                    <p className="text-[10px] font-bold text-white truncate">{media.name}</p>
                    <div className="flex justify-between items-center text-[8px] text-slate-400 font-mono">
                      <span>{media.size}</span>
                      {media.optimized && (
                        <span className="text-emerald-400 font-bold uppercase">Optimisé WebP</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Asset Studio Uploader */}
      <MediaUploaderModal
        isOpen={isUploaderOpen}
        onClose={() => setIsUploaderOpen(false)}
        onSelectFile={handleSelectMedia}
        isDarkMode={true}
      />
    </div>
  );
}
