# 16 Stops x 64 Cards: Sunrise Parcel Parade — Keyword Combos, Relic Deckbuilding, Boss Inspector Finale

An original, offline rooftop deckbuilder. Courier Pip carries the morning post through a paper-and-peach city while the Postal Authority tries to inspect every package. All art is original inline SVG; all sounds are synthesized WebAudio. No dependencies, network, installation, or build step.

Open index.html directly, or serve this folder with any static server. The default view is a playable cold open: Pip has legally played two Lantern cards, giving you an active suit chain and a five-card hand. Nothing covers the table. Start a fresh run from Route Menu to make every decision yourself.

## How to deliver

Choose one of three rooftop lanes, then click a card. The top-left number is energy cost; top-right is delivery power. Every card damages the rival's shared life. Armor absorbs damage unless the card has PIERCE. SHIELD protects the selected lane; click an intent banner to aim STUN at that exact announced action. End Turn resolves all uncancelled intents, discards the remaining hand, resets lane shields and turn combos, refills energy, then draws five cards. Life carries between stops; clearing a stop heals three life.

Each turn can combine three independent systems:

- **Suit Chain:** consecutive cards of the same suit give +3 damage on the second card, then +4, +5, and so on. A Bicycle Bell adds +2. ECHO adds the most recently achieved chain bonus again, even across turns.
- **Full Parade:** play Lantern, Kite, Parcel and Moon in any order in one turn for +8 damage, once that turn.
- **Keyword Duet:** every second occurrence of the same keyword that turn gives +4 damage. A Wax Seal adds +2. A card can complete several bonuses together.

DRAW draws one card (maximum hand seven). SHIELD gives six lane shield. PIERCE ignores rival armor. ECHO copies the last chain bonus. STUN cancels the targeted intent. REFUND returns one energy after payment. Tool cards install +1 power to their suit for the rest of the current stop; multiple tools stack. Upgrades add two power and REFUND (if not already present).

The 64-card pool contains sixteen distinct cards for each of four suits. Their silhouettes and colors differ: orange sun/lantern, teal diamond/kite, rose square/parcel, violet crescent/moon. Cards have their name, cost, power, rarity or tool type, and large icon-and-text keywords. The almanac displays all 64 actual cards, while Deck and Discard show your current piles. Draw-pile order is hidden by displaying the pile sorted in the viewer.

After each rival, choose one of three seeded card rewards or upgrade one of three unupgraded cards already in your deck. Every third stop also grants a permanent relic. Your starting Sunrise Pin strengthens the first delivery each turn. Clerks favor attacks; Wardens fortify and tax your next card; Auditors reduce your next draw with SEIZE and recover life. The final Inspector has **two visible intents per lane**. Intent banners live in a reserved row above the delivery lanes and never overlap played cards. Click a banner (or use ↑/↓ after selecting a lane) to aim STUN at that exact intent. A live incoming-damage forecast and lethal warning make dangerous turns visible before you end them. The boss has two individually aimable intents per lane.

Story ends with the Inspector at stop 16. Endless Challenge continues beyond that stop with tougher opponents. Gentle uses 80% rival life and lighter attacks; Standard uses 110% rival life; Expert uses 114%. Rival attack pressure rises by one about every three stops and every two turns. A 100-seed greedy tactical simulation cleared 64% on Standard and 50% on Expert; a rush policy that ignored defensive intents cleared none on either. Gentle retains its reduced opponent scaling. A lost run naturally shows RETURN TO SENDER; a completed story naturally shows DELIVERED, build statistics, relics, and confetti. Local autosave lets Route Menu / Continue resume a run (storage failure is harmless).

## Controls

Mouse: click a lane, click cards, End Turn. Keyboard: 1–5 play the first five cards; 6–7 work for expanded hands. Left/right arrows select lanes; up/down aim at that lane’s intent banners. Enter ends the turn when a UI button is not focused; a focused button follows normal keyboard activation. H gives a tactical hint. ? opens help; Escape closes dialogs; M toggles sound. Reward cards also accept 1–3. Buttons have focus outlines and dialogs trap Tab. Reduced-motion preferences suppress CSS movement.

## Deterministic screen routes

All routes accept ?seed=your-seed (combine additional parameters with &). Logic uses one seeded RNG, never Math.random. The same seed, mode, difficulty and input sequence reproduce the same run.

- index.html — live mid-turn table, cover composition.
- index.html?screen=title — title, both modes, three difficulties.
- index.html?screen=reward — real selectable reward after stop three, including a relic and upgrade alternative.
- index.html?screen=win — full-screen victory preview, summary and confetti.
- index.html?screen=loss — full-screen defeat preview and retry.
- index.html?stop=16 — playable final Inspector with double banners.
- index.html?screen=table&difficulty=Expert&mode=endless&seed=42 — configured table.

Preview results use representative run statistics; natural results use your actual run. Previews never overwrite your autosave unless you take a gameplay action. The first victory render stays on screen until you choose a button.

## Source map

rng.js: deterministic random and shuffling. cards-data.js: 64-card pool and persistent relic definitions. keywords.js: card effects. combos.js: three independent stacking bonuses. opponents.js: portraits' identities, telegraphs and resolution. state.js: deck, life, turns, rewards, progression and save/load. illustrations.js: vector card art, portraits and city. render-cards.js: card components and HUD. render-table.js: table layout. render-screens.js: title, reward, results and dialogs. animations.js: deal/flight, shake, toast, combo popup and confetti. sound.js: procedural audio. input.js: mouse/keyboard actions. main.js: seeded startup and screen routing. css/table.css: visual design and motion.

The repository root main.ts copies game/ and screenshots/ to MAKEFUN_OUTPUT_DIR (default /output), then writes dossier.json using the unchanged vendor/makefun-game.ts. Screenshots are supplied later by the orchestrator; packaging intentionally reports that they are required until real images exist. Nothing downloads or generates substitute images. The complete game source is below 150 KiB.
