# Hero-Variante: Bildraum

**Abgelöst durch Adriens Korrektur vom 29.10.2026:** Die weitere Arbeit betrifft den durchgehenden Hintergrund aller Inhaltsbereiche und Unterseiten. Der bestehende Hero wird nicht weiter bearbeitet. Aktueller Einstieg: `http://127.0.0.1:4325/#entdecken`; `/hero-bildraum` leitet dorthin. Details: `BILDRAUM-WEBSITE.md`. Der folgende Abschnitt dokumentiert nur die vorherige Hero-Runde.

Stand 29.10.2026. Lokaler Gestaltungsvorschlag nach Adriens Auftrag, die fotografische Hintergrundebene aus Sandros Referenzen deutlicher aufzugreifen. Keine Veröffentlichung oder Kundenabnahme.

## Vorschau und Wiederanlauf

Eigene Vorschau: `http://127.0.0.1:4325/hero-bildraum`.

```powershell
node node_modules/astro/astro.js build --config astro.hero-two.config.mjs
node node_modules/astro/astro.js preview --config astro.hero-two.config.mjs --host 127.0.0.1 --port 4325
```

Der eigene Build liegt in `.cache/hero-two/dist/`, damit die Vorschauen paralleler Chats nicht überschrieben werden. Nach Änderungen vor der Preview erneut diesen Build ausführen.

## Dateigrenzen

- `src/pages/hero-bildraum.astro`: eigene vollständige Startseitenvariante, mit den bisherigen Inhaltsabschnitten unterhalb des neuen Heros.
- `src/components/HeroTwo.astro`, `src/styles/hero-two.css`: durchgehendes Hintergrundfoto, helle schwebende Navigation, versetzte Themenfenster, ausgesparte untere Ecke. Header-Overrides greifen nur mit dem eigenen Seitenmarker.
- `scripts/export-hero-two.mjs`, `src/data/hero-two.generated.json`: gezielter WebP-Export aus einem privaten Landschaftsoriginal, eigene Quer-/Hochformatausschnitte und gemessene Varianten. Der Portfolio-Gesamtexport wurde nicht erneut ausgeführt.
- `design-system/sandro-mondini/pages/hero-bildraum.md`: betrachtete Referenzen und daraus abgeleitete eigene Gestaltungsentscheidungen.
- `analyse/2026-10-29-hero-2/`: Desktop-, Mobil- und Tabletansicht sowie der kurze Prüfbericht.

## Parallele Chats beachten

Die Route `/hero-2` wurde während der Arbeit parallel mit einer anderen Hero-/Stream-Version belegt. Diese Datei nicht durch den Bildraum-Entwurf ersetzen. Der Bildraum wurde deshalb nach `/hero-bildraum` verlegt. Parallel entstandene Änderungen an `Startseite.astro`, `Base.astro`, weiteren Hero-Dateien und der Hauptstartseite wurden erhalten. Die gemeinsamen Komponenten werden von dieser Variante verwendet, nicht umgeschrieben.

## Geprüfter Umfang

Produktionsbuild mit der eigenen Konfiguration erfolgreich. Desktop 1280 × 800, Mobil 375 × 812 und Tablet 800 × 1000 betrachtet; kein horizontaler Seitenüberlauf, Hero-Bilder geladen, Themenlink und primärer Arbeitslink funktionieren. Mobiles Menü öffnet/schließt, Themenanker funktioniert. Header-Overrides bleiben auf der Variante; reduzierte Bewegung wird berücksichtigt. In diesem kurzen Durchlauf keine Browserfehler oder fehlgeschlagenen Ressourcenabrufe und keine automatisch geladene Filmquelle.

Ein überlagernder Intro-Container wurde korrigiert. Nach der visuellen Tabletprüfung wurde der Abstand zwischen Aktionen und Bildfenstern vergrößert und gezielt nachgeprüft. Hintergrund im gemessenen Desktopaufruf: 120.144 Byte; im Mobilaufruf: 48.942 Byte. Dies sind lokale Einzelmessungen des Hintergrundbilds, keine Zusage zur gesamten Website oder zu beliebigen Endgeräten.
