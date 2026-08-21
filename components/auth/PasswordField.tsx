"use client";

import React, { useState } from "react";
import { Eye, EyeOff, Lock, Check, X } from "lucide-react";
import { getPasswordStrength } from "@/lib/validations/passwordSchema";

interface PasswordFieldProps {
  value: string;
  onChange: (value: string) => void;
  isDarkMode?: boolean;
  label?: string;
  placeholder?: string;
  id?: string;
  required?: boolean;
}

export default function PasswordField({
  value,
  onChange,
  isDarkMode = true,
  label = "Mot de passe",
  placeholder = "••••••••••••",
  id = "password-field",
  required = true,
}: PasswordFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const strength = getPasswordStrength(value);

  // Critères de validation individuels pour retour visuel direct
  const criteria = [
    { label: "10 caractères minimum", met: value.length >= 10 },
    { label: "1 majuscule", met: /[A-Z]/.test(value) },
    { label: "1 chiffre", met: /[0-9]/.test(value) },
    { label: "1 caractère spécial", met: /[^A-Za-z0-9]/.test(value) },
  ];

  const toggleVisibility = (e: React.MouseEvent) => {
    e.preventDefault();
    setShowPassword(!showPassword);
  };

  const borderClass = isDarkMode ? "border-white/10" : "border-slate-200";
  const bgClass = isDarkMode ? "bg-black/30" : "bg-white";

  return (
    <div className="space-y-2 w-full text-left">
      <div className="flex justify-between items-center">
        <label
          htmlFor={id}
          className={`block text-xs uppercase tracking-wider font-semibold ${
            isDarkMode ? "text-slate-300" : "text-slate-700"
          }`}
        >
          {label}
        </label>
        {value && (
          <span className="text-[10px] font-mono font-bold text-slate-400">
            Force : <span className={`px-1.5 py-0.5 rounded text-[9px] text-slate-950 font-black uppercase ${strength.color}`}>{strength.label}</span>
          </span>
        )}
      </div>

      <div className="relative">
        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
        <input
          id={id}
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          required={required}
          className={[
            "w-full pl-10 pr-12 py-3 rounded-xl border text-sm focus:outline-none transition-all",
            bgClass,
            borderClass,
            isDarkMode ? "text-white" : "text-slate-900",
            isFocused ? (isDarkMode ? "border-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.2)]" : "border-[#FF7A00] shadow-sm") : "",
          ]
            .filter(Boolean)
            .join(" ")}
        />
        <button
          type="button"
          onClick={toggleVisibility}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer hover:bg-white/5 transition-colors touch-manipulation min-w-[36px] min-h-[36px] flex items-center justify-center"
          title={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        >
          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>

      {/* Jauge visuelle de force (uniquement affichée s'il y a de la saisie) */}
      {value && (
        <div className="space-y-1 pt-1 animate-fadeIn">
          {/* Barre de force */}
          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${strength.color}`}
              style={{ width: `${(strength.score / 4) * 100}%` }}
            />
          </div>

          {/* Liste des critères de validation en direct */}
          <div className="grid grid-cols-2 gap-1.5 pt-2">
            {criteria.map((crit, idx) => (
              <div key={idx} className="flex items-center gap-1.5 text-[10px]">
                {crit.met ? (
                  <Check size={12} className="text-emerald-400 shrink-0" />
                ) : (
                  <X size={12} className="text-rose-500 shrink-0" />
                )}
                <span
                  className={
                    crit.met
                      ? isDarkMode
                        ? "text-slate-300 font-bold"
                        : "text-slate-700 font-bold"
                      : "text-slate-500"
                  }
                >
                  {crit.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
