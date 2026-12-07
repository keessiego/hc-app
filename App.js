// Heidelbergse Catechismus, eerste versie met zondag 1, 2 en 3.
// Eén bestand: plak dit in App.js op snack.expo.dev.
//
// Inhoud:  1. Tekst   2. Vormgeving   3. Opslag   4. Bouwstenen
//          5. Schermen   6. App en navigatie

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo, Animated, BackHandler, Easing, FlatList, Keyboard, PanResponder, Platform,
  Pressable, ScrollView, Share, StatusBar, StyleSheet, Switch, Text, TextInput, View,
  useColorScheme, useWindowDimensions,
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg, { Path, Circle } from 'react-native-svg';

/* ------------------------------------------------------------------ */
/* 1. Tekst                                                            */
/* {a} in een antwoord is een verwijzing; de teksten staan in `refs`.  */
/* Nieuwe zondagen toevoegen: zet ze hieronder, de rest volgt vanzelf. */
/* ------------------------------------------------------------------ */

const ZONDAGEN = [
  {
    nr: 1,
    deel: 'Inleiding',
    vragen: [
      {
        nr: 1,
        vraag: 'Wat is uw enige troost, beide in het leven en sterven?',
        antwoord:
          'Dat ik met lichaam en ziel, beide in het leven en sterven{a}, niet mijn{b}, maar mijns getrouwen Zaligmakers Jezus Christus eigen ben{c}, Die met Zijn dierbaar bloed voor al mijn zonden volkomenlijk betaald{d} en mij uit alle heerschappij des duivels verlost heeft{e}, en alzo bewaart{f}, dat zonder den wil mijns hemelsen Vaders geen haar van mijn hoofd vallen kan{g}, ja ook, dat mij alle ding tot mijn zaligheid dienen moet{h}; waarom Hij mij ook door Zijn Heiligen Geest van het eeuwige leven verzekert{i}, en Hem voortaan te leven van harte willig en bereid maakt{k}.',
        refs: {
          a: 'Rom. 14:8',
          b: '1 Kor. 6:19',
          c: '1 Kor. 3:23; Tit. 2:14',
          d: '1 Petr. 1:18, 19; 1 Joh. 1:7; 1 Joh. 2:2, 12',
          e: 'Hebr. 2:14; 1 Joh. 3:8; Joh. 8:34, 35, 36',
          f: 'Joh. 6:39; Joh. 10:28; 2 Thess. 3:3; 1 Petr. 1:5',
          g: 'Matth. 10:30; Luk. 21:18',
          h: 'Rom. 8:28',
          i: '2 Kor. 1:22; 2 Kor. 5:5; Ef. 1:14; Rom. 8:16',
          k: 'Rom. 8:14; 1 Joh. 3:3',
        },
      },
      {
        nr: 2,
        vraag: 'Hoeveel stukken zijn u nodig te weten, opdat gij in dezen troost zaliglijk leven en sterven moogt?',
        antwoord:
          'Drie stukken{a}. Ten eerste: hoe groot mijn zonden en ellende zijn{b}. Ten andere: hoe ik van al mijn zonden en ellende verlost worde{c}. En ten derde: hoe ik Gode voor zulke verlossing zal dankbaar zijn{d}.',
        refs: {
          a: 'Luk. 24:47; 1 Kor. 6:11; Tit. 3:3-7',
          b: 'Joh. 9:41; Joh. 15:22',
          c: 'Joh. 17:3; Hand. 4:12; Hand. 10:43',
          d: 'Ef. 5:10; Ps. 50:14; Matth. 5:16; 1 Petr. 2:12; Rom. 6:13; 2 Tim. 2:15',
        },
      },
    ],
  },
  {
    nr: 2,
    deel: 'Het eerste deel: van des mensen ellende',
    vragen: [
      { nr: 3, vraag: 'Waaruit kent gij uw ellende?', antwoord: 'Uit de wet Gods{a}.', refs: { a: 'Rom. 3:20' } },
      {
        nr: 4,
        vraag: 'Wat eist de wet Gods van ons?',
        antwoord:
          'Dat leert ons Christus in een hoofdsom, Matth. 22:37-40: Gij zult liefhebben den Heere, uw God, met geheel uw hart, en met geheel uw ziel, en met geheel uw verstand, en met geheel uw kracht{a}. Dit is het eerste en het grote gebod. En het tweede, aan dit gelijk, is: Gij zult uw naaste liefhebben als uzelven. Aan deze twee geboden hangt de ganse Wet en de Profeten.',
        refs: { a: 'Deut. 6:5; Lev. 19:18; Mark. 12:30; Luk. 10:27' },
      },
      {
        nr: 5,
        vraag: 'Kunt gij dit alles volkomenlijk houden?',
        antwoord: 'Neen ik{a}; want ik ben van nature geneigd God en mijn naaste te haten{b}.',
        refs: {
          a: 'Rom. 3:10, 20, 23; 1 Joh. 1:8, 10',
          b: 'Rom. 8:7; Ef. 2:3; Tit. 3:3; Gen. 6:5; Gen. 8:21; Jer. 17:9; Rom. 7:23',
        },
      },
    ],
  },
  {
    nr: 3,
    deel: 'Het eerste deel: van des mensen ellende',
    vragen: [
      {
        nr: 6,
        vraag: 'Heeft dan God den mens alzo boos en verkeerd geschapen?',
        antwoord:
          'Neen Hij; maar God heeft den mens goed{a} en naar Zijn evenbeeld geschapen{b}, dat is in ware gerechtigheid en heiligheid, opdat hij God zijn Schepper recht kennen, Hem van harte liefhebben en met Hem in de eeuwige zaligheid leven zou, om Hem te loven en te prijzen{c}.',
        refs: { a: 'Gen. 1:31', b: 'Gen. 1:26, 27', c: '2 Kor. 3:18; Kol. 3:10; Ef. 4:24' },
      },
      {
        nr: 7,
        vraag: 'Vanwaar komt dan zulke verdorven aard des mensen?',
        antwoord:
          'Uit den val en de ongehoorzaamheid onzer eerste voorouders, Adam en Eva, in het paradijs{a}, waar onze natuur alzo is verdorven geworden, dat wij allen in zonden ontvangen en geboren worden{b}.',
        refs: { a: 'Gen. 3; Rom. 5:12, 18, 19', b: 'Ps. 51:7; Gen. 5:3' },
      },
      {
        nr: 8,
        vraag: 'Maar zijn wij alzo verdorven, dat wij ganselijk onbekwaam zijn tot enig goed en geneigd tot alle kwaad?',
        antwoord: 'Ja wij{a}; tenzij dan dat wij door den Geest Gods wedergeboren worden{b}.',
        refs: {
          a: 'Gen. 8:21; Gen. 6:5; Job 14:4; Job 15:14, 16, 35; Joh. 3:6; Jes. 53:6',
          b: 'Joh. 3:3, 5; 1 Kor. 12:3; 2 Kor. 3:5',
        },
      },
    ],
  },
];

