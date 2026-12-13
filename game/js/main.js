// Mimi's Market Run — entry point: canvas loop, mouse + keyboard input,
// card targeting, screenshot scenarios (?shot=cover|map|shop|boss) built
// from genuinely reachable mid-run states, and QA hooks for headless play.
'use strict';
(function main() {
  const E = MMR.Engine, G = E.G, R = MMR.Render, S = MMR.Screens;
  const canvas = document.getElementById('game');
  const g = canvas.getContext('2d');
  const status = document.getElementById('status');
  const params = new URLSearchParams(location.search);
  let sel = null; // {idx, mode:'enemy'|'lane', cursor, cursorEnemy, hover}

  // ---- screenshot scenarios: real states a run can reach ---------------
  function midRunDeck() {
    return ['paw', 'paw', 'guard', 'guard', 'hop', 'nibble', 'burst', 'scratch',
      'toss', 'crate', 'sweep', 'pinch', 'catnip', 'mortar', 'umbrella',
      'haggle', 'dash', 'shove', 'snack', 'awning', 'zoomies']
      .map((id, i) => ({ id, up: i === 0 || i === 8 || i === 13 }));
  }
  function markPath(stall) {
    for (let r = 0; r < stall - 1; r++) {
      const n = G.map[r][0]; n.done = true;
      if (r === stall - 2) { G.node = n; G.row = r; }
    }
    G.stall = stall;
  }
  function scenarioCover() {
    E.newRun(1, 20261213);
    G.deck = midRunDeck(); G.hp = 54; G.gold = 143;
    G.score = 640; G.kills = 15;
    G.relics = ['wajan', 'payung', 'kalung', 'termos'];
    G.potions = [{ id: 'sambalshot' }, { id: 'fishoil' }];
    markPath(8);
    G.node = G.map[7][0]; G.node.type = 'elite'; G.node.done = true; G.row = 7;
    E.startCombat(true, false, ['chicken', 'tout', 'rat']);
    const C = G.combat;
    const [chicken, tout, rat] = C.enemies;
    chicken.lane = 0; chicken.hp = 18; chicken.max = 31; chicken.idx = 0; chicken.weak = 2;
    tout.lane = 1; tout.hp = 44; tout.max = 68; tout.idx = 0;
    tout.elite = true; tout.weak = 0; tout.block = 0;
    rat.lane = 2; rat.hp = 21; rat.max = 38; rat.idx = 0; rat.vuln = 2;
    C.lane = 1; C.turn = 4; C.energy = 3; C.heat = 7;
    C.block = [0, 6, 0]; C.str = 0;
    C.hand = [{ id: 'paw', up: true }, { id: 'hop', up: false },
      { id: 'toss', up: true }, { id: 'mortar', up: true },
      { id: 'burst', up: false }];
    C.drawPile = G.deck.slice(0, 8);
    C.discard = G.deck.slice(8, 15);
    C.exhaust = [{ id: 'pinch', up: false }];
    // just-resolved chili sweep: real burst particles + damage numbers
    // on every lane, Heat now 7 and Sambal Burst ready to cash out
    E.burstFx(705, 164, '#ff5400', 14);
    E.burstFx(965, 282, '#e63946', 16);
    E.burstFx(640, 400, '#ff5400', 14);
    E.floater(822, 178, '-6', '#d90429', true);
    E.floater(1092, 302, '-9', '#d90429', true);
    E.floater(762, 428, '-7', '#d90429', true);
    E.say('Incoming 11 in Lane 2 vs Block 6 — move, block, or BURST for 14!');
    G.screen = 'combat';
  }
  function scenarioMap() {
    E.newRun(1, 20261213);
    G.deck = midRunDeck(); G.hp = 54; G.gold = 143;
    G.score = 640; G.kills = 15;
    G.relics = ['wajan', 'payung', 'kalung', 'termos'];
    markPath(8);
    G.screen = 'map';
    E.say('Stall 7 cleared. Pick a glowing stall — ELITE drops a relic, SHOP sells upgrades.');
  }
  function scenarioShop() {
    E.newRun(1, 20261214);
    G.deck = midRunDeck(); G.hp = 54; G.gold = 186; G.score = 720; G.kills = 17;
    G.relics = ['wajan', 'payung', 'kalung'];
    markPath(9);
    E.openShop();
    G.shop.cards = [
      { id: 'burst', up: false, price: 95 },
      { id: 'skewer', up: true, price: 110 },
      { id: 'inferno', up: false, price: 150 },
    ];
    G.shop.relic = 'ulekan'; G.shop.relicPrice = 160;
    G.shop.sold = { heal: true };
    E.say('The servis stall. Sambal Burst, an upgraded skewer, or save for the Ulekan?');
  }
  function scenarioBoss() {
    E.newRun(1, 20261215);
    G.deck = midRunDeck().concat([{ id: 'inferno', up: false },
      { id: 'feast', up: false }, { id: 'barricade', up: true }]);
    G.maxHp = 82; G.hp = 38; G.gold = 87; G.score = 1180; G.kills = 26;
    G.relics = ['wajan', 'payung', 'kalung', 'termos', 'pita', 'sendok'];
    G.potions = [{ id: 'icedtea' }, { id: 'fishoil' }];
    markPath(12);
    G.node = G.map[11][0]; G.node.done = true; G.row = 11;
    E.startCombat(false, true, ['boss', 'crow', 'imp']);
    const C = G.combat;
    const [boss, crow, imp] = C.enemies;
    boss.lane = 1; boss.hp = 74; boss.max = 188; boss.idx = 0;
    boss.phase = 2; boss.str = 2;
    crow.lane = 0; crow.hp = 16; crow.max = 40; crow.idx = 1; crow.vuln = 1;
    imp.lane = 2; imp.hp = 22; imp.max = 44; imp.idx = 0; imp.weak = 1;
    C.lane = 1; C.turn = 6; C.energy = 3; C.heat = 9;
    C.block = [4, 8, 4]; C.str = 2;
    C.hand = [{ id: 'inferno', up: false }, { id: 'umbrella', up: false },
      { id: 'zoomies', up: false }, { id: 'mortar', up: true },
      { id: 'catnip', up: false }];
    C.drawPile = G.deck.slice(0, 10);
    C.discard = G.deck.slice(10, 18);
    C.exhaust = [{ id: 'pinch', up: false }];
    E.floater(505, 202, 'PHASE II!', '#d90429', true);
    E.say('PHASE II! Rent Due 17 in Lane 2 vs Block 8 — Inferno at Heat 9 deals 27 to ALL lanes!');
    G.screen = 'combat';
  }
  const shot = params.get('shot');
  if (shot === 'cover') scenarioCover();
  else if (shot === 'map') scenarioMap();
  else if (shot === 'shop') scenarioShop();
  else if (shot === 'boss') scenarioBoss();
  else if (params.get('seed')) E.newRun(1, Number(params.get('seed')) || 1);

  // ---- actions ----------------------------------------------------------
  function doAction(action) {
    MMR.Audio.unlock();
    if (action.startsWith('diff:')) { E.newRun(Number(action.slice(5)), (Date.now() % 1000000000) || 7); sel = null; }
    else if (action === 'endTurn') { sel = null; E.endTurn(); }
    else if (action.startsWith('node:')) {
      const [, r, i] = action.split(':').map(Number);
      E.enterNode(G.map[r][i]); sel = null;
    } else if (action.startsWith('draft:')) E.takeDraft(Number(action.slice(6)));
    else if (action.startsWith('shop:')) {
      const [, kind, i] = action.split(':');
      E.shopBuy(kind, Number(i));
    } else if (action === 'leave') E.afterNode();
    else if (action.startsWith('rest:')) E.restChoice(action.slice(5));
    else if (action.startsWith('event:')) E.eventChoice(Number(action.slice(6)));
    else if (action === 'again') { G.screen = 'title'; G.over = false; }
    else if (action === 'resume') G.paused = false;
    else if (action === 'help') G.help = !G.help;
    else if (action === 'deck') G.deckView = !G.deckView;
    MMR.Audio.click();
  }
  function chooseCard(idx) {
    const C = G.combat;
    if (!C || C.over || !C.hand[idx]) return;
    const def = MMR.CARD_BY_ID[C.hand[idx].id];
    const cost = MMR.cardCost(def, C.hand[idx].up);
    if (cost > C.energy) { E.say('Not enough Energy for ' + def.name + ' (cost ' + cost + ').'); return; }
    MMR.Audio.unlock();
    if (def.target === 'enemy') {
      const first = C.enemies.find(e => e.hp > 0);
      sel = { idx, mode: 'enemy', cursorEnemy: first };
      E.say(def.name + ': click an enemy (arrows + Enter work too).');
    } else if (def.target === 'lane') {
      sel = { idx, mode: 'lane', cursor: C.lane };
      E.say(def.name + ': click a lane (up/down + Enter work too).');
    } else {
      sel = null;
      E.playCard(idx, null, { x: 760, y: 330 });
    }
  }
  function confirmTarget() {
    if (!sel) return;
    const idx = sel.idx;
    if (sel.mode === 'enemy' && sel.cursorEnemy) {
      const e = sel.cursorEnemy; sel = null;
      E.playCard(idx, e, { x: e.px || 900, y: e.py || 300 });
    } else if (sel.mode === 'lane') {
      const lane = sel.cursor; sel = null;
      E.playCard(idx, lane, { x: 700, y: R.LANE_Y[lane] + 58 });
    }
  }

  function toGame(ev) {
    const r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left) * 1280 / r.width,
             y: (ev.clientY - r.top) * 800 / r.height };
  }
  canvas.addEventListener('pointermove', (ev) => {
    const p = toGame(ev);
    if (G.screen === 'combat' && G.combat) {
      const hit = MMR.Layout.cards.find(c =>
        p.x >= c.x && p.x <= c.x + c.w && p.y >= c.y - 14 && p.y <= c.y + c.h);
      const hover = hit ? hit.idx : -1;
      if (!sel) sel = hover >= 0 ? { hover } : null;
      else sel.hover = hover;
      if (sel && sel.mode === 'lane') {
        const lane = MMR.Layout.lanes.find(l => p.y >= l.y && p.y <= l.y + l.h);
        if (lane) sel.cursor = lane.lane;
      }
    }
  });
  canvas.addEventListener('pointerdown', (ev) => {
    MMR.Audio.unlock();
    const p = toGame(ev);
    if (G.paused || G.help || G.deckView) {
      const b = MMR.UI.buttons.find(b =>
        p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
      if (b) doAction(b.action);
      return;
    }
    if (G.screen === 'combat' && G.combat && !G.combat.over) {
      if (sel && sel.mode === 'enemy') {
        const hit = MMR.Layout.enemies.find(en =>
          Math.hypot(p.x - en.x, p.y - en.y) <= en.r + 14);
        if (hit) { sel.cursorEnemy = hit.e; confirmTarget(); return; }
      }
      if (sel && sel.mode === 'lane' && p.y < 506) {
        const lane = MMR.Layout.lanes.find(l => p.y >= l.y && p.y <= l.y + l.h);
        if (lane) { sel.cursor = lane.lane; confirmTarget(); return; }
      }
      const pot = MMR.Layout.potions.find(q => Math.hypot(p.x - q.x, p.y - q.y) <= q.r);
      if (pot) { E.usePotion(pot.idx); return; }
      const card = MMR.Layout.cards.find(c =>
        p.x >= c.x && p.x <= c.x + c.w && p.y >= c.y - 14 && p.y <= c.y + c.h);
      if (card) {
        if (sel && sel.idx === card.idx && sel.mode) { sel = null; return; }
        chooseCard(card.idx); return;
      }
    }
    const b = MMR.UI.buttons.find(b =>
      p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    if (b) doAction(b.action);
  });

  window.addEventListener('keydown', (ev) => {
    const k = ev.key.toLowerCase();
    MMR.Audio.unlock();
    if (k === 'm') { E.say(MMR.Audio.toggleMute() ? 'Muted.' : 'Sound on.'); return; }
    if (k === 'h') { G.help = !G.help; return; }
    if (k === 'd' && G.screen !== 'title') { G.deckView = !G.deckView; return; }
    if (G.help || G.deckView) { if (k === 'escape') { G.help = false; G.deckView = false; } return; }
    if (k === 'p') { if (G.screen !== 'title') G.paused = !G.paused; return; }
    if (G.paused) {
      if (k === 'escape') G.paused = false;
      if (k === 'r') { G.paused = false; G.screen = 'title'; }
      return;
    }
    if (G.screen === 'title') {
      if (['1', '2', '3'].includes(k)) doAction('diff:' + (Number(k) - 1));
      if (k === 'enter') doAction('diff:1');
    } else if (G.screen === 'combat' && G.combat && !G.combat.over) {
      if (sel && sel.mode) {
        if (k === 'escape') { sel = null; return; }
        if (k === 'enter') { confirmTarget(); return; }
        if (sel.mode === 'lane' && (k === 'arrowup' || k === 'w')) sel.cursor = Math.max(0, sel.cursor - 1);
        if (sel.mode === 'lane' && (k === 'arrowdown' || k === 's')) sel.cursor = Math.min(2, sel.cursor + 1);
        if (sel.mode === 'enemy' && (k === 'arrowright' || k === 'arrowleft' || k === 'tab')) {
          ev.preventDefault();
          const alive = G.combat.enemies.filter(e => e.hp > 0);
          let i = alive.indexOf(sel.cursorEnemy);
          i = (i + (k === 'arrowleft' ? -1 : 1) + alive.length) % alive.length;
          sel.cursorEnemy = alive[i];
        }
        return;
      }
      if (['1', '2', '3', '4', '5', '6', '7', '8'].includes(k)) chooseCard(Number(k) - 1);
      if (k === 'e' || k === ' ') { ev.preventDefault(); sel = null; E.endTurn(); }
      if (k === 'escape') G.paused = true;
    } else if (G.screen === 'map') {
      const options = G.map.flat().filter(n => E.reachable(n));
      if (['1', '2', '3'].includes(k) && options[Number(k) - 1]) {
        E.enterNode(options[Number(k) - 1]);
      }
    } else if (G.screen === 'draft') {
      if (['1', '2', '3'].includes(k)) E.takeDraft(Number(k) - 1);
      if (k === 's') E.takeDraft(-1);
    } else if (G.screen === 'shop') {
      if (k === 'l' || k === 'escape') E.afterNode();
    } else if (G.screen === 'rest') {
      if (k === '1') E.restChoice('heal');
      if (k === '2') E.restChoice('upgrade');
    } else if (G.screen === 'event') {
      if (['1', '2', '3'].includes(k)) E.eventChoice(Number(k) - 1);
    } else if (G.screen === 'end') {
      if (k === 'enter') doAction('again');
    }
  });

  // ---- loop -------------------------------------------------------------
  let last = performance.now(), frames = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    G.time += dt;
    for (const f of G.floaters) f.t += dt;
    G.floaters = G.floaters.filter(f => f.t < 1.7);
    for (const p of G.particles) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt;
    }
    G.particles = G.particles.filter(p => p.t < p.life);
    if (G.combat) for (const e of G.combat.enemies) if (e.flash > 0) e.flash -= dt;
    if (G.shake > 0) G.shake -= dt;

    MMR.UI.reset();
    g.save();
    if (G.shake > 0) {
      g.translate((Math.random() - 0.5) * 14 * G.shake * 3,
        (Math.random() - 0.5) * 10 * G.shake * 3);
    }
    if (G.screen === 'title') S.drawTitle(g);
    else if (G.screen === 'map') S.drawMap(g);
    else if (G.screen === 'combat') R.drawCombat(g, sel);
    else if (G.screen === 'draft') S.drawDraft(g);
    else if (G.screen === 'shop') S.drawShop(g);
    else if (G.screen === 'rest') S.drawRest(g);
    else if (G.screen === 'event') S.drawEvent(g);
    else if (G.screen === 'end') S.drawEnd(g);
    g.restore();
    if (G.deckView) S.drawDeck(g);
    if (G.help) S.drawHelp(g);
    if (G.paused) S.drawPause(g);
    if (status.textContent !== G.msg) status.textContent = G.msg;
    frames++;
    if (frames === 3) window.__shotReady = true;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // QA hooks: headless play drives the same actions a player can take.
  window.__game = { G, E, chooseCard, confirmTarget, doAction,
    scenarioCover, scenarioMap, scenarioShop, scenarioBoss,
    summary() {
      const C = G.combat;
      return { screen: G.screen, stall: G.stall, hp: G.hp, gold: G.gold,
        deck: G.deck.length, relics: G.relics.length,
        hand: C ? C.hand.map(c => c.id) : [], energy: C ? C.energy : null,
        heat: C ? C.heat : null, lane: C ? C.lane : null,
        enemies: C ? C.enemies.map(e => [e.kind, e.hp, e.lane]) : [],
        msg: G.msg };
    } };
})();
