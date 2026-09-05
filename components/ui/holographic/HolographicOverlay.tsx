'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/utils/supabaseClient';

export type MoodPreset = 'auto_adaptive' | 'cyberpunk_midnight' | 'solar_gold' | 'emerald_fht' | 'prismatic';

export interface HolographicConfig {
  id: string;
  global_holographic_enabled: boolean;
  iridescent_contours_enabled: boolean;
  gyro_tilt_enabled: boolean;
  mood_preset: MoodPreset;
  intensity_percent: number;
}

export default function HolographicOverlay() {
  const [config, setConfig] = useState<HolographicConfig | null>(null);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        if (typeof window !== 'undefined') {
          const cached = localStorage.getItem('novakorax_holographic_config');
          if (cached) {
            try { setConfig(JSON.parse(cached)); } catch {}
          }
        }

        if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return;

        const { data, error } = await supabase.from('holographic_settings').select('*').eq('id', 'default').maybeSingle();
        if (data && !error) {
          setConfig(data as HolographicConfig);
          if (typeof window !== 'undefined') {
            localStorage.setItem('novakorax_holographic_config', JSON.stringify(data));
          }
        }
      } catch {
        // Fallback silencieux
      }
    };
    fetchConfig();

    let channel: ReturnType<typeof supabase.channel> | null = null;
    if (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      try {
        channel = supabase.channel('admin:holographic-stream')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'holographic_settings' }, (payload) => {
            if (payload?.new) setConfig(payload.new as HolographicConfig);
          })
          .on('broadcast', { event: 'holographic_sync' }, (payload) => {
            if (payload?.payload) setConfig(payload.payload as HolographicConfig);
          })
          .subscribe();
      } catch {}
    }

    return () => { 
      if (channel) {
        try { supabase.removeChannel(channel); } catch {}
      }
    };
  }, []);

  useEffect(() => {
    if (!config || !config.global_holographic_enabled) {
      document.documentElement.style.removeProperty('--holographic-blur');
      document.documentElement.style.removeProperty('--holographic-opacity');
      document.documentElement.removeAttribute('data-mood-preset');
      document.documentElement.classList.remove('gyro-tilt-mode');
      return;
    }

    const blurVal = (config.intensity_percent / 100) * 10;
    const opVal = config.intensity_percent / 100;

    document.documentElement.style.setProperty('--holographic-blur', `${blurVal}px`);
    document.documentElement.style.setProperty('--holographic-opacity', `${opVal}`);
    document.documentElement.setAttribute('data-mood-preset', config.mood_preset);

    if (config.gyro_tilt_enabled) {
      document.documentElement.classList.add('gyro-tilt-mode');
    } else {
      document.documentElement.classList.remove('gyro-tilt-mode');
    }
  }, [config]);

  if (!config || !config.global_holographic_enabled) return null;

  return (
    <div 
      className="pointer-events-none fixed inset-0 z-[9999] transition-opacity duration-1000 mix-blend-screen"
      style={{ opacity: config.intensity_percent / 100 }}
    >
      {config.iridescent_contours_enabled && (
        <div 
          className="absolute inset-0 pointer-events-none" 
          style={{
            background: 'radial-gradient(circle at center, transparent 40%, rgba(157,0,255,0.05) 80%, rgba(0,240,255,0.1) 100%)',
            backdropFilter: `blur(${(config.intensity_percent / 100) * 3}px)`
          }}
        />
      )}
    </div>
  );
}
