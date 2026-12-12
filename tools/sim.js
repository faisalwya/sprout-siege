// Balance simulator: plays the campaign headless many times with a few kinds
// of simulated player, and reports how far each gets.
//
//   node tools/sim.js [options]          (or: npm run sim)
//
// It loads the real game file in Chromium, like the smoke test, and plays it
// with real purchases: placing, upgrading and forking through the game's own
// functions, under the game's own economy (no gold top-ups). Nothing on disk
// is changed.
//
// Options:
//   --runs N         runs per kind of player (default 20)
//   --players LIST   which players (default all): greedy, builder, upgrader, variety
//   --fresh          start every map with full lives, instead of carrying them
//                    over as the game does (measures each map on its own)
//   --try "A=1;B=2"  also play a changed game, side by side with the real one.
//                    Repeatable. Each change is a top-level constant of the game
//                    (MAP_BASE_GOLD=170, CARROT_BONUS=[0,0,10,12], MAX_LIVES=30,
//                    PACK_REFUND=0.4) or one of three extras: START_GOLD (coins on
//                    map 1), HP (multiplies every bug's health, 0.9 = 10% less)
//                    and ARMOR_PCT (armor cuts a share of each hit instead of a
//                    flat amount: ARMOR_PCT=7.5 makes armor 4 take 30%)
//   --seed N         change the random choices (default 1)
//   --file PATH      another game file (default index.html)
//   --json PATH      also write every run as JSON
//
// The players are deliberately simple. Each judges a tower by how much of the
// trail it covers times how hard it hits (splash, slow, chain and stun count
// extra), divides by the price, adds a little randomness, and buys the best
// thing it can afford, before each wave and every two seconds during it.
//   greedy    buys whatever scores best: new towers, upgrades, forks
//   builder   only ever places new towers, never upgrades
//   upgrader  three towers, then everything into upgrades and forks
//   variety   like greedy, but prefers kinds of tower it does not have yet
// None of them looks at what a wave holds, so a thoughtful person should do
// better. Read the results as "how a plain player fares", not as a verdict.

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const PLAYERS = ['greedy', 'builder', 'upgrader', 'variety'];
const TARGET = [8, 15];                     // lives left after the last map: the roadmap's target

function args(argv) {
  const o = { _: [], try: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { o._.push(a); continue; }
    const k = a.slice(2), v = argv[i + 1];
    if (v === undefined || v.startsWith('--')) { o[k] = true; continue; }
    if (k === 'try') o.try.push(v); else o[k] = v;
    i++;
  }
  return o;
}

/* ---------------------------------------------------------- patching */
// Replace the value of a top-level `const NAME=...` (also inside a list like
// `const A=1, NAME=2, C=3;`). The value runs to the next comma or semicolon
// outside brackets.
function setConst(src, name, value) {
  const re = new RegExp('(^const\\s[^\\n]*?|^const\\s)(\\b' + name + '\\s*=\\s*)', 'gm');
  const hits = [...src.matchAll(re)];
  if (hits.length !== 1) throw new Error(name + ': found ' + hits.length + ' top-level constants with that name, need exactly 1');
  const start = hits[0].index + hits[0][0].length;
  let i = start, depth = 0;
  for (; i < src.length; i++) {
    const c = src[i];
    if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) depth--;
    else if (depth === 0 && (c === ',' || c === ';' || c === '\n')) break;
  }
  return src.slice(0, start) + value + src.slice(i);
}
function once(src, from, to, what) {
  if (src.split(from).length !== 2) throw new Error('cannot apply ' + what + ': the game code it changes has moved');
  return src.replace(from, to);
}
function patch(src, changes) {
  for (const ch of changes) {
    const k = ch.indexOf('=');
    if (k < 1) throw new Error('a change looks like NAME=VALUE, not "' + ch + '"');
    const name = ch.slice(0, k).trim(), value = ch.slice(k + 1).trim();
    if (name === 'START_GOLD') src = once(src, 'G.gold = (n===1) ? 150 :', 'G.gold = (n===1) ? (' + value + ') :', 'START_GOLD');
    else if (name === 'HP') src = once(src, 'hp:E.hp*m, max:E.hp*m,', 'hp:E.hp*m*(' + value + '), max:E.hp*m*(' + value + '),', 'HP');
    else if (name === 'ARMOR_PCT') src = once(src, 'const real=Math.max(1,amt-armor);', 'const real=Math.max(1,amt*(1-armor*(' + value + ')/100));', 'ARMOR_PCT');
    else src = setConst(src, name, value);
  }
  return src;
}
const EXPORTS = `window.__SIM={G,TOWERS,MAPS,FAMS,placeOK,placeGhost,doAction,startWave,step,statsOf,nextCost,
  loadMap,screenAction,reset,get PTS(){return PTS},MAX_LIVES,WAVES_PER_MAP};`;
