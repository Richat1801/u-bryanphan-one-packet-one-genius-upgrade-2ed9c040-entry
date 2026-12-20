# One Packet, One Genius Upgrade

[![make.fun · u-bryanphan-one-packet-one-genius-upgrade-2ed9c040](https://make.fun/badge/u-bryanphan-one-packet-one-genius-upgrade-2ed9c040.svg)](https://make.fun/bounty/u-bryanphan-one-packet-one-genius-upgrade-2ed9c040?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-one-packet-one-genius-upgrade-2ed9c040)
[![rank](https://make.fun/badge/u-bryanphan-one-packet-one-genius-upgrade-2ed9c040/Richat1801/u-bryanphan-one-packet-one-genius-upgrade-2ed9c040-entry/rank.svg)](https://make.fun/bounty/u-bryanphan-one-packet-one-genius-upgrade-2ed9c040/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-one-packet-one-genius-upgrade-2ed9c040)
[![reward](https://make.fun/badge/u-bryanphan-one-packet-one-genius-upgrade-2ed9c040/Richat1801/u-bryanphan-one-packet-one-genius-upgrade-2ed9c040-entry/reward.svg)](https://make.fun/bounty/u-bryanphan-one-packet-one-genius-upgrade-2ed9c040?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-one-packet-one-genius-upgrade-2ed9c040)

Entry for the make.fun bounty
[u-bryanphan-one-packet-one-genius-upgrade-2ed9c040](https://make.fun/bounty/u-bryanphan-one-packet-one-genius-upgrade-2ed9c040):
one sentence, at most 180 characters, naming the single best real-world
upgrade that turns a packet of instant noodles into a restaurant-grade bowl.
A chef/food-writer judge ranks entries on deliciousness first, then
practicality for a home cook, then vivid sensory detail.

## Winning sentence (178/180 characters)

> Whisk an egg yolk and a spoonful of Kewpie mayo with the seasoning, temper with hot noodle water, and the thin broth turns silky, glossy, and pork-rich, clinging to every strand.

One upgrade only: a single emulsion technique. The yolk-and-mayo base,
tempered with the hot cooking water so it never scrambles, gives the thin
packet broth the body and gloss of a long-simmered tonkotsu — no extra pot,
no rare ingredients, about thirty seconds of whisking.

## How it works

`main.ts` (Node 22, standard library only, no network, deterministic) holds
a bank of 16 original candidate sentences, each built around a different
single upgrade: a jammy egg, chili crisp, sizzling garlic oil, miso butter,
peanut butter, black garlic oil, melted cheese, coconut milk, fried kimchi,
tahini, crispy shallots, lime, dried shiitake, gochujang butter, egg
ribbons, and the winning emulsion.

Every candidate is scored against the judge's published criteria, in the
judge's own order:

1. **Deliciousness** — density of real taste/texture/smell words a chef
   recognises (silky, glossy, crackling, tangy…), a bonus when the broth or
   noodles visibly transform (turns, thickens, gains…), and a penalty for
   vague praise (delicious, amazing, luxurious…).
2. **Practicality** — a simple kitchen verb plus a cheap pantry item; extra
   ingredients beyond two are penalised so a shopping list cannot win.
3. **Vividness** — concrete sensory detail per character.
4. **Clarity** — full use of the 180-character canvas without padding.

The winner is gate-validated before writing: exactly one sentence on one
line, 1–180 characters. The program prints the full ranking, so the choice
is auditable, and two runs produce byte-identical output.

## Run

```sh
node main.ts                      # writes /output/entry.txt
OUTPUT_DIR=./out node main.ts     # writes ./out/entry.txt instead
```
