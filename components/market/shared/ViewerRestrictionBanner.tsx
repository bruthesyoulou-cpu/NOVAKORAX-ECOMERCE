'use client';

import { useState, useEffect } from 'react';
import { ShieldAlert, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/utils/supabaseClient';

export default function ViewerRestrictionBanner() {
  const [profileType, setProfileType] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfileType = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('profile_type')
            .eq('id', user.id)
            .maybeSingle();
          if (profile) {
            setProfileType(profile.profile_type);
          }
        }
      } catch (err) {
        console.error("Erreur lors de la recuperation du profil :", err);
      }
    };
    fetchProfileType();
    
    // Ecouter des modifications de session/profil si besoin
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      fetchProfileType();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Le bandeau s'affiche uniquement pour les clients (ou spectateurs)
  if (profileType !== 'client' && profileType !== 'user' && profileType !== 'spectateur') {
    return null;
  }

  return (
    <div className="w-full rounded-2xl border border-amber-500/30 bg-amber-500/10 backdrop-blur-md p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[0_0_20px_rgba(245,158,11,0.05)] animate-fadeIn">
      <div className="flex items-center gap-3.5">
        <div className="p-3 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 shrink-0">
          <ShieldAlert size={20} />
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-bold uppercase tracking-wider text-amber-300">Mode Spectateur Actif 👁️</h4>
            <span className="px-2 py-0.5 rounded-full text-[8px] font-mono font-bold bg-amber-500/20 text-amber-300 uppercase">Client</span>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Votre compte est actuellement en mode client spectateur. Vous pouvez aimer, commenter et acheter, mais la creation de posts, la mise en vente de produits et le Live Shopping sont reserves aux marchands certifies.
          </p>
        </div>
      </div>
      <Link href="/vendor/apply" className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black text-xs uppercase tracking-wider transition-all hover:scale-[1.02] shrink-0 flex items-center gap-2 cursor-pointer shadow-lg shadow-amber-500/25">
        Devenir Marchand <ArrowRight size={14} />
      </Link>
    </div>
  );
}
