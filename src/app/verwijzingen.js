import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { VRAGEN } from '../tekst';
import { SERIF, kleur } from '../ios/app';
import SluitKnop from '../ios/sluitknop';

// Houd "1 Petr. 1:18" bij elkaar op één regel.
const vast = (t) => t.replace(/(\d) (?=[A-Z])/g, '$1 ').replace(/\. (?=\d)/g, '. ');

export default function Verwijzingen() {
  const { vraag, letter } = useLocalSearchParams();
  const v = VRAGEN.find((x) => x.nr === Number(vraag)) || VRAGEN[0];
  return (
    <>
      <Stack.Title>{`Bijbelteksten bij vraag ${v.nr}`}</Stack.Title>
      <SluitKnop />
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={s.inhoud}>
        {Object.entries(v.refs).map(([l, tekst]) => (
          <View key={l} style={[s.rij, l === letter && { backgroundColor: kleur.markeer }]}>
            <Text style={s.letter}>{l}</Text>
            <Text selectable style={s.tekst}>{vast(tekst)}</Text>
          </View>
        ))}
      </ScrollView>
    </>
  );
}

const s = StyleSheet.create({
  inhoud: { paddingHorizontal: 12, paddingTop: 8, paddingBottom: 32 },
  rij: { flexDirection: 'row', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 14, borderCurve: 'continuous' },
  letter: { width: 28, fontFamily: SERIF, fontSize: 17, lineHeight: 24, fontWeight: '700', color: kleur.messing },
  tekst: { flex: 1, fontSize: 17, lineHeight: 24, color: kleur.inkt },
});
