import { router } from 'expo-router';
import { useEffect } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Affiche } from '@/composants/Affiche';
import { Apparition } from '@/composants/Apparition';
import { Assiette } from '@/composants/Assiette';
import { BadgeNote } from '@/composants/BadgeNote';
import { PastilleMode } from '@/composants/PastilleMode';
import { BoutonReglages } from '@/composants/BoutonReglages';
import { BoutonAction } from '@/composants/BoutonAction';
import { arc, Graduations, point } from '@/composants/Cadran';
import { Fond } from '@/composants/Fond';
import { animationsReduites, useValeur } from '@/composants/mouvement';
import { SemaineFermee } from '@/composants/SemaineFermee';
import { Etiquette, Texte, Titre } from '@/composants/Texte';
import { useSemaineFermee } from '@/etat/acces';
import { useEtat } from '@/etat/magasin';
import { recette, resume, titreSurDeuxLignes } from '@/logique/recettes';
import { NB_JOURS, nomDuJour, numeroDuJour } from '@/logique/semaine';
import { CREME, creme, DORE, DOUX, NUIT, SERIF } from '@/theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);

// Le cadran autour de l'assiette : de 100 °C (en bas) à 220 °C (en haut).
const CX = 292;
const CY = 386;
const R = 162;
const A0 = 128;
const A1 = 256;
const angleDe = (t: number) => A0 + ((Math.min(220, Math.max(100, t)) - 100) / 120) * (A1 - A0);

/** « Ce soir » : le plat du jour, une assiette, un bouton. */
export default function CeSoir() {
  return useSemaineFermee() ? <SemaineFermee titre="Ce soir" /> : <PlatDuSoir />;
}