function instrument(src) {
  const i = src.lastIndexOf('})();');
  if (i < 0) throw new Error('could not find the closing })(); to inject exports');
  return src.slice(0, i) + EXPORTS + '\n' + src.slice(i);
}

/* ------------------------------------------------- one run, in the page */
// Runs inside the browser. Plays one campaign and returns what happened.
function playRun(cfg) {
  const S = window.__SIM, G = S.G;
  // seeded randomness, for the player's choices and the game's own
  let sd = cfg.seed >>> 0;
  const rnd = () => { sd = (sd + 0x6d2b79f5) >>> 0; let t = sd; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  Math.random = rnd;

  // how much one tower is worth at a spot: trail covered x effective damage
  let SPOTS = [], cover = new Map();
  const mapSpots = () => {
    SPOTS = []; cover = new Map();
    for (let y = 6; y < 140; y += 4) for (let x = 6; x < 316; x += 4) if (S.placeOK(x, y)) SPOTS.push([x, y]);
  };
  const covered = (x, y, r) => {
    const k = x + ',' + y + ',' + r; let v = cover.get(k);
    if (v === undefined) { v = 0; for (const p of S.PTS) if ((p.x - x) ** 2 + (p.y - y) ** 2 <= r * r) v++; cover.set(k, v); }
    return v * 3;                                   // path points are about 3 units apart
  };
  const punch = st => {
    let d = st.aura ? st.dmg * 1.5 : st.dmg * st.rate;
    if (st.splash) d *= 1 + st.splash / 20;
    if (st.chain) { let s = 0, f = 1; for (let k = 0; k < st.chain; k++) { f *= st.fall; s += f; } d *= 1 + 0.6 * s; }
    if (st.slow) d *= 1 + st.slow;
    if (st.stun) d *= 1 + st.stun;
    return d;
  };
  const worth = (st, x, y) => punch(st) * covered(x, y, st.rng);
  const noise = () => 1 + 0.25 * (rnd() * 2 - 1);

  const options = () => {
    const out = [], owned = {};
    for (const t of G.towers) owned[t.fam] = (owned[t.fam] || 0) + 1;
    const p = cfg.player, ups = p !== 'builder', news = p !== 'upgrader' || G.towers.length < 3;
    if (ups) for (const t of G.towers) {
      const F = S.TOWERS[t.fam], now = worth(S.statsOf(t), t.x, t.y);
      if (!t.branch && t.level === 3) {
        for (const [k, act] of [[Object.keys(F.forks)[0], 'forkA'], [Object.keys(F.forks)[1], 'forkB']]) {
          const st = F.forks[k].lv[0];
          out.push({ kind: 'fork', t, act, branch: k, cost: st.cost, gain: worth(st, t.x, t.y) - now });
        }
      } else {
        const cost = S.nextCost(t); if (cost === null) continue;
        const st = t.branch ? F.forks[t.branch].lv[t.level - 3] : F.lv[t.level];
        out.push({ kind: 'up', t, cost, gain: worth(st, t.x, t.y) - now });
      }
    }
    const canNew = news || !out.length;
    if (canNew) for (const fam of S.FAMS) {
      const F = S.TOWERS[fam], st = F.lv[0];
      // best few spots by worth, then the first that is still free
      const ranked = SPOTS.map(([x, y]) => [worth(st, x, y) * noise(), x, y]).sort((a, b) => b[0] - a[0]);
      let spot = null;
      for (let i = 0; i < ranked.length && i < 400; i++) if (S.placeOK(ranked[i][1], ranked[i][2])) { spot = ranked[i]; break; }
      if (!spot) continue;
      let gain = worth(st, spot[1], spot[2]);
      if (p === 'variety') gain *= Math.pow(0.55, owned[fam] || 0);
      out.push({ kind: 'new', fam, x: spot[1], y: spot[2], cost: F.cost, gain });
    }
    return out;
  };
  const buy = o => {
    if (o.kind === 'new') { G.placing = o.fam; G.ghost = { i: -1, x: o.x, y: o.y, age: 1 }; S.placeGhost(); G.placing = null; G.ghost = null; return; }
    G.selected = o.t;
    S.doAction(o.kind === 'fork' ? { act: o.act, branch: o.branch } : { act: 'up' });
    G.selected = null;
  };
  const spend = () => {
    for (let n = 0; n < 30; n++) {
      const opts = options().filter(o => o.cost <= G.gold && o.gain > 0);
      if (!opts.length) return;
      let best = null, bs = -1;
      for (const o of opts) { const s = o.gain / o.cost * noise(); if (s > bs) { bs = s; best = o; } }
      const before = G.gold; buy(best); if (G.gold === before) return;   // the game refused: stop rather than loop
    }
  };

  // the campaign
  S.reset(); G.screen = null; G.started = true; G.paused = false; G.endless = false;
  const maps = [];
  for (let m = 1; m <= S.MAPS.length; m++) {
    if (m > 1) {
      if (cfg.fresh) { G.lives = S.MAX_LIVES; G.pack = 0; S.loadMap(m); G.screen = null; G.paused = false; }
      else { S.screenAction('sc_next'); G.screen = null; }
    }
    mapSpots();
    const rec = { map: m, livesIn: G.lives, goldIn: G.gold, waves: [], result: 'cleared' };
    for (let w = 1; w <= S.WAVES_PER_MAP; w++) {
      spend();
      const l0 = G.lives; S.startWave();
      let t = 0, next = 2;
      while (G.phase === 'wave' && t < 600) {
        S.step(1 / 60); t += 1 / 60;
        if (t >= next) { next += 2; spend(); }
      }
      rec.waves.push(l0 - G.lives);
      if (G.phase === 'dead') { rec.result = 'lost'; rec.lostWave = w; break; }
    }
    rec.livesOut = G.lives; rec.goldLeft = G.gold; rec.towers = G.towers.length;
    rec.spent = G.towers.reduce((a, t) => a + t.spent, 0);
    rec.kinds = [...new Set(G.towers.map(t => t.branch || t.fam))].join(' ');
    maps.push(rec);
    if (rec.result === 'lost' && !cfg.fresh) break;
  }
  return { maps, won: maps.length === S.MAPS.length && maps.every(r => r.result === 'cleared') };
}

/* ------------------------------------------------------------ report */
const median = a => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), k = s.length >> 1; return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2; };
const fmt = v => v === null ? '-' : (Math.round(v * 10) / 10).toString();

