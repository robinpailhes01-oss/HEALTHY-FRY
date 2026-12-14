// Le réglage d'accessibilité « Réduire les animations » de l'iPhone : s'il est activé, rien ne bouge.
import { useState, useSyncExternalStore } from 'react';
import { AccessibilityInfo, Animated, Platform } from 'react-native';

let reduit = false;
const abonnes = new Set<() => void>();

export async function lireReglageAnimations(): Promise<void> {
  try {
    reduit = await AccessibilityInfo.isReduceMotionEnabled();
  } catch {
    reduit = false;
  }
  AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => {
    reduit = v;
    abonnes.forEach((f) => f());
  });
}

export function animationsReduites(): boolean {
  return reduit;
}

function suivre(f: () => void): () => void {
  abonnes.add(f);
  return () => abonnes.delete(f);
}

/** Le même réglage, pour un écran qui doit se redessiner quand il change (les transitions). */
export function useAnimationsReduites(): boolean {
  return useSyncExternalStore(suivre, animationsReduites, animationsReduites);
}

/** Sur iPhone, les animations tournent hors du fil principal. Le web n'a pas ce mécanisme. */
export const NATIF = Platform.OS !== 'web';

/** Une valeur animée qui vit aussi longtemps que le composant. */
export function useValeur(depart: number): Animated.Value {
  return useState(() => new Animated.Value(depart))[0];
}
