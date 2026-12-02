# STATE — SAMU GOLD KILLER COMMAND

## Abhi
**v1.4.4**, 2 Dec 2026 — app me IST samay AM / PM me (6:00 AM, 6:35 PM).

## Version history
| Version | Date | Kya |
|---|---|---|
| v1.4.4 | 2 Dec 2026 | Owner: "time Indian time ke hisaab se 6 AM / 6 PM jaisa". `L.hm12`: NEWS patti, ghadi (5:50 + "PM IST · WED 2"), START ka hisaab, ANALYSIS title, news list, TRADES "IST tak", itihaas slot / heat info. EA dashboard / banner ka samay EA se aata hai (24 ghante) — badla nahi. |
| v1.4.3 | 2 Dec 2026 | Owner: "news ke 1 ghante pehle patti dark red me warning de". News 60 min ke andar (ya abhi aayi) → poori patti gehri laal (#3a0707, laal border + glow), "⚠ NEWS" label blink, item "⚠️ … · DHYAN"; 30 min ke andar chamkila laal "START band"; 1–2 ghante peela. `L.newsTicker` me `warn`. |
| v1.4.2 | 2 Dec 2026 | Owner: "seema $8 / $12; exit kul profit par, $1 bahut kam, $5 tak theek". **EA v1.13**: SafeMove5 6→8, SafeTrend15 8→12 (3.5 din: $6/$8 par ~49% START jaldi katte, $8/$12 ~34%). EndCloseUSD 1→5. Ek side akele band hona hata; `NetClose` BUY+SELL kul profit ≥ $5 → sab band (ek hi side khuli ho to wahi), loss me nahi. App texts $1 → $5 (SAFE EXIT msg `st.endClose` se). |
| v1.4.1 | 2 Dec 2026 | Owner: "START ON ke neeche chhoti ghoomne wali patti jisme news ka samay dikhe; ring aur START ON thoda chhota". **NEWS patti** (`L.newsTicker`, `renderTicker`): agle 24 ghante ki badi USD news + 30 min pehle aayi, "15:50 IST · ADP · 20 min me"; 30 min ke andar laal "START band", 2 ghante ke andar peela; koi nahi to "✓ Agle 24 ghante koi badi USD news nahi". Text badle tabhi dobara banti (animation nahi tootta). Ring 320 → 270px, banner padding / font chhote. Demo me armT0 bhi shift. |
| v1.4.0 | 2 Dec 2026 | Owner: "2 trade chhote profit me kat gaye — har START ka hisaab chahiye: kab liya, kis price / balance par, band kya hua, jaldi kyun" (pehle 10, phir 3). **EA v1.12**: START par samay / gold price / balance; band par samay / price / balance / nateeja (sirf is EA ke deal, `CycPL`) / kyun (Disarm ki wajah: TP poore / window khatam / SAFE EXIT + wajah / STOP / CLOSE ALL) / trade kaise band / max level / sabse bura floating. status.json `cyc` (pichhle 3) + `cycNow`; file `SGK_cyc_<magic>.txt` (Common). Per-side close text "Window ke baad" → "START band ke baad profit". **App**: TRADES tab "Pichhle 3 START ka hisaab" cards (`L.cycView`), jaldi band = peela. Aaj ke 2 START (08:50 +$8.54, 09:29 +$5.72) SAFE EXIT (15 min $8.1 / 5 min $6.1) se 10 / 3 min me band hue — aaj gold 30 min me $14–20 hil raha, $6 / $8 seema tight. |
| v1.3.1 | 2 Dec 2026 | Owner: "high news time me START dabaya to bhi trade nahi — 30 min pehle aur 30 min baad". Jaanch: v1.07 (StartOverride) se START par news ki rok hat gayi thi → news me START = trade lagta tha. **EA v1.11**: news ±30 min me app / chart START mana ("Ignored: NEWS TIME"), START chalu ho tab bhi naya pending nahi (`newsStop = newsBlock`), banner "NEWS TIME" laal, SafeNewsMin 15 → 30. StartOverride ab sirf Shaant check hatata hai. **App**: `L.newsLock` — news ±30 min me START dabane par "NEWS TIME — trade nahi", command nahi jaata. |
| v1.3.0 | 2 Dec 2026 | Owner: "START ke beech news / bada move aaye to ring RED ho aur thoda profit lekar band, loss me nahi; ANALYSIS dabane par 5–10 sec jaanch phir signal". **Ring** (`L.ring`): START nahi = market ka live mood GREEN/RED; START = naye sire se window countdown GREEN; EA SAFE EXIT = RED + core "SAFE EXIT · profit ka intezaar" + awaaz/notification. **EA v1.10 SAFE EXIT** (START ke beech, phone band ho tab bhi): news 15 min me / 5 min $6 range / 15 min $8 ek disha (START se pehle ka nahi) / L6 → START band; BUY+SELL kul $1+ ya ek side $1+ → band, loss me kabhi nahi. Window / TP / STOP ke baad bhi kul profit niyam. STOP button = "PROFIT ME BAND KARO". **ANALYSIS**: 7 step progress (~7 sec, taaza status.json), phir TRADE LO / AVOID. status.json me `safe`. |
| v1.2.0 | 2 Dec 2026 | Owner: "din me 90% RED, RED par START karke bhi kam DD me success". Wajah: (1) itihaas slot me ek bhi −$1000 din = hamesha RED (101 din me deep-bounce −$4k ek-do baar) → 48 me se ~21–31 slot hamesha RED; (2) 30 min $10 / 1 ghanta $20 = RED, par aaj gold ka aam 30 min range $14–17; (3) ek bhi laal kaaran = RED, score 52 par bhi. Ab: **sirf GREEN / RED** (owner ka faisla). RED = EA offline, news 30 min ke andar, ya score 50+. Score: bada trend 40, achanak tez (aaj ke aam range ka 1.8x) 25, $25+ / 30 min 25, news 30–60 min 25, itihaas sirf jeet % (plWorst nahi). Naya `L.trend` (seedhapan = net/raasta, $0.80 palte), `L.medRange`, `L.advice`. COMMAND par **🔍 ANALYSIS** button: SIDEWAYS / HALKA TREND / BADA TREND, TRADE LO / AVOID, sujhaav window/TP + "lagao" button. Simulator (Twelve Data XAU/USD M1, 28 Nov–2 Dec, ~3.5 din, ruff): 30m/1TP sabse kam DD har halat me; sideways START → 20% me 30 min me TP, trend → 64%; sabse bure DD sideways ke baad bhi aaye (pichhla 30 min aage ka bada DD nahi batata). EA v1.09 (ea/). |
| v1.1.2 | 25 Nov 2026 | Phone par CLOSE SELL daba ke rakhne se "CLOSE" text select ho gaya aur hold toot gaya. Buttons par user-select none + touch-callout none + touch-action none + pointer capture. Merge push par GitHub ne Pages nahi chalaya tha, dusre chhote merge se dobara. |
| v1.1.1 | 25 Nov 2026 | Pehle live test (CLOSE BUY, demo 1546, EA v1.05 token type karke): pehli baar "Unexpected end of JSON input" (GitHub 502 khaali jawab), dusri baar OK. Ab jawab safe padhte hain + 5xx / 409 / 422 / network par 2 baar khud dobara (naya sha). EA v1.05 live: status har 30 sec aa raha. |
| v1.1.0 | 25 Nov 2026 | Owner: VPS par token paste mushkil. **EA v1.06**: GitHubToken khaali → dashboard par JODO CODE (9 akshar, jaise K7M-3QX-9PA). App Settings → "EA jodo" → app token ko code se lock karke `live/pair.json` (SHA-256 KDF 5000 + XOR stream, id = SHA256("SGKID:"+code)[0..8]). EA har 30 sec bina token padhta, kholta, `MQL5\Files` (Common) `SGK_tok_<magic>.txt` me save, pair.json mitata. 401 → file mit ke naya code. Tests: JS sha256 = node crypto, Python se KDF jaanch. |
| v1.0.0 | 25 Nov 2026 | App (COMMAND / ANALYSIS / TRADES / STRATEGY / SETTINGS, Gold Luxe, risk ring + START, blink/awaaz/vibrate/notification option, token PIN se AES lock, ⟳ Refresh, demo `?demo=1`). EA `SAMU GOLD KILLER v1.05` (APP mode START/STOP/CLOSE via GitHub, max 2 TP, window ke baad $1 profit close, 30 min < $5 shaant check, deep bounce L8, status har 30 sec). Workflow `live.yml` (ForexFactory USD news har ghante, roz branch saaf). Itihaas data 101 din (Lab). |

## Ek baar ka setup
1. Repo Settings → Pages → Branch `main` / root (app ka link: README).
2. GitHub → Settings → Developer settings → Fine-grained token → sirf is repo → Contents: Read and write. Expiry 90 din.
3. App → SETTINGS → token + PIN save → "Connection jaancho".
4. VPS MT5 → Tools → Options → Expert Advisors → Allow WebRequest → `https://api.github.com`.
5. `SAMU GOLD KILLER v1.13` (VPS Helper se aata hai) → XAUUSDm chart → `ControlMode = APP`, `GitHubToken` khaali.
6. Dashboard ka JODO CODE → app Settings → "EA jodo".
7. App me hara "EA LIVE" dikhe → START.

## Faisle
- Market ka "agla 1 ghanta" bhavishyavaani nahi — app pichhle data (range, news, isi samay ka itihaas) se GREEN / YELLOW / RED deta hai. START owner dabata hai.
- RED par bhi START ho sakta hai, par alag se "Phir bhi START" poochta hai.
- EA ka command 10 min se purana ho to ignore. Ek command ka jawab aane tak app agla command nahi bhejta (zabardasti bhej sakte ho).
- CLOSE ALL = sab band + START band. STOP = nayi basket band, khuli basket $1+ profit par band.
- Repo public hai: live branch me equity / basket dikh sakta hai (account no. sirf aakhri 4 ank). Chhupana ho to live data alag private repo me (app + EA me repo badal sakte hain).

## Baaki
- EA v1.13 samusignal/vps-ea me (VPS Helper copy + compile). Chart par v1.12 hata ke v1.13 lagana manual (token SGK_tok file me hai, JODO CODE dobara nahi chahiye). Demo 1546 par test.
- Naye GREEN/RED ki seema 3.5 din ke data par hai — 1–2 hafte ke live START (control.json me verdict/score) se dobara jaanchna.
- MetaEditor me compile check (yahan compile nahi hota; tests/ea-check.js saadhi jaanch karta hai).
- Tester me APP mode = Session1/Session2 shuru par khud START (Lab jaisa).
