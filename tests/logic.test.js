// App ki logic + files ki jaanch:  node tests/logic.test.js
const fs = require('fs'), vm = require('vm');
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const html = fs.readFileSync('index.html', 'utf8');
const logic = html.match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
const ctx = { btoa: s => Buffer.from(s, 'binary').toString('base64'), atob: s => Buffer.from(s, 'base64').toString('binary'), module: {} };
vm.createContext(ctx); vm.runInContext(logic, ctx);
const L = ctx.module.exports;

// version: index.html aur sw.js saath
const av = (html.match(/APP_VERSION = '([\d.]+)'/) || [])[1], sv = (fs.readFileSync('sw.js', 'utf8').match(/sgkc-v([\d.]+)/) || [])[1];
ok(av && av === sv, 'APP_VERSION ' + av + ' = sw VERSION ' + sv);
ok(html.includes('id="refresh"') && html.includes('id="ver"'), 'header me Refresh button + version');

// har $('id') ka element maujood
const ids = new Set([...html.matchAll(/id="([\w-]+)"/g)].map(m => m[1]));
const used = [...new Set([...html.matchAll(/\$\('([\w-]+)'\)/g)].map(m => m[1]))].filter(x => !['pinAsk'].includes(x));
const missing = used.filter(x => !ids.has(x)); ok(!missing.length, 'sab $(id) element maujood ' + missing.join(','));

// time
ok(L.istMin(0) === 330, 'GMT 00:00 = IST 05:30');
ok(L.hm(545) === '09:05' && L.hm(-5) === '23:55', 'hm format');
ok(L.hm12(360) === '6:00 AM' && L.hm12(1080) === '6:00 PM' && L.hm12(0) === '12:00 AM' && L.hm12(720) === '12:00 PM' && L.hm12(1023) === '5:03 PM', 'AM / PM format (6 AM, 6 PM)');
ok(/at: L\.hm12\(L\.istMin\(n\[0\]\)\)/.test(html) && /c12 = L\.hm12\(ist\)/.test(html), 'news patti + ghadi AM / PM me');
ok(L.money(-1234.5) === '−$1,234.50' && L.money(12, true) === '+$12.00', 'money format');

// range
const t0 = 1_800_000_000; const bars = []; for (let i = 0; i < 120; i++) bars.push([t0 + i * 60, 100, 100 + (i >= 90 ? 3 : 1), 100 - (i >= 90 ? 1 : 0.5), 100]);
const now = t0 + 120 * 60;
ok(L.range(bars, 30, now) === 4, 'pichhle 30 min range = $4');
ok(L.range(bars, 60, now) === 4 && L.range(bars, 120, now) === 4, '60/120 min range');
ok(L.range([], 30, now) === null, 'khali bars = null');
ok(L.regime(3) === 'calm' && L.regime(7) === 'normal' && L.regime(12) === 'fast', 'regime');

// history.json
const H = JSON.parse(fs.readFileSync('data/history.json', 'utf8'));
ok(Object.keys(H.slots).length === 48, 'history: 48 slot');
const s9 = L.slotStats(H, 545, 'normal'); ok(s9 && s9.n >= 8 && 'big15' in s9 && 'plWorst' in s9, 'slot 09:00 normal stats');
ok(L.slotStats(H, 545, 'calm').used === 'all', 'kam din wala regime -> sab din');

// news
const nn = L.newsNear([[now + 1800, 'USD CPI'], [now + 9000, 'USD X'], [now - 600, 'USD Old']], now);
ok(nn.minsTo === 30 && nn.next[1] === 'USD CPI' && nn.recent[1] === 'USD Old', 'news: agli 30 min, abhi 10 min pehle');

