import { ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useApp } from '../ios/app';
import Raster from '../ios/raster';
import SluitKnop from '../ios/sluitknop';

export default function Kies() {
  const { huidig } = useLocalSearchParams();
  const { spring } = useApp();
  const router = useRouter();
  return (
    <>
      <SluitKnop />
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 32 }}>
        <Raster huidig={Number(huidig)} kies={(nr) => { spring(nr); router.back(); }} />
      </ScrollView>
    </>
  );
}
