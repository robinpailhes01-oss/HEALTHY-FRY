import { Linking, Pressable } from 'react-native';

import { DOUX } from '@/theme';

import { Texte } from './Texte';

/** Un petit lien souligné vers une page web. Sans adresse, rien ne s'affiche : pas de lien mort. */
export function LienPage({ libelle, adresse, testID }: { libelle: string; adresse: string; testID: string }) {
  if (!adresse) return null;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="link"
      onPress={() => {
        Linking.openURL(adresse).catch(() => {});
      }}
      hitSlop={6}
      style={{ height: 32, justifyContent: 'center' }}>
      <Texte style={{ fontSize: 12, color: DOUX, textDecorationLine: 'underline' }}>{libelle}</Texte>
    </Pressable>
  );
}
