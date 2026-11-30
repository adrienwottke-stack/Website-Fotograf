import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { run } from './run.mjs';
import { normalize } from './board.mjs';

const check={route:'/projekt',width:375,theme:'light',clicks:[],focus:'.title',rule:'text',reference:'',value:'Neu',expect:'Titel lautet Neu'};
const item={id:'F1',source:'auftrag.md',relatedSources:[],locator:'Satz 1',wish:'Titel korrigieren',kind:'change',packet:'titel',files:['src/title.txt'],decision:'',checks:[check]};

function fixture(t, mode) {
  const repo=fs.mkdtempSync(path.join(os.tmpdir(),'feedback-test-'));
  t.after(()=>fs.rmSync(repo,{recursive:true,force:true}));
  const git=(...args)=>execFileSync('git',args,{cwd:repo,windowsHide:true});
  git('init','-q');
  fs.mkdirSync(path.join(repo,'src')); fs.writeFileSync(path.join(repo,'src/title.txt'),'Alt');
  fs.writeFileSync(path.join(repo,'.gitignore'),'.cache/\n');
  git('add','.'); git('-c','user.name=Test','-c','user.email=test@localhost','commit','-qm','Basis');
  const input=path.join(repo,'.cache','input'); fs.mkdirSync(input,{recursive:true}); fs.writeFileSync(path.join(input,'auftrag.md'),'Titel soll Neu lauten.');
  let writes=0, calls=0;
  const adapters={repo,build(){},agent({role,id,candidate}) {
    calls++;
    if(role==='intake') return {items:[item]};
    if(role==='audit') return {ok:true,findings:[]};
    if(role==='build') { writes++; fs.writeFileSync(path.join(candidate,'src/title.txt'), 'Neu'); return {report:'Geändert'}; }
    return {views: mode==='no-verdict' ? [] : [{number:1,pass:id.includes('view-1-'),observation:'Titel im Ausschnitt'}]};
  },inspect(cases,dir) {
    const screenshot=path.join(dir,'1.png');
    if (mode!=='no-image') fs.writeFileSync(screenshot,'test-double');
    return cases.map((c,i)=>({...c,number:i+1,ok:true,screenshot}));
  }};
  const status=()=>{const base=path.join(repo,'.cache/feedback-runs');return JSON.parse(fs.readFileSync(path.join(base,fs.readdirSync(base)[0],'status.json')));};
  return {run:()=>run(input,adapters),status,writes:()=>writes,calls:()=>calls,repo};
}

test('Reparatur nur bis zur bestandenen Sichtprüfung, identischer Lauf nutzt Belege erneut',async t=>{
  const f=fixture(t);
  assert.equal(await f.run(),true); assert.equal(f.writes(),2); assert.equal(f.status().attempts,2);
  const calls=f.calls(); assert.equal(await f.run(),true); assert.equal(f.calls(),calls);
  assert.equal(fs.readFileSync(path.join(f.repo,'src/title.txt'),'utf8'),'Alt');
});
test('fehlendes Sichturteil kann den lokalen Abschluss nicht auslösen',async t=>{
  const f=fixture(t,'no-verdict'); assert.equal(await f.run(),false);
  assert.equal(f.writes(),3); assert.equal(f.status().stage,'Nach zwei Reparaturen offen');
});
test('fehlender Screenshot unterbricht technisch vor dem Prüfurteil',async t=>{
  const f=fixture(t,'no-image'); await assert.rejects(f.run(),/Bildbeleg fehlt/); assert.equal(f.writes(),1);
});
test('R4 trennt angesehen, Änderungsnotiz und noch nicht transkribierte Aufnahme',()=>{
  const catalog={punkte:[{id:'R4-01',pfad:'/test',titel:'Test',wunsch:'Bündig'}],allgemein:{id:'R4-ALLG',pfad:'/'}};
  const items={'R4-01':{checked:true,note:'Außenkante',recordings:[{id:'r1',status:'pending'}]},'R4-ALLG':{checked:true}};
  const a=normalize(catalog,{revision:9,items});
  assert.equal(a.items.length,1); assert.equal(a.items[0].seen,true); assert.equal(a.items[0].notes,'Außenkante');
  assert.equal(a.items[0].recordings[0].status,'pending'); assert.equal(a.items[0].recordings[0].transcript,'');
});

