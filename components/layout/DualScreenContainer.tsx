'use client';

import React, { useState } from 'react';
import { 
  Columns, 
  Rows, 
  Smartphone, 
  Layers, 
  SplitSquareVertical, 
  Maximize2 
} from 'lucide-react';
import { 
  useDualScreen, 
  SpanMode, 
  FoldPosture, 
  DualScreenOptions 
} from '@/hooks/useDualScreen';

/* ═══════════════════════════════════════════════════════════════════
   TYPES ET INTERFACES (AGENTS.md strict typing)
═══════════════════════════════════════════════════════════════════ */

export type DualScreenFallbackMode = 'tabs' | 'stack' | 'split-desktop' | 'primary-only';

export interface HingeProps {
  /** Orientation verticale (sépare gauche et droite) ou horizontale (sépare haut et bas) */
  isVertical?: boolean;
  /** Épaisseur personnalisée en pixels ou chaîne CSS */
  thickness?: number | string;
  /** Afficher la poignée centrale / grip tactile */
  showGrip?: boolean;
  /** Afficher le voyant d'état / posture */
  showStatusIndicator?: boolean;
  /** Libellé ou texte miniature affiché sur la charnière */
  label?: string;
  /** Posture physique actuelle */
  posture?: FoldPosture;
  /** Couleur d'accent ou d'effet lumineux (défaut: cyan #00E5FF) */
  accentColor?: string;
  /** Classes CSS supplémentaires */
  className?: string;
  /** Clic sur la charnière (ex: pour replier/déplier ou interagir) */
  onClick?: () => void;
  /** Contenu personnalisé à l'intérieur de la charnière */
  children?: React.ReactNode;
}

export interface DualScreenContainerProps {
  /** Contenu du premier écran (Gauche ou Haut / Primaire) */
  screen1Content: React.ReactNode;
  /** Contenu du deuxième écran (Droit ou Bas / Secondaire) */
  screen2Content?: React.ReactNode;
  /** Titre de l'écran 1 (utilisé pour les onglets en mode mono-écran) */
  screen1Title?: string;
  /** Titre de l'écran 2 (utilisé pour les onglets en mode mono-écran) */
  screen2Title?: string;
  /** Icône optionnelle pour l'onglet de l'écran 1 */
  screen1Icon?: React.ReactNode;
  /** Icône optionnelle pour l'onglet de l'écran 2 */
  screen2Icon?: React.ReactNode;
  /** Charnière personnalisée (remplace le composant <Hinge /> par défaut) */
  hingeCustom?: React.ReactNode;
  /** Propriétés passées à la charnière par défaut */
  hingeProps?: Partial<HingeProps>;
  /**
   * Mode d'affichage sur écran unique standard :
   * - 'tabs' : Onglets réactifs avec bascule fluide (défaut)
   * - 'stack' : Empilement vertical (Screen 1 au-dessus de Screen 2)
   * - 'split-desktop' : Émule 2 colonnes sur grand écran (>= lg) et onglets sur mobile
   * - 'primary-only' : Affiche uniquement l'écran 1
   */
  fallbackMode?: DualScreenFallbackMode;
  /** Écran actif en mode onglets (1 ou 2) - mode contrôlé */
  activeScreen?: 1 | 2;
  /** Callback lors du changement d'onglet actif */
  onActiveScreenChange?: (screen: 1 | 2) => void;
  /** Forcer l'activation du mode double écran */
  forceDualScreen?: boolean;
  /** Forcer l'orientation du pli ('horizontal' ou 'vertical') */
  forceSpanMode?: SpanMode;
  /** Afficher un panneau discret pour tester et simuler le double écran (Dev / Preview) */
  showSimulationControls?: boolean;
  /** Options du hook useDualScreen */
  dualScreenOptions?: DualScreenOptions;
  /** Classes CSS du conteneur parent */
  className?: string;
  /** Classes CSS spécifiques au segment de l'écran 1 */
  screen1ClassName?: string;
  /** Classes CSS spécifiques au segment de l'écran 2 */
  screen2ClassName?: string;
  /** Classes CSS de la zone de charnière */
  hingeClassName?: string;
}

