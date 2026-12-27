import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { BoutonAction } from '@/composants/BoutonAction';
import { Fond } from '@/composants/Fond';
import { Retour } from '@/composants/Icones';
import { retour } from '@/composants/navigation';
import { Options } from '@/composants/Options';
import { Page } from '@/composants/Page';
import { Texte, Titre } from '@/composants/Texte';
import { lireEtat, modifierReponses } from '@/etat/magasin';
import { aRepondu, choix, cocher, QUESTIONS } from '@/logique/questionnaire';
import { DOUX } from '@/theme';

const AIDE: Record<string, string> = {
  marque: 'Pour te dire quel mode choisir sur ta machine.',
  exclus: 'Dans ta semaine, les plats qui ne vont plus seront remplacés. Les autres ne bougent pas.',
};

/** Changer une réponse du départ. Rien n'est enregistré avant l'appui sur « Enregistrer ». */
export default function ChangerReponse() {
  const { question } = useLocalSearchParams<{ question: string }>();
  const [reponses, setReponses] = useState(() => lireEtat().reponses);
  const q = QUESTIONS.find((x) => x.cle === question);
  if (!q || !(q.cle in AIDE)) return <Redirect href="/reglages" />;

  return (
    <Page fond={<Fond x={0.86} y={0.04} rx={0.8} ry={0.34} couleur="#24482F" />}>
      <Pressable accessibilityRole="button" accessibilityLabel="Retour sans enregistrer" testID="retour" onPress={retour} hitSlop={6} style={{ width: 44, height: 44, marginLeft: -4, justifyContent: 'center' }}>
        <Retour />
      </Pressable>
      <Titre taille={39} interligne={1.03} style={{ marginTop: 26 }} accessibilityRole="header">
        {q.titre}
      </Titre>
      <Texte style={{ marginTop: 12, fontSize: 15, lineHeight: 21, color: DOUX }}>{AIDE[q.cle]}</Texte>
      <Options q={q} coches={choix(q, reponses)} onAppui={(cle) => setReponses((r) => cocher(q, r, cle))} />
      <View style={{ marginTop: 'auto', paddingTop: 16 }}>
        <BoutonAction
          testID="enregistrer"
          libelle="Enregistrer"
          inactif={!aRepondu(q, reponses)}
          onPress={() => {
            modifierReponses(reponses);
            retour();
          }}
        />
      </View>
    </Page>
  );
}
