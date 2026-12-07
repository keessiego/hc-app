import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { DELEN, TOTAAL_ZONDAGEN, ZONDAGEN, vraagBereik } from '../../../tekst';
import { SERIF, kleur, useApp } from '../../../ios/app';
import { Groep, Rij, Symbool } from '../../../ios/onderdelen';
import WeergaveKnop from '../../../ios/weergaveknop';

const GLAS = isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

function Regel({ naam, nummers }) {
  return (
    <View style={s.regel}>
      <Text maxFontSizeMultiplier={1.2} style={s.regelNaam}>{naam}</Text>
      <View style={s.plaatjes}>
        {nummers.map((n) => (
          <View key={n} style={s.plaat}><Text allowFontScaling={false} style={s.plaatTekst}>{n}</Text></View>
        ))}
      </View>
    </View>
  );
}

export default function Zondagen() {
  const { staat } = useApp();
  const router = useRouter();
  const huidig = ZONDAGEN.find((z) => z.nr === staat.laatst) || ZONDAGEN[0];
  const lees = (nr) => router.push(`/zondag/${nr}`);
  return (
    <>
      <Stack.Title large>Catechismus</Stack.Title>
      <WeergaveKnop />
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={s.inhoud}>
        <Pressable onPress={() => lees(huidig.nr)} accessibilityRole="button"
          accessibilityLabel={`Verder lezen, zondag ${huidig.nr}, ${vraagBereik(huidig)}`}
          style={({ pressed }) => [s.bord, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
          <Regel naam="Zondag" nummers={[huidig.nr]} />
          <Regel naam="Vraag" nummers={huidig.vragen.map((v) => v.nr)} />
          <GlassView pointerEvents="none" glassEffectStyle="clear" colorScheme="dark" style={[s.verder, !GLAS && s.verderVlak]}>
            <Text style={s.verderTekst}>Verder lezen</Text>
            <Symbool naam="arrow.right" maat={17} tint="#FFFFFF" dikte="semibold" />
          </GlassView>
        </Pressable>
        {DELEN.map((d, i) => (
          <Groep key={d.titel} titel={d.titel}
            voet={i === DELEN.length - 1 && ZONDAGEN.length < TOTAAL_ZONDAGEN
              ? `Dit is een testversie. Zondag ${ZONDAGEN.length + 1} t/m ${TOTAAL_ZONDAGEN} volgen later.` : null}>
            {d.zondagen.map((z) => (
              <Rij key={z.nr} titel={`Zondag ${z.nr}`} onder={z.vragen[0].vraag} onPress={() => lees(z.nr)} />
            ))}
          </Groep>
        ))}
      </ScrollView>
    </>
  );
}

const s = StyleSheet.create({
  inhoud: { paddingTop: 8, paddingBottom: 32 },
  bord: { marginHorizontal: 16, padding: 20, borderRadius: 32, borderCurve: 'continuous', backgroundColor: kleur.bord },
  regel: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  regelNaam: { fontFamily: SERIF, fontSize: 26, color: '#EAF1EE' },
  plaatjes: { flexDirection: 'row', gap: 6 },
  plaat: { minWidth: 46, height: 58, paddingHorizontal: 8, borderRadius: 10, borderCurve: 'continuous', backgroundColor: '#F7F8F4', alignItems: 'center', justifyContent: 'center' },
  plaatTekst: { fontFamily: SERIF, fontSize: 34, fontWeight: '600', color: '#14201D' },
  verder: { marginTop: 8, height: 50, borderRadius: 25, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  verderVlak: { backgroundColor: 'rgba(255,255,255,0.18)' },
  verderTekst: { fontSize: 17, fontWeight: '600', color: '#FFFFFF' },
});
