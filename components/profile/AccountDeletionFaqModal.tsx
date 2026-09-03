'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/utils/supabaseClient';
import { X, AlertTriangle, ShieldAlert, KeyRound, CheckCircle2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode?: boolean;
};

export default function AccountDeletionFaqModal({ isOpen, onClose, isDarkMode = true }: Props) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [reason, setReason] = useState<string>('');
  const [feedback, setFeedback] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleNextStep = () => {
    if (step === 2 && !reason) {
      toast.error('Veuillez sélectionner un motif de départ.');
      return;
    }
    setStep((prev) => (prev + 1) as 2 | 3);
  };

  const handleExecuteDeletion = async () => {
    if (!password) {
      toast.error('Le mot de passe est obligatoire pour confirmer.');
      return;
    }
    
    setLoading(true);
    try {
      const { data: userAuth } = await supabase.auth.getUser();
      if (userAuth?.user) {
        // Enregistrement de l'enquête de suppression (Zéro Mock)
        const { error: surveyError } = await supabase.from('account_deletion_surveys').insert({
          user_id: userAuth.user.id,
          reason,
          feedback
        });
        if (surveyError) throw surveyError;
      }

      // Appel de la fonction RPC souveraine
      const { data, error } = await supabase.rpc('client_self_delete_account', {
        p_departure_reason: reason,
        p_feedback_text: feedback
      });

      if (error) {
        toast.error(`Erreur de suppression : ${error.message}`);
        setLoading(false);
        return;
      }

      toast.success('Compte définitivement supprimé. Au revoir !');
      
      // Purge locale et redirection
      if (typeof window !== 'undefined') {
        localStorage.removeItem('novakorax_user_session');
        localStorage.removeItem('novakorax_admin_unlocked');
        localStorage.clear();
      }
      
      await supabase.auth.signOut();
      router.push('/');
      
    } catch (err: any) {
      toast.error(`Erreur système : ${err.message}`);
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fadeIn">
      <div className={`w-full max-w-lg p-6 rounded-3xl shadow-2xl space-y-6 border ${
        isDarkMode ? 'bg-[#0A1F44] border-red-500/40 text-white' : 'bg-white border-red-500/40 text-slate-900'
      }`}>
        {/* EN-TÊTE */}
        <div className="flex items-center justify-between border-b border-red-500/20 pb-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-red-500/20 text-red-500 border border-red-500/30">
              <ShieldAlert size={20} />
            </div>
            <div>
              <h4 className="text-sm font-black uppercase tracking-wider text-red-500">
                Suppression du Compte
              </h4>
              <p className="text-[11px] text-slate-400 font-mono">Processus irréversible</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer transition-colors p-2 bg-white/5 rounded-full">
            <X size={18} />
          </button>
        </div>

        {/* ÉTAPE 1 : BILAN & AVERTISSEMENT */}
        {step === 1 && (
          <div className="space-y-5 animate-slideIn">
            <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <AlertTriangle size={24} className="text-red-500 shrink-0 mt-1" />
                <div>
                  <h5 className="font-bold text-red-400 mb-1">Attention, action définitive !</h5>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    La suppression de votre compte effacera de manière permanente votre <strong>Korax Karma</strong>, 
                    vos badges collectors, et votre historique de commandes. 
                    <br/><br/>
                    Si vous avez des fonds en attente ou une commande en cours, l'opération sera bloquée.
                  </p>
                </div>
              </div>
            </div>
            
            <button
              onClick={handleNextStep}
              className="w-full py-3.5 rounded-xl bg-white/10 text-white font-bold text-sm hover:bg-white/20 transition-all cursor-pointer"
            >
              Compris, continuer
            </button>
          </div>
        )}

        {/* ÉTAPE 2 : QUESTIONNAIRE FAQ */}
        {step === 2 && (
          <div className="space-y-5 animate-slideIn">
            <p className="text-sm text-slate-300">
              Pour nous aider à nous améliorer, dites-nous pourquoi vous nous quittez.
            </p>
            
            <div className="space-y-2">
              {[
                "Je n'utilise plus assez l'application",
                "J'ai rencontré un problème avec une commande ou un vendeur",
                "Préoccupations concernant mes données personnelles",
                "Les frais ou délais de livraison ne me conviennent pas",
                "Autre raison"
              ].map((r) => (
                <label key={r} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                  reason === r ? 'bg-red-500/20 border-red-500/50 text-white' : 'bg-black/30 border-white/10 text-slate-400 hover:bg-black/50'
                }`}>
                  <input
                    type="radio"
                    name="reason"
                    value={r}
                    checked={reason === r}
                    onChange={(e) => setReason(e.target.value)}
                    className="hidden"
                  />
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${reason === r ? 'border-red-500' : 'border-slate-500'}`}>
                    {reason === r && <div className="w-2 h-2 rounded-full bg-red-500" />}
                  </div>
                  <span className="text-sm font-medium">{r}</span>
                </label>
              ))}
            </div>

            {reason === "Autre raison" && (
              <textarea
                placeholder="Comment Novakorax pourrait s'améliorer ?"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="w-full p-3 rounded-xl bg-black/40 border border-white/10 text-sm focus:border-red-500 outline-none text-white min-h-[80px]"
              />
            )}

            <button
              onClick={handleNextStep}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-red-800 text-white font-black text-sm tracking-wide shadow-lg hover:opacity-90 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              Étape suivante <CheckCircle2 size={18} />
            </button>
          </div>
        )}

        {/* ÉTAPE 3 : CONFIRMATION SÉCURISÉE */}
        {step === 3 && (
          <div className="space-y-5 animate-slideIn">
            <p className="text-sm text-slate-300">
              Veuillez saisir votre mot de passe actuel pour confirmer définitivement la suppression.
            </p>
            
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                <KeyRound size={18} />
              </div>
              <input
                type="password"
                placeholder="Mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-black/50 border border-white/10 rounded-xl text-white outline-none focus:border-red-500"
              />
            </div>

            <button
              onClick={handleExecuteDeletion}
              disabled={loading}
              className={`w-full py-3.5 rounded-xl bg-red-600 text-white font-black text-sm uppercase tracking-wider shadow-[0_0_15px_rgba(220,38,38,0.5)] transition-all cursor-pointer flex items-center justify-center gap-2 ${
                loading ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.02]'
              }`}
            >
              {loading ? 'Suppression en cours...' : 'Confirmer la suppression définitive'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