function summarise(runs, nMaps, fresh) {
  const out = { runs: runs.length, won: runs.filter(r => r.won).length, maps: [] };
  for (let m = 1; m <= nMaps; m++) {
    const recs = runs.map(r => r.maps[m - 1]).filter(Boolean);
    const cleared = recs.filter(r => r.result === 'cleared');
    const perWave = [];
    for (let w = 0; w < 5; w++) perWave.push(median(recs.map(r => r.waves[w]).filter(v => v !== undefined)));
    out.maps.push({ map: m, played: recs.length, cleared: cleared.length,
      livesIn: median(recs.map(r => r.livesIn)), goldIn: median(recs.map(r => r.goldIn)),
      livesOut: median(cleared.map(r => r.livesOut)), perWave, towers: median(recs.map(r => r.towers)),
      goldLeft: median(recs.map(r => r.goldLeft)),
      lostAt: recs.filter(r => r.result === 'lost').map(r => r.lostWave) });
  }
  if (!fresh) {
    const ends = runs.filter(r => r.won).map(r => r.maps[nMaps - 1].livesOut);
    out.target = { in: ends.filter(v => v >= TARGET[0] && v <= TARGET[1]).length, easy: ends.filter(v => v > TARGET[1]).length,
      tight: ends.filter(v => v < TARGET[0]).length, lost: runs.length - ends.length };
  }
  return out;
}
function printSummary(name, player, s, fresh) {
  const L = [];
  L.push('  ' + player.padEnd(9) + (fresh ? 'each map on its own' : 'won ' + s.won + ' of ' + s.runs) +
    (s.target ? '   (on target ' + s.target.in + ', too easy ' + s.target.easy + ', too tight ' + s.target.tight + ', lost ' + s.target.lost + ')' : ''));
  for (const m of s.maps) {
    if (!m.played) continue;
    const lost = m.lostAt.length ? ', lost ' + m.lostAt.length + ' (waves ' + [...new Set(m.lostAt)].sort().join(',') + ')' : '';
    L.push('    map ' + m.map + ': played ' + m.played + ', cleared ' + m.cleared + lost +
      '. Arrive ' + fmt(m.livesIn) + ' lives ' + fmt(m.goldIn) + ' coins. Cleared runs leave ' + fmt(m.livesOut) + ' lives' +
      '. Lives lost per wave ' + m.perWave.map(fmt).join(' ') + '. Towers ' + fmt(m.towers) + ', coins left ' + fmt(m.goldLeft));
  }
  console.log(L.join('\n'));
}

