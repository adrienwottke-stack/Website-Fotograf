# Feedback für die Website bearbeiten

Sandro kann auf seinem bestehenden Prüfboard weiter auf die passende Vorschau zeigen, sprechen oder eine Notiz hinterlassen. Der Runner liest eine Revision, übersetzt die Änderung in überprüfbare Kriterien und erzeugt einen **lokal geprüften Änderungsvorschlag**. Manuelle Übertragung in Tickets entfällt beim Boardimport.

## Start im Projektordner

| Eingang | Befehl |
|---|---|
| Vorhandener lokaler R4-Boardexport | `node workflow/run.mjs board "C:/Pfad/zum/board.json"` |
| Aktuelles R4-Board lesen, Zugang über die Umgebungsvariable `SANDRO_REVIEW_KEY` | `node workflow/run.mjs board` |
| Freitext, Screenshot oder vorbereitete Quellen als Ordner | `node workflow/run.mjs run "C:/Pfad/zur/Runde"` |
| Historischen Zixspeed-Auftrag als Probelauf starten | `node workflow/run.mjs run workflow/beispiel` |
| Ablauf mit simulierten Modellantworten testen | `node --test workflow/run.test.mjs` |

Im Quellenordner reichen ein kurzer Text und die zugehörigen Anhänge. Der Runner versteht UTF-8-Text, Markdown, JSON, PNG, JPEG und WebP. Beim R4-Import übernimmt er Route, Prüfpunkt-ID, Revision, Notiz und den Status jeder Transkription. Ein Häkchen steht für „angesehen“. Auch angehaktes Feedback fließt vollständig ein. Ein leeres Board beendet den Lauf ohne Modellaufruf. Für ältere Video-/PDF-Lieferungen die vorhandene Aufbereitung verwenden, etwa Transkript und Standbild der Geste mit derselben Zeitmarke. Die Rohmedien bleiben privat.

Vorausgesetzt werden Node 22 oder neuer, Git, installierte Website-Abhängigkeiten, eine angemeldete Codex CLI mit Zugriff auf die drei aufgeführten Modelle und Playwright mit Chromium. Das Projekt kann die vorhandene Codex-Node-Laufzeit verwenden. Bei abweichender Browserinstallation setzt `WORKFLOW_CHROMIUM` den Pfad zur ausführbaren Datei. Die Kosten der Modellaufrufe hängen vom genutzten Codex-Zugang und dem Umfang der Quellen ab.

## Was bei einer Runde passiert

| Schritt | Verantwortung | Bedingung für den nächsten Schritt |
|---|---|---|
| Eingang einfrieren | Node | Quelleninhalt, Git-Ausgangsstand und Runner-Version ergeben eine Lauf-ID. Eine zweite Ausführung desselben Stands verwendet vorhandene Ergebnisse. |
| Wünsche erfassen | GPT-6.2 Sol, medium | Pro Wunsch liegen Quelle, Fundstelle, Scope, betroffene Dateien sowie beobachtbare Kriterien vor. Ein späterer Wunsch kann einen älteren im selben Bereich ablösen. |
| Quellen unabhängig abgleichen | GPT-6.2 Astra, high | Der Prüfer kann die Originale lesen und kontrolliert Vollständigkeit in beiden Richtungen. Bei einem Befund geht das Register einmal gezielt an den Analysten zurück. |
| Umsetzen | GPT-6.2 Sol, high | Ein frischer Agent pro Arbeitspaket bearbeitet nur seine Dateien in einem separaten Git-Kandidaten. Der Runner überprüft den Diff und setzt lokale Zwischenstände. |
| Bauen und messen | Astro und Chromium | Jeder Prüffall läuft mit seinem Zielpfad, seiner Breite, seinem Zustand und seinem Zielelement. Exakte Zeilen, Text und Kanten lassen sich messen. Ein fehlender Screenshot verhindert den Abschluss. |
| Wirkung beurteilen | GPT-6.1 Terra, high | Unabhängiger Vergleich von Wunsch, Quellbild und Kandidatenansicht. Höchstens vier Ansichten desselben Punkts je Aufruf. Ein Urteil je Fall ist erforderlich. |
| Nachbessern | Runner und zuständiger Umsetzer | Fehler gehen mit Route, Breite und Beobachtung zurück. Nach zwei Reparaturversuchen endet der Lauf mit den offenen Befunden. Ein erfolgreicher Reparaturlauf prüft die betroffenen Rundenzusammenhänge erneut. |
| Übergeben | Node | `ABGLEICH.md` enthält pro Punkt Quelle, Wunsch und Ansichtsbelege. `candidate.patch` enthält den kumulierten Diff zum festgehaltenen Ausgangsstand. `status.json` nennt Commit, Patch-Hash, Fragen und zurückgestellte Punkte. |

