import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Linking, Pressable, View } from 'react-native';

import { direIssue } from '@/composants/direIssue';
import { demanderEffacement } from '@/composants/effacerTout';
import { Compteur } from '@/composants/Compteur';
import { Fond } from '@/composants/Fond';
import { Chevron, Retour } from '@/composants/Icones';
import { LienPage } from '@/composants/LienPage';
import { retour } from '@/composants/navigation';
import { Page } from '@/composants/Page';
import { ReglageMesure } from '@/composants/ReglageMesure';
import { Texte, Titre } from '@/composants/Texte';
import { PAGE_ABONNEMENTS, PAGE_CONDITIONS, PAGE_CONFIDENTIALITE, PERSONNES_MAX, PERSONNES_MIN } from '@/donnees/reglages';
import { restaurer, venteOuverte } from '@/etat/abonnement';
import { noterAbonne, personnesDe, reglerPersonnes, useEtat } from '@/etat/magasin';
import { touche } from '@/etat/vibrations';
import { resumeReponse } from '@/logique/questionnaire';
import { creme, DOUX, sans, VERRE } from '@/theme';

const personnes = (n: number) => `${n} ${n > 1 ? 'personnes' : 'personne'}`;
const modifier = (question: 'marque' | 'exclus') => () => {
  touche();
  router.push({ pathname: '/reglages/[question]', params: { question } });
};

/** Les Réglages. Pas de compte ni de mot de passe : tout est sur le téléphone (accord de Robin du 27/12/2026). */
export default function Reglages() {
  const reponses = useEtat((e) => e.reponses);
  const pour = useEtat(personnesDe);

  return (
    <Page defile fond={<Fond x={0.86} y={0.04} rx={0.8} ry={0.34} couleur="#24482F" />}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Retour"
        testID="retour"
        onPress={retour}
        style={[VERRE, { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }]}>
        <Retour />
      </Pressable>
      <Titre taille={42} interligne={1.02} style={{ marginTop: 18, letterSpacing: -1.26 }} accessibilityRole="header">
        Réglages
      </Titre>

      <Rubrique titre="Ma cuisine">
        <Ligne testID="regler-marque" titre="Mon airfryer" valeur={resumeReponse('marque', reponses)} onPress={modifier('marque')} />
        <View style={{ paddingVertical: 8, minHeight: 60, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: creme(0.1) }}>
          <Texte style={[{ fontSize: 16, lineHeight: 21 }, sans('500')]}>Je cuisine pour</Texte>
          <Compteur testID="reglage-personnes" titre="Nombre de personnes" valeur={pour} min={PERSONNES_MIN} max={PERSONNES_MAX} onChange={reglerPersonnes} libelle={personnes} />
        </View>
        <Ligne testID="regler-exclus" titre="Ce que je ne mange pas" valeur={resumeReponse('exclus', reponses)} onPress={modifier('exclus')} />
      </Rubrique>

      <Rubrique titre="Mon abonnement">
        <Abonnement />
      </Rubrique>

      <Rubrique titre="Confidentialité">
        <ReglageMesure />
        <View style={{ marginTop: 10, flexDirection: 'row', gap: 20 }}>
          <LienPage testID="lien-confidentialite-reglages" libelle="Confidentialité" adresse={PAGE_CONFIDENTIALITE} />
          <LienPage testID="lien-conditions-reglages" libelle="Conditions d’utilisation" adresse={PAGE_CONDITIONS} />
        </View>
      </Rubrique>

      <Rubrique titre="Mes données">
        <Texte style={{ marginTop: 10, fontSize: 15, lineHeight: 21, color: DOUX }}>
          Tes réponses et ta semaine sont gardées sur ce téléphone. Les effacer n’arrête pas un abonnement.
        </Texte>
        <Bouton testID="tout-effacer" libelle="Tout effacer et recommencer" onPress={demanderEffacement} />
      </Rubrique>
    </Page>
  );
}

function Abonnement() {
  const abonne = useEtat((e) => e.abonne);
  const [vente] = useState(venteOuverte);
  const [occupe, setOccupe] = useState(false);

  const retrouver = async () => {
    if (occupe) return;
    setOccupe(true);
    const issue = await restaurer();
    setOccupe(false);
    if (issue === 'abonne') noterAbonne(true);
    direIssue(issue);
  };

  const etat = abonne ? 'Ton abonnement est actif.' : vente ? 'Tu n’as pas d’abonnement en cours.' : 'L’abonnement n’est pas encore ouvert.';
  return (
    <>
      <Texte testID="etat-abonnement" style={{ marginTop: 10, fontSize: 15, lineHeight: 21, color: DOUX }}>
        {etat}
      </Texte>
      {vente && !abonne ? <Bouton testID="reglages-offre" libelle="Voir l’offre" onPress={() => router.push('/offre')} /> : null}
      {abonne ? (
        <Bouton
          testID="gerer-abonnement"
          libelle="Gérer ou arrêter chez Apple"
          onPress={() => {
            Linking.openURL(PAGE_ABONNEMENTS).catch(() => {});
          }}
        />
      ) : null}
      {vente && !abonne ? <Bouton testID="reglages-restaurer" libelle="Restaurer mon abonnement" inactif={occupe} onPress={retrouver} /> : null}
    </>
  );
}

function Rubrique({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <View style={{ marginTop: 34 }}>
      <Titre taille={28} style={{ letterSpacing: -0.56 }} accessibilityRole="header">
        {titre}
      </Titre>
      {children}
    </View>
  );
}

function Ligne({ titre, valeur, onPress, testID }: { titre: string; valeur: string; onPress: () => void; testID: string }) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={`${titre} : ${valeur}. Modifier`}
      onPress={onPress}
      style={({ pressed }) => ({ minHeight: 60, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 14, borderBottomWidth: 1, borderBottomColor: creme(0.1), opacity: pressed ? 0.6 : 1 })}>
      <View style={{ flex: 1 }}>
        <Texte style={[{ fontSize: 16, lineHeight: 21 }, sans('500')]}>{titre}</Texte>
        <Texte testID={`${testID}-valeur`} style={{ marginTop: 2, fontSize: 14, lineHeight: 19, color: DOUX }}>
          {valeur}
        </Texte>
      </View>
      <Chevron couleur={DOUX} />
    </Pressable>
  );
}

function Bouton({ libelle, onPress, testID, inactif }: { libelle: string; onPress: () => void; testID: string; inactif?: boolean }) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactif }}
      disabled={inactif}
      onPress={onPress}
      style={[VERRE, { marginTop: 14, minHeight: 50, borderRadius: 25, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center', opacity: inactif ? 0.5 : 1 }]}>
      <Texte style={[{ fontSize: 15 }, sans('500')]}>{libelle}</Texte>
    </Pressable>
  );
}
