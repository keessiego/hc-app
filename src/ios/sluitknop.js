import { Stack, useRouter } from 'expo-router';

export default function SluitKnop() {
  const router = useRouter();
  return (
    <Stack.Toolbar placement="right">
      <Stack.Toolbar.Button icon="xmark" accessibilityLabel="Sluiten" onPress={() => router.back()} />
    </Stack.Toolbar>
  );
}
