import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Apparition } from '@/composants/Apparition';
import { BoutonAction } from '@/composants/BoutonAction';
import { Fond } from '@/composants/Fond';
import { Coche, Retour } from '@/composants/Icones';
import { entrerDansLApp, retour } from '@/composants/navigation';
import { Page } from '@/composants/Page';
import { Regle } from '@/composants/Regle';
import { Texte, Titre } from '@/composants/Texte';
import { repondre, useEtat } from '@/etat/magasin';
import { suivre } from '@/etat/mesure';
import { ecrireReponse } from '@/logique/mesure';
import { cran } from '@/etat/vibrations';
import { aRepondu, choix, NB_QUESTIONS, QUESTIONS, type Option, type Question } from '@/logique/questionnaire';
import { CREME, creme, DORE, DOUX, NUIT, sans } from '@/theme';

export default function EcranQuestion() {
  // « seule » : la question est reposée à quelqu'un qui a déjà fini le tunnel (une réponse a été retirée de l'app).
  const { etape, seule } = useLocalSearchParams<{ etape: string; seule?: string }>();
  const n = Number(etape);
  const reponses = useEtat((e) => e.reponses);
  const q = QUESTIONS[n - 1];
  if (!q) return <Redirect href="/bienvenue" />;

  const coches = choix(q, reponses);
  const suite = () => {
    suivre({ nom: 'question_repondue', etape: n, question: q.cle, reponse: ecrireReponse(coches) });
    if (seule) entrerDansLApp();
    else if (n < NB_QUESTIONS) router.push({ pathname: '/questions/[etape]', params: { etape: String(n + 1) } });
    else router.push('/preparation');
  };

  return (
    <Page fond={<Fond x={0.86} y={0.04} rx={0.8} ry={0.34} couleur="#24482F" />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44, opacity: seule ? 0 : 1 }} pointerEvents={seule ? 'none' : 'auto'} accessibilityElementsHidden={!!seule} importantForAccessibility={seule ? 'no-hide-descendants' : 'auto'}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Retour"
          onPress={retour}
          hitSlop={6}
          style={{ width: 44, height: 44, marginLeft: -4, justifyContent: 'center' }}>
          <Retour />
        </Pressable>
        <Regle etape={n} total={NB_QUESTIONS} />
        <Texte style={[{ width: 40, textAlign: 'right', fontSize: 13, color: DOUX, fontVariant: ['tabular-nums'] }, sans('500')]}>
          <Texte style={[{ fontSize: 13, color: CREME }, sans('500')]}>{n}</Texte>/{NB_QUESTIONS}
        </Texte>
      </View>

      <Apparition style={{ marginTop: 26 }}>
        <Titre taille={39} interligne={1.03} accessibilityRole="header">
          {q.titre}
        </Titre>
      </Apparition>
      <Apparition delai={0.1} style={{ marginTop: 12 }}>
        <Texte style={{ fontSize: 15, lineHeight: 21, color: DOUX }}>{q.aide}</Texte>
      </Apparition>

      <View
        accessibilityRole={q.plusieurs ? undefined : 'radiogroup'}
        style={[
          { marginTop: 28, gap: 10 },
          q.forme !== 'liste' && { flexDirection: 'row', flexWrap: 'wrap' },
        ]}>
        {q.options.map((o, i) => (
          <Apparition key={o.cle} delai={0.25 + 0.07 * (i + 1)} style={q.forme === 'grille' ? { width: '48.5%' } : undefined}>
            <Choix q={q} option={o} coche={coches.includes(o.cle)} />
          </Apparition>
        ))}
      </View>

      <View style={{ marginTop: 'auto', paddingTop: 16 }}>
        <BoutonAction testID="continuer" libelle="Continuer" inactif={!aRepondu(q, reponses)} onPress={suite} />
      </View>
    </Page>
  );
}

function Choix({ q, option, coche }: { q: Question; option: Option; coche: boolean }) {
  const appui = () => {
    cran();
    repondre(q, option.cle);
  };
  const a11y = {
    accessibilityRole: q.plusieurs ? ('checkbox' as const) : ('radio' as const),
    accessibilityState: q.plusieurs ? { checked: coche } : { selected: coche },
    // Le même état, écrit aussi pour le web (lecteurs d'écran et test automatique).
    'aria-checked': coche,
    accessibilityLabel: option.detail ? `${option.libelle}, ${option.detail}` : option.libelle,
  };

  if (q.forme === 'pastilles') {
    return (
      <Pressable
        {...a11y}
        onPress={appui}
        style={{
          height: 52,
          paddingHorizontal: 22,
          borderRadius: 26,
          borderWidth: 1.5,
          justifyContent: 'center',
          borderColor: coche ? CREME : creme(0.2),
          backgroundColor: coche ? CREME : creme(0.07),
        }}>
        <Texte style={[{ fontSize: 16, color: coche ? NUIT : CREME }, sans('500')]}>{option.libelle}</Texte>
      </Pressable>
    );
  }

  const grille = q.forme === 'grille';
  return (
    <Pressable
      {...a11y}
      onPress={appui}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 6,
        minHeight: grille || option.detail ? 66 : 62,
        paddingLeft: grille ? 16 : 22,
        paddingRight: grille ? 12 : 18,
        borderRadius: grille ? 22 : 24,
        borderWidth: 1.5,
        borderColor: coche ? CREME : creme(0.16),
        backgroundColor: coche ? creme(0.14) : creme(0.06),
      }}>
      <View style={{ flexShrink: 1, gap: 2 }}>
        <Texte style={[{ fontSize: grille ? 16 : 17 }, sans(grille ? '600' : '500')]}>{option.libelle}</Texte>
        {option.detail ? <Texte style={{ fontSize: 13, color: DOUX }}>{option.detail}</Texte> : null}
      </View>
      <View
        style={{
          width: 26,
          height: 26,
          // Un rond pour un seul choix, une case carrée quand on peut en cocher plusieurs.
          borderRadius: q.plusieurs ? 8 : 13,
          borderWidth: 1.5,
          alignItems: 'center',
          justifyContent: 'center',
          borderColor: coche ? DORE : creme(0.4),
          backgroundColor: coche ? DORE : 'transparent',
        }}>
        {coche ? <Coche /> : null}
      </View>
    </Pressable>
  );
}
