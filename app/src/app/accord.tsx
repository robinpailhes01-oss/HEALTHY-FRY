import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Apparition } from '@/composants/Apparition';
import { Fond } from '@/composants/Fond';
import { Retour } from '@/composants/Icones';
import { retour } from '@/composants/navigation';
import { Page } from '@/composants/Page';
import { Texte, Titre } from '@/composants/Texte';
import { choisirMesure } from '@/etat/magasin';
import { suivre } from '@/etat/mesure';
import { touche } from '@/etat/vibrations';
import { CREME, DOUX, NUIT, sans } from '@/theme';

const POINTS = [
  'Si tu dis oui : les écrans ouverts, les recettes lancées et quatre de tes réponses.',
  'Ce que tu ne manges pas reste sur ton téléphone.',
  'Ni ton nom, ni ton adresse, ni ta ville.',
];

/**
 * L'accord avant toute mesure. Les deux réponses ont le même bouton : dire non est aussi simple que dire oui.
 * Le texte dit la même chose que la page de confidentialité (docs/app/04).
 */
export default function Accord() {
  const choisir = (choix: 'oui' | 'non') => {
    touche();
    choisirMesure(choix);
    suivre({ nom: 'tunnel_commence' });
    // On remplace l'écran : « retour » depuis la question 1 ramène à l'accueil.
    router.replace({ pathname: '/questions/[etape]', params: { etape: '1' } });
  };

  return (
    <Page defile fond={<Fond x={0.86} y={0.04} rx={0.8} ry={0.34} couleur="#24482F" />} style={{ flexGrow: 1 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Retour"
        onPress={retour}
        hitSlop={6}
        style={{ width: 44, height: 44, marginLeft: -4, justifyContent: 'center' }}>
        <Retour />
      </Pressable>

      <Apparition style={{ marginTop: 26 }}>
        <Titre taille={39} interligne={1.03} accessibilityRole="header">
          Nous aider à améliorer l’app ?
        </Titre>
      </Apparition>
      <Apparition delai={0.1} style={{ marginTop: 14 }}>
        <Texte style={{ fontSize: 16, lineHeight: 23, color: DOUX }}>
          Si tu es d’accord, nous comptons comment l’app est utilisée, pour voir ce qui bloque.
        </Texte>
      </Apparition>
      <Apparition delai={0.2} style={{ marginTop: 28, gap: 16 }}>
        {POINTS.map((p) => (
          <Texte key={p} style={{ fontSize: 16, lineHeight: 23, color: CREME }}>
            {p}
          </Texte>
        ))}
      </Apparition>

      <View style={{ marginTop: 'auto', paddingTop: 28, gap: 12 }}>
        <Reponse testID="accord-oui" libelle="Oui, d’accord" onPress={() => choisir('oui')} />
        <Reponse testID="accord-non" libelle="Non merci" onPress={() => choisir('non')} />
        <Texte style={{ marginTop: 4, textAlign: 'center', fontSize: 13, lineHeight: 18, color: DOUX }}>
          L’app marche pareil avec oui ou non. Tu peux changer d’avis en bas de l’onglet Courses.
        </Texte>
      </View>
    </Page>
  );
}

function Reponse({ libelle, onPress, testID }: { libelle: string; onPress: () => void; testID: string }) {
  return (
    <Pressable testID={testID} accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.reponse, pressed && { opacity: 0.86 }]}>
      <Texte style={[{ fontSize: 17, color: NUIT }, sans('600')]}>{libelle}</Texte>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  reponse: { minHeight: 56, borderRadius: 28, backgroundColor: CREME, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
});
