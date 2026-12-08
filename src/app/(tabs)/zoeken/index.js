import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { GESCHRIFTEN, zoekStukken } from '../../../geschriften';
import { plat, zoek, zonderRefs } from '../../../tekst';
import { kleur } from '../../../ios/app';
import { naarStuk } from '../../../ios/naar';
import { Groep, Leeg, Rij } from '../../../ios/onderdelen';

function Fragment({ tekst, term }) {
  const plek = plat(tekst).indexOf(term);
  if (!term || plek < 0) return <Text numberOfLines={2} style={s.fragment}>{tekst}</Text>;
  const begin = plek > 40 ? tekst.indexOf(' ', plek - 35) + 1 : 0;
  return (
    <Text numberOfLines={3} style={s.fragment}>
      {begin > 0 ? '… ' : ''}{tekst.slice(begin, plek)}
      <Text style={s.treffer}>{tekst.slice(plek, plek + term.length)}</Text>
      {tekst.slice(plek + term.length)}
    </Text>
  );
}

export default function Zoeken() {
  const router = useRouter();
  const [invoer, setInvoer] = useState('');
  const term = plat(invoer.trim());
  const uitslag = useMemo(() => zoek(invoer), [invoer]);
  const stukken = useMemo(() => zoekStukken(invoer), [invoer]);
  return (
    <>
      <Stack.Title large>Zoeken</Stack.Title>
      <Stack.SearchBar placement="automatic" placeholder="Woord, vraag of bijbeltekst" autoCapitalize="none"
        onChangeText={(e) => setInvoer(e.nativeEvent.text)} onCancelButtonPress={() => setInvoer('')} />
      <ScrollView contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingBottom: 32 }}>
        {!term && (
          <Groep titel="Zo kun je zoeken">
            <Rij key="woord" pijl={false} titel="Op een woord" onder="Bijvoorbeeld: troost" onPress={() => setInvoer('troost')} />
            <Rij key="zondag" pijl={false} titel="Op een zondag of vraag" onder="Bijvoorbeeld: zondag 3" onPress={() => setInvoer('zondag 3')} />
            <Rij key="artikel" pijl={false} titel="Op een artikel" onder="Bijvoorbeeld: artikel 5" onPress={() => setInvoer('artikel 5')} />
            <Rij key="bijbel" pijl={false} titel="Op een bijbelboek" onder="Bijvoorbeeld: Rom." onPress={() => setInvoer('Rom.')} />
          </Groep>
        )}
        {term !== '' && uitslag.length + stukken.length === 0 && (
          <Leeg symbool="magnifyingglass" titel="Niets gevonden" tekst={`Er staat niets over “${invoer.trim()}” in. Probeer een korter woord.`} />
        )}
        {uitslag.length > 0 && (
          <Groep titel={uitslag.length === 1 ? `1 vraag met “${invoer.trim()}”` : `${uitslag.length} vragen met “${invoer.trim()}”`} inspring={58}>
            {uitslag.map((v) => (
              <Rij key={v.nr} links={v.nr} serif titel={v.vraag} onder={<Fragment tekst={zonderRefs(v.antwoord)} term={term} />}
                onPress={() => router.push(`/zondag/${v.zondag}?vraag=${v.nr}`)} />
            ))}
          </Groep>
        )}
        {GESCHRIFTEN.slice(1).map((g) => {
          const rijen = stukken.filter((x) => x.boek === g.id);
          return rijen.length > 0 && (
            <Groep key={g.id} titel={`${g.naam} (${rijen.length})`}>
              {rijen.map((x) => (
                <Rij key={x.id} titel={x.plaats} onder={<Fragment tekst={`${x.kop ? `${x.kop}. ` : ''}${x.tekst.replace(/\n/g, ' ')}`} term={term} />}
                  onPress={() => router.push(naarStuk(x))} />
              ))}
            </Groep>
          );
        })}
      </ScrollView>
    </>
  );
}

const s = StyleSheet.create({
  fragment: { fontSize: 15, lineHeight: 20, color: kleur.stil, marginTop: 3 },
  treffer: { backgroundColor: kleur.markeer, color: kleur.inkt },
});
