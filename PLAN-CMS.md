# Plan — Sandro pflegt Bilder und Videos selbst

Entscheidungsvorlage, noch keine Umsetzung. Stand: 20.08.2026

---

## Worum es geht

Sandro soll Bilder tauschen, neue Strecken anlegen und das Showreel wechseln
können, ohne dass jemand Code anfasst. Ziel ist nicht „ein CMS haben", sondern:
**er macht es tatsächlich.** Alles darunter ist Beiwerk.

Das Werkzeug ist entschieden — **Sanity**. Diese Vorlage klärt, wie der Alltag
damit aussieht, was es kostet, was noch offen ist und wann wir es bauen.

---

## Entschieden: eigener Code statt Baukasten

Die Frage stand berechtigt im Raum — bei einem Fotografen, der laufend etwas
ändern will, wäre ein Baukasten naheliegend. Zwei Gründe, warum es trotzdem
beim eigenen Code bleibt:

**Der Übergang existiert nicht.** „Erst coden, später in einen Baukasten
überführen" geht technisch nicht. Baukästen sind geschlossene Systeme ohne
Import für fremden Code — man würde neu bauen. Webflow ist der halbe Sonderfall:
Es kann Code *exportieren*, nicht importieren, und der Export verliert das CMS.
Es ist also ein Entweder-oder, und das fällt jetzt.

**Sein Änderungsbedarf ist überwiegend Inhalt.** Genau da ist ein zugeschnittenes
CMS dem Baukasten *überlegen*, nicht unterlegen: weniger Klicks, in Reiter
geteilt, vom Handy bedienbar. Ein Baukasten würde ihm hier Arbeit hinzufügen.

Was er dabei behält, das ein Baukasten gekostet hätte: unkomprimierte
Bildqualität, schnelle Ladezeiten, **kein Cookie-Banner** (selbst gehostete
Schriften, keine Drittanbieter, kein Tracking) und das Design, das an seine
eigene Instagram-Handschrift angelehnt ist.

> **Das ehrliche Gegenargument bleibt stehen:** Eine mittelmäßige Seite, die
> gepflegt wird, schlägt eine schöne Seite, die verstaubt. Wenn er nach vier
> Monaten nicht rankommt, hat der Baukasten rückwirkend recht gehabt. Deshalb
> sind Anleitung und Screenrecording keine Kür — siehe Risiken.

---

## Wie es funktionieren wird

```
Sandro zieht ein Bild rein
      ↓
Sanity  (eigene Datenbank + Bild-CDN)
      ↓  Webhook beim Klick auf „Veröffentlichen"
Build läuft automatisch   ~90 Sekunden
      ↓
Live
```

**Das Repository wird dabei nicht angefasst.** Das ist der Punkt, der oft
missverstanden wird: Es wird nichts „gepusht". Und das ist gut so —
sonst wüchse die Git-Historie mit jedem Foto dauerhaft, und nach 200 Bildern
klont das Projekt niemand mehr. Inhalt und Code bleiben getrennt, er kann mit
keiner Aktion die Website kaputt machen.

Die **90 Sekunden muss er wissen**, sonst hält er es für kaputt. Gehört in die
Anleitung, erster Satz.

---

## Sein Alltag

Eine Adresse, ein Login: `sandro.sanity.studio`. Auf dem Handy als Icon auf den
Startbildschirm — fühlt sich an wie eine App.

| Was er will | Was er tut | Dauer |
|---|---|---|
| „Jetzt gerade" tauschen | Ein Bild, ein Satz | unter 1 Min |
| Journal-Eintrag | Titel, Bilder reinziehen, zwei Sätze | unter 3 Min |
| Bild in einem Projekt tauschen | Projekt öffnen, Bild antippen, neues reinziehen | 1 Min |
| Showreel wechseln | Videokachel antippen, Datei reinziehen | 2 Min |
| Neues Projekt anlegen | Titel, Kunde, Bilder, Text, Eckdaten | 15 Min |

Drei Details, die für einen Fotografen den Unterschied machen:

- **Bildausschnitt-Punkt.** Er setzt einmal fest, wo das Motiv sitzt. Danach
  stimmt der Ausschnitt in jedem Format — 16:9 im Hero, quadratisch in der
  Kachel, 4:5 in der Strecke. Kein mehrfaches Exportieren, und die Seite
  schneidet nie den Kopf ab. *Nebeneffekt: Wenn wir das Design später wechseln
  und sich Bildformate ändern, muss er nichts nacharbeiten.*
- **Keine Bildgrößen mehr.** Originaldatei rein, das CDN rechnet alle Größen
  und Formate.
- **Bildbeschreibung direkt am Bild**, mit Erklärung, wofür sie da ist.

---

