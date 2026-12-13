import { useEffect, type ReactNode } from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';

import { animationsReduites, NATIF, useValeur } from './mouvement';

type Genre = 'monte' | 'fondu' | 'assiette' | 'pop';

const REGLAGES: Record<Genre, { duree: number; courbe: (t: number) => number }> = {
  monte: { duree: 700, courbe: Easing.bezier(0.2, 0.8, 0.2, 1) },
  fondu: { duree: 800, courbe: Easing.ease },
  assiette: { duree: 1000, courbe: Easing.bezier(0.2, 0.9, 0.25, 1) },
  pop: { duree: 500, courbe: Easing.bezier(0.2, 1.3, 0.4, 1) },
};

type Props = {
  genre?: Genre;
  /** Attente avant de démarrer, en secondes (les mêmes chiffres que la maquette). */
  delai?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

/** Fait arriver un élément à l'écran : il monte, il apparaît, l'assiette tourne, la pastille saute. */
export function Apparition({ genre = 'monte', delai = 0, style, children }: Props) {
  const v = useValeur(animationsReduites() ? 1 : 0);

  useEffect(() => {
    if (animationsReduites()) return;
    const { duree, courbe } = REGLAGES[genre];
    const a = Animated.timing(v, {
      toValue: 1,
      duration: duree,
      delay: delai * 1000,
      easing: courbe,
      useNativeDriver: NATIF,
    });
    a.start();
    return () => a.stop();
  }, [v, genre, delai]);

  const opacity = v.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' });
  const transform =
    genre === 'monte'
      ? [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }]
      : genre === 'assiette'
        ? [
            { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
            { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['-35deg', '0deg'] }) },
          ]
        : genre === 'pop'
          ? [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }]
          : [];

  return <Animated.View style={[style, { opacity, transform }]}>{children}</Animated.View>;
}
