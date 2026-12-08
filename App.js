// Android-versie. De iPhone-versie staat in src/app en src/ios.

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo, Animated, BackHandler, Easing, FlatList, Keyboard, PanResponder, Platform,
  Pressable, ScrollView, Share, StatusBar, StyleSheet, Switch, Text, TextInput, View,
  useColorScheme, useWindowDimensions,
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import Svg, { Path, Circle } from 'react-native-svg';
import { GROOTTES, useOpslag } from './src/opslag';
import { BOEKEN, GESCHRIFTEN, STUKKEN, deelStuk, naamVan, zoekStukken } from './src/geschriften';
import { VRAGEN, ZONDAGEN, deelTekst, plat, zoek, zonderRefs } from './src/tekst';

/* ------------------------------------------------------------------ */
/* 1. Vormgeving: witkalk, groen en messing                             */
/* ------------------------------------------------------------------ */

const LICHT = {
  donker: false, vlak: '#FFFFFF', zacht: '#EDF1EF', lijn: '#D5DDD9', inkt: '#14201D', stil: '#56655F',
  accent: '#1F4A40', opAccent: '#FFFFFF', messing: '#7D5A10', markeer: '#F4E3B0',
};
const DONKER = {
  donker: true, vlak: '#0E1614', zacht: '#1A2522', lijn: '#2B3935', inkt: '#E8EEEB', stil: '#9DADA7',
  accent: '#A9D3C6', opAccent: '#0E1F1A', messing: '#DDB765', markeer: '#57471B',
};
const LETTER = Platform.select({ ios: 'Iowan Old Style', android: 'serif', default: 'Iowan Old Style, Palatino, Georgia, serif' });

const AppContext = createContext(null);
const useApp = () => useContext(AppContext);

/* ------------------------------------------------------------------ */
/* 2. Bouwstenen                                                       */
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

function StukRij({ stuk, onder, rechts }) {
  const { c, lees } = useApp();
  return (
    <Pressable onPress={() => lees(stuk.boek, stuk.pagina, stuk.id)} accessibilityRole="button"
      style={({ pressed }) => [s.rij, { borderBottomColor: c.lijn, backgroundColor: pressed ? c.zacht : 'transparent' }]}>
      <View style={s.vul}>
        <Text style={[s.rijTekst, { color: c.inkt }]}>{stuk.plaats}</Text>
        {onder}
      </View>
      {rechts}
    </Pressable>
  );
}

