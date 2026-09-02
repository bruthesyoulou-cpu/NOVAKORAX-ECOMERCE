'use client';

import React, { useState } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { Send, Bot } from 'lucide-react';

export default function AdminDirectivesControl() {
  const [directive, setDirective] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSendDirective = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!directive.trim()) {
      toast.error("Veuillez saisir une directive.");
      return;
    }
    
    setIsSending(true);
    try {
      const payload = {
        event_type: 'master_directive',
        severity: 'INFO',
        message: directive,
        details: { source: 'Admin Panel', timestamp: new Date().toISOString() }
      };

      const { error } = await supabase
        .from('ai_master_telemetry')
        .insert(payload);

      if (!error) {
        toast.success("Directive envoyée aux sous-agents.");
        setDirective('');
        
        // Emitting a Realtime event (using a dummy channel for the broadcast)
        const channel = supabase.channel('ai_master_directives');
        await channel.send({
          type: 'broadcast',
          event: 'new_directive',
          payload
        });
        supabase.removeChannel(channel);
      } else {
        toast.error("Erreur lors de l'envoi de la directive.");
      }
    } catch (err) {
      // Fallback
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="p-6 bg-black/30 border border-white/10 rounded-2xl animate-fadeIn">
      <h3 className="text-lg font-black uppercase text-[#00E5FF] flex items-center gap-2 mb-4">
        <Bot size={20} /> Contrôle & Directives
      </h3>
      <p className="text-xs text-slate-400 mb-6">
        Saisissez un ordre en langage naturel. HEAVEN TERRENCE se chargera de le router vers l'agent approprié (KATH, Sentinelle, etc.).
      </p>

      <form onSubmit={handleSendDirective} className="space-y-4">
        <textarea
          value={directive}
          onChange={e => setDirective(e.target.value)}
          placeholder="Ex: 'KATH, désactive les promos sur les produits d'hiver' ou 'Sentinelle, verrouille les IP d'Europe de l'Est'."
          rows={4}
          className="w-full bg-black/50 border border-white/15 rounded-xl p-4 text-sm text-white outline-none focus:border-[#00E5FF] resize-none transition-colors"
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSending}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black uppercase tracking-wider flex items-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            <Send size={16} />
            {isSending ? "Envoi en cours..." : "Envoyer la directive"}
          </button>
        </div>
      </form>
    </div>
  );
}
