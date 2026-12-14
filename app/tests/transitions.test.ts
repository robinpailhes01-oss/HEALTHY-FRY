import { DUREE_TRANSITION, transition, type Passage } from '@/logique/transitions';

const PASSAGES: Passage[] = ['tunnel', 'recette', 'offre', 'fondu'];

describe('les transitions entre les écrans', () => {
  it('durent entre 200 et 300 ms', () => {
    expect(DUREE_TRANSITION).toBeGreaterThanOrEqual(200);
    expect(DUREE_TRANSITION).toBeLessThanOrEqual(300);
    for (const p of PASSAGES) expect(transition(p, false).animationDuration).toBe(DUREE_TRANSITION);
  });

  it('sont douces : un fondu dans le tunnel, un fondu qui monte pour la recette', () => {
    expect(transition('tunnel', false).animation).toBe('fade');
    expect(transition('recette', false).animation).toBe('fade_from_bottom');
    expect(transition('offre', false).animation).toBe('slide_from_bottom');
  });

  it('sont coupées quand « Réduire les animations » est actif', () => {
    for (const p of PASSAGES) expect(transition(p, true)).toEqual({ animation: 'none' });
  });
});