function PlatDuSoir() {
  const semaine = useEtat((e) => e.semaine);
  const marque = useEtat((e) => e.reponses.marque);
  const trace = useValeur(animationsReduites() ? 1 : 0);

  useEffect(() => {
    if (animationsReduites()) return;
    const a = Animated.timing(trace, { toValue: 1, duration: 1400, delay: 500, easing: Easing.bezier(0.3, 0.7, 0.2, 1), useNativeDriver: false });
    a.start();
    return () => a.stop();
  }, [trace]);

  const jour = semaine ? Math.min(NB_JOURS - 1, Math.max(0, numeroDuJour(semaine, new Date()))) : 0;
  const plat = recette(semaine?.plats[jour]);
  const fond = <Fond x={0.76} y={0.46} rx={0.7} ry={0.38} />;

  if (!semaine || !plat) {
    return (
      <Affiche fond={fond}>
        <View style={{ position: 'absolute', left: 24, right: 24, top: 88 }}>
          <Titre taille={64} interligne={0.98} accessibilityRole="header">
            Ce soir
          </Titre>
          <Texte style={{ marginTop: 16, fontSize: 15, lineHeight: 21, color: DOUX }}>
            Aucun de nos dîners ne correspond à tes choix pour l’instant. Tu peux les changer dans les Réglages, ou piocher dans l’onglet Recettes.
          </Texte>
        </View>
        <BoutonReglages style={{ top: 44 }} />
      </Affiche>
    );
  }

  const angle = plat.temperature !== null ? angleDe(plat.temperature) : A0;
  const longueur = ((angle - A0) * Math.PI * R) / 180;
  const [bx, by] = point(CX, CY, R, angle);
  const [lx, ly] = point(CX, CY, 222, angle);

  return (
    <Affiche fond={fond}>
      <View style={{ position: 'absolute', left: 24, right: 24, top: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Etiquette maxFontSizeMultiplier={1}>{nomDuJour(semaine, jour)}</Etiquette>
        <View accessible accessibilityLabel={`Dîner ${jour + 1} sur ${NB_JOURS}`} style={{ flexDirection: 'row', gap: 4 }}>
          {Array.from({ length: NB_JOURS }, (_, i) => (
            <View key={i} style={{ width: 16, height: 5, borderRadius: 3, backgroundColor: i === jour ? DORE : creme(0.2) }} />
          ))}
        </View>
      </View>

      <Apparition style={{ position: 'absolute', left: 22, top: 84 }}>
        <Titre taille={92} interligne={1} style={{ letterSpacing: -3.2 }} maxFontSizeMultiplier={1} accessibilityRole="header">
          Ce soir
        </Titre>
      </Apparition>

      <Apparition genre="assiette" delai={0.15} style={{ position: 'absolute', left: 150, top: 244 }}>
        <Assiette recette={plat} taille={284} ombre="0 32px 44px rgba(0,0,0,0.5)" />
      </Apparition>

      <Svg width={390} height={844} viewBox="0 0 390 844" style={StyleSheet.absoluteFill} pointerEvents="none">
        <Graduations cx={CX} cy={CY} de={A0} a={A1} n={48} rDedans={184} rDehors={194} rGrand={177} tousLes={6} />
        <Path d={arc(CX, CY, R, A0, A1)} stroke={CREME} strokeOpacity={0.18} strokeWidth={4} fill="none" strokeLinecap="round" />
        {plat.temperature !== null ? (
          <AnimatedPath
            d={arc(CX, CY, R, A0, angle)}
            stroke={DORE}
            strokeWidth={4}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={[longueur, longueur]}
            strokeDashoffset={trace.interpolate({ inputRange: [0, 1], outputRange: [longueur, 0] })}
          />
        ) : null}
      </Svg>
      {plat.temperature !== null ? (
        <Apparition genre="fondu" delai={1.6} style={StyleSheet.absoluteFill}>
          <Svg width={390} height={844} viewBox="0 0 390 844" pointerEvents="none">
            <Circle cx={bx} cy={by} r={7} fill={NUIT} stroke={DORE} strokeWidth={3.5} />
          </Svg>
          <Texte
            style={{ position: 'absolute', left: lx - 6 - 40, top: ly + 6 - 22, width: 80, textAlign: 'center', fontFamily: SERIF, fontSize: 22, lineHeight: 26 }}
            maxFontSizeMultiplier={1}>
            {plat.temperature}°
          </Texte>
        </Apparition>
      ) : null}

      <View style={{ position: 'absolute', left: 24, right: 24, bottom: 98 }}>
        <Apparition delai={0.5}>
          {/* Les titres de la banque sont plus longs que ceux de la maquette : au-delà de 40 lettres, on écrit plus petit. */}
          <Texte
            testID="titre-du-soir"
            numberOfLines={3}
            style={{ fontFamily: SERIF, fontSize: plat.titre.length > 40 ? 24 : 29, lineHeight: plat.titre.length > 40 ? 26 : 31, letterSpacing: -0.435 }}
            maxFontSizeMultiplier={1}>
            {plat.titre.length > 40 ? plat.titre : titreSurDeuxLignes(plat.titre)}
          </Texte>
        </Apparition>
        <Apparition delai={0.6} style={{ marginTop: 8 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 12, rowGap: 4 }}>
            <Texte style={{ fontSize: 15, color: DOUX }} maxFontSizeMultiplier={1}>
              {resume(plat)}
            </Texte>
            <BadgeNote recette={plat} />
          </View>
          <PastilleMode marque={marque} style={{ marginTop: 10 }} />
        </Apparition>
        <Apparition delai={0.7} style={{ marginTop: 16 }}>
          <BoutonAction
            glisser
            testID="cuisiner"
            libelle="Cuisiner"
            onPress={() => router.push({ pathname: '/recette/[id]', params: { id: plat.id } })}
          />
        </Apparition>
      </View>

      {/* En dernier : les couches du cadran couvrent tout l'écran et prendraient l'appui. */}
      <BoutonReglages style={{ top: 78 }} />
    </Affiche>
  );
}
