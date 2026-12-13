// Le réglage d'accessibilité « Réduire les animations » de l'iPhone : s'il est activé, rien ne bouge.
import { useState } from 'react';
import { AccessibilityInfo, Animated, Platform } from 'react-native';

let reduit = false;

export async function lireReglageAnimations(): Promise<void> {
  try {
    reduit = await AccessibilityInfo.isReduceMotionEnabled();
  } catch {
    reduit = false;
  }
  AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => {
    reduit = v;
  });
}

export function animationsReduites(): boolean {
  return reduit;
}

/** Sur iPhone, les animations tournent hors du fil principal. Le web n'a pas ce mécanisme. */
export const NATIF = Platform.OS !== 'web';

/** Une valeur animée qui vit aussi longtemps que le composant. */
export function useValeur(depart: number): Animated.Value {
  return useState(() => new Animated.Value(depart))[0];
}
