// Mimi's Market Run — data tables: 36 cards, 9 enemy kinds, 12 relics,
// potions, events and the difficulty ladder. Pure data plus small helpers
// that turn a card definition into its rules text, so the text on a card
// can never disagree with what the card actually does.
'use strict';
const MMR = window.MMR = {};

// Card fields: cost, type (ATK/SKL/PWR), rarity (C/U/R/E), target mode and an
// fx bag the engine reads: dmg/hits (one enemy), laneDmg (every enemy in a
// lane), allDmg (every enemy), burst (damage = heat x burst, all lanes,
// heat resets), block (Mimi's lane), blockAll (each lane), heat, draw,
// energy, move (pick a lane), weak, vuln, heal, gold, str, thorns,
// retain (block survives the turn), exhaust, innate.
MMR.CARDS = [
  // ---- commons: the market basics -------------------------------------
  { id: 'paw',      name: 'Paw Swipe',      cost: 1, type: 'ATK', rar: 'C', icon: 'paw',     target: 'enemy', fx: { dmg: 7 } },
  { id: 'guard',    name: 'Basket Guard',   cost: 1, type: 'SKL', rar: 'C', icon: 'basket',  target: 'self',  fx: { block: 8 } },
  { id: 'hop',      name: 'Lane Hop',       cost: 0, type: 'SKL', rar: 'C', icon: 'hop',     target: 'lane',  fx: { move: 1, draw: 1 } },
  { id: 'nibble',   name: 'Chili Nibble',   cost: 1, type: 'ATK', rar: 'C', icon: 'chili',   target: 'enemy', fx: { dmg: 5, heat: 2 } },
  { id: 'toss',     name: 'Chili Toss',     cost: 1, type: 'ATK', rar: 'C', icon: 'chili',   target: 'lane',  fx: { laneDmg: 4, heat: 2 } },
  { id: 'scratch',  name: 'Double Scratch', cost: 1, type: 'ATK', rar: 'C', icon: 'claw',    target: 'enemy', fx: { dmg: 4, hits: 2 } },
  { id: 'crate',    name: 'Crate Wall',     cost: 1, type: 'SKL', rar: 'C', icon: 'crate',   target: 'self',  fx: { blockAll: 5 } },
  { id: 'snack',    name: 'Fish Snack',     cost: 1, type: 'SKL', rar: 'C', icon: 'fish',    target: 'self',  fx: { heal: 5 } },
  { id: 'coin',     name: 'Coin Flick',     cost: 0, type: 'ATK', rar: 'C', icon: 'coin',    target: 'enemy', fx: { dmg: 3, gold: 4 } },
  { id: 'shove',    name: 'Shove Aside',    cost: 1, type: 'ATK', rar: 'C', icon: 'paw',     target: 'enemy', fx: { dmg: 6, weak: 1 } },
  { id: 'dash',     name: 'Market Dash',    cost: 0, type: 'SKL', rar: 'C', icon: 'hop',     target: 'lane',  fx: { move: 1, block: 4 } },
  { id: 'pinch',    name: 'Pepper Pinch',   cost: 0, type: 'SKL', rar: 'C', icon: 'chili',   target: 'self',  fx: { heat: 2, draw: 1, exhaust: 1 } },
  { id: 'sweep',    name: 'Tail Sweep',     cost: 1, type: 'ATK', rar: 'C', icon: 'tail',    target: 'lane',  fx: { laneDmg: 6 } },
  { id: 'awning',   name: 'Awning Cover',   cost: 1, type: 'SKL', rar: 'C', icon: 'umbrella', target: 'lane', fx: { blockLane: 9 } },
  { id: 'yowl',     name: 'Morning Yowl',   cost: 1, type: 'SKL', rar: 'C', icon: 'bell',    target: 'self',  fx: { weakAll: 1, draw: 1 } },
  // ---- rares: build-arounds (purple) -----------------------------------
  { id: 'burst',    name: 'Sambal Burst',   cost: 1, type: 'ATK', rar: 'R', icon: 'burst',   target: 'all',   fx: { burst: 2 } },
  // ---- uncommons: the synergy engine (blue) ----------------------------
  { id: 'skewer',   name: 'Satay Skewers',  cost: 2, type: 'ATK', rar: 'U', icon: 'skewer',  target: 'lane',  fx: { laneDmg: 10, heat: 1 } },
  { id: 'umbrella', name: 'Stall Umbrella', cost: 2, type: 'SKL', rar: 'U', icon: 'umbrella', target: 'self', fx: { block: 14, draw: 1 } },
  { id: 'mortar',   name: 'Mortar Pound',   cost: 2, type: 'ATK', rar: 'U', icon: 'mortar',  target: 'enemy', fx: { dmg: 13, vuln: 2 } },
  { id: 'catnip',   name: 'Catnip Rush',    cost: 1, type: 'SKL', rar: 'U', icon: 'leaf',    target: 'self',  fx: { draw: 3, heat: 1 } },
  { id: 'haggle',   name: 'Hard Haggle',    cost: 1, type: 'SKL', rar: 'U', icon: 'coin',    target: 'enemy', fx: { weak: 2, gold: 9 } },
  // ---- rares (continued) -------------------------------------------------
  { id: 'storm',    name: 'Spice Storm',    cost: 2, type: 'ATK', rar: 'R', icon: 'chili',   target: 'all',   fx: { allDmg: 6, heat: 3 } },
  { id: 'nap',      name: 'Power Nap',      cost: 2, type: 'SKL', rar: 'R', icon: 'moon',    target: 'self',  fx: { heal: 11, exhaust: 1 } },
  { id: 'sharpen',  name: 'Claw Sharpen',   cost: 1, type: 'PWR', rar: 'R', icon: 'claw',    target: 'self',  fx: { str: 2 } },
  { id: 'apron',    name: 'Apron Armor',    cost: 1, type: 'PWR', rar: 'R', icon: 'apron',   target: 'self',  fx: { blockTurn: 3 } },
  { id: 'bigbasket', name: 'Big Basket',    cost: 1, type: 'SKL', rar: 'R', icon: 'basket',  target: 'self',  fx: { block: 10, retain: 1 } },
  { id: 'sambaljar', name: 'Sambal Jar',    cost: 1, type: 'SKL', rar: 'U', icon: 'jar',     target: 'self',  fx: { heat: 4, exhaust: 1 } },
  { id: 'zoomies',  name: 'Zoomies',        cost: 0, type: 'SKL', rar: 'U', icon: 'hop',     target: 'lane',  fx: { move: 1, energy: 1, draw: 1, exhaust: 1 } },
  { id: 'triple',   name: 'Triple Scratch', cost: 2, type: 'ATK', rar: 'R', icon: 'claw',    target: 'enemy', fx: { dmg: 5, hits: 3 } },
  { id: 'barricade', name: 'Stall Barricade', cost: 2, type: 'SKL', rar: 'R', icon: 'crate', target: 'self',  fx: { blockAll: 9 } },
  // ---- epics: run-enders ----------------------------------------------
  { id: 'inferno',  name: 'Sambal Inferno', cost: 2, type: 'ATK', rar: 'E', icon: 'burst',   target: 'all',   fx: { burst: 3, exhaust: 1 } },
  { id: 'feast',    name: 'Grand Feast',    cost: 3, type: 'SKL', rar: 'E', icon: 'fish',    target: 'self',  fx: { heal: 14, draw: 2, exhaust: 1 } },
  { id: 'stampede', name: 'Market Stampede', cost: 3, type: 'ATK', rar: 'E', icon: 'paw',    target: 'all',   fx: { allDmg: 16 } },
  { id: 'goldfish', name: 'Golden Fish',    cost: 2, type: 'ATK', rar: 'E', icon: 'fish',    target: 'enemy', fx: { dmg: 12, gold: 15 } },
  { id: 'ninelives', name: 'Nine Lives',    cost: 3, type: 'PWR', rar: 'E', icon: 'bell',    target: 'self',  fx: { revive: 1 } },
  { id: 'cyclone',  name: 'Chili Cyclone',  cost: 2, type: 'ATK', rar: 'E', icon: 'chili',   target: 'all',   fx: { allDmg: 4, hits: 2, heat: 2 } },
];
MMR.CARD_BY_ID = {};
for (const c of MMR.CARDS) MMR.CARD_BY_ID[c.id] = c;

