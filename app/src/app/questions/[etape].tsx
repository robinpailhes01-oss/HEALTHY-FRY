import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Apparition } from '@/composants/Apparition';
import { BoutonAction } from '@/composants/BoutonAction';
import { Fond } from '@/composants/Fond';
import { Retour } from '@/composants/Icones';
import { entrerDansLApp, retour } from '@/composants/navigation';
import { Options } from '@/composants/Options';
import { Page } from '@/composants/Page';
import { Regle } from '@/composants/Regle';
import { Texte, Titre } from '@/composants/Texte';
import { repondre, useEtat } from '@/etat/magasin';
import { suivre } from '@/etat/mesure';
import { mesureQuestion } from '@/logique/mesure';
import { aRepondu, choix, NB_QUESTIONS, QUESTIONS } from '@/logique/questionnaire';
import { CREME, DOUX, sans } from '@/theme';

export default function EcranQuestion() {
  // « seule » : la question est reposée à quelqu'un qui a déjà fini le tunnel (une réponse a été retirée de l'app).
  const { etape, seule } = useLocalSearchParams<{ etape: string; seule?: string }>();
  const n = Number(etape);
  const reponses = useEtat((e) => e.reponses);
  const q = QUESTIONS[n - 1];
  if (!q) return <Redirect href="/bienvenue" />;

  const coches = choix(q, reponses);
  const suite = () => {
    suivre(mesureQuestion(n, q.cle, coches));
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

      <Options q={q} coches={coches} onAppui={(cle) => repondre(q, cle)} />

      <View style={{ marginTop: 'auto', paddingTop: 16 }}>
        <BoutonAction testID="continuer" libelle="Continuer" inactif={!aRepondu(q, reponses)} onPress={suite} />
      </View>
    </Page>
  );
}
