# Heidelbergse Catechismus

App voor iPhone en Android, gebouwd met Expo (SDK 58). Deze testversie bevat zondag 1, 2 en 3 in de klassieke tekst.

## Testen in Expo Go

Elke wijziging op `main` wordt door Expo automatisch gepubliceerd (zie `.eas/workflows/expo-go.yml`). Open op expo.dev het project, kies Updates, open de nieuwste en scan de QR-code. `runtimeVersion` in `app.json` moet passen bij de SDK-versie van Expo Go.

## Testen in Expo Snack

1. Open [snack.expo.dev](https://snack.expo.dev) en kies SDK 58.
2. Vervang de inhoud van `App.js` door die uit deze repository.
3. Voeg de pakketten toe waar Snack om vraagt en open de app via "My Device" in Expo Go.

## Testen vanaf een computer

Nodig: Node.js 22.13 of nieuwer (22-reeks), of 24.3 of nieuwer (24-reeks).

```
npm install
npx expo install --check
npx expo start
```

Scan daarna de QR-code met je telefoon. Expo Go moet dezelfde SDK-versie ondersteunen.

## Tekst aanpassen

Alle vragen, antwoorden en bijbelverwijzingen staan bovenaan `App.js` in `ZONDAGEN`. Een letter tussen accolades, zoals `{a}`, verwijst naar de bijbeltekst met die letter in `refs`.

De tekst en vooral de bijbelverwijzingen moeten nog worden nagekeken:

- [ ] Zondag 1
- [ ] Zondag 2
- [ ] Zondag 3
