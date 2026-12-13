// Mimi's Market Run — non-combat screens: title with difficulty ladder,
// the 12-stall branching map, card draft, shop, rest, events, run end,
// and pause / help / deck overlays. Buttons register into MMR.UI.
'use strict';
MMR.Screens = (function makeScreens() {
  const A = MMR.Art, E = MMR.Engine, G = E.G, R = MMR.Render, INK = A.INK;
  const NODE_STYLE = {
    fight: ['FIGHT', '#e63946', 'paw'], elite: ['ELITE', '#9b5de5', 'claw'],
    shop: ['SHOP', '#d9a400', 'coin'], rest: ['REST', '#2d9d4e', 'moon'],
    event: ['EVENT', '#4361ee', 'bell'], boss: ['BOSS', '#c1121f', 'burst'],
  };
  function bg(g) {
    R.skyAndStalls(g, 800);
    g.fillStyle = '#f6e3b8'; g.fillRect(0, 560, 1280, 240);
    A.stall(g, 30, 430, 210, 150, '#e63946', '#fff3d6');
    A.stall(g, 1040, 430, 210, 150, '#0e9594', '#fff3d6');
    A.stall(g, 250, 470, 170, 120, '#ffb703', '#fff3d6');
    A.stall(g, 860, 470, 170, 120, '#9b5de5', '#fff3d6');
  }
  function button(g, x, y, w, h, label, action, fill, size) {
    A.rr(g, x, y, w, h, 14);
    g.fillStyle = fill || '#0e9594'; g.fill();
    g.lineWidth = 3.4; g.strokeStyle = '#fff'; g.stroke();
    R.text(g, label, x + w / 2, y + h / 2 + 1, size || 21, '#fff', 'center');
    MMR.UI.add(x, y, w, h, action, label);
  }
  function panel(g, x, y, w, h) {
    A.rr(g, x, y, w, h, 18);
    g.fillStyle = 'rgba(255,247,230,0.96)'; g.fill();
    g.lineWidth = 3.4; g.strokeStyle = '#b23a1d'; g.stroke();
  }

  function drawTitle(g) {
    bg(g);
    R.text(g, "MIMI'S MARKET RUN", 640, 92, 64, '#b23a1d', 'center');
    R.text(g, 'A 3-LANE ROGUELIKE DECKBUILDER · 1 CAT · 36 CARDS · 12 STALLS · 1 BOSS',
      640, 140, 20, '#0a6e6d', 'center');
    A.drawMimi(g, 640, 268, 1.5, G.time, false);
    R.pill(g, 556, 168, 168, 34, '#0e9594', '#fff');
    R.text(g, 'YOU · MIMI', 640, 186, 18, '#fff', 'center');
    panel(g, 190, 392, 900, 118);
    const lines = [
      'Defend the morning market stall by stall. Enemies telegraph intent + lane —',
      'move lanes, block the right aisle, raise SAMBAL HEAT with chili cards,',
      'then cash out: BURST deals Heat x2 to ALL lanes. Beat the Boss Stall at 12!',
    ];
    lines.forEach((ln, i) => R.text(g, ln, 640, 424 + i * 32, 20.5, INK, 'center', '600'));
    MMR.DIFFICULTIES.forEach((d, i) => {
      const x = 250 + i * 280;
      button(g, x, 536, 252, 86, d.name, 'diff:' + d.id,
        ['#2d9d4e', '#e85d04', '#c1121f'][i], 24);
      R.text(g, d.sub, x + 126, 646, 16.5, INK, 'center', '600');
    });
    R.text(g, 'Click a difficulty (or press 1 / 2 / 3) · Mouse + keyboard · M mute · H help',
      640, 692, 17, '#7a4a12', 'center', '600');
    R.text(g, 'Objective: clear 12 stalls, beat PAK BOSS STALL — MARKET OPEN!',
      640, 728, 19, '#b23a1d', 'center');
  }

  function nodePos(node) {
    return { x: 74 + node.row * 76, y: 372 + (node.col - 0.5) * 300 };
  }
  function drawMap(g) {
    R.skyAndStalls(g, 800);
    g.fillStyle = '#f6e3b8'; g.fillRect(0, 104, 1280, 696);
    R.drawTopBar(g);
    R.drawBanner(g);
    R.text(g, 'THE 12 STALLS — pick your road to the BOSS STALL (runs end at stall 12)',
      36, 134, 22, '#b23a1d');
    // links
    for (const row of G.map) for (const n of row) {
      const p = nodePos(n);
      for (const m of n.links) {
        const q = nodePos(m);
        const live = G.node === n && E.reachable(m);
        g.strokeStyle = live ? '#ff5400' : 'rgba(122,74,18,0.45)';
        g.lineWidth = live ? 5 : 3;
        g.setLineDash(live ? [] : [8, 7]);
        g.beginPath(); g.moveTo(p.x, p.y);
        g.quadraticCurveTo((p.x + q.x) / 2, (p.y + q.y) / 2 - 14, q.x, q.y);
        g.stroke(); g.setLineDash([]);
      }
    }
    // start marker
    A.drawMimi(g, 72, 688, 0.62, G.time, false);
    R.pill(g, 14, 612, 116, 29, '#0e9594', '#fff');
    R.text(g, 'YOU · MIMI', 72, 627, 15, '#fff', 'center');
    for (const row of G.map) for (const n of row) {
      const p = nodePos(n);
      const [label, color, icon] = NODE_STYLE[n.type];
      const reach = E.reachable(n);
      const here = G.node === n;
      const r = n.type === 'boss' ? 46 : 35;
      if (reach) {
        A.ellipse(g, p.x, p.y, r + 9 + Math.sin(G.time * 5) * 3,
          r + 9 + Math.sin(G.time * 5) * 3, null, '#ff5400');
        g.lineWidth = 4.4; g.strokeStyle = '#ff5400';
        g.beginPath(); g.arc(p.x, p.y, r + 9 + Math.sin(G.time * 5) * 3, 0, Math.PI * 2); g.stroke();
      }
      A.ellipse(g, p.x, p.y, r, r, n.done ? '#cfe8c9' : '#fff7e6', here ? '#ffd23f' : color);
      g.lineWidth = here ? 6 : 4;
      g.beginPath(); g.arc(p.x, p.y, r, 0, Math.PI * 2);
      g.strokeStyle = here ? '#e8a400' : color; g.stroke();
      A.drawIcon(g, icon, p.x, p.y - 4, n.type === 'boss' ? 1.05 : 0.82);
      R.text(g, n.done && !here ? 'DONE' : label, p.x, p.y + r + 16, 16,
        n.done ? '#2d7a35' : color, 'center');
      R.text(g, String(n.row + 1), p.x, p.y + r - 12, 14, '#7a4a12', 'center');
      if (reach) MMR.UI.add(p.x - r, p.y - r, r * 2, r * 2, 'node:' + n.row + ':' + G.map[n.row].indexOf(n), label);
    }
    // legend + side panel: deck composition and relics with effects
    let lx = 176;
    for (const key of Object.keys(NODE_STYLE)) {
      const [label, color, icon] = NODE_STYLE[key];
      A.drawIcon(g, icon, lx + 14, 706, 0.55);
      R.text(g, label, lx + 32, 707, 16, color);
      lx += 128;
    }
    panel(g, 1010, 150, 248, 500);
    R.text(g, 'YOUR DECK ' + G.deck.length, 1134, 180, 20, '#b23a1d', 'center');
    const counts = { ATK: 0, SKL: 0, PWR: 0 };
    let ups = 0;
    for (const c of G.deck) { counts[MMR.CARD_BY_ID[c.id].type]++; if (c.up) ups++; }
    R.text(g, counts.ATK + ' attacks · ' + counts.SKL + ' skills', 1134, 210, 16.5, INK, 'center', '600');
    R.text(g, counts.PWR + ' powers · ' + ups + ' upgraded', 1134, 234, 16.5, INK, 'center', '600');
    button(g, 1046, 254, 176, 44, 'VIEW DECK (D)', 'deck', '#4361ee', 17);
    R.text(g, 'RELICS ' + G.relics.length + '/12', 1134, 332, 19, '#4a2d6b', 'center');
    if (!G.relics.length) {
      R.wrap(g, 'Beat an ELITE stall to claim a relic.', 214, 15.5)
        .forEach((ln, i) => R.text(g, ln, 1134, 362 + i * 21, 15.5, '#8a7a5f', 'center', '600'));
    }
    G.relics.slice(0, 5).forEach((id, i) => {
      const r = MMR.RELIC_BY_ID[id];
      const y = 366 + i * 56;
      A.drawIcon(g, r.icon, 1040, y, 0.6);
      R.text(g, r.name, 1062, y - 10, 15.5, '#4a2d6b');
      R.wrap(g, r.text, 182, 13.5).slice(0, 2)
        .forEach((ln, j) => R.text(g, ln, 1062, y + 10 + j * 16, 13.5, INK, 'left', '600'));
    });
    R.text(g, 'Score ' + E.finalScore() + ' · Kills ' + G.kills, 1134, 622, 16.5, '#7a4a12', 'center');
    R.text(g, G.msg, 176, 752, 18, '#7a4a12');
  }

  function drawDraft(g) {
    bg(g); R.drawTopBar(g);
    const d = G.draft;
    R.text(g, d.elite ? 'ELITE DOWN! DRAFT 1 CARD + CLAIM YOUR RELIC' : 'VICTORY! DRAFT 1 OF 3 CARDS',
      640, 104, 34, '#b23a1d', 'center');
    R.text(g, '+' + d.gold + ' gold banked · deck grows stronger every stall · boss waits at stall 12',
      640, 142, 19, '#0a6e6d', 'center', '600');
    A.drawMimi(g, 120, 330, 1.05, G.time, false);
    d.cards.forEach((card, i) => {
      const x = 300 + i * 252;
      R.drawCard(g, x, 186, 220, 330, card, { hotkey: i + 1 });
      MMR.UI.add(x, 186, 220, 330, 'draft:' + i, MMR.CARD_BY_ID[card.id].name);
    });
    if (d.relic) {
      const r = MMR.RELIC_BY_ID[d.relic];
      panel(g, 330, 540, 620, 74);
      A.drawIcon(g, r.icon, 384, 577, 0.95);
      R.text(g, 'RELIC: ' + r.name, 428, 562, 21, '#4a2d6b');
      R.text(g, r.text, 428, 592, 17.5, INK, 'left', '600');
    }
    button(g, 490, 636, 300, 62, 'SKIP DRAFT  +15 GOLD', 'draft:-1', '#7a4a12', 20);
    R.text(g, 'Click a card (1-3) to add it to your deck', 640, 736, 17, '#7a4a12', 'center', '600');
  }

  function drawShop(g) {
    bg(g); R.drawTopBar(g);
    const s = G.shop;
    R.text(g, 'THE SERVIS STALL — SHOP', 640, 102, 36, '#b23a1d', 'center');
    R.text(g, 'Stall ' + G.stall + ' of 12 · you have ' + G.gold + ' gold · boss at stall 12',
      640, 140, 19, '#0a6e6d', 'center', '600');
    s.cards.forEach((item, i) => {
      const x = 120 + i * 252;
      R.drawCard(g, x, 170, 220, 330, item, { playable: !s.sold['c' + i] });
      if (s.sold['c' + i]) {
        R.pill(g, x + 45, 300, 130, 44, '#c1121f', '#fff');
        R.text(g, 'SOLD', x + 110, 323, 26, '#fff', 'center');
      } else {
        button(g, x + 25, 516, 170, 52, 'BUY  ' + item.price + 'g', 'shop:card:' + i,
          G.gold >= item.price ? '#d9a400' : '#9a8a72', 21);
      }
    });
    // right column services
    const tiles = [];
    if (s.relic) tiles.push(['relic', 'RELIC: ' + MMR.RELIC_BY_ID[s.relic].name,
      MMR.RELIC_BY_ID[s.relic].text, s.relicPrice, MMR.RELIC_BY_ID[s.relic].icon]);
    tiles.push(['heal', 'Fish Soup', 'Heal 20 HP now.', s.healPrice, 'fish']);
    tiles.push(['remove', 'Card Removal', 'Remove a Basket Guard (thin the deck).', s.removePrice, 'crate']);
    tiles.push(['upgrade', 'Upgrade a Card', 'Upgrade your first plain card (+).', s.upgradePrice, 'claw']);
    tiles.forEach(([kind, name, desc, price, icon], i) => {
      const x = 908, y = 170 + i * 108;
      panel(g, x, y, 336, 100);
      A.drawIcon(g, icon, x + 42, y + 46, 0.9);
      R.text(g, name, x + 84, y + 26, 19, '#b23a1d');
      R.wrap(g, desc, 136, 14.5).slice(0, 3)
        .forEach((ln, j) => R.text(g, ln, x + 84, y + 48 + j * 17, 14.5, INK, 'left', '600'));
      if (s.sold[kind]) {
        R.pill(g, x + 226, y + 8, 96, 34, '#c1121f', '#fff');
        R.text(g, 'SOLD', x + 274, y + 26, 18, '#fff', 'center');
      } else {
        button(g, x + 216, y + 58, 106, 34, price + 'g', 'shop:' + kind + ':0',
          G.gold >= price ? '#d9a400' : '#9a8a72', 18);
      }
    });
    button(g, 490, 640, 300, 64, 'LEAVE SHOP -> MAP', 'leave', '#0e9594', 21);
    R.text(g, G.msg, 640, 742, 18, '#7a4a12', 'center', '600');
  }

  function drawRest(g) {
    bg(g); R.drawTopBar(g);
    R.text(g, 'REST STALL — A SHADY AWNING', 640, 120, 36, '#2d7a35', 'center');
    A.drawMimi(g, 640, 300, 1.4, G.time, false);
    R.text(g, 'Stall ' + G.stall + ' of 12 · HP ' + G.hp + '/' + G.maxHp + ' · boss at stall 12',
      640, 452, 20, INK, 'center', '600');
    button(g, 300, 500, 310, 84, 'NAP — HEAL 35%', 'rest:heal', '#2d9d4e', 23);
    button(g, 670, 500, 310, 84, 'SHARPEN — UPGRADE', 'rest:upgrade', '#e85d04', 23);
    R.text(g, 'Choose one, then back to the map. The market waits for no cat.',
      640, 640, 18, '#7a4a12', 'center', '600');
  }

  function drawEvent(g) {
    bg(g); R.drawTopBar(g);
    const ev = G.event;
    R.text(g, 'EVENT — ' + ev.title.toUpperCase(), 640, 118, 36, '#4361ee', 'center');
    panel(g, 240, 170, 800, 150);
    R.wrap(g, ev.body, 740, 21).forEach((ln, i) =>
      R.text(g, ln, 640, 222 + i * 32, 21, INK, 'center', '600'));
    A.drawMimi(g, 150, 420, 1.0, G.time, false);
    ev.choices.forEach((ch, i) => {
      button(g, 340, 368 + i * 96, 600, 76, ch.label, 'event:' + i,
        ['#4361ee', '#e85d04', '#2d9d4e'][i % 3], 20);
    });
    R.text(g, 'Stall ' + G.stall + ' of 12 · every choice moves the run forward',
      640, 716, 17, '#7a4a12', 'center', '600');
  }

  function drawEnd(g) {
    bg(g); R.drawTopBar(g);
    if (G.won) {
      R.text(g, 'MARKET OPEN!', 640, 116, 62, '#2d7a35', 'center');
      R.text(g, 'PAK BOSS STALL is chased out. Mimi rules the morning market.',
        640, 164, 22, INK, 'center', '600');
      for (let i = 0; i < 26; i++) {
        const x = (i * 173) % 1280, y = 190 + ((i * 97) % 180);
        A.chiliPip(g, x, y, 0.8, i % 2 === 0);
      }
    } else {
      R.text(g, 'MIMI IS CHASED OFF...', 640, 116, 52, '#c1121f', 'center');
      R.text(g, 'The stalls close early today. Tomorrow, another run.',
        640, 164, 22, INK, 'center', '600');
    }
    A.drawMimi(g, 640, 300, 1.45, G.time, !G.won);
    panel(g, 340, 408, 600, 196);
    const rows = [
      'Stalls cleared: ' + (G.won ? 12 : Math.max(0, G.stall - 1)) + ' of 12',
      'Foes chased out: ' + G.kills + ' · Gold: ' + G.gold + ' · Relics: ' + G.relics.length,
      'Deck: ' + G.deck.length + ' cards · Difficulty: ' + G.diff.name,
      'Score: base ' + G.score + ' + kills ' + G.kills + 'x10 + gold ' + G.gold +
        ', x' + G.diff.scoreMul + ' difficulty',
      'FINAL SCORE: ' + E.finalScore(),
    ];
    rows.forEach((ln, i) => R.text(g, ln, 640, 440 + i * 34, i === 4 ? 28 : 19.5,
      i === 4 ? '#b23a1d' : INK, 'center'));
    // final deck as named pills
    let px = 90, py = 624;
    for (const c of G.deck.slice(0, 22)) {
      const name = MMR.cardName(MMR.CARD_BY_ID[c.id], c.up);
      R.font(g, 14.5);
      const w = g.measureText(name).width + 24;
      if (px + w > 1190) { px = 90; py += 34; }
      R.pill(g, px, py, w, 28, '#fff7e6', '#b23a1d');
      R.text(g, name, px + w / 2, py + 15, 14.5, INK, 'center');
      px += w + 8;
    }
    button(g, 490, 716, 300, 58, 'NEW RUN (Enter)', 'again', '#0e9594', 21);
  }

  function overlay(g, title, lines) {
    g.fillStyle = 'rgba(58,36,16,0.62)'; g.fillRect(0, 0, 1280, 800);
    panel(g, 290, 150, 700, 470);
    R.text(g, title, 640, 202, 38, '#b23a1d', 'center');
    lines.forEach((ln, i) => R.text(g, ln, 640, 258 + i * 34, 19.5, INK, 'center', '600'));
  }
  function drawPause(g) {
    overlay(g, 'PAUSED — Mimi naps', [
      'Stall ' + Math.max(1, G.stall) + ' of 12 · HP ' + G.hp + '/' + G.maxHp +
        ' · Gold ' + G.gold + ' · Score ' + E.finalScore(),
      '', 'P / Esc — resume', 'D — view deck', 'H — help', 'M — mute',
      'R — abandon run and return to title',
    ]);
    button(g, 490, 540, 300, 56, 'RESUME', 'resume', '#0e9594', 21);
  }
  function drawHelp(g) {
    overlay(g, 'HOW TO PLAY', [
      'Clear 12 stalls on the branching map. Beat the Boss Stall — MARKET OPEN!',
      'Combat is 3 lanes. Intent pills show name + damage + lane.',
      'If Mimi is not in the targeted lane, the attack whiffs. Move!',
      'Chili cards raise SAMBAL HEAT (0-10). Sambal Burst cashes out:',
      'Heat x2 damage to ALL lanes, Heat resets. At 10 you OVERHEAT.',
      'Draft 1 of 3 after fights. 4 rarities: common to epic. Elites drop relics.',
      'healing, removal and upgrades. Rest to heal or sharpen a card.',
      'Keys: 1-5 play card · arrows pick target · Enter confirm · E end turn',
      'D deck · P pause · H help · M mute',
    ]);
    button(g, 490, 540, 300, 56, 'CLOSE (H)', 'help', '#0e9594', 21);
  }
  function drawDeck(g) {
    g.fillStyle = 'rgba(58,36,16,0.62)'; g.fillRect(0, 0, 1280, 800);
    panel(g, 70, 60, 1140, 680);
    R.text(g, 'YOUR DECK — ' + G.deck.length + ' CARDS', 640, 104, 32, '#b23a1d', 'center');
    const sorted = G.deck.slice().sort((a, b) =>
      MMR.CARD_BY_ID[a.id].cost - MMR.CARD_BY_ID[b.id].cost ||
      a.id.localeCompare(b.id));
    sorted.forEach((c, i) => {
      const col = i % 6, row = Math.floor(i / 6);
      if (row > 3) return;
      R.drawCard(g, 104 + col * 182, 140 + row * 150, 168, 140, c, {});
    });
    button(g, 490, 664, 300, 52, 'CLOSE (D)', 'deck', '#4361ee', 20);
  }

  return { drawTitle, drawMap, drawDraft, drawShop, drawRest, drawEvent,
    drawEnd, drawPause, drawHelp, drawDeck, button, panel };
})();
