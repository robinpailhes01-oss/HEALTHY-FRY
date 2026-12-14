import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import { cran } from '@/etat/vibrations';
import { sans, VERRE } from '@/theme';

import { Moins, Plus } from './Icones';
import { Texte } from './Texte';

type Props = {
  valeur: number;
  min: number;
  max: number;
  onChange: (valeur: number) => void;
  /** Ce qui est écrit entre les deux boutons : « 4 personnes ». */
  libelle: (valeur: number) => string;
  /** Ce que le lecteur d'écran annonce : « Nombre de personnes ». */
  titre: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

/** Le − / + : pour changer le nombre de personnes. */
export function Compteur({ valeur, min, max, onChange, libelle, titre, testID, style }: Props) {
  const changer = (pas: number) => () => {
    const suivante = Math.max(min, Math.min(max, valeur + pas));
    if (suivante === valeur) return;
    cran();
    onChange(suivante);
  };
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={titre}
      accessibilityValue={{ text: libelle(valeur) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => changer(e.nativeEvent.actionName === 'increment' ? 1 : -1)()}
      style={[{ flexDirection: 'row', alignItems: 'center', gap: 4 }, style]}>
      <Bouton testID={testID ? `${testID}-moins` : undefined} label="Une personne de moins" inactif={valeur <= min} onPress={changer(-1)}>
        <Moins />
      </Bouton>
      <Texte
        testID={testID ? `${testID}-valeur` : undefined}
        numberOfLines={1}
        style={[{ minWidth: 104, textAlign: 'center', fontSize: 15, lineHeight: 20, fontVariant: ['tabular-nums'] }, sans('600')]}>
        {libelle(valeur)}
      </Texte>
      <Bouton testID={testID ? `${testID}-plus` : undefined} label="Une personne de plus" inactif={valeur >= max} onPress={changer(1)}>
        <Plus />
      </Bouton>
    </View>
  );
}

function Bouton({ children, onPress, inactif, label, testID }: { children: React.ReactNode; onPress: () => void; inactif: boolean; label: string; testID?: string }) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactif }}
      disabled={inactif}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [
        VERRE,
        { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', opacity: inactif ? 0.35 : pressed ? 0.6 : 1 },
      ]}>
      {children}
    </Pressable>
  );
}
