import { useEffect, useState } from 'react';
import { Animated, Easing, PanResponder, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { cran, touche } from '@/etat/vibrations';
import { CREME, DORE, NUIT, sans } from '@/theme';

import { Chevron, Fleche } from './Icones';
import { animationsReduites, NATIF, useValeur } from './mouvement';
import { Texte } from './Texte';

type Props = {
  libelle: string;
  onPress: () => void;
  /** Vrai : le rond doré se tire vers la droite (un simple appui marche aussi). */
  glisser?: boolean;
  inactif?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

const HAUTEUR = 60;
const ROND = 46;
/** Sur le web : curseur en forme de main, et le texte ne se sélectionne pas pendant le glisser. */
const SUR_LE_WEB = { cursor: 'pointer', userSelect: 'none' } as object;
/** Part du chemin à parcourir pour valider. */
const SEUIL = 0.8;

/** Le bouton principal : pilule crème, flèche dans un rond doré. */
export function BoutonAction(props: Props) {
  return props.glisser ? <AGlisser {...props} /> : <Simple {...props} />;
}

function Simple({ libelle, onPress, inactif, style, testID }: Props) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactif }}
      disabled={inactif}
      onPress={() => {
        touche();
        onPress();
      }}
      style={({ pressed }) => [styles.pilule, inactif && { opacity: 0.45 }, pressed && { opacity: 0.86 }, style]}>
      <View style={styles.rond}>
        <Fleche />
      </View>
      <Texte style={styles.libelle}>{libelle}</Texte>
      <View style={{ width: 34 }} />
    </Pressable>
  );
}

/**
 * Le geste du bouton à glisser : on tire le rond vers la droite, et passé le seuil l'action part.
 * Un simple appui marche aussi. Tout ce qui change pendant le geste vit ici, hors de l'affichage.
 */
function creerGeste(dx: Animated.Value, coup: Animated.Value) {
  const g = { max: 0, bouge: false, passe: false, occupe: false, action: () => {} };
  const revenir = () =>
    Animated.timing(dx, { toValue: 0, duration: 280, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: false }).start();
  const valider = () => {
    if (g.occupe) return;
    g.occupe = true;
    touche();
    g.action();
    setTimeout(() => {
      g.occupe = false;
      revenir();
    }, 1400);
  };
  const borne = (v: number) => Math.max(0, Math.min(g.max, v));
  const reponse = PanResponder.create({
    onStartShouldSetPanResponder: () => !g.occupe,
    onMoveShouldSetPanResponder: (_, e) => !g.occupe && Math.abs(e.dx) > 6 && Math.abs(e.dx) > Math.abs(e.dy),
    onPanResponderTerminationRequest: () => !g.bouge,
    onPanResponderGrant: () => {
      g.bouge = false;
      g.passe = false;
      coup.stopAnimation();
      coup.setValue(0);
    },
    onPanResponderMove: (_, e) => {
      const v = borne(e.dx);
      if (v > 6) g.bouge = true;
      const passe = g.max > 0 && v >= g.max * SEUIL;
      if (passe !== g.passe) {
        g.passe = passe;
        cran();
      }
      dx.setValue(v);
    },
    onPanResponderRelease: (_, e) => {
      if (!g.bouge) {
        if (Math.abs(e.dx) < 8 && Math.abs(e.dy) < 8) valider();
        return;
      }
      if (g.max > 0 && borne(e.dx) >= g.max * SEUIL) {
        Animated.timing(dx, { toValue: g.max, duration: 220, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: false }).start(valider);
      } else {
        revenir();
      }
    },
    onPanResponderTerminate: revenir,
  });
  return {
    panHandlers: reponse.panHandlers,
    regler(max: number, action: () => void) {
      g.max = max;
      g.action = action;
    },
  };
}

