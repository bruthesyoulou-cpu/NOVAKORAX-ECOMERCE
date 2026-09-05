'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';

/* ═══════════════════════════════════════════════════════════════════
   TYPES PARTAGÉS (AGENTS.md strict typing)
═══════════════════════════════════════════════════════════════════ */

export type SpanMode = 'none' | 'horizontal' | 'vertical';

export type FoldPosture = 'flat' | 'folded' | 'continuous' | 'tent' | 'laptop' | 'none';

export interface ScreenSegment {
  left: number;
  top: number;
  width: number;
  height: number;
  right: number;
  bottom: number;
}

export interface HingeInfo {
  left: number;
  top: number;
  width: number;
  height: number;
  isVertical: boolean;
}

export interface DualScreenOptions {
  /** Force un état simulé pour le debug / preview sur machine desktop classique */
  simulate?: boolean;
  /** Mode simulé par défaut si simulation activée */
  simulatedMode?: 'horizontal' | 'vertical';
  /** Largeur de charnière simulée par défaut en pixels (défaut: 24) */
  simulatedHingeThickness?: number;
}

export interface DualScreenState {
  /** Indique si l'appareil est actuellement en configuration double écran / déplié */
  isDualScreen: boolean;
  /** Alias pour compatibilité architecture Microsoft / W3C Spanning */
  isSpanning: boolean;
  /** Mode de séparation : 'horizontal' (côte-à-côte), 'vertical' (haut/bas) ou 'none' */
  spanMode: SpanMode;
  /** Posture physique de l'appareil (Device Posture API : flat, folded, continuous, etc.) */
  posture: FoldPosture;
  /** Épaisseur / Largeur de la charnière (pixels) */
  hingeWidth: number;
  /** Hauteur de la charnière (pixels) */
  hingeHeight: number;
  /** Coordonnées et dimensions de la charnière physique ou virtuelle */
  hinge: HingeInfo | null;
  /** Liste des segments d'écran disponibles */
  segments: ScreenSegment[];
  /** Segment primaire (Écran gauche ou haut) */
  screen1: ScreenSegment | null;
  /** Segment secondaire (Écran droit ou bas) */
  screen2: ScreenSegment | null;
  /** Indique si le pli est vertical (séparation gauche | droite) */
  isVerticalFold: boolean;
  /** Indique si le pli est horizontal (séparation haut / bas) */
  isHorizontalFold: boolean;
  /** Indique si le mode simulation dual-screen est actif */
  isSimulated: boolean;
  /** Fonction pour basculer ou forcer la simulation double écran */
  setSimulatedDualScreen: (enable: boolean, mode?: 'horizontal' | 'vertical') => void;
  /** Bascule rapide marche/arrêt de la simulation */
  toggleSimulatedDualScreen: () => void;
}

/* ═══════════════════════════════════════════════════════════════════
   MEDIA QUERIES DE DÉTECTION DOUBLE ÉCRAN / PLIABLE
═══════════════════════════════════════════════════════════════════ */

const MQ_HORIZONTAL_SEGMENTS = '(horizontal-viewport-segments: 2)';
const MQ_VERTICAL_SEGMENTS = '(vertical-viewport-segments: 2)';
const MQ_SPANNING_SINGLE_FOLD_VERT = '(screen-spanning: single-fold-vertical)';
const MQ_SPANNING_SINGLE_FOLD_HORIZ = '(screen-spanning: single-fold-horizontal)';
const MQ_LEGACY_SPANNING_VERT = '(spanning: single-fold-vertical)';
const MQ_LEGACY_SPANNING_HORIZ = '(spanning: single-fold-horizontal)';

/**
 * useDualScreen
 * ─────────────────────────────────────────────────────────────────
 * Hook React détectant en temps réel les écrans pliables / double écrans
 * (Surface Duo, Samsung Galaxy Z Fold/Flip, Pixel Fold, Windows Segments, CSS Spanning).
 */
