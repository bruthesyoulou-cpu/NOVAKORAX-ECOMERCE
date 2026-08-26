'use client';

import React, { useState } from 'react';
import NfcIcon from './NfcIcon';
import CartIcon from './CartIcon';
import ProfileIcon from './ProfileIcon';
import ScannerIcon from './ScannerIcon';
import VipDropIcon from './VipDropIcon';
import { Copy, Check } from 'lucide-react';

export default function IconGallery() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const iconsList = [
    { id: 'NfcIcon', name: 'Puce NFC / Passeport Numérique', component: NfcIcon, desc: 'Rendu 3D obsidienne & or dégradé. Les ondes radio NFC s\'animent doucement au survol.', importStr: "import NfcIcon from '@/components/ui/icons/NfcIcon';" },
    { id: 'CartIcon', name: 'Panier Collaboratif Luxe', component: CartIcon, desc: 'Rapprochement de verre dépoli (Glassmorphism) et de contours chrome/or. Micro-rebond au survol.', importStr: "import CartIcon from '@/components/ui/icons/CartIcon';" },
    { id: 'ProfileIcon', name: 'Profil Utilisateur / Client', component: ProfileIcon, desc: 'Avatar translucide avec anneau externe doré. L\'anneau tourne à 180° au survol.', importStr: "import ProfileIcon from '@/components/ui/icons/ProfileIcon';" },
    { id: 'ScannerIcon', name: 'Scanner Laser NFC', component: ScannerIcon, desc: 'Cadre métallique orné avec une ligne de scan laser horizontal s\'animant en boucle infinie.', importStr: "import ScannerIcon from '@/components/ui/icons/ScannerIcon';" },
    { id: 'VipDropIcon', name: 'Drops VIP / Marque', component: VipDropIcon, desc: 'Couronne royale collector 3D chrome/or avec des étincelles lumineuses réactives au survol.', importStr: "import VipDropIcon from '@/components/ui/icons/VipDropIcon';" },
  ];

  const handleCopy = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="w-full space-y-6">
      <div className="border-b border-white/10 pb-4">
        <h3 className="text-lg font-black tracking-widest text-[#00E5FF] uppercase">
          🛡️ Galerie des Icônes Néo-Futuristes
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          Composants SVG 3D ultra-légers avec Glassmorphism et micro-animations réactives (sans surcharge de bundle).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {iconsList.map((item) => {
          const Icon = item.component;
          return (
            <div
              key={item.id}
              className="p-5 rounded-2xl border border-white/10 bg-black/40 backdrop-blur-xl flex flex-col justify-between space-y-4 hover:border-[#D4AF37]/50 transition-all duration-300"
            >
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white tracking-wider">{item.name}</h4>
                  <p className="text-[10px] text-slate-400 font-mono">{item.id}</p>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                  <Icon size={44} />
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>

              <div className="pt-2 border-t border-white/5 flex items-center justify-between gap-2">
                <code className="text-[10px] font-mono text-amber-300/80 truncate block max-w-[200px]">
                  {item.importStr}
                </code>
                <button
                  onClick={() => handleCopy(item.id, item.importStr)}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-all cursor-pointer flex-shrink-0"
                  title="Copier l'import"
                >
                  {copiedId === item.id ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