// trend (v1.2.0)
const mk = (fn) => { const b = []; for (let i = 0; i < 60; i++) { const c = fn(i), p = fn(i - 1); b.push([t0 + i * 60, p, Math.max(p, c) + 0.3, Math.min(p, c) - 0.3, c]); } return b; };
const tn = t0 + 60 * 60;
const side = mk(i => 100 + 3 * Math.sin(i / 2));
let tr = L.trend(side, 30, tn); ok(tr && tr.kind === 'SIDE' && tr.er < 0.35 && tr.swings >= 3, 'sideways = SIDE (er ' + (tr && tr.er) + ', palte ' + (tr && tr.swings) + ')');
const up = mk(i => 100 + i * 0.5);
tr = L.trend(up, 30, tn); ok(tr && tr.kind === 'BIG' && tr.dir === 'UP' && tr.er > 0.9, 'seedha $15 upar = BADA TREND ↑');
const mild = mk(i => 100 + i * 0.2 + 1.2 * Math.sin(i));
tr = L.trend(mild, 30, tn); ok(tr && tr.kind === 'MILD', 'halka trend = MILD (' + (tr && tr.kind) + ' er ' + (tr && tr.er) + ')');
ok(L.trend([], 30, tn) === null, 'khali bars = null');
ok(L.medRange(side, 30, tn) > 0, 'aaj ki aam chaal (median range)');

