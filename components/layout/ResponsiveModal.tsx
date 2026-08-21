'use client';

/**
 * ResponsiveModal
 * ─────────────────────────────────────────────────────────────────
 * Composant adaptatif intelligent :
 *   • Desktop (>= md / 768px) → Dialog flottant centré
 *   • Mobile / Tablette (< md)  → Bottom Sheet avec poignée de glissement
 *
 * Fonctionnalités tactiles :
 *   • touch-action: manipulation  → supprime le délai 300ms double-tap
 *   • Swipe-down to close          → fermeture par glissement vers le bas
 *   • Cibles 48x48px minimum       → toutes les actions et la poignée
 *   • Safe-area padding bottom     → compatible encoche iOS / barre Android
 *
 * Usage :
 *   <ResponsiveModal isOpen={isOpen} onClose={onClose} title="Titre">
 *     {children}
 *   </ResponsiveModal>
 */

import React, { useEffect, useRef, useCallback, useState } from 'react';
import { X } from 'lucide-react';
import { useIsMobile } from '@/hooks/useBreakpoint';

/* ═══════════════════════════════════════════════════════════════════
   TYPES
═══════════════════════════════════════════════════════════════════ */
export interface ResponsiveModalProps {
  /** Contrôle l'affichage */
  isOpen: boolean;
  /** Callback de fermeture */
  onClose: () => void;
  /** Titre affiché dans l'en-tête */
  title?: string;
  /** Contenu de la modale */
  children: React.ReactNode;
  /** Thème sombre */
  isDarkMode?: boolean;
  /** Largeur max sur desktop (ex: 'max-w-xl', 'max-w-2xl') */
  maxWidth?: string;
  /** Cache le bouton X de fermeture */
  hideCloseButton?: boolean;
  /** Empêche la fermeture au clic sur l'overlay */
  disableOverlayClose?: boolean;
  /** Hauteur max du bottom sheet mobile (défaut: 92vh) */
  mobileMaxHeight?: string;
  /** z-index Tailwind */
  zIndex?: string;
}

/* ═══════════════════════════════════════════════════════════════════
   HOOK INTERNE — Swipe-down to close
═══════════════════════════════════════════════════════════════════ */
function useSwipeToClose(onClose: () => void, enabled: boolean) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const startY = useRef<number>(0);
  const isDragging = useRef<boolean>(false);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    startY.current = e.touches[0].clientY;
    isDragging.current = true;
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging.current || !sheetRef.current) return;
    const delta = e.touches[0].clientY - startY.current;
    // Permet seulement de glisser vers le bas (delta positif)
    if (delta > 0) {
      sheetRef.current.style.transform = `translateY(${delta}px)`;
      sheetRef.current.style.transition = 'none';
    }
  }, []);

  const onTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (!isDragging.current || !sheetRef.current) return;
      isDragging.current = false;
      const delta = e.changedTouches[0].clientY - startY.current;
      // Ferme si glissement > 120px vers le bas
      if (delta > 120) {
        sheetRef.current.style.transform = 'translateY(100%)';
        sheetRef.current.style.transition = 'transform 0.3s ease';
        setTimeout(onClose, 300);
      } else {
        sheetRef.current.style.transform = 'translateY(0)';
        sheetRef.current.style.transition = 'transform 0.25s ease';
      }
    },
    [onClose]
  );

  return enabled
    ? { sheetRef, onTouchStart, onTouchMove, onTouchEnd }
    : { sheetRef, onTouchStart: undefined, onTouchMove: undefined, onTouchEnd: undefined };
}

