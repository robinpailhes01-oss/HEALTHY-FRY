import { Pressable, View } from 'react-native';

import { cran } from '@/etat/vibrations';
import type { Option, Question } from '@/logique/questionnaire';
import { CREME, creme, DORE, DOUX, NUIT, sans } from '@/theme';

import { Apparition } from './Apparition';
import { Coche } from './Icones';
import { Texte } from './Texte';

/** Les réponses possibles d'une question : dans le questionnaire du départ, et dans les Réglages. */
export function Options({ q, coches, onAppui }: { q: Question; coches: string[]; onAppui: (cle: string) => void }) {
  return (
    <View
      accessibilityRole={q.plusieurs ? undefined : 'radiogroup'}
      style={[{ marginTop: 28, gap: 10 }, q.forme !== 'liste' && { flexDirection: 'row', flexWrap: 'wrap' }]}>
      {q.options.map((o, i) => (
        <Apparition key={o.cle} delai={0.25 + 0.07 * (i + 1)} style={q.forme === 'grille' ? { width: '48.5%' } : undefined}>
          <Choix q={q} option={o} coche={coches.includes(o.cle)} onAppui={onAppui} />
        </Apparition>
      ))}
    </View>
  );
}

function Choix({ q, option, coche, onAppui }: { q: Question; option: Option; coche: boolean; onAppui: (cle: string) => void }) {
  const appui = () => {
    cran();
    onAppui(option.cle);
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
