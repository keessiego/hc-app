import { Stack, useRouter } from 'expo-router';

export default function WeergaveKnop() {
  const router = useRouter();
  return (
    <Stack.Toolbar placement="right">
      <Stack.Toolbar.Button icon="textformat.size" accessibilityLabel="Weergave aanpassen" onPress={() => router.push('/weergave')} />
    </Stack.Toolbar>
  );
}
