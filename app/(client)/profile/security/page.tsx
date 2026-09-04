import React from 'react';
import AdvancedSecurityCard from '@/components/profile/advanced/AdvancedSecurityCard';
import DevicePermissionsTab from '@/components/profile/advanced/DevicePermissionsTab';

export const metadata = {
  title: 'Sécurité & Matériel | Novakorax',
};

export default function SecurityAndHardwarePage() {
  return (
    <div className="min-h-screen bg-[#0A101D] pt-24 pb-12 px-4">
      <div className="max-w-3xl mx-auto space-y-8">
        
        <div>
          <h1 className="text-3xl font-black uppercase text-white tracking-widest">
            Sécurité <span className="text-[#00E5FF]">&</span> Matériel
          </h1>
          <p className="text-sm text-slate-400 mt-2 font-mono">
            Paramètres système avancés, biométrie et diagnostics des capteurs physiques.
          </p>
        </div>

        {/* Le Hub de Sécurité FaceID / WebAuthn */}
        <AdvancedSecurityCard />

        {/* Le Tableau de Bord des Capteurs (NFC, Haptique, Téléchargement) */}
        <DevicePermissionsTab />
        
      </div>
    </div>
  );
}
