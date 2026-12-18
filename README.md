# Pöhler & Poeten

Die statische Website auf https://poehlerundpoeten.de/ wird mit Node.js 22.14 oder neuer erzeugt. Es gibt keine npm-Abhängigkeiten für die Website.

## Ausgabe bauen

In einer frischen Arbeitskopie auf dem aktuellen Stand von main ausführen.

```sh
node build.mjs
node pruefen.mjs
python3 -m http.server 3907 --directory dist --bind 127.0.0.1
```

Der lokale Server dient zum Lesen und Testen. Die fertige Website liegt in dist/. Nur diesen Ordner im bestehenden Netlify-Projekt poehler-und-poeten-vorschau veröffentlichen. Bei einer automatischen Bereitstellung aus Git verwendet Netlify die Einstellungen in netlify.toml. Nach der Veröffentlichung vergleicht `node pruefen.mjs --live` die öffentlich ausgelieferten Dateien mit dem Build. Der Vergleich benötigt curl und ruft keine Affiliate-Ziele auf.

## Eine Geschichte ergänzen

- In inhalte.json unter articles einen eigenen Schlüssel anlegen. Den bisherigen Eintrag behalten. Eine feste URL über slug wählen und später beibehalten.
- title, label, category, lead, body, published (Berliner Datum im Format JJJJ-MM-TT), image und alt ergänzen. Das Datum event ist optional und bezeichnet den historischen Tag, an dem der Beitrag in „Heute vor …“ erscheint.
- Quellen mit Bezeichnung und HTTPS-Adresse in sources dokumentieren. Bei Kolumnen erfundene Szenen ausdrücklich kennzeichnen. KI-Illustrationen werden als solche ausgewiesen.
- Für Leserpost erst nach ausdrücklicher Freigabe durch Einsender und Redaktion die freigegebene Fassung mit category „Eure Geschichten“ und approved auf true aufnehmen. Keine unveröffentlichten Texte, Adressen oder Freigabebelege im öffentlichen Repository speichern.
- Optional per book einen passenden Buchtitel aus books auswählen. Nur bei geprüfter Ausgabe und passender Kennzeichnung einen Affiliate-Link aufnehmen.
- Bei bestätigter Nichtverfügbarkeit in inhalte.json am betroffenen Buch `"available": false` setzen. Der Verlag bleibt auf der Startseite und den Artikelseiten verlinkt. Nach erneuter Prüfung der Ausgabe und des Partnerlinks das Feld entfernen oder auf true setzen. Ein blockierter Abruf allein belegt keine Nichtverfügbarkeit.
- hero auf den neuen Schlüssel setzen. Unter cards drei andere Texte und möglichst unterschiedliche Bilder wählen. Die Reihenfolge im Archiv folgt dem Veröffentlichungsdatum. Bei gleichem Datum zählt die Reihenfolge der Einträge in articles.
- Die Fragen unter questions wechseln montags nach Berliner Zeit. Für ein bestimmtes Datum die Frage über den Index der Woche seit Montag, 14.12.2026, modulo Anzahl der Fragen setzen. Am Wochenende erscheint ein weiterer Archivtext. Passende Jahrestage haben Vorrang.

Vor dem Veröffentlichen Quellen und Rechte prüfen, Startseite, Artikel und Archiv mobil und am Desktop testen. Bei einer neuen Ausgabe die bisherigen Lesetipps, die Quellen und die rechtlichen Angaben erhalten. Der Webmaster pflegt montags die Lesetipps und veröffentlicht donnerstags ab dem 7. Januar 2027 eine geprüfte Geschichte. Er sendet keine E-Mails und ändert keine Domain-Einstellungen.
