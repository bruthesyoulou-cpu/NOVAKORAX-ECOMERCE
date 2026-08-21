'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Crown, Heart, Sparkles, Loader2 } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import VendorPricingCards from '@/components/auth/VendorPricingCards';

type VendorSubscriptionPrivilegesProps = {
  isDarkMode: boolean;
  isAdminBypass?: boolean;
  currentVendorTier: string;
  onTierChange: (tier: any) => void;
};

export default function VendorSubscriptionPrivileges({
  isDarkMode,
  currentVendorTier,
  onTierChange,
}: VendorSubscriptionPrivilegesProps) {
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [activePlanDetails, setActivePlanDetails] = useState<any>(null);

  useEffect(() => {
    const loadUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
        loadSubscriptionDetails(user.id);
      }
    };
    loadUser();
  }, [currentVendorTier]);

  const loadSubscriptionDetails = async (uid: string) => {
    try {
      const { data, error } = await supabase
        .from('vendor_subscriptions')
        .select('*')
        .eq('vendor_id', uid)
        .maybeSingle();

      if (!error && data) {
        setActivePlanDetails(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectPlan = async (planId: 'free' | 'basic' | 'pro' | 'vip', priceFcfa: number) => {
    if (!userId) {
      toast.error("Veuillez vous connecter pour modifier votre abonnement.");
      return;
    }

    setLoading(true);
    toast.info("Initialisation de la transaction d’abonnement...");

    try {
      // Simulation Mobile Money / Stripe selon le plan (si payant)
      if (priceFcfa > 0) {
        toast.loading(`En attente de paiement Mobile Money/Stripe (${priceFcfa.toLocaleString()} FCFA)...`);
        await new Promise((resolve) => setTimeout(resolve, 2000));
        toast.dismiss();
      }

      // Execution de la procedure stockee PostgreSQL
      const { error } = await supabase.rpc('process_vendor_subscription', {
        p_vendor_id: userId,
        p_plan_tier: planId,
        p_amount_fcfa: priceFcfa
      });

      if (error) {
        throw new Error(error.message);
      }

      toast.success(`👑 Formule ${planId.toUpperCase()} activee avec succes !`);
      
      // Mettre a jour l'etat local et notifier le composant parent
      onTierChange(planId === 'vip' ? 'vip' : planId);
      loadSubscriptionDetails(userId);
    } catch (err: any) {
      console.error(err);
      toast.error(`Erreur d’activation : ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`p-6 md:p-8 rounded-3xl border backdrop-blur-2xl shadow-2xl space-y-8 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-slate-200 text-slate-950'
    }`}>
      {/* En-tete */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h3 className="text-xl font-black uppercase tracking-wider flex items-center gap-2">
            <Crown className="text-amber-400" size={24} /> Gestion de votre Formule d’Abonnement
          </h3>
          <p className="text-xs text-slate-400">
            Ajustez votre niveau d’abonnement en temps reel. Les modifications prennent effet immediatement.
          </p>
        </div>

        {activePlanDetails && (
          <div className="px-4 py-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
            <Sparkles size={14} />
            <span>Formule Active : <b className="uppercase">{activePlanDetails.plan_tier}</b> (Expire le {new Date(activePlanDetails.expires_at).toLocaleDateString()})</span>
          </div>
        )}
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-4">
          <Loader2 className="w-10 h-10 text-[#00E5FF] animate-spin" />
          <p className="text-xs text-slate-400 font-mono">Traitement de l’abonnement en cours...</p>
        </div>
      ) : (
        <VendorPricingCards
          selectedPlan={(currentVendorTier === 'business' ? 'pro' : currentVendorTier) as any}
          onSelectPlan={handleSelectPlan}
          isDarkMode={isDarkMode}
        />
      )}
    </div>
  );
}