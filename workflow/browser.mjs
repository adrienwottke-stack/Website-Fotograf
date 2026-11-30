import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';

function chromium() {
  const roots = [process.cwd(), process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,
    path.join(homedir(), '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules')];
  for (const dir of roots.filter(Boolean)) {
    try { return createRequire(path.resolve(dir, 'resolve.cjs'))('playwright').chromium; }
    catch (error) { if (error.code !== 'MODULE_NOT_FOUND') throw error; }
  }
  throw Error('Playwright fehlt. Im Projekt oder in der Codex-Node-Laufzeit bereitstellen.');
}

// Every case opens a fresh page. Screenshots include the surroundings of the marked element.
export async function capture(cases, base, dir, staticDir) {
  fs.mkdirSync(dir, { recursive: true });
  const engine = chromium();
  const folder = path.join(homedir(), 'AppData/Local/ms-playwright');
  const installed = fs.existsSync(folder) ? fs.readdirSync(folder).filter(n=>/^chromium-\d+$/.test(n))
    .sort((a,b)=>Number(b.slice(9))-Number(a.slice(9))).map(n=>path.join(folder,n,'chrome-win64/chrome.exe')) : [];
  const shells=fs.existsSync(folder) ? fs.readdirSync(folder).filter(n=>/^chromium_headless_shell-\d+$/.test(n))
    .sort((a,b)=>Number(b.split('-').at(-1))-Number(a.split('-').at(-1))).map(n=>path.join(folder,n,'chrome-headless-shell-win64/chrome-headless-shell.exe')) : [];
  const executablePath = process.env.WORKFLOW_CHROMIUM || [...shells, engine.executablePath(), ...installed].find(f => fs.existsSync(f));
  const browser = await engine.launch({ executablePath, headless: true,env:{...process.env,CHROME_LOG_FILE:path.resolve(dir,'chromium.log')} });
  const results = [];
  try {
    for (const [i, c] of cases.entries()) {
      const record = { number: i + 1, ...c, ok: false };
      const page = await browser.newPage({ viewport: { width: c.width, height: 850 }, reducedMotion: 'reduce', colorScheme: c.theme });
      try {
        if(staticDir) await page.route('**/*',async route=>{
          const url=new URL(route.request().url());
          if(url.origin!==new URL(base).origin || route.request().method()!=='GET') return route.abort();
          const folder=fs.realpathSync(staticDir);
          let file=path.resolve(folder,'.'+decodeURIComponent(url.pathname));
          const inside=f=>f===folder || f.startsWith(folder+path.sep);
          if(!inside(file)) return route.fulfill({status:404,body:''});
          if(fs.statSync(file,{throwIfNoEntry:false})?.isDirectory()) file=path.join(file,'index.html');
          if(!fs.existsSync(file) || !inside(fs.realpathSync(file))) return route.fulfill({status:404,body:''});
          return route.fulfill({path:file});
        });
        const url = new URL(c.route, base);
        if (url.origin !== new URL(base).origin) throw Error('Route außerhalb der Vorschau');
        const resp = await page.goto(url.href, { waitUntil: 'load', timeout: 20000 });
        if (resp?.status() !== 200) throw Error('HTTP ' + resp?.status());
        await page.evaluate(() => document.fonts.ready);
        for (const selector of c.clicks) await page.locator(selector).click({ timeout: 3500 });
        const focus = page.locator(c.focus);
        if (await focus.count() !== 1) throw Error('Zielelement fehlt oder ist mehrdeutig');
        await focus.scrollIntoViewIfNeeded({ timeout: 3500 });
        await focus.evaluate(async n => {
          const imgs = n.matches('img') ? [n] : [...n.querySelectorAll('img')];
          const visible = imgs.filter(img => { const r = img.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; });
          await Promise.race([Promise.all(visible.map(im => im.decode())), new Promise((_, reject) => setTimeout(() => reject(Error('Bildladezeit')), 8000))]);
        });
        record.screenshot = path.join(dir, String(i + 1) + '.png');
        await page.screenshot({ path: record.screenshot, animations: 'disabled' });
        record.observed = await focus.evaluate((node, c) => {
          if (c.rule === 'row-edges') {
            const outer=node.getBoundingClientRect();
            const boxes=[...node.querySelectorAll(c.reference)].map(el=>el.getBoundingClientRect())
              .filter(r=>r.width && r.height).sort((a,b)=>a.top-b.top || a.left-b.left);
            const rows=[];
            for(const box of boxes) {
              let row=rows.at(-1);
              if(!row || Math.abs(row.top-box.top)>1) { row={top:box.top,left:box.left,right:box.right,count:0}; rows.push(row); }
              row.left=Math.min(row.left,box.left); row.right=Math.max(row.right,box.right); row.count++;
            }
            if(!rows.length) throw Error('Keine sichtbaren Galerieelemente im selektierten Bereich');
            return rows.map((r,i)=>({row:i+1, count:r.count, left:Math.abs(r.left-outer.left),
              right:Math.abs(r.right-outer.right),allowRight:c.value==='last-single' && i===rows.length-1 && r.count===1}));
          }
          if (c.rule === 'lines') {
            const lines = new Map(), walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
            for (let t = walker.nextNode(); t; t = walker.nextNode()) {
              for (let i = 0; i < t.length; i++) {
                const range = document.createRange(); range.setStart(t, i); range.setEnd(t, i + 1);
                const top = Math.round(range.getBoundingClientRect().top);
                lines.set(top, (lines.get(top) || '') + t.data[i]);
              }
            }
            return [...lines.values()].join('|');
          }
          if (c.rule === 'text') return node.textContent.trim();
          if (c.rule === 'edge') {
            const refs = document.querySelectorAll(c.reference);
            if (refs.length !== 1) throw Error('Referenzkante fehlt oder ist mehrdeutig');
            return Math.abs(node.getBoundingClientRect()[c.value] - refs[0].getBoundingClientRect()[c.value]);
          }
          return node.getBoundingClientRect().width > 0 && node.getBoundingClientRect().height > 0;
        }, c);
        record.ok = c.rule === 'row-edges' ? record.observed.every(r=>r.left<=1 && (r.allowRight || r.right<=1))
          : c.rule === 'edge' ? record.observed <= 1
          : c.rule === 'visual' ? record.observed === true : record.observed === c.value;
        if (!record.ok) record.error = 'Messwert weicht vom Soll ab';
      } catch (error) {
        if (/ERR_NETWORK_ACCESS_DENIED|ERR_CONNECTION_REFUSED|browser has been closed/i.test(error.message)) throw error;
        record.error = String(error.message).slice(0, 500);
      }
      finally { await page.close(); }
      results.push(record);
    }
  } finally { await browser.close(); }
  fs.writeFileSync(path.join(dir, 'measurements.json'), JSON.stringify(results, null, 2));
  return results;
}

