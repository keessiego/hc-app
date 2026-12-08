import { useState } from 'react';
import { ScrollView } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import SegmentedControl from '@react-native-segmented-control/segmented-control';
import { BOEKEN, GESCHRIFTEN } from '../../../geschriften';
import { kleur } from '../../../ios/app';
import Raster from '../../../ios/raster';
import WeergaveKnop from '../../../ios/weergaveknop';

export default function Lezen() {
  const router = useRouter();
  const [plek, setPlek] = useState(0);
  const { id, titel } = GESCHRIFTEN[plek];
  const kies = (t) => router.push(id === 'hc' ? `/zondag/${t.pagina}` : `/boek/${id}/${t.pagina}${t.stuk ? `?stuk=${t.stuk}` : ''}`);
  return (
    <>
      <Stack.Title large>{titel}</Stack.Title>
      <WeergaveKnop />
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ paddingHorizontal: 14, paddingTop: 8, paddingBottom: 32 }}>
        <SegmentedControl values={GESCHRIFTEN.map((g) => g.kort)} selectedIndex={plek} style={{ height: 38, marginHorizontal: 4 }}
          onChange={(e) => setPlek(e.nativeEvent.selectedSegmentIndex)} />
        <Raster groepen={BOEKEN[id].groepen} vlak={kleur.cel} kies={kies} />
      </ScrollView>
    </>
  );
}
