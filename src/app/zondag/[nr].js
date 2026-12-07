import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, Share, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { GROOTTES } from '../../opslag';
import { ZONDAGEN, deelTekst } from '../../tekst';
import { SERIF, kleur, useApp } from '../../ios/app';
import { bladerKnop } from '../../ios/bladerknop';
import { SymboolKnop } from '../../ios/onderdelen';

// Tekst met aantikbare verwijzingsletters.
function MetRefs({ tekst, grootte, stijl, verwijzingen, onRef, ...rest }) {
  return (
    <Text {...rest} style={stijl}>
      {tekst.split(/(\{[a-z]\})/).map((stuk, i) => {
        const m = stuk.match(/^\{([a-z])\}$/);
        if (!m) return stuk;
        if (!verwijzingen) return null;
        return (
          <Text key={i} onPress={() => onRef(m[1])} accessibilityRole="link" suppressHighlighting
            style={{ fontSize: Math.round(grootte * 0.78), fontWeight: '700', color: kleur.messing }}>{`\u2009${m[1]}\u2009`}</Text>
        );
      })}
    </Text>
  );
}

function Pagina({ zondag, breedte, doel }) {
  const { staat, wissel } = useApp();
  const router = useRouter();
  const rol = useRef(null);
  const gesprongen = useRef(false);
  const grootte = GROOTTES[staat.grootte];
  const toonRef = (nummer, letter) => router.push(`/verwijzingen?vraag=${nummer}&letter=${letter}`);
  return (
    <ScrollView ref={rol} style={{ width: breedte }} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={s.pagina}>
      <Text style={s.deel}>{zondag.deel}</Text>
      {zondag.kop && <Text accessibilityRole="header" style={s.kop}>{zondag.kop}</Text>}
      {zondag.vragen.map((v, i) => {
        const bewaard = staat.bewaard.includes(v.nr);
        return (
          <View key={v.nr} style={s.blok} onLayout={(e) => {
            if (v.nr !== doel || gesprongen.current) return;
            gesprongen.current = true;
            const y = e.nativeEvent.layout.y;
            // Even wachten tot de hele pagina is opgemaakt; 110 is de hoogte van de balk bovenin.
            if (i > 0) setTimeout(() => rol.current?.scrollTo({ y: Math.max(0, y - 110), animated: false }), 80);
          }}>
            <Text style={s.nummer}>Vraag {v.nr}</Text>
            <MetRefs tekst={v.vraagMetRefs} grootte={grootte} verwijzingen={staat.verwijzingen} onRef={(l) => toonRef(v.nr, l)} accessibilityRole="header"
              stijl={[s.vraag, { fontSize: grootte + 3, lineHeight: Math.round((grootte + 3) * 1.3) }]} />
            <MetRefs tekst={v.antwoord} grootte={grootte} verwijzingen={staat.verwijzingen} onRef={(l) => toonRef(v.nr, l)}
              stijl={{ fontFamily: SERIF, fontSize: grootte, lineHeight: Math.round(grootte * 1.55), color: kleur.inkt }} />
            <View style={s.acties}>
              <Pressable onPress={() => router.push(`/oefenen/${v.nr}`)} accessibilityRole="button" accessibilityLabel={`Oefen vraag ${v.nr}`}
                style={({ pressed }) => [s.oefen, pressed && { opacity: 0.5 }]}>
                <Text style={s.oefenTekst}>Oefenen</Text>
              </Pressable>
              <View style={s.vul} />
              <SymboolKnop naam="square.and.arrow.up" label={`Deel vraag ${v.nr}`}
                onPress={() => { Share.share({ message: deelTekst({ ...v, zondag: zondag.nr }) }).catch(() => {}); }} />
              <SymboolKnop naam={bewaard ? 'bookmark.fill' : 'bookmark'} gekozen={bewaard} tint={bewaard ? kleur.messing : kleur.tint}
                label={bewaard ? `Vraag ${v.nr} niet meer bewaren` : `Bewaar vraag ${v.nr}`}
                onPress={() => { Haptics.selectionAsync().catch(() => {}); wissel('bewaard', v.nr); }} />
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

export default function Lezen() {
  const { nr, vraag } = useLocalSearchParams();
  const { sprong } = useApp();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const start = Math.max(0, ZONDAGEN.findIndex((z) => z.nr === Number(nr)));
  const [plek, setPlek] = useState(start);
  const plekRef = useRef(start);
  const eersteSprong = useRef(sprong);
  const lijst = useRef(null);

  const meld = useCallback((i) => {
    const n = Math.min(ZONDAGEN.length - 1, Math.max(0, i));
    plekRef.current = n;
    setPlek(n);
  }, []);
  const ga = useCallback((i) => {
    if (i < 0 || i >= ZONDAGEN.length) return;
    lijst.current?.scrollToOffset({ offset: i * width, animated: Math.abs(i - plekRef.current) === 1 });
    meld(i);
  }, [meld, width]);

  useEffect(() => { lijst.current?.scrollToOffset({ offset: plekRef.current * width, animated: false }); }, [width]);
  useEffect(() => {
    if (!sprong || sprong === eersteSprong.current) return;
    eersteSprong.current = sprong;
    ga(ZONDAGEN.findIndex((z) => z.nr === sprong.nr));
  }, [sprong, ga]);

  const huidig = ZONDAGEN[plek];
  return (
    <>
      <Stack.Title>{`Zondag ${huidig.nr}`}</Stack.Title>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button icon="textformat.size" accessibilityLabel="Weergave aanpassen" onPress={() => router.push('/weergave')} />
      </Stack.Toolbar>
      <Stack.Toolbar>
        {bladerKnop({ symbool: 'chevron.left', label: 'Vorige zondag', uit: plek === 0, onPress: () => ga(plek - 1) })}
        <Stack.Toolbar.Spacer />
        <Stack.Toolbar.Button onPress={() => router.push(`/kies?huidig=${huidig.nr}`)}>Kies zondag</Stack.Toolbar.Button>
        <Stack.Toolbar.Spacer />
        {bladerKnop({ symbool: 'chevron.right', label: 'Volgende zondag', uit: plek === ZONDAGEN.length - 1, onPress: () => ga(plek + 1) })}
      </Stack.Toolbar>
      <FlatList ref={lijst} data={ZONDAGEN} horizontal pagingEnabled showsHorizontalScrollIndicator={false} bounces={false}
        style={s.lijst} keyExtractor={(z) => String(z.nr)} initialScrollIndex={start} initialNumToRender={1} windowSize={3}
        contentInsetAdjustmentBehavior="never" getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        onMomentumScrollEnd={(e) => meld(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => <Pagina zondag={item} breedte={width} doel={item.nr === Number(nr) ? Number(vraag) : undefined} />} />
      {/* Houdt de linkerrand vrij van het bladeren, zodat de veeg terug van iOS werkt. */}
      <View collapsable={false} accessible={false} style={s.rand} />
    </>
  );
}

const s = StyleSheet.create({
  vul: { flex: 1 },
  rand: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 20 },
  lijst: { flex: 1, backgroundColor: kleur.vlak },
  pagina: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 40 },
  deel: { fontSize: 15, color: kleur.stil },
  kop: { fontSize: 17, fontWeight: '600', color: kleur.inkt, marginTop: 6 },
  blok: { paddingTop: 24 },
  nummer: { fontSize: 15, fontWeight: '600', color: kleur.messing },
  vraag: { fontFamily: SERIF, fontWeight: '700', color: kleur.inkt, marginTop: 4, marginBottom: 12 },
  acties: { flexDirection: 'row', alignItems: 'center', marginTop: 14, marginRight: -11 },
  oefen: { minHeight: 44, borderRadius: 22, paddingHorizontal: 20, justifyContent: 'center', backgroundColor: kleur.vul },
  oefenTekst: { fontSize: 17, fontWeight: '600', color: kleur.tint },
});
