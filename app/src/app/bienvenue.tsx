import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Affiche } from '@/composants/Affiche';
import { Apparition } from '@/composants/Apparition';
import { BoutonAction } from '@/composants/BoutonAction';
import { Graduations } from '@/composants/Cadran';
import { demanderAccord } from '@/composants/demanderAccord';
import { Fond } from '@/composants/Fond';
import { animationsReduites, NATIF, useValeur } from '@/composants/mouvement';
import { Texte, Titre } from '@/composants/Texte';
import { lireEtat } from '@/etat/magasin';
import { suivre } from '@/etat/mesure';
import { recette, type Recette } from '@/logique/recettes';
import { NB_QUESTIONS } from '@/logique/questionnaire';
import { ecrireDuree, ecrireTemperature } from '@/logique/temps';
import { CREME, creme, DORE, DOUX, sans, SERIF_ITALIQUE } from '@/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// Les trois plats qui se succèdent sur la page d'accueil (ceux de la maquette).
const PLATS = ['pave-de-saumon-au-citron-et-herbes', 'mini-tacos-croustillants', 'crevettes-ail-et-paprika']
  .map((id) => recette(id))
  .filter((r): r is Recette => !!r && !!r.photo);

const R_ARC = 136;
const TOUR = 2 * Math.PI * R_ARC;
/** Chaque plat reste 4 secondes ; la boucle complète en fait 12. */
const PAR_PLAT = 4;

