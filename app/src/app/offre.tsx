import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Apparition } from '@/composants/Apparition';
import { BoutonAction } from '@/composants/BoutonAction';
import { arc, Graduations, point } from '@/composants/Cadran';
import { Fond } from '@/composants/Fond';
import { CocheFine, Croix } from '@/composants/Icones';
import { animationsReduites, useValeur } from '@/composants/mouvement';
import { entrerDansLApp } from '@/composants/navigation';
import { Page } from '@/composants/Page';
import { Texte, Titre } from '@/composants/Texte';
import { finirTunnel, type Formule } from '@/etat/magasin';
import { suivre } from '@/etat/mesure';
import { cran } from '@/etat/vibrations';
import { CREME, creme, DORE, DOUX, NUIT, sans, SERIF, SERIF_ITALIQUE } from '@/theme';

const AnimatedPath = Animated.createAnimatedComponent(Path);

// Prix validés par Robin le 13/12/2026 (docs/decisions.md). Le paiement lui-même est un autre chantier.
const FORMULES: Record<Formule, { nom: string; prix: string; par: string; detail?: string; legal: string }> = {
  annuel: { nom: 'Annuel', prix: '29,99 €', par: ' / an', detail: 'soit 2,50 € par mois', legal: '3 jours gratuits, puis 29,99 € par an.' },
  mensuel: { nom: 'Mensuel', prix: '7,99 €', par: ' / mois', legal: '3 jours gratuits, puis 7,99 € par mois.' },
};

const CX = 171;
const CY = 150;
const R = 120;
const DEMI_TOUR = Math.PI * R;
const [RAPPEL_X, RAPPEL_Y] = point(CX, CY, R, 300);

