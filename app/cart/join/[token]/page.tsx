'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';
import { Users, Loader2, ShieldAlert, CheckCircle, ArrowRight } from 'lucide-react';

interface JoinPageProps {
  params: Promise<{
    token: string;
  }>;
}

export default function JoinCollaborativeCartPage({ params }: JoinPageProps) {
  const router = useRouter();
  const { token } = use(params);

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [cartInfo, setCartInfo] = useState<{ id: string; hostName: string } | null>(null);

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setErrorMessage("Jeton de partage manquant.");
      return;
    }

    const joinCart = async () => {
      try {
        // 1. Récupérer l'identité de l'utilisateur invité (simulation ou NextAuth)
        let guestUserId = sessionStorage.getItem('novakorax_collab_user_id');
        if (!guestUserId) {
          guestUserId = `user-${Math.random().toString(36).substring(2, 9)}`;
          sessionStorage.setItem('novakorax_collab_user_id', guestUserId);
        }

        let guestName = localStorage.getItem('novakorax_user_name') || sessionStorage.getItem('novakorax_collab_user_name');
        if (!guestName) {
          guestName = `Invité-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
          sessionStorage.setItem('novakorax_collab_user_name', guestName);
        }

        // 2. Récupérer le panier correspondant au share_token
        const { data: cart, error: cartError } = await supabase
          .from('carts')
          .select('id, host_user_id')
          .eq('share_token', token)
          .eq('status', 'active')
          .single();

        if (cartError || !cart) {
          setStatus('error');
          setErrorMessage("Ce panier collaboratif n'existe pas ou a déjà été validé.");
          return;
        }

        // 3. Récupérer le nom de l'hôte pour l'affichage
        const { data: hostUser } = await supabase
          .from('users')
          .select('name')
          .eq('id', cart.host_user_id)
          .single();

        const hostName = hostUser?.name || "un utilisateur Novakorax";
        setCartInfo({ id: cart.id, hostName });

        // 4. Inscrire automatiquement l'invité dans la table cart_participants
        const { error: joinError } = await supabase
          .from('cart_participants')
          .upsert(
            {
              cart_id: cart.id,
              user_id: guestUserId,
              status: 'active'
            },
            { onConflict: 'cart_id,user_id' }
          );

        if (joinError) {
          console.error("Erreur lors de l'inscription au panier:", joinError.message);
          setStatus('error');
          setErrorMessage("Impossible de vous ajouter en tant que participant.");
          return;
        }

        // Notification d'activité en temps réel inter-onglets via BroadcastChannel
        const channel = new BroadcastChannel(`nkx_collab_${token}`);
        channel.postMessage('update');
        channel.close();

        setStatus('success');
        toast.success(`⚡ Vous avez rejoint le panier de ${hostName} !`);

        // Redirection automatique après 2 secondes vers le dashboard client
        setTimeout(() => {
          router.push(`/dashboard?collabCode=${token}`);
        }, 2500);

      } catch (err: any) {
        console.error("Erreur inattendue :", err);
        setStatus('error');
        setErrorMessage(err.message || "Une erreur interne est survenue.");
      }
    };

    joinCart();
  }, [token, router]);

  return (
    <main className="min-h-screen bg-[#0B0F19] text-[#F3F4F6] flex items-center justify-center px-4">
      <div className="w-full max-w-md p-8 rounded-3xl bg-[#0E244E]/90 border border-[#00E5FF]/30 shadow-[0_0_50px_rgba(0,229,255,0.15)] text-center space-y-6 animate-fadeIn">
        
        {/* LOGO NOVAKORAX GLOW */}
        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-[#FF7A00] to-[#00E5FF] p-[1px] shadow-[0_0_20px_rgba(0,229,255,0.3)]">
          <div className="w-full h-full bg-[#0E244E] rounded-2xl flex items-center justify-center font-black text-xl text-[#00E5FF]">
            N
          </div>
        </div>

        {/* LOADING STATE */}
        {status === 'loading' && (
          <div className="space-y-4 py-4">
            <Loader2 className="w-10 h-10 mx-auto text-[#00E5FF] animate-spin" />
            <h2 className="text-sm font-black uppercase tracking-wider">Connexion au panier collaboratif...</h2>
            <p className="text-xs text-slate-400">Vérification du lien d'invitation et synchronisation en direct.</p>
          </div>
        )}

        {/* SUCCESS STATE */}
        {status === 'success' && (
          <div className="space-y-4 py-4">
            <CheckCircle className="w-12 h-12 mx-auto text-emerald-400 animate-pulse" />
            <div>
              <h2 className="text-base font-black uppercase tracking-wider text-emerald-400">Accès Autorisé ✓</h2>
              <p className="text-xs text-slate-200 mt-2">
                Vous rejoignez le panier partagé de <strong className="text-[#FF7A00]">{cartInfo?.hostName}</strong>.
              </p>
            </div>
            <p className="text-[11px] text-slate-400">Redirection automatique vers l'espace d'achat en cours...</p>
            <button 
              onClick={() => router.push(`/dashboard?collabCode=${token}`)}
              className="mt-2 w-full py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer hover:opacity-90 transition-all"
            >
              Accéder au panier maintenant <ArrowRight size={14} />
            </button>
          </div>
        )}

        {/* ERROR STATE */}
        {status === 'error' && (
          <div className="space-y-4 py-4">
            <ShieldAlert className="w-12 h-12 mx-auto text-rose-500" />
            <div>
              <h2 className="text-base font-black uppercase tracking-wider text-rose-500">Lien Invalide</h2>
              <p className="text-xs text-slate-400 mt-2">{errorMessage}</p>
            </div>
            <button 
              onClick={() => router.push('/')}
              className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs uppercase tracking-wider cursor-pointer transition-all"
            >
              Retour à l'Accueil
            </button>
          </div>
        )}

      </div>
    </main>
  );
}
