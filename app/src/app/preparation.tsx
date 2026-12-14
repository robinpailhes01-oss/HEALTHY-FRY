import { router } from 'expo-router';
import { useEffect } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { Apparition } from '@/composants/Apparition';
import { BoutonAction } from '@/composants/BoutonAction';
import { point } from '@/composants/Cadran';
import { Fond } from '@/composants/Fond';
import { Coche } from '@/composants/Icones';
import { animationsReduites, NATIF, useValeur } from '@/composants/mouvement';
import { Page } from '@/composants/Page';
import { Etiquette, Texte, Titre } from '@/composants/Texte';
import { composerSemaine, personnesDe, useEtat } from '@/etat/magasin';
import { reussite } from '@/etat/vibrations';
import { lignesPreparation } from '@/logique/questionnaire';
import { NB_JOURS } from '@/logique/semaine';
import { creme, DORE, sans, SERIF } from '@/theme';

// Les 7 pastilles de l'arc. Elles sont dessinées avec des blocs simples (pas avec un trait SVG) :
// le rendu est le même sur iPhone et sur le web, au point près.
const PART = 180 / NB_JOURS;
const ECART = 8.2;
const RAYON = 128;
const EPAISSEUR = 26;
/** La longueur d'une pastille : la corde de son arc, plus un demi-rond à chaque bout. */
const LONGUEUR = 2 * RAYON * Math.sin((((PART - 2 * ECART) / 2) * Math.PI) / 180) + EPAISSEUR;
const PASTILLES = Array.from({ length: NB_JOURS }, (_, i) => {
  const angle = 180 + PART * (i + 0.5);
  const [x, y] = point(171, 170, RAYON, angle);
  return { left: x - LONGUEUR / 2, top: y - EPAISSEUR / 2, rotate: `${angle + 90}deg` };
});

export default function Preparation() {
  const reponses = useEtat((e) => e.reponses);
  const pour = useEtat(personnesDe);
  const lignes = lignesPreparation(reponses, pour);
  const remplis = useValeur(animationsReduites() ? NB_JOURS : 0);

  // C'est ici que la semaine est composée, à partir des réponses.
  useEffect(() => {
    composerSemaine();
  }, []);

  useEffect(() => {
    const fin = setTimeout(reussite, animationsReduites() ? 0 : 3900);
    if (animationsReduites()) return () => clearTimeout(fin);
    // Un segment toutes les 0,42 s, à partir de 0,5 s.
    const a = Animated.timing(remplis, { toValue: NB_JOURS, duration: NB_JOURS * 420, delay: 500, easing: (x) => x, useNativeDriver: NATIF });
    a.start();
    return () => {
      clearTimeout(fin);
      a.stop();
    };
  }, [remplis]);

  return (
    <Page haut={96} fond={<Fond x={0.5} y={0.3} rx={0.7} ry={0.34} />}>
      <View style={{ width: 342, height: 196, alignSelf: 'center' }} accessible accessibilityLabel={`${NB_JOURS} dîners`}>
        {PASTILLES.map((p, i) => (
          <View key={i} style={[styles.pastille, { left: p.left, top: p.top, transform: [{ rotate: p.rotate }], backgroundColor: creme(0.14) }]}>
            <Animated.View
              style={[
                styles.plein,
                { opacity: remplis.interpolate({ inputRange: [i, i + 0.83], outputRange: [0, 1], extrapolate: 'clamp' }) },
              ]}
            />
          </View>
        ))}
        <View style={{ position: 'absolute', left: 0, right: 0, top: 74, alignItems: 'center' }}>
          <Texte style={{ fontFamily: SERIF, fontSize: 76, lineHeight: 76, letterSpacing: -2.3 }} maxFontSizeMultiplier={1}>
            {NB_JOURS}
          </Texte>
          <Etiquette style={{ letterSpacing: 1.7 }}>dîners</Etiquette>
        </View>
      </View>

      <Apparition style={{ marginTop: 34 }}>
        <Titre taille={39} interligne={1.03} style={{ textAlign: 'center', paddingRight: 0 }} accessibilityRole="header">
          {'Ta semaine\nse prépare.'}
        </Titre>
      </Apparition>

      <View style={{ marginTop: 34, alignSelf: 'center', gap: 16 }}>
        {lignes.map((ligne, i) => (
          <Apparition key={ligne} delai={0.9 + 0.75 * i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: DORE, alignItems: 'center', justifyContent: 'center' }}>
              <Coche />
            </View>
            <Texte style={[{ fontSize: 16 }, sans('500')]}>{ligne}</Texte>
          </Apparition>
        ))}
      </View>

      <Apparition delai={3.9} style={{ marginTop: 'auto' }}>
        <BoutonAction glisser testID="voir-ma-semaine" libelle="Voir ma semaine" onPress={() => router.push('/semaine')} />
      </Apparition>
    </Page>
  );
}

const styles = StyleSheet.create({
  pastille: { position: 'absolute', width: LONGUEUR, height: EPAISSEUR, borderRadius: EPAISSEUR / 2 },
  plein: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderRadius: EPAISSEUR / 2, backgroundColor: DORE },
});