export default function Offre() {
  const [formule, setFormule] = useState<Formule>('annuel');
  const trace = useValeur(animationsReduites() ? 1 : 0);

  useEffect(() => {
    if (animationsReduites()) return;
    const a = Animated.timing(trace, { toValue: 1, duration: 1400, delay: 300, easing: Easing.bezier(0.3, 0.7, 0.2, 1), useNativeDriver: false });
    a.start();
    return () => a.stop();
  }, [trace]);

  useEffect(() => suivre({ nom: 'offre_vue' }), []);

  const continuer = () => {
    finirTunnel();
    entrerDansLApp();
  };
  const fermer = () => {
    suivre({ nom: 'offre_fermee' });
    continuer();
  };
  // Le paiement n'est pas encore branché : on compte seulement l'intention.
  const essayer = () => {
    suivre({ nom: 'essai_demande', formule });
    continuer();
  };

  return (
    <Page haut={44} bas={14} fond={<Fond x={0.5} y={0.3} rx={0.7} ry={0.3} couleur="#254A33" />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Fermer et continuer en gratuit"
          testID="fermer-offre"
          onPress={fermer}
          style={{ width: 44, height: 44, marginLeft: -10, alignItems: 'center', justifyContent: 'center' }}>
          <Croix couleur={DOUX} />
        </Pressable>
        {/* « Restaurer » sera branché avec l'abonnement. */}
        <View accessibilityRole="button" accessibilityState={{ disabled: true }} style={{ height: 44, justifyContent: 'center' }}>
          <Texte style={[{ fontSize: 14, color: DOUX }, sans('500')]}>Restaurer</Texte>
        </View>
      </View>

      <Apparition style={{ marginTop: 4 }}>
        <Titre taille={39} interligne={1.02} accessibilityRole="header">
          {'Ta semaine, prête\nchaque dimanche.'}
        </Titre>
      </Apparition>

      <View
        style={{ marginTop: 22, width: 342, height: 204, alignSelf: 'center' }}
        accessible
        accessibilityLabel="Aujourd’hui : 0 euro. Dans 2 jours : un rappel. Dans 3 jours : début de l’abonnement.">
        <Svg width={342} height={204} viewBox="0 0 342 204" style={{ position: 'absolute' }}>
          <Graduations cx={CX} cy={CY} de={180} a={360} n={36} rDedans={97} rDehors={104} rGrand={92} tousLes={12} faible={0.26} fort={0.7} />
          <Path d={arc(CX, CY, R, 180, 360)} stroke={CREME} strokeOpacity={0.2} strokeWidth={4} fill="none" strokeLinecap="round" />
          <AnimatedPath
            d={arc(CX, CY, R, 180, 360)}
            stroke={DORE}
            strokeWidth={4}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={[DEMI_TOUR, DEMI_TOUR]}
            strokeDashoffset={trace.interpolate({ inputRange: [0, 1], outputRange: [DEMI_TOUR, 0] })}
          />
          <Circle cx={CX - R} cy={CY} r={7} fill={DORE} />
          <Circle cx={RAPPEL_X} cy={RAPPEL_Y} r={6.5} fill={NUIT} stroke={CREME} strokeWidth={3} />
          <Circle cx={CX + R} cy={CY} r={6.5} fill={NUIT} stroke={CREME} strokeWidth={3} />
        </Svg>
        <Texte style={{ position: 'absolute', left: 0, right: 0, top: 84, textAlign: 'center', fontFamily: SERIF_ITALIQUE, fontSize: 50, lineHeight: 54, letterSpacing: -1.2 }} maxFontSizeMultiplier={1}>
          3 jours
        </Texte>
        <Texte style={{ position: 'absolute', left: 0, right: 0, top: 136, textAlign: 'center', fontSize: 14, color: DOUX }} maxFontSizeMultiplier={1}>
          offerts
        </Texte>
        <View style={{ position: 'absolute', left: 30, top: 167 }}>
          <Texte style={[{ fontSize: 13 }, sans('600')]} maxFontSizeMultiplier={1}>
            Aujourd’hui
          </Texte>
          <Texte style={{ fontSize: 12.5, color: DOUX, marginTop: 1 }} maxFontSizeMultiplier={1}>
            0 €
          </Texte>
        </View>
        <View style={{ position: 'absolute', right: 30, top: 167, alignItems: 'flex-end' }}>
          <Texte style={[{ fontSize: 13 }, sans('600')]} maxFontSizeMultiplier={1}>
            Dans 3 jours
          </Texte>
          <Texte style={{ fontSize: 12.5, color: DOUX, marginTop: 1 }} maxFontSizeMultiplier={1}>
            abonnement
          </Texte>
        </View>
        <Texte style={{ position: 'absolute', right: 4, top: RAPPEL_Y - 31, fontSize: 12.5, color: DOUX }} maxFontSizeMultiplier={1}>
          Dans 2 jours : rappel
        </Texte>
      </View>

      <View style={{ marginTop: 20, gap: 10 }}>
        {['Un menu neuf chaque semaine', 'Ta liste de courses, déjà regroupée'].map((b) => (
          <View key={b} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <CocheFine />
            <Texte style={[{ fontSize: 15 }, sans('500')]}>{b}</Texte>
          </View>
        ))}
      </View>

      <View style={{ marginTop: 22, gap: 8 }} accessibilityRole="radiogroup">
        {(Object.keys(FORMULES) as Formule[]).map((cle) => {
          const f = FORMULES[cle];
          const choisi = cle === formule;
          const encre = choisi ? NUIT : CREME;
          const second = choisi ? '#3D5244' : DOUX;
          return (
            <Pressable
              key={cle}
              accessibilityRole="radio"
              accessibilityState={{ selected: choisi }}
              testID={`formule-${cle}`}
              onPress={() => {
                if (!choisi) cran();
                setFormule(cle);
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                height: 60,
                paddingHorizontal: 18,
                borderRadius: 22,
                borderWidth: 1.5,
                borderColor: choisi ? CREME : creme(0.28),
                backgroundColor: choisi ? CREME : 'transparent',
              }}>
              <View style={{ gap: 2 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Texte style={[{ fontSize: 15, color: encre }, sans('600')]}>{f.nom}</Texte>
                  {cle === 'annuel' ? (
                    <View style={{ paddingVertical: 2, paddingHorizontal: 8, borderRadius: 9, backgroundColor: DORE }}>
                      <Texte style={[{ fontSize: 11, color: NUIT }, sans('700')]}>−68 %</Texte>
                    </View>
                  ) : null}
                </View>
                {f.detail ? <Texte style={{ fontSize: 12, color: second }}>{f.detail}</Texte> : null}
              </View>
              <Texte style={{ fontFamily: SERIF, fontSize: 26, letterSpacing: -0.26, color: encre }}>
                {f.prix}
                <Texte style={{ fontSize: 12, letterSpacing: 0, color: second }}>{f.par}</Texte>
              </Texte>
            </Pressable>
          );
        })}
      </View>

      <View style={{ marginTop: 'auto', paddingTop: 12, gap: 8, alignItems: 'center' }}>
        <BoutonAction testID="commencer-essai" libelle="Commencer l’essai gratuit" onPress={essayer} style={{ alignSelf: 'stretch' }} />
        <Texte style={{ fontSize: 12, lineHeight: 16.8, textAlign: 'center', color: DOUX }}>
          {FORMULES[formule].legal} Tu annules quand tu veux dans les réglages de ton iPhone.
        </Texte>
        <Texte style={[{ fontSize: 12, textAlign: 'center', color: CREME }, sans('500')]} testID="mention-test">
          Version de test : ce bouton ne lance aucun paiement.
        </Texte>
        {/* Les pages « Conditions » et « Confidentialité » seront écrites dans le chantier « fiche App Store ». */}
        <View style={{ flexDirection: 'row', gap: 22 }}>
          {['Conditions', 'Confidentialité'].map((l) => (
            <View key={l} style={{ height: 32, justifyContent: 'center' }}>
              <Texte style={{ fontSize: 12, color: DOUX, textDecorationLine: 'underline' }}>{l}</Texte>
            </View>
          ))}
        </View>
      </View>
    </Page>
  );
}
