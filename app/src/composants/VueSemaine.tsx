import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { personnesDe, useEtat } from '@/etat/magasin';
import { touche } from '@/etat/vibrations';
import { listeDeCourses, nombreArticles, phraseRayon } from '@/logique/courses';
import { phraseSemaine } from '@/logique/questionnaire';
import { recette, resume, type Recette } from '@/logique/recettes';
import { NB_JOURS, nomDuJour, numeroDuJour } from '@/logique/semaine';
import { creme, DORE, DOUX, sans, SERIF, VERRE } from '@/theme';

import { Apparition } from './Apparition';
import { Assiette } from './Assiette';
import { BadgeNote } from './BadgeNote';
import { Echange } from './Icones';
import { ListeCourses } from './ListeCourses';
import { Etiquette, Texte, Titre } from './Texte';

const ouvrir = (r: Recette) => router.push({ pathname: '/recette/[id]', params: { id: r.id } });
const changer = (jour: number) => {
  touche();
  router.push({ pathname: '/changer', params: { jour: String(jour) } });
};

type Props = {
  /**
   * « apercu » : avant l'offre, les rayons en une phrase chacun (comme la maquette).
   * « complete » : dans l'onglet Courses, la vraie liste, à cocher et à partager.
   */
  liste: 'apercu' | 'complete';
};

