import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Allergenes } from '@/composants/Allergenes';
import { Apparition } from '@/composants/Apparition';
import { Assiette } from '@/composants/Assiette';
import { BadgeNote } from '@/composants/BadgeNote';
import { BoutonAction } from '@/composants/BoutonAction';
import { Compteur } from '@/composants/Compteur';
import { Fond } from '@/composants/Fond';
import { Chrono, Flamme, Personne, Retour } from '@/composants/Icones';
import { retour } from '@/composants/navigation';
import { Page } from '@/composants/Page';
import { PastilleMode } from '@/composants/PastilleMode';
import { Segments } from '@/composants/Segments';
import { Texte, Titre } from '@/composants/Texte';
import { PERSONNES_MAX, PERSONNES_MIN } from '@/donnees/reglages';
import { personnesDe, useEtat } from '@/etat/magasin';
import { suivre } from '@/etat/mesure';
import { ecrireQuantite, notePortions, pourPersonnes, precisionPour } from '@/logique/portions';
import { badgeDe } from '@/logique/preuve';
import { majuscule, recette, titreSurDeuxLignes } from '@/logique/recettes';
import { ecrirePhases, ecrireTemperature, libelleDuree, type Etat } from '@/logique/temps';
import { CREME, creme, DORE, DOUX, sans, SERIF, SERIF_ITALIQUE, VERRE } from '@/theme';

/** « 6 cookies » → 6 · cookies. Rien dans la fiche → pas de tuile : jamais un chiffre deviné. */
function lirePortions(p: string | null): { valeur: string; unite: string } | null {
  const m = p?.match(/^(\d+)\s+(.+)$/);
  if (m) return { valeur: m[1], unite: /^personnes?$/i.test(m[2]) ? 'portions' : m[2] };
  return p ? { valeur: p, unite: 'portions' } : null;
}

const personnes = (n: number) => `${n} ${n > 1 ? 'personnes' : 'personne'}`;