// Tekst met aantikbare verwijzingsletters.
function MetRefs({ tekst, vraag, grootte, stijl, onRef, ...rest }) {
  const { c, staat } = useApp();
  return (
    <Text {...rest} style={stijl}>
      {tekst.split(/(\{[a-z]\})/).map((stuk, i) => {
        const m = stuk.match(/^\{([a-z])\}$/);
        if (!m) return stuk;
        if (!staat.verwijzingen) return null;
        return (
          <Text key={i} onPress={() => onRef(vraag, m[1])} accessibilityRole="link" suppressHighlighting
            style={{ fontSize: Math.round(grootte * 0.78), fontWeight: '700', color: c.messing }}>
            {`\u2009${m[1]}\u2009`}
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
/* 3. Schermen                                                         */
/* ------------------------------------------------------------------ */

// Zondagen of artikelen als cijfers, per groep.
function Raster({ groepen, huidig, kies }) {
  const { c } = useApp();
  return groepen.map((g) => (
    <View key={g.id}>
      {g.titel ? <Text accessibilityRole="header" style={[s.rasterKop, { color: c.stil }]}>{g.titel}</Text> : <View style={{ height: 18 }} />}
      <View style={s.raster}>
        {g.tegels.map((t) => {
          const aan = t.id === huidig;
          return (
            <View key={t.id} style={[s.rasterVak, t.breed && { width: '100%' }]}>
              <Pressable onPress={() => kies(t)} accessibilityRole="button" accessibilityLabel={t.uitleg} accessibilityState={{ selected: aan }}
                style={({ pressed }) => [s.rasterKnop, { backgroundColor: aan ? c.accent : c.zacht, opacity: pressed ? 0.6 : 1 }]}>
                <Text maxFontSizeMultiplier={1.2} style={{ fontFamily: LETTER, fontSize: t.breed ? 19 : 22, fontWeight: '700', color: aan ? c.opAccent : c.inkt }}>{t.label}</Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  ));
}

function StartScherm() {
  const { lees } = useApp();
  const [boek, setBoek] = useState('hc');
  return (
    <ScrollView contentContainerStyle={s.inhoud}>
      <GroteKop titel={naamVan(boek)} />
      <View style={s.marge}>
        <Keuze label="Kies een belijdenisgeschrift" opties={GESCHRIFTEN.map((g) => [g.id, g.kort])} waarde={boek} onKies={setBoek} />
        <Raster groepen={BOEKEN[boek].groepen} kies={(t) => lees(boek, t.pagina, t.stuk)} />
      </View>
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
  const uitslag = useMemo(() => zoek(invoer), [invoer]);
  const stukken = useMemo(() => zoekStukken(invoer), [invoer]);
  const aantal = uitslag.length + stukken.length;
  return (
    <ScrollView contentContainerStyle={s.inhoud} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
      <GroteKop titel="Zoeken" />
      <View style={s.marge}>
        <View style={[s.zoekveld, { backgroundColor: c.zacht }]}>
          <Icoon naam="zoek" kleur={c.stil} maat={20} />
          <TextInput value={invoer} onChangeText={setInvoer} placeholder="Woord, vraag of bijbeltekst" placeholderTextColor={c.stil}
            accessibilityLabel="Zoek in de belijdenisgeschriften" autoCorrect={false} autoCapitalize="none" returnKeyType="search"
            keyboardAppearance={c.donker ? 'dark' : 'light'} style={[s.zoekInvoer, { color: c.inkt }]} />
          {invoer !== '' && <IconKnop naam="kruis" label="Wis zoekopdracht" kleur={c.stil} onPress={() => setInvoer('')} />}
        </View>
        {!term && (
          <View style={s.voorbeelden}>
            {['troost', 'zondag 3', 'artikel 5', 'Rom.'].map((w) => (
              <Pressable key={w} onPress={() => setInvoer(w)} accessibilityRole="button" accessibilityLabel={`Zoek ${w}`}
                style={({ pressed }) => [s.voorbeeld, { borderColor: c.lijn, opacity: pressed ? 0.5 : 1 }]}>
                <Text style={{ color: c.accent, fontSize: 16 }}>{w}</Text>
              </Pressable>
            ))}
          </View>
        )}
        {term !== '' && (
          <Text accessibilityLiveRegion="polite" style={{ color: c.stil, fontSize: 15, marginTop: 16 }}>
            {aantal === 0 ? `Niets gevonden voor “${invoer.trim()}”. Probeer een korter woord.`
              : `${aantal} keer gevonden`}
          </Text>
        )}
      </View>
      {uitslag.length > 0 && <Text accessibilityRole="header" style={[s.sectie, { color: c.stil }]}>{GESCHRIFTEN[0].naam} ({uitslag.length})</Text>}
      {uitslag.map((v) => (
        <VraagRij key={v.nr} vraag={v} onPress={() => lees('hc', String(v.zondag), v.nr)} onder={<Fragment tekst={zonderRefs(v.antwoord)} term={term} />} />
      ))}
      {GESCHRIFTEN.slice(1).map((g) => {
        const rijen = stukken.filter((x) => x.boek === g.id);
        return rijen.length > 0 && (
          <View key={g.id}>
            <Text accessibilityRole="header" style={[s.sectie, { color: c.stil }]}>{g.naam} ({rijen.length})</Text>
            {rijen.map((x) => <StukRij key={x.id} stuk={x} onder={<Fragment tekst={`${x.kop ? `${x.kop}. ` : ''}${x.tekst.replace(/\n/g, ' ')}`} term={term} />} />)}
          </View>
        );
      })}
    </ScrollView>
  );
}

function BewaardScherm() {
  const { c, staat, lees, wissel, kiesTab } = useApp();
  const lijst = VRAGEN.filter((v) => staat.bewaard.includes(v.nr));
  const stukken = STUKKEN.filter((x) => staat.bewaard.includes(x.id));
  return (
    <ScrollView contentContainerStyle={s.inhoud}>
      <GroteKop titel="Bewaard" />
      {lijst.length + stukken.length === 0 && (
        <View style={s.marge}>
          <Text style={{ color: c.inkt, fontSize: 17, lineHeight: 25, marginBottom: 20 }}>
            Tik bij een vraag of artikel op het lint om die hier terug te vinden.
          </Text>
          <Knop stil tekst="Ga lezen" onPress={() => kiesTab('lezen')} />
        </View>
      )}
      {lijst.length > 0 && <Text accessibilityRole="header" style={[s.sectie, { color: c.stil, paddingTop: 0 }]}>{GESCHRIFTEN[0].naam}</Text>}
      {lijst.map((v) => (
        <VraagRij key={v.nr} vraag={v} onPress={() => lees('hc', String(v.zondag), v.nr)}
          onder={<Text style={[s.onderregel, { color: c.stil }]}>Zondag {v.zondag}</Text>}
          rechts={<IconKnop naam="bewaar" vol gekozen label={`Vraag ${v.nr} niet meer bewaren`} kleur={c.messing} onPress={() => wissel('bewaard', v.nr)} />} />
      ))}
      {GESCHRIFTEN.slice(1).map((g) => {
        const rijen = stukken.filter((x) => x.boek === g.id);
        return rijen.length > 0 && (
          <View key={g.id}>
            <Text accessibilityRole="header" style={[s.sectie, { color: c.stil }]}>{g.naam}</Text>
            {rijen.map((x) => (
              <StukRij key={x.id} stuk={x} onder={<Text numberOfLines={2} style={[s.onderregel, { color: c.stil }]}>{x.kop || x.tekst.replace(/\n/g, ' ')}</Text>}
                rechts={<IconKnop naam="bewaar" vol gekozen label={`${x.plaats} niet meer bewaren`} kleur={c.messing} onPress={() => wissel('bewaard', x.id)} />} />
            ))}
          </View>
        );
      })}
    </ScrollView>
  );
}

// Laat een pagina openen bij een bepaald stuk. Geef `meet(id, eerste)` aan onLayout van elk blok.
function useDoel(doel) {
  const rol = useRef(null);
  const gesprongen = useRef(false);
  const meet = (id, eerste) => (e) => {
    if (id !== doel || gesprongen.current) return;
    gesprongen.current = true;
    const y = e.nativeEvent.layout.y;
    // Even wachten tot de hele pagina is opgemaakt.
    if (!eerste) setTimeout(() => { if (rol.current) rol.current.scrollTo({ y: Math.max(0, y - 4), animated: false }); }, 60);
  };
  return { rol, meet };
}

function ZondagPagina({ pagina: zondag, breedte, doel, onRef, volgende }) {
  const { c, staat, wissel, oefen } = useApp();
  const rand = useSafeAreaInsets();
  const { rol, meet } = useDoel(doel);
  const grootte = GROOTTES[staat.grootte];
  const deel = (v) => {
    Share.share({ message: deelTekst({ ...v, zondag: zondag.nr }) }).catch(() => {});
  };
  return (
    <ScrollView ref={rol} style={{ width: breedte }} contentContainerStyle={[s.pagina, { paddingBottom: rand.bottom + 40 }]}>
      <Text style={{ color: c.stil, fontSize: 15 }}>{zondag.deel}</Text>
      {zondag.kop && <Text accessibilityRole="header" style={{ color: c.inkt, fontSize: 17, fontWeight: '600', marginTop: 6 }}>{zondag.kop}</Text>}
      {zondag.vragen.map((v, i) => {
        const bewaard = staat.bewaard.includes(v.nr);
        return (
          <View key={v.nr} style={s.vraagBlok} onLayout={meet(v.nr, i === 0)}>
            <Text style={{ color: c.messing, fontFamily: LETTER, fontSize: 17, fontWeight: '700' }}>Vraag {v.nr}</Text>
            <MetRefs tekst={v.vraagMetRefs} vraag={v} grootte={grootte} onRef={onRef} accessibilityRole="header"
              stijl={{ fontFamily: LETTER, fontWeight: '700', fontSize: grootte + 3, lineHeight: Math.round((grootte + 3) * 1.35), color: c.inkt, marginTop: 4, marginBottom: 12 }} />
            <MetRefs tekst={v.antwoord} vraag={v} grootte={grootte} onRef={onRef}
              stijl={{ fontFamily: LETTER, fontSize: grootte, lineHeight: Math.round(grootte * 1.58), color: c.inkt }} />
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
      {volgende}
    </ScrollView>
  );
}

function Alineas({ tekst }) {
  const { c, staat } = useApp();
  const grootte = GROOTTES[staat.grootte];
  return tekst.split('\n').map((alinea, i) => (
    <Text key={i} style={{ fontFamily: LETTER, fontSize: grootte, lineHeight: Math.round(grootte * 1.58), color: c.inkt, marginTop: i ? 12 : 0 }}>{alinea}</Text>
  ));
}

function Stuk({ stuk, onLayout }) {
  const { c, staat, wissel } = useApp();
  const bewaard = staat.bewaard.includes(stuk.id);
  return (
    <View style={s.vraagBlok} onLayout={onLayout}>
      {stuk.label && <Text accessibilityRole="header" style={{ color: c.messing, fontFamily: LETTER, fontSize: 17, fontWeight: '700', marginBottom: 6 }}>{stuk.label}</Text>}
      <Alineas tekst={stuk.tekst} />
      <View style={[s.acties, { justifyContent: 'flex-end', marginTop: 6 }]}>
        <IconKnop naam="deel" label={`Deel ${stuk.plaats}`} onPress={() => { Share.share({ message: deelStuk(stuk) }).catch(() => {}); }} />
        <IconKnop naam="bewaar" vol={bewaard} gekozen={bewaard} kleur={bewaard ? c.messing : c.accent}
          label={bewaard ? `${stuk.plaats} niet meer bewaren` : `Bewaar ${stuk.plaats}`} onPress={() => wissel('bewaard', stuk.id)} />
      </View>
    </View>
  );
}

// Een artikel van de geloofsbelijdenis of een hoofdstuk van de leerregels.
function ArtikelPagina({ pagina, breedte, doel, volgende }) {
  const { c } = useApp();
  const rand = useSafeAreaInsets();
  const { rol, meet } = useDoel(doel);
  const kop = { fontFamily: LETTER, color: c.inkt, fontSize: 24, lineHeight: 32, fontWeight: '700', marginTop: 6 };
  const dwalingen = pagina.dwalingen || [];
  return (
    <ScrollView ref={rol} style={{ width: breedte }} contentContainerStyle={[s.pagina, { paddingBottom: rand.bottom + 40 }]}>
      <Text style={{ color: c.stil, fontSize: 15 }}>{naamVan(pagina.stukken[0].boek)}</Text>
      {pagina.kop && <Text accessibilityRole="header" style={kop}>{pagina.kop}</Text>}
      {pagina.stukken.map((x, i) => <Stuk key={x.id} stuk={x} onLayout={meet(x.id, i === 0)} />)}
      {dwalingen.length > 0 && (
        <View style={{ marginTop: 32, paddingTop: 20, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.lijn }}>
          <Text accessibilityRole="header" style={[kop, { marginBottom: 12 }]}>{pagina.verwerpingKop}</Text>
          <Alineas tekst={pagina.verwerping} />
        </View>
      )}
      {dwalingen.map((x) => <Stuk key={x.id} stuk={x} onLayout={meet(x.id, false)} />)}
      {volgende}
    </ScrollView>
  );
}

function LeesScherm({ boek, pagina, stuk, terug }) {
  const { c, openRef, openSprong } = useApp();
  const { width } = useWindowDimensions();
  const { paginas, ander } = BOEKEN[boek];
  const Pagina = boek === 'hc' ? ZondagPagina : ArtikelPagina;
  const start = Math.max(0, paginas.findIndex((p) => p.id === pagina));
  const [plek, setPlek] = useState(start);
  const [doel, setDoel] = useState({ pagina: paginas[start].id, stuk, keer: 0 });
  const plekRef = useRef(start);
  const lijst = useRef(null);
  const meld = useCallback((i) => {
    const n = Math.min(paginas.length - 1, Math.max(0, i));
    plekRef.current = n;
    setPlek(n);
  }, [paginas]);
  // Houd dezelfde pagina in beeld als het toestel draait.
  useEffect(() => {
    if (lijst.current) lijst.current.scrollToOffset({ offset: plekRef.current * width, animated: false });
  }, [width]);
  const ga = (t) => {
    const i = paginas.findIndex((p) => p.id === t.pagina);
    if (i < 0 || !lijst.current) return;
    // Een nieuwe `keer` bouwt de pagina opnieuw op, zodat ze bij het gekozen artikel opent.
    if (t.stuk) setDoel((d) => ({ pagina: t.pagina, stuk: t.stuk, keer: d.keer + 1 }));
    lijst.current.scrollToOffset({ offset: i * width, animated: Math.abs(i - plekRef.current) === 1 });
    meld(i);
  };
  const huidig = paginas[plek];
  return (
    <View style={s.vul}>
      <LaagKop terug={terug} rechts={<LetterKnop />} midden={
        <Pressable onPress={() => openSprong(boek, huidig.id, ga)} accessibilityRole="button" accessibilityLabel={`${huidig.titel}, ${ander}`}
          style={({ pressed }) => [s.kopKnop, { opacity: pressed ? 0.5 : 1 }]}>
          <Text maxFontSizeMultiplier={1.2} style={[s.kopTekst, { color: c.inkt }]}>{huidig.titel}</Text>
          <Icoon naam="omlaag" kleur={c.stil} maat={18} />
        </Pressable>} />
      <FlatList ref={lijst} data={paginas} extraData={doel} horizontal pagingEnabled showsHorizontalScrollIndicator={false}
        style={s.vul} keyExtractor={(p) => p.id} initialScrollIndex={start} initialNumToRender={1} windowSize={3}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        onMomentumScrollEnd={(e) => meld(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item, index }) => {
          const raak = item.id === doel.pagina;
          const na = paginas[index + 1];
          return (
            <Pagina key={raak ? doel.keer : 'vast'} pagina={item} breedte={width} doel={raak ? doel.stuk : undefined} onRef={openRef}
              volgende={na && <View style={{ marginTop: 36 }}><Knop stil tekst={`Naar ${na.titel.toLowerCase()}`} onPress={() => ga({ pagina: na.id })} /></View>} />
          );
        }} />
    </View>
  );
}

const STANDEN = [['lezen', 'Lezen'], ['gaten', 'Gaten'], ['letters', 'Letters'], ['leeg', 'Leeg']];

function OefenTekst({ tekst, stand, grootte }) {
  const { c } = useApp();
  const [open, setOpen] = useState([]);
  let teller = 0;
  return (
    <Text style={{ fontFamily: LETTER, fontSize: grootte, lineHeight: Math.round(grootte * 1.7), color: c.inkt }}>
      {tekst.split(/([\p{L}\d]+)/u).map((stuk, i) => {
        if (!/^[\p{L}\d]+$/u.test(stuk)) return stuk;
        teller += 1;
        const weg = stand !== 'lezen' && !open.includes(i) && (stand !== 'gaten' || teller % 3 === 0);
        if (!weg) return <Text key={i} style={open.includes(i) ? { color: c.messing } : null}>{stuk}</Text>;
        const zicht = stand === 'letters' ? 1 : 0;
        // Streepjes in plaats van doorzichtige tekst: Android toont doorzichtige geneste tekst gewoon.
        return (
          <Text key={i} onPress={() => setOpen((o) => [...o, i])} suppressHighlighting>
            {stuk.slice(0, zicht)}<Text style={{ color: c.stil }}>{'_'.repeat(stuk.length - zicht)}</Text>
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
        Klassieke tekst van de drie belijdenisgeschriften. Wat je bewaart en leert, blijft op dit toestel. Versie {Constants.expoConfig?.version}.
      </Text>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* 4. App en navigatie                                                 */
/* ------------------------------------------------------------------ */

const TABS = [
  ['lezen', 'Lezen', 'boek', StartScherm],
  ['leren', 'Leren', 'leren', LerenScherm],
  ['zoeken', 'Zoeken', 'zoek', ZoekScherm],
  ['bewaard', 'Bewaard', 'bewaar', BewaardScherm],
];

function Hoofd() {
  const { staat, klaar, wijzig, wissel } = useOpslag();
  const systeem = useColorScheme();
  const rand = useSafeAreaInsets();
  const [tab, setTab] = useState('lezen');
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
      if (tab !== 'lezen') { setTab('lezen'); return true; }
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
    lees: (boek, pagina, stuk) => open('lezen', { boek, pagina, stuk }),
    oefen: (vraag) => open('oefenen', { vraag }),
    openRef: (vraag, letter) => setPaneel({ soort: 'ref', vraag, letter }),
    openSprong: (boek, huidig, ga) => setPaneel({ soort: 'sprong', boek, huidig, ga }),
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
              ? <LeesScherm boek={l.boek} pagina={l.pagina} stuk={l.stuk} terug={terug} />
              : <OefenScherm vraag={l.vraag} terug={terug} />)}
          </Laag>
        ))}

        {paneel && (
          <Paneel onSluit={sluitPaneel} sluitRef={paneelSluit}
            titel={paneel.soort === 'ref' ? `Bijbelteksten bij vraag ${paneel.vraag.nr}` : paneel.soort === 'sprong' ? naamVan(paneel.boek) : 'Weergave'}>
            {(sluit) => (paneel.soort === 'ref' ? <RefPaneel vraag={paneel.vraag} letter={paneel.letter} />
              : paneel.soort === 'sprong' ? <Raster groepen={BOEKEN[paneel.boek].groepen} huidig={paneel.huidig} kies={(t) => { paneel.ga(t); sluit(); }} />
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
  onderregel: { fontSize: 15, lineHeight: 21, marginTop: 3 },
  voetnoot: { fontSize: 15, lineHeight: 22, paddingHorizontal: 20, paddingTop: 24 },
  iconKnop: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  knop: { minHeight: 50, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  knopTekst: { fontSize: 17, fontWeight: '600', textAlign: 'center' },
  keuze: { flexDirection: 'row', borderRadius: 10, padding: 3 },
  keuzeDeel: { flex: 1, minHeight: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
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
  rasterKop: { fontSize: 15, paddingTop: 22, paddingBottom: 8 },
  raster: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  rasterVak: { width: '20%', padding: 4 },
  rasterKnop: { height: 54, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  letterRij: { flexDirection: 'row', gap: 10, marginTop: 14 },
  letterStap: { flex: 1, height: 52, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  instelling: { fontSize: 17, marginTop: 24, marginBottom: 10 },
  schakelRij: { flexDirection: 'row', alignItems: 'center', minHeight: 50, marginTop: 18 },
});
