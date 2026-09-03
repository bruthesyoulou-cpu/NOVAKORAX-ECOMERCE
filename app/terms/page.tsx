'use client';

import { ShieldCheck, Scale, HandHeart } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function TermsPage() {
  const router = useRouter();

  return (
    <main className="min-h-screen-dvh bg-[#090D16] text-[#F3F4F6] py-12 px-4 sm:px-8 lg:px-12 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 opacity-20 blur-3xl">
        <div className="absolute top-0 right-0 w-[150%] h-[150%] bg-gradient-to-bl from-[#00E5FF]/20 via-transparent to-[#FF7A00]/20" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto space-y-12">
        <div className="flex items-center gap-4 border-b border-white/10 pb-6">
          <button onClick={() => router.back()} className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold transition-all">
            ← Retour
          </button>
          <Scale className="text-[#00E5FF]" size={32} />
          <h1 className="text-3xl md:text-4xl font-black uppercase tracking-wider text-white">
            Conditions Générales de Vente (CGV)
          </h1>
        </div>

        <div className="space-y-8 text-slate-300 leading-relaxed text-sm md:text-base">
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-[#00E5FF]/20 flex items-center justify-center text-[#00E5FF]">1</span>
              Préambule & Délais de Livraison
            </h2>
            <p>
              Bienvenue sur Novakorax. Nos présentes CGV définissent les règles d'utilisation du Market Streetwear de luxe.
              Les délais de livraison varient de 24h à 72h selon votre zone (Dakar, Régions). Une option Express 2H est disponible pour certains articles.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-[#00E5FF]/20 flex items-center justify-center text-[#00E5FF]">2</span>
              Politique de Retours
            </h2>
            <p>
              Conformément à la législation, vous disposez d'un délai de rétractation de 7 jours après réception de votre commande, à condition que l'article soit dans son état d'origine, non porté, et avec ses étiquettes scellées (Tag Novakorax intact). Les sous-vêtements ne sont pas remboursables.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-bold text-[#FF7A00] uppercase tracking-wider flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-[#FF7A00]/20 flex items-center justify-center text-[#FF7A00]">
                <HandHeart size={16} />
              </span>
              Clause de Don Solidaire (Fondation FHT)
            </h2>
            <div className="p-4 rounded-xl border border-[#FF7A00]/30 bg-[#FF7A00]/10">
              <p className="font-semibold text-white mb-2">Engagement Caritatif Officiel :</p>
              <p>
                En effectuant un achat sur Novakorax, vous acceptez qu'<strong>exactement 2% du montant total TTC de votre commande</strong> soit reversé directement et de manière transparente à la Fondation Heaven Terrence (FHT) pour le financement de cliniques et d'initiatives solidaires. Ce don est inclus dans le prix affiché et n'entraîne aucun surcoût pour le client.
              </p>
            </div>
          </section>
        </div>

        <div className="border-t border-white/10 pt-8 mt-12 text-center text-xs text-slate-500">
          <p>Dernière mise à jour : 3 Septembre 2026</p>
          <p className="mt-2">
            Consultez notre <Link href="/privacy" className="text-[#00E5FF] hover:underline">Politique de Confidentialité</Link> ou nos <Link href="/legal" className="text-[#00E5FF] hover:underline">Mentions Légales</Link>.
          </p>
        </div>
      </div>
    </main>
  );
}
