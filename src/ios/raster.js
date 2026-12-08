import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SERIF, kleur } from './app';

// Zondagen of artikelen als cijfers, per groep. `doelRef` komt op de tegel of groep waar het menu bij opent.
export default function Raster({ groepen, huidig, doelRef, kies, vlak = kleur.vul }) {
  return groepen.map((g) => (
    <View key={g.id} ref={g.id === huidig && g.tegels.length > 1 ? doelRef : undefined} collapsable={false}>
      {g.titel ? <Text accessibilityRole="header" style={s.kop}>{g.titel}</Text> : <View style={s.ruimte} />}
      <View style={s.raster}>
        {g.tegels.map((t) => {
          const aan = t.id === huidig;
          return (
            <View key={t.id} ref={aan ? doelRef : undefined} collapsable={false} style={[s.vak, t.breed && s.breed]}>
              <Pressable onPress={() => kies(t)} accessibilityRole="button" accessibilityLabel={t.uitleg} accessibilityState={{ selected: aan }}
                style={({ pressed }) => [s.knop, { backgroundColor: aan ? kleur.tint : vlak }, pressed && { opacity: 0.5 }]}>
                <Text maxFontSizeMultiplier={1.2} style={[s.nummer, { color: aan ? kleur.vlak : kleur.inkt }, t.breed && s.woord]}>{t.label}</Text>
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
  ruimte: { height: 20 },
  raster: { flexDirection: 'row', flexWrap: 'wrap' },
  vak: { width: '20%', padding: 4 },
  breed: { width: '100%' },
  knop: { height: 58, borderRadius: 18, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  nummer: { fontFamily: SERIF, fontSize: 23, fontWeight: '600' },
  woord: { fontSize: 19 },
});