// Upgraded numbers: one clear step up per field, cost sometimes drops.
MMR.upFx = function upFx(def, up) {
  const fx = Object.assign({}, def.fx);
  if (!up) return fx;
  if (fx.dmg) fx.dmg += 3;
  if (fx.laneDmg) fx.laneDmg += 3;
  if (fx.allDmg) fx.allDmg += 3;
  if (fx.block) fx.block += 4;
  if (fx.blockAll) fx.blockAll += 3;
  if (fx.blockLane) fx.blockLane += 4;
  if (fx.heal) fx.heal += 4;
  if (fx.heat) fx.heat += 1;
  if (fx.burst) fx.burst += 1;
  if (fx.gold) fx.gold += 4;
  if (fx.str) fx.str += 1;
  if (fx.blockTurn) fx.blockTurn += 2;
  if (fx.weak) fx.weak += 1;
  if (fx.vuln) fx.vuln += 1;
  return fx;
};
MMR.cardCost = function cardCost(def, up) {
  return up && def.cost >= 2 && (def.id === 'nap' || def.id === 'feast' || def.id === 'stampede')
    ? def.cost - 1 : def.cost;
};
MMR.cardName = function cardName(def, up) { return def.name + (up ? '+' : ''); };

// Rules text generated from the fx bag — always truthful, upgrade-aware.
MMR.cardText = function cardText(def, up) {
  const fx = MMR.upFx(def, up);
  const L = [];
  if (fx.burst) L.push('Deal Heat x' + fx.burst + ' to ALL lanes. Heat -> 0.');
  if (fx.dmg) L.push('Deal ' + fx.dmg + (fx.hits ? ' x' + fx.hits : '') + ' damage.');
  if (fx.laneDmg) L.push('Deal ' + fx.laneDmg + ' to a whole lane.');
  if (fx.allDmg) L.push('Deal ' + fx.allDmg + (fx.hits ? ' x' + fx.hits : '') + ' to ALL lanes.');
  if (fx.block) L.push('Block ' + fx.block + ' in your lane.');
  if (fx.blockAll) L.push('Block ' + fx.blockAll + ' in every lane.');
  if (fx.blockLane) L.push('Block ' + fx.blockLane + ' in a lane.');
  if (fx.move) L.push('Move to a lane.');
  if (fx.heat) L.push('Heat +' + fx.heat + '.');
  if (fx.draw) L.push('Draw ' + fx.draw + '.');
  if (fx.energy) L.push('Energy +' + fx.energy + '.');
  if (fx.heal) L.push('Heal ' + fx.heal + '.');
  if (fx.gold) L.push('Gain ' + fx.gold + ' gold.');
  if (fx.weak) L.push('Apply Weak ' + fx.weak + '.');
  if (fx.weakAll) L.push('Weak ' + fx.weakAll + ' to all foes.');
  if (fx.vuln) L.push('Apply Vulnerable ' + fx.vuln + '.');
  if (fx.str) L.push('Strength +' + fx.str + ' this fight.');
  if (fx.blockTurn) L.push('Block ' + fx.blockTurn + ' each turn.');
  if (fx.retain) L.push('Your Block stays next turn.');
  if (fx.revive) L.push('Survive death once at 12 HP.');
  if (fx.exhaust) L.push('Exhaust.');
  return L.join(' ');
};

