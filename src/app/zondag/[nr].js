import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { GROOTTES } from '../../opslag';
import { deelTekst } from '../../tekst';
import { SERIF, kleur, useApp } from '../../ios/app';
import Lezer, { useDoel } from '../../ios/lezer';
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

function Pagina({ pagina: zondag, breedte, doel }) {
  const { staat, wissel } = useApp();
  const router = useRouter();
  const { rol, meet } = useDoel(doel);
  const grootte = GROOTTES[staat.grootte];
  const toonRef = (nummer, letter) => router.push(`/verwijzingen?vraag=${nummer}&letter=${letter}`);
  return (
    <ScrollView ref={rol} style={{ width: breedte }} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={s.pagina}>
      <Text style={s.deel}>{zondag.deel}</Text>
      {zondag.kop && <Text accessibilityRole="header" style={s.kop}>{zondag.kop}</Text>}
      {zondag.vragen.map((v, i) => {
        const bewaard = staat.bewaard.includes(v.nr);
        return (
          <View key={v.nr} style={s.blok} onLayout={meet(v.nr, i === 0)}>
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

export default function Zondag() {
  const { nr, vraag } = useLocalSearchParams();
  return <Lezer boek="hc" pagina={String(nr)} stuk={vraag ? Number(vraag) : undefined} Pagina={Pagina} />;
}

const s = StyleSheet.create({
  vul: { flex: 1 },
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
