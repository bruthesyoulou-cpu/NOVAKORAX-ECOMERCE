'use client';

import React, { useState } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { UserPlus, Save } from 'lucide-react';

export default function NewSubAgentTab() {
  const [formData, setFormData] = useState({
    code_name: '',
    display_name: '',
    role_description: '',
    system_prompt: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.code_name || !formData.display_name || !formData.system_prompt) {
      toast.error("Veuillez remplir les champs obligatoires (Code, Nom, Prompt).");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        code_name: formData.code_name,
        display_name: formData.display_name,
        role_description: formData.role_description,
        system_prompt: formData.system_prompt,
        is_active: true,
        model_provider: 'google_gemini',
        model_name: 'gemini-1.5-flash',
        temperature: 0.7
      };

      const { error } = await supabase.from('custom_ai_agents').insert(payload);

      if (!error) {
        toast.success(`✨ L'agent "${formData.display_name}" a été créé et intégré au réseau.`);
        setFormData({ code_name: '', display_name: '', role_description: '', system_prompt: '' });
      } else {
        toast.error("Erreur SQL lors de l'insertion du sous-agent.");
        console.error(error);
      }
    } catch (err) {
      // Fallback
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 bg-black/30 border border-white/10 rounded-2xl animate-fadeIn">
      <h3 className="text-lg font-black uppercase text-emerald-400 flex items-center gap-2 mb-6">
        <UserPlus size={20} /> Initialiser un Nouveau Sous-Agent
      </h3>

      <form onSubmit={handleCreateAgent} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase">Code système *</label>
            <input
              type="text"
              name="code_name"
              placeholder="Ex: ai_marketing"
              value={formData.code_name}
              onChange={handleChange}
              className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase">Nom d'affichage *</label>
            <input
              type="text"
              name="display_name"
              placeholder="Ex: IA Marketing & Promos"
              value={formData.display_name}
              onChange={handleChange}
              className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase">Rôle / Description</label>
          <input
            type="text"
            name="role_description"
            placeholder="Ex: Spécialiste de la génération de codes promos"
            value={formData.role_description}
            onChange={handleChange}
            className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase">System Prompt (Directives) *</label>
          <textarea
            name="system_prompt"
            placeholder="Tu es l'IA en charge du marketing..."
            value={formData.system_prompt}
            onChange={handleChange}
            rows={5}
            className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-emerald-500 font-mono resize-none"
          />
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-black uppercase tracking-wider flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <Save size={16} />
            {isSubmitting ? "Création en cours..." : "Créer l'agent"}
          </button>
        </div>
      </form>
    </div>
  );
}
