import { ScrollView } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { GESCHRIFTEN, STUKKEN } from '../../../geschriften';
import { VRAGEN } from '../../../tekst';
import { kleur, useApp } from '../../../ios/app';
import { naarStuk } from '../../../ios/naar';
import { Groep, Leeg, Rij, SymboolKnop } from '../../../ios/onderdelen';
import WeergaveKnop from '../../../ios/weergaveknop';

export default function Bewaard() {
  const { staat, wissel } = useApp();
  const router = useRouter();
  const lijst = VRAGEN.filter((v) => staat.bewaard.includes(v.nr));
  const stukken = STUKKEN.filter((x) => staat.bewaard.includes(x.id));
  return (
    <>
      <Stack.Title large>Bewaard</Stack.Title>
      <WeergaveKnop />
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ paddingBottom: 32 }}>
        {lijst.length + stukken.length === 0 && (
          <Leeg symbool="bookmark" titel="Nog niets bewaard" tekst="Tik bij een vraag of artikel op de bladwijzer om die hier terug te vinden." />
        )}
        {lijst.length > 0 && (
          <Groep titel={GESCHRIFTEN[0].naam} inspring={58}>
            {lijst.map((v) => (
              <Rij key={v.nr} links={v.nr} serif pijl={false} titel={v.vraag} onder={`Zondag ${v.zondag}`}
                onPress={() => router.push(`/zondag/${v.zondag}?vraag=${v.nr}`)}
                actie={<SymboolKnop naam="bookmark.fill" gekozen tint={kleur.messing} label={`Vraag ${v.nr} niet meer bewaren`} onPress={() => wissel('bewaard', v.nr)} />} />
            ))}
          </Groep>
        )}
        {GESCHRIFTEN.slice(1).map((g) => {
          const rijen = stukken.filter((x) => x.boek === g.id);
          return rijen.length > 0 && (
            <Groep key={g.id} titel={g.naam}>
              {rijen.map((x) => (
                <Rij key={x.id} pijl={false} titel={x.plaats} onder={x.kop || x.tekst.replace(/\n/g, ' ')} onPress={() => router.push(naarStuk(x))}
                  actie={<SymboolKnop naam="bookmark.fill" gekozen tint={kleur.messing} label={`${x.plaats} niet meer bewaren`} onPress={() => wissel('bewaard', x.id)} />} />
              ))}
            </Groep>
          );
        })}
      </ScrollView>
    </>
  );
}
