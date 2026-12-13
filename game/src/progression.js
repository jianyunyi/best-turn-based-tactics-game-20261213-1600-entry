import { CLASS_STATS, HEROES } from './config.js';

const nextThreshold = (level) => 10 + level * 8;

function rewardPerHero(state, index, survivorCount) {
  const survivalBonus = state.units.some((unit) => unit.className === HEROES[index] && unit.alive) ? 4 : 0;
  const killShare = Math.floor(state.score.kills * 2 / HEROES.length);
  const companyBonus = survivorCount >= 4 ? 2 : 0;
  return 10 + killShare + survivalBonus + companyBonus + Math.max(0, 3 - state.turnsTaken);
}

function gainRank(unit) {
  const ranks = [
    [1, 'Banner Bearer'],
    [2, 'Road Veteran'],
    [4, 'Ember Guard'],
    [7, 'Standard Keeper'],
    [10, 'Ashen Champion'],
  ];
  return ranks.filter(([level]) => unit.level >= level).at(-1)[1];
}

function levelHero(hero) {
  let levelsGained = 0;
  while (hero.xp >= nextThreshold(hero.level) && hero.level < 10) {
    hero.xp -= nextThreshold(hero.level);
    hero.level += 1;
    hero.maxHp += 2;
    hero.hp = Math.min(hero.maxHp, hero.hp + 3);
    if (hero.level % 2 === 0) hero.atk += 1;
    if (hero.level % 3 === 0) hero.tier += 1;
    levelsGained += 1;
  }
  hero.rank = gainRank(hero);
  return levelsGained;
}

function copyBattleRecord(rosterUnit, fighter) {
  const survived = fighter?.alive && fighter.hp > 0;
  if (!fighter) return { ...rosterUnit };
  const recovered = survived ? fighter.hp : Math.max(1, Math.ceil(fighter.maxHp * 0.45));
  return {
    ...rosterUnit,
    maxHp: fighter.maxHp,
    hp: Math.max(1, Math.min(fighter.maxHp, recovered + 5)),
    atk: fighter.atk,
    move: fighter.move,
    tier: fighter.tier,
    level: fighter.level,
    xp: Math.max(fighter.xp ?? 0, rosterUnit.xp ?? 0),
    rank: fighter.rank ?? rosterUnit.rank ?? 'Banner Bearer',
    scar: (rosterUnit.scar ?? 0) + (survived ? 0 : 1),
  };
}

function applySpoilsRecovery(state) {
  const medics = state.units.filter((unit) => unit.className === 'Field Medic' && unit.alive);
  const recovery = medics.length ? 7 : 5;
  state.roster = state.roster.map((rosterUnit) => {
    const fighter = state.units.find((unit) => unit.className === rosterUnit.className && unit.faction === 'ally');
    const healed = copyBattleRecord(rosterUnit, fighter);
    healed.hp = Math.min(healed.maxHp, healed.hp + recovery);
    return healed;
  });
}

export function recordVictory(state, survivors) {
  const levels = [];
  state.roster = state.roster.map((hero, index) => {
    const fighter = state.units.find((unit) => unit.className === hero.className && unit.faction === 'ally');
    const staged = copyBattleRecord(hero, fighter);
    staged.xp = (staged.xp ?? 0) + rewardPerHero(state, index, survivors.length);
    const gained = levelHero(staged);
    if (gained) levels.push({ className: staged.className, gained, level: staged.level });
    return staged;
  });
  state.levelUps = levels;
  applySpoilsRecovery(state);
  state.spoils += 10 + state.score.kills * 3 + survivors.length * 2;
  return levels;
}

export function rankLabel(level) {
  const placeholder = { level, xp: 0, maxHp: 1, hp: 1, atk: 1, tier: 1 };
  return gainRank(placeholder);
}

export function heroBaseStats(className) {
  return CLASS_STATS[className] ?? null;
}