Modellnamen im Runner sind die lokal gelisteten Codex-IDs `gpt-6.2-sol`, `gpt-6.2-astra` und `gpt-6.1-terra`. Die Auswahl ist eine Kosten-/Qualitätsentscheidung für dieses Projekt. Die Quellenprüfung läuft einmal pro Registerfassung. Technische Arbeit wie Versionsvergleich, Build, Screenshotaufnahme und Zustandswechsel braucht kein Modell. Die Modelle entscheiden über Interpretation und sichtbare Wirkung. Bei einer bewusst neu gestarteten Generation können ihre Antworten variieren.

Der Runner verarbeitet die freigegebenen Dateipakete der Reihe nach. Das vermeidet konkurrierende Änderungen an gemeinsamen Layout- und Mediendateien. Frühere Runden verwendeten bis zu drei parallele Schreibchats. Für einen größeren Auftrag lässt sich diese Variante wieder nutzen, sobald die Schreibbereiche tatsächlich unabhängig sind. Die vorliegende Implementierung nutzt serielles Schreiben.

## Greifbare Prüfkriterien

| Rückmeldung | Ticket und Nachweis |
|---|---|
| „Die Galerie ist noch nicht bündig.“ | Konkrete Projektseite und Referenzkante identifizieren. Für jede betroffene reguläre Reihe linke und rechte Außenkante messen, Ausnahme der letzten Reihe aus der aktuellen Quelle übernehmen. Für lange Galerien mehrere Bildausschnitte einschließlich Ende aufnehmen. |
| „Das andere Bild bei Reisen.“ | Benannten Hero-Slot, erwartetes Motiv, Gesamtzahl, betroffene Vergleichsslots und Reihenfolge der Galerie festhalten. Kandidat per Pfeil bis zum Zielslot bedienen. Bei zwei möglichen Slots und fehlendem eindeutigen Beleg genau diese zwei Ansichten zur Entscheidung vorlegen. |
| „Das Gesicht ist auf dem Handy abgeschnitten.“ | Exakte Kachel auf ihrer Ausgangsseite mit tatsächlich geladenem Foto bei der genannten Breite prüfen. Der sichtbare Ausschnitt und die Position der Textfläche gehören zum Beleg. |
| „Der Titel bricht falsch um.“ | Die Projektprobe misst jedes Zeichen im gerenderten Browser. Bei 375 px soll die schmale Karte zwei Zeilen mit „Zixspeed“ und „racing“ haben. Die breitere Karte führt denselben Titel einzeilig. |

Die Prüffälle stehen schon vor der Implementierung fest. Nach dem Build prüft Chromium vorgerenderte Seiten direkt mit ihren gebauten Dateien. Bei serverseitig gerenderten Seiten startet der Runner den lokalen Node-Server. Ein eigener `probe`-Lauf misst eine erreichbare Vorschau. Ein `probe-static`-Lauf verwendet den gebauten Client-Ordner mit HTML, Schriften, CSS und Bildern. Diese lokale Messung deckt keine Mailzustellung, physische Geräte oder Produktionskonfiguration ab.

```powershell
node workflow/run.mjs probe-static workflow/zixspeed.probe.json dist/client .cache/zixspeed-probe
node workflow/run.mjs probe-static workflow/galerien.probe.json dist/client .cache/galerien-probe
node workflow/run.mjs probe workflow/zixspeed.probe.json http://127.0.0.1:4321 .cache/zixspeed-preview
```

