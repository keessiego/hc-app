import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { VRAGEN, ZONDAGEN } from '../../../tekst';
import { kleur, useApp } from '../../../ios/app';
import { Groep, Rij, Symbool } from '../../../ios/onderdelen';
import WeergaveKnop from '../../../ios/weergaveknop';

export default function Leren() {
  const { staat } = useApp();
  const router = useRouter();
  const aantal = staat.gekend.length;
  const volgende = VRAGEN.find((v) => !staat.gekend.includes(v.nr));
  const oefen = (nr) => router.push(`/oefenen/${nr}`);
  return (
    <>
      <Stack.Title large>Leren</Stack.Title>
      <WeergaveKnop />
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={s.inhoud}>
        <View style={s.kaart}>
          <Text style={s.stand}>{aantal} van {VRAGEN.length} antwoorden gekend</Text>
          <View style={s.balk}><View style={[s.voortgang, { width: `${(aantal / VRAGEN.length) * 100}%` }]} /></View>
          <Pressable onPress={() => oefen((volgende || VRAGEN[0]).nr)} accessibilityRole="button" style={({ pressed }) => [s.knop, pressed && { opacity: 0.7 }]}>
            <Text style={s.knopTekst}>{volgende ? `Oefen vraag ${volgende.nr}` : 'Herhaal vanaf vraag 1'}</Text>
          </Pressable>
        </View>
        {ZONDAGEN.map((z) => (
          <Groep key={z.nr} titel={`Zondag ${z.nr}`} inspring={58}>
            {z.vragen.map((v) => (
              <Rij key={v.nr} links={v.nr} serif titel={v.vraag} onPress={() => oefen(v.nr)}
                rechts={staat.gekend.includes(v.nr)
                  ? <View accessible accessibilityLabel="Gekend"><Symbool naam="checkmark.circle.fill" maat={22} /></View> : null} />
            ))}
          </Groep>
        ))}
      </ScrollView>
    </>
  );
}

const s = StyleSheet.create({
  inhoud: { paddingTop: 8, paddingBottom: 32 },
  kaart: { marginHorizontal: 16, padding: 20, borderRadius: 26, borderCurve: 'continuous', backgroundColor: kleur.cel },
  stand: { fontSize: 17, fontWeight: '600', color: kleur.inkt },
  balk: { height: 8, borderRadius: 4, backgroundColor: kleur.vul, marginTop: 14, marginBottom: 20, overflow: 'hidden' },
  voortgang: { height: 8, borderRadius: 4, backgroundColor: kleur.tint },
  knop: { minHeight: 50, borderRadius: 25, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: kleur.tint },
  knopTekst: { fontSize: 17, fontWeight: '600', color: kleur.vlak },
});
