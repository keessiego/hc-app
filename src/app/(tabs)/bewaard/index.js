import { ScrollView } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { VRAGEN } from '../../../tekst';
import { kleur, useApp } from '../../../ios/app';
import { Groep, Leeg, Rij, SymboolKnop } from '../../../ios/onderdelen';
import WeergaveKnop from '../../../ios/weergaveknop';

export default function Bewaard() {
  const { staat, wissel } = useApp();
  const router = useRouter();
  const lijst = VRAGEN.filter((v) => staat.bewaard.includes(v.nr));
  return (
    <>
      <Stack.Title large>Bewaard</Stack.Title>
      <WeergaveKnop />
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ paddingBottom: 32 }}>
        {lijst.length === 0
          ? <Leeg symbool="bookmark" titel="Nog niets bewaard" tekst="Tik bij een vraag op de bladwijzer om die hier terug te vinden." />
          : (
            <Groep inspring={58}>
              {lijst.map((v) => (
                <Rij key={v.nr} links={v.nr} serif pijl={false} titel={v.vraag} onder={`Zondag ${v.zondag}`}
                  onPress={() => router.push(`/zondag/${v.zondag}?vraag=${v.nr}`)}
                  rechts={<SymboolKnop naam="bookmark.fill" gekozen tint={kleur.messing} label={`Vraag ${v.nr} niet meer bewaren`} onPress={() => wissel('bewaard', v.nr)} />} />
              ))}
            </Groep>
          )}
      </ScrollView>
    </>
  );
}
