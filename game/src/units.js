import { CLASS_STATS, HEROES } from './config.js';

let serial = 0;
export function makeUnit(className, faction, x, y, options = {}) {
  const stats = CLASS_STATS[className];
  const hpBonus = options.hpBonus ?? 0;
  const maxHp = stats.hp + hpBonus;
  return {
    id: options.id ?? `${faction[0]}${serial += 1}`, className, faction, x, y, hp: options.hp ?? maxHp,
    maxHp, atk: stats.atk + (options.atkBonus ?? 0), range: stats.range, move: stats.move + (options.moveBonus ?? 0),
    speed: stats.speed, ability: stats.ability, glyph: stats.glyph, tier: options.tier ?? 1, shield: options.shield ?? 0,
    burn: options.burn ?? 0, bleed: options.bleed ?? 0, marked: options.marked ?? 0, pinned: options.pinned ?? 0,
    hitFlash: 0, slowed: false, acted: false, moved: false, alive: true, facing: faction === 'ally' ? 1 : -1,
    level: options.level ?? 1, xp: options.xp ?? 0, rank: options.rank ?? 'Banner Bearer', scar: options.scar ?? 0,
    boss: className === 'Warlord', telegraph: options.telegraph ?? null,
  };
}

export function makeRoster(bonuses = {}) {
  return HEROES.map((hero, index) => makeUnit(hero, 'ally', 1 + index % 2, 2 + index, {
    id: `hero-${index}`, level: 1 + (bonuses.levels ?? 0), hpBonus: bonuses.hp ?? 0,
    moveBonus: bonuses.move ?? 0, atkBonus: bonuses.atk ?? 0, tier: bonuses.tier ?? 1,
  }));
}

export function abilityName(unit) {
  return unit.tier > 1 && unit.className === 'Ash Mage' ? 'Inferno' : unit.ability;
}

export function resetUnitIds() { serial = 0; }