/* ═══════════════════════════════════════════════════════════════════
   SOUS-COMPOSANT : CHARNIÈRE PHYSIQUE / VIRTUELLE (HINGE)
═══════════════════════════════════════════════════════════════════ */

export function Hinge({
  isVertical = true,
  thickness,
  showGrip = true,
  showStatusIndicator = false,
  label,
  posture = 'none',
  accentColor = '#00E5FF',
  className = '',
  onClick,
  children,
}: HingeProps) {
  const defaultSize = thickness !== undefined 
    ? (typeof thickness === 'number' ? `${thickness}px` : thickness) 
    : (isVertical ? '16px' : '16px');

  return (
    <div
      role="separator"
      aria-orientation={isVertical ? 'vertical' : 'horizontal'}
      onClick={onClick}
      style={{
        width: isVertical ? defaultSize : '100%',
        height: isVertical ? '100%' : defaultSize,
      }}
      className={[
        'relative shrink-0 flex items-center justify-center select-none overflow-hidden transition-all duration-300',
        'bg-gradient-to-b from-[#060a12] via-[#0c1424] to-[#060a12]',
        isVertical ? 'border-x border-cyan-500/20 shadow-inner' : 'border-y border-cyan-500/20 shadow-inner',
        onClick ? 'cursor-pointer hover:border-cyan-400/50' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Ligne centrale de colonne vertébrale métallique */}
      <div
        className={[
          'absolute bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent',
          isVertical ? 'w-[2px] h-full top-0 left-1/2 -translate-x-1/2' : 'h-[2px] w-full left-0 top-1/2 -translate-y-1/2',
        ].join(' ')}
      />

      {/* Poignée tactile / Grip dots */}
      {showGrip && (
        <div
          className={[
            'z-10 flex items-center justify-center gap-1.5 p-1 rounded-full bg-[#0a1220]/80 border border-cyan-500/30 backdrop-blur-xs',
            isVertical ? 'flex-col py-2 px-1' : 'flex-row px-2 py-1',
          ].join(' ')}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400/80 shadow-[0_0_6px_#00E5FF]" />
          <span className="w-1.5 h-1.5 rounded-full bg-slate-400/60" />
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400/80 shadow-[0_0_6px_#00E5FF]" />
        </div>
      )}

      {/* Libellé ou indicateur de posture */}
      {(label || (showStatusIndicator && posture !== 'none')) && (
        <div
          className={[
            'absolute z-10 px-1.5 py-0.5 text-[9px] font-mono uppercase tracking-widest text-cyan-300/80 bg-black/60 rounded border border-cyan-500/20',
            isVertical ? 'bottom-3 rotate-90 origin-center' : 'right-3',
          ].join(' ')}
        >
          {label || posture}
        </div>
      )}

      {children}
    </div>
  );
}

/** Alias exporté */
export const DualScreenHinge = Hinge;

/* ═══════════════════════════════════════════════════════════════════
   COMPOSANT PRINCIPAL : DualScreenContainer
═══════════════════════════════════════════════════════════════════ */

export default function DualScreenContainer({
  screen1Content,
  screen2Content,
  screen1Title = 'Écran Principal',
  screen2Title = 'Écran Secondaire',
  screen1Icon,
  screen2Icon,
  hingeCustom,
  hingeProps = {},
  fallbackMode = 'tabs',
  activeScreen: controlledActiveScreen,
  onActiveScreenChange,
  forceDualScreen,
  forceSpanMode,
  showSimulationControls = false,
  dualScreenOptions,
  className = '',
  screen1ClassName = '',
  screen2ClassName = '',
  hingeClassName = '',
}: DualScreenContainerProps) {
  const dualState = useDualScreen(dualScreenOptions);
  const [internalActiveScreen, setInternalActiveScreen] = useState<1 | 2>(1);

  const activeScreen = controlledActiveScreen !== undefined ? controlledActiveScreen : internalActiveScreen;

  const handleScreenChange = (screen: 1 | 2) => {
    setInternalActiveScreen(screen);
    onActiveScreenChange?.(screen);
  };

  // Détermination de l'état double écran effectif
  const isDualScreenEffective = forceDualScreen !== undefined ? forceDualScreen : dualState.isDualScreen;
  const effectiveSpanMode: SpanMode = forceSpanMode || (isDualScreenEffective ? dualState.spanMode : 'none');

  // Si pas de second écran, afficher uniquement le premier écran
  if (!screen2Content) {
    return (
      <div className={`w-full h-full flex flex-col ${className}`}>
        <div className={`flex-1 w-full h-full overflow-auto ${screen1ClassName}`}>
          {screen1Content}
        </div>
      </div>
    );
  }

  /* ═════════════════════════════════════════════════════════════════
     MODE 1 : DOUBLE ÉCRAN ACTIF (Spanning Side-by-Side ou Top/Bottom)
  ═════════════════════════════════════════════════════════════════ */
  if (isDualScreenEffective && effectiveSpanMode !== 'none') {
    const isVerticalFold = effectiveSpanMode === 'horizontal'; // Séparation gauche / droite

    return (
      <div className={`relative w-full h-full flex flex-col overflow-hidden ${className}`}>
        {/* Barre d'outils de simulation de prévisualisation si demandée */}
        {showSimulationControls && (
          <SimulationControlBar
            dualState={dualState}
            isVerticalFold={isVerticalFold}
          />
        )}

        <div
          className={[
            'w-full h-full flex-1 flex overflow-hidden',
            isVerticalFold ? 'flex-row' : 'flex-col',
          ].join(' ')}
        >
          {/* Écran 1 (Gauche ou Haut) */}
          <div
            className={[
              'flex-1 min-w-0 min-h-0 overflow-y-auto overscroll-contain transition-all duration-200',
              screen1ClassName,
            ]
              .filter(Boolean)
              .join(' ')}
            style={{
              width: isVerticalFold && dualState.screen1 ? `${dualState.screen1.width}px` : undefined,
              height: !isVerticalFold && dualState.screen1 ? `${dualState.screen1.height}px` : undefined,
            }}
          >
            {screen1Content}
          </div>

          {/* Charnière physique / visuelle */}
          {hingeCustom || (
            <Hinge
              isVertical={isVerticalFold}
              thickness={isVerticalFold ? (dualState.hingeWidth || hingeProps.thickness || 16) : (dualState.hingeHeight || hingeProps.thickness || 16)}
              posture={dualState.posture}
              className={hingeClassName}
              {...hingeProps}
            />
          )}

          {/* Écran 2 (Droit ou Bas) */}
          <div
            className={[
              'flex-1 min-w-0 min-h-0 overflow-y-auto overscroll-contain transition-all duration-200',
              screen2ClassName,
            ]
              .filter(Boolean)
              .join(' ')}
            style={{
              width: isVerticalFold && dualState.screen2 ? `${dualState.screen2.width}px` : undefined,
              height: !isVerticalFold && dualState.screen2 ? `${dualState.screen2.height}px` : undefined,
            }}
          >
            {screen2Content}
          </div>
        </div>
      </div>
    );
  }

  /* ═════════════════════════════════════════════════════════════════
     MODE 2 : ÉCRAN UNIQUE — FALLBACK 'STACK' (Empilement)
  ═════════════════════════════════════════════════════════════════ */
  if (fallbackMode === 'stack') {
    return (
      <div className={`w-full h-full flex flex-col overflow-y-auto ${className}`}>
        {showSimulationControls && <SimulationControlBar dualState={dualState} />}
        
        <div className={`w-full shrink-0 ${screen1ClassName}`}>
          {screen1Content}
        </div>

        {/* Séparateur stylisé */}
        <div className="w-full my-4 flex items-center gap-3 px-4">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent" />
          <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400/60 bg-slate-900/80 px-2 py-0.5 rounded border border-cyan-500/20">
            {screen2Title}
          </span>
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent" />
        </div>

        <div className={`w-full shrink-0 ${screen2ClassName}`}>
          {screen2Content}
        </div>
      </div>
    );
  }

  /* ═════════════════════════════════════════════════════════════════
     MODE 3 : ÉCRAN UNIQUE — FALLBACK 'SPLIT-DESKTOP' (2 colonnes sur grand écran)
  ═════════════════════════════════════════════════════════════════ */
  if (fallbackMode === 'split-desktop') {
    return (
      <div className={`w-full h-full flex flex-col overflow-hidden ${className}`}>
        {showSimulationControls && <SimulationControlBar dualState={dualState} />}

        {/* Vue 2 colonnes sur grands écrans (lg+) */}
        <div className="hidden lg:flex w-full h-full flex-row overflow-hidden">
          <div className={`flex-1 min-w-0 overflow-y-auto ${screen1ClassName}`}>
            {screen1Content}
          </div>
          <Hinge isVertical={true} thickness={12} className={hingeClassName} {...hingeProps} />
          <div className={`flex-1 min-w-0 overflow-y-auto ${screen2ClassName}`}>
            {screen2Content}
          </div>
        </div>

        {/* Vue Onglets sur mobile/tablette (< lg) */}
        <div className="flex lg:hidden flex-col w-full h-full overflow-hidden">
          <DualScreenTabBar
            screen1Title={screen1Title}
            screen2Title={screen2Title}
            screen1Icon={screen1Icon}
            screen2Icon={screen2Icon}
            activeScreen={activeScreen}
            onSelect={handleScreenChange}
          />
          <div className="flex-1 overflow-y-auto">
            {activeScreen === 1 ? (
              <div className={screen1ClassName}>{screen1Content}</div>
            ) : (
              <div className={screen2ClassName}>{screen2Content}</div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ═════════════════════════════════════════════════════════════════
     MODE 4 : ÉCRAN UNIQUE — FALLBACK 'PRIMARY-ONLY'
  ═════════════════════════════════════════════════════════════════ */
  if (fallbackMode === 'primary-only') {
    return (
      <div className={`w-full h-full flex flex-col overflow-y-auto ${className}`}>
        {showSimulationControls && <SimulationControlBar dualState={dualState} />}
        <div className={`w-full h-full ${screen1ClassName}`}>{screen1Content}</div>
      </div>
    );
  }

  /* ═════════════════════════════════════════════════════════════════
     MODE 5 (DÉFAUT) : ÉCRAN UNIQUE — ONGLETS RÉACTIFS INTÉGRÉS
  ═════════════════════════════════════════════════════════════════ */
  return (
    <div className={`w-full h-full flex flex-col overflow-hidden ${className}`}>
      {showSimulationControls && <SimulationControlBar dualState={dualState} />}

      <DualScreenTabBar
        screen1Title={screen1Title}
        screen2Title={screen2Title}
        screen1Icon={screen1Icon}
        screen2Icon={screen2Icon}
        activeScreen={activeScreen}
        onSelect={handleScreenChange}
      />

      <div className="flex-1 w-full overflow-y-auto overscroll-contain">
        {activeScreen === 1 ? (
          <div className={`w-full h-full animate-fadeIn ${screen1ClassName}`}>
            {screen1Content}
          </div>
        ) : (
          <div className={`w-full h-full animate-fadeIn ${screen2ClassName}`}>
            {screen2Content}
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   SOUS-COMPOSANTS INTERNES : Barre d'onglets & Contrôle de Simulation
═══════════════════════════════════════════════════════════════════ */

interface DualScreenTabBarProps {
  screen1Title: string;
  screen2Title: string;
  screen1Icon?: React.ReactNode;
  screen2Icon?: React.ReactNode;
  activeScreen: 1 | 2;
  onSelect: (screen: 1 | 2) => void;
}

function DualScreenTabBar({
  screen1Title,
  screen2Title,
  screen1Icon,
  screen2Icon,
  activeScreen,
  onSelect,
}: DualScreenTabBarProps) {
  return (
    <div className="w-full shrink-0 flex items-center justify-center p-2 bg-[#080d18]/90 border-b border-cyan-500/20 backdrop-blur-md z-20">
      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#0e172a] border border-cyan-500/30 max-w-md w-full">
        <button
          type="button"
          onClick={() => onSelect(1)}
          className={[
            'flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition-all min-h-[44px]',
            '[touch-action:manipulation]',
            activeScreen === 1
              ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-[0_0_12px_rgba(0,229,255,0.4)]'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50',
          ].join(' ')}
        >
          {screen1Icon || <SplitSquareVertical size={15} />}
          <span className="truncate">{screen1Title}</span>
        </button>

        <button
          type="button"
          onClick={() => onSelect(2)}
          className={[
            'flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition-all min-h-[44px]',
            '[touch-action:manipulation]',
            activeScreen === 2
              ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-[0_0_12px_rgba(0,229,255,0.4)]'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50',
          ].join(' ')}
        >
          {screen2Icon || <Layers size={15} />}
          <span className="truncate">{screen2Title}</span>
        </button>
      </div>
    </div>
  );
}

function SimulationControlBar({
  dualState,
  isVerticalFold,
}: {
  dualState: ReturnType<typeof useDualScreen>;
  isVerticalFold?: boolean;
}) {
  return (
    <div className="w-full shrink-0 flex items-center justify-between px-3 py-1.5 bg-cyan-950/40 border-b border-cyan-500/30 text-[11px] text-cyan-300 font-mono z-30">
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
        <span className="font-bold uppercase tracking-wider">
          {dualState.isDualScreen ? `Dual-Screen Actif (${dualState.spanMode})` : 'Single Screen'}
        </span>
        {dualState.posture !== 'none' && (
          <span className="px-1.5 py-0.2 rounded bg-cyan-900/60 border border-cyan-500/30 text-[10px]">
            {dualState.posture}
          </span>
        )}
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => dualState.setSimulatedDualScreen(false)}
          className={`px-2 py-0.5 rounded border transition-colors ${
            !dualState.isSimulated ? 'bg-cyan-500 text-black font-bold border-cyan-400' : 'bg-slate-900 border-cyan-800 text-slate-300 hover:bg-slate-800'
          }`}
          title="Mode mono-écran standard"
        >
          <Smartphone size={12} className="inline mr-1" />
          Mono
        </button>
        <button
          type="button"
          onClick={() => dualState.setSimulatedDualScreen(true, 'horizontal')}
          className={`px-2 py-0.5 rounded border transition-colors ${
            dualState.isSimulated && isVerticalFold ? 'bg-cyan-500 text-black font-bold border-cyan-400' : 'bg-slate-900 border-cyan-800 text-slate-300 hover:bg-slate-800'
          }`}
          title="Simuler double écran côte-à-côte (pli vertical)"
        >
          <Columns size={12} className="inline mr-1" />
          Côte-à-Côte
        </button>
        <button
          type="button"
          onClick={() => dualState.setSimulatedDualScreen(true, 'vertical')}
          className={`px-2 py-0.5 rounded border transition-colors ${
            dualState.isSimulated && !isVerticalFold ? 'bg-cyan-500 text-black font-bold border-cyan-400' : 'bg-slate-900 border-cyan-800 text-slate-300 hover:bg-slate-800'
          }`}
          title="Simuler double écran haut/bas (pli horizontal)"
        >
          <Rows size={12} className="inline mr-1" />
          Haut/Bas
        </button>
      </div>
    </div>
  );
}

export { DualScreenContainer };
