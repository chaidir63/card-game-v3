# 16 Stops x 64 Cards: Sunrise Parcel Parade — Keyword Combos, Relic Deckbuilding, Boss Inspector Finale

Play **game/index.html** directly in a browser. No build step, network or dependencies.

The default frame is a live table with both hands, life totals, three telegraphed lanes and active combo progress. Open **?screen=title**, **?screen=reward**, **?screen=win**, or **?screen=loss** for the other full screens. **?stop=16** opens the playable boss. Intent banners show their counters, can be targeted with STUN, and include a live incoming-damage forecast. All routes support **?seed=**. Complete rules, balance results, controls and source responsibilities are in [game/README.md](game/README.md).

After the orchestrator adds its real screenshots, package with Node 22.18+:

    MAKEFUN_OUTPUT_DIR=./output node main.ts

The kit vendor is copied byte-for-byte. screenshots/ deliberately contains only .gitkeep until the orchestrator fills it. No screenshots have been taken and no commit has been created.
