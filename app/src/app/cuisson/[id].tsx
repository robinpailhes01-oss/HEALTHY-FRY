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
import { appuyerCuisson, majMinuteur, ouvrirCuisson, useEtat } from '@/etat/magasin';
import { suivre } from '@/etat/mesure';
import { cran, reussite, touche } from '@/etat/vibrations';
import { ajuster, creerCuisson, enMarche, partRestante, resteA, statutCuisson, TEXTE_STATUT, tic } from '@/logique/minuteur';
import { modeCourt } from '@/logique/modes';
import { recette } from '@/logique/recettes';
import { ecrireChrono, ecrireDuree, ecrireTemperatures } from '@/logique/temps';
import { CREME, creme, DORE, DOUX, sans, SERIF, VERRE } from '@/theme';

const R_ARC = 128;
const TOUR = 2 * Math.PI * R_ARC;
const VEILLE = 'cuisson';

/** La cuisson : un cadran, le temps qui reste, lecture / pause, −1 et +1 min. */
export default function Cuisson() {
  const { id, etat } = useLocalSearchParams<{ id: string; etat?: string }>();
  const r = recette(id);
  // Chaque temps de la fiche a son minuteur ; un temps donné en fourchette part du plus court.
  const cle = r ? r.phases.map((p) => p.min * 60).join(',') : '';
  const cuisson = useEtat((e) => e.cuisson);
  const marque = useEtat((e) => e.reponses.marque);
  const [maintenant, setMaintenant] = useState(() => Date.now());
  const dejaSignale = useRef('');

  useEffect(() => {
    if (r && cle) ouvrirCuisson(r.id, cle.split(',').map(Number));
  }, [r, cle]);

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

  const c = cuisson && r && cuisson.recetteId === r.id ? cuisson : creerCuisson(cle ? cle.split(',').map(Number) : [0]);
  const m = c.minuteur;
  const etatCuisson = statutCuisson(c, maintenant);
  const signal = `${c.phase}:${etatCuisson}`;

  const idRecette = r?.id;
  // Une vibration à la fin de chaque temps, trois à la fin de la cuisson.
  useEffect(() => {
    if (etatCuisson !== 'cest-pret' && etatCuisson !== 'temps-fini') {
      dejaSignale.current = '';
      return;
    }
    if (dejaSignale.current === signal) return;
    dejaSignale.current = signal;
    reussite();
    if (etatCuisson !== 'cest-pret') return;
    if (idRecette) suivre({ nom: 'cuisson_finie', recette: idRecette });
    const rappels = [setTimeout(reussite, 700), setTimeout(reussite, 1400)];
    return () => rappels.forEach(clearTimeout);
  }, [signal, etatCuisson, idRecette]);

  if (!r || !r.phases.length || !r.temperatures.length) {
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
  const nbTemps = r.phases.length;
  const tempsEnCours = r.phases[Math.min(c.phase, nbTemps - 1)];
  const plage = tempsEnCours.min === tempsEnCours.max ? '' : ` · ${ecrireDuree(tempsEnCours)}`;
  // Avec plusieurs températures, la fiche ne dit pas laquelle va avec quel temps : on les écrit toutes, dans l'ordre.
  const chaleur = ecrireTemperatures(r.temperatures);
  const texteStatut = etatCuisson === 'temps-fini' ? `Temps ${c.phase + 1} terminé.` : TEXTE_STATUT[etatCuisson];
  const conseil =
    etatCuisson === 'temps-fini'
      ? 'Fais le geste de la recette (retourner, ajouter…),\npuis lance le temps suivant.'
      : etat === 'surgele'
        ? 'Temps du frais : celui du surgelé reste à tester.\nL’écran reste allumé pendant la cuisson.'
        : nbTemps > 1
          ? `Cuisson en ${nbTemps} temps : suis les étapes de la recette entre deux.\nL’écran reste allumé pendant la cuisson.`
          : 'L’écran reste allumé pendant la cuisson.';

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
        accessibilityLabel={`${nbTemps > 1 ? `Temps ${c.phase + 1} sur ${nbTemps}, ` : ''}reste ${ecrireChrono(resteA(m, maintenant))}, à ${chaleur}, ${modeCourt(marque)}`}>
        <Etiquette testID="temps-en-cours" style={{ fontSize: 11, letterSpacing: 1.54 }} maxFontSizeMultiplier={1}>
          {nbTemps > 1 ? `Temps ${c.phase + 1} sur ${nbTemps}` : 'Reste'}
        </Etiquette>
        <Texte
          testID="chrono"
          style={{ fontFamily: SERIF, fontSize: 82, lineHeight: 84, letterSpacing: -2.46, fontVariant: ['tabular-nums', 'lining-nums'] }}
          maxFontSizeMultiplier={1}>
          {ecrireChrono(resteA(m, maintenant))}
        </Texte>
        <Texte style={{ fontSize: 15, color: DOUX }} maxFontSizeMultiplier={1}>
          à {chaleur}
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
        {texteStatut}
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
          accessibilityLabel={
            enMarche(m)
              ? 'Mettre en pause'
              : etatCuisson === 'cest-pret'
                ? 'Recommencer la cuisson'
                : etatCuisson === 'temps-fini'
                  ? 'Lancer le temps suivant'
                  : 'Lancer la cuisson'
          }
          testID="lecture"
          onPress={agir((t) => {
            touche();
            appuyerCuisson(t);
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
        {conseil}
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
