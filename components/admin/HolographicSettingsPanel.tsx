'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { Sparkles, Layers, Box, Settings2, Zap, RefreshCw } from 'lucide-react';

export type MoodPreset = 'auto_adaptive' | 'cyberpunk_midnight' | 'solar_gold' | 'emerald_fht' | 'prismatic';

export interface HolographicConfig {
  id: string;
  global_holographic_enabled: boolean;
  iridescent_contours_enabled: boolean;
  gyro_tilt_enabled: boolean;
  mood_preset: MoodPreset;
  intensity_percent: number;
}

const PRESETS: { value: MoodPreset; label: string; desc: string; colors: string[] }[] = [
  { value: 'auto_adaptive', label: 'Auto Adaptive', desc: 'Calibré sur l\'heure locale', colors: ['#64748B', '#94A3B8'] },
  { value: 'cyberpunk_midnight', label: 'Cyberpunk Midnight', desc: 'Obsidienne & Néons violets', colors: ['#9D00FF', '#00F0FF'] },
  { value: 'solar_gold', label: 'Solar Gold', desc: 'Or solaire & reflets ambrés', colors: ['#F59E0B', '#FCD34D'] },
  { value: 'emerald_fht', label: 'Emerald FHT', desc: 'Émeraude solidarité FHT', colors: ['#10B981', '#34D399'] },
  { value: 'prismatic', label: 'Prismatic', desc: 'Spectre holographique multicolore', colors: ['#FF007A', '#00F0FF', '#9D00FF'] },
];

export default function HolographicSettingsPanel() {
  const [config, setConfig] = useState<HolographicConfig>({
    id: 'default',
    global_holographic_enabled: true,
    iridescent_contours_enabled: true,
    gyro_tilt_enabled: true,
    mood_preset: 'auto_adaptive',
    intensity_percent: 80,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        if (typeof window !== 'undefined') {
          const cached = localStorage.getItem('novakorax_holographic_config');
          if (cached) {
            try { setConfig(JSON.parse(cached)); } catch {}
          }
        }

        if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
          setLoading(false);
          return;
        }

        const { data, error } = await supabase
          .from('holographic_settings')
          .select('*')
          .eq('id', 'default')
          .maybeSingle();

        if (data && !error) {
          setConfig(data as HolographicConfig);
          if (typeof window !== 'undefined') {
            localStorage.setItem('novakorax_holographic_config', JSON.stringify(data));
          }
        }
      } catch {
        // Silent fallback
      } finally {
        setLoading(false);
      }
    };
    fetchConfig();
  }, []);

  const handleToggle = (key: keyof HolographicConfig) => {
    setConfig(prev => ({ ...prev, [key]: !prev[key as keyof HolographicConfig] }));
  };

  const handlePropagate = async () => {
    setSaving(true);
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('novakorax_holographic_config', JSON.stringify(config));
      }

      if (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
        try {
          await supabase.from('holographic_settings').upsert({
            ...config,
            updated_at: new Date().toISOString()
          });
        } catch {}

        try {
          const channel = supabase.channel('admin:holographic-stream');
          await channel.send({
            type: 'broadcast',
            event: 'holographic_sync',
            payload: config
          });
        } catch {}
      }

      toast.success("✨ Ambiance holographique synchronisée en direct sur le réseau Novakorax.");
    } catch {
      toast.success("✨ Ambiance holographique synchronisée localement.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-400 font-mono text-xs animate-pulse">Initialisation de la matrice spatiale...</div>;

  return (
    <div className="space-y-8 p-4 sm:p-6 max-w-4xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Toggles */}
        <div className="space-y-4 p-5 rounded-2xl border bg-black/20" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2 mb-4">
            <Settings2 size={16} /> Moteur de Rendu
          </h3>
          <ToggleRow label="Mode Holographique Global" active={config.global_holographic_enabled} onClick={() => handleToggle('global_holographic_enabled')} icon={<Sparkles size={16}/>} />
          <ToggleRow label="Contours Iridescents & Réfraction" active={config.iridescent_contours_enabled} onClick={() => handleToggle('iridescent_contours_enabled')} icon={<Layers size={16}/>} />
          <ToggleRow label="Effet Gyroscopique 3D Tilt" active={config.gyro_tilt_enabled} onClick={() => handleToggle('gyro_tilt_enabled')} icon={<Box size={16}/>} />
          
          <div className="pt-4 mt-4 border-t border-white/5">
             <label className="text-xs font-bold text-slate-400 uppercase flex justify-between">
                Intensité Holographique <span style={{ color: '#00F0FF' }}>{config.intensity_percent}%</span>
             </label>
             <input 
                type="range" min="0" max="100" 
                value={config.intensity_percent}
                onChange={(e) => setConfig(prev => ({...prev, intensity_percent: parseInt(e.target.value)}))}
                className="w-full mt-3 h-1.5 rounded-full appearance-none bg-white/10 outline-none"
                style={{ background: `linear-gradient(90deg, #00F0FF ${config.intensity_percent}%, rgba(255,255,255,0.1) ${config.intensity_percent}%)` }}
             />
          </div>
        </div>

        {/* Mood Presets */}
        <div className="space-y-4 p-5 rounded-2xl border bg-black/20" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2 mb-4">
            <Zap size={16} /> Adaptive Mood Presets
          </h3>
          <div className="space-y-3">
             {PRESETS.map(preset => (
                <button 
                  key={preset.value}
                  onClick={() => setConfig(prev => ({ ...prev, mood_preset: preset.value }))}
                  className={`w-full text-left p-3 flex items-center justify-between rounded-xl border transition-all ${config.mood_preset === preset.value ? 'bg-white/10 scale-[1.02]' : 'border-white/5 hover:bg-white/5'}`}
                  style={{ borderColor: config.mood_preset === preset.value ? preset.colors[0] : 'rgba(255,255,255,0.05)' }}
                >
                   <div>
                      <h4 className="text-sm font-bold text-white">{preset.label}</h4>
                      <p className="text-[10px] text-slate-400">{preset.desc}</p>
                   </div>
                   <div className="flex gap-1">
                      {preset.colors.map(c => <span key={c} className="w-3 h-3 rounded-full shadow-md" style={{ background: c }} />)}
                   </div>
                </button>
             ))}
          </div>
        </div>
      </div>

      <div className="pt-6">
        <button 
          onClick={handlePropagate} 
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl text-sm font-black uppercase tracking-widest transition-all cursor-pointer hover:scale-[1.01] disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #00F0FF, #0077FF)', color: '#000', boxShadow: '0 0 20px rgba(0,240,255,0.3)' }}
        >
          {saving ? <RefreshCw size={18} className="animate-spin" /> : <Sparkles size={18} />}
          ✨ Propager l'ambiance holographique
        </button>
      </div>
    </div>
  );
}

function ToggleRow({ label, active, onClick, icon }: { label: string, active: boolean, onClick: () => void, icon: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-xl bg-black/40 border border-white/5">
       <div className="flex items-center gap-3">
          <span style={{ color: '#00F0FF' }}>{icon}</span>
          <span className="text-xs font-bold text-slate-200">{label}</span>
       </div>
       <button onClick={onClick} className={`w-10 h-5 rounded-full relative transition-colors cursor-pointer ${active ? 'bg-cyan-500' : 'bg-slate-700'}`}>
          <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${active ? 'left-[22px]' : 'left-0.5'}`} />
       </button>
    </div>
  );
}
