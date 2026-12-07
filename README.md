# Heidelbergse Catechismus

App voor iPhone en Android, gebouwd met Expo (SDK 58). Met alle 52 zondagen in de klassieke tekst.

## Testen in Expo Go

Elke wijziging op `main` wordt automatisch gepubliceerd via GitHub (zie `.github/workflows/publiceren.yml`). Daarvoor moet het geheim `EXPO_TOKEN` in de instellingen van deze repository staan. Open op expo.dev het project, kies Updates, open de nieuwste en scan de QR-code. `runtimeVersion` in `app.json` moet passen bij de SDK-versie van Expo Go.

Vanaf een computer met Node.js 22.13+ (22-reeks) of 24.3+ (24-reeks): `npm install` en daarna `npx expo start`.

## Waar staat wat

| Map of bestand | Inhoud |
| --- | --- |
| `src/zondagen.js` | Alle vragen, antwoorden en bijbelverwijzingen, voor beide versies |
| `src/tekst.js` | Indeling in delen en het zoeken |
| `src/opslag.js` | Wat je bewaart, leert en instelt |
| `src/app`, `src/ios` | iPhone-versie met onderdelen van iOS zelf (Liquid Glass vanaf iOS 26) |
| `App.js` | Android-versie |
| `.maestro/iphone.yaml` | Kliktest voor de iPhone-versie, te starten op GitHub via Actions, iPhone-test |

## Tekst

De tekst staat in `src/zondagen.js` en is automatisch overgenomen uit GBS Bijbel Online (bijbel-statenvertaling.com), via [StatenBijbel](https://github.com/Willgo97/StatenBijbel). De oorspronkelijke tekst is rechtenvrij, maar de GBS vermeldt copyright bij haar uitgaven. Vraag de GBS om toestemming voordat de app in de App Store of Play Store komt. Met de hand aangevuld: de tien geboden bij vraag 92, Gen. 3 bij vraag 7a en Jes. 53 bij vraag 19c.

Een letter tussen accolades, zoals `{a}`, verwijst naar de bijbelteksten met die letter in `refs`.