export function useDualScreen(options: DualScreenOptions = {}): DualScreenState {
  const [isSimulated, setIsSimulated] = useState<boolean>(Boolean(options.simulate));
  const [simMode, setSimMode] = useState<'horizontal' | 'vertical'>(
    options.simulatedMode || 'horizontal'
  );
  const simHingeThickness = options.simulatedHingeThickness ?? 24;

  const [state, setState] = useState<{
    isDualScreen: boolean;
    spanMode: SpanMode;
    posture: FoldPosture;
    hinge: HingeInfo | null;
    segments: ScreenSegment[];
  }>({
    isDualScreen: false,
    spanMode: 'none',
    posture: 'none',
    hinge: null,
    segments: [],
  });

  // Calcul ou lecture des segments et de la charnière
  const evaluateDualScreen = useCallback(() => {
    if (typeof window === 'undefined') return;

    // Si la simulation manuelle est active
    if (isSimulated) {
      const w = window.innerWidth;
      const h = window.innerHeight;

      if (simMode === 'horizontal') {
        const segWidth = Math.max(0, (w - simHingeThickness) / 2);
        const screen1: ScreenSegment = { left: 0, top: 0, width: segWidth, height: h, right: segWidth, bottom: h };
        const screen2: ScreenSegment = { left: segWidth + simHingeThickness, top: 0, width: segWidth, height: h, right: w, bottom: h };
        const hinge: HingeInfo = { left: segWidth, top: 0, width: simHingeThickness, height: h, isVertical: true };

        setState({
          isDualScreen: true,
          spanMode: 'horizontal',
          posture: 'folded',
          hinge,
          segments: [screen1, screen2],
        });
        return;
      } else {
        const segHeight = Math.max(0, (h - simHingeThickness) / 2);
        const screen1: ScreenSegment = { left: 0, top: 0, width: w, height: segHeight, right: w, bottom: segHeight };
        const screen2: ScreenSegment = { left: 0, top: segHeight + simHingeThickness, width: w, height: segHeight, right: w, bottom: h };
        const hinge: HingeInfo = { left: 0, top: segHeight, width: w, height: simHingeThickness, isVertical: false };

        setState({
          isDualScreen: true,
          spanMode: 'vertical',
          posture: 'folded',
          hinge,
          segments: [screen1, screen2],
        });
        return;
      }
    }

    // 1. Détection Posture API (W3C Device Posture API)
    let currentPosture: FoldPosture = 'none';
    const nav = typeof navigator !== 'undefined' ? (navigator as any) : null;
    if (nav?.devicePosture?.type) {
      const type = String(nav.devicePosture.type).toLowerCase();
      if (type.includes('fold')) currentPosture = 'folded';
      else if (type.includes('continuous')) currentPosture = 'continuous';
      else if (type.includes('tent')) currentPosture = 'tent';
      else if (type.includes('laptop')) currentPosture = 'laptop';
      else if (type.includes('flat')) currentPosture = 'flat';
    }

    // 2. Détection Window Segments API (Chromium / Surface Duo / Foldables)
    const win = window as any;
    let rawSegments: any[] | null = null;
    if (typeof win.getWindowSegments === 'function') {
      try {
        rawSegments = win.getWindowSegments();
      } catch {
        rawSegments = null;
      }
    } else if (win.visualViewport && Array.isArray((win.visualViewport as any).segments)) {
      rawSegments = (win.visualViewport as any).segments;
    }

    if (rawSegments && Array.isArray(rawSegments) && rawSegments.length >= 2) {
      const seg1 = rawSegments[0];
      const seg2 = rawSegments[1];

      const s1: ScreenSegment = {
        left: seg1.left ?? seg1.x ?? 0,
        top: seg1.top ?? seg1.y ?? 0,
        width: seg1.width ?? 0,
        height: seg1.height ?? 0,
        right: (seg1.left ?? seg1.x ?? 0) + (seg1.width ?? 0),
        bottom: (seg1.top ?? seg1.y ?? 0) + (seg1.height ?? 0),
      };

      const s2: ScreenSegment = {
        left: seg2.left ?? seg2.x ?? 0,
        top: seg2.top ?? seg2.y ?? 0,
        width: seg2.width ?? 0,
        height: seg2.height ?? 0,
        right: (seg2.left ?? seg2.x ?? 0) + (seg2.width ?? 0),
        bottom: (seg2.top ?? seg2.y ?? 0) + (seg2.height ?? 0),
      };

      const isVertical = Math.abs(s1.top - s2.top) < 5; // Côte à côte (pli vertical)
      const hinge: HingeInfo = isVertical
        ? {
            left: s1.right,
            top: s1.top,
            width: Math.max(0, s2.left - s1.right),
            height: Math.min(s1.height, s2.height),
            isVertical: true,
          }
        : {
            left: s1.left,
            top: s1.bottom,
            width: Math.min(s1.width, s2.width),
            height: Math.max(0, s2.top - s1.bottom),
            isVertical: false,
          };

      setState({
        isDualScreen: true,
        spanMode: isVertical ? 'horizontal' : 'vertical',
        posture: currentPosture !== 'none' ? currentPosture : 'folded',
        hinge,
        segments: [s1, s2],
      });
      return;
    }

    // 3. Détection via CSS Media Queries
    const matchHorizontal =
      window.matchMedia?.(MQ_HORIZONTAL_SEGMENTS)?.matches ||
      window.matchMedia?.(MQ_SPANNING_SINGLE_FOLD_VERT)?.matches ||
      window.matchMedia?.(MQ_LEGACY_SPANNING_VERT)?.matches;

    const matchVertical =
      window.matchMedia?.(MQ_VERTICAL_SEGMENTS)?.matches ||
      window.matchMedia?.(MQ_SPANNING_SINGLE_FOLD_HORIZ)?.matches ||
      window.matchMedia?.(MQ_LEGACY_SPANNING_HORIZ)?.matches;

    if (matchHorizontal) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const halfW = w / 2;
      const screen1: ScreenSegment = { left: 0, top: 0, width: halfW, height: h, right: halfW, bottom: h };
      const screen2: ScreenSegment = { left: halfW, top: 0, width: halfW, height: h, right: w, bottom: h };
      const hinge: HingeInfo = { left: halfW, top: 0, width: 0, height: h, isVertical: true };

      setState({
        isDualScreen: true,
        spanMode: 'horizontal',
        posture: currentPosture !== 'none' ? currentPosture : 'folded',
        hinge,
        segments: [screen1, screen2],
      });
      return;
    }

    if (matchVertical) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const halfH = h / 2;
      const screen1: ScreenSegment = { left: 0, top: 0, width: w, height: halfH, right: w, bottom: halfH };
      const screen2: ScreenSegment = { left: 0, top: halfH, width: w, height: halfH, right: w, bottom: h };
      const hinge: HingeInfo = { left: 0, top: halfH, width: w, height: 0, isVertical: false };

      setState({
        isDualScreen: true,
        spanMode: 'vertical',
        posture: currentPosture !== 'none' ? currentPosture : 'folded',
        hinge,
        segments: [screen1, screen2],
      });
      return;
    }

    // Aucun double écran détecté
    setState({
      isDualScreen: false,
      spanMode: 'none',
      posture: currentPosture,
      hinge: null,
      segments: [],
    });
  }, [isSimulated, simMode, simHingeThickness]);

  // Synchronisation des écouteurs d'événements
  useEffect(() => {
    if (typeof window === 'undefined') return;

    evaluateDualScreen();

    const mediaQueries = [
      MQ_HORIZONTAL_SEGMENTS,
      MQ_VERTICAL_SEGMENTS,
      MQ_SPANNING_SINGLE_FOLD_VERT,
      MQ_SPANNING_SINGLE_FOLD_HORIZ,
      MQ_LEGACY_SPANNING_VERT,
      MQ_LEGACY_SPANNING_HORIZ,
    ];

    const mqlList: MediaQueryList[] = [];

    const handleMediaChange = () => {
      evaluateDualScreen();
    };

    mediaQueries.forEach((q) => {
      try {
        const mql = window.matchMedia(q);
        mqlList.push(mql);
        if (typeof mql.addEventListener === 'function') {
          mql.addEventListener('change', handleMediaChange);
        } else if (typeof (mql as any).addListener === 'function') {
          (mql as any).addListener(handleMediaChange);
        }
      } catch {
        // Ignorer les requêtes non supportées
      }
    });

    // Écouteur resize & orientation
    window.addEventListener('resize', evaluateDualScreen);
    window.addEventListener('orientationchange', evaluateDualScreen);

    // Écouteur Device Posture API
    const nav = typeof navigator !== 'undefined' ? (navigator as any) : null;
    if (nav?.devicePosture?.addEventListener) {
      nav.devicePosture.addEventListener('change', evaluateDualScreen);
    }

    return () => {
      window.removeEventListener('resize', evaluateDualScreen);
      window.removeEventListener('orientationchange', evaluateDualScreen);

      mqlList.forEach((mql) => {
        if (typeof mql.removeEventListener === 'function') {
          mql.removeEventListener('change', handleMediaChange);
        } else if (typeof (mql as any).removeListener === 'function') {
          (mql as any).removeListener(handleMediaChange);
        }
      });

      if (nav?.devicePosture?.removeEventListener) {
        nav.devicePosture.removeEventListener('change', evaluateDualScreen);
      }
    };
  }, [evaluateDualScreen]);

  // Contrôle de simulation manuelle
  const setSimulatedDualScreen = useCallback(
    (enable: boolean, mode?: 'horizontal' | 'vertical') => {
      setIsSimulated(enable);
      if (mode) setSimMode(mode);
    },
    []
  );

  const toggleSimulatedDualScreen = useCallback(() => {
    setIsSimulated((prev) => !prev);
  }, []);

  const screen1 = state.segments[0] || null;
  const screen2 = state.segments[1] || null;

  return useMemo<DualScreenState>(() => {
    const isDualScreen = state.isDualScreen;
    const spanMode = state.spanMode;
    const hinge = state.hinge;

    return {
      isDualScreen,
      isSpanning: isDualScreen,
      spanMode,
      posture: state.posture,
      hingeWidth: hinge ? hinge.width : 0,
      hingeHeight: hinge ? hinge.height : 0,
      hinge,
      segments: state.segments,
      screen1,
      screen2,
      isVerticalFold: spanMode === 'horizontal',
      isHorizontalFold: spanMode === 'vertical',
      isSimulated,
      setSimulatedDualScreen,
      toggleSimulatedDualScreen,
    };
  }, [state, screen1, screen2, isSimulated, setSimulatedDualScreen, toggleSimulatedDualScreen]);
}

/** Alias pour une sémantique orientée appareils pliables */
export const useFoldableLayout = useDualScreen;

export default useDualScreen;