## Das Video

Der Teil, an dem solche Setups meist hässlich werden — und ausgerechnet der ist
bei ihm zentral.

**Vorschlag: zum Start Videodatei direkt in Sanity.** Ein Login, gleiche Geste
wie beim Bild, keine Zusatzkosten. Für Showreel plus zwei, drei Projektclips
reicht das.

Bedingung: **web-fertige MP4** — Sanity wandelt nichts um. Für ihn kein Problem,
er schneidet ohnehin. Er bekommt ein Export-Preset (H.264, max. 1920 px breit,
für selbstlaufende Schleifen unter 3 MB). Vorgaben stehen in der Lieferliste
unter C5.

**Wenn Video später mehr Gewicht bekommt:** Mux-Plugin nachrüsten. Der Clou —
das läuft *innerhalb* von Sanity, er zieht die Datei weiterhin ins selbe
Studio, Mux übernimmt Umwandlung, adaptives Streaming und Standbild. Sein
Login-Prinzip bleibt. Alternativ **Bunny Stream**: deutlich günstiger und als
EU-Anbieter datenschutzrechtlich der bequemere Weg, dafür muss die Video-ID von
Hand ins Studio.

Nicht vorbauen. Erst die einfache Variante, umsteigen betrifft ein Feld.

---

## „Mal eine Kachel neu oder umstrukturieren"

Das ist der Anspruch, den er zusätzlich zu den Inhalten formuliert hat. Das
meiste davon deckt das entworfene Datenmodell **bereits ab**:

| Was er will | Wie es geht | Status |
|---|---|---|
| Neue Projektkachel auf der Startseite | Projekt anlegen, Häkchen „Auf der Startseite zeigen" | ✅ im Schema |
| Kacheln umsortieren | Zahl im Feld „Reihenfolge" — kleiner heißt weiter vorn | ✅ im Schema |
| Bildstreifen anders anordnen | Bilder im Streifen per Ziehen sortieren | ✅ im Schema |
| Projektseite anders aufbauen | Sechs Blöcke frei kombinieren und sortieren | ✅ im Schema |
| Journal-Eintrag frei gestalten | Dieselben sechs Blöcke | ✅ im Schema |
| Ganze Startseiten-Abschnitte an- oder abschalten und verschieben | — | ⬜ **fehlt noch** |

Nur der letzte Punkt fehlt: dass er etwa „Jetzt gerade" ausblenden oder das
Showreel über die Arbeiten ziehen kann. Dafür bekommt das Startseiten-Dokument
eine Abschnittsliste mit Ein-/Ausschalter und Sortierung.

**Bewusst nicht:** ein vollwertiger Seitenbaukasten mit freien Abschnitten. Das
wäre die Tür zurück zum Baukasten-Problem — er könnte das Gerüst zerlegen, das
die Seite trägt. Feste Abschnitte in wählbarer Reihenfolge geben ihm den
Spielraum, den er beschrieben hat, ohne dieses Risiko.

---

## Aufwand

Geprüft am echten Code, nicht geschätzt.

| Phase | Inhalt | Aufwand | Blockiert durch |
|---|---|---|---|
| **0** | Entscheidungen unten klären | — | ihr |
| **1** | Sanity-Projekt, Hosting, Domain anlegen | ~1 h | Accounts |
| **2** | Datenschicht auf Abfragen umbauen | 3–4 h | — |
| **3** | Bild-Komponente auf Sanity-CDN + Bildausschnitt | 2 h | — |
| **4** | Startseiten-Plätze neu verdrahten | 2 h | — |
| **5** | Projektseiten, Video-Feld | 2–3 h | — |
| **6** | Abschnitte der Startseite schaltbar und sortierbar machen | 3–4 h | — |
| **7** | Studio veröffentlichen, Webhook, Deploy | 2–3 h | Phase 1 |
| **8** | Vorhandene Inhalte übertragen | 2 h | Phase 7 |
| **9** | Anleitung + Screenrecording | 2–3 h | Phase 8 |
| **10** | Test inklusive Handy | 2 h | — |

**Rund 25–29 Stunden, also dreieinhalb Arbeitstage.** Nur die Phasen 1, 7, 8
und 9 brauchen eure Accounts — der Rest kann vorher laufen.

### Vier Dinge, die den Aufwand treiben

1. **Elf fest verdrahtete Bildplätze.** Hero-Streifen, die drei Akte, das
   Showreel-Standbild und „Jetzt gerade" sind im Code benannte Plätze. Aus einem
   CMS kommen keine Namen — es braucht ein Startseiten-Dokument mit expliziten
   Feldern und Prüfregeln (genau vier Bilder, genau drei Akte), sonst bricht
   das Raster.
