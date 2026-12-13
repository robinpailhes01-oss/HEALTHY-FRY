import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Affiche } from '@/composants/Affiche';
import { Graduations } from '@/composants/Cadran';
import { Fond } from '@/composants/Fond';
import { Lecture, Pause, Retour } from '@/composants/Icones';
import { retour } from '@/composants/navigation';
import { Etiquette, Texte, Titre } from '@/composants/Texte';
import { majMinuteur, ouvrirCuisson, useEtat } from '@/etat/magasin';
import { cran, reussite, touche } from '@/etat/vibrations';
import { ajuster, basculer, creerMinuteur, enMarche, partRestante, resteA, statut, TEXTE_STATUT, tic } from '@/logique/minuteur';
import { modeCourt } from '@/logique/modes';
import { recette } from '@/logique/recettes';
import { ecrireChrono, ecrireDuree, ecrireTemperature } from '@/logique/temps';
import { CREME, creme, DORE, DOUX, sans, SERIF, VERRE } from '@/theme';

const R_ARC = 128;
const TOUR = 2 * Math.PI * R_ARC;
const VEILLE = 'cuisson';

/** La cuisson : un cadran, le temps qui reste, lecture / pause, −1 et +1 min. */
export default function Cuisson() {
  const { id, etat } = useLocalSearchParams<{ id: string; etat?: string }>();
  const r = recette(id);
  const secondes = r?.duree ? r.duree.min * 60 : 0;
  const cuisson = useEtat((e) => e.cuisson);
  const marque = useEtat((e) => e.reponses.marque);
  const [maintenant, setMaintenant] = useState(() => Date.now());
  const dejaFini = useRef(false);

  useEffect(() => {
    if (r && secondes) ouvrirCuisson(r.id, secondes);
  }, [r, secondes]);

  // L'écran reste allumé tant qu'on est sur la cuisson.
  useEffect(() => {
    activateKeepAwakeAsync(VEILLE).catch(() => {});
    return () => {
      deactivateKeepAwake(VEILLE).catch(() => {});
    };
  }, []);

  useEffect(() => {
    const horloge = setInterval(() => {
      const t = Date.now();
      majMinuteur((m) => tic(m, t));
      setMaintenant(t);
    }, 250);
    return () => clearInterval(horloge);
  }, []);

  const m = cuisson && r && cuisson.recetteId === r.id ? cuisson.minuteur : creerMinuteur(secondes);
  const etatMinuteur = statut(m, maintenant);

  useEffect(() => {
    if (etatMinuteur === 'cest-pret' && !dejaFini.current) {
      dejaFini.current = true;
      reussite();
      const rappels = [setTimeout(reussite, 700), setTimeout(reussite, 1400)];
      return () => rappels.forEach(clearTimeout);
    }
    if (etatMinuteur !== 'cest-pret') dejaFini.current = false;
  }, [etatMinuteur]);

  if (!r || !r.duree || r.temperature === null) {
    return (
      <Affiche fond={<Fond x={0.5} y={0.37} rx={0.62} ry={0.34} couleur="#254A33" />}>
        <BoutonRetour />
        <Titre taille={28} style={{ position: 'absolute', left: 24, right: 24, top: 200, textAlign: 'center' }}>
          Cette recette n’a pas encore de temps de cuisson.
        </Titre>
      </Affiche>
    );
  }

  const part = partRestante(m, maintenant);
  const agir = (f: (t: number) => void) => () => {
    const t = Date.now();
    f(t);
    setMaintenant(t);
  };
  const plage = r.duree.min === r.duree.max ? '' : ` · ${ecrireDuree(r.duree)}`;

  return (
    <Affiche fond={<Fond x={0.5} y={0.37} rx={0.62} ry={0.34} couleur="#254A33" />}>
      <BoutonRetour />
      <View style={{ position: 'absolute', left: 76, right: 76, top: 46, height: 44, alignItems: 'center', justifyContent: 'center' }}>
        <Texte numberOfLines={1} style={[{ fontSize: 15, color: DOUX }, sans('500')]} maxFontSizeMultiplier={1}>
          {r.titreCourt}
        </Texte>
      </View>

      <Svg width={330} height={330} viewBox="0 0 330 330" style={{ position: 'absolute', left: 30, top: 150 }}>
        <Graduations cx={165} cy={165} de={-90} a={264} n={59} rDedans={151} rDehors={160} rGrand={145} tousLes={5} faible={0.26} fort={0.7} />
        <Circle cx={165} cy={165} r={R_ARC} stroke={CREME} strokeOpacity={0.16} strokeWidth={7} fill="none" />
        {part > 0 ? (
          <Circle
            cx={165}
            cy={165}
            r={R_ARC}
            stroke={DORE}
            strokeWidth={7}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={[TOUR * part, TOUR]}
            transform="rotate(-90 165 165)"
          />
        ) : null}
      </Svg>
      <View
        style={{ position: 'absolute', left: 30, top: 150, width: 330, height: 330, alignItems: 'center', justifyContent: 'center' }}
        accessible
        accessibilityRole="timer"
        accessibilityLabel={`Reste ${ecrireChrono(resteA(m, maintenant))}, à ${ecrireTemperature(r.temperature)}, ${modeCourt(marque)}`}>
        <Etiquette style={{ fontSize: 11, letterSpacing: 1.54 }} maxFontSizeMultiplier={1}>
          Reste
        </Etiquette>
        <Texte
          testID="chrono"
          style={{ fontFamily: SERIF, fontSize: 82, lineHeight: 84, letterSpacing: -2.46, fontVariant: ['tabular-nums', 'lining-nums'] }}
          maxFontSizeMultiplier={1}>
          {ecrireChrono(resteA(m, maintenant))}
        </Texte>
        <Texte style={{ fontSize: 15, color: DOUX }} maxFontSizeMultiplier={1}>
          à {ecrireTemperature(r.temperature)}
          {plage}
        </Texte>
        <Texte testID="mode" style={{ marginTop: 2, fontSize: 13, color: DOUX }} maxFontSizeMultiplier={1}>
          {modeCourt(marque)}
        </Texte>
      </View>

      <Titre
        taille={28}
        interligne={1.1}
        testID="statut"
        accessibilityLiveRegion="polite"
        style={{ position: 'absolute', left: 24, right: 24, top: 512, textAlign: 'center', paddingRight: 0, letterSpacing: -0.42 }}
        maxFontSizeMultiplier={1}>
        {TEXTE_STATUT[etatMinuteur]}
      </Titre>

      <View style={{ position: 'absolute', left: 0, right: 0, top: 584, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Retirer une minute"
          testID="moins-une-minute"
          onPress={agir((t) => {
            cran();
            majMinuteur((x) => ajuster(x, -1, t));
          })}
          style={styles.cote}>
          <Texte style={styles.coteChiffre} maxFontSizeMultiplier={1}>
            −1
          </Texte>
          <Texte style={styles.coteMin} maxFontSizeMultiplier={1}>
            min
          </Texte>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={enMarche(m) ? 'Mettre en pause' : etatMinuteur === 'cest-pret' ? 'Remettre le minuteur à zéro' : 'Lancer la cuisson'}
          testID="lecture"
          onPress={agir((t) => {
            touche();
            majMinuteur((x) => basculer(x, t));
          })}
          style={({ pressed }) => [styles.lecture, pressed && { opacity: 0.86 }]}>
          {enMarche(m) ? <Pause /> : <Lecture />}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ajouter une minute"
          testID="plus-une-minute"
          onPress={agir((t) => {
            cran();
            majMinuteur((x) => ajuster(x, 1, t));
          })}
          style={styles.cote}>
          <Texte style={styles.coteChiffre} maxFontSizeMultiplier={1}>
            +1
          </Texte>
          <Texte style={styles.coteMin} maxFontSizeMultiplier={1}>
            min
          </Texte>
        </Pressable>
      </View>

      <Texte style={{ position: 'absolute', left: 24, right: 24, top: 730, textAlign: 'center', fontSize: 13, lineHeight: 18, color: DOUX }} maxFontSizeMultiplier={1}>
        {etat === 'surgele'
          ? 'Temps du frais : celui du surgelé reste à tester.\nL’écran reste allumé pendant la cuisson.'
          : 'L’écran reste allumé pendant la cuisson.'}
      </Texte>
    </Affiche>
  );
}

function BoutonRetour() {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Retour"
      testID="retour"
      onPress={retour}
      style={[VERRE, { position: 'absolute', left: 24, top: 46, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }]}>
      <Retour />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cote: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1.5,
    borderColor: creme(0.3),
    backgroundColor: creme(0.06),
    alignItems: 'center',
    justifyContent: 'center',
  },
  coteChiffre: { fontSize: 18, lineHeight: 20, ...sans('600') },
  coteMin: { fontSize: 11, color: DOUX },
  lecture: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: DORE,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 14px 30px rgba(0,0,0,0.3)',
  },
});
