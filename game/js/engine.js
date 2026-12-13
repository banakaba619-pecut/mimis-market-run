// Mimi's Market Run — game engine: seeded runs, the 12-stall branching
// map, 3-lane combat with telegraphed intents, sambal heat, drafts, shop,
// rest and events. Rendering and input live in render.js / main.js; this
// file only mutates state and reports what happened via floaters + log.
'use strict';
MMR.Engine = (function makeEngine() {
  const D = MMR;
  let seed = 1;
  function rng() { // mulberry32, deterministic per run seed
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
  const ri = (a, b) => a + Math.floor(rng() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const G = {
    screen: 'title', diff: D.DIFFICULTIES[1], seed: 1, time: 0,
    hp: 72, maxHp: 72, gold: 99, deck: [], relics: [], potions: [],
    map: [], row: -1, node: null, stall: 0, score: 0, kills: 0,
    combat: null, draft: null, shop: null, event: null, msg: '',
    floaters: [], particles: [], shake: 0, paused: false, help: false,
    deckView: false, won: false, over: false, log: [],
  };
  function say(m) { G.msg = m; G.log.push(m); if (G.log.length > 6) G.log.shift(); }
  function floater(x, y, text, color, big) {
    G.floaters.push({ x, y, text, color: color || '#fff', t: 0, big: !!big });
  }
  function burstFx(x, y, color, n) {
    for (let i = 0; i < (n || 14); i++) {
      const a = rng() * Math.PI * 2, v = 45 + rng() * 145;
      G.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
        t: 0, life: 1.0 + rng() * 0.9, color, r: 3 + rng() * 3.8,
        chili: color === '#ff5400' || color === '#e63946', rot: rng() * 6.3 });
    }
  }
  const hasRelic = (id) => G.relics.includes(id);

  // ---- run + map -------------------------------------------------------
  function genMap() {
    const rows = [];
    const typeFor = (row) => {
      if (row === 11) return 'boss';
      if (row === 0) return 'fight';
      if (row === 5) return pick(['elite', 'fight']);
      if (row === 10) return 'rest';
      const r = rng();
      if (row >= 4 && r < 0.16) return 'elite';
      if (r < 0.30) return 'shop';
      if (r < 0.44) return 'rest';
      if (r < 0.60) return 'event';
      return 'fight';
    };
    for (let row = 0; row < 12; row++) {
      const count = row === 11 ? 1 : row === 0 ? 2 : ri(2, 3);
      const nodes = [];
      for (let i = 0; i < count; i++) {
        nodes.push({ row, col: count === 1 ? 0.5 : i / (count - 1),
          type: typeFor(row), done: false, links: [] });
      }
      rows.push(nodes);
    }
    // Guarantee a shop and an elite somewhere in the middle stalls.
    if (!rows.flat().some(n => n.type === 'shop')) rows[3][0].type = 'shop';
    if (!rows.flat().some(n => n.type === 'elite')) rows[6][0].type = 'elite';
    for (let row = 0; row < 11; row++) {
      for (const n of rows[row]) {
        const next = rows[row + 1].slice()
          .sort((a, b) => Math.abs(a.col - n.col) - Math.abs(b.col - n.col));
        n.links = next.slice(0, rng() < 0.55 ? 2 : 1);
      }
      // every next-row node reachable from something
      for (const m of rows[row + 1]) {
        if (!rows[row].some(n => n.links.includes(m))) {
          const near = rows[row].slice()
            .sort((a, b) => Math.abs(a.col - m.col) - Math.abs(b.col - m.col))[0];
          near.links.push(m);
        }
      }
    }
    return rows;
  }

  function newRun(diffId, runSeed) {
    seed = (runSeed >>> 0) || 1;
    G.seed = seed;
    G.diff = D.DIFFICULTIES[diffId] || D.DIFFICULTIES[1];
    G.hp = G.maxHp = 72; G.gold = 99; G.score = 0; G.kills = 0;
    G.deck = D.STARTER_DECK.map(id => ({ id, up: false }));
    G.relics = []; G.potions = [{ id: 'sambalshot' }];
    G.map = genMap(); G.row = -1; G.node = null; G.stall = 0;
    G.combat = null; G.won = false; G.over = false; G.paused = false;
    G.screen = 'map';
    say('Mimi clocks in. Beat the Boss Stall at stall 12 — MARKET OPEN!');
  }

  function reachable(node) {
    if (node.done) return false;
    if (G.row < 0) return node.row === 0;
    return G.node && G.node.links.includes(node);
  }

  function enterNode(node) {
    if (!reachable(node)) return false;
    G.node = node; G.row = node.row; G.stall = node.row + 1;
    node.done = true;
    if (node.type === 'fight') startCombat(false, false);
    else if (node.type === 'elite') startCombat(true, false);
    else if (node.type === 'boss') startCombat(false, true);
    else if (node.type === 'shop') openShop();
    else if (node.type === 'rest') { G.screen = 'rest'; say('A shady awning. Rest, or sharpen a card?'); }
    else if (node.type === 'event') {
      G.event = pick(D.EVENTS); G.screen = 'event';
      say(G.event.title);
    }
    return true;
  }
  function afterNode() {
    G.score += 100;
    if (G.row >= 11) return; // boss handled by victory
    G.screen = 'map';
    say('Stall ' + G.stall + ' cleared. Choose the next stall — boss at 12.');
  }

  // ---- combat ----------------------------------------------------------
  function enemyKindsFor(stall, elite, boss) {
    if (boss) return ['boss'];
    if (elite) return stall >= 8 ? ['auntie', 'crow'] : ['auntie'];
    const pool = stall <= 2 ? ['rat', 'chicken']
      : stall <= 5 ? ['rat', 'chicken', 'crow', 'goat']
      : stall <= 8 ? ['crow', 'goat', 'tout', 'imp', 'chicken']
      : ['tout', 'guard', 'imp', 'goat', 'crow'];
    const n = stall <= 1 ? 2 : ri(2, 3);
    const kinds = [];
    for (let i = 0; i < n; i++) kinds.push(pick(pool));
    return kinds;
  }
  function makeEnemy(kind, lane, stall) {
    const def = D.ENEMIES[kind];
    const hp = Math.round((def.hp + stall * 3.2 * def.scale) * G.diff.hpMul);
    return { kind, name: def.name, hp, max: hp, block: 0, lane,
      str: 0, weak: 0, vuln: 0, idx: ri(0, def.intents.length - 1),
      flash: 0, elite: !!def.elite, boss: !!def.boss, phase: 1, xoff: 0 };
  }
  function startCombat(elite, boss, kindsOverride) {
    const kinds = kindsOverride || enemyKindsFor(G.stall, elite, boss);
    const lanes = shuffle([0, 1, 2]);
    const enemies = kinds.map((k, i) => makeEnemy(k, boss ? 1 : lanes[i % 3], G.stall));
    // spread duplicates sharing a lane
    const perLane = [0, 0, 0];
    for (const e of enemies) { e.xoff = perLane[e.lane]++ * 118; }
    G.combat = {
      enemies, elite, boss, turn: 1, lane: 1,
      block: [0, 0, 0], heat: hasRelic('wajan') ? 3 : 0,
      energy: 3, maxEnergy: 3, str: hasRelic('sendok') ? 1 : 0,
      blockTurn: 0, retain: false, revive: false, weak: 0,
      hand: [], drawPile: shuffle(G.deck.map(c => ({ id: c.id, up: c.up }))),
      discard: [], exhaust: [], moved: false, over: false,
    };
    if (hasRelic('payung')) G.combat.block = [5, 5, 5];
    if (hasRelic('koin')) G.combat.energy += 1;
    G.screen = 'combat';
    drawCards(5 + (hasRelic('keranjang') ? 1 : 0));
    say(boss ? 'PAK BOSS STALL blocks the last aisle. Beat him — MARKET OPEN!'
      : elite ? 'Elite fight at stall ' + G.stall + ' of 12. Watch the intent pills!'
      : 'Stall ' + G.stall + ' of 12. Enemies telegraph every move — plan the lanes.');
  }
  function drawCards(n) {
    const C = G.combat;
    for (let i = 0; i < n; i++) {
      if (!C.drawPile.length) {
        if (!C.discard.length) break;
        C.drawPile = shuffle(C.discard); C.discard = [];
        say('Discard shuffled back into the deck.');
      }
      if (C.hand.length >= 8) break;
      C.hand.push(C.drawPile.pop());
    }
    D.Audio.draw();
  }
  function intentOf(e) {
    const def = D.ENEMIES[e.kind];
    return def.intents[e.idx % def.intents.length];
  }
  function forecastOf(e) {
    const def = D.ENEMIES[e.kind];
    return def.intents[(e.idx + 1) % def.intents.length];
  }
  function intentDamage(e) {
    const it = intentOf(e);
    if (!it.n || !['atk', 'wide', 'all'].includes(it.k)) return 0;
    let n = Math.round((it.n + e.str) * G.diff.dmgMul);
    if (e.weak > 0) n = Math.floor(n * 0.75);
    return n;
  }
  function intentLanes(e) {
    const it = intentOf(e);
    if (it.k === 'atk') return [e.lane];
    if (it.k === 'wide') return [0, 1, 2].filter(l => Math.abs(l - e.lane) <= 1);
    if (it.k === 'all') return [0, 1, 2];
    return [];
  }
  // Burst forecast: exact cash-out damage and which foes it kills,
  // honouring VULN x1.5 and enemy block exactly as damageEnemy does.
  // Only claimed when Sambal Burst is actually in hand and affordable.
  function burstForecast() {
    const C = G.combat;
    if (!C || C.heat <= 0) return null;
    const card = C.hand.find(c => MMR.CARD_BY_ID[c.id].fx.burst);
    if (!card || C.energy < MMR.cardCost(MMR.CARD_BY_ID[card.id], card.up)) return null;
    const dmg = C.heat * MMR.upFx(MMR.CARD_BY_ID[card.id], card.up).burst +
      (hasRelic('ulekan') ? 5 : 0);
    const kills = C.enemies.filter(e => e.hp > 0 &&
      (e.vuln > 0 ? Math.floor(dmg * 1.5) : dmg) - e.block >= e.hp);
    return { dmg, kills };
  }
  // The planning banner: worst incoming hit on Mimi's lane vs her block.
  function planningLine() {
    const C = G.combat;
    if (!C) return '';
    let worst = null;
    for (const e of C.enemies) {
      if (e.hp <= 0) continue;
      const dmg = intentDamage(e);
      if (dmg && intentLanes(e).includes(C.lane)) {
        if (!worst || dmg > worst.dmg) worst = { e, dmg };
      }
    }
    if (!worst) {
      const any = C.enemies.find(e => e.hp > 0 && intentDamage(e) > 0);
      if (any) return 'Safe in Lane ' + (C.lane + 1) + ' — ' + any.name +
        ' hits Lane ' + (intentLanes(any)[0] + 1) + ' for ' + intentDamage(any) + '. Strike freely!';
      return 'No attack incoming — build Heat, draw cards, set up the BURST.';
    }
    const blk = C.block[C.lane];
    const take = Math.max(0, worst.dmg - blk);
    const bf = burstForecast();
    if (bf && bf.kills.length) {
      const short = bf.kills.map(e => e.name.split(' ').pop()).join(' + ');
      return 'Incoming ' + worst.dmg + ' vs Block ' + blk +
        (take > 0 ? ' — take ' + take + ', or BURST kills ' + short + '!'
                  : ' — blocked, and BURST kills ' + short + '!');
    }
    return 'Incoming ' + worst.dmg + ' in Lane ' + (C.lane + 1) + ' vs Block ' + blk +
      (take > 0 ? ' — move or take ' + take + '!' : ' — fully blocked, nice.');
  }

  function damageEnemy(e, amount, x, y) {
    if (e.hp <= 0) return;
    let n = amount;
    if (e.vuln > 0) n = Math.floor(n * 1.5);
    const blocked = Math.min(e.block, n);
    e.block -= blocked; n -= blocked;
    e.hp -= n; e.flash = 0.25;
    floater(x, y - 84, '-' + (n + blocked), n > 0 ? '#d90429' : '#5a6b7a', n >= 12);
    if (blocked) floater(x, y - 58, 'blocked ' + blocked, '#4361ee');
    burstFx(x, y - 30, '#ffb703', 8);
    if (e.hp <= 0) {
      G.kills++; G.score += 25;
      floater(x, y - 118, 'KO!', '#e63946', true);
      burstFx(x, y - 30, '#e63946', 22);
      say(e.name + ' is chased out of the aisle!');
      if (e.boss) { /* victory in checkCombatEnd */ }
    }
    D.Audio.hit();
  }
  function gainHeat(n, x, y) {
    const C = G.combat;
    C.heat = Math.min(10, C.heat + n);
    floater(x || 640, y || 452, 'HEAT ' + C.heat + '/10', '#ff5400', C.heat >= 7);
    D.Audio.heat();
    if (C.heat >= 10) say('OVERHEAT at 10! Burst now or burn at end of turn.');
  }
  function moveMimi(lane) {
    const C = G.combat;
    if (lane === C.lane) { say('Mimi is already in Lane ' + (lane + 1) + '.'); return; }
    C.lane = lane;
    if (!C.moved && hasRelic('kalung')) { drawCards(1); say('Bell Collar rings — draw 1.'); }
    C.moved = true;
    D.Audio.move();
  }

  // target: enemy object, or lane number, or null. Returns true if played.
  function playCard(handIdx, target, pos) {
    const C = G.combat;
    if (!C || C.over) return false;
    const card = C.hand[handIdx];
    if (!card) return false;
    const def = D.CARD_BY_ID[card.id];
    const cost = D.cardCost(def, card.up);
    if (cost > C.energy) { say('Not enough Energy for ' + def.name + ' (cost ' + cost + ').'); return false; }
    const fx = D.upFx(def, card.up);
    if (fx.burst && C.heat <= 0) { say('Sambal Burst needs Heat — play chili cards first!'); return false; }
    C.energy -= cost;
    C.hand.splice(handIdx, 1);
    const px = pos ? pos.x : 640, py = pos ? pos.y : 420;
    const laneOf = (t) => typeof t === 'number' ? t : C.lane;
    if (fx.move) moveMimi(laneOf(target));
    if (fx.dmg && target && target.hp !== undefined) {
      for (let h = 0; h < (fx.hits || 1); h++) {
        damageEnemy(target, fx.dmg + C.str, px, py);
      }
    }
    if (fx.laneDmg) {
      const lane = laneOf(target);
      for (const e of C.enemies) if (e.lane === lane && e.hp > 0) {
        damageEnemy(e, fx.laneDmg + C.str, px, py);
      }
      say(def.name + ' sweeps Lane ' + (lane + 1) + '!');
    }
    if (fx.allDmg) {
      for (const e of C.enemies) if (e.hp > 0) {
        for (let h = 0; h < (fx.hits || 1); h++) damageEnemy(e, fx.allDmg + C.str, px, py);
      }
    }
    if (fx.burst) {
      const dmg = C.heat * fx.burst + (hasRelic('ulekan') ? 5 : 0);
      say('SAMBAL BURST! Heat ' + C.heat + ' x' + fx.burst + ' = ' + dmg + ' damage to ALL lanes!');
      floater(640, 300, 'SAMBAL BURST ' + dmg + '!', '#ff5400', true);
      G.shake = 0.35;
      for (const e of C.enemies) if (e.hp > 0) damageEnemy(e, dmg, px, py);
      burstFx(760, 300, '#ff5400', 42);
      C.heat = 0;
      D.Audio.burst();
    }
    if (fx.block) { C.block[C.lane] += fx.block; floater(210, 300, 'Block +' + fx.block, '#4361ee'); D.Audio.block(); }
    if (fx.blockAll) { C.block = C.block.map(b => b + fx.blockAll); floater(210, 300, 'Block all +' + fx.blockAll, '#4361ee'); D.Audio.block(); }
    if (fx.blockLane) { const l = laneOf(target); C.block[l] += fx.blockLane; floater(210, 300, 'Lane ' + (l + 1) + ' Block +' + fx.blockLane, '#4361ee'); D.Audio.block(); }
    if (fx.heat) gainHeat(fx.heat, px, py - 40);
    if (fx.draw) drawCards(fx.draw);
    if (fx.energy) C.energy += fx.energy;
    if (fx.heal) { G.hp = Math.min(G.maxHp, G.hp + fx.heal); floater(210, 260, '+' + fx.heal + ' HP', '#2d9d4e', true); }
    if (fx.gold) { G.gold += fx.gold; floater(px, py - 60, '+' + fx.gold + ' gold', '#d9a400'); D.Audio.coin(); }
    if (fx.weak && target && target.hp !== undefined) { target.weak += fx.weak; floater(px, py - 60, 'Weak ' + fx.weak, '#7b5ea7'); }
    if (fx.weakAll) for (const e of C.enemies) if (e.hp > 0) e.weak += fx.weakAll;
    if (fx.vuln && target && target.hp !== undefined) { target.vuln += fx.vuln; floater(px, py - 60, 'Vulnerable ' + fx.vuln, '#e76f51'); }
    if (fx.str) { C.str += fx.str; floater(210, 260, 'Strength +' + fx.str, '#d90429', true); }
    if (fx.blockTurn) C.blockTurn += fx.blockTurn;
    if (fx.retain) C.retain = true;
    if (fx.revive) { C.revive = true; say('Nine Lives hums. Death will have to wait.'); }
    if (def.type === 'PWR' || fx.exhaust) C.exhaust.push(card);
    else C.discard.push(card);
    D.Audio.card();
    checkCombatEnd();
    return true;
  }

  function hurtMimi(amount, source) {
    const C = G.combat;
    const lane = C.lane;
    const blocked = Math.min(C.block[lane], amount);
    C.block[lane] -= blocked;
    const through = amount - blocked;
    if (through > 0) {
      G.hp -= through;
      floater(210, 250, '-' + through + ' HP', '#d90429', through >= 10);
      G.shake = Math.max(G.shake, 0.22);
      D.Audio.hurt();
      say(source + ' hits Mimi for ' + through + (blocked ? ' (' + blocked + ' blocked).' : '.'));
    } else {
      floater(210, 250, 'BLOCKED!', '#4361ee', true);
      D.Audio.block();
      say(source + ' crashes into Block ' + amount + ' — zero damage.');
    }
    if (G.hp <= 0) {
      if (C.revive) {
        C.revive = false; G.hp = 12;
        floater(210, 210, 'NINE LIVES!', '#ffd23f', true);
        say('Nine Lives! Mimi lands on her feet at 12 HP.');
        D.Audio.meow();
      } else {
        G.hp = 0; C.over = true; G.over = true; G.won = false;
        G.screen = 'end'; D.Audio.lose();
      }
    }
  }

  function endTurn() {
    const C = G.combat;
    if (!C || C.over) return;
    if (C.heat >= 10 && !hasRelic('kipas')) {
      say('OVERHEAT! The sambal burns Mimi for 4. Cash out earlier!');
      G.hp -= 4; C.heat = 5; G.shake = 0.3;
      floater(210, 230, 'OVERHEAT -4', '#ff5400', true);
      if (G.hp <= 0) { G.hp = 0; C.over = true; G.over = true; G.screen = 'end'; D.Audio.lose(); return; }
    }
    C.discard.push(...C.hand); C.hand = [];
    for (const e of C.enemies) {
      if (e.hp <= 0 || C.over) continue;
      const it = intentOf(e);
      const dmg = intentDamage(e);
      if (dmg && intentLanes(e).includes(C.lane)) hurtMimi(dmg, e.name + ' ' + it.label);
      else if (dmg) say(e.name + ' ' + it.label + ' whiffs Lane ' + (intentLanes(e)[0] + 1) +
        ' — Mimi is in Lane ' + (C.lane + 1) + '!');
      if (it.k === 'move') {
        const toward = Math.sign(C.lane - e.lane) || (rng() < 0.5 ? -1 : 1);
        e.lane = Math.max(0, Math.min(2, e.lane + toward));
        say(e.name + ' shifts to Lane ' + (e.lane + 1) + '.');
      }
      if (it.k === 'buff') { e.str += it.n; floater(900, 240, e.name + ' Str +' + it.n, '#e76f51'); }
      if (it.k === 'guard') e.block += it.n;
      if (it.k === 'steal') {
        const take = Math.min(G.gold, it.n); G.gold -= take;
        say(e.name + ' snatches ' + take + ' gold!');
        D.Audio.coin();
      }
      if (it.k === 'hex') { C.weak += it.n; say(e.name + ' shouts Mimi down — Weak.'); }
      if (e.weak > 0) e.weak--;
      if (e.vuln > 0) e.vuln--;
      e.idx++;
      if (e.boss && e.phase === 1 && e.hp <= e.max / 2) {
        e.phase = 2; e.str += 2;
        floater(880, 200, 'PHASE II!', '#d90429', true);
        say('PAK BOSS STALL tears off his apron — PHASE II, Strength +2!');
        G.shake = 0.4;
      }
    }
    if (C.over) return;
    C.turn++;
    C.energy = C.maxEnergy;
    if (!C.retain) C.block = [0, 0, 0];
    C.retain = false;
    if (C.blockTurn) C.block[C.lane] += C.blockTurn;
    if (C.weak > 0) { C.str = Math.max(0, C.str - 0); C.weak--; }
    C.moved = false;
    drawCards(5);
    say('Turn ' + C.turn + '. ' + planningLine());
  }

  function checkCombatEnd() {
    const C = G.combat;
    if (!C || C.over) return;
    if (C.enemies.every(e => e.hp <= 0)) {
      C.over = true;
      let gold = C.boss ? 120 : C.elite ? ri(45, 65) : ri(18, 32);
      if (hasRelic('timbangan')) gold = Math.round(gold * 1.4);
      G.gold += gold; G.score += C.boss ? 500 : C.elite ? 150 : 60;
      if (hasRelic('termos')) G.hp = Math.min(G.maxHp, G.hp + 4);
      if (rng() < 0.35 && G.potions.length < 3) {
        const p = pick(D.POTIONS); G.potions.push({ id: p.id });
        say('Found a potion: ' + p.name + '.');
      }
      D.Audio.win();
      if (C.boss) {
        G.won = true; G.over = true; G.screen = 'end';
        G.score += G.hp * 5 + G.gold;
        say('MARKET OPEN! Mimi rules the morning market.');
        D.Audio.meow();
        return;
      }
      openDraft(gold, C.elite);
    }
  }

  // ---- rewards / shop / rest / event -----------------------------------
  function randomCard(rarBias) {
    const r = rng();
    const rar = rarBias === 'rare' ? (r < 0.35 ? 'U' : r < 0.8 ? 'R' : 'E')
      : r < 0.55 ? 'C' : r < 0.82 ? 'U' : r < 0.95 ? 'R' : 'E';
    return pick(D.CARDS.filter(c => c.rar === rar));
  }
  function openDraft(gold, elite) {
    const cards = [];
    while (cards.length < 3) {
      const c = randomCard(elite ? 'rare' : null);
      if (!cards.some(x => x.id === c.id)) cards.push({ id: c.id, up: elite && rng() < 0.4 });
    }
    let relic = null;
    if (elite) {
      const pool = D.RELICS.filter(r => !hasRelic(r.id));
      if (pool.length) relic = pick(pool).id;
    }
    G.draft = { cards, gold, elite, relic };
    G.screen = 'draft';
    say('Victory! +' + gold + ' gold. Draft 1 card' + (elite ? ' and claim a relic.' : '.'));
  }
  function takeDraft(i) {
    const d = G.draft;
    if (i >= 0 && d.cards[i]) {
      G.deck.push(d.cards[i]);
      say(D.CARD_BY_ID[d.cards[i].id].name + ' joins the deck (' + G.deck.length + ' cards).');
    } else { G.gold += 15; say('Skipped the draft: +15 gold.'); }
    if (d.relic) gainRelic(d.relic);
    G.draft = null;
    afterNode();
  }
  function gainRelic(id) {
    if (hasRelic(id)) { G.gold += 40; return; }
    G.relics.push(id);
    if (id === 'pita') { G.maxHp += 10; G.hp += 10; }
    say('Relic: ' + D.RELIC_BY_ID[id].name + ' — ' + D.RELIC_BY_ID[id].text);
    D.Audio.shop();
  }
  function price(base) { return hasRelic('kunci') ? Math.round(base * 0.75) : base; }
  function openShop() {
    const cards = [];
    while (cards.length < 3) {
      const c = randomCard(null);
      if (!cards.some(x => x.id === c.id)) {
        cards.push({ id: c.id, up: rng() < 0.25,
          price: price(c.rar === 'E' ? 150 : c.rar === 'R' ? 95 : c.rar === 'U' ? 75 : 55) });
      }
    }
    const pool = D.RELICS.filter(r => !hasRelic(r.id));
    G.shop = { cards, relic: pool.length ? pick(pool).id : null,
      relicPrice: price(160), healPrice: price(45), removePrice: price(60),
      upgradePrice: price(70), sold: {} };
    G.screen = 'shop';
    say('The servis stall. Cards, a relic, healing, removal, upgrades.');
  }
  function shopBuy(kind, i) {
    const s = G.shop;
    const pay = (p) => { if (G.gold < p) { say('Not enough gold.'); return false; } G.gold -= p; return true; };
    if (kind === 'card' && !s.sold['c' + i] && pay(s.cards[i].price)) {
      s.sold['c' + i] = true; G.deck.push({ id: s.cards[i].id, up: s.cards[i].up });
      say('Bought ' + D.CARD_BY_ID[s.cards[i].id].name + '.'); D.Audio.shop();
    } else if (kind === 'relic' && s.relic && !s.sold.relic && pay(s.relicPrice)) {
      s.sold.relic = true; gainRelic(s.relic);
    } else if (kind === 'heal' && !s.sold.heal && pay(s.healPrice)) {
      s.sold.heal = true; G.hp = Math.min(G.maxHp, G.hp + 20);
      say('Fish soup. Heal 20.'); D.Audio.shop();
    } else if (kind === 'remove' && !s.sold.remove && G.deck.length > 5 && pay(s.removePrice)) {
      s.sold.remove = true;
      const idx = G.deck.findIndex(c => c.id === 'guard') >= 0
        ? G.deck.findIndex(c => c.id === 'guard') : 0;
      const [gone] = G.deck.splice(idx, 1);
      say('Removed ' + D.CARD_BY_ID[gone.id].name + ' from the deck. Leaner!');
      D.Audio.shop();
    } else if (kind === 'upgrade' && !s.sold.upgrade && pay(s.upgradePrice)) {
      const c = G.deck.find(x => !x.up);
      if (c) { s.sold.upgrade = true; c.up = true;
        say('Upgraded ' + D.CARD_BY_ID[c.id].name + '+!'); D.Audio.shop(); }
      else { G.gold += s.upgradePrice; say('Every card is already upgraded.'); }
    }
  }
  function restChoice(kind) {
    if (kind === 'heal') {
      const n = Math.round(G.maxHp * 0.35);
      G.hp = Math.min(G.maxHp, G.hp + n);
      say('A long nap in the sun. Heal ' + n + '.');
    } else {
      const c = G.deck.find(x => !x.up);
      if (c) { c.up = true; say('Sharpened: ' + D.CARD_BY_ID[c.id].name + '+ joins the deck.'); }
      else say('Every card already shines.');
    }
    afterNode();
  }
  function eventChoice(i) {
    const ch = G.event.choices[i];
    if (!ch) return;
    const fx = ch.fx;
    if (fx.heal) G.hp = Math.min(G.maxHp, G.hp + fx.heal);
    if (fx.hurt) G.hp = Math.max(1, G.hp - fx.hurt);
    if (fx.gold) G.gold += fx.gold;
    if (fx.card) G.deck.push({ id: randomCard(null).id, up: false });
    if (fx.rare) G.deck.push({ id: randomCard('rare').id, up: false });
    if (fx.upgrade) { const c = G.deck.find(x => !x.up); if (c) c.up = true; }
    say(ch.label + ' — done.');
    D.Audio.coin();
    G.event = null;
    afterNode();
  }
  function usePotion(i) {
    const C = G.combat;
    const p = G.potions[i];
    if (!p || !C || C.over) return;
    G.potions.splice(i, 1);
    if (p.id === 'fishoil') { G.hp = Math.min(G.maxHp, G.hp + 12); floater(210, 260, '+12 HP', '#2d9d4e', true); }
    if (p.id === 'sambalshot') gainHeat(5);
    if (p.id === 'icedtea') { C.block = C.block.map(b => b + 10); floater(210, 300, 'Block all +10', '#4361ee', true); }
    say('Used ' + D.POTIONS.find(x => x.id === p.id).name + '.');
    D.Audio.card();
  }

  function finalScore() {
    return Math.round((G.score + G.kills * 10 + G.gold) * G.diff.scoreMul);
  }

  return { G, rng, ri, pick, shuffle, newRun, reachable, enterNode, afterNode,
    startCombat, drawCards, intentOf, forecastOf, intentDamage, intentLanes,
    planningLine, burstForecast, playCard, endTurn, hurtMimi, moveMimi, gainHeat, say,
    floater, burstFx, hasRelic, openDraft, takeDraft, gainRelic, openShop,
    shopBuy, restChoice, eventChoice, usePotion, finalScore, checkCombatEnd };
})();
