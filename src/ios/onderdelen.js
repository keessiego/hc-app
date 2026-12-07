import { Children, Fragment } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { SERIF, kleur } from './app';

export function Symbool({ naam, maat = 20, tint = kleur.tint, dikte = 'regular' }) {
  return <SymbolView name={naam} size={maat} tintColor={tint} weight={dikte} resizeMode="scaleAspectFit" />;
}

export function SymboolKnop({ naam, label, onPress, tint, gekozen }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!gekozen }}
      style={({ pressed }) => [s.symboolKnop, pressed && s.ingedrukt]}>
      <Symbool naam={naam} maat={22} tint={tint} />
    </Pressable>
  );
}

// Gegroepeerde lijst zoals in de apps van Apple.
export function Groep({ titel, voet, children, inspring = 20 }) {
  const rijen = Children.toArray(children);
  return (
    <View style={s.groep}>
      {titel ? <Text accessibilityRole="header" style={s.groepTitel}>{titel}</Text> : null}
      <View style={s.groepVlak}>
        {rijen.map((rij, i) => (
          <Fragment key={rij.key}>
            {i > 0 && <View style={[s.scheiding, { marginLeft: inspring }]} />}
            {rij}
          </Fragment>
        ))}
      </View>
      {voet ? <Text style={s.groepVoet}>{voet}</Text> : null}
    </View>
  );
}

// `actie` is een eigen knop naast de rij, zodat VoiceOver hem los kan bedienen.
export function Rij({ onPress, links, titel, onder, rechts, actie, serif, pijl = true }) {
  const rij = (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.rij, actie && s.vul, pressed && { backgroundColor: kleur.druk }]}>
      {links != null && <Text maxFontSizeMultiplier={1.4} style={s.rijNummer}>{links}</Text>}
      <View style={s.vul}>
        <Text style={[s.rijTitel, serif && s.rijSerif]}>{titel}</Text>
        {typeof onder === 'string' ? <Text numberOfLines={2} style={s.rijOnder}>{onder}</Text> : onder}
      </View>
      {rechts}
      {pijl && <Symbool naam="chevron.right" maat={13} tint={kleur.vaag} dikte="semibold" />}
    </Pressable>
  );
  return actie ? <View style={s.metActie}>{rij}{actie}</View> : rij;
}

export function Leeg({ symbool, titel, tekst }) {
  return (
    <View style={s.leeg}>
      <Symbool naam={symbool} maat={48} tint={kleur.stil} />
      <Text accessibilityRole="header" style={s.leegTitel}>{titel}</Text>
      <Text style={s.leegTekst}>{tekst}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  vul: { flex: 1 },
  ingedrukt: { opacity: 0.4 },
  symboolKnop: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  groep: { marginHorizontal: 16, marginTop: 28 },
  groepTitel: { fontSize: 17, fontWeight: '600', color: kleur.stil, paddingHorizontal: 20, paddingBottom: 8 },
  groepVlak: { backgroundColor: kleur.cel, borderRadius: 26, borderCurve: 'continuous', overflow: 'hidden' },
  groepVoet: { fontSize: 13, lineHeight: 18, color: kleur.stil, paddingHorizontal: 20, paddingTop: 8 },
  scheiding: { height: StyleSheet.hairlineWidth, backgroundColor: kleur.lijn, marginRight: 20 },
  rij: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingVertical: 13, paddingHorizontal: 20 },
  metActie: { flexDirection: 'row', alignItems: 'center', paddingRight: 8 },
  rijNummer: { minWidth: 26, fontSize: 20, fontFamily: SERIF, fontWeight: '600', color: kleur.messing, alignSelf: 'flex-start' },
  rijTitel: { fontSize: 17, lineHeight: 23, color: kleur.inkt },
  rijSerif: { fontFamily: SERIF },
  rijOnder: { fontSize: 15, lineHeight: 20, color: kleur.stil, marginTop: 2 },
  leeg: { alignItems: 'center', paddingHorizontal: 40, paddingTop: 120 },
  leegTitel: { fontSize: 22, fontWeight: '700', color: kleur.inkt, marginTop: 16, textAlign: 'center' },
  leegTekst: { fontSize: 17, lineHeight: 23, color: kleur.stil, marginTop: 6, textAlign: 'center' },
});