export default function Bienvenue() {
  const t = useValeur(0);
  const balayage = useValeur(0);
  const balance = useValeur(0.5);
  const fixe = animationsReduites();

  useEffect(() => {
    if (fixe) return;
    const cycle = Animated.loop(
      Animated.timing(t, { toValue: PLATS.length * PAR_PLAT, duration: PLATS.length * PAR_PLAT * 1000, easing: Easing.linear, useNativeDriver: NATIF }),
    );
    const arc = Animated.loop(
      Animated.timing(balayage, { toValue: 1, duration: PAR_PLAT * 1000, easing: Easing.bezier(0.4, 0, 0.3, 1), useNativeDriver: false }),
    );
    const roulis = Animated.loop(
      Animated.sequence([
        Animated.timing(balance, { toValue: 1, duration: 3500, easing: Easing.inOut(Easing.ease), useNativeDriver: NATIF }),
        Animated.timing(balance, { toValue: 0, duration: 7000, easing: Easing.inOut(Easing.ease), useNativeDriver: NATIF }),
        Animated.timing(balance, { toValue: 0.5, duration: 3500, easing: Easing.inOut(Easing.ease), useNativeDriver: NATIF }),
      ]),
    );
    cycle.start();
    arc.start();
    roulis.start();
    return () => {
      cycle.stop();
      arc.stop();
      roulis.stop();
    };
  }, [t, balayage, balance, fixe]);

  /** L'opacité du plat n° i au fil de la boucle : il arrive vite, reste, puis laisse la place. */
  const visible = (i: number) => {
    if (fixe) return i === 0 ? 1 : 0;
    const o = i * PAR_PLAT;
    return t.interpolate({ inputRange: [o, o + 0.36, o + 3.6, o + 4.32], outputRange: [0, 1, 1, 0], extrapolate: 'clamp' });
  };

  return (
    <Affiche fond={<Fond x={0.5} y={0.32} rx={0.64} ry={0.36} />}>
      <Apparition genre="fondu" style={{ position: 'absolute', left: 24, top: 52 }}>
        <Texte style={{ fontFamily: SERIF_ITALIQUE, fontSize: 24, letterSpacing: -0.24 }}>Healthy Fry</Texte>
      </Apparition>

      <View style={{ position: 'absolute', left: 33, top: 108, width: 324, height: 324 }}>
        <Apparition genre="fondu" delai={0.15} style={StyleSheet.absoluteFill}>
          <Svg width={324} height={324} viewBox="0 0 324 324">
            <Graduations cx={162} cy={162} de={-90} a={265} n={71} rDedans={151} rDehors={160} rGrand={145} tousLes={6} />
            <Circle cx={162} cy={162} r={R_ARC} stroke={CREME} strokeOpacity={0.16} strokeWidth={3} fill="none" />
            {fixe ? null : (
              <AnimatedCircle
                cx={162}
                cy={162}
                r={R_ARC}
                stroke={DORE}
                strokeWidth={4}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={[TOUR, TOUR]}
                strokeDashoffset={balayage.interpolate({ inputRange: [0, 1], outputRange: [TOUR, 0] })}
                transform="rotate(-90 162 162)"
              />
            )}
          </Svg>
        </Apparition>

        <Apparition genre="assiette" delai={0.45} style={{ position: 'absolute', left: 42, top: 42, width: 240, height: 240 }}>
          <Animated.View
            style={{
              width: 240,
              height: 240,
              borderRadius: 120,
              boxShadow: '0 30px 44px rgba(0,0,0,0.5)',
              transform: [{ rotate: balance.interpolate({ inputRange: [0, 1], outputRange: ['-5deg', '5deg'] }) }],
            }}>
            {PLATS.map((p, i) => (
              <Animated.View key={p.id} style={[StyleSheet.absoluteFill, { opacity: visible(i) }]}>
                <Image source={p.photo} style={{ width: 240, height: 240, borderRadius: 120 }} contentFit="cover" />
              </Animated.View>
            ))}
          </Animated.View>
        </Apparition>

        <Apparition genre="fondu" delai={1.25} style={StyleSheet.absoluteFill}>
          <Svg width={324} height={324} viewBox="0 0 324 324">
            <Path d="M78 30V112" stroke={CREME} strokeOpacity={0.75} strokeWidth={1} />
            <Circle cx={78} cy={114} r={4} fill={CREME} />
            <Path d="M258 104V186" stroke={CREME} strokeOpacity={0.75} strokeWidth={1} />
            <Circle cx={258} cy={188} r={4} fill={CREME} />
          </Svg>
        </Apparition>
        <Apparition genre="pop" delai={1.2} style={[styles.pastille, { left: 42, top: -2, width: 72 }]}>
          {PLATS.map((p, i) => (
            <Animated.View key={p.id} style={[styles.dansPastille, { opacity: visible(i) }]}>
              <Texte style={styles.textePastille}>{p.temperature !== null ? ecrireTemperature(p.temperature) : ''}</Texte>
            </Animated.View>
          ))}
        </Apparition>
        <Apparition genre="pop" delai={1.38} style={[styles.pastille, { left: 208, top: 72, width: 100 }]}>
          {PLATS.map((p, i) => (
            <Animated.View key={p.id} style={[styles.dansPastille, { opacity: visible(i) }]}>
              <Texte style={styles.textePastille}>{p.duree ? ecrireDuree(p.duree) : ''}</Texte>
            </Animated.View>
          ))}
        </Apparition>
      </View>

      <Apparition genre="fondu" delai={1.2} style={{ position: 'absolute', left: 24, right: 24, top: 446, height: 24 }}>
        {PLATS.map((p, i) => (
          <Animated.View key={p.id} style={[StyleSheet.absoluteFill, { opacity: visible(i) }]}>
            <Texte style={{ textAlign: 'center', fontFamily: SERIF_ITALIQUE, fontSize: 17, color: DOUX }}>{p.titre}</Texte>
          </Animated.View>
        ))}
      </Apparition>

      <View style={{ position: 'absolute', left: 24, right: 24, top: 484 }} accessibilityRole="header">
        {['Ta semaine airfryer,', 'décidée en', 'deux minutes.'].map((ligne, i) => (
          <Apparition key={ligne} delai={1.45 + 0.13 * i}>
            <Titre taille={37} interligne={1.03} maxFontSizeMultiplier={1}>
              {ligne}
            </Titre>
          </Apparition>
        ))}
      </View>
      <Apparition delai={1.95} style={{ position: 'absolute', left: 24, right: 60, top: 608 }}>
        <Texte style={{ fontSize: 15, lineHeight: 21, color: DOUX }} maxFontSizeMultiplier={1}>
          Le menu, la liste de courses, la cuisson sans se rater.
        </Texte>
      </Apparition>

      <Apparition delai={2.2} style={{ position: 'absolute', left: 24, top: 672, width: 342 }}>
        <BoutonAction
          glisser
          testID="preparer-ma-semaine"
          libelle="Préparer ma semaine"
          onPress={() => {
            const commencer = () => {
              suivre({ nom: 'tunnel_commence' });
              router.push({ pathname: '/questions/[etape]', params: { etape: '1' } });
            };
            // On demande l'accord une seule fois, avant de compter quoi que ce soit.
            if (lireEtat().mesure === null) demanderAccord(commencer);
            else commencer();
          }}
        />
      </Apparition>
      <Apparition genre="fondu" delai={2.5} style={{ position: 'absolute', left: 0, right: 0, top: 742 }}>
        <Texte style={{ textAlign: 'center', fontSize: 13, color: DOUX }} maxFontSizeMultiplier={1}>
          {NB_QUESTIONS} questions · sans créer de compte
        </Texte>
      </Apparition>
    </Affiche>
  );
}

const styles = StyleSheet.create({
  pastille: {
    position: 'absolute',
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(20,40,27,0.72)',
    borderWidth: 1,
    borderColor: creme(0.3),
  },
  dansPastille: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  textePastille: { fontSize: 13, ...sans('600') },
});
