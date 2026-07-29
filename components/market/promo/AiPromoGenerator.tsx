'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Sparkles, Bot, Zap, Globe, Heart, CheckCircle2, RefreshCw } from 'lucide-react';

type AiPromoGeneratorProps = {
  isDarkMode: boolean;
};

export default function AiPromoGenerator({ isDarkMode }: AiPromoGeneratorProps) {
  const [userProfile, setUserProfile] = useState<'étudiant' | 'pro' | 'fidèle' | 'visiteur'>('fidèle');
  const [selectedRegion, setSelectedRegion] = useState<string>('Sénégal - Dakar');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedCode, setGeneratedCode] = useState<{ code: string; discount: string; desc: string } | null>(null);

  const handleGenerateAiPromo = () => {
    setIsGenerating(true);
    toast.info("🤖 IA Master Heaven Terrence : Analyse du profil et géolocalisation en cours...");

    setTimeout(() => {
      setIsGenerating(false);

      const codePrefix = selectedRegion.split(' - ')[0].substring(0, 3).toUpperCase();
      const codeData = {
        code: `${codePrefix}-AI-${Math.floor(100 + Math.random() * 900)}`,
        discount: userProfile === 'étudiant' ? '-15%' : userProfile === 'pro' ? '-20%' : '-10%',
        desc: `Code dynamique généré pour profil ${userProfile} (${selectedRegion})`
      };

      setGeneratedCode(codeData);
      toast.success(`✨ Code promo IA géolocalisé généré : ${codeData.code}`);
    }, 1200);
  };

  return (
    <div className={`p-6 rounded-3xl border backdrop-blur-2xl shadow-xl space-y-6 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-[#00E5FF]/30 text-white' : 'bg-white border-[#00E5FF]/30 text-slate-950'
    }`}>
      
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-purple-500/20 to-[#00E5FF]/20 text-[#00E5FF] border border-purple-500/30">
            <Bot size={24} />
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-wider">Générateur IA Market & Comportemental</h4>
            <p className="text-[11px] text-slate-400">Supervisé par l'IA Master Heaven Terrence</p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-purple-500/20 text-purple-300 uppercase">
          IA Active ⚡
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Profil Utilisateur Détecté :</label>
          <select
            value={userProfile}
            onChange={(e) => setUserProfile(e.target.value as any)}
            className="w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none"
          >
            <option value="fidèle" className="bg-[#0A1F44]">Client Fidèle / Panier Actif</option>
            <option value="étudiant" className="bg-[#0A1F44]">Profil Étudiant (-15%)</option>
            <option value="pro" className="bg-[#0A1F44]">Partenaire / Vendeur Pro</option>
            <option value="visiteur" className="bg-[#0A1F44]">Nouveau Visiteur</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Région / Ville Géolocalisée :</label>
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white outline-none font-mono"
          >
            <optgroup label="AFRIQUE DE L'OUEST" className="bg-[#071630] text-[#00E5FF]">
              <option value="Sénégal - Dakar">Sénégal - Dakar</option>
              <option value="Sénégal - Thiès">Sénégal - Thiès</option>
              <option value="Sénégal - Saint-Louis">Sénégal - Saint-Louis</option>
              <option value="Côte d'Ivoire - Abidjan">Côte d'Ivoire - Abidjan</option>
              <option value="Côte d'Ivoire - Bouaké">Côte d'Ivoire - Bouaké</option>
              <option value="Mali - Bamako">Mali - Bamako</option>
              <option value="Burkina Faso - Ouagadougou">Burkina Faso - Ouagadougou</option>
              <option value="Guinée - Conakry">Guinée - Conakry</option>
              <option value="Bénin - Cotonou">Bénin - Cotonou</option>
              <option value="Togo - Lomé">Togo - Lomé</option>
            </optgroup>

            <optgroup label="AFRIQUE CENTRALE" className="bg-[#071630] text-[#FF7A00]">
              <option value="Congo - Brazzaville">Congo - Brazzaville</option>
              <option value="Congo - Pointe-Noire">Congo - Pointe-Noire</option>
              <option value="RD Congo - Kinshasa">RD Congo - Kinshasa</option>
              <option value="RD Congo - Lubumbashi">RD Congo - Lubumbashi</option>
              <option value="Cameroun - Douala">Cameroun - Douala</option>
              <option value="Cameroun - Yaoundé">Cameroun - Yaoundé</option>
              <option value="Gabon - Libreville">Gabon - Libreville</option>
              <option value="Tchad - N'Djamena">Tchad - N'Djamena</option>
            </optgroup>

            <optgroup label="EUROPE & INTERNATIONAL" className="bg-[#071630] text-purple-300">
              <option value="France - Paris">France - Paris</option>
              <option value="France - Lyon">France - Lyon</option>
              <option value="France - Marseille">France - Marseille</option>
              <option value="Belgique - Bruxelles">Belgique - Bruxelles</option>
              <option value="Canada - Montréal">Canada - Montréal</option>
            </optgroup>
          </select>
        </div>
      </div>

      <button
        onClick={handleGenerateAiPromo}
        disabled={isGenerating}
        className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-500 via-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider shadow-md hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-2"
      >
        {isGenerating ? (
          <>
            <RefreshCw size={16} className="animate-spin" />
            <span>Génération IA en cours...</span>
          </>
        ) : (
          <>
            <Sparkles size={16} />
            <span>Générer un Code Promo Dynamique & Solidaire</span>
          </>
        )}
      </button>

      {generatedCode && (
        <div className="p-4 rounded-2xl bg-purple-950/20 border border-purple-500/40 space-y-2 animate-fadeIn font-mono">
          <div className="flex items-center justify-between">
            <span className="text-base font-black text-[#00E5FF] bg-black/50 px-3 py-1 rounded-xl border border-purple-500/30">
              {generatedCode.code}
            </span>
            <span className="text-emerald-400 font-bold">{generatedCode.discount}</span>
          </div>
          <p className="text-[11px] text-purple-200 font-sans">{generatedCode.desc}</p>
          <div className="pt-2 border-t border-purple-500/20 flex items-center gap-1.5 text-[10px] text-[#FF7A00]">
            <Heart size={12} className="fill-[#FF7A00]" /> Lié automatiquement au micro-don solidaire de la Fondation FHT.
          </div>
        </div>
      )}

    </div>
  );
}