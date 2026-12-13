// Ce que l'app ajoute aux fiches de data/recettes/ en attendant la banque de recettes (session HF-RECETTES) :
// la photo, le titre tel qu'il est écrit dans la maquette, et quels plats comptent comme un dîner.
// PROVISOIRE : dès que les fiches portent « type_repas », c'est lui qui décide (voir logique/recettes.ts).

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

/**
 * Les plats proposés comme dîners, dans l'ordre où la semaine les prend.
 * Les 8 premiers sont ceux de la maquette (ils ont une photo). Les suivants sont des plats salés
 * complets des fiches actuelles, sans photo pour l'instant.
 */
export const DINERS: string[] = [
  'pave-de-saumon-au-citron-et-herbes',
  'mini-tacos-croustillants',
  'filet-de-poulet-citron-et-ail',
  'crevettes-ail-et-paprika',
  'lasagnes-potimarron-et-ricotta-dorees',
  'filet-mignon-miel-et-romarin',
  'mini-rotis-de-poulet-miel-et-thym',
  'legumes-rotis-miel-et-romarin',
  'gnocchis-feta-poulet-et-courgette',
  'bowl-de-legumes-et-pois-chiches-croustillants',
  'pave-de-saumon-miel-et-citron',
  'galettes-de-legumes-verts-et-flocons-d-avoine',
  'legumes-rotis-au-miel-et-herbes',
];