2. **Die Bild-Komponente muss anders arbeiten.** Heute verarbeitet Astro lokale
   Dateien beim Build. Sanity-Bilder sind Remote-Adressen — Astro würde sie beim
   Build alle herunterladen und neu rechnen, was jeden Build zäh macht. Richtig
   ist, das Sanity-CDN rechnen zu lassen. Das ist zugleich die Voraussetzung
   dafür, dass der Bildausschnitt-Punkt überhaupt greift.
3. **Anleitung und Screenrecording sind nicht optional.** Ohne sie nutzt er das
   Studio nicht, und dann war alles davor umsonst.
4. **Inhalte einmalig übertragen.** Alles, was heute im Code steht, muss einmal
   von Hand ins Studio.

---

## Entscheidungen, die anstehen

### 1. Wem gehören die Accounts?

**Empfehlung: Sandro.** Sanity, Hosting und Domain sollten auf ihn laufen, nicht
auf dich. Sonst hängt sein Geschäft an deinen Zugängen, und beim Übergeben wird
es unangenehm. Du lässt dich als Mitarbeiter einladen — umgekehrt ist es später
mühsam zu drehen.

### 2. Wo wird gehostet?

| Option | Für | Gegen |
|---|---|---|
| **Netlify oder Vercel** *(Empfehlung)* | Build-Hook und Astro-Anbindung am einfachsten | US-Anbieter, braucht Auftragsverarbeitungsvertrag |
| **Cloudflare Pages** | günstig, gute Abdeckung | etwas mehr Einrichtung |
| **Deutscher Hoster, statisch** | datenschutzrechtlich unstrittig | Deploy-Kette muss selbst gebaut werden |

### 3. Live-Vorschau jetzt oder später?

Sanity kann die echte Website mit Bearbeiten-Overlay zeigen — er klickt auf der
Seite auf das Bild, das er meint. Das ist die intuitivste Variante, **setzt aber
Server-Rendering und Draft-Modus voraus**, also deutlich mehr als das jetzige
statische Setup.

**Empfehlung: später.** Erst soll er es überhaupt benutzen. Wenn das läuft und
er sagt „ich finde die Stelle nicht", rüsten wir es nach.

### 4. Eigener Code oder Baukasten? — *entschieden, siehe oben*

Eigener Code mit Sanity, plus schaltbare Abschnitte auf der Startseite.

### 5. Wann bauen wir das?

**Empfehlung: früh, parallel zum Rest.** Zwei Gründe:

- Der Umbau hängt **nicht** an der Designentscheidung. Alle sieben Richtungen
  teilen dasselbe Gerüst, nur Farbe, Schrift und Maße unterscheiden sich. Die
  Plätze bleiben also gleich, egal welche Richtung gewinnt.
- Der **Inhalt ist der längste Engpass**, nicht der Code. Sobald das Studio
  steht, kann Sandro anfangen zu füllen, während Rechte geklärt und
  Kundenstimmen eingesammelt werden. Das nimmt Wochen aus dem Zeitplan.

Dagegen spricht nur: Wir übertragen einmal Platzhalter-Inhalte, die später
sowieso ersetzt werden. Das sind rund zwei Stunden — verkraftbar gegenüber dem
Zeitgewinn.

---

## Was schon vorbereitet ist

Das **Datenmodell steht** und liegt unter `sanity/` im Repository: acht
Dokumenttypen, sechs Inhaltsblöcke, alle Feldtitel und Erklärungen auf Deutsch
und an Sandro gerichtet. Der Website-Build ist davon unberührt.

Das ist bewusst der Teil, der zuerst kommen musste — er erzwingt genau die
Entscheidung aus Punkt 1 der Aufwandstreiber (welche Plätze gibt es auf der
Startseite). Einrichtungsschritte stehen in `sanity/README.md`.

---

## Risiken

| Risiko | Gegenmaßnahme |
|---|---|
| Er nutzt es nicht | Formulare in Reiter geteilt, nichts länger als ein Handybildschirm. Anleitung plus Screenrecording sind Teil der Lieferung, nicht optional. |
| Video zu groß hochgeladen | Feld-Erklärung nennt die Grenze; Export-Preset liegt bei. Notfalls Mux nachrüsten. |
| Freigrenzen von Sanity gerissen | Vor dem Launch am dann aktuellen Preismodell prüfen. Bei diesem Umfang unkritisch. |
| Er löscht versehentlich etwas | Sanity hat Versionsverlauf und Wiederherstellung. Einzelstücke sind gegen Löschen gesperrt. |
| Bilder mit Kennzeichen oder Gesichtern gehen live | Bleibt ein Menschen-Thema, kein technisches. Steht in der Lieferliste unter A1 und gehört in die Anleitung. |
