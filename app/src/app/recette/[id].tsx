import { router, useLocalSearchParams } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Apparition } from '@/composants/Apparition';
import { Assiette } from '@/composants/Assiette';
import { BoutonAction } from '@/composants/BoutonAction';
import { Fond } from '@/composants/Fond';
import { Chrono, Flamme, Personne, Retour } from '@/composants/Icones';
import { retour } from '@/composants/navigation';
import { Page } from '@/composants/Page';
import { Segments } from '@/composants/Segments';
import { Texte, Titre } from '@/composants/Texte';
import { useEtat } from '@/etat/magasin';
import { phraseMode } from '@/logique/modes';
import { recette, titreSurDeuxLignes } from '@/logique/recettes';
import { ecrireTemperature, libelleDuree, type Etat } from '@/logique/temps';
import { CREME, creme, DORE, DOUX, sans, SERIF, SERIF_ITALIQUE, VERRE } from '@/theme';

/** « 2 personnes » → 2 · personnes ; rien dans la fiche → un tiret, jamais un chiffre deviné. */
function lirePortions(p: string | null): { valeur: string; unite: string } {
  const m = p?.match(/^(\d+)\s+(.+)$/);
  if (!m) return { valeur: p ?? '—', unite: 'portions' };
  return { valeur: m[1], unite: /^personnes?$/i.test(m[2]) ? 'portions' : m[2] };
}

export default function EcranRecette() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const r = recette(id);
  const [etat, setEtat] = useState<Etat>('frais');
  const marque = useEtat((e) => e.reponses.marque);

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
  const portions = lirePortions(r.portions);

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

      <View style={{ marginTop: 22, flexDirection: 'row', gap: 10 }}>
        <Tuile icone={<Personne />} valeur={portions.valeur} unite={portions.unite} />
        <Tuile icone={<Flamme />} valeur={temperature} unite="chaleur" />
        <Tuile icone={<Chrono />} valeur={duree} unite="cuisson" testID="tuile-temps" />
      </View>

      <Texte testID="mode" style={{ marginTop: 14, textAlign: 'center', fontSize: 15, lineHeight: 20, color: DOUX }}>
        {phraseMode(marque)}
      </Texte>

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

      <Titre taille={28} style={styles.rubrique} accessibilityRole="header">
        Ingrédients
      </Titre>
      <View style={{ marginTop: 6 }}>
        {r.ingredients.map((ing, i) => (
          <View key={i} style={styles.ingredient}>
            <Texte style={{ flex: 1, fontSize: 16, lineHeight: 21 }}>{ing.nom}</Texte>
            <Texte style={{ fontSize: 16, color: DOUX }}>{ing.quantite}</Texte>
          </View>
        ))}
      </View>

      <Titre taille={28} style={styles.rubrique} accessibilityRole="header">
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
            {note.charAt(0).toUpperCase() + note.slice(1)}.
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
  rubrique: { marginTop: 36, letterSpacing: -0.56 },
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
