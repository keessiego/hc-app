// De titel van het leesscherm: een glazen knop die alle zondagen of artikelen uitklapt.
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { kleur } from './app';
import { Symbool } from './onderdelen';
import Raster from './raster';

const GLAS = isLiquidGlassAvailable() && isGlassEffectAPIAvailable();
// Vanaf iOS 26 loopt de pagina door onder de titelbalk; daarvoor begint ze eronder.
const BALK = 58;

export function TitelKnop({ titel, ander, breedte, open, onPress }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${titel}, ${ander}`}
      accessibilityState={{ expanded: open }} hitSlop={4}
      style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.95 : 1 }] })}>
      <GlassView pointerEvents="none" style={[s.knop, { minWidth: breedte }, !GLAS && { backgroundColor: kleur.vul }]}>
        <Text maxFontSizeMultiplier={1.1} style={s.knopTekst}>{titel}</Text>
        <Symbool naam={open ? 'chevron.up' : 'chevron.down'} maat={13} tint={kleur.inkt} dikte="semibold" />
      </GlassView>
    </Pressable>
  );
}

export function TitelMenu({ open, groepen, huidig, kies, onSluit }) {
  const rand = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const t = useRef(new Animated.Value(0)).current;
  const rol = useRef(null);
  const inhoud = useRef(null);
  const tegel = useRef(null);
  const [zichtbaar, setZichtbaar] = useState(open);
  const [stilstand, setStilstand] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setStilstand).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setStilstand);
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (open) setZichtbaar(true);
    Animated.timing(t, {
      toValue: open ? 1 : 0, duration: stilstand ? 0 : open ? 260 : 160,
      easing: open ? Easing.out(Easing.cubic) : Easing.in(Easing.quad), useNativeDriver: true,
    }).start(({ finished }) => { if (finished && !open) setZichtbaar(false); });
  }, [open, stilstand, t]);

  // Open het raster bij wat je leest.
  const naarHuidig = useCallback(() => {
    if (!tegel.current || !inhoud.current) return;
    tegel.current.measureLayout(inhoud.current, (_x, y) => rol.current?.scrollTo({ y: Math.max(0, y - 140), animated: false }), () => {});
  }, []);

  if (!zichtbaar) return null;
  const boven = GLAS ? rand.top + BALK : 8;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={open ? 'auto' : 'none'} accessibilityViewIsModal={open} onAccessibilityEscape={onSluit}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onSluit} accessibilityRole="button" accessibilityLabel="Inklappen" />
      <Animated.View style={[s.menu, {
        top: boven, maxHeight: height * 0.68,
        transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.02, 1] }) }],
      }]}>
        <GlassView style={[s.glas, !GLAS && { backgroundColor: kleur.cel }]}>
          <ScrollView ref={rol} contentInsetAdjustmentBehavior="never" onContentSizeChange={naarHuidig}>
            <View ref={inhoud} collapsable={false} style={s.inhoud}>
              <Raster groepen={groepen} huidig={huidig} doelRef={tegel} kies={kies} />
            </View>
          </ScrollView>
        </GlassView>
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  knop: { height: 44, paddingHorizontal: 18, borderRadius: 22, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center' },
  knopTekst: { fontSize: 17, fontWeight: '600', color: kleur.inkt },
  menu: { position: 'absolute', left: 12, right: 12, transformOrigin: 'top' },
  glas: { flexShrink: 1, borderRadius: 34, borderCurve: 'continuous', overflow: 'hidden' },
  inhoud: { paddingHorizontal: 14, paddingBottom: 18 },
});
