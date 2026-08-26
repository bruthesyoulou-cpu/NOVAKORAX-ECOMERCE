'use client';

import { useEffect, useRef } from 'react';

type SwipeCallbacks = {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
};

export function useTouchGestures(
  targetRef: React.RefObject<HTMLElement | null>,
  callbacks: SwipeCallbacks,
  threshold = 50
) {
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const element = targetRef.current;
    if (!element) return;

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      touchStart.current = { x: touch.clientX, y: touch.clientY };
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!touchStart.current) return;

      const touch = e.changedTouches[0];
      const diffX = touch.clientX - touchStart.current.x;
      const diffY = touch.clientY - touchStart.current.y;

      // Détecter si le geste est principalement horizontal ou vertical
      if (Math.abs(diffX) > Math.abs(diffY)) {
        // Horizontal swipe
        if (Math.abs(diffX) > threshold) {
          if (diffX > 0 && callbacks.onSwipeRight) {
            callbacks.onSwipeRight();
          } else if (diffX < 0 && callbacks.onSwipeLeft) {
            callbacks.onSwipeLeft();
          }
        }
      } else {
        // Vertical swipe
        if (Math.abs(diffY) > threshold) {
          if (diffY > 0 && callbacks.onSwipeDown) {
            callbacks.onSwipeDown();
          } else if (diffY < 0 && callbacks.onSwipeUp) {
            callbacks.onSwipeUp();
          }
        }
      }

      touchStart.current = null;
    };

    // Listeners passifs pour une fluidité à 120fps (pas de blocage du scrolling)
    element.addEventListener('touchstart', handleTouchStart, { passive: true });
    element.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchend', handleTouchEnd);
    };
  }, [targetRef, callbacks, threshold]);
}