// Enemy kinds: hp base, intent cycle. Intent kinds: atk (its lane),
// wide (its lane + neighbours), all (every lane), move (shift lane),
// buff (+strength), guard (block), steal (gold), hex (Mimi Weak).
MMR.ENEMIES = {
  rat:     { name: 'Warehouse Rat', hp: 26, scale: 1.0, intents: [
    { k: 'atk', n: 7, label: 'Gnaw' }, { k: 'atk', n: 9, label: 'Bite' }, { k: 'move', label: 'Scurry' }] },
  chicken: { name: 'Loose Chicken', hp: 24, scale: 0.9, intents: [
    { k: 'atk', n: 6, label: 'Peck' }, { k: 'atk', n: 6, label: 'Peck' }, { k: 'wide', n: 5, label: 'Flap Storm' }] },
  crow:    { name: 'Coin Crow', hp: 28, scale: 1.0, intents: [
    { k: 'steal', n: 8, label: 'Snatch' }, { k: 'atk', n: 8, label: 'Dive' }, { k: 'move', label: 'Hop Lane' }] },
  goat:    { name: 'Stubborn Goat', hp: 38, scale: 1.2, intents: [
    { k: 'guard', n: 8, label: 'Brace' }, { k: 'atk', n: 12, label: 'Headbutt' }, { k: 'atk', n: 12, label: 'Headbutt' }] },
  tout:    { name: 'Parking Tout', hp: 42, scale: 1.3, intents: [
    { k: 'atk', n: 11, label: 'Slam' }, { k: 'hex', n: 1, label: 'Shout' }, { k: 'atk', n: 13, label: 'Shove' }] },
  guard:   { name: 'Grumpy Guard', hp: 46, scale: 1.4, intents: [
    { k: 'guard', n: 10, label: 'Shield Up' }, { k: 'atk', n: 12, label: 'Baton' }, { k: 'wide', n: 8, label: 'Sweep' }] },
  imp:     { name: 'Cabai Gremlin', hp: 32, scale: 1.1, intents: [
    { k: 'atk', n: 8, label: 'Spit Fire' }, { k: 'buff', n: 2, label: 'Eat Chili' }, { k: 'atk', n: 10, label: 'Spit Fire' }] },
  auntie:  { name: 'Rival Auntie', hp: 68, scale: 1.8, elite: true, intents: [
    { k: 'atk', n: 14, label: 'Ladle Slam' }, { k: 'wide', n: 9, label: 'Price War' },
    { k: 'move', label: 'New Stall' }, { k: 'atk', n: 16, label: 'Final Price!' }] },
  boss:    { name: 'PAK BOSS STALL', hp: 150, scale: 2.6, boss: true, intents: [
    { k: 'atk', n: 15, label: 'Rent Due' }, { k: 'wide', n: 11, label: 'Awning Slam' },
    { k: 'buff', n: 2, label: 'Raise Prices' }, { k: 'all', n: 13, label: 'MARKET SHAKEDOWN' }] },
};

