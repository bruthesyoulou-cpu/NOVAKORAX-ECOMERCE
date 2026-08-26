'use client';

import React from 'react';

type IconProps = {
  className?: string;
  size?: number;
};

/**
 * 🎨 1. Identité Visuelle (Palette tridimensionnelle en cristal coloré)
 */
export function GlassIdentityIcon({ className = '', size = 32 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-[0_4px_8px_var(--accent-glow)] transition-transform duration-300 group-hover:scale-110 ${className}`}
    >
      <defs>
        <linearGradient id="palette-accent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--accent-primary)" />
          <stop offset="100%" stopColor="#00F0FF" />
        </linearGradient>
      </defs>
      {/* Palette en verre dépoli */}
      <path
        d="M80 50C80 68 62 82 45 82C28 82 15 68 15 50C15 32 32 15 50 15C68 15 80 32 80 50Z"
        fill="rgba(255, 255, 255, 0.08)"
        stroke="rgba(255, 255, 255, 0.2)"
        strokeWidth="2"
        style={{ backdropFilter: 'blur(3px)' }}
      />
      {/* Trou de pouce */}
      <circle cx="32" cy="62" r="8" fill="#090D16" stroke="rgba(255,255,255,0.15)" />
      {/* Taches de peinture lumineuses en 3D */}
      <circle cx="50" cy="30" r="7" fill="url(#palette-accent)" />
      <circle cx="68" cy="42" r="7" fill="#FF7A00" />
      <circle cx="64" cy="60" r="7" fill="#10B981" />
    </svg>
  );
}

/**
 * 📞 2. Coordonnées (Téléphone / Bulle de message en verre néon)
 */
export function GlassContactIcon({ className = '', size = 32 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-[0_4px_8px_var(--accent-glow)] transition-transform duration-300 group-hover:scale-110 ${className}`}
    >
      <defs>
        <linearGradient id="phone-accent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--accent-primary)" />
          <stop offset="100%" stopColor="#00F0FF" />
        </linearGradient>
      </defs>
      {/* Bulle arrière dépolie */}
      <path
        d="M20 25H80V65H35L20 80V25Z"
        fill="rgba(255, 255, 255, 0.08)"
        stroke="rgba(255, 255, 255, 0.2)"
        strokeWidth="2"
        style={{ backdropFilter: 'blur(3px)' }}
      />
      {/* Combiné téléphonique en relief lumineux */}
      <path
        d="M35 40C38 48 48 58 56 61L63 54C64 53 66 53 68 54L75 58C77 59 77 62 76 64L70 70C68 72 65 72 61 71C45 68 32 55 29 39C28 35 28 32 30 30L36 24C38 23 41 23 42 25L46 32C47 34 47 36 46 37L39 44C39 44 35 40 35 40Z"
        fill="url(#phone-accent)"
      />
    </svg>
  );
}

/**
 * 📜 3. Historiques (Parchemin/Document de logs futuriste en verre)
 */
export function GlassHistoryIcon({ className = '', size = 32 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-[0_4px_8px_var(--accent-glow)] transition-transform duration-300 group-hover:scale-110 ${className}`}
    >
      <defs>
        <linearGradient id="log-accent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--accent-primary)" />
          <stop offset="100%" stopColor="#00F0FF" />
        </linearGradient>
      </defs>
      {/* Feuille de verre dépolie */}
      <rect
        x="20"
        y="15"
        width="60"
        height="70"
        rx="8"
        fill="rgba(255, 255, 255, 0.08)"
        stroke="rgba(255, 255, 255, 0.2)"
        strokeWidth="2"
        style={{ backdropFilter: 'blur(3px)' }}
      />
      {/* Lignes de logs lumineuses */}
      <line x1="30" y1="32" x2="70" y2="32" stroke="url(#log-accent)" strokeWidth="3" strokeLinecap="round" />
      <line x1="30" y1="46" x2="70" y2="46" stroke="url(#log-accent)" strokeWidth="3" strokeLinecap="round" />
      <line x1="30" y1="60" x2="55" y2="60" stroke="url(#log-accent)" strokeWidth="3" strokeLinecap="round" />
      
      {/* Sceau d'authentification 3D en bas à droite */}
      <circle cx="65" cy="65" r="7" fill="#FF7A00" />
    </svg>
  );
}

/**
 * 💳 4. Paiement & Fidélité (Carte de crédit holographique de luxe)
 */
export function GlassPaymentIcon({ className = '', size = 32 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-[0_4px_8px_var(--accent-glow)] transition-transform duration-300 group-hover:scale-110 ${className}`}
    >
      <defs>
        <linearGradient id="card-accent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--accent-primary)" />
          <stop offset="100%" stopColor="#00F0FF" />
        </linearGradient>
      </defs>
      {/* Carte de crédit dépolie */}
      <rect
        x="15"
        y="25"
        width="70"
        height="50"
        rx="8"
        fill="rgba(255, 255, 255, 0.08)"
        stroke="url(#card-accent)"
        strokeWidth="2"
        style={{ backdropFilter: 'blur(3px)' }}
      />
      {/* Bande magnétique sombre */}
      <rect x="15" y="35" width="70" height="10" fill="#090D16" opacity="0.8" />
      {/* Puce dorée 3D */}
      <rect x="25" y="52" width="12" height="10" rx="2" fill="#FFE259" />
    </svg>
  );
}