/** La semaine : la carte du soir, les six autres jours, puis la liste de courses par rayon. */
export function VueSemaine({ liste }: Props) {
  const semaine = useEtat((e) => e.semaine);
  const reponses = useEtat((e) => e.reponses);
  const pour = useEtat(personnesDe);

  const plats = (semaine?.plats ?? []).map((id) => recette(id));
  if (!semaine || plats.length < NB_JOURS || plats.some((p) => !p)) {
    return (
      <View>
        <Etiquette>Ta semaine</Etiquette>
        <Titre taille={42} interligne={1.02} style={{ marginTop: 8 }} accessibilityRole="header">
          {'Pas encore\nde semaine.'}
        </Titre>
        <Texte style={{ marginTop: 12, fontSize: 15, lineHeight: 21, color: DOUX }}>
          Aucun de nos dîners ne correspond à tes choix pour l’instant. De nouvelles recettes arrivent.
        </Texte>
      </View>
    );
  }

  const jours = plats as Recette[];
  const aujourdhui = Math.min(NB_JOURS - 1, Math.max(0, numeroDuJour(semaine, new Date())));
  const soir = jours[aujourdhui];
  const autres = jours.map((plat, i) => ({ plat, i })).filter((x) => x.i !== aujourdhui);
  const rayons = listeDeCourses(jours, pour);

  return (
    <View>
      <Etiquette>Ta semaine</Etiquette>
      <Apparition style={{ marginTop: 8 }}>
        <Titre taille={42} interligne={1.02} style={{ letterSpacing: -1.26 }} accessibilityRole="header">
          {'Sept dîners,\ntout est réglé.'}
        </Titre>
      </Apparition>
      <Apparition delai={0.1} style={{ marginTop: 12 }}>
        <Texte style={{ fontSize: 15, lineHeight: 21, color: DOUX }}>{phraseSemaine(reponses, pour)}</Texte>
      </Apparition>

      {/* La carte grandit avec son texte : un titre sur trois lignes ne monte jamais sur le jour. */}
      <View style={[VERRE, { marginTop: 26, minHeight: 224, paddingVertical: 18, paddingHorizontal: 20, justifyContent: 'space-between', gap: 10, borderRadius: 34, overflow: 'hidden' }]}>
        <View pointerEvents="none" style={{ position: 'absolute', right: -88, top: 0, bottom: 0, justifyContent: 'center' }}>
          <Apparition genre="assiette" delai={0.2}>
            <Assiette recette={soir} taille={210} ombre="0 24px 34px rgba(0,0,0,0.45)" />
          </Apparition>
        </View>
        <Texte testID="jour-du-soir" style={[{ fontSize: 12, letterSpacing: 1.2, textTransform: 'uppercase', color: DORE }, sans('700')]}>
          {nomDuJour(semaine, aujourdhui)} · ce soir
        </Texte>
        <View style={{ width: 178 }}>
          <Pressable accessibilityRole="link" onPress={() => ouvrir(soir)} testID="plat-du-soir">
            <Texte testID={`titre-plat-${aujourdhui}`} numberOfLines={3} style={{ fontFamily: SERIF, fontSize: soir.titre.length > 40 ? 21 : 25, lineHeight: soir.titre.length > 40 ? 23 : 27, letterSpacing: -0.375 }}>
              {soir.titre}
            </Texte>
          </Pressable>
          <Texte style={{ marginTop: 6, fontSize: 14, color: DOUX }}>{resume(soir)}</Texte>
          <BadgeNote recette={soir} court style={{ marginTop: 4 }} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Changer le plat de ${nomDuJour(semaine, aujourdhui).toLowerCase()}`}
            testID={`changer-${aujourdhui}`}
            onPress={() => changer(aujourdhui)}
            style={{
              marginTop: 12,
              alignSelf: 'flex-start',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              height: 44,
              paddingLeft: 12,
              paddingRight: 16,
              borderRadius: 22,
              backgroundColor: creme(0.1),
              borderWidth: 1,
              borderColor: creme(0.22),
            }}>
            <Echange />
            <Texte style={[{ fontSize: 14 }, sans('500')]}>Changer</Texte>
          </Pressable>
        </View>
      </View>

      <View style={{ marginTop: 8 }}>
        {autres.map(({ plat, i }) => (
          <View
            key={i}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: creme(0.1), opacity: i < aujourdhui ? 0.55 : 1 }}>
            <Assiette recette={plat} taille={66} ombre="0 8px 14px rgba(0,0,0,0.35)" />
            <Pressable accessibilityRole="link" onPress={() => ouvrir(plat)} style={{ flex: 1 }}>
              <Etiquette style={{ fontSize: 11, letterSpacing: 1.1 }}>{nomDuJour(semaine, i)}</Etiquette>
              <Texte testID={`titre-plat-${i}`} numberOfLines={2} style={{ marginTop: 2, fontFamily: SERIF, fontSize: 19, lineHeight: 21.5 }}>
                {plat.titre}
              </Texte>
              <Texte style={{ marginTop: 3, fontSize: 13, color: DOUX }}>{resume(plat)}</Texte>
              <BadgeNote recette={plat} court style={{ marginTop: 3 }} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Changer le plat de ${nomDuJour(semaine, i).toLowerCase()}`}
              testID={`changer-${i}`}
              onPress={() => changer(i)}
              style={[VERRE, { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }]}>
              <Echange />
            </Pressable>
          </View>
        ))}
      </View>

      <Etiquette style={{ marginTop: 40 }}>Courses</Etiquette>
      <Titre taille={34} interligne={1.04} style={{ marginTop: 8 }} accessibilityRole="header">
        Une seule liste.
      </Titre>
      {liste === 'complete' ? (
        <ListeCourses rayons={rayons} diners={jours.length} />
      ) : (
        <>
          <Texte testID="resume-courses" style={{ marginTop: 10, fontSize: 15, lineHeight: 21, color: DOUX }}>
            Les sept dîners regroupés : {nombreArticles(rayons)} articles, rangés par rayon.
          </Texte>
          <View style={{ marginTop: 18, gap: 10 }}>
            {rayons.map((r) => (
              <View key={r.nom} style={[VERRE, { borderRadius: 24, paddingVertical: 16, paddingHorizontal: 18 }]}>
                <Texte style={[{ fontSize: 16 }, sans('600')]}>{r.nom}</Texte>
                <Texte numberOfLines={2} style={{ marginTop: 5, fontSize: 14, lineHeight: 19.6, color: DOUX }}>
                  {phraseRayon(r)}
                </Texte>
              </View>
            ))}
          </View>
          <Texte style={{ marginTop: 12, fontSize: 13, lineHeight: 18, color: DOUX }}>
            Sel, poivre et huile d’olive ne sont pas dans la liste : on suppose que tu en as.
          </Texte>
        </>
      )}
    </View>
  );
}
