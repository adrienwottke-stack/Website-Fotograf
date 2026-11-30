const s = { type: 'string' };
const list = items => ({ type: 'array', items });
const obj = properties => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
const one = (...values) => ({ type: 'string', enum: values });
const view = obj({ route: s, width: { type: 'integer' }, theme: one('light', 'dark'), clicks: list(s),
  focus: s, rule: one('edge','row-edges', 'lines', 'text', 'visual'), reference: s, value: s, expect: s });
export const planSchema = obj({ items: list(obj({
  id: s, source: s, relatedSources:list(s), locator: s, wish: s, kind: one('change', 'keep', 'question', 'later', 'superseded'),
  packet: s, files: list(s), decision: s, checks: list(view)
})) });
export const auditSchema = obj({ ok: { type: 'boolean' }, findings: list(s) });
export const reviewSchema = obj({ views:list(obj({ number:{type:'integer'}, pass: { type: 'boolean' }, observation: s })) });
export const roles = {
  intake: ['gpt-6.2-sol', 'medium'],
  audit: ['gpt-6.2-astra', 'high'],
  build: ['gpt-6.2-sol', 'high'],
  visual: ['gpt-6.1-terra', 'high']
};

export function validate(plan, sources) {
  const ids = new Set();
  if (!plan?.items?.length) throw Error('Leeres Register');
  for (const row of plan.items) {
    if (!/^[A-Za-z0-9_-]+$/.test(row.id) || ids.has(row.id)) throw Error('Ungültige oder doppelte ID');
    ids.add(row.id);
    if (!sources.includes(row.source) || !row.locator.trim() || !row.wish.trim()) throw Error(row.id + ': Quellenbezug fehlt');
    if(!Array.isArray(row.relatedSources) || row.relatedSources.some(f=>!sources.includes(f))) throw Error(row.id+': Zugehörige Referenzdateien prüfen');
    if (!['change','keep','question','later','superseded'].includes(row.kind)) throw Error('Unbekannter Status');
    if (!['change','keep'].includes(row.kind)) {
      if (!row.decision.trim() || row.files.length || row.checks.length) throw Error(row.id + ': Entscheidung oder Abgrenzung fehlt');
      continue;
    }
    if (!row.checks.length) throw Error(row.id + ': Prüffall fehlt');
    if (row.kind === 'change' && (!row.files.length || !/^[A-Za-z0-9_-]+$/.test(row.packet))) throw Error(row.id + ': Arbeitspaket fehlt');
    for (const f of row.files) {
      if (!/^(src|public\/media|scripts)\/[\w./@\[\]-]+$/u.test(f) || f.split('/').some(x => !x || x === '..' || x === '.')) throw Error('Unzulässige Produktdatei ' + f);
    }
    for (const c of row.checks) {
      if (!/^\/(?![\/\\])/.test(c.route) || !Number.isInteger(c.width) || c.width < 240 || c.width > 4096 ||
          !['light','dark'].includes(c.theme) || !c.focus.trim() || !c.expect.trim() || !Array.isArray(c.clicks) ||
          !['visual','edge','row-edges','text','lines'].includes(c.rule)) throw Error(row.id + ': unvollständiger Prüffall');
      if(c.rule==='row-edges' && (!c.reference.trim() || !['all','last-single'].includes(c.value))) throw Error('Galerieelemente oder Endreihenregel fehlen');
      if (c.rule === 'edge' && (!['left','right','top','bottom'].includes(c.value) || !c.reference.trim())) throw Error('Referenzkante fehlt');
      if (['text','lines'].includes(c.rule) && !c.value) throw Error('Solltext fehlt');
    }
  }
}

