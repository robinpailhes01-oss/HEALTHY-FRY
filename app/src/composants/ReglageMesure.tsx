import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import { Pressable, Switch, View } from 'react-native';

import { PAGE_CONFIDENTIALITE } from '@/donnees/reglages';
import { idAbonnement } from '@/etat/abonnement';
import { choisirMesure, useEtat } from '@/etat/magasin';
import { touche } from '@/etat/vibrations';
import { CREME, creme, DORE, DOUX, sans } from '@/theme';

import { LienPage } from './LienPage';
import { Texte } from './Texte';

/**
 * Arrêter ou reprendre la mesure, à tout moment. L'identifiant sert à demander à voir ou à effacer
 * ses données : sans compte, c'est la seule façon de les retrouver. Il reste affiché après un refus.
 */
export function ReglageMesure() {
  const actif = useEtat((e) => e.mesure === 'oui');
  const identifiant = useEtat((e) => e.idMesure);
  const [abonnement, setAbonnement] = useState<string | null>(null);

  useEffect(() => {
    idAbonnement().then(setAbonnement);
  }, []);

  return (
    <View style={{ marginTop: 40, paddingTop: 20, borderTopWidth: 1, borderTopColor: creme(0.14) }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <View style={{ flex: 1 }}>
          <Texte style={[{ fontSize: 15, lineHeight: 21, color: CREME }, sans('500')]}>Aider à améliorer l’app</Texte>
          <Texte style={{ marginTop: 2, fontSize: 13, lineHeight: 18, color: DOUX }}>
            {actif ? 'Nous comptons comment l’app est utilisée.' : 'Aucune mesure n’est envoyée.'}
          </Texte>
        </View>
        <Switch
          testID="reglage-mesure"
          accessibilityLabel="Aider à améliorer l’app"
          value={actif}
          onValueChange={(v) => choisirMesure(v ? 'oui' : 'non')}
          trackColor={{ true: DORE, false: creme(0.2) }}
        />
      </View>
      <LienPage testID="lien-confidentialite-courses" libelle="Confidentialité" adresse={PAGE_CONFIDENTIALITE} />
      {identifiant || abonnement ? (
        <Texte style={{ marginTop: 12, fontSize: 13, lineHeight: 18, color: DOUX }}>
          Pour voir ou effacer tes données, donne-nous :
        </Texte>
      ) : null}
      {identifiant ? <Identifiant testID="identifiant-mesure" titre="Identifiant de mesure" valeur={identifiant} /> : null}
      {abonnement ? <Identifiant testID="identifiant-abonnement" titre="Identifiant d’abonnement" valeur={abonnement} /> : null}
    </View>
  );
}

function Identifiant({ titre, valeur, testID }: { titre: string; valeur: string; testID: string }) {
  const [copie, setCopie] = useState(false);
  const copier = () => {
    touche();
    Clipboard.setStringAsync(valeur)
      .then(() => setCopie(true))
      .catch(() => {});
  };
  return (
    <Pressable
      testID={`copier-${testID}`}
      accessibilityRole="button"
      accessibilityLabel={`Copier : ${titre}`}
      onPress={copier}
      style={{ marginTop: 8, minHeight: 44, justifyContent: 'center' }}>
      <Texte style={{ fontSize: 13, lineHeight: 18, color: DOUX }}>
        {titre} · <Texte style={{ fontSize: 13, color: DORE }}>{copie ? 'Copié' : 'Copier'}</Texte>
      </Texte>
      <Texte testID={testID} style={{ marginTop: 2, fontSize: 13, lineHeight: 18, color: CREME }}>
        {valeur}
      </Texte>
    </Pressable>
  );
}