export default function EcranRecette() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const r = recette(id);
  useEffect(() => {
    if (id) suivre({ nom: 'recette_ouverte', recette: id });
  }, [id]);
  const [etat, setEtat] = useState<Etat>('frais');
  const marque = useEtat((e) => e.reponses.marque);
  // Le nombre de personnes part du foyer ; le changer ici ne touche qu'à cette fiche.
  const duFoyer = useEtat(personnesDe);
  const [pour, setPour] = useState(duFoyer);

  if (!r) {
    return (
      <Page>
        <BoutonRetour />
        <Titre taille={38} style={{ marginTop: 24 }}>
          Recette introuvable.
        </Titre>
      </Page>
    );
  }

  const temperature = r.temperature !== null ? ecrireTemperature(r.temperature) : '—';
  const duree = r.duree ? libelleDuree(r.duree, etat) : '—';
  // Seules les fiches qui disent pour combien de personnes elles sont écrites peuvent changer de quantités.
  const base = r.detail && r.personnes ? r.personnes : null;
  const portions = base ? { valeur: String(pour), unite: pour > 1 ? 'portions' : 'portion' } : lirePortions(r.portions);
  const autresTemperatures = r.temperatures.slice(1).map(ecrireTemperature);
  const badge = badgeDe(r);

  return (
    <Page defile bas={30} fond={<Fond x={0.5} y={0.275} rx={0.8} ry={0.356} />}>
      <BoutonRetour />

      <View style={{ marginTop: 6, width: 342, height: 300, alignSelf: 'center' }}>
        <Apparition genre="assiette" style={{ position: 'absolute', left: 31, top: 10 }}>
          <Assiette recette={r} taille={280} ombre="0 30px 44px rgba(0,0,0,0.5)" />
        </Apparition>
        <Apparition genre="fondu" delai={0.9} style={StyleSheet.absoluteFill}>
          <Svg width={342} height={300} viewBox="0 0 342 300">
            <Path d="M70 44V118" stroke={CREME} strokeOpacity={0.75} strokeWidth={1} />
            <Circle cx={70} cy={120} r={4} fill={CREME} />
            <Path d="M278 100V176" stroke={CREME} strokeOpacity={0.75} strokeWidth={1} />
            <Circle cx={278} cy={178} r={4} fill={CREME} />
          </Svg>
        </Apparition>
        <Apparition genre="fondu" delai={0.9} style={[styles.pastille, { left: 34, top: 10 }]}>
          <Texte style={styles.textePastille}>{temperature}</Texte>
        </Apparition>
        <Apparition genre="fondu" delai={1.05} style={[styles.pastille, { right: 32, top: 66 }]}>
          <Texte style={styles.textePastille} testID="pastille-temps">
            {duree}
          </Texte>
        </Apparition>
      </View>

      <Apparition delai={0.2} style={{ marginTop: 14 }}>
        <Titre taille={38} interligne={1.03} accessibilityRole="header">
          {titreSurDeuxLignes(r.titre)}
        </Titre>
      </Apparition>
      {badge ? (
        <Apparition delai={0.3} style={{ marginTop: 12, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 10, rowGap: 6 }}>
          <BadgeNote recette={r} forme="pastille" />
          {badge.origine ? (
            <Texte testID="origine-note" style={{ fontSize: 13, lineHeight: 18, color: DOUX }}>
              {badge.origine}
            </Texte>
          ) : null}
        </Apparition>
      ) : null}

      <View style={{ marginTop: 22, flexDirection: 'row', gap: 10 }}>
        {portions ? <Tuile icone={<Personne />} valeur={portions.valeur} unite={portions.unite} testID="tuile-portions" /> : null}
        <Tuile icone={<Flamme />} valeur={temperature} unite={autresTemperatures.length ? `puis ${autresTemperatures.join(' puis ')}` : 'chaleur'} />
        <Tuile icone={<Chrono />} valeur={duree} unite={r.phases.length > 1 ? `en ${r.phases.length} temps` : 'cuisson'} testID="tuile-temps" />
      </View>
      {r.phases.length > 1 ? (
        <Texte testID="temps-detail" style={{ marginTop: 14, textAlign: 'center', fontSize: 15, lineHeight: 20, color: DOUX }}>
          Cuisson en {r.phases.length} temps : {ecrirePhases(r.phases)}
        </Texte>
      ) : null}

      <PastilleMode marque={marque} style={{ marginTop: 14, alignSelf: 'center' }} />

      <View style={{ marginTop: 14 }}>
        <Segments
          titre="État du produit"
          valeur={etat}
          onChange={setEtat}
          choix={[
            { cle: 'frais', libelle: 'Frais' },
            { cle: 'surgele', libelle: 'Surgelé' },
          ]}
        />
      </View>

      <View style={[styles.rubrique, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }]}>
        <Titre taille={28} style={{ letterSpacing: -0.56 }} accessibilityRole="header">
          Ingrédients
        </Titre>
        {base ? (
          <Compteur testID="portions" titre="Nombre de personnes" valeur={pour} min={PERSONNES_MIN} max={PERSONNES_MAX} onChange={setPour} libelle={personnes} />
        ) : null}
      </View>
      {base && pour !== base ? (
        <Texte testID="note-portions" style={{ marginTop: 10, fontSize: 13, lineHeight: 18, color: DOUX }}>
          {notePortions(pour, base)}
        </Texte>
      ) : null}
      <View style={{ marginTop: 6 }}>
        {base && r.detail
          ? r.detail.map((d, i) => {
              const precision = precisionPour(d, pour, base);
              return (
                <View key={i} style={styles.ingredient} testID="ingredient">
                  <View style={{ flex: 1 }}>
                    <Texte style={{ fontSize: 16, lineHeight: 21 }}>{majuscule(d.nom)}</Texte>
                    {precision ? <Texte style={{ marginTop: 1, fontSize: 13, lineHeight: 17, color: DOUX }}>{majuscule(precision)}</Texte> : null}
                  </View>
                  <Texte style={{ fontSize: 16, color: DOUX }}>{ecrireQuantite(pourPersonnes(d, pour, base))}</Texte>
                </View>
              );
            })
          : r.ingredients.map((ing, i) => (
              <View key={i} style={styles.ingredient} testID="ingredient">
                <Texte style={{ flex: 1, fontSize: 16, lineHeight: 21 }}>{ing.nom}</Texte>
                <Texte style={{ fontSize: 16, color: DOUX }}>{ing.quantite}</Texte>
              </View>
            ))}
      </View>

      <Allergenes liste={r.allergenes} />

      <Titre taille={28} style={[styles.rubrique, { letterSpacing: -0.56 }]} accessibilityRole="header">
        Préparation
      </Titre>
      <View style={{ marginTop: 14, gap: 16 }}>
        {r.etapes.map((etape, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 16 }}>
            <Texte style={{ width: 22, fontFamily: SERIF_ITALIQUE, fontSize: 26, lineHeight: 28, color: DORE }}>{i + 1}</Texte>
            <Texte style={{ flex: 1, fontSize: 17, lineHeight: 23.8, paddingTop: 2 }}>{etape}</Texte>
          </View>
        ))}
        {r.notes.map((note) => (
          <Texte key={note} style={{ fontFamily: SERIF_ITALIQUE, fontSize: 18, lineHeight: 24, color: DOUX, paddingLeft: 38 }}>
            {majuscule(note)}
            {/[.!?…]$/.test(note) ? '' : '.'}
          </Texte>
        ))}
      </View>

      {r.cuisinable ? (
        <View style={{ marginTop: 36 }}>
          <BoutonAction
            glisser
            testID="lancer-la-cuisson"
            libelle="Lancer la cuisson"
            onPress={() => router.push({ pathname: '/cuisson/[id]', params: { id: r.id, etat } })}
          />
          {etat === 'surgele' ? (
            <Texte style={{ marginTop: 12, textAlign: 'center', fontSize: 13, lineHeight: 18, color: DOUX }}>
              Le temps du surgelé n’est pas encore testé. Le minuteur partira du temps du frais : surveille et ajuste.
            </Texte>
          ) : null}
        </View>
      ) : null}
    </Page>
  );
}

function BoutonRetour() {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Retour"
      testID="retour"
      onPress={retour}
      style={[VERRE, { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }]}>
      <Retour />
    </Pressable>
  );
}

function Tuile({ icone, valeur, unite, testID }: { icone: ReactNode; valeur: string; unite: string; testID?: string }) {
  return (
    <View accessible style={[VERRE, { flex: 1, borderRadius: 22, paddingTop: 14, paddingBottom: 12, paddingHorizontal: 8, alignItems: 'center' }]}>
      {icone}
      <Texte testID={testID} numberOfLines={1} adjustsFontSizeToFit style={{ marginTop: 8, fontFamily: SERIF, fontSize: 24, lineHeight: 26, letterSpacing: -0.48 }}>
        {valeur}
      </Texte>
      <Texte numberOfLines={1} style={{ marginTop: 2, fontSize: 12, color: DOUX }}>
        {unite}
      </Texte>
    </View>
  );
}

const styles = StyleSheet.create({
  pastille: {
    position: 'absolute',
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 17,
    backgroundColor: 'rgba(20,40,27,0.72)',
    borderWidth: 1,
    borderColor: creme(0.3),
    justifyContent: 'center',
  },
  textePastille: { fontSize: 13, ...sans('600') },
  rubrique: { marginTop: 36 },
  ingredient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    minHeight: 46,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: creme(0.1),
  },
});
