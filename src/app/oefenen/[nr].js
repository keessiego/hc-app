import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import SegmentedControl from '@react-native-segmented-control/segmented-control';
import * as Haptics from 'expo-haptics';
import { GROOTTES } from '../../opslag';
import { VRAGEN, zonderRefs } from '../../tekst';
import { SERIF, kleur, useApp } from '../../ios/app';
import { bladerKnop } from '../../ios/bladerknop';

const STANDEN = ['Lezen', 'Gaten', 'Letters', 'Leeg'];

// iOS onderbreekt een onderstreping bij letters die onder de regel uitsteken (g, j, p, q, y).
// Vervang ze in het onzichtbare woord door letters die bijna even breed zijn.
const VLAK = { g: 'a', j: 'i', p: 'n', q: 'n', y: 'v', J: 'I', Q: 'O' };
const zonderStaart = (woord) => woord.replace(/[gjpqyJQ]/g, (l) => VLAK[l]);

function OefenTekst({ tekst, stand, grootte }) {
  const [open, setOpen] = useState([]);
  let teller = 0;
  return (
    <Text style={{ fontFamily: SERIF, fontSize: grootte, lineHeight: Math.round(grootte * 1.7), color: kleur.inkt }}>
      {tekst.split(/([\p{L}\d]+)/u).map((stuk, i) => {
        if (!/^[\p{L}\d]+$/u.test(stuk)) return stuk;
        teller += 1;
        const weg = stand > 0 && !open.includes(i) && (stand !== 1 || teller % 3 === 0);
        if (!weg) return <Text key={i} style={open.includes(i) ? { color: kleur.messing } : null}>{stuk}</Text>;
        const zicht = stand === 2 ? 1 : 0;
        return (
          <Text key={i} onPress={() => setOpen((o) => [...o, i])} suppressHighlighting>
            {stuk.slice(0, zicht)}<Text style={s.verborgen}>{zonderStaart(stuk.slice(zicht))}</Text>
          </Text>
        );
      })}
    </Text>
  );
}

export default function Oefenen() {
  const { nr } = useLocalSearchParams();
  const { staat, wissel } = useApp();
  const [plek, setPlek] = useState(Math.max(0, VRAGEN.findIndex((v) => v.nr === Number(nr))));
  const [stand, setStand] = useState(1);
  const v = VRAGEN[plek];
  const gekend = staat.gekend.includes(v.nr);
  const grootte = GROOTTES[staat.grootte];
  const ken = () => {
    if (!gekend) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    wissel('gekend', v.nr);
  };
  return (
    <>
      <Stack.Title>{`Vraag ${v.nr}`}</Stack.Title>
      <Stack.Toolbar>
        {bladerKnop({ symbool: 'chevron.left', label: 'Vorige vraag', uit: plek === 0, onPress: () => setPlek(plek - 1) })}
        <Stack.Toolbar.Spacer />
        <Stack.Toolbar.Button variant={gekend ? 'plain' : 'prominent'} tintColor={gekend ? kleur.tint : kleur.knop} onPress={ken}>
          {gekend ? 'Gekend ✓' : 'Ik ken dit antwoord'}
        </Stack.Toolbar.Button>
        <Stack.Toolbar.Spacer />
        {bladerKnop({ symbool: 'chevron.right', label: 'Volgende vraag', uit: plek === VRAGEN.length - 1, onPress: () => setPlek(plek + 1) })}
      </Stack.Toolbar>
      <ScrollView style={s.vlak} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={s.inhoud}>
        <SegmentedControl values={STANDEN} selectedIndex={stand} style={s.standen}
          onChange={(e) => setStand(e.nativeEvent.selectedSegmentIndex)} />
        <Text accessibilityRole="header" style={[s.vraag, { fontSize: grootte + 3, lineHeight: Math.round((grootte + 3) * 1.3) }]}>{v.vraag}</Text>
        <OefenTekst key={`${v.nr}-${stand}`} tekst={zonderRefs(v.antwoord)} stand={stand} grootte={grootte} />
        {stand > 0 && <Text style={s.hint}>Tik op een verborgen woord om het te zien.</Text>}
      </ScrollView>
    </>
  );
}

const s = StyleSheet.create({
  vlak: { flex: 1, backgroundColor: kleur.vlak },
  inhoud: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 40 },
  standen: { height: 36, marginHorizontal: -4, marginBottom: 24 },
  vraag: { fontFamily: SERIF, fontWeight: '700', color: kleur.inkt, marginBottom: 14 },
  verborgen: { color: 'transparent', textDecorationLine: 'underline', textDecorationColor: kleur.stil },
  hint: { fontSize: 15, color: kleur.stil, marginTop: 20 },
});