export const intake = `Lies alle übergebenen Quellen einschließlich der angehängten Bilder und die Projektleitplanken.
Erfasse jeden Änderungs- und Erhaltungswunsch, Optionen, offene Entscheidungen und spätere Punkte. Jede Zeile nennt den exakten Eingabedateinamen und Fundstelle (Zitat, Zeitmarke oder Pin). In relatedSources stehen alle weiteren für diesen Punkt benötigten Eingabedateien, insbesondere zugehörige Referenzbilder. Bei Verweisen wie „dieses“ Originalbild, Markierung und Position abgleichen. Unerreichbare Originale offen benennen.
Berücksichtige zeitliche Reihenfolge und Autor. Spätere eindeutige Entscheidung ersetzt ältere nur im selben Geltungsbereich. Lies vorhandene Briefingangaben vor jeder Rückfrage. Echte Unklarheit als question mit EINER konkreten Auswahlfrage eintragen. Eigenständige Punkte bleiben umsetzbar.
Gib je umsetzbarem Wunsch die genauen Pfade und konkrete visuelle Abnahmekriterien an. Bündige Kanten brauchen benannte Referenzflächen. Bildtausch braucht Slot, Asset, Variante und Prüfung der relevanten unveränderten Nachbarn/Galerie. Prüfe alle explizit genannten Routen, Zustände und Breiten. Bei serienweiten Regeln jede betroffene Instanz abdecken, ohne pauschalen Websitevolltest. Kurzer visueller Auftrag standardmäßig bei 375 und 1280 px. Galerien auch mittig und am Ende prüfen, Filme erst nach Auswahl starten.
Unabhängig bearbeitbare Wünsche gruppierst du in benannte Pakete; bei gemeinsamer Ursache ein Paket. Feste Dateipfade nur aus src/, scripts/ oder public/media/. Andere Änderungen als question mit konkretem Grund. Zusätzliche Schutzkriterien als keep. Für question/later/superseded bleiben files/checks leer.
Für eine ganze Serie bündiger Fotozeilen nutze row-edges. focus ist die Galerie, reference der CSS-Selektor ihrer sichtbaren Fotokacheln. value=all prüft beide Kanten jeder Reihe. last-single erlaubt nur der letzten Einzelkachel rechts Freiraum. Filmreihen mit anderer Ausrichtung separat prüfen.
Je Prüffall genau ein eindeutiger Playwright-Locator als focus, ggf. vorangehende Klick-Selektoren in clicks. Bei edge ist reference ein eindeutiger nativer CSS-Selektor, value ist die gemessene Kante; Toleranz 1 CSS-Pixel. lines nutzt | als Zeilengrenze; text vergleicht genau. visual für Motiv, Beschnitt, unerwünschte Fugen oder anderweitig nur optisch prüfbare Kriterien. Keine Implementierungstricks als Kriterien. expect muss einer zweiten Person ohne Kenntnis der Lösung ein Urteil erlauben. IDs und Prüfkontexte stabil halten.`;
export const audit = `Du bist die unabhängige Quellenprüfung. Lies die Originale selbst. Vergleiche sie beidseitig mit dem Register. Jede Aussage muss dieselbe Fläche, Seite, Reihenfolge, Quelle und Version meinen. Prüfe negative Anforderungen, Varianten, exakte Motivbezüge, sämtliche genannten Routen und Breiten, Ausnahmen sowie Beobachtbarkeit der Kriterien. Melde ausgelassene oder falsch klassifizierte Wünsche. Meldungen mit unbekannter Sprach-/Bildreferenz dürfen nur als offen gelten. Offene Punkte blockieren unabhängige Pakete nicht. ok nur bei vollständiger Abbildung. Wenn ok, findings leer.`;
export const build = `Setze ausschließlich dieses Arbeitspaket im bereitgestellten lokalen Kandidaten um. Nutze registrierte Dateien. Erhalte Nutzertexte, Fremdänderungen und Medien außerhalb des Auftrags. Beachte Projektleitplanken und bei Medien die vorhandene Bildpipeline. Prüfkriterien und Quelldaten bleiben beim Koordinator. Kein Commit, Push, Deployment, Versand oder Zugriff auf Kundenboards. Wenn bereits korrekt, ist ein Paket ohne Diff zulässig. Nenne im Schlussbericht konkrete Änderungen oder verbleibende Blocker.`;
export const visual = `Du prüfst unabhängig die Originalanforderung gegen die Aufnahmen der konkreten Routen in den angegebenen Zuständen. Vergleiche Quelle, Referenz, Motiv und sichtbare Außen- und Innenkanten. Bei Beschnitt auch das tatsächlich sichtbare Gesicht bzw. Motiv bewerten. Je angegebener Fallnummer genau ein Urteil und eine konkrete Beobachtung. Eine fehlende oder ungeeignete Aufnahme, sichtbarer Fehler oder unentscheidbare Darstellung ergibt pass=false. Ein grüner Messwert allein reicht für ein visuelles Urteil nicht aus.`;