// verdict: sirf GREEN (trade lo) / RED (avoid)
const sideT = L.trend(side, 30, tn), upT = L.trend(up, 30, tn);
const slotOk = { n: 70, win: 99, big15: 10, big25: 0, plWorst: 5, deep8: 50 };
let v = L.verdict({ online: true, r30: 6, r60: 8, spread: 0.16, news: { minsTo: null }, slot: slotOk, tr30: sideT, med30: 7 });
ok(v.level === 'GREEN', 'sideways = GREEN (' + v.score + ')');
v = L.verdict({ online: true, r30: 16, r60: 20, spread: 0.16, news: { minsTo: null }, slot: slotOk, tr30: sideT, med30: 15 });
ok(v.level === 'GREEN', 'aaj ka aam $16 range (sideways) = GREEN, pehle RED tha (' + v.score + ')');
v = L.verdict({ online: true, r30: 15, r60: 20, spread: 0.16, news: { minsTo: null }, slot: { n: 70, win: 96, big15: 30, big25: 3, plWorst: -4037, deep8: 60 }, tr30: sideT, med30: 14 });
ok(v.level === 'GREEN', 'itihaas me ek -$4k din se slot RED nahi (' + v.score + ')');
v = L.verdict({ online: true, r30: 15, r60: 20, spread: 0.16, news: { minsTo: null }, slot: slotOk, tr30: upT, med30: 6 });
ok(v.level === 'RED', 'bada trend + achanak tez = RED (' + v.score + ')');
v = L.verdict({ online: true, r30: 6, r60: 8, spread: 0.16, news: { minsTo: 20, next: [0, 'USD CPI'] }, slot: slotOk, tr30: sideT, med30: 7 });
ok(v.level === 'RED' && v.reasons.some(r => /CPI/.test(r.text)), 'news 20 min me = RED');
v = L.verdict({ online: true, r30: 6, r60: 8, spread: 0.16, news: { minsTo: 45, next: [0, 'USD CPI'] }, slot: slotOk, tr30: sideT, med30: 7 });
ok(v.level === 'GREEN' && v.score > 0, 'news 45 min me = GREEN + chetavni');
v = L.verdict({ online: false });
ok(v.level === 'RED' && v.score === 100, 'EA offline = RED');
ok(['GREEN', 'RED'].includes(L.verdict({ online: true, r30: 9, tr30: L.trend(mild, 30, tn), med30: 8, news: {} }).level), 'YELLOW kabhi nahi');
// advice
let ad = L.advice({ level: 'GREEN' }, sideT); ok(ad.go === 'YES' && ad.win === 60 && ad.maxTP === 1, 'sideways GREEN -> 60m / 1 TP');
ad = L.advice({ level: 'GREEN' }, upT); ok(ad.go === 'YES' && ad.win === 30 && ad.maxTP === 1, 'trend GREEN -> 30m / 1 TP');
ad = L.advice({ level: 'RED' }, sideT); ok(ad.go === 'NO' && /AVOID/.test(ad.title), 'RED -> AVOID');
ok(html.includes('id="anaBtn"') && html.includes("$('anaBtn').onclick = runAnalysis"), 'ANALYSIS button -> jaanch (runAnalysis)');
ok(/7000/.test(html) && /AN_STEPS = \[/.test(html), 'ANALYSIS ~7 sec ki jaanch, phir signal');
// news patti (v1.4.1)
const nT = 1800000000;
const tk = L.newsTicker([[nT + 7200, 'USD CPI m/m'], [nT + 1200, 'USD NFP'], [nT - 600, 'USD Old'], [nT - 7200, 'USD Gaya'], [nT + 90000, 'USD Kal']], nT);
ok(tk.length === 3 && tk[0].name === 'Old' && tk[1].name === 'NFP' && tk[2].name === 'CPI m/m', 'patti: abhi aayi + agle 24 ghante, samay se');
ok(tk[1].hot && tk[1].left === '20 min me' && !tk[2].hot && tk[2].left === '2 ghante 0 min me' && tk[2].soon, 'patti: 30 min = laal, 2 ghante = peela');
const tk2 = L.newsTicker([[nT + 3000, 'USD A'], [nT + 3900, 'USD B']], nT);
ok(tk2[0].warn && !tk2[0].hot && !tk2[1].warn && tk2[1].soon, 'patti: 1 ghanta pehle se laal chetavni (50 min = warn, 65 min = peela)');
ok(/\$\('tick'\)\.classList\.toggle\('warn', warn\)/.test(html) && /\.tick\.warn\{background:#3a0707/.test(html), 'poori patti gehri laal (warn)');
ok(html.includes('id="tickRl"') && /renderTicker\(now\)/.test(html), 'START ON ke neeche news patti');
// START ka hisaab (v1.4.0)
const cS = 1800000000;
let cv = L.cycView({ s: cS, px: 3597.73, bal: 12750.91, win: 30, tp: 1, d: cS + 150, e: cS + 552, epx: 3604.1, bal2: 12756.63, pl: 5.72, why: 'SAFE EXIT: 5 min me $6.1 move', cl: 'BUY x', lv: 5, dd: -29.26, early: true }, cS + 9999);
ok(cv.kind === 'SAFE EXIT' && /Jaldi band \(3 min par, window 30 min\): khatra — 5 min me \$6.1 move/.test(cv.reason) && cv.mins === 9 && cv.pl === 5.72, 'SAFE EXIT: jaldi band + wajah (' + cv.reason + ')');
cv = L.cycView({ s: cS, px: 1, bal: 1, win: 30, tp: 1, d: cS + 600, e: cS + 600, pl: 30, why: 'TP poore 1/1', early: true }, cS); ok(cv.kind === 'TP POORE' && /Jaldi poora \(10 min me\) — 1 TP mil gaya/.test(cv.reason), 'TP 10 min me = jaldi poora');
cv = L.cycView({ s: cS, px: 1, bal: 1, win: 30, tp: 1, d: cS + 1800, e: cS + 2000, pl: 1.2, why: 'window khatam', early: false }, cS); ok(cv.kind === 'WINDOW KHATAM' && !cv.early, 'window poori');
cv = L.cycView({ s: cS, px: 1, bal: 1, win: 30, tp: 1, d: 0, why: '' }, cS + 300); ok(cv.run && cv.mins === 5 && cv.pl === null, 'chalu START');
const DS = JSON.parse(fs.readFileSync('data/demo-status.json', 'utf8')); ok(Array.isArray(DS.cyc) && DS.cyc.length === 3 && 'cycNow' in DS, 'demo me 3 START ka hisaab');
ok(html.includes('id="cycs"') && html.includes('Pichhle 3 START ka hisaab'), 'TRADES tab me hisaab');
// news lock (v1.3.1)
ok(L.newsLock({ minsTo: 25, next: [0, 'USD CPI'] }).on && L.newsLock({ recent: [0, 'USD NFP'] }).on, 'news 25 min me / abhi aayi = START band');
ok(!L.newsLock({ minsTo: 45, next: [0, 'USD CPI'] }).on && !L.newsLock({ minsTo: null }).on, 'news 45 min door = START chalu');
ok(/L\.newsLock\(S\.nn\)[\s\S]{0,200}return modal\('NEWS TIME/.test(html), 'START button news time me command nahi bhejta');
// ring (v1.3.0)
const vG = { level: 'GREEN', score: 10 }, vR = { level: 'RED', score: 70 }, nw = 1800000000;
let rg = L.ring({ armed: false }, vG, true, nw); ok(rg.mode === 'idle' && rg.col === 'GREEN' && rg.f === 0.9, 'START nahi: ring = market mood GREEN');
rg = L.ring({ armed: false }, vR, true, nw); ok(rg.mode === 'idle' && rg.col === 'RED', 'START nahi: ring = market mood RED');
rg = L.ring({ armed: true, armT0: nw - 60, armEnd: nw + 1740 }, vR, true, nw); ok(rg.mode === 'armed' && rg.col === 'GREEN' && Math.abs(rg.f - 1740 / 1800) < 1e-9, 'START: naya 30 min countdown, GREEN');
rg = L.ring({ armed: false, safe: { on: true, why: 'News USD CPI' } }, vG, true, nw); ok(rg.mode === 'safe' && rg.col === 'RED', 'SAFE EXIT: ring RED');
rg = L.ring(null, vG, false, nw); ok(rg.mode === 'off' && rg.f === 0, 'offline: ring khaali');

// command
const c = L.cmd('START', { win: 60, maxTP: 2 }, 1764080000123);
ok(c.id === 1764080000123 && c.ts === 1764080000 && c.cmd === 'START' && c.win === 60, 'START command banta hai');
ok(L.unb64(L.b64('·₹ START')) === '·₹ START', 'base64 UTF-8 aana-jaana');

// SHA-256 + EA jodo code
const nodeSha = x => require('crypto').createHash('sha256').update(Buffer.from(x)).digest('hex');
ok(L.hex(L.sha256('abc')) === 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad', 'sha256("abc") sahi');
let shaOk = true; for (let n = 0; n < 140; n += 7) { const u = new Uint8Array(n).map((_, i) => (i * 37 + n) & 255); if (L.hex(L.sha256(u)) !== nodeSha(u)) shaOk = false; }
ok(shaOk, 'sha256 = node crypto (0–140 byte)');
ok(L.normCode('k7m-3qx 9pa') === 'K7M3QX9PA' && L.codeOk('K7M3QX9PA') && !L.codeOk('K7M3QX9P0'), 'code saaf + jaanch');
const tok = 'github_pat_11ABCDEFG0123456789_abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ab';
const enc = L.pairEncrypt('K7M3QX9PA', tok, 'a1b2c3d4e5f60718293a4b5c6d7e8f90');
ok(enc.id === L.hex(L.sha256('SGKID:K7M3QX9PA'), 8) && enc.c.length === 2 * (tok.length + 5), 'pair.json id + lambai');
ok(L.pairDecrypt('K7M3QX9PA', enc) === tok, 'sahi code se token khulta hai');
ok(L.pairDecrypt('K7M3QX9PB', enc) === null, 'galat code se nahi khulta');
// EA ke saath same niyam
const eaSrc = fs.readFileSync('ea/SAMU GOLD KILLER v1.13.mq5', 'utf8');
ok(/i < 5000; i\+\+/.test(eaSrc) && logic.includes('i < 5000; i++'), 'KDF 5000 dono me');
ok(eaSrc.includes('"SGK1:"') && eaSrc.includes('"SGKID:"') && eaSrc.includes('code + ":" + nonce'), 'EA: SGK1 / SGKID / code:nonce');
ok(eaSrc.includes('ABCDEFGHJKMNPQRSTUVWXYZ23456789') && logic.includes('ABCDEFGHJKMNPQRSTUVWXYZ23456789'), 'code ke akshar dono me same');

// demo status = EA status keys
const D = JSON.parse(fs.readFileSync('data/demo-status.json', 'utf8'));
const ea = fs.readFileSync('ea/SAMU GOLD KILLER v1.13.mq5', 'utf8');
const miss = Object.keys(D).filter(k => !ea.includes('\\"' + k + '\\":'));
ok(!miss.length, 'demo ke sab keys EA bhejta hai ' + miss.join(','));
ok(D.bars.length === 120 && D.bars[0].length === 5, 'demo 120 bars');

// manifest + sw shell files maujood
const man = JSON.parse(fs.readFileSync('manifest.json', 'utf8'));
ok(man.icons.every(i => fs.existsSync(i.src)), 'manifest icons maujood');
const shell = (fs.readFileSync('sw.js', 'utf8').match(/SHELL = \[([^\]]+)\]/) || [])[1].match(/'([^']+)'/g).map(x => x.slice(1, -1)).filter(x => x !== './');
ok(shell.every(f => fs.existsSync(f)), 'sw shell files maujood');

console.log(fail ? fail + ' FAIL' : 'ALL PASS'); process.exit(fail ? 1 : 0);
