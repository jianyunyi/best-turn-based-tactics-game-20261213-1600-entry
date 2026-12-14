# ASHEN BANNER

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/jianyunyi/best-turn-based-tactics-game-20261213-1600-entry/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/jianyunyi/best-turn-based-tactics-game-20261213-1600-entry/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

**Five banners against the ash.** A turn-based tactics campaign in the browser: your teal-and-gold company marches east through three hand-built maps against the Ashen Legion, and every tile argues back.

Forest cover bends arrows. High ground stretches a bow. Rivers slow boots, forts mend wounds, and a mage's Cinderburst leaves scorched earth that taxes every step after. Units act in initiative order — friend and foe interleaved — so positioning is a promise you make to the next three turns, not just this one.

## Field rules

| System | What changes the fight |
| --- | --- |
| Flanking | Stand adjacent on opposite sides of the target for +15 percentage points to hit and +2 damage. |
| Morale | **! Shaken** costs 10 points of accuracy below 30% HP or through the next activation after a comrade falls. The penalties never stack. |
| Boss phases | The 2×2 Warlord enrages below half health. Slam damage rises from 10 to 15. |
| Telegraphs | A red cross warns of the next slam. Toggle enemy reach with T or hold Shift. |
| Doctrines | Choose movement, maximum HP or stronger skills after a victory. |
| Terrain | Forest and fort give cover. Heights improve aim and range. Rivers and ash slow movement. Cinderburst recharges in two rounds. |

## The company

| Bearer | Signature | Combo |
| --- | --- | --- |
| Lancer | **Shove** — push an enemy a tile | Shove them into fire or river for bonus damage |
| Ranger | **Piercing Shot** — one arrow, a whole line | Stand on high ground for +1 range |
| Ash Mage | **Cinderburst** — a 3×3 square of flame | Fire burns at activation, then turns to slow ash |
| Shieldbearer | **Bulwark** — a wall for adjacent allies | Park the Ranger behind it and shoot over |
| Field Medic | **Mend** — heal and cleanse | Throw a tonic two tiles to keep the line standing |

Before you commit, the combat preview tells the truth: hit chance, damage, crit — and *why*, modifier by modifier ("Forest cover −25%", "High ground +10%"). A ghost on the board shows where a shove lands and who would fall. When a shot misses, the game says so, and says what stopped it.

## The march

1. **Riverbend Ambush** — rout the Legion across a river bend.
2. **Cinderwood Pass** — seize the gold banner in a burning wood.
3. **Throne of Ash** — bring down the Ashen Warlord, whose slam is telegraphed a turn ahead. Move, or pay.

The Warlord occupies four tiles. Attack any of them. He cannot be shoved, and a single blast or piercing shot hits him only once. On rounds 1, 4, 7 and every third round thereafter, he marks a red cross under the company. On his next activation he slams those same tiles for 10 damage. Below half health his crown catches fire and the slam deals 15. Move clear or use Bulwark to absorb it.

Between maps, **Longer Stride** gives every hero one extra move, **Hardened Line** adds two maximum HP, and **Ember Mastery** raises ability tiers. The upgraded mage spell extends a tile beyond each side of the square. Stars reward speed and survivors.

Forest and fort cover reduce hit chance by 25 points. Forest also blocks sight. High ground adds one range and 10 points of accuracy. Rivers and ash cost two movement points. Cinderburst spares rivers, forts and banners, leaving fire elsewhere until the round ends and ash for another round before the original ground returns.

## Controls

| Input | Action |
| --- | --- |
| Mouse | Select unit, preview move/attack, confirm |
| T / hold Shift | Toggle purple threat hatching or show it temporarily. Red tiles mark the pending slam. |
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
