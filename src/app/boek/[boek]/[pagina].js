import { ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { GROOTTES } from '../../../opslag';
import { deelStuk, naamVan } from '../../../geschriften';
import { SERIF, kleur, useApp } from '../../../ios/app';
import Lezer, { useDoel } from '../../../ios/lezer';
import { SymboolKnop } from '../../../ios/onderdelen';

function Alineas({ tekst }) {
  const { staat } = useApp();
  const grootte = GROOTTES[staat.grootte];
  return tekst.split('\n').map((alinea, i) => (
    <Text key={i} style={{ fontFamily: SERIF, fontSize: grootte, lineHeight: Math.round(grootte * 1.55), color: kleur.inkt, marginTop: i ? 12 : 0 }}>{alinea}</Text>
  ));
}

function Stuk({ stuk, onLayout }) {
  const { staat, wissel } = useApp();
  const bewaard = staat.bewaard.includes(stuk.id);
  return (
    <View style={s.blok} onLayout={onLayout}>
      {stuk.label && <Text accessibilityRole="header" style={s.nummer}>{stuk.label}</Text>}
      <Alineas tekst={stuk.tekst} />
      <View style={s.acties}>
        <SymboolKnop naam="square.and.arrow.up" label={`Deel ${stuk.plaats}`} onPress={() => { Share.share({ message: deelStuk(stuk) }).catch(() => {}); }} />
        <SymboolKnop naam={bewaard ? 'bookmark.fill' : 'bookmark'} gekozen={bewaard} tint={bewaard ? kleur.messing : kleur.tint}
          label={bewaard ? `${stuk.plaats} niet meer bewaren` : `Bewaar ${stuk.plaats}`}
          onPress={() => { Haptics.selectionAsync().catch(() => {}); wissel('bewaard', stuk.id); }} />
      </View>
    </View>
  );
}

function Pagina({ pagina, breedte, doel }) {
  const { rol, meet } = useDoel(doel);
  return (
    <ScrollView ref={rol} style={{ width: breedte }} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={s.pagina}>
      <Text style={s.deel}>{naamVan(pagina.stukken[0].boek)}</Text>
      {pagina.kop && <Text accessibilityRole="header" style={s.kop}>{pagina.kop}</Text>}
      {pagina.stukken.map((x, i) => <Stuk key={x.id} stuk={x} onLayout={meet(x.id, i === 0)} />)}
      {pagina.dwalingen?.length > 0 && (
        <View style={s.verwerping}>
          <Text accessibilityRole="header" style={s.kop}>{pagina.verwerpingKop}</Text>
          <View style={{ marginTop: 12 }}><Alineas tekst={pagina.verwerping} /></View>
        </View>
      )}
      {pagina.dwalingen?.map((x) => <Stuk key={x.id} stuk={x} onLayout={meet(x.id, false)} />)}
    </ScrollView>
  );
}

export default function Boek() {
  const { boek, pagina, stuk } = useLocalSearchParams();
  return <Lezer boek={boek === 'dl' ? 'dl' : 'ngb'} pagina={pagina} stuk={stuk} Pagina={Pagina} />;
}

const s = StyleSheet.create({
  pagina: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 40 },
  deel: { fontSize: 15, color: kleur.stil },
  kop: { fontFamily: SERIF, fontSize: 24, lineHeight: 31, fontWeight: '700', color: kleur.inkt, marginTop: 6 },
  verwerping: { marginTop: 32, paddingTop: 20, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: kleur.lijn },
  blok: { paddingTop: 20 },
  nummer: { fontSize: 15, fontWeight: '600', color: kleur.messing, marginBottom: 6 },
  acties: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 6, marginRight: -11 },
});
