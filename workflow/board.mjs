import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export function normalize(catalog, state) {
  if (!Number.isInteger(state?.revision) || !state.items || typeof state.items !== 'object') throw Error('Boardzustand oder Revision fehlt.');
  const byId = new Map([...catalog.punkte, catalog.allgemein].map(x=>[x.id,x]));
  const items = [];
  for (const [id, entry] of Object.entries(state.items).sort(([a],[b])=>a.localeCompare(b))) {
    if (!byId.has(id)) throw Error('Unbekannter Prüfpunkt '+id);
    const notes = String(entry.note || '').trim();
    const recordings = (entry.recordings || []).map(r=>({
      id:r.id, time:r.createdAt, transcript:r.status==='done' ? String(r.transcript || '').trim() : '',
      status:r.status
    }));
    if (!notes && !recordings.length) continue;
    const def=byId.get(id);
    items.push({id, route:def.pfad, heading:def.titel, priorWish:def.wunsch || '', seen:entry.checked===true, notes, recordings});
  }
  return {revision:state.revision,items};
}

export async function importBoard(file) {
  const catalog=JSON.parse(fs.readFileSync(path.join(root,'analyse/feedback-runde-04/pruefung/public/r4/punkte.json'),'utf8'));
  let raw;
  if (file) raw=JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
  else {
    const token=process.env.SANDRO_REVIEW_KEY;
    if (!token) throw Error('Boardexport angeben oder SANDRO_REVIEW_KEY für den lesenden Abruf setzen.');
    const resp=await fetch('https://sandro-feedback-runde-3.vercel.app/api/r4/state',{headers:{Authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(20000)});
    if(!resp.ok) throw Error('Boardabruf HTTP '+resp.status);
    raw=await resp.json();
  }
  const board=normalize(catalog,raw);
  if(!board.items.length) return null;
  const json=JSON.stringify(board,null,2);
  const id=crypto.createHash('sha256').update(json).digest('hex').slice(0,16);
  const dir=path.join(root,'.cache','feedback-inputs','r4-'+board.revision+'-'+id);
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'r4-feedback.json'),json);
  fs.writeFileSync(path.join(dir,'auftrag.md'),'Neue Kundenaussagen stehen unter notes und recordings, die ältere Prüfpunktbeschreibung unter priorWish. seen bedeutet angesehen. Bei leerem Transkript ist der konkrete Inhalt der Aufnahme offen. Alle unabhängig verständlichen Punkte lokal bearbeiten. Bildbezug ohne auflösbare Referenz als gezielte Frage erhalten.');
  return dir;
}

