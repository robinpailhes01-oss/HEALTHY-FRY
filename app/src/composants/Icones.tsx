import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { CREME, DORE, NUIT } from '@/theme';

type P = { couleur?: string; taille?: number };

export function Fleche({ couleur = NUIT, taille = 20 }: P) {
  return (
    <Svg width={taille} height={taille} viewBox="0 0 22 22">
      <Path d="M4 11h13M12 5.5l5.5 5.5-5.5 5.5" stroke={couleur} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function Chevron({ couleur = NUIT }: P) {
  return (
    <Svg width={9} height={14} viewBox="0 0 9 14">
      <Path d="M2 2l5 5-5 5" stroke={couleur} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function Retour({ couleur = CREME }: P) {
  return (
    <Svg width={11} height={19} viewBox="0 0 11 19">
      <Path d="M9.5 1.5l-8 8 8 8" stroke={couleur} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function Coche({ couleur = NUIT, taille = 14 }: P) {
  return (
    <Svg width={taille} height={taille} viewBox="0 0 14 14">
      <Path d="M3 7.5l2.6 2.6L11 4.4" stroke={couleur} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function CocheFine({ couleur = DORE }: P) {
  return (
    <Svg width={18} height={18} viewBox="0 0 18 18">
      <Path d="M3.5 9.5l3.5 3.5 7.5-8" stroke={couleur} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function Echange({ couleur = CREME, taille = 20 }: P) {
  return (
    <Svg width={taille} height={taille} viewBox="0 0 22 22">
      <Path
        d="M4.5 9a6.5 6.5 0 0 1 11.3-3.4L17.5 7.5M17.5 3.5v4h-4M17.5 13a6.5 6.5 0 0 1-11.3 3.4L4.5 14.5M4.5 18.5v-4h4"
        stroke={couleur}
        strokeWidth={1.7}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function Croix({ couleur = CREME }: P) {
  return (
    <Svg width={20} height={20} viewBox="0 0 20 20">
      <Path d="M4.5 4.5l11 11M15.5 4.5l-11 11" stroke={couleur} strokeWidth={2} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

export function Calendrier({ couleur = CREME, taille = 22 }: P) {
  return (
    <Svg width={taille} height={taille} viewBox="0 0 22 22">
      <Rect x={3} y={4.5} width={16} height={14} rx={3.5} stroke={couleur} strokeWidth={1.8} fill="none" />
      <Path d="M3 9h16M7.5 2.5v4M14.5 2.5v4" stroke={couleur} strokeWidth={1.8} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

export function Livre({ couleur = CREME, taille = 24 }: P) {
  return (
    <Svg width={taille} height={taille} viewBox="0 0 22 22">
      <Path
        d="M4 4.5A2.5 2.5 0 0 1 6.5 2H18v13H6.5A2.5 2.5 0 0 0 4 17.5v-13zM4 17.5A2.5 2.5 0 0 0 6.5 20H18v-5"
        stroke={couleur}
        strokeWidth={1.8}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function Sac({ couleur = CREME, taille = 24 }: P) {
  return (
    <Svg width={taille} height={taille} viewBox="0 0 22 22">
      <Path d="M5 8h12l-1 10.5H6L5 8z" stroke={couleur} strokeWidth={1.8} fill="none" strokeLinejoin="round" />
      <Path d="M8 8V6.5a3 3 0 0 1 6 0V8" stroke={couleur} strokeWidth={1.8} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

export function Personne({ couleur = DORE }: P) {
  return (
    <Svg width={20} height={20} viewBox="0 0 20 20">
      <Circle cx={10} cy={6.5} r={3.2} stroke={couleur} strokeWidth={1.8} fill="none" />
      <Path d="M3.5 17a6.5 6.5 0 0 1 13 0" stroke={couleur} strokeWidth={1.8} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

export function Flamme({ couleur = DORE }: P) {
  return (
    <Svg width={20} height={20} viewBox="0 0 20 20">
      <Path
        d="M10 2.5c.6 3.2 4.5 4.6 4.5 8.8a4.5 4.5 0 0 1-9 0c0-1.7.8-2.8 1.8-3.8.3 1.4 1 2 1.7 2.2C8.6 7.2 9 4.7 10 2.5z"
        stroke={couleur}
        strokeWidth={1.8}
        fill="none"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function Chrono({ couleur = DORE }: P) {
  return (
    <Svg width={20} height={20} viewBox="0 0 20 20">
      <Circle cx={10} cy={10.5} r={6.8} stroke={couleur} strokeWidth={1.8} fill="none" />
      <Path d="M10 6.5v4l2.6 1.6M8 1.8h4" stroke={couleur} strokeWidth={1.8} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

export function Lecture() {
  return (
    <Svg width={30} height={30} viewBox="0 0 30 30">
      <Path d="M10 6.5v17l14-8.5-14-8.5z" fill={NUIT} />
    </Svg>
  );
}

export function Pause() {
  return (
    <Svg width={30} height={30} viewBox="0 0 30 30">
      <Rect x={7.5} y={6} width={5.5} height={18} rx={1.5} fill={NUIT} />
      <Rect x={17} y={6} width={5.5} height={18} rx={1.5} fill={NUIT} />
    </Svg>
  );
}

export function Moins({ couleur = CREME }: P) {
  return (
    <Svg width={16} height={16} viewBox="0 0 16 16">
      <Path d="M3.5 8h9" stroke={couleur} strokeWidth={2} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

export function Plus({ couleur = CREME }: P) {
  return (
    <Svg width={16} height={16} viewBox="0 0 16 16">
      <Path d="M3.5 8h9M8 3.5v9" stroke={couleur} strokeWidth={2} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

/** Le carré avec une flèche vers le haut : le signe « partager » de l'iPhone. */
export function Partage({ couleur = CREME, taille = 20 }: P) {
  return (
    <Svg width={taille} height={taille} viewBox="0 0 20 20">
      <Path
        d="M10 12.5V3M6.8 5.8L10 2.6l3.2 3.2M6.5 8.5H5.2a1.2 1.2 0 0 0-1.2 1.2v6.6a1.2 1.2 0 0 0 1.2 1.2h9.6a1.2 1.2 0 0 0 1.2-1.2V9.7a1.2 1.2 0 0 0-1.2-1.2h-1.3"
        stroke={couleur}
        strokeWidth={1.7}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** L'étoile du badge de note. Pleine, pour se lire en tout petit. */
export function Etoile({ couleur = CREME, taille = 12 }: P) {
  return (
    <Svg width={taille} height={taille} viewBox="0 0 12 12">
      <Path d="M6 .9l1.55 3.2 3.5.48-2.55 2.44.62 3.48L6 8.82 2.88 10.5l.62-3.48L.95 4.58l3.5-.48z" fill={couleur} />
    </Svg>
  );
}

/** Le bouton tournant d'un airfryer : pour la pastille du mode à choisir. */
export function Molette({ couleur = DORE, taille = 18 }: P) {
  return (
    <Svg width={taille} height={taille} viewBox="0 0 18 18">
      <Circle cx={9} cy={9} r={6.6} stroke={couleur} strokeWidth={1.7} fill="none" />
      <Path d="M9 9l2.6-3.4" stroke={couleur} strokeWidth={1.7} strokeLinecap="round" />
      <Circle cx={9} cy={9} r={1.1} fill={couleur} />
    </Svg>
  );
}

/** Trois curseurs : la page Réglages. */
export function Curseurs({ couleur = CREME, taille = 20 }: P) {
  return (
    <Svg width={taille} height={taille} viewBox="0 0 20 20">
      <Path d="M2 4.5h9M16 4.5h2M2 10h2M9 10h9M2 15.5h7M14 15.5h4" stroke={couleur} strokeWidth={1.7} strokeLinecap="round" />
      <Circle cx={13.5} cy={4.5} r={2.3} stroke={couleur} strokeWidth={1.7} fill="none" />
      <Circle cx={6.5} cy={10} r={2.3} stroke={couleur} strokeWidth={1.7} fill="none" />
      <Circle cx={11.5} cy={15.5} r={2.3} stroke={couleur} strokeWidth={1.7} fill="none" />
    </Svg>
  );
}
