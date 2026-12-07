import { ScrollView, StyleSheet, Text } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { TOTAAL_ZONDAGEN, ZONDAGEN } from '../../../tekst';
import { kleur } from '../../../ios/app';
import Raster from '../../../ios/raster';
import WeergaveKnop from '../../../ios/weergaveknop';

export default function Zondagen() {
  const router = useRouter();
  return (
    <>
      <Stack.Title large>Catechismus</Stack.Title>
      <WeergaveKnop />
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={s.inhoud}>
        <Raster vlak={kleur.cel} kies={(nr) => router.push(`/zondag/${nr}`)} />
        {ZONDAGEN.length < TOTAAL_ZONDAGEN && (
          <Text style={s.voet}>Dit is een testversie. Zondag {ZONDAGEN.length + 1} t/m {TOTAAL_ZONDAGEN} volgen later.</Text>
        )}
      </ScrollView>
    </>
  );
}

const s = StyleSheet.create({
  inhoud: { paddingHorizontal: 14, paddingBottom: 32 },
  voet: { fontSize: 13, lineHeight: 18, color: kleur.stil, paddingHorizontal: 4, paddingTop: 20 },
});