// 12 relics: named pills in the top bar, effects written on shop/map.
MMR.RELICS = [
  { id: 'ulekan',   name: 'Stone Ulekan',   icon: 'mortar',   text: 'Sambal Burst deals +5 damage.' },
  { id: 'wajan',    name: 'Iron Wajan',     icon: 'jar',      text: 'Start each fight at Heat 3.' },
  { id: 'payung',   name: 'Stall Payung',   icon: 'umbrella', text: 'Start each fight with Block 5 in every lane.' },
  { id: 'keranjang', name: 'Big Keranjang', icon: 'basket',   text: 'Draw +1 card on turn 1.' },
  { id: 'kalung',   name: 'Bell Collar',    icon: 'bell',     text: 'First lane move each turn draws 1.' },
  { id: 'sendok',   name: 'Wooden Sendok',  icon: 'skewer',   text: 'Strength +1 in every fight.' },
  { id: 'termos',   name: 'Hot Termos',     icon: 'jar',      text: 'Heal 4 after every fight.' },
  { id: 'koin',     name: 'Lucky Koin',     icon: 'coin',     text: '+1 Energy on turn 1.' },
  { id: 'pita',     name: 'Red Pita',       icon: 'leaf',     text: '+10 Max HP and heal 10.' },
  { id: 'kunci',    name: 'Stall Kunci',    icon: 'coin',     text: 'Shop prices -25%.' },
  { id: 'kipas',    name: 'Palm Kipas',     icon: 'leaf',     text: 'Overheat never hurts you.' },
  { id: 'timbangan', name: 'Brass Timbangan', icon: 'scale',  text: '+40% gold from fights.' },
];
MMR.RELIC_BY_ID = {};
for (const r of MMR.RELICS) MMR.RELIC_BY_ID[r.id] = r;

MMR.POTIONS = [
  { id: 'fishoil', name: 'Fish Oil', icon: 'fish', text: 'Heal 12.' },
  { id: 'sambalshot', name: 'Sambal Shot', icon: 'chili', text: 'Heat +5.' },
  { id: 'icedtea', name: 'Iced Tea', icon: 'jar', text: 'Block 10 every lane.' },
];

MMR.EVENTS = [
  { title: 'The Mango Cart', body: 'A cart of ripe mangoes blocks the aisle. The seller winks: "One for the cat, if the cat is quick."',
    choices: [
      { label: 'Snatch a mango — Heal 10', fx: { heal: 10 } },
      { label: 'Haggle hard — Gain 45 gold', fx: { gold: 45 } },
      { label: 'Taste the chili mango — Heat relic luck: gain a card', fx: { card: 1 } }] },
  { title: 'Lost Wallet', body: 'A wallet lies by the fish stall. Nobody is looking. Mimi is a good cat. Mostly.',
    choices: [
      { label: 'Return it — Heal 8, gain 20 gold', fx: { heal: 8, gold: 20 } },
      { label: 'Keep it — Gain 70 gold, lose 4 HP to guilt', fx: { gold: 70, hurt: 4 } }] },
  { title: 'The Servis Stall', body: '"I sharpen claws, patch baskets, tune bells," says the repair uncle. "Pick one, little boss."',
    choices: [
      { label: 'Sharpen — Upgrade a random card', fx: { upgrade: 1 } },
      { label: 'Patch up — Heal 14', fx: { heal: 14 } },
      { label: 'Sell scrap — Gain 40 gold', fx: { gold: 40 } }] },
  { title: 'Chili Tasting', body: 'Three sambals, rising in menace. The crowd gathers. A cat has nine lives and one reputation.',
    choices: [
      { label: 'Taste all three — Lose 6 HP, gain a rare card', fx: { hurt: 6, rare: 1 } },
      { label: 'One spoon — Heal 6', fx: { heal: 6 } }] },
];

MMR.DIFFICULTIES = [
  { id: 0, name: 'SANTAI', sub: 'Easy morning', hpMul: 0.85, dmgMul: 0.85, scoreMul: 1 },
  { id: 1, name: 'PASAR PAGI', sub: 'Normal market', hpMul: 1.0, dmgMul: 1.0, scoreMul: 2 },
  { id: 2, name: 'MORNING RUSH', sub: 'Ascension: tougher foes, score x3', hpMul: 1.12, dmgMul: 1.1, scoreMul: 3 },
];

MMR.STARTER_DECK = ['paw', 'paw', 'paw', 'paw', 'guard', 'guard', 'guard',
  'hop', 'nibble', 'burst'];
