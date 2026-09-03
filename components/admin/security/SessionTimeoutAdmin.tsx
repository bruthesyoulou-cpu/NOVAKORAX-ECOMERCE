'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { Clock, Save, ShieldCheck } from 'lucide-react';

type Policy = {
  id: string;
  role: string;
  inactivity_timeout_minutes: number;
};

export default function SessionTimeoutAdmin() {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchPolicies();
  }, []);

  const fetchPolicies = async () => {
    try {
      const { data, error } = await supabase
        .from('session_security_policies')
        .select('*')
        .order('role');

      if (!error && data) {
        setPolicies(data);
      }
    } catch (err) {} finally {
      setLoading(false);
    }
  };

  const updatePolicy = (id: string, value: number) => {
    setPolicies(policies.map(p => p.id === id ? { ...p, inactivity_timeout_minutes: value } : p));
  };

  const handleSave = async () => {
    setSaving(true);
    let successCount = 0;
    
    for (const policy of policies) {
      try {
        const { error } = await supabase
          .from('session_security_policies')
          .update({ inactivity_timeout_minutes: policy.inactivity_timeout_minutes })
          .eq('id', policy.id);
        
        if (!error) successCount++;
      } catch (err) {}
    }

    setSaving(false);
    if (successCount === policies.length) {
      toast.success("Politiques de session mises à jour avec succès.");
    } else {
      toast.error("Certaines politiques n'ont pas pu être mises à jour.");
    }
  };

  if (loading) {
    return <div className="text-white text-sm p-4 animate-pulse">Chargement des politiques...</div>;
  }

  return (
    <div className="bg-[#0A1F44] border border-cyan-500/30 rounded-3xl p-6 shadow-2xl">
      <div className="flex items-center gap-3 mb-6 border-b border-cyan-500/20 pb-4">
        <div className="p-3 rounded-xl bg-cyan-500/20 text-cyan-400">
          <Clock size={24} />
        </div>
        <div>
          <h3 className="text-lg font-black text-white uppercase tracking-wider">
            Politiques d'Expiration de Session
          </h3>
          <p className="text-sm text-cyan-400">Gestion des délais d'inactivité (OWASP)</p>
        </div>
      </div>

      <div className="space-y-4">
        {policies.map(policy => (
          <div key={policy.id} className="flex items-center justify-between p-4 rounded-xl bg-black/40 border border-white/5">
            <div className="flex items-center gap-3">
              <ShieldCheck className="text-slate-400" size={18} />
              <div>
                <p className="text-sm font-bold text-white uppercase">{policy.role}</p>
                <p className="text-[10px] text-slate-400">Délai avant purge automatique</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={1440}
                value={policy.inactivity_timeout_minutes}
                onChange={(e) => updatePolicy(policy.id, parseInt(e.target.value) || 0)}
                className="w-20 px-3 py-2 bg-black/60 border border-cyan-500/30 rounded-lg text-white text-center focus:outline-none focus:border-cyan-400"
              />
              <span className="text-xs text-slate-400 font-bold">MIN</span>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="mt-6 w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-black text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2"
      >
        {saving ? 'Enregistrement...' : (
          <>
            <Save size={18} /> Sauvegarder les Politiques
          </>
        )}
      </button>
    </div>
  );
}
