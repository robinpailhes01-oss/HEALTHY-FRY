/**
 * Ce qui est payant (Robin, 12/12/2026) : le menu de la semaine et la liste de courses.
 * La recette et le mode cuisson restent gratuits.
 *
 * Rien n'est fermé pendant la période de test, ni quand la vente est impossible (pas de clé RevenueCat) :
 * on ne bloque jamais quelqu'un devant un bouton qui ne peut pas le faire payer.
 */
export function semaineFermee({ modeTest, vente, abonne }: { modeTest: boolean; vente: boolean; abonne: boolean }): boolean {
  return !modeTest && vente && !abonne;
}
