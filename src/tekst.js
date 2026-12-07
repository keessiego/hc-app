// De tekst van de catechismus, gebruikt door de iPhone- en de Android-versie.
// {a} in een antwoord is een verwijzing; de bijbelteksten staan in `refs`.
// Nieuwe zondagen toevoegen: zet ze hieronder, de rest volgt vanzelf.

export const ZONDAGEN = [
  {
    nr: 1,
    deel: 'Inleiding',
    vragen: [
      {
        nr: 1,
        vraag: 'Wat is uw enige troost, beide in het leven en sterven?',
        antwoord:
          'Dat ik met lichaam en ziel, beide in het leven en sterven{a}, niet mijn{b}, maar mijns getrouwen Zaligmakers Jezus Christus eigen ben{c}, Die met Zijn dierbaar bloed voor al mijn zonden volkomenlijk betaald{d} en mij uit alle heerschappij des duivels verlost heeft{e}, en alzo bewaart{f}, dat zonder den wil mijns hemelsen Vaders geen haar van mijn hoofd vallen kan{g}, ja ook, dat mij alle ding tot mijn zaligheid dienen moet{h}; waarom Hij mij ook door Zijn Heiligen Geest van het eeuwige leven verzekert{i}, en Hem voortaan te leven van harte willig en bereid maakt{k}.',
        refs: {
          a: 'Rom. 14:8',
          b: '1 Kor. 6:19',
          c: '1 Kor. 3:23; Tit. 2:14',
          d: '1 Petr. 1:18, 19; 1 Joh. 1:7; 1 Joh. 2:2, 12',
          e: 'Hebr. 2:14; 1 Joh. 3:8; Joh. 8:34, 35, 36',
          f: 'Joh. 6:39; Joh. 10:28; 2 Thess. 3:3; 1 Petr. 1:5',
          g: 'Matth. 10:30; Luk. 21:18',
          h: 'Rom. 8:28',
          i: '2 Kor. 1:22; 2 Kor. 5:5; Ef. 1:14; Rom. 8:16',
          k: 'Rom. 8:14; 1 Joh. 3:3',
        },
      },
      {
        nr: 2,
        vraag: 'Hoeveel stukken zijn u nodig te weten, opdat gij in dezen troost zaliglijk leven en sterven moogt?',
        antwoord:
          'Drie stukken{a}. Ten eerste: hoe groot mijn zonden en ellende zijn{b}. Ten andere: hoe ik van al mijn zonden en ellende verlost worde{c}. En ten derde: hoe ik Gode voor zulke verlossing zal dankbaar zijn{d}.',
        refs: {
          a: 'Luk. 24:47; 1 Kor. 6:11; Tit. 3:3-7',
          b: 'Joh. 9:41; Joh. 15:22',
          c: 'Joh. 17:3; Hand. 4:12; Hand. 10:43',
          d: 'Ef. 5:10; Ps. 50:14; Matth. 5:16; 1 Petr. 2:12; Rom. 6:13; 2 Tim. 2:15',
        },
      },
    ],
  },
  {
    nr: 2,
    deel: 'Het eerste deel: van des mensen ellende',
    vragen: [
      { nr: 3, vraag: 'Waaruit kent gij uw ellende?', antwoord: 'Uit de wet Gods{a}.', refs: { a: 'Rom. 3:20' } },
      {
        nr: 4,
        vraag: 'Wat eist de wet Gods van ons?',
        antwoord:
          'Dat leert ons Christus in een hoofdsom, Matth. 22:37-40: Gij zult liefhebben den Heere, uw God, met geheel uw hart, en met geheel uw ziel, en met geheel uw verstand, en met geheel uw kracht{a}. Dit is het eerste en het grote gebod. En het tweede, aan dit gelijk, is: Gij zult uw naaste liefhebben als uzelven. Aan deze twee geboden hangt de ganse Wet en de Profeten.',
        refs: { a: 'Deut. 6:5; Lev. 19:18; Mark. 12:30; Luk. 10:27' },
      },
      {
        nr: 5,
        vraag: 'Kunt gij dit alles volkomenlijk houden?',
        antwoord: 'Neen ik{a}; want ik ben van nature geneigd God en mijn naaste te haten{b}.',
        refs: {
          a: 'Rom. 3:10, 20, 23; 1 Joh. 1:8, 10',
          b: 'Rom. 8:7; Ef. 2:3; Tit. 3:3; Gen. 6:5; Gen. 8:21; Jer. 17:9; Rom. 7:23',
        },
      },
    ],
  },
  {
    nr: 3,
    deel: 'Het eerste deel: van des mensen ellende',
    vragen: [
      {
        nr: 6,
        vraag: 'Heeft dan God den mens alzo boos en verkeerd geschapen?',
        antwoord:
          'Neen Hij; maar God heeft den mens goed{a} en naar Zijn evenbeeld geschapen{b}, dat is in ware gerechtigheid en heiligheid, opdat hij God zijn Schepper recht kennen, Hem van harte liefhebben en met Hem in de eeuwige zaligheid leven zou, om Hem te loven en te prijzen{c}.',
        refs: { a: 'Gen. 1:31', b: 'Gen. 1:26, 27', c: '2 Kor. 3:18; Kol. 3:10; Ef. 4:24' },
      },
      {
        nr: 7,
        vraag: 'Vanwaar komt dan zulke verdorven aard des mensen?',
        antwoord:
          'Uit den val en de ongehoorzaamheid onzer eerste voorouders, Adam en Eva, in het paradijs{a}, waar onze natuur alzo is verdorven geworden, dat wij allen in zonden ontvangen en geboren worden{b}.',
        refs: { a: 'Gen. 3; Rom. 5:12, 18, 19', b: 'Ps. 51:7; Gen. 5:3' },
      },
      {
        nr: 8,
        vraag: 'Maar zijn wij alzo verdorven, dat wij ganselijk onbekwaam zijn tot enig goed en geneigd tot alle kwaad?',
        antwoord: 'Ja wij{a}; tenzij dan dat wij door den Geest Gods wedergeboren worden{b}.',
        refs: {
          a: 'Gen. 8:21; Gen. 6:5; Job 14:4; Job 15:14, 16, 35; Joh. 3:6; Jes. 53:6',
          b: 'Joh. 3:3, 5; 1 Kor. 12:3; 2 Kor. 3:5',
        },
      },
    ],
  },
];

