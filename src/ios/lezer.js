// Het leesscherm voor alle drie de geschriften: bladeren, de uitklapbare titel en de knoppenbalk.
import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { BOEKEN } from '../geschriften';
import { kleur } from './app';
import { bladerKnop } from './bladerknop';
import { TitelKnop, TitelMenu } from './titelmenu';

// `Pagina` krijgt { pagina, breedte, doel }; `doel` is het stuk waar de pagina bij opent.
export default function Lezer({ boek, pagina, stuk, Pagina }) {
  const { paginas, groepen, ander, vorige, volgende, breedte } = BOEKEN[boek];
  const router = useRouter();
  const { width } = useWindowDimensions();
  const start = Math.max(0, paginas.findIndex((p) => p.id === pagina));
  const [plek, setPlek] = useState(start);
  const [menu, setMenu] = useState(false);
  const [doel, setDoel] = useState({ pagina: paginas[start].id, stuk, keer: 0 });
  const plekRef = useRef(start);
  const lijst = useRef(null);

  const meld = useCallback((i) => {
    const n = Math.min(paginas.length - 1, Math.max(0, i));
    plekRef.current = n;
    setPlek(n);
  }, [paginas]);
  const ga = useCallback((i) => {
    if (i < 0 || i >= paginas.length) return;
    lijst.current?.scrollToOffset({ offset: i * width, animated: Math.abs(i - plekRef.current) === 1 });
    meld(i);
  }, [meld, paginas, width]);
  const kies = (t) => {
    setMenu(false);
    // Een nieuwe `keer` bouwt de pagina opnieuw op, zodat ze bij het gekozen artikel opent.
    if (t.stuk) setDoel((d) => ({ pagina: t.pagina, stuk: t.stuk, keer: d.keer + 1 }));
    ga(paginas.findIndex((p) => p.id === t.pagina));
  };

  // Houd dezelfde pagina in beeld als het toestel draait.
  useEffect(() => { lijst.current?.scrollToOffset({ offset: plekRef.current * width, animated: false }); }, [width]);

  const huidig = paginas[plek];
  return (
    <>
      <Stack.Title asChild><TitelKnop titel={huidig.titel} ander={ander} breedte={breedte} open={menu} onPress={() => setMenu((m) => !m)} /></Stack.Title>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button icon="textformat.size" accessibilityLabel="Weergave aanpassen" onPress={() => router.push('/weergave')} />
      </Stack.Toolbar>
      <Stack.Toolbar>
        {bladerKnop({ symbool: 'chevron.left', label: vorige, uit: plek === 0, onPress: () => ga(plek - 1) })}
        <Stack.Toolbar.Spacer />
        {bladerKnop({ symbool: 'chevron.right', label: volgende, uit: plek === paginas.length - 1, onPress: () => ga(plek + 1) })}
      </Stack.Toolbar>
      <FlatList ref={lijst} data={paginas} extraData={doel} horizontal pagingEnabled showsHorizontalScrollIndicator={false} bounces={false}
        style={s.lijst} keyExtractor={(p) => p.id} initialScrollIndex={start} initialNumToRender={1} windowSize={3}
        contentInsetAdjustmentBehavior="never" getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        onMomentumScrollEnd={(e) => meld(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => {
          const raak = item.id === doel.pagina;
          return <Pagina key={raak ? doel.keer : 'vast'} pagina={item} breedte={width} doel={raak ? doel.stuk : undefined} />;
        }} />
      {/* Houdt de linkerrand vrij van het bladeren, zodat de veeg terug van iOS werkt. */}
      <View collapsable={false} accessible={false} style={s.rand} />
      <TitelMenu open={menu} groepen={groepen} huidig={huidig.id} onSluit={() => setMenu(false)} kies={kies} />
    </>
  );
}

// Laat een pagina openen bij een bepaald stuk. Geef `meet(id, eerste)` aan onLayout van elk blok.
export function useDoel(doel) {
  const rol = useRef(null);
  const gesprongen = useRef(false);
  const meet = (id, eerste) => (e) => {
    if (id !== doel || gesprongen.current) return;
    gesprongen.current = true;
    const y = e.nativeEvent.layout.y;
    // Even wachten tot de hele pagina is opgemaakt; 110 is de hoogte van de balk bovenin.
    if (!eerste) setTimeout(() => rol.current?.scrollTo({ y: Math.max(0, y - 110), animated: false }), 80);
  };
  return { rol, meet };
}

const s = StyleSheet.create({
  rand: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 20 },
  lijst: { flex: 1, backgroundColor: kleur.vlak },
});
