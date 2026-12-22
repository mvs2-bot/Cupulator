# 🥣 Cupulator

Rezeptangaben schnell umrechnen: Gramm/Milliliter ↔ Cups (dazu EL, TL, oz, lb, Stick Butter, °F ↔ °C), direkt im Browser und offline: [mvs2-bot.github.io/Cupulator](https://mvs2-bot.github.io/Cupulator/)

## Funktionen

- **Rechner:** g/ml → Cups (Standard) und Cups → g/ml, Bruchdarstellung („1 ½ Cups + 2 EL“), feste Liste mit rund 170 Zutaten und toleranter Suche (Umlaute, Wortteile, Synonyme, englische Namen)
- **Ganzes Rezept:** Zutatenliste einfügen (deutsch oder englisch), jede Zeile wird erkannt und umgerechnet; Unbekanntes wie „3 Eier“ bleibt stehen
- **Rezept-Liste:** Zeilen sammeln, Menge auf ½×, 1,5×, 2× oder 3× umrechnen und kopieren (nur im Speicher, wird nicht gespeichert)
- **Backform:** Faktor zwischen zwei Formen (rund, eckig, US-Maße, eigene), auf Wunsch direkt auf die Rezept-Liste
- **Backofen:** °F ↔ °C, Umluft und britische Gas-Stufen
- **Spickzettel:** Gramm je Zutat für 1 Cup, ½ Cup, ¼ Cup und 1 EL, dazu Maße
- **Cup-Standard:** US-Cup (236,6 ml) oder metrisch (250 ml)
- **Hell/Dunkel:** gemeinsame Einstellung mit dem Dashboard (`overall-theme`)
- **PWA:** installierbar und offline nutzbar, kein Login, keine Datenbank

## Aufbau

- `index.html`: Markup und CSS
- `data.js`: Einheiten, Cup-Standards, Zutaten
- `app.js`: Rechenlogik und Oberfläche
- `sw.js`: Service Worker; bei neuen oder umbenannten Dateien die Cache-Version erhöhen
- `icon.svg`, `icons/`: App-Icon (Akzent Orange)

Teil des Dashboards [mvs2-bot.github.io](https://mvs2-bot.github.io/).
