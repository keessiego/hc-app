import { Stack } from 'expo-router';

// Knop in de balk onderin. Het label is alleen voor VoiceOver; iOS toont het symbool.
export const bladerKnop = ({ symbool, label, uit, onPress }) => (
  <Stack.Toolbar.Button accessibilityLabel={label} disabled={uit} onPress={onPress}>
    <Stack.Toolbar.Icon sf={symbool} />
    <Stack.Toolbar.Label>{label}</Stack.Toolbar.Label>
  </Stack.Toolbar.Button>
);
