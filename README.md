# Heidelbergse Catechismus

App voor iPhone en Android, gebouwd met Expo (SDK 58). Deze testversie bevat zondag 1, 2 en 3 in de klassieke tekst.

## Testen in Expo Go

Elke wijziging op `main` wordt automatisch gepubliceerd via GitHub (zie `.github/workflows/publiceren.yml`). Daarvoor moet het geheim `EXPO_TOKEN` in de instellingen van deze repository staan. Open op expo.dev het project, kies Updates, open de nieuwste en scan de QR-code. `runtimeVersion` in `app.json` moet passen bij de SDK-versie van Expo Go.

Vanaf een computer met Node.js 22.13+ (22-reeks) of 24.3+ (24-reeks): `npm install` en daarna `npx expo start`.

## Waar staat wat

| Map of bestand | Inhoud |
| --- | --- |
| `src/tekst.js` | Alle vragen, antwoorden en bijbelverwijzingen, voor beide versies |
| `src/opslag.js` | Wat je bewaart, leert en instelt |
| `src/app`, `src/ios` | iPhone-versie met onderdelen van iOS zelf (Liquid Glass vanaf iOS 26) |
| `App.js` | Android-versie |
| `.maestro/iphone.yaml` | Kliktest voor de iPhone-versie, te starten op GitHub via Actions, iPhone-test |

## Tekst nakijken

Pas de tekst aan in `src/tekst.js`. Een letter tussen accolades, zoals `{a}`, verwijst naar de bijbeltekst met die letter in `refs`. De tekst en vooral de verwijzingen moeten nog worden nagekeken:

- [ ] Zondag 1
- [ ] Zondag 2
- [ ] Zondag 3
