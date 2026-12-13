// Les couleurs et les polices de la maquette « Nuit verte dorée ».
import { Platform, type TextStyle } from 'react-native';

export const NUIT = '#14281B';
export const CREME = '#F4EFE4';
export const DOUX = '#A9BDA5';
/** Le doré : seulement ce qui se touche ou avance. Jamais en grande surface. */
export const DORE = '#F4A259';
export const HALO = '#2B5539';

export const creme = (opacite: number) => `rgba(244,239,228,${opacite})`;

export const VERRE = {
  backgroundColor: creme(0.07),
  borderWidth: 1,
  borderColor: creme(0.16),
} as const;

/** Les titres : Newsreader (police libre, embarquée dans l'app). */
export const SERIF = 'Newsreader';
export const SERIF_ITALIQUE = 'Newsreader-Italique';

type Graisse = '400' | '500' | '600' | '700';
const INTER: Record<Graisse, string> = {
  '400': 'Inter_400Regular',
  '500': 'Inter_500Medium',
  '600': 'Inter_600SemiBold',
  '700': 'Inter_700Bold',
};

/** Le texte courant : la police système sur iPhone (San Francisco), Inter sur le web. */
export function sans(graisse: Graisse = '400'): TextStyle {
  return Platform.OS === 'web' ? { fontFamily: INTER[graisse] } : { fontWeight: graisse };
}

/** La largeur de la maquette : toutes les mesures des écrans sont données pour 390 points. */
export const LARGEUR_MAQUETTE = 390;
export const HAUTEUR_MAQUETTE = 844;
