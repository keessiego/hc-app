import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DELEN, isErAl } from '../tekst';
import { SERIF, kleur } from './app';

// Alle zondagen als cijfer, per deel van de catechismus.
export default function Raster({ huidig, huidigRef, kies, vlak = kleur.vul }) {
  return DELEN.map((d) => (
    <View key={d.titel}>
      <Text accessibilityRole="header" style={s.kop}>{d.titel}</Text>
      <View style={s.raster}>
        {d.nummers.map((nr) => {
          const er = isErAl(nr);
          const aan = nr === huidig;
          return (
            <View key={nr} ref={aan ? huidigRef : undefined} collapsable={false} style={s.vak}>
              <Pressable disabled={!er} onPress={() => kies(nr)} accessibilityRole="button" accessibilityLabel={`Zondag ${nr}`}
                accessibilityState={{ disabled: !er, selected: aan }}
                style={({ pressed }) => [s.knop, er && { backgroundColor: vlak }, aan && { backgroundColor: kleur.tint }, pressed && { opacity: 0.5 }]}>
                <Text maxFontSizeMultiplier={1.2} style={[s.nummer, { color: aan ? kleur.vlak : er ? kleur.inkt : kleur.vaag, fontWeight: er ? '600' : '400' }]}>{nr}</Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  ));
}

const s = StyleSheet.create({
  kop: { fontSize: 17, lineHeight: 22, fontWeight: '600', color: kleur.stil, paddingHorizontal: 4, paddingTop: 24, paddingBottom: 8 },
  raster: { flexDirection: 'row', flexWrap: 'wrap' },
  vak: { width: '20%', padding: 4 },
  knop: { height: 58, borderRadius: 18, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  nummer: { fontFamily: SERIF, fontSize: 23 },
});