/* -------------------------------------------------------------- main */
(async () => {
  const o = args(process.argv.slice(2));
  if (o.help) { console.log(fs.readFileSync(__filename, 'utf8').split('\n').filter(l => l.startsWith('//')).map(l => l.slice(3)).join('\n')); return; }
  const runs = Math.max(1, +(o.runs || 20)), seed = +(o.seed || 1), fresh = !!o.fresh;
  const players = o.players && o.players !== true ? String(o.players).split(',') : PLAYERS;
  for (const p of players) if (!PLAYERS.includes(p)) throw new Error('unknown player "' + p + '", have ' + PLAYERS.join(', '));
  const file = path.resolve(ROOT, o.file && o.file !== true ? o.file : 'index.html');
  const base = fs.readFileSync(file, 'utf8');
  const variants = [{ name: 'as built', changes: [] }].concat(o.try.map(t => ({ name: t, changes: t.split(';').map(s => s.trim()).filter(Boolean) })));
  for (const v of variants) v.html = instrument(patch(base, v.changes));     // fail early on a bad change

  const browser = await chromium.launch();
  const all = [];
  const t0 = Date.now();
  try {
    for (const v of variants) {
      const page = await browser.newPage({ viewport: { width: 852, height: 393 } });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.route('**/game.html', r => r.fulfill({ contentType: 'text/html', body: v.html }));
      await page.goto('http://sprout.local/game.html');
      await page.waitForTimeout(200);
      const nMaps = await page.evaluate(() => window.__SIM.MAPS.length);
      console.log('\n' + (v.changes.length ? 'CHANGED: ' + v.name : 'AS BUILT') + (fresh ? ', every map starts with full lives' : ', lives carry over as in the game') + ', ' + runs + ' runs per player');
      v.results = {};
      for (const p of players) {
        const res = [];
        for (let i = 0; i < runs; i++) res.push(await page.evaluate(playRun, { player: p, seed: seed * 1000003 + i * 7919 + p.length * 104729, fresh }));
        const s = summarise(res, nMaps, fresh);
        v.results[p] = { summary: s, runs: res };
        printSummary(v.name, p, s, fresh);
      }
      if (errors.length) { console.log('  PAGE ERRORS: ' + [...new Set(errors)].join(' | ')); process.exitCode = 1; }
      await page.close();
      all.push({ name: v.name, changes: v.changes, results: v.results });
    }
  } finally { await browser.close(); }

  if (variants.length > 1 && !fresh) {
    console.log('\nSIDE BY SIDE: runs that won, and median lives left at the end of the last map');
    console.log('  ' + 'player'.padEnd(10) + variants.map(v => (v.changes.length ? v.name : 'as built').slice(0, 26).padEnd(28)).join(''));
    for (const p of players) console.log('  ' + p.padEnd(10) + all.map(v => {
      const r = v.results[p].runs, won = r.filter(x => x.won);
      return (won.length + '/' + r.length + ' won, ' + fmt(median(won.map(x => x.maps[x.maps.length - 1].livesOut))) + ' left').padEnd(28);
    }).join(''));
  }
  console.log('\nTarget (roadmap): a competent run finishes the last map with ' + TARGET[0] + ' to ' + TARGET[1] + ' lives left. ' + ((Date.now() - t0) / 1000).toFixed(0) + 's.');
  if (o.json && o.json !== true) { fs.mkdirSync(path.dirname(path.resolve(o.json)), { recursive: true }); fs.writeFileSync(o.json, JSON.stringify(all, null, 1)); console.log('wrote ' + o.json); }
})().catch(e => { console.error(e.message); process.exit(1); });
