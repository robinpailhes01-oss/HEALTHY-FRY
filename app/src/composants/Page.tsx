import type { ReactNode } from 'react';
import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NUIT } from '@/theme';

type Props = {
  fond?: ReactNode;
  /** Vrai : la page défile. */
  defile?: boolean;
  /** Marges de la maquette, en haut et en bas, pour un écran de 844 points de haut. */
  haut?: number;
  bas?: number;
  /** Place à laisser en bas pour la barre d'onglets. */
  sousOnglets?: boolean;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/** La mise en page commune : fond, marges de 24 points, respect de l'encoche et de la barre du bas. */
export function Page({ fond, defile, haut = 46, bas = 34, sousOnglets, style, children }: Props) {
  const marges = useSafeAreaInsets();
  // La maquette compte 46 points pour la barre d'état et 34 pour la barre du bas de l'iPhone.
  const padding = {
    paddingTop: haut + Math.max(0, marges.top - 46),
    paddingBottom: bas + Math.max(0, marges.bottom - 34) + (sousOnglets ? 84 : 0),
    paddingHorizontal: 24,
  };
  const largeur = { width: '100%', maxWidth: 480, alignSelf: 'center' } as const;
  return (
    <View style={{ flex: 1, backgroundColor: NUIT }}>
      {fond}
      {defile ? (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[padding, largeur, style]}>
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, padding, largeur, style]}>{children}</View>
      )}
    </View>
  );
}