## Wiederaufnahme und Abschluss mit dem Kunden

Der Prozess schreibt seine Ergebnisse unter `.cache/feedback-runs/<Lauf-ID>/` und gibt den konkreten Pfad aus. Beim Neustart denselben Befehl verwenden. Exitcode 0 bedeutet abgeschlossener lokaler Umfang oder leerer Eingang, 2 bedeutet offene fachliche Punkte, 1 bedeutet technische Unterbrechung. Nach hartem Prozessabbruch kann eine `running.lock` bleiben. Die Datei enthält die Prozess-ID. Erst nach sicher beendetem Prozess diese einzelne Sperrdatei entfernen. Die vorhandenen Antwort- und Paketdateien bleiben für die Wiederaufnahme erhalten.

Eine fehlende Entscheidung erscheint gebündelt im Ergebnis. Beispiel „Meinst du Bild 7 oder 14?“ mit den beiden identifizierten Motiven. Klare unabhängige Punkte laufen weiter. Eine neue Antwort zusammen mit den ursprünglichen Quellen einlesen. Sobald sich die Eingaben oder die Websitebasis ändern, entsteht eine neue Lauf-ID.

Für einen beauftragten Release den Kandidaten gegen den festgehaltenen Ausgangsstand übernehmen, die tatsächliche Deployment-Revision und den Produktionsalias zuordnen und die betroffenen Fälle auf der öffentlichen Adresse wiederholen. Die gespeicherte `measurements.json` des letzten Durchlaufs kann direkt als Fallliste für `probe` dienen. Zusätzlich die neuen Live-Screens auf die visuellen Kriterien prüfen. Der Kunde erhält die bestehende Reviewansicht mit Links zu den geänderten Punkten. Seine Notizen bleiben erhalten. Die Kundenabnahme braucht seine ausdrückliche Rückmeldung zum konkreten Stand. Die Implementierung endet beim lokalen Kandidaten. Deployment, Kontaktaufnahme und Boardänderungen sind eigenständige Aktionen.

## Einsatz bei einem neuen Websiteprojekt

Vor dem ersten vollständigen Entwurf aus Briefing und Materialien einen Satz überprüfbarer Entscheidungen ableiten. Kundenaussagen, Präferenzen und Gestaltungsentscheidungen jeweils mit Herkunft erfassen. Ein kleiner klickbarer Ausschnitt mit echten Motiven reicht für die erste Richtungsentscheidung, etwa Hero plus eine Galerie auf Desktop und Mobil. Bei erteilter Gestaltungsfreiheit kann das Team diese Richtung selbst festlegen. Nur bei einer tatsächlich offenen Wahl bekommt der Kunde die betroffenen Varianten. Danach kann derselbe Ablauf alle Seiten und spätere Feedbackrunden begleiten. Pro Projekt werden Boardimport, Produktpfade, Build und Projektleitplanken angepasst.

## Wo n8n sich lohnt

Für dieses einzelne Projekt decken das vorhandene Sprachboard und der lokale Runner den Weg vom Feedback bis zum geprüften Kandidaten ab. Ein zweiter Orchestrator würde denselben Status führen. Bei mehreren parallel betreuten Kunden oder gewünschtem automatischem Start kann n8n als Eingang dienen. Ein zeitgesteuerter Abruf oder ein Boardereignis erzeugt einen Auftrag mit Projekt, Revision und Quellenverweis. Ein lokaler Worker holt ihn ab, führt denselben Runner aus und gibt Lauf-ID, Status sowie Belegpfad zurück. Bei einer offenen Entscheidung kann n8n bis zur Antwort warten. Der Hetzner-Server braucht dafür keinen direkten Zugriff auf den Windows-Arbeitsordner. Diese Anbindung ist eine Ausbaustufe.

[Codex im nichtinteraktiven Betrieb](https://developers.openai.com/codex/noninteractive/) · [n8n Wait](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.wait/)

