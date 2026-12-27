import { router } from 'expo-router';
import { Pressable, type StyleProp, type ViewStyle } from 'react-native';

import { touche } from '@/etat/vibrations';
import { VERRE } from '@/theme';

import { Curseurs } from './Icones';

/** Le rond en haut à droite de « Ce soir » et de « Courses ». */
export function BoutonReglages({ style }: { style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      testID="ouvrir-reglages"
      accessibilityRole="button"
      accessibilityLabel="Réglages"
      onPress={() => {
        touche();
        router.push('/reglages');
      }}
      style={[VERRE, { position: 'absolute', right: 24, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Curseurs />
    </Pressable>
  );
}
