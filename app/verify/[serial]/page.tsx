'use client';

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Sparkles, 
  Database, 
  CheckCircle2, 
  ArrowLeft, 
  QrCode, 
  Tag, 
  Lock, 
  Globe, 
  RefreshCw,
  Coins
} from 'lucide-react';
import { VerificationResponse } from '@/types/nfc';
import ComponentErrorBoundary from '@/components/ui/ComponentErrorBoundary';

interface VerifyPageProps {
  params: Promise<{
    serial: string;
  }>;
}

export default function PublicNfcVerificationPage({ params }: VerifyPageProps) {
  const resolvedParams = use(params);
  const serial = resolvedParams.serial;

  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<VerificationResponse | null>(null);

  const fetchVerification = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/nfc/verify?serial=${encodeURIComponent(serial)}`);
      const data: VerificationResponse = await res.json();
      setResult(data);
    } catch {
      setResult({
        valid: false,
        message: 'Impossible de contacter le registre Blockchain FHT.',
        verifiedAt: new Date().toISOString(),
        error: 'NETWORK_ERROR',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (serial) {
      fetchVerification();
    }
  }, [serial]);

  return (
    <ComponentErrorBoundary fallbackTitle="Erreur de vérification du certificat">
      <div className="min-h-screen bg-[#090D16] text-white flex flex-col justify-between p-4 sm:p-6 md:p-12 relative overflow-hidden">
        
        {/* Lueur de fond Cyberpunk */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-gradient-to-b from-[#00E5FF]/10 via-[#FF7A00]/5 to-transparent blur-3xl pointer-events-none" />

        {/* En-tête */}
        <header className="max-w-4xl mx-auto w-full flex items-center justify-between z-10 border-b border-white/10 pb-6">
          <Link href="/" className="flex items-center gap-2 text-slate-400 hover:text-white transition-all text-xs font-bold">
            <ArrowLeft size={16} /> Retour à la boutique
          </Link>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-[#00E5FF]/10 text-[#00E5FF] border border-[#00E5FF]/30 flex items-center gap-1.5">
              <Lock size={12} /> NTAG213 SHA-256
            </span>
          </div>
        </header>

        {/* Contenu Central du Certificat */}
        <main className="max-w-2xl mx-auto w-full my-auto py-8 z-10 space-y-6 animate-fadeIn">
          
          {loading ? (
            <div className="p-12 rounded-3xl bg-black/50 border border-white/10 text-center space-y-4 backdrop-blur-xl">
              <RefreshCw size={36} className="text-[#00E5FF] animate-spin mx-auto" />
              <h3 className="text-base font-bold">Interrogation du registre Blockchain FHT...</h3>
              <p className="text-xs text-slate-400 font-mono">Décodage de la signature cryptographique {serial}</p>
            </div>
          ) : result?.valid && result.item ? (
            /* CERTIFICAT VALIDE ET AUTHENTIFIÉ */
            <div className="rounded-3xl border border-[#00E5FF]/40 bg-gradient-to-b from-black/80 to-[#0A1F44]/90 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl space-y-6">
              
              {/* Badge d'Authenticité */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
                <div className="flex items-center gap-3">
                  <div className="p-3.5 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    <ShieldCheck size={32} />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 block">
                      Titre de Propriété Numérique Scellé
                    </span>
                    <h1 className="text-xl font-black text-white">{result.item.productName}</h1>
                  </div>
                </div>

                <span className="px-3.5 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                  100% AUTHENTIQUE
                </span>
              </div>

              {/* Spécifications de la Pièce & Puce NFC */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/5 space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Numéro de Série Unique</span>
                  <span className="text-sm font-mono font-black text-amber-400">{result.item.serialNumber}</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/5 space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">UID Puce NFC Gravée</span>
                  <span className="text-xs font-mono text-[#00E5FF]">{result.item.nfcTagUid}</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/5 space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Date de Scellement</span>
                  <span className="text-xs font-mono text-slate-300">{result.item.mintDate}</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/5 space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Redevance Solidaire FHT</span>
                  <span className="text-xs font-mono text-emerald-400 font-bold">
                    {result.item.resaleRoyaltyPercentage}% lors de chaque revente
                  </span>
                </div>
              </div>

              {/* Preuve Cryptographique Blockchain */}
              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-400 uppercase flex items-center gap-1.5 font-bold">
                    <Database size={12} className="text-[#00E5FF]" /> Ancrage Blockchain FHT
                  </span>
                  <span className="text-[9px] font-mono text-emerald-400">Merkle Tree Validé</span>
                </div>
                <div className="text-[10px] font-mono bg-black/60 p-2.5 rounded-xl border border-white/5 text-slate-300 break-all">
                  <span className="text-slate-500 block text-[9px]">HASH DE BLOC :</span>
                  {result.item.blockchainBlockHash}
                </div>
              </div>

              {/* Revente & Statut Marché */}
              {result.item.isListedForResale && (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold text-amber-400 uppercase">Disponible en Seconde Main</span>
                    <p className="text-xs text-white font-mono font-bold">
                      Prix : {result.item.resalePrice?.toLocaleString()} FCFA
                    </p>
                  </div>
                  <Link
                    href="/"
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF7A00] to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-md hover:opacity-90 transition-all"
                  >
                    Acheter
                  </Link>
                </div>
              )}

              {/* Engagement & Standard */}
              <div className="text-center pt-2 text-[11px] text-slate-400 space-y-1">
                <p>Émis par <strong>{result.item.provenance.brand}</strong> en partenariat avec la <strong>{result.item.provenance.foundation}</strong>.</p>
                <p className="font-mono text-[9px] text-slate-500">Norme : {result.item.provenance.authenticityStandard}</p>
              </div>

            </div>
          ) : (
            /* CERTIFICAT NON RECONNU */
            <div className="rounded-3xl border border-rose-500/40 bg-rose-950/20 p-8 text-center space-y-6 backdrop-blur-xl shadow-2xl">
              <div className="p-4 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30 w-16 h-16 mx-auto flex items-center justify-center">
                <ShieldAlert size={36} />
              </div>
              <div className="space-y-2">
                <h2 className="text-lg font-black text-white">Certificat Non Authentifié</h2>
                <p className="text-xs text-slate-300 leading-relaxed max-w-md mx-auto">
                  Le numéro de série <span className="font-mono font-bold text-rose-400">{serial}</span> ne correspond à aucun titre de propriété scellé sur le registre officiel Novakorax.
                </p>
              </div>
              <div className="pt-2">
                <Link
                  href="/"
                  className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-all inline-flex items-center gap-2"
                >
                  <ArrowLeft size={14} /> Revenir à l'accueil
                </Link>
              </div>
            </div>
          )}

        </main>

        {/* Pied de page */}
        <footer className="max-w-4xl mx-auto w-full text-center text-[10px] text-slate-500 py-4 border-t border-white/5 z-10">
          © {new Date().getFullYear()} Novakorax Inc. & Heaven Terrence Foundation (FHT). Tous droits réservés.
        </footer>

      </div>
    </ComponentErrorBoundary>
  );
}