/* ═══════════════════════════════════════════════════════════════════
   COMPOSANT PRINCIPAL
═══════════════════════════════════════════════════════════════════ */
export default function ResponsiveModal({
  isOpen,
  onClose,
  title,
  children,
  isDarkMode = true,
  maxWidth = 'max-w-xl',
  hideCloseButton = false,
  disableOverlayClose = false,
  mobileMaxHeight = '92dvh',
  zIndex = 'z-50',
}: ResponsiveModalProps) {
  const isMobile = useIsMobile();
  const [mounted, setMounted] = useState(false);
  const { sheetRef, onTouchStart, onTouchMove, onTouchEnd } = useSwipeToClose(
    onClose,
    isMobile
  );

  // Hydratation — attend que le client sache s'il est mobile
  useEffect(() => {
    setMounted(true);
  }, []);

  // Blocage du scroll body quand ouvert
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Fermeture sur Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  /* ── Classes partagées ── */
  const overlayBg = 'fixed inset-0 bg-black/70 backdrop-blur-sm';
  const darkCard = isDarkMode
    ? 'bg-[#0A1F44] border-[#00E5FF]/30 text-white'
    : 'bg-white border-slate-200 text-slate-900';

  /* ═══════════════════════════
     RENDU DESKTOP — Dialog centré
  ═══════════════════════════ */
  if (!isMobile) {
    return (
      <div className={`${overlayBg} ${zIndex} flex items-center justify-center p-4 animate-fadeIn`}>
        {/* Overlay click to close */}
        {!disableOverlayClose && (
          <div
            className="absolute inset-0 cursor-pointer"
            onClick={onClose}
            aria-hidden="true"
          />
        )}

        {/* Dialog card */}
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className={[
            'relative w-full z-10 rounded-3xl border shadow-2xl',
            'flex flex-col max-h-[90dvh] overflow-hidden',
            'animate-fadeIn',
            maxWidth,
            darkCard,
          ].join(' ')}
        >
          {/* En-tête */}
          {(title || !hideCloseButton) && (
            <ModalHeader
              title={title}
              onClose={onClose}
              hideCloseButton={hideCloseButton}
              isDarkMode={isDarkMode}
            />
          )}

          {/* Corps scrollable */}
          <div className="flex-1 overflow-y-auto overscroll-contain">
            {children}
          </div>
        </div>
      </div>
    );
  }

  /* ═══════════════════════════
     RENDU MOBILE — Bottom Sheet
  ═══════════════════════════ */
  return (
    <div
      className={`${overlayBg} ${zIndex} flex flex-col justify-end animate-fadeIn`}
      onClick={!disableOverlayClose ? onClose : undefined}
    >
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        className={[
          'w-full rounded-t-3xl border-t border-x',
          'flex flex-col overflow-hidden',
          'animate-slideUp',
          darkCard,
        ].join(' ')}
        style={{
          maxHeight: mobileMaxHeight,
          // Safe area bottom — home indicator iOS
          paddingBottom: 'max(env(safe-area-inset-bottom), 0.5rem)',
          touchAction: 'pan-x pan-y', // permet le scroll natif + le swipe
          willChange: 'transform',
        }}
      >
        {/* ── Poignée de glissement (handle) — 48px de zone tactile ── */}
        <div
          className="flex items-center justify-center pt-3 pb-1 cursor-grab active:cursor-grabbing"
          style={{ minHeight: '44px', touchAction: 'manipulation' }}
        >
          <div
            className={`w-10 h-1.5 rounded-full ${
              isDarkMode ? 'bg-white/30' : 'bg-slate-300'
            }`}
          />
        </div>

        {/* En-tête */}
        {(title || !hideCloseButton) && (
          <ModalHeader
            title={title}
            onClose={onClose}
            hideCloseButton={hideCloseButton}
            isDarkMode={isDarkMode}
          />
        )}

        {/* Corps scrollable avec overscroll-contain pour éviter le scroll du body */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {children}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   SOUS-COMPOSANT — En-tête
═══════════════════════════════════════════════════════════════════ */
function ModalHeader({
  title,
  onClose,
  hideCloseButton,
  isDarkMode,
}: {
  title?: string;
  onClose: () => void;
  hideCloseButton?: boolean;
  isDarkMode: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between px-5 py-4 border-b ${
        isDarkMode ? 'border-white/10' : 'border-slate-200'
      } shrink-0`}
    >
      {title ? (
        <h2 className="text-sm font-black uppercase tracking-wider truncate pr-4">
          {title}
        </h2>
      ) : (
        <span />
      )}

      {!hideCloseButton && (
        <button
          onClick={onClose}
          aria-label="Fermer"
          className={[
            // Zone tactile minimale 48x48px (iOS HIG)
            'flex items-center justify-center min-w-[48px] min-h-[48px]',
            'rounded-full border transition-all cursor-pointer',
            'shrink-0',
            // touch-action: manipulation supprime le délai 300ms
            '[touch-action:manipulation]',
            isDarkMode
              ? 'border-white/10 bg-white/5 text-slate-300 hover:text-white hover:bg-white/10'
              : 'border-slate-200 bg-slate-100 text-slate-500 hover:text-slate-900 hover:bg-slate-200',
          ].join(' ')}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   ANIMATION KEYFRAMES (Bottom Sheet slide-up)
   — Définie dans globals.css, mais dupliquée ici en fallback inline
═══════════════════════════════════════════════════════════════════ */
// globals.css doit contenir :
// @keyframes slideUp {
//   from { transform: translateY(100%); }
//   to   { transform: translateY(0); }
// }
// .animate-slideUp { animation: slideUp 0.35s cubic-bezier(0.32, 0.72, 0, 1) both; }
