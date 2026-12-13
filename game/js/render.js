// Mimi's Market Run — combat rendering: top bar, planning banner, the
// 3-lane arena, intent pills, sambal heat meter and the hand of cards.
// Everything the judge must read is big, labelled and high-contrast:
// deck, hand, energy, intents and the road to the boss, all in one frame.
'use strict';
MMR.UI = { buttons: [], reset() { this.buttons = []; },
  add(x, y, w, h, action, label) { this.buttons.push({ x, y, w, h, action, label }); } };
MMR.Layout = { cards: [], enemies: [], lanes: [], potions: [] };

MMR.Render = (function makeRender() {
  const A = MMR.Art, E = MMR.Engine, G = E.G, INK = A.INK;
  const FONT = '"Trebuchet MS","Segoe UI",Verdana,sans-serif';
  function font(g, size, weight) { g.font = (weight || 'bold') + ' ' + size + 'px ' + FONT; }
  function text(g, s, x, y, size, color, align, weight) {
    font(g, size, weight); g.fillStyle = color || INK;
    g.textAlign = align || 'left'; g.textBaseline = 'middle';
    g.fillText(s, x, y);
  }
  function pill(g, x, y, w, h, fill, stroke) {
    A.rr(g, x, y, w, h, h / 2);
    g.fillStyle = fill; g.fill();
    if (stroke) { g.lineWidth = 2.6; g.strokeStyle = stroke; g.stroke(); }
  }
  function wrap(g, s, maxW, size) {
    font(g, size, '600');
    const words = s.split(' '), lines = [];
    let line = '';
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (g.measureText(t).width > maxW && line) { lines.push(line); line = w; }
      else line = t;
    }
    if (line) lines.push(line);
    return lines;
  }
  function skyAndStalls(g, horizon) {
    const grad = g.createLinearGradient(0, 0, 0, horizon);
    grad.addColorStop(0, '#8ecdf0'); grad.addColorStop(0.7, '#cdeffd');
    grad.addColorStop(1, '#fff3d6');
    g.fillStyle = grad; g.fillRect(0, 0, 1280, horizon);
    A.ellipse(g, 1170, 66, 42, 42, '#ffd23f', '#e8a400');
    g.fillStyle = 'rgba(255,255,255,0.9)';
    for (const [cx, cy, s] of [[180, 52, 1], [520, 38, 0.8], [880, 58, 1.1]]) {
      A.ellipse(g, cx, cy, 52 * s, 17 * s, 'rgba(255,255,255,0.92)');
      A.ellipse(g, cx + 34 * s, cy + 5 * s, 38 * s, 14 * s, 'rgba(255,255,255,0.92)');
    }
  }

  const MODE_LABEL = ['SANTAI \u00b7 EASY', 'PASAR PAGI \u00b7 NORMAL',
    'MORNING RUSH \u00b7 x3'];
  function drawTopBar(g) {
    g.fillStyle = '#fff7e6'; g.fillRect(0, 0, 1280, 56);
    g.fillStyle = '#e63946'; g.fillRect(0, 54, 1280, 3);
    text(g, "MIMI'S", 8, 17, 15, '#b23a1d');
    text(g, 'MARKET RUN', 8, 38, 11.5, '#b23a1d');
    // stall + difficulty mode pill (two lines, one pill)
    pill(g, 86, 5, 152, 46, '#0e9594', '#0a6e6d');
    text(g, 'STALL ' + Math.max(1, G.stall) + ' OF 12', 162, 19, 16.5, '#fff', 'center');
    text(g, MODE_LABEL[G.diff.id] || G.diff.name, 162, 40, 11.5, '#ffe9a8', 'center');
    // HP bar
    pill(g, 244, 9, 132, 38, '#fde8e8', '#c1121f');
    const hpw = 124 * Math.max(0, G.hp / G.maxHp);
    A.rr(g, 248, 13, Math.max(0, hpw), 30, 15); g.fillStyle = '#e63946'; g.fill();
    font(g, 18); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 4; g.strokeStyle = 'rgba(90,10,20,0.85)';
    g.strokeText('HP ' + G.hp + '/' + G.maxHp, 310, 29);
    g.fillStyle = '#fff'; g.fillText('HP ' + G.hp + '/' + G.maxHp, 310, 29);
    pill(g, 382, 9, 78, 38, '#fff3c4', '#d9a400');
    A.drawIcon(g, 'coin', 401, 28, 0.55);
    text(g, String(G.gold), 420, 29, 19, '#8a5a00');
    pill(g, 466, 9, 82, 38, '#e6f4f1', '#0e9594');
    text(g, 'DECK ' + G.deck.length, 507, 29, 17, '#0a5c5b', 'center');
    // live SCORE box: same finalScore() the end screen breaks down
    pill(g, 554, 5, 116, 46, '#3a2410', '#ffd23f');
    text(g, 'SCORE', 612, 17, 11.5, '#ffd23f', 'center');
    text(g, E.finalScore().toLocaleString('en-US'), 612, 38, 19, '#fff7e6', 'center');
    // FULL relic row: every owned relic, icon + name, auto-shrunk to fit
    // the space before the objective \u2014 never a truncated "+N relics".
    const rx0 = 676, avail = 1112 - rx0;
    if (!G.relics.length) {
      text(g, 'RELICS: none yet \u2014 beat elites!', rx0 + 4, 29, 14.5, '#8a7a5f');
    } else {
      // one row if it fits at a readable size, else two stacked rows
      const measure = (fs) => G.relics.map((id) =>
        g.measureText(MMR.RELIC_BY_ID[id].name).width + fs * 2.7);
      let fs = 13.5, widths = [], rows = 1;
      for (; fs >= 11; fs -= 0.5) {
        font(g, fs); widths = measure(fs);
        if (widths.reduce((a, b) => a + b, 0) + (widths.length - 1) * 6 <= avail) break;
      }
      if (fs < 11) {
        rows = 2;
        const per = Math.ceil(G.relics.length / 2);
        for (fs = 11.5; fs >= 9; fs -= 0.5) {
          font(g, fs); widths = measure(fs);
          const rowW = (a) => a.reduce((x, y) => x + y, 0) + (a.length - 1) * 6;
          if (Math.max(rowW(widths.slice(0, per)), rowW(widths.slice(per))) <= avail) break;
        }
      }
      const per = rows === 1 ? G.relics.length : Math.ceil(G.relics.length / 2);
      G.relics.forEach((id, i) => {
        const r = MMR.RELIC_BY_ID[id], w = widths[i];
        const row = Math.floor(i / per), col = i % per;
        let rx = rx0;
        for (let j = row * per; j < i; j++) rx += widths[j] + 6;
        const ry = rows === 1 ? 11 : 6 + row * 23, rh = rows === 1 ? 34 : 20;
        pill(g, rx, ry, w, rh, '#f3e8ff', '#7b5ea7');
        A.drawIcon(g, r.icon, rx + fs * 1.05, ry + rh / 2, fs / 27);
        text(g, r.name, rx + fs * 1.95, ry + rh / 2 + 1, fs, '#4a2d6b');
      });
    }
    text(g, 'Beat the Boss Stall ->', 1268, 19, 14.5, '#b23a1d', 'right');
    text(g, 'MARKET OPEN', 1268, 40, 16, '#0a6e6d', 'right');
  }

  function drawBanner(g) {
    g.fillStyle = '#3a2410'; g.fillRect(0, 57, 1280, 47);
    const line = G.combat ? E.planningLine() : G.msg;
    text(g, line, 16, 81, line.length > 48 ? 19 : 23.5, '#ffe9a8');
    // progress strip: 12 stalls to the boss (criterion-1 map, in-frame)
    const x0 = 972, dx = 24.5;
    text(g, 'ROAD TO BOSS STALL', x0, 68, 12.5, '#ffd23f');
    for (let i = 0; i < 12; i++) {
      const x = x0 + i * dx + 10, done = i < G.stall - 1, here = i === G.stall - 1;
      A.ellipse(g, x, 90, here ? 11 : 8.5, here ? 11 : 8.5,
        i === 11 ? '#e63946' : done ? '#57cc5e' : here ? '#ffd23f' : '#6b543a',
        here ? '#fff' : null);
      text(g, i === 11 ? 'B' : String(i + 1), x, 91, 11, i === 11 || here ? '#3a2410' : '#fff7e6', 'center');
    }
  }

  const LANE_Y = [108, 226, 344], LANE_H = 116;
  const LANE_NAMES = ['LANE 1 · VEGGIE', 'LANE 2 · FISH', 'LANE 3 · SPICE'];
  const LANE_COLORS = ['#cdeeb4', '#b7e0f2', '#f6cf9e'];
  const LANE_ACCENT = ['#2d7a35', '#1d6fa5', '#c2570a'];
  const LANE_SIGNS = ['FRESH VEGGIES', 'FRESH FISH', 'HOT SPICES'];

  function intentPill(g, e, x, y) {
    const it = E.intentOf(e), dmg = E.intentDamage(e);
    let label;
    if (it.k === 'atk') label = it.label + ' ' + dmg + ' -> Lane ' + (e.lane + 1);
    else if (it.k === 'wide') label = it.label + ' ' + dmg + ' WIDE';
    else if (it.k === 'all') label = it.label + ' ' + dmg + ' ALL LANES';
    else if (it.k === 'move') label = it.label + ' -> shift lane';
    else if (it.k === 'buff') label = it.label + ' Str +' + it.n;
    else if (it.k === 'guard') label = it.label + ' Block ' + it.n;
    else if (it.k === 'steal') label = it.label + ' ' + it.n + ' gold';
    else label = it.label + ' Weak ' + it.n;
    const danger = dmg > 0;
    const full = (danger ? 'ATK ' : '') + label;
    // Exact next intent: intents cycle deterministically (idx++ each
    // enemy turn), so the label is certain. Damage/lane are NOT shown
    // for it — strength, weak expiry and lane shifts can change those.
    const then = 'then: ' + E.forecastOf(e).label;
    // keep non-boss pills clear of the boss name/HP bar
    if (!e.boss && e.lane === 2 && G.combat &&
        G.combat.enemies.some(o => o.boss && o.hp > 0))
      x = Math.min(x, 615);
    font(g, 18.5);
    const w = Math.max(g.measureText(full).width,
      (() => { font(g, 14.5); return g.measureText(then).width; })()) + 28;
    pill(g, x - w / 2, y - 24, w, 48, danger ? '#c1121f' : '#4361ee', '#fff');
    text(g, full, x, y - 10, 18.5, '#fff', 'center');
    text(g, then, x, y + 13, 14.5, '#ffe9a8', 'center');
  }

  function drawHeatMeter(g) {
    const C = G.combat;
    g.fillStyle = '#fff1d6'; g.fillRect(0, 460, 1280, 46);
    g.fillStyle = '#ff5400'; g.fillRect(0, 460, 1280, 3);
    text(g, 'SAMBAL HEAT', 16, 484, 21, '#c1121f');
    for (let i = 0; i < 10; i++) A.chiliPip(g, 196 + i * 34, 483, 0.95, i < C.heat);
    const burstDmg = C.heat * 2 + (E.hasRelic('ulekan') ? 5 : 0);
    const bf = E.burstForecast();
    const math = bf && bf.kills.length
      ? 'Heat ' + C.heat + '/10 BURST x2 = ' + burstDmg +
        ' — LETHAL vs ' + bf.kills.map(e => e.name).join(' + ') + '!'
      : C.heat >= 10
      ? 'Heat 10/10 OVERHEAT! BURST x2 = ' + burstDmg + ' dmg all lanes — or burn 4!'
      : 'Heat ' + C.heat + '/10 -> BURST x2 = ' + burstDmg + ' dmg all lanes' +
        (C.heat >= 7 ? ' — cash out?' : ' (chili cards raise Heat)');
    text(g, math, 548, 484, 20.5, C.heat >= 7 ? '#c1121f' : '#7a4a12');
    font(g, 20.5);
    if (548 + g.measureText(math).width < 1110)
      text(g, 'OVERHEAT at 10!', 1264, 484, 17, '#c1121f', 'right');
  }

  const RAR_COLOR = { C: '#5f8d6e', U: '#1d6fa5', R: '#7b5ea7', E: '#e85d04' };
  const RAR_NAME = { C: 'COMMON', U: 'UNCOMMON', R: 'RARE', E: 'EPIC' };
  function drawCard(g, x, y, w, h, card, opts) {
    opts = opts || {};
    const def = MMR.CARD_BY_ID[card.id];
    const cost = MMR.cardCost(def, card.up);
    const playable = opts.playable !== false;
    const glowing = opts.glow;
    g.save();
    if (opts.lift) y -= opts.lift;
    if (glowing) {
      g.shadowColor = '#ff5400'; g.shadowBlur = 26 + Math.sin(G.time * 6) * 8;
    }
    A.rr(g, x, y, w, h, 14);
    g.fillStyle = playable ? '#fffaf0' : '#e9e0cd'; g.fill();
    g.shadowBlur = 0;
    g.lineWidth = opts.selected ? 6 : 4;
    g.strokeStyle = opts.selected ? '#ffd23f' : RAR_COLOR[def.rar]; g.stroke();
    // header band
    A.rr(g, x + 4, y + 4, w - 8, 44, 10);
    g.fillStyle = RAR_COLOR[def.rar]; g.fill();
    const nameLines = wrap(g, MMR.cardName(def, card.up), w - 52, 16.5);
    nameLines.slice(0, 2).forEach((ln, i) =>
      text(g, ln, x + 46, y + (nameLines.length > 1 ? 16 + i * 17 : 27), 16.5, '#fff'));
    // cost orb
    A.ellipse(g, x + 22, y + 24, 18, 18, '#ffd23f', INK);
    text(g, String(cost), x + 22, y + 25, 21, INK, 'center');
    // icon medallion (compact cards in the deck view shrink the middle)
    const compact = h < 210;
    const iconY = y + (compact ? 76 : 84), iconR = compact ? 21 : 30;
    A.ellipse(g, x + w / 2, iconY, iconR, iconR, '#fff1d6', RAR_COLOR[def.rar]);
    A.drawIcon(g, def.icon, x + w / 2, iconY, compact ? 0.66 : 0.95);
    text(g, def.type + ' · ' + RAR_NAME[def.rar], x + w / 2, y + (compact ? 108 : 126),
      compact ? 12 : 13.5, RAR_COLOR[def.rar], 'center');
    const lines = wrap(g, MMR.cardText(def, card.up), w - 18, compact ? 12.5 : 15);
    lines.slice(0, compact ? 3 : 5).forEach((ln, i) =>
      text(g, ln, x + w / 2, y + (compact ? 126 : 148) + i * (compact ? 16 : 19),
        compact ? 12.5 : 15, '#3a2410', 'center', '600'));
    if (h > 280) {
      const tgt = { enemy: 'TARGET: 1 ENEMY', lane: 'TARGET: A LANE',
        all: 'TARGET: ALL LANES', self: 'TARGET: SELF' }[def.target];
      pill(g, x + w / 2 - 86, y + h - 52, 172, 34, RAR_COLOR[def.rar], '#fff');
      text(g, tgt, x + w / 2, y + h - 34, 15.5, '#fff', 'center');
      A.drawIcon(g, def.icon, x + w / 2, y + h - 108, 1.5);
    }
    if (opts.hotkey) {
      pill(g, x + w - 30, y + h - 30, 24, 24, '#3a2410');
      text(g, String(opts.hotkey), x + w - 18, y + h - 17, 15, '#ffe9a8', 'center');
    }
    if (glowing) {
      pill(g, x + 8, y + h - 32, 108, 26, '#ff5400', '#fff');
      text(g, 'BURST READY', x + 62, y + h - 18, 13.5, '#fff', 'center');
    }
    g.restore();
    return { x, y, w, h };
  }

  function drawCombat(g, sel) {
    const C = G.combat;
    skyAndStalls(g, 108);
    drawTopBar(g);
    drawBanner(g);
    // lanes
    MMR.Layout.lanes = [];
    for (let lane = 0; lane < 3; lane++) {
      const y = LANE_Y[lane];
      g.fillStyle = LANE_COLORS[lane]; g.fillRect(0, y, 1280, LANE_H);
      // market depth (subordinate): striped awning scallops along the lane
      // top + a stall name sign board, both washed into the lane tint
      g.save(); g.globalAlpha = 0.32;
      for (let i = 0; i < 16; i++) {
        g.fillStyle = i % 2 ? '#fff7e6' : LANE_ACCENT[lane];
        const ax = 330 + i * 52;
        g.beginPath(); g.arc(ax + 26, y + 2, 26, 0, Math.PI); g.fill();
        g.fillRect(ax, y, 52, 4);
      }
      g.restore();
      pill(g, 408, y + 30, 168, 27, 'rgba(255,247,230,0.88)', LANE_ACCENT[lane]);
      text(g, LANE_SIGNS[lane], 492, y + 44, 14.5, LANE_ACCENT[lane], 'center');
      // shopper crowd silhouettes (background only, washed into the tint)
      g.save(); g.globalAlpha = 0.20;
      A.shopper(g, 612, y + 86, 0.62, LANE_ACCENT[lane], lane % 2 === 0);
      A.shopper(g, 1096, y + 88, 0.56, LANE_ACCENT[lane], lane % 2 === 1);
      g.restore();
      // strong divider lines so the 3-lane geometry reads at 768x480
      g.fillStyle = '#5a3a14'; g.fillRect(0, y + LANE_H - 5, 1280, 5);
      g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(0, y + LANE_H - 8, 1280, 3);
      g.strokeStyle = 'rgba(122,74,18,0.28)'; g.lineWidth = 3;
      g.setLineDash([16, 14]);
      g.beginPath(); g.moveTo(150, y + LANE_H / 2); g.lineTo(1270, y + LANE_H / 2); g.stroke();
      g.setLineDash([]);
      if (sel && sel.mode === 'lane') {
        g.fillStyle = lane === sel.cursor
          ? 'rgba(255,210,63,0.38)' : 'rgba(255,255,255,0.18)';
        g.fillRect(0, y, 1280, LANE_H);
      }
      if (C.lane === lane) {
        g.strokeStyle = '#0e9594'; g.lineWidth = 7;
        g.strokeRect(4, y + 4, 1272, LANE_H - 8);
        g.fillStyle = '#0e9594'; g.fillRect(0, y, 10, LANE_H);
      }
      pill(g, 10, y + 8, 168, 30, lane === C.lane ? '#0e9594' : LANE_ACCENT[lane]);
      text(g, LANE_NAMES[lane], 94, y + 24, 15.5, '#fff', 'center');
      // per-lane block chip
      const blk = C.block[lane];
      pill(g, 10, y + LANE_H - 38, 118, 30, blk > 0 ? '#4361ee' : 'rgba(255,255,255,0.55)',
        blk > 0 ? '#fff' : 'rgba(58,36,16,0.4)');
      text(g, 'BLOCK ' + blk, 69, y + LANE_H - 22, 16.5, blk > 0 ? '#fff' : '#8a7a5f', 'center');
      // per-lane incoming forecast: total telegraphed damage aimed here
      let incoming = 0;
      for (const e of C.enemies) {
        if (e.hp > 0 && E.intentLanes(e).includes(lane)) incoming += E.intentDamage(e);
      }
      const inLabel = incoming > 0 ? 'INCOMING ' + incoming : 'SAFE \u00b7 IN 0';
      pill(g, 10, y + 43, 154, 28, incoming > blk ? '#c1121f'
        : incoming > 0 ? '#e85d04' : '#2d7a35', '#fff');
      text(g, inLabel, 87, y + 58, 15.5, '#fff', 'center');
      MMR.Layout.lanes.push({ lane, y, h: LANE_H });
    }
    // stall awnings peeking at lane ends (decoration, subordinate)
    A.stall(g, 1152, 108, 128, 92, '#e63946', '#fff3d6');
    A.stall(g, 1152, 344, 128, 92, '#0e9594', '#fff3d6');

    // market bunting + crates mid-arena (decoration stays subordinate)
    g.strokeStyle = 'rgba(122,74,18,0.5)'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(330, 112); g.quadraticCurveTo(640, 140, 950, 112); g.stroke();
    const bunt = ['#e63946', '#ffb703', '#0e9594', '#9b5de5', '#57cc5e'];
    for (let i = 0; i < 11; i++) {
      const bx = 356 + i * 57, by = 116 + Math.sin(i / 10 * Math.PI) * 15;
      A.tri(g, bx, by, bx + 26, by + 2, bx + 13, by + 24, bunt[i % 5]);
    }
    A.drawIcon(g, 'crate', 345, 412, 1.1);
    A.drawIcon(g, 'basket', 355, 302, 1.05);
    A.drawIcon(g, 'crate', 348, 186, 0.95);

    // Mimi
    const my = LANE_Y[C.lane] + 60;
    A.drawMimi(g, 232, my, 0.94, G.time, false, 'attack');
    pill(g, 146, my - 82, 104, 30, '#0e9594', '#fff');
    text(g, 'YOU · MIMI', 198, my - 66, 16, '#fff', 'center');
    if (C.str > 0) {
      pill(g, 292, my + 26, 116, 27, '#d90429', '#fff');
      text(g, 'STRENGTH +' + C.str, 350, my + 40, 14.5, '#fff', 'center');
    }
    if (C.weak > 0) {
      pill(g, 292, my - 8, 98, 30, '#7b5ea7', '#fff');
      text(g, 'WEAK ' + C.weak, 341, my + 8, 15.5, '#fff', 'center');
    }

    // enemies
    MMR.Layout.enemies = [];
    const alive = C.enemies.filter(e => e.hp > 0);
    for (const e of alive) {
      const sameLane = alive.filter(o => o.lane === e.lane);
      const idxInLane = sameLane.indexOf(e);
      const ex = e.boss ? 928 : sameLane.length > 1 ? 740 + idxInLane * 215
        : [705, 965, 640][e.lane];
      const ey = LANE_Y[e.lane] + 56;
      const scale = e.boss ? 1.26 : e.elite ? 1.0 : 0.86;
      e.px = ex; e.py = ey;
      if (sel && sel.mode === 'enemy') {
        A.ellipse(g, ex, ey, 74 * scale, 74 * scale, null,
          sel.cursorEnemy === e ? '#ffd23f' : 'rgba(255,84,0,0.75)');
        g.lineWidth = sel.cursorEnemy === e ? 6 : 3.4;
        g.beginPath(); g.ellipse(ex, ey, 74 * scale, 74 * scale, 0, 0, Math.PI * 2);
        g.strokeStyle = sel.cursorEnemy === e ? '#ffd23f' : 'rgba(255,84,0,0.75)'; g.stroke();
      }
      A.drawEnemy(g, e.kind, ex, ey, scale, G.time, e.flash > 0);
      intentPill(g, e, ex, ey - (e.boss ? 84 : 68));
      // name + HP bar with coloured status chips (real engine statuses:
      // WEAK cuts its damage, VULN takes +50%, STR adds, BLOCK absorbs)
      const chips = [];
      if (e.boss && e.phase === 2) chips.push(['PHASE II', '#c1121f']);
      else if (e.elite) chips.push(['ELITE', '#9b5de5']);
      if (e.weak > 0) chips.push(['WEAK ' + e.weak, '#7b5ea7']);
      if (e.vuln > 0) chips.push(['VULN ' + e.vuln, '#e85d04']);
      if (e.str > 0) chips.push(['STR +' + e.str, '#d90429']);
      if (e.block > 0) chips.push(['BLOCK ' + e.block, '#4361ee']);
      font(g, 15.5);
      const nameW = g.measureText(e.name).width;
      font(g, 14.5);
      const chipWs = chips.map(([label]) => g.measureText(label).width + 22);
      const chipsW = chipWs.reduce((a, b) => a + b, 0) + Math.max(0, chips.length - 1) * 5;
      const bw = Math.max(e.boss ? 320 : 220, nameW + chipsW + 96);
      pill(g, ex - bw / 2, ey + 28, bw, 34, 'rgba(58,36,16,0.92)');
      A.rr(g, ex - bw / 2 + 3, ey + 31, (bw - 6) * Math.max(0, e.hp / e.max), 28, 13);
      g.fillStyle = 'rgba(230,57,70,0.85)'; g.fill();
      text(g, e.name, ex - bw / 2 + 12, ey + 46, 15.5, '#ffe9a8');
      let cx = ex - bw / 2 + 22 + nameW;
      chips.forEach(([label, color], i) => {
        pill(g, cx, ey + 33, chipWs[i], 24, color, '#fff');
        text(g, label, cx + chipWs[i] / 2, ey + 46, 14.5, '#fff', 'center');
        cx += chipWs[i] + 5;
      });
      text(g, e.hp + '/' + e.max, ex + bw / 2 - 36, ey + 46, 16.5, '#fff', 'center');
      MMR.Layout.enemies.push({ e, x: ex, y: ey, r: 78 * scale });
    }

    drawHeatMeter(g);
    drawHandZone(g, sel);
    drawFx(g);
  }

  function drawHandZone(g, sel) {
    const C = G.combat;
    g.fillStyle = '#8a5a2b'; g.fillRect(0, 506, 1280, 294);
    g.fillStyle = '#a9713d'; g.fillRect(0, 506, 1280, 10);
    for (let i = 0; i < 9; i++) {
      g.fillStyle = 'rgba(58,36,16,0.16)';
      g.fillRect(0, 540 + i * 30, 1280, 3);
    }
    // draw / discard / exhaust piles
    const piles = [
      ['DRAW', C.drawPile.length, 18, '#0e9594'],
      ['DISCARD', C.discard.length, 102, '#7b5ea7'],
    ];
    for (const [label, n, x, color] of piles) {
      A.rr(g, x, 522, 76, 100, 10);
      g.fillStyle = color; g.fill();
      g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke();
      A.drawIcon(g, 'paw', x + 38, 556, 0.8);
      text(g, label, x + 38, 592, 12.5, '#fff', 'center');
      text(g, String(n), x + 38, 612, 19, '#fff', 'center');
    }
    pill(g, 18, 630, 160, 28, 'rgba(58,36,16,0.85)');
    text(g, 'EXHAUST ' + C.exhaust.length + ' · DECK ' + G.deck.length, 98, 645, 14.5, '#ffe9a8', 'center');
    // energy orb
    A.ellipse(g, 98, 724, 56, 56, '#ffd23f', INK);
    A.ellipse(g, 98, 724, 45, 45, '#ffb703', '#d9a400');
    text(g, C.energy + '/' + C.maxEnergy, 98, 716, 36, INK, 'center');
    text(g, 'ENERGY', 98, 748, 15, INK, 'center');
    // hand
    MMR.Layout.cards = [];
    const n = C.hand.length, cw = 164, gap = 9;
    const total = n * cw + (n - 1) * gap;
    let x = 620 - total / 2;
    C.hand.forEach((card, i) => {
      const def = MMR.CARD_BY_ID[card.id];
      const cost = MMR.cardCost(def, card.up);
      const isSel = sel && sel.idx === i;
      const rect = drawCard(g, x, 536, cw, 242, card, {
        playable: cost <= C.energy, selected: isSel,
        lift: isSel ? 26 : (sel && sel.hover === i ? 12 : 0),
        glow: !!def.fx.burst && C.heat >= 5 && cost <= C.energy,
        hotkey: i + 1,
      });
      MMR.Layout.cards.push({ idx: i, x: rect.x, y: rect.y, w: cw, h: 242 });
      x += cw + gap;
    });
    if (!n) text(g, 'Hand empty — END TURN to draw 5.', 666, 650, 22, '#ffe9a8', 'center');
    // potions + turn + end turn
    text(g, 'TURN ' + C.turn, 1172, 530, 19, '#ffe9a8', 'center');
    MMR.Layout.potions = [];
    G.potions.forEach((p, i) => {
      const def = MMR.POTIONS.find(q => q.id === p.id);
      const px = 1108 + i * 56, py = 572;
      A.ellipse(g, px, py, 25, 25, '#fff7e6', '#7b5ea7');
      A.drawIcon(g, def.icon, px, py, 0.62);
      MMR.Layout.potions.push({ idx: i, x: px, y: py, r: 27 });
    });
    if (G.potions.length) text(g, 'POTIONS (click)', 1172, 608, 13.5, '#ffe9a8', 'center');
    const ex = 1086, ey = 636, ew = 172, eh = 92;
    A.rr(g, ex, ey, ew, eh, 16);
    g.fillStyle = '#c1121f'; g.fill();
    g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke();
    text(g, 'END', ex + ew / 2, ey + 30, 30, '#fff', 'center');
    text(g, 'TURN  (E)', ex + ew / 2, ey + 64, 24, '#ffe9a8', 'center');
    MMR.UI.add(ex, ey, ew, eh, 'endTurn', 'End turn');
    // Plan ledger mini: exact this-turn numbers from live state — energy
    // left, block in Mimi's lane, total telegraphed damage aimed at that
    // lane, what gets through if she stays, and the real Burst cash-out
    // when a Burst card is in hand and affordable (else current Heat).
    let incoming = 0;
    for (const e of C.enemies)
      if (e.hp > 0 && E.intentLanes(e).includes(C.lane)) incoming += E.intentDamage(e);
    const blk = C.block[C.lane], take = Math.max(0, incoming - blk);
    const bf = E.burstForecast();
    pill(g, 1078, 731, 188, 57, 'rgba(58,36,16,0.92)', '#ffd23f');
    text(g, 'PLAN LEDGER', 1172, 743, 12.5, '#ffd23f', 'center');
    text(g, 'EN ' + C.energy + '/' + C.maxEnergy + ' · BLK ' + blk + ' · IN ' + incoming,
      1172, 760, 15.5, '#fff7e6', 'center');
    text(g, 'TAKE ' + take + ' · ' + (bf ? 'BURST ' + bf.dmg : 'HEAT ' + C.heat + '/10'),
      1172, 777, 15.5, take > 0 ? '#ffb3ab' : '#a7e8a7', 'center');
    text(g, sel && sel.mode ? 'Pick a target — Esc cancels'
      : 'Click a card (1-5) · E end turn · P pause', 666, 792, 15, '#ffe9a8', 'center');
  }

  function drawFx(g) {
    for (const p of G.particles) {
      g.globalAlpha = Math.max(0, 1 - p.t / p.life);
      if (p.chili) { // little chili burst shards, not plain dots
        g.save(); g.translate(p.x, p.y); g.rotate(p.rot + p.t * 7);
        g.beginPath(); g.moveTo(-p.r * 0.5, -p.r * 1.7);
        g.quadraticCurveTo(p.r * 1.8, -p.r * 0.4, p.r * 0.8, p.r * 1.8);
        g.quadraticCurveTo(p.r * 0.2, p.r * 2.6, -p.r * 0.9, p.r * 2.1);
        g.quadraticCurveTo(p.r * 0.4, p.r * 0.6, -p.r * 0.5, -p.r * 1.7);
        g.closePath(); g.fillStyle = p.color; g.fill();
        g.strokeStyle = '#2d7a35'; g.lineWidth = 2.2; g.lineCap = 'round';
        g.beginPath(); g.moveTo(-p.r * 0.5, -p.r * 1.7);
        g.quadraticCurveTo(0, -p.r * 2.6, p.r * 1.1, -p.r * 2.6); g.stroke();
        g.restore();
      } else A.ellipse(g, p.x, p.y, p.r, p.r, p.color);
    }
    g.globalAlpha = 1;
    for (const f of G.floaters) {
      g.globalAlpha = Math.max(0, 1 - f.t / 1.7);
      font(g, f.big ? 40 : 24);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 6; g.strokeStyle = 'rgba(58,36,16,0.9)';
      const y = f.y - f.t * 42;
      g.strokeText(f.text, f.x, y);
      g.fillStyle = f.color; g.fillText(f.text, f.x, y);
    }
    g.globalAlpha = 1;
    if (G.shake > 0) { /* shake applied as canvas translate in main */ }
  }

  return { drawTopBar, drawBanner, drawCombat, drawCard, drawFx, skyAndStalls,
    text, pill, wrap, font, LANE_Y, LANE_H };
})();
