// Le numéro de version des données : la banque de recettes et les photos des plats.
//
// Il est enregistré avec chaque semaine gardée sur le téléphone. Quand l'app est mise à jour avec un numéro
// plus grand, une semaine composée avant et pas encore commencée (aucun plat cuisiné) est recomposée au
// lancement : sans ça, le téléphone garde ses anciens plats et ne profite ni des nouvelles recettes ni des
// nouvelles photos.
//
// À augmenter d'un quand une semaine déjà composée doit être refaite : des plats sortent des menus, ou y entrent
// et méritent d'être vus. Pas pour une simple nouvelle photo : elle est retrouvée par l'identifiant du plat, donc
// elle apparaît toute seule dans la semaine gardée, sans changer les plats ni les courses de la personne.
// Un test (tests/version.test.ts) échoue dès que les données changent, pour qu'on se pose la question.
//
// 1 : la banque de 206 dîners, sans photo (jusqu'au 15/12/2026 au matin).
// 2 : 36 photos de plats (15/12/2026).
//     Le 27/12/2026, 64 photos de plus (100 en tout, une par plat des menus) : le numéro ne bouge pas.
// 3 : 44 dîners végétariens de plus dans les menus (250 dîners en banque), et un tri du gluten plus sévère (27/12/2026).
export const VERSION_DES_DONNEES = 3;
