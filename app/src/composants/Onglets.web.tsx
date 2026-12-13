// Aperçu web seulement : la barre flottante de la maquette. Sur iPhone, c'est la barre du système (Onglets.tsx).
import { TabList, Tabs, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentProps, ComponentType } from 'react';
import { Pressable, View } from 'react-native';

import { CREME, creme, NUIT, sans } from '@/theme';

import { Calendrier, Livre, Sac } from './Icones';
import { Texte } from './Texte';

type Icone = ComponentType<{ couleur?: string; taille?: number }>;

type BoutonProps = Omit<TabTriggerSlotProps, 'ref'> & Pick<ComponentProps<typeof Pressable>, 'ref'> & { libelle: string; Icone: Icone };

function Bouton({ isFocused, libelle, Icone, ...props }: BoutonProps) {
  return (
    <Pressable
      {...props}
      accessibilityLabel={libelle}
      style={{
        flex: isFocused ? 1 : undefined,
        width: isFocused ? undefined : 72,
        height: 50,
        borderRadius: 25,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: isFocused ? CREME : 'transparent',
      }}>
      <Icone couleur={isFocused ? NUIT : CREME} taille={isFocused ? 22 : 24} />
      {isFocused ? <Texte style={[{ fontSize: 15, color: NUIT }, sans('600')]}>{libelle}</Texte> : null}
    </Pressable>
  );
}

export default function Onglets() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <View
          style={{
            position: 'absolute',
            left: 24,
            right: 24,
            bottom: 16,
            maxWidth: 432,
            marginHorizontal: 'auto',
            height: 64,
            borderRadius: 32,
            padding: 6,
            gap: 4,
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: 'rgba(38,62,46,0.82)',
            borderWidth: 1,
            borderColor: creme(0.16),
            ...({ backdropFilter: 'blur(16px)' } as object),
          }}>
          <TabTrigger name="index" href="/(onglets)" asChild>
            <Bouton libelle="Ma semaine" Icone={Calendrier} />
          </TabTrigger>
          <TabTrigger name="recettes" href="/(onglets)/recettes" asChild>
            <Bouton libelle="Recettes" Icone={Livre} />
          </TabTrigger>
          <TabTrigger name="courses" href="/(onglets)/courses" asChild>
            <Bouton libelle="Courses" Icone={Sac} />
          </TabTrigger>
        </View>
      </TabList>
    </Tabs>
  );
}
