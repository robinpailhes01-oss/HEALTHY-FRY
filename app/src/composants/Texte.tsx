import { Platform, Text, type TextProps } from 'react-native';

import { CREME, DOUX, sans, SERIF, SERIF_ITALIQUE } from '@/theme';

/** Texte courant, crème par défaut. La taille suit le réglage du téléphone, sans dépasser +20 %. */
export function Texte({ style, ...props }: TextProps) {
  return <Text maxFontSizeMultiplier={1.2} {...props} style={[{ color: CREME }, sans('400'), style]} />;
}

/**
 * Newsreader change de dessin selon la taille (plus fin en grand). L'iPhone le fait tout seul ;
 * sur le web il faut le demander.
 */
export function optique(taille: number): object | null {
  if (Platform.OS !== 'web') return null;
  return { fontVariationSettings: `"opsz" ${Math.max(6, Math.min(72, taille))}` };
}

type TitreProps = TextProps & { taille: number; italique?: boolean; interligne?: number };

/** Titre en Newsreader. Un peu d'air à droite : l'italique dépasse de sa boîte. */
export function Titre({ taille, italique = true, interligne = 1.04, style, ...props }: TitreProps) {
  return (
    <Text
      maxFontSizeMultiplier={1.1}
      {...props}
      style={[
        {
          color: CREME,
          fontFamily: italique ? SERIF_ITALIQUE : SERIF,
          fontSize: taille,
          lineHeight: Math.round(taille * interligne),
          letterSpacing: -0.025 * taille,
          paddingRight: italique ? 6 : 0,
        },
        optique(taille),
        style,
      ]}
    />
  );
}

/** Petite étiquette en capitales : « TA SEMAINE », « LUNDI ». */
export function Etiquette({ style, ...props }: TextProps) {
  return (
    <Text
      maxFontSizeMultiplier={1.2}
      {...props}
      style={[
        { color: DOUX, fontSize: 12, letterSpacing: 1.44, textTransform: 'uppercase' },
        sans('600'),
        style,
      ]}
    />
  );
}
