import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { TOTAAL_ZONDAGEN, ZONDAGEN } from '../tekst';
import { kleur, useApp } from '../ios/app';
import SluitKnop from '../ios/sluitknop';

export default function Kies() {
  const { huidig } = useLocalSearchParams();
  const { spring } = useApp();
  const router = useRouter();
  return (
    <>
      <SluitKnop />
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={s.raster}>
        {Array.from({ length: TOTAAL_ZONDAGEN }, (_, i) => i + 1).map((nr) => {
          const er = ZONDAGEN.some((z) => z.nr === nr);
          const aan = nr === Number(huidig);
          return (
            <View key={nr} style={s.vak}>
              <Pressable disabled={!er} onPress={() => { spring(nr); router.back(); }} accessibilityRole="button" accessibilityLabel={`Zondag ${nr}`}
                accessibilityState={{ disabled: !er, selected: aan }}
                style={({ pressed }) => [s.knop, er && { backgroundColor: kleur.vul }, aan && { backgroundColor: kleur.tint }, pressed && { opacity: 0.5 }]}>
                <Text maxFontSizeMultiplier={1.2} style={[s.nummer, { color: aan ? kleur.vlak : er ? kleur.inkt : kleur.vaag, fontWeight: er ? '600' : '400' }]}>{nr}</Text>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
    </>
  );
}

const s = StyleSheet.create({
  raster: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32 },
  vak: { width: '16.66%', alignItems: 'center', paddingVertical: 4 },
  knop: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  nummer: { fontSize: 19 },
});
