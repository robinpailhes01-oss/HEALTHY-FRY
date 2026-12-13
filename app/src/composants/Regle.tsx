import { useEffect } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { CREME, creme, DORE } from '@/theme';

import { animationsReduites, useValeur } from './mouvement';

const X0 = 4;
const LONGUEUR = 218;
const Y = 28;

type Props = { etape: number; total: number };

/** La règle graduée du questionnaire : le cadran de l'app, déplié en ligne. Le doré avance d'une question à l'autre. */
export function Regle({ etape, total }: Props) {
  const v = useValeur(animationsReduites() ? etape : etape - 1);

  useEffect(() => {
    if (animationsReduites()) return;
    const a = Animated.timing(v, {
      toValue: etape,
      duration: 900,
      delay: 250,
      easing: Easing.bezier(0.3, 0.7, 0.2, 1),
      useNativeDriver: false,
    });
    a.start();
    return () => a.stop();
  }, [v, etape]);

  let petits = '';
  let grands = '';
  let faits = '';
  for (let i = 0; i <= total * 5; i++) {
    const x = (X0 + (LONGUEUR * i) / (total * 5)).toFixed(1);
    if (i % 5 !== 0) petits += `M${x} 16V21`;
    else if (i <= etape * 5) faits += `M${x} 11V21`;
    else grands += `M${x} 11V21`;
  }
  const largeur = v.interpolate({ inputRange: [0, total], outputRange: [0, LONGUEUR] });

  return (
    <View
      style={{ width: 226, height: 44 }}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Question ${etape} sur ${total}`}>
      <Svg width={226} height={44} viewBox="0 0 226 44" style={{ position: 'absolute' }}>
        <Path d={petits} stroke={CREME} strokeOpacity={0.26} strokeWidth={1.2} strokeLinecap="round" />
        <Path d={grands} stroke={CREME} strokeOpacity={0.6} strokeWidth={1.8} strokeLinecap="round" />
        <Path d={faits} stroke={DORE} strokeWidth={1.8} strokeLinecap="round" />
      </Svg>
      <View style={{ position: 'absolute', left: X0 - 1.5, top: Y - 1.5, width: LONGUEUR + 3, height: 3, borderRadius: 1.5, backgroundColor: creme(0.16) }} />
      <Animated.View
        style={{ position: 'absolute', left: X0 - 1.5, top: Y - 1.5, height: 3, borderRadius: 1.5, backgroundColor: DORE, width: Animated.add(largeur, 3) }}
      />
      <Animated.View
        style={{
          position: 'absolute',
          left: X0 - 10,
          top: Y - 10,
          width: 20,
          height: 20,
          borderRadius: 10,
          backgroundColor: 'rgba(244,162,89,0.24)',
          alignItems: 'center',
          justifyContent: 'center',
          transform: [{ translateX: largeur }],
        }}>
        <View style={{ width: 11, height: 11, borderRadius: 5.5, backgroundColor: DORE }} />
      </Animated.View>
    </View>
  );
}