const TOTAAL_ZONDAGEN = 52;
const VRAGEN = ZONDAGEN.flatMap((z) => z.vragen.map((v) => ({ ...v, zondag: z.nr })));
const DELEN = ZONDAGEN.reduce((uit, z) => {
  const laatste = uit[uit.length - 1];
  if (laatste && laatste.titel === z.deel) laatste.zondagen.push(z);
  else uit.push({ titel: z.deel, zondagen: [z] });
  return uit;
}, []);

const zonderRefs = (tekst) => tekst.replace(/\{[a-z]\}/g, '');
const plat = (tekst) => tekst.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const vraagBereik = (z) => {
  const eerste = z.vragen[0].nr;
  const laatste = z.vragen[z.vragen.length - 1].nr;
  if (eerste === laatste) return `Vraag ${eerste}`;
  return `Vraag ${eerste} ${laatste - eerste === 1 ? 'en' : 't/m'} ${laatste}`;
};

/* ------------------------------------------------------------------ */
/* 2. Vormgeving: witkalk, bordgroen en messing, naar het psalmbord    */
/* ------------------------------------------------------------------ */

const LICHT = {
  donker: false, vlak: '#FFFFFF', zacht: '#EDF1EF', lijn: '#D5DDD9', inkt: '#14201D', stil: '#56655F',
  accent: '#1F4A40', opAccent: '#FFFFFF', messing: '#7D5A10', markeer: '#F4E3B0',
  bord: '#1C3A33', bordRand: '#122822', rail: '#2E5047', bordTekst: '#EAF1EE', plaat: '#F7F8F4', plaatInkt: '#14201D',
};
const DONKER = {
  donker: true, vlak: '#0E1614', zacht: '#1A2522', lijn: '#2B3935', inkt: '#E8EEEB', stil: '#9DADA7',
  accent: '#A9D3C6', opAccent: '#0E1F1A', messing: '#DDB765', markeer: '#57471B',
  bord: '#18322C', bordRand: '#27473F', rail: '#2A4B42', bordTekst: '#EAF1EE', plaat: '#E9ECE5', plaatInkt: '#14201D',
};
const LETTER = Platform.select({ ios: 'Iowan Old Style', android: 'serif', default: 'Iowan Old Style, Palatino, Georgia, serif' });
const GROOTTES = [17, 19, 21, 24, 28];

/* ------------------------------------------------------------------ */
/* 3. Opslag: alles blijft op het toestel                              */
/* ------------------------------------------------------------------ */

const SLEUTEL = 'catechismus-v1';
const BEGIN = { bewaard: [], gekend: [], laatst: 1, grootte: 1, thema: 'systeem', verwijzingen: true };

function schoon(ruw) {
  const s = ruw && typeof ruw === 'object' ? ruw : {};
  const nummers = (x) => (Array.isArray(x) ? x.filter((n) => VRAGEN.some((v) => v.nr === n)) : []);
  return {
    bewaard: nummers(s.bewaard),
    gekend: nummers(s.gekend),
    laatst: ZONDAGEN.some((z) => z.nr === s.laatst) ? s.laatst : BEGIN.laatst,
    grootte: GROOTTES[s.grootte] ? s.grootte : BEGIN.grootte,
    thema: ['systeem', 'licht', 'donker'].includes(s.thema) ? s.thema : BEGIN.thema,
    verwijzingen: typeof s.verwijzingen === 'boolean' ? s.verwijzingen : BEGIN.verwijzingen,
  };
}

