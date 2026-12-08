import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import Constants from 'expo-constants';
import SegmentedControl from '@react-native-segmented-control/segmented-control';
import Slider from '@react-native-community/slider';
import { GROOTTES } from '../opslag';
import { VRAGEN } from '../tekst';
import { SERIF, kleur, useApp } from '../ios/app';
import SluitKnop from '../ios/sluitknop';

const THEMAS = ['systeem', 'licht', 'donker'];

export default function Weergave() {
  const { staat, wijzig } = useApp();
  const grootte = GROOTTES[staat.grootte];
  return (
    <>
      <SluitKnop />
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={s.inhoud}>
        <Text style={[s.voorbeeld, { fontSize: grootte, lineHeight: Math.round(grootte * 1.45) }]}>{VRAGEN[0].vraag}</Text>
        <View style={s.schuif}>
          <Text allowFontScaling={false} style={{ fontSize: 15, color: kleur.stil }}>A</Text>
          <Slider style={s.vul} minimumValue={0} maximumValue={GROOTTES.length - 1} step={1} value={staat.grootte}
            minimumTrackTintColor={kleur.tint} accessibilityLabel="Lettergrootte"
            onValueChange={(x) => { const n = Math.round(x); if (n !== staat.grootte) wijzig({ grootte: n }); }} />
          <Text allowFontScaling={false} style={{ fontSize: 26, color: kleur.stil }}>A</Text>
        </View>
        <Text style={s.kop}>Kleuren</Text>
        <SegmentedControl values={['Systeem', 'Licht', 'Donker']} selectedIndex={THEMAS.indexOf(staat.thema)} style={{ height: 36 }}
          onChange={(e) => wijzig({ thema: THEMAS[e.nativeEvent.selectedSegmentIndex] })} />
        <View style={s.schakel}>
          <Text style={[s.vul, s.label]}>Bijbelverwijzingen tonen</Text>
          <Switch value={staat.verwijzingen} onValueChange={(verwijzingen) => wijzig({ verwijzingen })} accessibilityLabel="Bijbelverwijzingen tonen" trackColor={{ true: kleur.tint }} />
        </View>
        <Text style={s.voet}>Klassieke tekst van de drie belijdenisgeschriften. Wat je bewaart en leert, blijft op dit toestel. Versie {Constants.expoConfig?.version}.</Text>
      </ScrollView>
    </>
  );
}

const s = StyleSheet.create({
  vul: { flex: 1 },
  inhoud: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 32 },
  voorbeeld: { fontFamily: SERIF, color: kleur.inkt, minHeight: 82 },
  schuif: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 8 },
  kop: { fontSize: 17, color: kleur.inkt, marginTop: 24, marginBottom: 10 },
  label: { fontSize: 17, color: kleur.inkt },
  schakel: { flexDirection: 'row', alignItems: 'center', minHeight: 52, marginTop: 18 },
  voet: { fontSize: 13, lineHeight: 18, color: kleur.stil, marginTop: 16 },
});
