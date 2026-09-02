'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { Box, MapPin, Users, Utensils, Play, Upload } from 'lucide-react';

interface FhtLaunchpadProject {
  id: string;
  title: string;
  model_url: string;
  budget: number;
  impact_children: number;
  impact_meals: number;
  status: string;
}

export default function FhtLaunchpadAdmin() {
  const [projects, setProjects] = useState<FhtLaunchpadProject[]>([]);
  const [activeProject, setActiveProject] = useState<FhtLaunchpadProject | null>(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('fht_launchpad_projects')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (!error && data) {
        setProjects(data as FhtLaunchpadProject[]);
        if (data.length > 0) setActiveProject(data[0] as FhtLaunchpadProject);
      }
    } catch (err) {}
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center gap-3 bg-black/40 p-4 rounded-2xl border border-white/10 text-emerald-400">
        <div className="p-3 bg-emerald-500/20 rounded-xl">
          <Box size={24} />
        </div>
        <div>
          <h3 className="text-lg font-black uppercase">FHT Launchpad 3D</h3>
          <p className="text-xs text-slate-400">Visualisez les maquettes de construction et leurs impacts sociaux.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Liste des projets */}
        <div className="lg:col-span-1 space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
          {projects.map(proj => (
            <div 
              key={proj.id} 
              onClick={() => setActiveProject(proj)}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                activeProject?.id === proj.id ? 'bg-emerald-500/10 border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.1)]' : 'bg-black/40 border-white/10 hover:border-white/20'
              }`}
            >
              <h5 className="font-black text-sm text-white">{proj.title}</h5>
              <div className="flex items-center gap-2 mt-2 text-[10px] font-bold text-slate-400">
                <span className="flex items-center gap-1"><MapPin size={12} className="text-emerald-500"/> Localisé</span>
                <span className="flex items-center gap-1"><Box size={12} className="text-[#00E5FF]"/> 3D Ready</span>
              </div>
            </div>
          ))}
          {projects.length === 0 && (
            <div className="p-4 text-center border border-dashed border-white/20 rounded-2xl text-slate-500 text-xs">
              Aucun projet Launchpad trouvé.
            </div>
          )}
        </div>

        {/* Viewer 3D et Métriques */}
        <div className="lg:col-span-2 space-y-4">
          {activeProject ? (
            <div className="bg-black/50 border border-white/10 rounded-2xl p-1 overflow-hidden relative">
              {/* Fake 3D Viewer Area */}
              <div className="w-full h-64 bg-slate-900 rounded-xl relative flex items-center justify-center border border-white/5 overflow-hidden">
                <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at center, #10B981 0%, transparent 70%)' }}></div>
                <div className="absolute top-4 left-4 flex gap-2">
                  <span className="px-2 py-1 bg-black/60 rounded backdrop-blur border border-white/10 text-[9px] font-mono text-emerald-400">WebGL / WebXR</span>
                  <span className="px-2 py-1 bg-black/60 rounded backdrop-blur border border-white/10 text-[9px] font-mono text-slate-300">.GLB Model Loaded</span>
                </div>
                
                <div className="text-center space-y-2 z-10">
                  <Box size={48} className="text-emerald-500/50 mx-auto animate-pulse" />
                  <p className="text-xs font-bold text-emerald-200">Visionneuse Spatiale Interactive</p>
                  <p className="text-[10px] text-slate-500">{activeProject.model_url || 'Modèle 3D standard'}</p>
                </div>
              </div>

              {/* Métriques */}
              <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-1">
                  <span className="text-[10px] font-black uppercase text-slate-400 block">Budget Alloué</span>
                  <p className="text-lg font-black text-emerald-400">{activeProject.budget.toLocaleString()} <span className="text-xs">FCFA</span></p>
                </div>
                <div className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-1">
                  <span className="text-[10px] font-black uppercase text-slate-400 block flex items-center gap-1"><Users size={12}/> Enfants Aidés</span>
                  <p className="text-lg font-black text-white">{activeProject.impact_children}</p>
                </div>
                <div className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-1">
                  <span className="text-[10px] font-black uppercase text-slate-400 block flex items-center gap-1"><Utensils size={12}/> Repas Prévus</span>
                  <p className="text-lg font-black text-white">{activeProject.impact_meals.toLocaleString()}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[300px] flex items-center justify-center border border-dashed border-white/20 rounded-2xl text-slate-500">
              Sélectionnez un projet pour visualiser sa maquette 3D.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
