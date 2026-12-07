import { Stack } from 'expo-router';
import { kleur } from './app';

// Elke tab heeft zijn eigen grote titel die bij scrollen inklapt.
export default function TabStapel() {
  return <Stack screenOptions={{ headerLargeTitleEnabled: true, headerTintColor: kleur.tint, headerTitleStyle: { color: kleur.inkt }, headerLargeTitleStyle: { color: kleur.inkt }, contentStyle: { backgroundColor: kleur.groep } }} />;
}
