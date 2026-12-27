import { Pressable, Share, View } from 'react-native';

import { PERSONNES_MAX, PERSONNES_MIN } from '@/donnees/reglages';
import { basculerCoche, personnesDe, reglerPersonnes, toutDecocher, useEtat } from '@/etat/magasin';
import { suivre } from '@/etat/mesure';
import { cran, touche } from '@/etat/vibrations';
import { nombreArticles, texteDePartage, type Article, type Rayon } from '@/logique/courses';
import { CREME, creme, DORE, DOUX, sans, VERRE } from '@/theme';

import { Compteur } from './Compteur';
import { Coche, Partage } from './Icones';
import { Texte } from './Texte';

const personnes = (n: number) => `${n} ${n > 1 ? 'personnes' : 'personne'}`;

type Props = { rayons: Rayon[]; diners: number };

/** La liste de courses de la semaine : à cocher (c'est gardé sur le téléphone) et à partager. */
export function ListeCourses({ rayons, diners }: Props) {
  const coches = useEtat((e) => e.coches);
  const pour = useEtat(personnesDe);
  const total = nombreArticles(rayons);
  const faits = rayons.reduce((n, r) => n + r.articles.filter((a) => coches.includes(a.cle)).length, 0);

  const partager = () => {
    touche();
    suivre({ nom: 'liste_partagee' });
    // Ouvre la feuille de partage de l'iPhone avec la liste en texte.
    Share.share({ message: texteDePartage(rayons, coches, pour, diners) }).catch(() => {});
  };

  return (
    <View>
      <Texte testID="resume-courses" style={{ marginTop: 10, fontSize: 15, lineHeight: 21, color: DOUX }}>
        {faits ? `${faits} sur ${total} dans le panier.` : `${total} articles pour tes ${diners} dîners, rangés par rayon.`}
      </Texte>

      <View style={[VERRE, { marginTop: 18, borderRadius: 24, paddingVertical: 10, paddingLeft: 18, paddingRight: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
        <Texte style={[{ fontSize: 15 }, sans('500')]}>Pour</Texte>
        <Compteur testID="foyer" titre="Nombre de personnes" valeur={pour} min={PERSONNES_MIN} max={PERSONNES_MAX} onChange={reglerPersonnes} libelle={personnes} />
      </View>

      <Pressable
        testID="partager"
        accessibilityRole="button"
        accessibilityLabel="Partager la liste de courses"
        onPress={partager}
        style={({ pressed }) => ({
          marginTop: 10,
          height: 52,
          borderRadius: 26,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          backgroundColor: creme(0.1),
          borderWidth: 1,
          borderColor: creme(0.22),
          opacity: pressed ? 0.6 : 1,
        })}>
        <Partage />
        <Texte style={[{ fontSize: 16 }, sans('600')]}>Partager la liste</Texte>
      </Pressable>

      {rayons.map((r) => (
        <View key={r.nom} style={{ marginTop: 26 }}>
          <Texte accessibilityRole="header" style={[{ fontSize: 12, letterSpacing: 1.2, textTransform: 'uppercase', color: DORE }, sans('700')]}>
            {r.nom}
          </Texte>
          <View style={{ marginTop: 4 }}>
            {r.articles.map((a) => (
              <Ligne key={a.cle} article={a} coche={coches.includes(a.cle)} />
            ))}
          </View>
        </View>
      ))}

      {faits ? (
        <Pressable testID="tout-decocher" accessibilityRole="button" onPress={toutDecocher} hitSlop={8} style={{ marginTop: 22, alignSelf: 'center', height: 44, justifyContent: 'center' }}>
          <Texte style={[{ fontSize: 14, color: DOUX, textDecorationLine: 'underline' }, sans('500')]}>Tout décocher</Texte>
        </Pressable>
      ) : null}

      <Texte style={{ marginTop: faits ? 6 : 22, fontSize: 13, lineHeight: 18, color: DOUX }}>
        Sel, poivre et huile d’olive ne sont pas dans la liste : on suppose que tu en as. Les quantités sont arrondies pour {personnes(pour)}.
      </Texte>
    </View>
  );
}

function Ligne({ article, coche }: { article: Article; coche: boolean }) {
  return (
    <Pressable
      testID={`article-${article.cle.replace(/ /g, '-')}`}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: coche }}
      aria-checked={coche}
      accessibilityLabel={article.quantite ? `${article.nom}, ${article.quantite}` : article.nom}
      onPress={() => {
        cran();
        basculerCoche(article.cle);
      }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 50, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: creme(0.1) }}>
      <View
        style={{
          width: 26,
          height: 26,
          borderRadius: 8,
          borderWidth: 1.5,
          alignItems: 'center',
          justifyContent: 'center',
          borderColor: coche ? DORE : creme(0.4),
          backgroundColor: coche ? DORE : 'transparent',
        }}>
        {coche ? <Coche /> : null}
      </View>
      <Texte style={{ flex: 1, fontSize: 16, lineHeight: 21, color: coche ? DOUX : CREME, textDecorationLine: coche ? 'line-through' : 'none' }}>
        {article.nom}
      </Texte>
      <Texte style={{ fontSize: 15, color: DOUX, opacity: coche ? 0.6 : 1 }}>{article.quantite}</Texte>
    </Pressable>
  );
}
