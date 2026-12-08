// Wat je bewaart, leert en instelt. Alles blijft op het toestel.
import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isStuk } from './geschriften';
import { VRAGEN } from './tekst';

export const GROOTTES = [17, 19, 21, 24, 28];

const SLEUTEL = 'catechismus-v1';
const BEGIN = { bewaard: [], gekend: [], grootte: 1, thema: 'systeem', verwijzingen: true };

function schoon(ruw) {
  const s = ruw && typeof ruw === 'object' ? ruw : {};
  const isVraag = (n) => VRAGEN.some((v) => v.nr === n);
  const lijst = (x, geldig) => (Array.isArray(x) ? x.filter(geldig) : []);
  return {
    // Vragen zijn bewaard als nummer, artikelen als id zoals 'ngb-3'.
    bewaard: lijst(s.bewaard, (x) => isVraag(x) || isStuk(x)),
    gekend: lijst(s.gekend, isVraag),
    grootte: GROOTTES[s.grootte] ? s.grootte : BEGIN.grootte,
    thema: ['systeem', 'licht', 'donker'].includes(s.thema) ? s.thema : BEGIN.thema,
    verwijzingen: typeof s.verwijzingen === 'boolean' ? s.verwijzingen : BEGIN.verwijzingen,
  };
}

export function useOpslag() {
  const [staat, setStaat] = useState(BEGIN);
  const [klaar, setKlaar] = useState(false);
  useEffect(() => {
    let actief = true;
    (async () => {
      try {
        const tekst = await AsyncStorage.getItem(SLEUTEL);
        if (actief && tekst) setStaat(schoon(JSON.parse(tekst)));
      } catch (e) {
        // Onleesbare opslag: begin met de standaardinstellingen.
      }
      if (actief) setKlaar(true);
    })();
    return () => { actief = false; };
  }, []);
  useEffect(() => {
    if (!klaar) return;
    (async () => {
      try { await AsyncStorage.setItem(SLEUTEL, JSON.stringify(staat)); } catch (e) { /* app blijft werken */ }
    })();
  }, [staat, klaar]);
  const wijzig = useCallback((deel) => setStaat((s) => ({ ...s, ...deel })), []);
  const wissel = useCallback((lijst, nr) => setStaat((s) => ({
    ...s, [lijst]: s[lijst].includes(nr) ? s[lijst].filter((n) => n !== nr) : [...s[lijst], nr],
  })), []);
  return { staat, klaar, wijzig, wissel };
}
