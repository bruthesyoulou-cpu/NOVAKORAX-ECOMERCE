'use client';

import { Building2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LegalPage() {
  const router = useRouter();

  return (
    <main className="min-h-screen-dvh bg-[#090D16] text-[#F3F4F6] py-12 px-4 sm:px-8 lg:px-12 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 opacity-20 blur-3xl">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] bg-gradient-to-tr from-[#00E5FF]/10 via-[#FF7A00]/10 to-transparent" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto space-y-12">
        <div className="flex items-center gap-4 border-b border-white/10 pb-6">
          <button onClick={() => router.back()} className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold transition-all">
            ← Retour
          </button>
          <Building2 className="text-[#00E5FF]" size={32} />
          <h1 className="text-3xl md:text-4xl font-black uppercase tracking-wider text-white">
            Mentions Légales
          </h1>
        </div>

        <div className="space-y-8 text-slate-300 leading-relaxed text-sm md:text-base">
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-white uppercase tracking-wider">Éditeur du site</h2>
            <p>
              Le site <strong>Novakorax</strong> est édité par la société Novakorax Corporation, SARL au capital de 1.000.000 FCFA, 
              immatriculée au Registre du Commerce et du Crédit Mobilier (RCCM) de Dakar sous le numéro SN-DKR-2026-B-XXXX.
            </p>
            <p>Siège social : Dakar, Sénégal.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-bold text-white uppercase tracking-wider">Nous contacter</h2>
            <p>
              Pour toute question relative aux mentions légales, vous pouvez nous contacter à l'adresse suivante :<br/>
              <strong>Email :</strong> <a href="mailto:admin@novakorax.com" className="text-[#00E5FF] hover:underline">admin@novakorax.com</a>
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-bold text-white uppercase tracking-wider">Hébergement</h2>
            <p>
              Le site est hébergé sur une infrastructure sécurisée garantissant la souveraineté des données. 
              Les services cloud et CDN sont propulsés par Vercel Inc. et Supabase.
            </p>
          </section>
        </div>

        <div className="border-t border-white/10 pt-8 mt-12 text-center text-xs text-slate-500">
          <p>Dernière mise à jour : 3 Septembre 2026</p>
          <p className="mt-2">
            Consultez nos <Link href="/terms" className="text-[#00E5FF] hover:underline">CGV</Link> ou notre <Link href="/privacy" className="text-[#00E5FF] hover:underline">Politique de Confidentialité</Link>.
          </p>
        </div>
      </div>
    </main>
  );
}
