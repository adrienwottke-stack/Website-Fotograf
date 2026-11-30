# Bildraum – Hintergrund für die gesamte Website

29.10.2026. Adriens Korrektur zur vorherigen Runde: Der Hero ist nicht Gegenstand der weiteren Arbeit. Der Hintergrund soll die Inhaltsbereiche beim Scrollen und die Unterseiten beim Weiterklicken begleiten. Lokale Entwurfsvariante; keine Veröffentlichung oder Kundenabnahme.

## Vorschau

`http://127.0.0.1:4325/#entdecken` startet direkt unter dem vorhandenen Hero. Alle regulären Inhaltsseiten auf Port 4325 benutzen denselben Hintergrund. `/hero-bildraum` leitet zum neuen Einstieg weiter.

```powershell
node node_modules/astro/astro.js build --config astro.hero-two.config.mjs
node node_modules/astro/astro.js preview --config astro.hero-two.config.mjs --host 127.0.0.1 --port 4325
```

Die weiterhin so benannte Konfiguration hat einen eigenen Build-/Cacheordner und aktiviert `PUBLIC_BILDRAUM_PREVIEW` ausschließlich für diese Vorschau. Andere Builds behalten ihre bisherige Darstellung. An `Base.astro` wurde nur die bedingte Einbindung ergänzt; die parallel bearbeiteten Hero-Dateien werden nicht verändert.

## Gestaltungsentscheidung

Erneut betrachtete Referenzen: die Pflanzenwebsite `IMG-20260819-WA0021.jpg` und „Fenster und Kachel Design Idee 1“ zeigen den Hintergrund als gemeinsame Umgebung der Inhaltsflächen. Die Bildfenster, ruhigen Textflächen und der freie Raum dazwischen bilden zusammen die Seite. Das ist die Grundlage für den neuen Vorschlag.

Zusätzlich wurden die vorhandenen Bildübersichten für Reisen, Autotreffen, Fahrzeugshootings, Events und Tiere gezielt verglichen. Gewähltes Material: `7IV05521.jpg` aus den Fahrzeugshootings, Drive-ID `171xak3oe2QLpcW5He397Q7UDrxQD4l4X`. Verwendet werden nur warme Lichter und Baumkronen im oberen beziehungsweise linken Bilddetail. Das Fahrzeug bleibt außerhalb der Hintergrundausschnitte. Die Wahl des Motivs und diese Ausarbeitung sind neue Entwurfsentscheidungen.

Eine einzelne ruhende Fotoebene begleitet die Seite. Themen- und Projektfenster sitzen direkt darauf; helle und warme Flächen tragen Überschriften, lange Texte, Leistungen und Kontakt. Die Filmbühne bleibt anthrazitfarben, der Kontaktaufruf gelb. Abstände und gerundete Konturen lassen den Hintergrund wiederholt sichtbar werden. Kein automatischer Bildwechsel und keine zusätzlichen Scrollanimationen.

## Dateien

- `src/components/SiteBackdrop.astro` und `src/styles/site-bildraum.css`: gemeinsame Hintergrundebene und Gestaltung der Inhaltsflächen, vollständig auf `[data-bildraum]` begrenzt.
- `src/layouts/Base.astro`: bedingte Einbindung in alle Seiten dieser Vorschau.
- `scripts/export-site-backdrop.mjs`, `src/data/site-backdrop.generated.json`: gezielter WebP-Export aus dem privaten Original, separate Quer-/Hochformatdetails und tatsächliche Maße/Bytes. Originale bleiben privat.
- `astro.hero-two.config.mjs`: eigener Build plus Vorschaukennung. Gemeinsame Quelldateien, Port 4321 und andere Hero-Entwürfe nicht zurücksetzen oder ersetzen.
- `analyse/2026-10-29-site-bildraum/`: kurze Prüfung und aktuelle Ansichten.

Die frühere eigene HeroTwo-Komponente bleibt als historischer Entwurf erhalten und wird von der aktiven Vorschau nicht verwendet.

## Kurze Prüfung dieser Runde

Produktionsbuild mit eigener Konfiguration erfolgreich. Desktop (1280 × 800) und Mobil (375 × 812): Arbeiten, zwei Themengalerien, ein Projekt, Leistungen, Über mich, Kontakt und beide rechtlichen Entwurfsseiten auf vorhandene Hintergrundebene und Seitenüberlauf kontrolliert. Keine Browserfehler oder fehlgeschlagenen Ressourcenabrufe im Durchlauf. Arbeitsansicht/Projektwechsel, Galerie öffnen/schließen und mobiles Menü funktionieren; der Hintergrund bleibt nach Client-Navigation erhalten. Port 4321 wurde auf fehlende Aktivierung dieser Variante geprüft. Die kontrollierten Hero-Quellen blieben in dieser Runde unverändert.

Aktuelle Ansichten: `analyse/2026-10-29-site-bildraum/desktop-themen.png`, `desktop-projekte.png`, `desktop-filme.png`, `desktop-kontakt.png`, `mobil-themen.png` und `mobil-kontakt.png`. Die abschließenden Aufnahmen warten auf die Dekodierung sichtbarer Bilder. Der Bericht `pruefung.json` enthält die konkreten Einzelprüfungen, keine Kundenabnahme oder pauschale Leistungsgarantie.

Ausgelieferte Hintergrundvarianten: Querformat 62–124 KB, Hochformat 26–46 KB. Ein statisches Bild ohne Filter-/Blend-Ebene und ohne Scrollhandler. Das Gesamtportfolio wurde nicht erneut exportiert.
