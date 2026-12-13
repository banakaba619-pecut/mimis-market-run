# Mimi's Market Run: 1 cat, 36 cards, 12 relics, 9 foes, 3 lanes, 12 stalls, 1 boss

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/banakaba619-pecut/mimis-market-run/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/banakaba619-pecut/mimis-market-run/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A bright morning-market **roguelike deckbuilder**. Mimi, the orange tabby
with the teal collar, defends the pasar stall by stall: a branching map of
**12 stalls** (fight / elite / shop / rest / event / boss), a deck that
grows by drafting 1 of 3 cards after every fight, 12 named relics, potions,
upgrades — and combat on **3 lanes**.

## The twist: lanes + sambal heat

- **3-lane combat.** The market aisles are lanes. Every enemy telegraphs an
  intent pill with name, damage and lane ("Slam 11 -> Lane 2") plus its
  exact next move ("then: Shout" — intents cycle deterministically), and a
  planning banner does the math: *"Incoming 11 in Lane 2 vs Block 6 — move
  or take 5!"* If Mimi is not in the targeted lane, the attack whiffs.
  Cards strike one enemy, sweep a whole lane, hit all lanes, block a lane,
  or move Mimi between lanes. Per-lane INCOMING forecast chips, numbered
  status chips (WEAK 2 / VULN 2 / STR / BLOCK), a PLAN LEDGER mini (energy,
  block, incoming, damage taken if she stays, Burst cash-out) and a live
  SCORE box in the top bar keep the whole plan readable.
- **Sambal Heat.** Chili cards raise Heat 0–10 on a chili-pip meter with a
  live math line (*"Heat 7/10 -> BURST 14 dmg — LETHAL vs Warehouse Rat!"* —
  the forecast honours VULN x1.5 and enemy block exactly). **Sambal Burst**
  cashes out for Heat x2 damage to every lane — but at Heat 10 you
  **overheat** and burn. Timing the cash-out is the run's heartbeat.
- **Runs differ.** Seeded branching map, 36-card pool in 4 rarities (common / uncommon / rare / epic) with
  upgrades, 9 enemy kinds (warehouse rats, loose chickens, parking touts,
  a Rival Auntie elite, and **PAK BOSS STALL** with a Phase II), events,
  a shop with removal/upgrades, and 3 difficulties (SANTAI / PASAR PAGI /
  MORNING RUSH ascension, score x3).

## How to play

- **Title:** click a difficulty or press **1 / 2 / 3**.
- **Map:** click a glowing stall (or **1–3**). The run ends at stall 12.
- **Combat:** click a card or press **1–5**; enemy/lane cards then ask for
  a target (click, or arrows + **Enter**; **Esc** cancels). **E** ends the
  turn — enemies act on their telegraphed intents.
- **Potions** are clicked in combat. **D** deck view · **P** pause ·
  **H** help · **M** mute.
- Beat the Boss Stall and the sign flips: **MARKET OPEN!**

All art and sound are procedural and original (canvas-drawn cat, foes and
stalls; WebAudio plucked market music, birdsong and one proud meow). The
game is static files under `game/`, plays fully offline in desktop Chrome,
and makes zero network requests.

## Run it

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
python3 -m http.server --directory game 8080
# then visit http://localhost:8080
```

Built for the [make.fun best roguelike deckbuilder game bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
MIT licensed — see [LICENSE](LICENSE).