function useOpslag() {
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

const AppContext = createContext(null);
const useApp = () => useContext(AppContext);

/* ------------------------------------------------------------------ */
/* 4. Bouwstenen                                                       */
/* ------------------------------------------------------------------ */

const PADEN = {
  boek: 'M12 6.5C10 5 7 4.5 3.5 4.8v13.4c3.5-.3 6.5.2 8.5 1.7 2-1.5 5-2 8.5-1.7V4.8C17 4.5 14 5 12 6.5zM12 6.5v13.4',
  leren: 'M4 5h16v11H4zM8 20h8M12 16v4M8 9h8M8 12h4',
  zoek: 'M16 16l4.5 4.5',
  bewaar: 'M6.5 4h11v16.5L12 16.5l-5.5 4z',
  terug: 'M14.5 5l-7 7 7 7',
  verder: 'M9.5 5l7 7-7 7',
  omlaag: 'M6 9.5l6 6 6-6',
  deel: 'M12 15V3.5M8 7l4-3.5L16 7M7 10.5H5V20.5h14V10.5h-2',
  vink: 'M5 12.5l4.5 4.5L19 7.5',
  kruis: 'M6 6l12 12M18 6L6 18',
};

function Icoon({ naam, kleur, maat = 24, vol = false, dikte = 1.8 }) {
  return (
    <Svg width={maat} height={maat} viewBox="0 0 24 24" fill="none">
      {naam === 'zoek' && <Circle cx="10.5" cy="10.5" r="6.5" stroke={kleur} strokeWidth={dikte} />}
      <Path d={PADEN[naam]} stroke={kleur} strokeWidth={dikte} strokeLinecap="round" strokeLinejoin="round" fill={vol ? kleur : 'none'} />
    </Svg>
  );
}

function IconKnop({ naam, label, onPress, vol, kleur, uit, gekozen }) {
  const { c } = useApp();
  return (
    <Pressable
      onPress={onPress} disabled={uit} accessibilityRole="button" accessibilityLabel={label}
      accessibilityState={{ disabled: !!uit, selected: !!gekozen }}
      style={({ pressed }) => [s.iconKnop, { opacity: uit ? 0.3 : pressed ? 0.5 : 1 }]}>
      <Icoon naam={naam} kleur={kleur || c.accent} vol={vol} />
    </Pressable>
  );
}

function LetterKnop() {
  const { c, openWeergave } = useApp();
  return (
    <Pressable onPress={openWeergave} accessibilityRole="button" accessibilityLabel="Weergave aanpassen"
      style={({ pressed }) => [s.iconKnop, { opacity: pressed ? 0.5 : 1 }]}>
      <Text maxFontSizeMultiplier={1.2} style={{ fontFamily: LETTER, fontSize: 22, color: c.accent }}>Aa</Text>
    </Pressable>
  );
}

function Knop({ tekst, onPress, stil, icoon }) {
  const { c } = useApp();
  const kleur = stil ? c.accent : c.opAccent;
  return (
    <Pressable onPress={onPress} accessibilityRole="button"
      style={({ pressed }) => [s.knop, { backgroundColor: stil ? c.zacht : c.accent, opacity: pressed ? 0.75 : 1 }]}>
      {icoon && <Icoon naam={icoon} kleur={kleur} maat={20} dikte={2.2} />}
      <Text style={[s.knopTekst, { color: kleur }]}>{tekst}</Text>
    </Pressable>
  );
}

function Keuze({ opties, waarde, onKies, label }) {
  const { c } = useApp();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={[s.keuze, { backgroundColor: c.zacht }]}>
      {opties.map(([id, tekst]) => {
        const aan = id === waarde;
        return (
          <Pressable key={id} onPress={() => onKies(id)} accessibilityRole="radio" accessibilityState={{ checked: aan }}
            style={[s.keuzeDeel, aan && { backgroundColor: c.accent }]}>
            <Text numberOfLines={1} maxFontSizeMultiplier={1.2}
              style={{ fontSize: 15, fontWeight: aan ? '600' : '400', color: aan ? c.opAccent : c.inkt }}>{tekst}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function GroteKop({ titel }) {
  const { c } = useApp();
  return (
    <View style={s.groteKop}>
      <Text accessibilityRole="header" style={[s.titel, { color: c.inkt }]}>{titel}</Text>
      <LetterKnop />
    </View>
  );
}

function VraagRij({ vraag, onPress, rechts, onder }) {
  const { c } = useApp();
  return (
    <Pressable onPress={onPress} accessibilityRole="button"
      style={({ pressed }) => [s.rij, { borderBottomColor: c.lijn, backgroundColor: pressed ? c.zacht : 'transparent' }]}>
      <Text maxFontSizeMultiplier={1.3} style={[s.rijNummer, { color: c.messing }]}>{vraag.nr}</Text>
      <View style={s.vul}>
        <Text style={[s.rijTekst, { color: c.inkt }]}>{vraag.vraag}</Text>
        {onder}
      </View>
      {rechts}
    </Pressable>
  );
}

// Antwoord met aantikbare verwijzingsletters.
function Antwoord({ vraag, grootte, onRef }) {
  const { c, staat } = useApp();
  return (
    <Text style={{ fontFamily: LETTER, fontSize: grootte, lineHeight: Math.round(grootte * 1.58), color: c.inkt }}>
      {vraag.antwoord.split(/(\{[a-z]\})/).map((stuk, i) => {
        const m = stuk.match(/^\{([a-z])\}$/);
        if (!m) return stuk;
        if (!staat.verwijzingen) return null;
        return (
          <Text key={i} onPress={() => onRef(vraag, m[1])} accessibilityRole="link" suppressHighlighting
            style={{ fontSize: Math.round(grootte * 0.78), fontWeight: '700', color: c.messing }}>
            {` ${m[1]} `}
          </Text>
        );
      })}
    </Text>
  );
}

// Paneel dat van onderen inschuift.
function Paneel({ titel, onSluit, sluitRef, children }) {
  const { c, stilstand } = useApp();
  const { height } = useWindowDimensions();
  const rand = useSafeAreaInsets();
  const t = useRef(new Animated.Value(0)).current;
  const dicht = useRef(false);
  const sluit = useCallback(() => {
    if (dicht.current) return;
    dicht.current = true;
    Animated.timing(t, { toValue: 0, duration: stilstand ? 0 : 200, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(onSluit);
  }, [onSluit, stilstand, t]);
  useEffect(() => {
    Keyboard.dismiss();
    Animated.timing(t, { toValue: 1, duration: stilstand ? 0 : 280, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [stilstand, t]);
  useEffect(() => {
    sluitRef.current = sluit;
    return () => { if (sluitRef.current === sluit) sluitRef.current = null; };
  }, [sluit, sluitRef]);
  return (
    <View style={StyleSheet.absoluteFill} accessibilityViewIsModal onAccessibilityEscape={sluit}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#000000', opacity: t.interpolate({ inputRange: [0, 1], outputRange: [0, 0.45] }) }]} />
      <Pressable style={s.vul} onPress={sluit} accessibilityRole="button" accessibilityLabel="Sluiten" />
      <Animated.View style={[s.paneel, {
        backgroundColor: c.vlak, borderColor: c.lijn, borderTopWidth: c.donker ? 1 : 0, maxHeight: height * 0.8, paddingBottom: rand.bottom + 20,
        transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [height * 0.8, 0] }) }],
      }]}>
        <View style={s.paneelKop}>
          <Text accessibilityRole="header" style={[s.paneelTitel, { color: c.inkt }]}>{titel}</Text>
          <IconKnop naam="kruis" label="Sluiten" onPress={sluit} />
        </View>
        <ScrollView contentContainerStyle={s.paneelInhoud}>
          {typeof children === 'function' ? children(sluit) : children}
        </ScrollView>
      </Animated.View>
    </View>
  );
}

// Scherm dat van rechts inschuift; terug met de knop of een veeg vanaf de linkerrand.
function Laag({ onWeg, sluitRef, children }) {
  const { c, stilstand } = useApp();
  const { width } = useWindowDimensions();
  const x = useRef(new Animated.Value(width)).current;
  const dicht = useRef(false);
  const terug = useCallback(() => {
    if (dicht.current) return;
    dicht.current = true;
    Animated.timing(x, { toValue: width, duration: stilstand ? 0 : 220, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(onWeg);
  }, [onWeg, stilstand, width, x]);
  useEffect(() => {
    Keyboard.dismiss();
    Animated.timing(x, { toValue: 0, duration: stilstand ? 0 : 300, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [stilstand, x]);
  useEffect(() => {
    sluitRef.current = terug;
    return () => { if (sluitRef.current === terug) sluitRef.current = null; };
  }, [terug, sluitRef]);
  const veeg = useMemo(() => {
    const veerTerug = () => Animated.spring(x, { toValue: 0, bounciness: 0, useNativeDriver: true }).start();
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, g) => x.setValue(Math.max(0, g.dx)),
      onPanResponderRelease: (_, g) => (g.dx > width * 0.35 || (g.dx > 20 && g.vx > 0.5) ? terug() : veerTerug()),
      onPanResponderTerminate: veerTerug,
    });
  }, [terug, width, x]);
  return (
    <Animated.View onAccessibilityEscape={terug}
      style={[StyleSheet.absoluteFill, { backgroundColor: c.vlak, transform: [{ translateX: x }] }]}>
      {children(terug)}
      <View {...veeg.panHandlers} style={s.veegrand} accessible={false} />
    </Animated.View>
  );
}

function LaagKop({ terug, midden, rechts }) {
  const { c } = useApp();
  const rand = useSafeAreaInsets();
  return (
    <View style={[s.laagKop, { paddingTop: rand.top, borderBottomColor: c.lijn }]}>
      <View style={s.kopZij}><IconKnop naam="terug" label="Terug" onPress={terug} /></View>
      <View style={s.kopMidden}>{midden}</View>
      <View style={[s.kopZij, { alignItems: 'flex-end' }]}>{rechts}</View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Schermen                                                         */
/* ------------------------------------------------------------------ */

function Plaatjes({ nummers }) {
  const { c } = useApp();
  return (
    <View style={s.plaatjes}>
      {nummers.map((n) => (
        <View key={n} style={[s.plaat, { backgroundColor: c.plaat }]}>
          <Text allowFontScaling={false} style={[s.plaatTekst, { color: c.plaatInkt }]}>{n}</Text>
        </View>
      ))}
    </View>
  );
}

function Psalmbord({ zondag, onPress }) {
  const { c } = useApp();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Verder lezen, zondag ${zondag.nr}, ${vraagBereik(zondag)}`}
      style={({ pressed }) => [s.bord, { backgroundColor: c.bord, borderColor: c.bordRand, transform: [{ scale: pressed ? 0.985 : 1 }] }]}>
      <View style={[s.rail, { borderBottomColor: c.rail }]}>
        <Text maxFontSizeMultiplier={1.2} style={[s.railTekst, { color: c.bordTekst }]}>Zondag</Text>
        <Plaatjes nummers={[zondag.nr]} />
      </View>
      <View style={[s.rail, { borderBottomColor: c.rail }]}>
        <Text maxFontSizeMultiplier={1.2} style={[s.railTekst, { color: c.bordTekst }]}>Vraag</Text>
        <Plaatjes nummers={zondag.vragen.map((v) => v.nr)} />
      </View>
      <View style={s.bordOnder}>
        <Text style={{ color: c.bordTekst, fontSize: 17, fontWeight: '600' }}>Verder lezen</Text>
        <Icoon naam="verder" kleur={c.bordTekst} maat={20} />
      </View>
    </Pressable>
  );
}

function ZondagenScherm() {
  const { c, staat, lees } = useApp();
  const huidig = ZONDAGEN.find((z) => z.nr === staat.laatst) || ZONDAGEN[0];
  return (
    <ScrollView contentContainerStyle={s.inhoud}>
      <GroteKop titel="Heidelbergse Catechismus" />
      <View style={s.marge}><Psalmbord zondag={huidig} onPress={() => lees(huidig.nr)} /></View>
      {DELEN.map((d) => (
        <View key={d.titel}>
          <Text accessibilityRole="header" style={[s.sectie, { color: c.stil }]}>{d.titel}</Text>
          {d.zondagen.map((z) => (
            <Pressable key={z.nr} onPress={() => lees(z.nr)} accessibilityRole="button"
              style={({ pressed }) => [s.rij, { borderBottomColor: c.lijn, backgroundColor: pressed ? c.zacht : 'transparent' }]}>
              <View style={s.vul}>
                <Text style={[s.zondagTitel, { color: c.inkt }]}>Zondag {z.nr}</Text>
                <Text numberOfLines={2} style={[s.onderregel, { color: c.stil }]}>{z.vragen[0].vraag}</Text>
              </View>
              <Text style={{ color: c.stil, fontSize: 15 }}>{vraagBereik(z)}</Text>
            </Pressable>
          ))}
        </View>
      ))}
      {ZONDAGEN.length < TOTAAL_ZONDAGEN && (
        <Text style={[s.voetnoot, { color: c.stil }]}>Dit is een testversie. Zondag {ZONDAGEN.length + 1} t/m {TOTAAL_ZONDAGEN} volgen later.</Text>
      )}
    </ScrollView>
  );
}

function LerenScherm() {
  const { c, staat, oefen } = useApp();
  const aantal = staat.gekend.length;
  const volgende = VRAGEN.find((v) => !staat.gekend.includes(v.nr));
  return (
    <ScrollView contentContainerStyle={s.inhoud}>
      <GroteKop titel="Uit het hoofd leren" />
      <View style={s.marge}>
        <Text style={{ color: c.inkt, fontSize: 17 }}>Je kent {aantal} van de {VRAGEN.length} antwoorden.</Text>
        <View style={[s.balk, { backgroundColor: c.zacht }]}>
          <View style={{ width: `${(aantal / VRAGEN.length) * 100}%`, height: 8, borderRadius: 4, backgroundColor: c.messing }} />
        </View>
        {volgende
          ? <Knop tekst={`Oefen vraag ${volgende.nr}`} onPress={() => oefen(volgende.nr)} />
          : <Knop stil tekst="Herhaal vanaf vraag 1" onPress={() => oefen(VRAGEN[0].nr)} />}
      </View>
      {ZONDAGEN.map((z) => (
        <View key={z.nr}>
          <Text accessibilityRole="header" style={[s.sectie, { color: c.stil }]}>Zondag {z.nr}</Text>
          {z.vragen.map((v) => (
            <VraagRij key={v.nr} vraag={v} onPress={() => oefen(v.nr)}
              rechts={staat.gekend.includes(v.nr)
                ? <View accessible accessibilityLabel="Gekend"><Icoon naam="vink" kleur={c.messing} dikte={2.4} /></View>
                : <Icoon naam="verder" kleur={c.stil} maat={18} />} />
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

function Fragment({ tekst, term }) {
  const { c } = useApp();
  const plek = plat(tekst).indexOf(term);
  const stijl = [s.onderregel, { color: c.stil }];
  if (!term || plek < 0) return <Text numberOfLines={2} style={stijl}>{tekst}</Text>;
  const begin = plek > 40 ? tekst.indexOf(' ', plek - 35) + 1 : 0;
  return (
    <Text numberOfLines={3} style={stijl}>
      {begin > 0 ? '… ' : ''}{tekst.slice(begin, plek)}
      <Text style={{ backgroundColor: c.markeer, color: c.inkt }}>{tekst.slice(plek, plek + term.length)}</Text>
      {tekst.slice(plek + term.length)}
    </Text>
  );
}

function ZoekScherm() {
  const { c, lees } = useApp();
  const [invoer, setInvoer] = useState('');
  const term = plat(invoer.trim());
  const uitslag = useMemo(() => {
    if (!term) return [];
    const zondag = term.match(/^zondag\s*(\d+)$/);
    if (zondag) return VRAGEN.filter((v) => v.zondag === Number(zondag[1]));
    const nummer = term.match(/^(?:vraag\s*)?(\d+)$/);
    if (nummer) return VRAGEN.filter((v) => v.nr === Number(nummer[1]));
    return VRAGEN.filter((v) => plat(`${v.vraag} ${zonderRefs(v.antwoord)}`).includes(term)
      || Object.values(v.refs).some((r) => plat(r).includes(term)));
  }, [term]);
  return (
    <ScrollView contentContainerStyle={s.inhoud} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
      <GroteKop titel="Zoeken" />
      <View style={s.marge}>
        <View style={[s.zoekveld, { backgroundColor: c.zacht }]}>
          <Icoon naam="zoek" kleur={c.stil} maat={20} />
          <TextInput value={invoer} onChangeText={setInvoer} placeholder="Woord, vraag of bijbeltekst" placeholderTextColor={c.stil}
            accessibilityLabel="Zoek in de catechismus" autoCorrect={false} autoCapitalize="none" returnKeyType="search"
            keyboardAppearance={c.donker ? 'dark' : 'light'} style={[s.zoekInvoer, { color: c.inkt }]} />
          {invoer !== '' && <IconKnop naam="kruis" label="Wis zoekopdracht" kleur={c.stil} onPress={() => setInvoer('')} />}
        </View>
        {!term && (
          <View style={s.voorbeelden}>
            {['troost', 'wet', 'zondag 3', 'Rom.'].map((w) => (
              <Pressable key={w} onPress={() => setInvoer(w)} accessibilityRole="button" accessibilityLabel={`Zoek ${w}`}
                style={({ pressed }) => [s.voorbeeld, { borderColor: c.lijn, opacity: pressed ? 0.5 : 1 }]}>
                <Text style={{ color: c.accent, fontSize: 16 }}>{w}</Text>
              </Pressable>
            ))}
          </View>
        )}
        {term !== '' && (
          <Text accessibilityLiveRegion="polite" style={{ color: c.stil, fontSize: 15, marginTop: 16 }}>
            {uitslag.length === 0 ? `Niets gevonden voor “${invoer.trim()}”. Probeer een korter woord.`
              : uitslag.length === 1 ? '1 vraag gevonden' : `${uitslag.length} vragen gevonden`}
          </Text>
        )}
      </View>
      {uitslag.map((v) => (
        <VraagRij key={v.nr} vraag={v} onPress={() => lees(v.zondag, v.nr)} onder={<Fragment tekst={zonderRefs(v.antwoord)} term={term} />} />
      ))}
    </ScrollView>
  );
}

function BewaardScherm() {
  const { c, staat, lees, wissel, kiesTab } = useApp();
  const lijst = VRAGEN.filter((v) => staat.bewaard.includes(v.nr));
  return (
    <ScrollView contentContainerStyle={s.inhoud}>
      <GroteKop titel="Bewaard" />
      {lijst.length === 0 ? (
        <View style={s.marge}>
          <Text style={{ color: c.inkt, fontSize: 17, lineHeight: 25, marginBottom: 20 }}>
            Tik bij een vraag op het lint om die hier terug te vinden.
          </Text>
          <Knop stil tekst="Naar de zondagen" onPress={() => kiesTab('zondagen')} />
        </View>
      ) : lijst.map((v) => (
        <VraagRij key={v.nr} vraag={v} onPress={() => lees(v.zondag, v.nr)}
          onder={<Text style={[s.onderregel, { color: c.stil }]}>Zondag {v.zondag}</Text>}
          rechts={<IconKnop naam="bewaar" vol gekozen label={`Vraag ${v.nr} niet meer bewaren`} kleur={c.messing} onPress={() => wissel('bewaard', v.nr)} />} />
      ))}
    </ScrollView>
  );
}

function ZondagPagina({ zondag, breedte, doel, onRef, onZondag }) {
  const { c, staat, wissel, oefen } = useApp();
  const rand = useSafeAreaInsets();
  const rol = useRef(null);
  const gesprongen = useRef(false);
  const grootte = GROOTTES[staat.grootte];
  const volgende = ZONDAGEN.find((z) => z.nr === zondag.nr + 1);
  const deel = (v) => {
    Share.share({ message: `Vraag ${v.nr}. ${v.vraag}\n\n${zonderRefs(v.antwoord)}\n\nHeidelbergse Catechismus, zondag ${zondag.nr}` }).catch(() => {});
  };
  return (
    <ScrollView ref={rol} style={{ width: breedte }} contentContainerStyle={[s.pagina, { paddingBottom: rand.bottom + 40 }]}>
      <Text style={{ color: c.stil, fontSize: 15 }}>{zondag.deel}</Text>
      {zondag.vragen.map((v) => {
        const bewaard = staat.bewaard.includes(v.nr);
        return (
          <View key={v.nr} style={s.vraagBlok}
            onLayout={(e) => {
              if (v.nr !== doel || gesprongen.current) return;
              gesprongen.current = true;
              const y = e.nativeEvent.layout.y;
              if (v.nr === zondag.vragen[0].nr) return;
              // Even wachten tot de hele pagina is opgemaakt.
              setTimeout(() => { if (rol.current) rol.current.scrollTo({ y: Math.max(0, y - 4), animated: false }); }, 60);
            }}>
            <Text style={{ color: c.messing, fontFamily: LETTER, fontSize: 17, fontWeight: '700' }}>Vraag {v.nr}</Text>
            <Text accessibilityRole="header" style={{ fontFamily: LETTER, fontWeight: '700', fontSize: grootte + 3, lineHeight: Math.round((grootte + 3) * 1.35), color: c.inkt, marginTop: 4, marginBottom: 12 }}>
              {v.vraag}
            </Text>
            <Antwoord vraag={v} grootte={grootte} onRef={onRef} />
            <View style={s.acties}>
              <Pressable onPress={() => oefen(v.nr)} accessibilityRole="button" accessibilityLabel={`Oefen vraag ${v.nr}`}
                style={({ pressed }) => [s.oefenKnop, { backgroundColor: c.zacht, opacity: pressed ? 0.6 : 1 }]}>
                <Text style={{ color: c.accent, fontSize: 16, fontWeight: '600' }}>Oefenen</Text>
              </Pressable>
              <View style={s.vul} />
              <IconKnop naam="deel" label={`Deel vraag ${v.nr}`} onPress={() => deel(v)} />
              <IconKnop naam="bewaar" vol={bewaard} gekozen={bewaard} kleur={bewaard ? c.messing : c.accent}
                label={bewaard ? `Vraag ${v.nr} niet meer bewaren` : `Bewaar vraag ${v.nr}`} onPress={() => wissel('bewaard', v.nr)} />
            </View>
          </View>
        );
      })}
      {volgende && <View style={{ marginTop: 36 }}><Knop stil tekst={`Naar zondag ${volgende.nr}`} onPress={() => onZondag(volgende.nr)} /></View>}
    </ScrollView>
  );
}

function LeesScherm({ zondag, vraag, terug }) {
  const { c, wijzig, openRef, openSprong } = useApp();
  const { width } = useWindowDimensions();
  const start = Math.max(0, ZONDAGEN.findIndex((z) => z.nr === zondag));
  const [plek, setPlek] = useState(start);
  const plekRef = useRef(start);
  const lijst = useRef(null);
  const meld = useCallback((i) => {
    const n = Math.min(ZONDAGEN.length - 1, Math.max(0, i));
    plekRef.current = n;
    setPlek(n);
    wijzig({ laatst: ZONDAGEN[n].nr });
  }, [wijzig]);
  useEffect(() => { wijzig({ laatst: ZONDAGEN[start].nr }); }, [start, wijzig]);
  // Houd dezelfde zondag in beeld als het toestel draait.
  useEffect(() => {
    if (lijst.current) lijst.current.scrollToOffset({ offset: plekRef.current * width, animated: false });
  }, [width]);
  const ga = (nr) => {
    const i = ZONDAGEN.findIndex((z) => z.nr === nr);
    if (i < 0 || !lijst.current) return;
    lijst.current.scrollToOffset({ offset: i * width, animated: Math.abs(i - plekRef.current) === 1 });
    meld(i);
  };
  const huidig = ZONDAGEN[plek];
  return (
    <View style={s.vul}>
      <LaagKop terug={terug} rechts={<LetterKnop />} midden={
        <Pressable onPress={() => openSprong(huidig.nr, ga)} accessibilityRole="button" accessibilityLabel={`Zondag ${huidig.nr}, kies een andere zondag`}
          style={({ pressed }) => [s.kopKnop, { opacity: pressed ? 0.5 : 1 }]}>
          <Text maxFontSizeMultiplier={1.2} style={[s.kopTekst, { color: c.inkt }]}>Zondag {huidig.nr}</Text>
          <Icoon naam="omlaag" kleur={c.stil} maat={18} />
        </Pressable>} />
      <FlatList ref={lijst} data={ZONDAGEN} horizontal pagingEnabled showsHorizontalScrollIndicator={false}
        style={s.vul} keyExtractor={(z) => String(z.nr)} initialScrollIndex={start} initialNumToRender={1} windowSize={3}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        onMomentumScrollEnd={(e) => meld(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => (
          <ZondagPagina zondag={item} breedte={width} doel={item.nr === zondag ? vraag : undefined} onRef={openRef} onZondag={ga} />
        )} />
    </View>
  );
}

const STANDEN = [['lezen', 'Lezen'], ['gaten', 'Gaten'], ['letters', 'Letters'], ['leeg', 'Leeg']];

function OefenTekst({ tekst, stand, grootte }) {
  const { c } = useApp();
  const [open, setOpen] = useState([]);
  const verborgen = Platform.OS === 'android'
    ? { color: 'transparent', backgroundColor: c.lijn }
    : { color: 'transparent', textDecorationLine: 'underline', textDecorationColor: c.stil };
  let teller = 0;
  return (
    <Text style={{ fontFamily: LETTER, fontSize: grootte, lineHeight: Math.round(grootte * 1.7), color: c.inkt }}>
      {tekst.split(/([\p{L}\d]+)/u).map((stuk, i) => {
        if (!/^[\p{L}\d]+$/u.test(stuk)) return stuk;
        teller += 1;
        const weg = stand !== 'lezen' && !open.includes(i) && (stand !== 'gaten' || teller % 3 === 0);
        if (!weg) return <Text key={i} style={open.includes(i) ? { color: c.messing } : null}>{stuk}</Text>;
        const zicht = stand === 'letters' ? 1 : 0;
        return (
          <Text key={i} onPress={() => setOpen((o) => [...o, i])} suppressHighlighting>
            {stuk.slice(0, zicht)}<Text style={verborgen}>{stuk.slice(zicht)}</Text>
          </Text>
        );
      })}
    </Text>
  );
}

function OefenScherm({ vraag: begin, terug }) {
  const { c, staat, wissel } = useApp();
  const rand = useSafeAreaInsets();
  const [plek, setPlek] = useState(Math.max(0, VRAGEN.findIndex((v) => v.nr === begin)));
  const [stand, setStand] = useState('gaten');
  const v = VRAGEN[plek];
  const gekend = staat.gekend.includes(v.nr);
  const grootte = GROOTTES[staat.grootte];
  return (
    <View style={s.vul}>
      <LaagKop terug={terug} rechts={<LetterKnop />}
        midden={<Text maxFontSizeMultiplier={1.2} style={[s.kopTekst, { color: c.inkt }]}>Vraag {v.nr} oefenen</Text>} />
      <View style={s.standen}><Keuze label="Hoeveel wil je zien" opties={STANDEN} waarde={stand} onKies={setStand} /></View>
      <ScrollView key={v.nr} style={s.vul} contentContainerStyle={s.oefenInhoud}>
        <Text accessibilityRole="header" style={{ fontFamily: LETTER, fontWeight: '700', fontSize: grootte + 3, lineHeight: Math.round((grootte + 3) * 1.35), color: c.inkt, marginBottom: 14 }}>
          {v.vraag}
        </Text>
        <OefenTekst key={`${v.nr}-${stand}`} tekst={zonderRefs(v.antwoord)} stand={stand} grootte={grootte} />
        {stand !== 'lezen' && <Text style={{ color: c.stil, fontSize: 15, marginTop: 20 }}>Tik op een verborgen woord om het te zien.</Text>}
      </ScrollView>
      <View style={[s.oefenVoet, { borderTopColor: c.lijn, paddingBottom: rand.bottom + 10 }]}>
        <IconKnop naam="terug" label="Vorige vraag" uit={plek === 0} onPress={() => setPlek(plek - 1)} />
        <View style={s.vul}>
          <Knop stil={gekend} icoon={gekend ? 'vink' : undefined} tekst={gekend ? 'Gekend' : 'Ik ken dit antwoord'} onPress={() => wissel('gekend', v.nr)} />
        </View>
        <IconKnop naam="verder" label="Volgende vraag" uit={plek === VRAGEN.length - 1} onPress={() => setPlek(plek + 1)} />
      </View>
    </View>
  );
}

/* Panelen */

function RefPaneel({ vraag, letter }) {
  const { c } = useApp();
  return Object.entries(vraag.refs).map(([l, tekst]) => {
    const aan = l === letter;
    return (
      <View key={l} style={[s.refRij, aan && { backgroundColor: c.markeer }]}>
        <Text style={{ width: 24, color: aan ? c.inkt : c.messing, fontFamily: LETTER, fontSize: 18, fontWeight: '700' }}>{l}</Text>
        <Text selectable style={[s.vul, { color: c.inkt, fontSize: 17, lineHeight: 25 }]}>{tekst.replace(/(\d) (?=[A-Z])/g, '$1\u00a0').replace(/\. (?=\d)/g, '.\u00a0')}</Text>
      </View>
    );
  });
}

function SprongPaneel({ huidig, kies }) {
  const { c } = useApp();
  return (
    <View style={s.raster}>
      {Array.from({ length: TOTAAL_ZONDAGEN }, (_, i) => i + 1).map((nr) => {
        const er = ZONDAGEN.some((z) => z.nr === nr);
        const aan = nr === huidig;
        return (
          <View key={nr} style={s.rasterVak}>
            <Pressable disabled={!er} onPress={() => kies(nr)} accessibilityRole="button" accessibilityLabel={`Zondag ${nr}`}
              accessibilityState={{ disabled: !er, selected: aan }}
              style={({ pressed }) => [s.rasterKnop, { backgroundColor: aan ? c.accent : er ? c.zacht : 'transparent', opacity: pressed ? 0.6 : er ? 1 : 0.4 }]}>
              <Text maxFontSizeMultiplier={1.2} style={{ fontFamily: LETTER, fontSize: 19, fontWeight: er ? '700' : '400', color: aan ? c.opAccent : c.inkt }}>{nr}</Text>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

function WeergavePaneel() {
  const { c, staat, wijzig } = useApp();
  const grootte = GROOTTES[staat.grootte];
  const stap = (d) => wijzig({ grootte: Math.min(GROOTTES.length - 1, Math.max(0, staat.grootte + d)) });
  const LetterStap = ({ d, maat, label }) => {
    const uit = !GROOTTES[staat.grootte + d];
    return (
      <Pressable disabled={uit} onPress={() => stap(d)} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: uit }}
        style={({ pressed }) => [s.letterStap, { backgroundColor: c.zacht, opacity: uit ? 0.35 : pressed ? 0.6 : 1 }]}>
        <Text allowFontScaling={false} style={{ fontFamily: LETTER, fontSize: maat, color: c.accent }}>A</Text>
      </Pressable>
    );
  };
  return (
    <View>
      <Text style={{ fontFamily: LETTER, fontSize: grootte, lineHeight: Math.round(grootte * 1.5), color: c.inkt, minHeight: 84 }}>{VRAGEN[0].vraag}</Text>
      <View style={s.letterRij}>
        {LetterStap({ d: -1, maat: 18, label: 'Kleinere letters' })}
        {LetterStap({ d: 1, maat: 28, label: 'Grotere letters' })}
      </View>
      <Text style={[s.instelling, { color: c.inkt }]}>Kleuren</Text>
      <Keuze label="Kleuren" waarde={staat.thema} onKies={(thema) => wijzig({ thema })} opties={[['systeem', 'Systeem'], ['licht', 'Licht'], ['donker', 'Donker']]} />
      <View style={s.schakelRij}>
        <Text style={[s.vul, { color: c.inkt, fontSize: 17 }]}>Bijbelverwijzingen tonen</Text>
        <Switch value={staat.verwijzingen} onValueChange={(verwijzingen) => wijzig({ verwijzingen })} accessibilityLabel="Bijbelverwijzingen tonen"
          trackColor={{ false: c.lijn, true: c.donker ? '#4F8577' : c.accent }} />
      </View>
      <Text style={{ color: c.stil, fontSize: 15, lineHeight: 22, marginTop: 20 }}>
        Klassieke tekst van de Heidelbergse Catechismus. Wat je bewaart en leert, blijft op dit toestel.
      </Text>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* 6. App en navigatie                                                 */
/* ------------------------------------------------------------------ */

const TABS = [
  ['zondagen', 'Zondagen', 'boek', ZondagenScherm],
  ['leren', 'Leren', 'leren', LerenScherm],
  ['zoeken', 'Zoeken', 'zoek', ZoekScherm],
  ['bewaard', 'Bewaard', 'bewaar', BewaardScherm],
];

function Hoofd() {
  const { staat, klaar, wijzig, wissel } = useOpslag();
  const systeem = useColorScheme();
  const rand = useSafeAreaInsets();
  const [tab, setTab] = useState('zondagen');
  const [lagen, setLagen] = useState([]);
  const [paneel, setPaneel] = useState(null);
  const [stilstand, setStilstand] = useState(false);
  const laagSluit = useRef(null);
  const paneelSluit = useRef(null);
  const teller = useRef(0);

  const donker = staat.thema === 'donker' || (staat.thema === 'systeem' && systeem === 'dark');
  const c = donker ? DONKER : LICHT;

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setStilstand).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setStilstand);
    return () => sub.remove();
  }, []);

  // Terugknop op Android: eerst het paneel, dan het scherm, dan de eerste tab.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (paneel) { if (paneelSluit.current) paneelSluit.current(); return true; }
      if (lagen.length) { if (laagSluit.current) laagSluit.current(); return true; }
      if (tab !== 'zondagen') { setTab('zondagen'); return true; }
      return false;
    });
    return () => sub.remove();
  }, [paneel, lagen.length, tab]);

  // Dubbel tikken opent hetzelfde scherm niet twee keer.
  const open = useCallback((naam, param) => setLagen((l) => {
    if (l.length && l[l.length - 1].naam === naam) return l;
    teller.current += 1;
    return [...l, { id: teller.current, naam, ...param }];
  }), []);
  const weg = useCallback(() => setLagen((l) => l.slice(0, -1)), []);
  const sluitPaneel = useCallback(() => setPaneel(null), []);

  const app = useMemo(() => ({
    c, staat, wijzig, wissel, stilstand,
    kiesTab: setTab,
    lees: (zondag, vraag) => open('lezen', { zondag, vraag }),
    oefen: (vraag) => open('oefenen', { vraag }),
    openRef: (vraag, letter) => setPaneel({ soort: 'ref', vraag, letter }),
    openSprong: (huidig, ga) => setPaneel({ soort: 'sprong', huidig, ga }),
    openWeergave: () => setPaneel({ soort: 'weergave' }),
  }), [c, staat, wijzig, wissel, stilstand, open]);

  if (!klaar) return <View style={[s.vul, { backgroundColor: c.vlak }]} />;

  const bedekt = lagen.length > 0 || !!paneel;
  return (
    <AppContext.Provider value={app}>
      <StatusBar barStyle={donker ? 'light-content' : 'dark-content'} />
      <View style={[s.vul, s.knip, { backgroundColor: c.vlak }]}>
        <View style={s.vul} accessibilityElementsHidden={bedekt} importantForAccessibility={bedekt ? 'no-hide-descendants' : 'auto'}>
          <View style={[s.vul, { paddingTop: rand.top }]}>
            {TABS.map(([id, , , Scherm]) => (
              <View key={id} style={[s.vul, { display: id === tab ? 'flex' : 'none' }]}><Scherm /></View>
            ))}
          </View>
          <View accessibilityRole="tablist" style={[s.tabs, { borderTopColor: c.lijn, paddingBottom: Math.max(rand.bottom, 8) }]}>
            {TABS.map(([id, naam, icoon]) => {
              const aan = id === tab;
              return (
                <Pressable key={id} onPress={() => { Keyboard.dismiss(); setTab(id); }} accessibilityRole="tab" accessibilityLabel={naam} accessibilityState={{ selected: aan }} style={s.tab}>
                  <Icoon naam={icoon} kleur={aan ? c.accent : c.stil} dikte={aan ? 2.3 : 1.7} />
                  <Text maxFontSizeMultiplier={1.2} style={{ fontSize: 12, marginTop: 3, fontWeight: aan ? '700' : '400', color: aan ? c.accent : c.stil }}>{naam}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {lagen.map((l) => (
          <Laag key={l.id} onWeg={weg} sluitRef={laagSluit}>
            {(terug) => (l.naam === 'lezen'
              ? <LeesScherm zondag={l.zondag} vraag={l.vraag} terug={terug} />
              : <OefenScherm vraag={l.vraag} terug={terug} />)}
          </Laag>
        ))}

        {paneel && (
          <Paneel onSluit={sluitPaneel} sluitRef={paneelSluit}
            titel={paneel.soort === 'ref' ? `Bijbelteksten bij vraag ${paneel.vraag.nr}` : paneel.soort === 'sprong' ? 'Kies een zondag' : 'Weergave'}>
            {(sluit) => (paneel.soort === 'ref' ? <RefPaneel vraag={paneel.vraag} letter={paneel.letter} />
              : paneel.soort === 'sprong' ? <SprongPaneel huidig={paneel.huidig} kies={(nr) => { paneel.ga(nr); sluit(); }} />
                : <WeergavePaneel />)}
          </Paneel>
        )}
      </View>
    </AppContext.Provider>
  );
}

export default function App() {
  return <SafeAreaProvider><Hoofd /></SafeAreaProvider>;
}

const s = StyleSheet.create({
  vul: { flex: 1 },
  knip: { overflow: 'hidden' },
  inhoud: { paddingBottom: 32 },
  marge: { paddingHorizontal: 20 },
  groteKop: { flexDirection: 'row', alignItems: 'flex-start', paddingLeft: 20, paddingRight: 10, paddingTop: 12, paddingBottom: 18 },
  titel: { flex: 1, fontFamily: LETTER, fontWeight: '700', fontSize: 32, lineHeight: 38 },
  sectie: { fontSize: 15, paddingHorizontal: 20, paddingTop: 30, paddingBottom: 6 },
  rij: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 14, minHeight: 60, borderBottomWidth: StyleSheet.hairlineWidth },
  rijNummer: { width: 34, fontFamily: LETTER, fontSize: 24, fontWeight: '700', alignSelf: 'flex-start' },
  rijTekst: { fontFamily: LETTER, fontSize: 18, lineHeight: 25 },
  zondagTitel: { fontFamily: LETTER, fontSize: 21, fontWeight: '700' },
  onderregel: { fontSize: 15, lineHeight: 21, marginTop: 3 },
  voetnoot: { fontSize: 15, lineHeight: 22, paddingHorizontal: 20, paddingTop: 24 },
  iconKnop: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  knop: { minHeight: 50, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  knopTekst: { fontSize: 17, fontWeight: '600', textAlign: 'center' },
  keuze: { flexDirection: 'row', borderRadius: 10, padding: 3 },
  keuzeDeel: { flex: 1, minHeight: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  bord: { borderRadius: 6, borderWidth: 5, paddingHorizontal: 18, paddingTop: 8 },
  rail: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', borderBottomWidth: 5, paddingTop: 14 },
  railTekst: { fontFamily: LETTER, fontSize: 25, paddingBottom: 10 },
  plaatjes: { flexDirection: 'row', gap: 5 },
  plaat: { minWidth: 44, height: 58, paddingHorizontal: 8, borderTopLeftRadius: 2, borderTopRightRadius: 2, alignItems: 'center', justifyContent: 'center' },
  plaatTekst: { fontFamily: LETTER, fontSize: 36, lineHeight: 44, fontWeight: '700' },
  bordOnder: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16 },
  balk: { height: 8, borderRadius: 4, marginTop: 12, marginBottom: 20, overflow: 'hidden' },
  zoekveld: { flexDirection: 'row', alignItems: 'center', borderRadius: 10, paddingLeft: 14, minHeight: 50 },
  zoekInvoer: { flex: 1, fontSize: 17, paddingHorizontal: 10, paddingVertical: 12 },
  voorbeelden: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 18 },
  voorbeeld: { minHeight: 44, paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, justifyContent: 'center' },
  tabs: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 8 },
  tab: { flex: 1, minHeight: 46, alignItems: 'center', justifyContent: 'center' },
  laagKop: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, paddingBottom: 4, borderBottomWidth: StyleSheet.hairlineWidth },
  kopZij: { width: 52 },
  kopMidden: { flex: 1, alignItems: 'center' },
  kopKnop: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 44, paddingHorizontal: 12 },
  kopTekst: { fontSize: 17, fontWeight: '600' },
  veegrand: { position: 'absolute', left: 0, top: 110, bottom: 90, width: 18 },
  pagina: { paddingHorizontal: 24, paddingTop: 20 },
  vraagBlok: { paddingTop: 24 },
  acties: { flexDirection: 'row', alignItems: 'center', marginTop: 14, marginRight: -10 },
  oefenKnop: { minHeight: 44, borderRadius: 10, paddingHorizontal: 16, justifyContent: 'center' },
  standen: { paddingHorizontal: 20, paddingTop: 14 },
  oefenInhoud: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 32 },
  oefenVoet: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth },
  paneel: { borderTopLeftRadius: 16, borderTopRightRadius: 16, paddingTop: 10 },
  paneelKop: { flexDirection: 'row', alignItems: 'center', paddingLeft: 20, paddingRight: 8, paddingBottom: 6 },
  paneelTitel: { flex: 1, fontFamily: LETTER, fontSize: 22, fontWeight: '700' },
  paneelInhoud: { paddingHorizontal: 20, paddingBottom: 8 },
  refRij: { flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 10, marginHorizontal: -10, borderRadius: 8 },
  raster: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  rasterVak: { width: '16.66%', padding: 4 },
  rasterKnop: { height: 46, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  letterRij: { flexDirection: 'row', gap: 10, marginTop: 14 },
  letterStap: { flex: 1, height: 52, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  instelling: { fontSize: 17, marginTop: 24, marginBottom: 10 },
  schakelRij: { flexDirection: 'row', alignItems: 'center', minHeight: 50, marginTop: 18 },
});
