# EMBERLOOM GARDEN 2

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/xenopatijaya/best-gardening-game-20261201-v2/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/xenopatijaya/best-gardening-game-20261201-v2/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

12 crops · 32 beds · greenhouse · pests & ladybugs · live market ·
8 festival quests · bee pollination · seed-line breeding (4 hybrids)

Emberloom Garden 2 is a complete gardening game for the desktop browser: grow
twelve crops (plus four breedable hybrids) across Spring, Summer, Autumn and
Winter in 32 raised beds — the top row under season-proof greenhouse glass — and
deliver eight festival quests before Day 28 ends. Soil moisture carries between
days, crops grow 50% faster in their favourite season, consistent watering and
bee pollination earn Fine and Star quality, aphid pests halve growth until the
ladybugs arrive, and a live market reprices every harvest daily.

- 12 crops + 4 hybrids, each one big character plant with a face at ripe stage
- 32 beds with visible growth stages; greenhouse row ignores frost and storms
- A gardener who always holds the active tool — watering can in hand
- Seed pouch and harvest basket inventories with live market prices and trends
- 8 festival quests with calendar deadlines, auto-delivered when the basket fills
- Pests + ladybug tool + Ladybug Colony, beehive pollination, seed-line breeding
- Upgrades: extra beds, 3×3 Big Can, Sprinkler, Compost, Beehive, Ladybug Colony
- Six weathers (sun, cloud, rain, heatwave, frost, storm), day summaries,
  win and year-end screens, endless Year 2+, pause, help, synthesized WebAudio

## Play

```sh
node serve.ts   # then open http://localhost:8080
```

Mouse clicks beds to plant / water / harvest / hoe / release ladybugs.
Keys: 1–5 tools, Q/E choose seed, B breeds the selected pair, Space ends the
day, arrows + Enter work beds, P pause, M mute, H help.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored make.fun
library. The game itself is static files under `game/` — hand-written canvas
2D and ES modules, no library, no network request.

## License

MIT — see [LICENSE](LICENSE).
