import { Pressable, View } from 'react-native';

import { cran } from '@/etat/vibrations';
import { CREME, NUIT, sans, VERRE } from '@/theme';

import { Texte } from './Texte';

type Props<T extends string> = {
  titre: string;
  choix: { cle: T; libelle: string }[];
  valeur: T;
  onChange: (cle: T) => void;
};

/** Le sélecteur à deux positions : Frais / Surgelé, Salé / Sucré. */
export function Segments<T extends string>({ titre, choix, valeur, onChange }: Props<T>) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={titre} style={[VERRE, { flexDirection: 'row', gap: 4, padding: 4, borderRadius: 24 }]}>
      {choix.map((c) => {
        const actif = c.cle === valeur;
        return (
          <Pressable
            key={c.cle}
            accessibilityRole="radio"
            accessibilityState={{ selected: actif }}
            onPress={() => {
              if (!actif) cran();
              onChange(c.cle);
            }}
            style={{ flex: 1, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: actif ? CREME : 'transparent' }}>
            <Texte style={[{ fontSize: 15, color: actif ? NUIT : CREME }, sans('600')]}>{c.libelle}</Texte>
          </Pressable>
        );
      })}
    </View>
  );
}
