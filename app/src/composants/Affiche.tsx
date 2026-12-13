import type { ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';

import { HAUTEUR_MAQUETTE, LARGEUR_MAQUETTE, NUIT } from '@/theme';

type Props = { fond?: ReactNode; children: ReactNode };

/**
 * Un écran composé comme une affiche : tout est placé au point près sur 390 × 844, comme dans la maquette,
 * puis l'ensemble est agrandi ou réduit pour tenir dans l'écran du téléphone.
 */
export function Affiche({ fond, children }: Props) {
  const { width, height } = useWindowDimensions();
  const k = Math.min(width / LARGEUR_MAQUETTE, height / HAUTEUR_MAQUETTE);
  return (
    <View style={{ flex: 1, backgroundColor: NUIT, overflow: 'hidden' }}>
      {fond}
      <View
        style={{
          position: 'absolute',
          left: (width - LARGEUR_MAQUETTE) / 2,
          top: (height - HAUTEUR_MAQUETTE) / 2,
          width: LARGEUR_MAQUETTE,
          height: HAUTEUR_MAQUETTE,
          transform: [{ scale: k }],
        }}>
        {children}
      </View>
    </View>
  );
}
