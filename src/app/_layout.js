import { useEffect, useMemo, useState } from 'react';
import { Appearance, useColorScheme } from 'react-native';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useOpslag } from '../opslag';
import { AppContext, kleur } from '../ios/app';

export const unstable_settings = { anchor: '(tabs)' };

const THEMA = { systeem: 'unspecified', licht: 'light', donker: 'dark' };

export default function Hoofd() {
  const { staat, klaar, wijzig, wissel } = useOpslag();
  // Een sprong vanuit "Kies een zondag" naar het leesscherm eronder.
  const [sprong, setSprong] = useState(null);
  const donker = useColorScheme() === 'dark';

  useEffect(() => {
    if (klaar) Appearance.setColorScheme(THEMA[staat.thema]);
  }, [klaar, staat.thema]);

  const app = useMemo(() => ({
    staat, wijzig, wissel, sprong, spring: (nr) => setSprong({ nr }),
  }), [staat, wijzig, wissel, sprong]);

  const thema = useMemo(() => {
    const basis = donker ? DarkTheme : DefaultTheme;
    return { ...basis, colors: { ...basis.colors, primary: donker ? '#86D3BF' : '#1F5B4D', background: donker ? '#000000' : '#FFFFFF' } };
  }, [donker]);

  if (!klaar) return null;

  const paneel = { presentation: 'formSheet', sheetGrabberVisible: true };
  return (
    <ThemeProvider value={thema}>
      <AppContext.Provider value={app}>
        <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal', headerTintColor: kleur.tint, headerTitleStyle: { color: kleur.inkt } }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Catechismus' }} />
          <Stack.Screen name="zondag/[nr]" />
          <Stack.Screen name="oefenen/[nr]" />
          <Stack.Screen name="verwijzingen" options={{ ...paneel, title: 'Bijbelteksten', sheetAllowedDetents: [0.5, 1] }} />
          <Stack.Screen name="kies" options={{ ...paneel, title: 'Kies een zondag', sheetAllowedDetents: [0.65, 1] }} />
          <Stack.Screen name="weergave" options={{ ...paneel, title: 'Weergave', sheetAllowedDetents: [0.65, 1] }} />
        </Stack>
      </AppContext.Provider>
    </ThemeProvider>
  );
}