/**
 * 🛟 5. Support (Bouée de sauvetage en relief émeraude/accent)
 */
export function GlassSupportIcon({ className = '', size = 32 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-[0_4px_8px_var(--accent-glow)] transition-transform duration-300 group-hover:scale-110 ${className}`}
    >
      <defs>
        <linearGradient id="support-accent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--accent-primary)" />
          <stop offset="100%" stopColor="#00F0FF" />
        </linearGradient>
      </defs>
      {/* Bouée en verre dépoli */}
      <circle
        cx="50"
        cy="50"
        r="32"
        fill="rgba(255, 255, 255, 0.08)"
        stroke="rgba(255, 255, 255, 0.2)"
        strokeWidth="8"
        style={{ backdropFilter: 'blur(3px)' }}
      />
      {/* Bandes de secours néon lumineuses */}
      <path d="M50 18V26" stroke="url(#support-accent)" strokeWidth="6" strokeLinecap="round" />
      <path d="M50 74V82" stroke="url(#support-accent)" strokeWidth="6" strokeLinecap="round" />
      <path d="M18 50H26" stroke="url(#support-accent)" strokeWidth="6" strokeLinecap="round" />
      <path d="M74 50H82" stroke="url(#support-accent)" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

/**
 * 📍 6. Adresse de livraison (Balise de localisation GPS 3D en cristal émeraude)
 */
export function GlassDeliveryIcon({ className = '', size = 32 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-[0_4px_8px_rgba(16,185,129,0.4)] transition-transform duration-300 group-hover:scale-110 ${className}`}
    >
      <defs>
        <linearGradient id="gps-accent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>
      {/* Halo de position arrière dépoli */}
      <ellipse cx="50" cy="80" rx="20" ry="7" fill="rgba(255, 255, 255, 0.1)" stroke="rgba(255,255,255,0.2)" />
      
      {/* Balise GPS 3D sculptée en émeraude */}
      <path
        d="M50 15C33 15 20 28 20 45C20 65 50 85 50 85C50 85 80 65 80 45C80 28 67 15 50 15Z"
        fill="url(#gps-accent)"
        stroke="#FFE259"
        strokeWidth="1.5"
      />
      {/* Cœur/Point central en relief */}
      <circle cx="50" cy="42" r="9" fill="#090D16" />
      <circle cx="50" cy="42" r="5" fill="#FFE259" />
    </svg>
  );
}

/**
 * ⚙️ 7. Options avancées (Engrenage en cristal métallique texturé)
 */
