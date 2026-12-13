import { router } from 'expo-router';
import { useEffect } from 'react';
import { Animated, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Apparition } from '@/composants/Apparition';
import { BoutonAction } from '@/composants/BoutonAction';
import { arc } from '@/composants/Cadran';
import { Fond } from '@/composants/Fond';
import { Coche } from '@/composants/Icones';
import { animationsReduites, useValeur } from '@/composants/mouvement';
import { Page } from '@/composants/Page';
import { Etiquette, Texte, Titre } from '@/composants/Texte';
import { composerSemaine, useEtat } from '@/etat/magasin';
import { reussite } from '@/etat/vibrations';
import { lignesPreparation } from '@/logique/questionnaire';
import { NB_JOURS } from '@/logique/semaine';
import { CREME, DORE, sans, SERIF } from '@/theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const PART = 180 / NB_JOURS;
const SEGMENTS = Array.from({ length: NB_JOURS }, (_, i) => arc(171, 170, 128, 180 + PART * i + 8.2, 180 + PART * (i + 1) - 8.2));

export default function Preparation() {
  const reponses = useEtat((e) => e.reponses);
  const lignes = lignesPreparation(reponses);
  const remplis = useValeur(animationsReduites() ? NB_JOURS : 0);

  // C'est ici que la semaine est composée, à partir des réponses.
  useEffect(() => {
    composerSemaine();
  }, []);

  useEffect(() => {
    const fin = setTimeout(reussite, animationsReduites() ? 0 : 3900);
    if (animationsReduites()) return () => clearTimeout(fin);
    // Un segment toutes les 0,42 s, à partir de 0,5 s.
    const a = Animated.timing(remplis, { toValue: NB_JOURS, duration: NB_JOURS * 420, delay: 500, easing: (x) => x, useNativeDriver: false });
    a.start();
    return () => {
      clearTimeout(fin);
      a.stop();
    };
  }, [remplis]);

  return (
    <Page haut={96} fond={<Fond x={0.5} y={0.3} rx={0.7} ry={0.34} />}>
      <View style={{ width: 342, height: 196, alignSelf: 'center' }} accessible accessibilityLabel={`${NB_JOURS} dîners`}>
        <Svg width={342} height={196} viewBox="0 0 342 196" style={{ position: 'absolute' }}>
          {SEGMENTS.map((d, i) => (
            <Path key={`fond${i}`} d={d} stroke={CREME} strokeOpacity={0.14} strokeWidth={26} fill="none" strokeLinecap="round" />
          ))}
          {SEGMENTS.map((d, i) => (
            <AnimatedPath
              key={`or${i}`}
              d={d}
              stroke={DORE}
              strokeWidth={26}
              fill="none"
              strokeLinecap="round"
              strokeOpacity={remplis.interpolate({ inputRange: [i, i + 0.83], outputRange: [0, 1], extrapolate: 'clamp' })}
            />
          ))}
        </Svg>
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
