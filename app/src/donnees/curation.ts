// Ce que l'app ajoute aux fiches de data/recettes/ : la photo, et le titre tel qu'il est écrit dans la maquette.
// Une photo ne sert qu'au plat qu'elle montre : jamais la photo d'un autre plat.

/** `photo` : l'image embarquée dans l'app (ce que rend `require`). */
type Fiche = { titre?: string; photo?: number };

export const CURATION: Record<string, Fiche> = {
  'pave-de-saumon-au-citron-et-herbes': {
    titre: 'Pavé de saumon, citron et herbes',
    photo: require('../../assets/photos/saumon.jpg'),
  },
  'mini-tacos-croustillants': {
    photo: require('../../assets/photos/tacos.jpg'),
  },
  'filet-de-poulet-citron-et-ail': {
    titre: 'Filet de poulet, citron et ail',
    photo: require('../../assets/photos/poulet-citron.jpg'),
  },
  'crevettes-ail-et-paprika': {
    titre: 'Crevettes, ail et paprika',
    photo: require('../../assets/photos/crevettes.jpg'),
  },
  'lasagnes-potimarron-et-ricotta-dorees': {
    titre: 'Lasagnes potimarron et ricotta',
    photo: require('../../assets/photos/lasagnes.jpg'),
  },
  'filet-mignon-miel-et-romarin': {
    titre: 'Filet mignon, miel et romarin',
    photo: require('../../assets/photos/filet-mignon.jpg'),
  },
  'mini-rotis-de-poulet-miel-et-thym': {
    titre: 'Mini rôtis de poulet, miel et thym',
    photo: require('../../assets/photos/poulet-miel.jpg'),
  },
  'legumes-rotis-miel-et-romarin': {
    titre: 'Légumes rôtis, miel et romarin',
    photo: require('../../assets/photos/legumes.jpg'),
  },
};