export function GlassAdvancedIcon({ className = '', size = 32 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-[0_4px_8px_var(--accent-glow)] transition-transform duration-300 group-hover:scale-110 ${className}`}
    >
      <defs>
        <linearGradient id="gear-accent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--accent-primary)" />
          <stop offset="100%" stopColor="#00F0FF" />
        </linearGradient>
      </defs>
      {/* Corps principal dépoli tournant */}
      <circle
        cx="50"
        cy="50"
        r="24"
        fill="rgba(255, 255, 255, 0.08)"
        stroke="url(#gear-accent)"
        strokeWidth="3.5"
        style={{ backdropFilter: 'blur(3px)' }}
        className="animate-spin"
        style={{ animationDuration: '20s' }}
      />
      {/* Dents d'engrenage 3D */}
      <path d="M50 18V26M50 74V82M18 50H26M74 50H82M27 27L33 33M67 67L73 73M27 73L33 67M67 27L73 33" stroke="url(#gear-accent)" strokeWidth="5" strokeLinecap="round" />
      
      {/* Centre vide */}
      <circle cx="50" cy="50" r="10" fill="#090D16" />
    </svg>
  );
}

/**
 * 📊 8. Activité (Histogramme de statistiques 3D néon)
 */
export function GlassActivityIcon({ className = '', size = 32 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-[0_4px_8px_var(--accent-glow)] transition-transform duration-300 group-hover:scale-110 ${className}`}
    >
      <defs>
        <linearGradient id="chart-accent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--accent-primary)" />
          <stop offset="100%" stopColor="#00F0FF" />
        </linearGradient>
      </defs>
      {/* Grille arrière dépolie */}
      <rect
        x="15"
        y="15"
        width="70"
        height="70"
        rx="8"
        fill="rgba(255, 255, 255, 0.05)"
        stroke="rgba(255, 255, 255, 0.15)"
        strokeWidth="1.5"
        style={{ backdropFilter: 'blur(3px)' }}
      />
      {/* Barres d'activité 3D holographiques */}
      <rect x="26" y="45" width="10" height="30" rx="3" fill="url(#chart-accent)" />
      <rect x="45" y="30" width="10" height="45" rx="3" fill="#FF7A00" />
      <rect x="64" y="20" width="10" height="55" rx="3" fill="url(#chart-accent)" />
    </svg>
  );
}

/**
 * 🤖 9. IA KATH (Visage de robot néo-futuriste en cristal brillant)
 */
export function GlassAIIcon({ className = '', size = 32 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-[0_4px_8px_var(--accent-glow)] transition-transform duration-300 group-hover:scale-110 ${className}`}
    >
      <defs>
        <linearGradient id="ai-accent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--accent-primary)" />
          <stop offset="100%" stopColor="#00F0FF" />
        </linearGradient>
      </defs>
      {/* Tête de robot en verre dépoli */}
      <rect
        x="20"
        y="25"
        width="60"
        height="50"
        rx="16"
        fill="rgba(255, 255, 255, 0.08)"
        stroke="url(#ai-accent)"
        strokeWidth="2"
        style={{ backdropFilter: 'blur(3px)' }}
      />
      {/* Antennes lumineuses */}
      <line x1="50" y1="25" x2="50" y2="15" stroke="url(#ai-accent)" strokeWidth="3" />
      <circle cx="50" cy="15" r="4.5" fill="#FFE259" />

      {/* Yeux robotiques néons brillants */}
      <circle cx="38" cy="46" r="6" fill="#00F0FF" className="animate-pulse" />
      <circle cx="62" cy="46" r="6" fill="#00F0FF" className="animate-pulse" />

      {/* Bouche ligne de données audio */}
      <path d="M35 60H65" stroke="url(#ai-accent)" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * 🏆 10. Trophée Korax (Trophée de réputation 3D Glassmorphic)
 */
export function GlassTrophyIcon({ className = '', size = 32 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-[0_4px_8px_var(--accent-glow)] transition-transform duration-300 group-hover:scale-110 ${className}`}
    >
      <defs>
        <linearGradient id="trophy-accent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--accent-primary)" />
          <stop offset="100%" stopColor="#00F0FF" />
        </linearGradient>
        <linearGradient id="gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE259" />
          <stop offset="100%" stopColor="#FFA751" />
        </linearGradient>
      </defs>
      {/* Coupe en verre dépoli */}
      <path
        d="M25 25H75V45C75 58 64 68 50 68C36 68 25 58 25 45V25Z"
        fill="rgba(255, 255, 255, 0.08)"
        stroke="url(#gold-grad)"
        strokeWidth="2.5"
        style={{ backdropFilter: 'blur(3px)' }}
      />
      {/* Anses du trophée */}
      <path d="M25 30H15V45C15 50 20 53 25 53" stroke="url(#gold-grad)" strokeWidth="2.5" />
      <path d="M75 30H85V45C85 50 80 53 75 53" stroke="url(#gold-grad)" strokeWidth="2.5" />
      {/* Pied et socle */}
      <path d="M50 68V80" stroke="url(#gold-grad)" strokeWidth="4" />
      <rect x="35" y="80" width="30" height="6" rx="2" fill="url(#trophy-accent)" stroke="url(#gold-grad)" strokeWidth="1.5" />
      
      {/* Étoile de réussite au centre */}
      <path d="M50 35L53 42H60L55 46L57 53L50 49L43 53L45 46L40 42H47L50 35Z" fill="#FFE259" className="animate-pulse" />
    </svg>
  );
}
