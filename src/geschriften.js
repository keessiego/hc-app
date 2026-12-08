// De drie belijdenisgeschriften in één vorm, zodat lezen, zoeken en bewaren overal hetzelfde werken.
import NGB from './geloofsbelijdenis';
import DL from './leerregels';
import { DELEN, ZONDAGEN, plat } from './tekst';

export const GESCHRIFTEN = [
  { id: 'hc', kort: 'Catechismus', titel: 'Catechismus', naam: 'Heidelbergse Catechismus' },
  { id: 'ngb', kort: 'Belijdenis', titel: 'Geloofsbelijdenis', naam: 'Nederlandse Geloofsbelijdenis' },
  { id: 'dl', kort: 'Leerregels', titel: 'Dordtse Leerregels', naam: 'Dordtse Leerregels' },
];

// Een stuk is een artikel of dwaling die je kunt bewaren, delen en vinden.
// `plaats` is de volledige vindplaats, `label` het kopje binnen de pagina.
const ngbPaginas = NGB.map((a) => ({
  id: String(a.nr),
  titel: `Artikel ${a.nr}`,
  kop: a.titel,
  stukken: [{ id: `ngb-${a.nr}`, boek: 'ngb', pagina: String(a.nr), nr: a.nr, kop: a.titel, plaats: `Artikel ${a.nr}`, tekst: a.tekst }],
}));

const dlPaginas = DL.map((h) => {
  const stuk = (id, label, nr, tekst) => ({
    id: `dl-${h.id}${id}`, boek: 'dl', pagina: h.id, nr, label, tekst,
    plaats: label ? `${h.titel}, ${label.toLowerCase()}` : h.titel,
  });
  return {
    id: h.id,
    titel: h.titel,
    kop: h.kop,
    stukken: h.tekst ? [stuk('', null, null, h.tekst)] : h.artikelen.map((t, i) => stuk(`-${i + 1}`, `Artikel ${i + 1}`, i + 1, t)),
    verwerpingKop: h.verwerpingKop,
    verwerping: h.verwerping,
    dwalingen: (h.dwalingen || []).map((t, i) => stuk(`-v${i + 1}`, `Dwaling ${i + 1}`, i + 1, t)),
  };
});

const tegel = (s) => ({ id: s.id, label: s.nr, uitleg: s.plaats, pagina: s.pagina, stuk: s.id });

// Alles wat het leesscherm nodig heeft. `groepen` vult het raster met cijfers.
export const BOEKEN = {
  hc: {
    paginas: ZONDAGEN.map((z) => ({ ...z, id: String(z.nr), titel: `Zondag ${z.nr}` })),
    ander: 'kies een andere zondag', vorige: 'Vorige zondag', volgende: 'Volgende zondag', breedte: 136,
    groepen: DELEN.map((d) => ({
      id: d.titel, titel: d.titel, tegels: d.nummers.map((nr) => ({ id: String(nr), label: nr, uitleg: `Zondag ${nr}`, pagina: String(nr) })),
    })),
  },
  ngb: {
    paginas: ngbPaginas,
    ander: 'kies een ander artikel', vorige: 'Vorig artikel', volgende: 'Volgend artikel', breedte: 136,
    groepen: [{ id: 'artikelen', titel: 'Artikelen', tegels: ngbPaginas.map((p) => ({ id: p.id, label: p.id, uitleg: p.titel, pagina: p.id })) }],
  },
  dl: {
    paginas: dlPaginas,
    ander: 'kies een ander deel', vorige: 'Vorig deel', volgende: 'Volgend deel', breedte: 190,
    groepen: dlPaginas.flatMap((p) => (p.dwalingen.length === 0
      ? [{ id: p.id, titel: null, tegels: [{ id: p.id, label: p.titel, uitleg: p.titel, pagina: p.id, breed: true }] }]
      : [
        { id: p.id, titel: `${p.titel}: ${p.kop[0].toLowerCase()}${p.kop.slice(1)}`, tegels: p.stukken.map(tegel) },
        { id: `${p.id}-v`, titel: 'Verwerping der dwalingen', tegels: p.dwalingen.map(tegel) },
      ])),
  },
};

export const STUKKEN = [...ngbPaginas, ...dlPaginas].flatMap((p) => [...p.stukken, ...(p.dwalingen || [])]);
const IDS = new Set(STUKKEN.map((s) => s.id));
export const isStuk = (id) => IDS.has(id);

let zoekindex = null;
// Zoekt in de geloofsbelijdenis en de leerregels, op woord of op "artikel 5".
export function zoekStukken(invoer) {
  const term = plat(invoer.trim());
  if (!term || /^(zondag|vraag)?\s*\d+$/.test(term)) return [];
  const artikel = term.match(/^artikel\s*(\d+)$/);
  if (artikel) return STUKKEN.filter((s) => s.nr === Number(artikel[1]) && s.label !== `Dwaling ${s.nr}`);
  if (!zoekindex) zoekindex = STUKKEN.map((s) => plat(`${s.kop || ''} ${s.tekst}`).replace(/\n/g, ' '));
  return STUKKEN.filter((_, i) => zoekindex[i].includes(term));
}

export const naamVan = (boek) => GESCHRIFTEN.find((g) => g.id === boek).naam;
export const deelStuk = (s) => `${naamVan(s.boek)}, ${s.plaats.toLowerCase()}${s.kop ? `\n${s.kop}` : ''}\n\n${s.tekst}`;
