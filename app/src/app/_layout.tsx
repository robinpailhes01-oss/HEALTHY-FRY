import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';

import { lireReglageAnimations, useAnimationsReduites } from '@/composants/mouvement';
import { demarrerAcces } from '@/etat/acces';
import { relire, useEtat } from '@/etat/magasin';
import { compterOuverture } from '@/etat/mesure';
import { transition } from '@/logique/transitions';
import { CREME, DORE, NUIT } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

const THEME = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: NUIT, card: NUIT, text: CREME, primary: DORE, border: 'transparent' },
};

// Sur iPhone, le texte courant utilise la police du système. Inter ne sert qu'à l'aperçu web.
const POLICES = {
  Newsreader: require('../../assets/polices/Newsreader.ttf'),
  'Newsreader-Italique': require('../../assets/polices/Newsreader-Italique.ttf'),
  ...(Platform.OS === 'web'
    ? {
        Inter_400Regular: require('@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf'),
        Inter_500Medium: require('@expo-google-fonts/inter/500Medium/Inter_500Medium.ttf'),
        Inter_600SemiBold: require('@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf'),
        Inter_700Bold: require('@expo-google-fonts/inter/700Bold/Inter_700Bold.ttf'),
      }
    : {}),
};

export default function Racine() {
  const [polices, erreurPolices] = useFonts(POLICES);
  const pret = useEtat((e) => e.pret);
  const [reglages, setReglages] = useState(false);
  // « Réduire les animations » actif : les écrans changent sans transition.
  const reduit = useAnimationsReduites();

  useEffect(() => {
    // L'abonnement est relu après ce que le téléphone garde, pour ne pas être écrasé.
    relire().then(demarrerAcces);
    compterOuverture();
    lireReglageAnimations().finally(() => setReglages(true));
  }, []);

  const toutEstLa = (polices || !!erreurPolices) && pret && reglages;

  useEffect(() => {
    if (toutEstLa) SplashScreen.hideAsync().catch(() => {});
  }, [toutEstLa]);

  if (!toutEstLa) return <View style={{ flex: 1, backgroundColor: NUIT }} />;

  return (
    <ThemeProvider value={THEME}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: NUIT } }}>
        <Stack.Screen name="index" options={{ animation: 'none' }} />
        <Stack.Screen name="bienvenue" options={transition('fondu', reduit)} />
        <Stack.Screen name="questions/[etape]" options={transition('tunnel', reduit)} />
        <Stack.Screen name="preparation" options={{ ...transition('tunnel', reduit), gestureEnabled: false }} />
        <Stack.Screen name="semaine" options={{ ...transition('tunnel', reduit), gestureEnabled: false }} />
        <Stack.Screen name="offre" options={{ ...transition('offre', reduit), gestureEnabled: false }} />
        <Stack.Screen name="(onglets)" options={{ ...transition('fondu', reduit), gestureEnabled: false }} />
        <Stack.Screen name="reglages/index" options={transition('recette', reduit)} />
        <Stack.Screen name="reglages/[question]" options={transition('recette', reduit)} />
        <Stack.Screen name="recette/[id]" options={transition('recette', reduit)} />
        <Stack.Screen name="cuisson/[id]" options={transition('recette', reduit)} />
        <Stack.Screen
          name="changer"
          options={{
            presentation: 'formSheet',
            sheetAllowedDetents: [0.62, 1],
            sheetGrabberVisible: true,
            sheetCornerRadius: 28,
            contentStyle: { backgroundColor: '#1A3323' },
          }}
        />
      </Stack>
    </ThemeProvider>
  );
}
