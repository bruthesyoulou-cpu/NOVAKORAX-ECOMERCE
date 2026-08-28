'use client';

import React, { useState, useEffect } from 'react';
import { Phone, ChevronDown, Check, ShieldCheck } from 'lucide-react';

export type CountryCode = {
  iso: string;
  name: string;
  dialCode: string;
  flagSvg: string;
};

// Liste des pays et leurs drapeaux vectoriels HD SVG avec indicatifs internationaux
export const COUNTRIES: CountryCode[] = [
  {
    iso: 'SN',
    name: 'Sénégal',
    dialCode: '+221',
    flagSvg: 'https://flagcdn.com/w40/sn.png'
  },
  {
    iso: 'CG',
    name: 'Congo-Brazzaville',
    dialCode: '+242',
    flagSvg: 'https://flagcdn.com/w40/cg.png'
  },
  {
    iso: 'CD',
    name: 'RDC Congo',
    dialCode: '+243',
    flagSvg: 'https://flagcdn.com/w40/cd.png'
  },
  {
    iso: 'CI',
    name: 'Côte d\'Ivoire',
    dialCode: '+225',
    flagSvg: 'https://flagcdn.com/w40/ci.png'
  },
  {
    iso: 'FR',
    name: 'France',
    dialCode: '+33',
    flagSvg: 'https://flagcdn.com/w40/fr.png'
  },
  {
    iso: 'CM',
    name: 'Cameroun',
    dialCode: '+237',
    flagSvg: 'https://flagcdn.com/w40/cm.png'
  },
  {
    iso: 'TG',
    name: 'Togo',
    dialCode: '+228',
    flagSvg: 'https://flagcdn.com/w40/tg.png'
  },
  {
    iso: 'BJ',
    name: 'Bénin',
    dialCode: '+229',
    flagSvg: 'https://flagcdn.com/w40/bj.png'
  },
  {
    iso: 'ML',
    name: 'Mali',
    dialCode: '+223',
    flagSvg: 'https://flagcdn.com/w40/ml.png'
  },
  {
    iso: 'BF',
    name: 'Burkina Faso',
    dialCode: '+226',
    flagSvg: 'https://flagcdn.com/w40/bf.png'
  },
  {
    iso: 'US',
    name: 'États-Unis',
    dialCode: '+1',
    flagSvg: 'https://flagcdn.com/w40/us.png'
  },
  {
    iso: 'GB',
    name: 'Royaume-Uni',
    dialCode: '+44',
    flagSvg: 'https://flagcdn.com/w40/gb.png'
  }
];

type PhoneAuthInputProps = {
  value: string; // Numéro complet E.164 ex: +221771234567
  onChange: (fullE164Phone: string, isValid: boolean) => void;
  isDarkMode?: boolean;
};

export default function PhoneAuthInput({ value, onChange, isDarkMode = true }: PhoneAuthInputProps) {
  const [selectedCountry, setSelectedCountry] = useState<CountryCode>(COUNTRIES[0]); // +221 Sénégal par défaut
  const [phoneNumber, setPhoneNumber] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    // Extraire l'indicatif initial si passé dans value
    if (value && value.startsWith('+')) {
      const matched = COUNTRIES.find((c) => value.startsWith(c.dialCode));
      if (matched) {
        setSelectedCountry(matched);
        setPhoneNumber(value.replace(matched.dialCode, '').trim());
      }
    }
  }, []);

  const handlePhoneInputChange = (rawInput: string) => {
    // Ne conserver que les chiffres
    const cleanedDigits = rawInput.replace(/\D/g, '');
    setPhoneNumber(cleanedDigits);

    // Formatage international E.164 strict : ex +221771234567
    const fullE164 = `${selectedCountry.dialCode}${cleanedDigits}`;
    const isValid = cleanedDigits.length >= 8 && cleanedDigits.length <= 12;

    onChange(fullE164, isValid);
  };

  const handleSelectCountry = (country: CountryCode) => {
    setSelectedCountry(country);
    setShowDropdown(false);

    const fullE164 = `${country.dialCode}${phoneNumber}`;
    const isValid = phoneNumber.length >= 8 && phoneNumber.length <= 12;

    onChange(fullE164, isValid);
  };

  return (
    <div className="space-y-1.5 relative">
      <label className={`block text-center text-xs uppercase tracking-wider font-semibold ${
        isDarkMode ? 'text-slate-300' : 'text-slate-700'
      }`}>
        Numéro de Téléphone Mobile
      </label>

      <div className="flex items-center gap-2">
        {/* Sélecteur d'indicatif avec drapeau vectoriel circulaire HD */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowDropdown(!showDropdown)}
            className={`px-3 py-3 rounded-xl border flex items-center gap-2 text-xs font-mono font-bold transition-all cursor-pointer ${
              isDarkMode 
                ? 'bg-black/50 border-white/15 text-white hover:border-[#00E5FF]' 
                : 'bg-white border-slate-300 text-slate-900'
            }`}
          >
            {/* Drapeau circulaire avec bordure neon lumineuse var(--accent-primary) */}
            <div className="w-5 h-5 rounded-full overflow-hidden border-2 border-[#00E5FF] shadow-[0_0_8px_rgba(0,229,255,0.4)] flex-shrink-0">
              <img src={selectedCountry.flagSvg} alt={selectedCountry.name} className="w-full h-full object-cover" />
            </div>
            <span>{selectedCountry.dialCode}</span>
            <ChevronDown size={14} className="text-slate-400" />
          </button>

          {/* Menu déroulant des pays */}
          {showDropdown && (
            <div className={`absolute top-full left-0 mt-2 w-64 max-h-60 overflow-y-auto rounded-2xl border shadow-2xl z-50 p-1.5 backdrop-blur-2xl ${
              isDarkMode ? 'bg-[#0E244E] border-[#00E5FF]/40 text-white' : 'bg-white border-slate-200 text-slate-950'
            }`}>
              {COUNTRIES.map((c) => (
                <div
                  key={c.iso}
                  onClick={() => handleSelectCountry(c)}
                  className={`p-2.5 rounded-xl text-xs font-mono flex items-center justify-between cursor-pointer transition-all ${
                    selectedCountry.iso === c.iso
                      ? 'bg-[#00E5FF]/20 text-[#00E5FF] font-bold'
                      : 'hover:bg-white/10 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded-full overflow-hidden border border-[#00E5FF]/50 flex-shrink-0">
                      <img src={c.flagSvg} alt={c.name} className="w-full h-full object-cover" />
                    </div>
                    <span className="truncate max-w-[120px]">{c.name}</span>
                  </div>
                  <span className="font-bold">{c.dialCode}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Champ de Saisie du Numéro */}
        <div className="relative flex-1">
          <Phone className="absolute left-3.5 top-3.5 text-slate-400" size={16} />
          <input
            type="tel"
            inputMode="tel"
            required
            value={phoneNumber}
            onChange={(e) => handlePhoneInputChange(e.target.value)}
            placeholder="77 123 45 67"
            className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm font-mono focus:outline-none focus:border-[#00E5FF] transition-all ${
              isDarkMode ? 'bg-black/50 border-white/15 text-white' : 'bg-white border-slate-300 text-slate-900'
            }`}
          />
        </div>
      </div>
    </div>
  );
}