export const TOTAAL_ZONDAGEN = 52;
export const VRAGEN = ZONDAGEN.flatMap((z) => z.vragen.map((v) => ({ ...v, zondag: z.nr })));
// De indeling van alle 52 zondagen.
export const DELEN = [
  { titel: 'Inleiding', van: 1, tot: 1 },
  { titel: 'Het eerste deel: van des mensen ellende', van: 2, tot: 4 },
  { titel: 'Het tweede deel: van des mensen verlossing', van: 5, tot: 31 },
  { titel: 'Het derde deel: van de dankbaarheid', van: 32, tot: 52 },
].map((d) => ({ titel: d.titel, nummers: Array.from({ length: d.tot - d.van + 1 }, (_, i) => d.van + i) }));
export const isErAl = (nr) => ZONDAGEN.some((z) => z.nr === nr);

export const zonderRefs = (tekst) => tekst.replace(/\{[a-z]\}/g, '');
export const plat = (tekst) => tekst.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Zoekt op woord, vraagnummer, "zondag 2" of bijbelverwijzing.
export function zoek(invoer) {
  const term = plat(invoer.trim());
  if (!term) return [];
  const zondag = term.match(/^zondag\s*(\d+)$/);
  if (zondag) return VRAGEN.filter((v) => v.zondag === Number(zondag[1]));
  const nummer = term.match(/^(?:vraag\s*)?(\d+)$/);
  if (nummer) return VRAGEN.filter((v) => v.nr === Number(nummer[1]));
  return VRAGEN.filter((v) => plat(`${v.vraag} ${zonderRefs(v.antwoord)}`).includes(term)
    || Object.values(v.refs).some((r) => plat(r).includes(term)));
}

export const deelTekst = (v) => `Vraag ${v.nr}. ${v.vraag}\n\n${zonderRefs(v.antwoord)}\n\nHeidelbergse Catechismus, zondag ${v.zondag}`;
