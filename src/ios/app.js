// Gedeelde staat en kleuren voor de iPhone-versie.
import { createContext, useContext } from 'react';
import { DynamicColorIOS, PlatformColor } from 'react-native';

export const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export const kleur = {
  tint: DynamicColorIOS({ light: '#1F5B4D', dark: '#86D3BF' }),
  // Voor gevulde knoppen met witte letters.
  knop: DynamicColorIOS({ light: '#1F5B4D', dark: '#2C7565' }),
  messing: DynamicColorIOS({ light: '#7D5A10', dark: '#E2BD6B' }),
  markeer: DynamicColorIOS({ light: '#F6E6B4', dark: '#57471B' }),
  inkt: PlatformColor('label'),
  stil: PlatformColor('secondaryLabel'),
  vaag: PlatformColor('tertiaryLabel'),
  lijn: PlatformColor('separator'),
  vlak: PlatformColor('systemBackground'),
  groep: PlatformColor('systemGroupedBackground'),
  cel: PlatformColor('secondarySystemGroupedBackground'),
  druk: PlatformColor('systemGray4'),
  vul: PlatformColor('tertiarySystemFill'),
};

// New York, het leesfont van Apple.
export const SERIF = 'ui-serif';
