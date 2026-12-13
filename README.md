# ASHEN BANNER

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/jianyunyi/best-turn-based-tactics-game-20261213-1600-entry/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/jianyunyi/best-turn-based-tactics-game-20261213-1600-entry/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

**Five banners against the ash.** A turn-based tactics campaign in the browser: your teal-and-gold company marches east through three hand-built maps against the Ashen Legion, and every tile argues back.

Forest cover bends arrows. High ground stretches a bow. Rivers slow boots, forts mend wounds, and a mage's Cinderburst leaves scorched earth that taxes every step after. Units act in initiative order — friend and foe interleaved — so positioning is a promise you make to the next three turns, not just this one.

## The company

| Bearer | Signature | Combo |
| --- | --- | --- |
| Lancer | **Shove** — push an enemy a tile | Shove them into fire or river for bonus damage |
| Ranger | **Piercing Shot** — one arrow, a whole line | Stand on high ground for +1 range |
| Ash Mage | **Cinderburst** — a cross of flame | Scorched tiles slow and burn whoever crosses |
| Shieldbearer | **Bulwark** — a wall for adjacent allies | Park the Ranger behind it and shoot over |
| Field Medic | **Mend** — heal and cleanse | Throw a tonic two tiles to keep the line standing |

Before you commit, the combat preview tells the truth: hit chance, damage, crit — and *why*, modifier by modifier ("Forest cover −25%", "High ground +10%"). A ghost on the board shows where a shove lands and who would fall. When a shot misses, the game says so, and says what stopped it.

## The march

1. **Riverbend Ambush** — rout the Legion across a river bend.
2. **Cinderwood Pass** — seize the gold banner in a burning wood.
3. **Throne of Ash** — bring down the Ashen Warlord, whose slam is telegraphed a turn ahead. Move, or pay.

Between maps, choose a field doctrine: longer stride, hardened line, ember mastery. Stars reward speed and survivors.

## Controls

| Input | Action |
| --- | --- |
| Mouse | Select unit, preview move/attack, confirm |
| Hold Shift | Show enemy movement and attack threats with red hatching |
| 1–5 | Choose ability |
| U | Undo move (before attacking) |
| Space | Wait |
| E | End turn |
| Esc | Cancel targeting |
| M | Mute |

## Run it

Static files, no build step, no network: serve `game/` with any static server, or from the repo root:

```sh
node serve.ts   # http://localhost:8080
```

Everything — board, bearers, banners, ash — is drawn in Canvas 2D code. No images, fonts, libraries or downloads. Deterministic seeded RNG; the same seed fights the same battle.

MIT licensed. Built for the make.fun turn-based tactics bounty.
