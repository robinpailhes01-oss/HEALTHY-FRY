// Le numéro de version des données : la banque de recettes et les photos des plats.
//
// Il est enregistré avec chaque semaine gardée sur le téléphone. Quand l'app est mise à jour avec un numéro
// plus grand, une semaine composée avant et pas encore commencée (aucun plat cuisiné) est recomposée au
// lancement : sans ça, le téléphone garde ses anciens plats et ne profite ni des nouvelles recettes ni des
// nouvelles photos.
//
// À augmenter d'un à chaque fois que la banque ou les photos changent. Un test (tests/version.test.ts) échoue
// si les données changent sans que ce numéro bouge.
//
// 1 : la banque de 206 dîners, sans photo (jusqu'au 15/12/2026 au matin).
// 2 : 36 photos de plats (15/12/2026).
export const VERSION_DES_DONNEES = 2;
