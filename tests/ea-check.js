// EA file ki saadhi jaanch (MetaEditor yahan nahi): brackets, zaroori functions/inputs, version
const fs = require('fs');
const f = 'ea/SAMU GOLD KILLER v1.13.mq5';
const src = fs.readFileSync(f, 'utf8');
let code = '', i = 0, n = src.length;
while (i < n) {                                  // strings, chars, comments hatao
  const c = src[i], d = src[i + 1];
  if (c === '/' && d === '/') { while (i < n && src[i] !== '\n') i++; continue; }
  if (c === '/' && d === '*') { i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')) i++; i += 2; continue; }
  if (c === '"' || c === "'") { const q = c; i++; while (i < n && src[i] !== q) { if (src[i] === '\\') i++; i++; } i++; code += q + q; continue; }
  code += c; i++;
}
let fail = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fail++; };
const st = []; const pairs = { ')': '(', ']': '[', '}': '{' }; let bad = null, line = 1;
for (const ch of code) { if (ch === '\n') line++; if ('([{'.includes(ch)) st.push([ch, line]); else if (pairs[ch]) { const t = st.pop(); if (!t || t[0] !== pairs[ch]) { bad = line; break; } } }
ok(!bad && st.length === 0, 'brackets barabar' + (bad ? ' (line ' + bad + ')' : st.length ? ' (khula: line ' + st[st.length - 1][1] + ')' : ''));
ok(/#property version\s+"1\.13"/.test(src), 'property version 1.13');
ok(src.includes('·  v1.13') && src.includes('\\"ea\\":\\"1.13\\"'), 'dashboard + status par v1.13');
for (const fn of ['Banner', 'CountTP', 'CycTrack', 'CycEnd', 'CycPL', 'CycSave', 'CycLoad', 'CycJson', 'NewsStartBlock', 'SafeCheck', 'NetClose', 'RemoteOn', 'WindowOpen', 'Arm', 'Disarm', 'SaveArm', 'LoadArm', 'UpdateCalm', 'GhReq', 'PollControl', 'HandleCmd', 'PushStatus', 'BuildStatus', 'DeepCount', 'Base64', 'JStr', 'JEsc', 'InitToken', 'MakePairCode', 'ResetToken', 'PairDecrypt', 'PollPair', 'Sha', 'Unhex', 'HexOf'])
  ok(new RegExp('\\b(void|bool|int|string|double)\\s+' + fn + '\\s*\\(').test(code), 'function ' + fn);
const defs = {}; for (const m of code.matchAll(/\b(?:void|bool|int|string|double|long)\s+([A-Za-z_]\w*)\s*\([^;{]*\)\s*\{/g)) defs[m[1]] = (defs[m[1]] || 0) + 1;
ok(Object.values(defs).every(v => v === 1), 'koi function do baar nahi' + JSON.stringify(Object.entries(defs).filter(([, v]) => v > 1)));
for (const inp of ['ControlMode', 'GitHubToken', 'GitHubRepo', 'GitHubBranch', 'PollSec', 'StatusSec', 'CmdExpiryMin', 'DefaultWindowMin', 'DefaultMaxTP', 'EndCloseUSD', 'CalmRangeUSD', 'CalmMinutes', 'UseDeepBounce', 'DeepFromLevel', 'DeepLot', 'DeepDistance', 'DeepGap', 'DeepMaxTrades', 'DeepTP_USD', 'DeepHardLossUSD', 'UseSafeExit', 'SafeNewsMin', 'SafeMove5', 'SafeTrend15', 'SafeLevel'])
  ok(new RegExp('input\\s+\\w+\\s+' + inp + '\\s*=').test(src), 'input ' + inp);
// defaults = Lab ka sabse safe set
const val = k => (src.match(new RegExp('input\\s+\\w+\\s+' + k + '\\s*=\\s*([^;]+);')) || [])[1];
ok(val('CalmRangeUSD') === '5.0' && val('CalmMinutes') === '30', 'shaant check $5 / 30 min');
ok(val('DefaultMaxTP') === '2' && val('EndCloseUSD') === '5.0', 'max 2 TP, START band ke baad kul $5');
ok(val('DeepFromLevel') === '8' && val('DeepLot') === '0.20' && val('DeepTP_USD') === '15.0' && val('DeepHardLossUSD') === '4000.0', 'deep bounce L8 / 0.20 / $15 / $4000');
// status.json me app ke zaroori keys
for (const k of ['ea', 't', 'acc', 'bid', 'sp', 'bal', 'eq', 'fl', 'tp', 'mode', 'armed', 'armEnd', 'tpDone', 'maxTP', 'endClose', 'calm', 'news', 'buy', 'sell', 'deep', 'safe', 'cyc', 'cycNow', 'today', 'lastCmd', 'banner', 'trades', 'bars'])
  ok(src.includes('\\"' + k + '\\":'), 'status key ' + k);
for (const c of ['START', 'STOP', 'CLOSE_BUY', 'CLOSE_SELL', 'CLOSE_ALL']) ok(src.includes('cmd == "' + c + '"'), 'command ' + c);
ok(!/k8l", "k8v"/.test(src), 'naya 9va DETAILS row delete nahi hota');
const hs = src.slice(src.indexOf('void HandleSide'), src.indexOf('int DeepCount'));
ok(/"TP \$[\s\S]*?CountTP\(\)/.test(hs) && /DEEP TP[\s\S]*?CountTP\(\)/.test(hs), 'TP / DEEP TP par CountTP');
const ct = src.slice(src.indexOf('void CountTP'), src.indexOf('void Disarm'));
ok(ct.includes('armTP++') && /armTP >= armMaxTP[\s\S]*Disarm\(/.test(ct), 'TP poore -> turant Disarm (v1.09)');
ok(!src.includes('!WindowOpen() && s.profit >= EndCloseUSD'), 'ek side akele $1 par band nahi (v1.13)');
ok(src.includes('calmBlock'), 'nayi basket par shaant check');
ok(/Authorization: Bearer " \+ ghTok/.test(src) && !/Bearer " \+ GitHubToken/.test(src), 'requests ghTok se (file / input)');
ok(src.includes('GhUrl("pair.json", true)') && src.includes('"DELETE"'), 'pair.json padh ke mitata hai');
ok(src.includes('c == 401 && tokFromFile'), '401 par naya code');
// v1.10 SAFE EXIT
ok(val('SafeNewsMin') === '30' && val('SafeMove5') === '8.0' && val('SafeTrend15') === '12.0' && val('SafeLevel') === '6', 'SAFE EXIT default 30 min / $8 / $12 / L6');
const sc = src.slice(src.indexOf('void SafeCheck'), src.indexOf('void NetClose'));
ok(/Disarm\("SAFE EXIT/.test(sc) && !/CloseSide\(/.test(sc), 'SAFE EXIT = START band, loss me khud band nahi karta');
const nc = src.slice(src.indexOf('void NetClose'), src.indexOf('// v1.09: is START'));
ok(nc.includes('WindowOpen()') && /tot = \(b\.count > 0 \? b\.profit : 0\) \+ \(s\.count > 0 \? s\.profit : 0\)/.test(nc) && nc.includes('tot >= EndCloseUSD'), 'kul profit $5+ par sab band (START band ke baad)');
const ot = src.slice(src.indexOf('void OnTick'), src.indexOf('void OnTick') + 300);
ok(ot.indexOf('SafeCheck()') < ot.indexOf('HandleSide(0)') && ot.includes('NetClose()'), 'OnTick me SafeCheck + NetClose');
ok(/armed = true;[^\n]*\n\s*safeOn = false/.test(src), 'naya START = SAFE EXIT saaf');
// v1.11 news time = trade nahi
ok(/bool newsStop\s*=\s*newsBlock;/.test(src), 'news time me START ho tab bhi naya pending nahi');
const hc = src.slice(src.indexOf('cmd == "START"'), src.indexOf('cmd == "STOP"'));
ok(hc.indexOf('NewsStartBlock()') > 0 && hc.indexOf('NewsStartBlock()') < hc.indexOf('Arm(win'), 'app START news time me mana (Arm se pehle)');
ok(/else if\(NewsStartBlock\(\)\)\s*\/\/ v1.11\s*\n\s*\{ MessageBox\("NEWS TIME/.test(src), 'chart START news time me mana');
ok(val('NewsBeforeMin') === '30' && val('NewsAfterMin') === '30', 'news 30 min pehle / 30 min baad');
// v1.12 START ka hisaab
const ar = src.slice(src.indexOf('void Arm(int winMin'), src.indexOf('void Disarm'));
ok(/cycOn = true; cycS = armT0; cycPx = armPx; cycBal = AccountInfoDouble\(ACCOUNT_BALANCE\)/.test(src), 'START par samay / price / balance');
ok(/if\(cycOn && cycWhy == ""\) \{ cycWhy = why;/.test(src), 'band hone ki wajah (Disarm) yaad');
ok(/!armed && b\.count \+ s\.count == 0\) CycEnd/.test(src), 'START band + sab trade band = hisaab poora');
ok(/HistoryDealGetInteger\(d, DEAL_MAGIC\) != MagicNumber/.test(src), 'nateeja sirf is EA ke deal se');
ok(/MathMin\(ArraySize\(cycRec\), 2\)/.test(src) && src.includes('CycLoad();'), 'pichhle 3 + restart par file se');
for (const k of ['s', 'px', 'bal', 'win', 'tp', 'd', 'e', 'epx', 'bal2', 'pl', 'why', 'cl', 'lv', 'dd', 'early']) ok(src.includes('\\"' + k + '\\":'), 'cyc key ' + k);
console.log(fail ? fail + ' FAIL' : 'ALL PASS'); process.exit(fail ? 1 : 0);