function AGlisser({ libelle, onPress, inactif, style, testID }: Props) {
  const dx = useValeur(0);
  const coup = useValeur(0);
  const chevrons = [useValeur(0.22), useValeur(0.22), useValeur(0.22)];
  const [max, setMax] = useState(0);
  const [geste] = useState(() => creerGeste(dx, coup));

  useEffect(() => {
    geste.regler(max, onPress);
  });

  // Le petit à-coup du rond et les chevrons qui s'allument : ils montrent le geste.
  useEffect(() => {
    if (animationsReduites() || inactif) return;
    const aCoup = Animated.loop(
      Animated.sequence([
        Animated.timing(coup, { toValue: 10, duration: 784, easing: Easing.bezier(0.4, 0, 0.2, 1), useNativeDriver: false }),
        Animated.timing(coup, { toValue: 0, duration: 756, easing: Easing.bezier(0.4, 0, 0.2, 1), useNativeDriver: false }),
        Animated.delay(1260),
      ]),
    );
    const depart = setTimeout(() => aCoup.start(), 1600);
    const lueurs = chevrons.map((c, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 180),
          Animated.timing(c, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: NATIF }),
          Animated.timing(c, { toValue: 0.22, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: NATIF }),
          Animated.delay((2 - i) * 180),
        ]),
      ),
    );
    lueurs.forEach((l) => l.start());
    return () => {
      clearTimeout(depart);
      aCoup.stop();
      lueurs.forEach((l) => l.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inactif]);

  const fin = Math.max(max, 1);
  const estompe = dx.interpolate({ inputRange: [0, fin / 1.6], outputRange: [1, 0], extrapolate: 'clamp' });

  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="button"
      accessibilityLabel={libelle}
      accessibilityHint="Glisse vers la droite ou appuie"
      accessibilityActions={[{ name: 'activate' }]}
      onAccessibilityAction={() => {
        touche();
        onPress();
      }}
      onLayout={(e) => setMax(e.nativeEvent.layout.width - HAUTEUR)}
      style={[styles.pilule, SUR_LE_WEB, inactif && { opacity: 0.45 }, style]}
      {...(inactif ? {} : geste.panHandlers)}>
      <Animated.View
        pointerEvents="none"
        style={[styles.trace, { width: dx.interpolate({ inputRange: [0, fin], outputRange: [ROND, ROND + fin] }) }]}
      />
      <Animated.View pointerEvents="none" style={[styles.rond, styles.rondGlisse, { transform: [{ translateX: Animated.add(dx, coup) }] }]}>
        <Fleche />
      </Animated.View>
      {/* Le libellé est centré par sa boîte, qui prend toute la hauteur de la pilule : sur iPhone, un texte
          « flex: 1 » posé dans une boîte sans hauteur s'étire et se retrouve collé en haut. */}
      <Animated.View pointerEvents="none" style={[styles.boiteLibelle, { opacity: estompe }]}>
        <Texte numberOfLines={1} style={styles.libelleGlisse}>
          {libelle}
        </Texte>
      </Animated.View>
      <Animated.View pointerEvents="none" style={[styles.chevrons, { opacity: estompe }]}>
        {chevrons.map((c, i) => (
          <Animated.View key={i} style={{ opacity: c }}>
            <Chevron />
          </Animated.View>
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  pilule: {
    flexDirection: 'row',
    alignItems: 'center',
    height: HAUTEUR,
    borderRadius: HAUTEUR / 2,
    backgroundColor: CREME,
    paddingLeft: 7,
    paddingRight: 18,
    boxShadow: '0 14px 30px rgba(0,0,0,0.28)',
  },
  rond: {
    width: ROND,
    height: ROND,
    borderRadius: ROND / 2,
    backgroundColor: DORE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rondGlisse: { boxShadow: '0 6px 14px rgba(244,162,89,0.5)' },
  trace: {
    position: 'absolute',
    left: 7,
    top: 7,
    height: ROND,
    borderRadius: ROND / 2,
    backgroundColor: 'rgba(244,162,89,0.42)',
  },
  libelle: { flex: 1, textAlign: 'center', color: NUIT, fontSize: 17, lineHeight: 22, letterSpacing: -0.17, ...sans('600') },
  boiteLibelle: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  libelleGlisse: { textAlign: 'center', color: NUIT, fontSize: 17, lineHeight: 22, letterSpacing: -0.17, ...sans('600') },
  chevrons: { width: 34, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 2 },
});
