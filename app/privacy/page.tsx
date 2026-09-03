'use client';

import { ShieldCheck, Lock } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function PrivacyPage() {
  const router = useRouter();

  return (
    <main className="min-h-screen-dvh bg-[#090D16] text-[#F3F4F6] py-12 px-4 sm:px-8 lg:px-12 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 opacity-20 blur-3xl">
        <div className="absolute top-0 left-0 w-[150%] h-[150%] bg-gradient-to-br from-[#00E5FF]/20 via-transparent to-purple-900/20" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto space-y-12">
        <div className="flex items-center gap-4 border-b border-white/10 pb-6">
          <button onClick={() => router.back()} className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold transition-all">
            ← Retour
          </button>
          <ShieldCheck className="text-[#00E5FF]" size={32} />
          <h1 className="text-3xl md:text-4xl font-black uppercase tracking-wider text-white">
            Politique de Confidentialité
          </h1>
        </div>

        <div className="space-y-8 text-slate-300 leading-relaxed text-sm md:text-base">
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-[#00E5FF]/20 flex items-center justify-center text-[#00E5FF]">1</span>
              Conformité CDP (Sénégal) & RGPD
            </h2>
            <p>
              Novakorax accorde une importance absolue à la sécurité de vos données. Notre traitement est conforme aux directives de la <strong>Commission des Données Personnelles du Sénégal (CDP)</strong> ainsi qu'aux standards européens du <strong>RGPD</strong>.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-[#00E5FF]/20 flex items-center justify-center text-[#00E5FF]">2</span>
              Collecte et Consentement
            </h2>
            <p>
              Nous collectons uniquement les données nécessaires au bon traitement de vos commandes et à la sécurisation de votre compte. Votre consentement explicite est requis et tracé cryptographiquement dans nos bases de données.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-[#00E5FF]/20 flex items-center justify-center text-[#00E5FF]">3</span>
              Droit à l'oubli et Sécurité
            </h2>
            <div className="p-4 rounded-xl border border-[#00E5FF]/30 bg-[#00E5FF]/10">
              <p className="flex items-center gap-2 font-semibold text-white mb-2">
                <Lock size={16} /> Sécurité Infaillible
              </p>
              <p>
                Vous disposez d'un droit d'accès, de rectification, et de suppression totale (droit à l'oubli) de vos données, accessible directement depuis votre espace profil. Nos communications sont chiffrées selon les protocoles de sécurité OWASP de haut niveau.
              </p>
            </div>
          </section>
        </div>

        <div className="border-t border-white/10 pt-8 mt-12 text-center text-xs text-slate-500">
          <p>Dernière mise à jour : 3 Septembre 2026</p>
          <p className="mt-2">
            Consultez nos <Link href="/terms" className="text-[#00E5FF] hover:underline">Conditions Générales de Vente</Link> ou nos <Link href="/legal" className="text-[#00E5FF] hover:underline">Mentions Légales</Link>.
          </p>
        </div>
      </div>
    </main>
  );
}
