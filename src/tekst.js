// Hulpfuncties rond de tekst. De vragen en antwoorden zelf staan in zondagen.js.
import TEKST from './zondagen';

export const TOTAAL_ZONDAGEN = 52;
export const zonderRefs = (tekst) => tekst.replace(/\{[a-z]\}/g, '');

// De indeling van alle 52 zondagen.
export const DELEN = [
  { titel: 'Inleiding', van: 1, tot: 1 },
  { titel: 'Het eerste deel: van des mensen ellende', van: 2, tot: 4 },
  { titel: 'Het tweede deel: van des mensen verlossing', van: 5, tot: 31 },
  { titel: 'Het derde deel: van de dankbaarheid, die men Gode voor de verlossing schuldig is', van: 32, tot: 52 },
].map((d) => ({ titel: d.titel, nummers: Array.from({ length: d.tot - d.van + 1 }, (_, i) => d.van + i) }));

// `vraag` is de kale tekst; `vraagMetRefs` bevat ook de verwijzingsletters die soms in de vraag staan.
export const ZONDAGEN = TEKST.map((z) => ({
  ...z,
  deel: DELEN.find((d) => d.nummers.includes(z.nr)).titel,
  vragen: z.vragen.map((v) => ({ ...v, vraag: zonderRefs(v.vraag), vraagMetRefs: v.vraag })),
}));
export const VRAGEN = ZONDAGEN.flatMap((z) => z.vragen.map((v) => ({ ...v, zondag: z.nr })));
export const isErAl = (nr) => ZONDAGEN.some((z) => z.nr === nr);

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
