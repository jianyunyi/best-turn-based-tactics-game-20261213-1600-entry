import { CLASS_STATS, HEROES, OBJECTIVES } from './config.js';
import { getMap } from './maps.js';
import { pathCosts } from './rules.js';
import { createRng } from './rng.js';
import { makeRoster, makeUnit, resetUnitIds } from './units.js';
import { recordVictory } from './progression.js';
import { recordJournal } from './journal.js';

const ENEMY_SETS = [
  [['Raider', 10, 2], ['Arbalist', 11, 4], ['Hexer', 12, 6], ['Brute', 9, 7]],
  [['Raider', 10, 1], ['Arbalist', 12, 2], ['Hexer', 11, 4], ['Brute', 10, 6], ['Raider', 12, 7]],
  [['Brute', 9, 1], ['Arbalist', 11, 2], ['Hexer', 12, 4], ['Raider', 10, 6], ['Warlord', 9, 4]],
];

function enemyGroup(mapIndex) {
  return ENEMY_SETS[mapIndex].map(([kind, x, y], index) => makeUnit(kind, 'enemy', x, y, {
    id: `foe-${mapIndex}-${index}`, hp: CLASS_STATS[kind].hp - (index % 2 ? 2 : 0),
  }));
}

export function createGame(seed = 7) {
  resetUnitIds();
  return {
    seed, random: createRng(seed), screen: 'title', mapIndex: 0, round: 1, turnsTaken: 0,
    roster: makeRoster(), units: [], terrain: [], selectedId: null, hovered: null, preview: null,
    order: [], orderIndex: 0, activeId: null, phase: 'player', mode: 'select',
    reachable: new Map(), path: [], effects: [], floaters: [], particles: [], scorched: [], banner: null,
    bannerTimer: 0, shake: 0, log: [], objectiveProgress: 0, outcome: null, spoils: 0,
    upgrades: [], upgradeChoice: null, campaignCleared: 0, muted: false, anim: 0,
    pendingSlam: null, acting: true, score: { kills: 0, damage: 0 }, stars: 0, undoMove: null,
    saveAvailable: false, guideOpen: false, guidePage: 0, levelUps: [], pendingUpgrade: false,
    journal: [], journalSequence: 0, lastJournal: null,
  };
}

export function campaignStart(state) {
  state.screen = 'campaign';
  state.campaignCleared = 0;
  state.mapIndex = 0;
  state.pendingUpgrade = false;
  state.roster = makeRoster();
  state.upgrades = [];
  state.upgradeChoice = null;
  state.spoils = 0;
  state.saveAvailable = false;
}

export function startBattle(state, mapIndex = state.mapIndex) {
  state.mapIndex = mapIndex;
  const map = getMap(mapIndex);
  state.terrain = map.terrain.map((row) => row.map((tile) => ({ ...tile })));
  const startSpots = [[1, 3], [2, 2], [1, 5], [2, 6], [3, 4]];
  const heroes = state.roster.map((hero, index) => {
    const [x, y] = startSpots[index];
    return { ...hero, x, y, acted: false, moved: false, alive: true };
  });
  const foes = enemyGroup(mapIndex);
  state.units = [...heroes, ...foes];
  state.round = 1;
  state.turnsTaken = 0;
  state.objectiveProgress = 0;
  state.score = { kills: 0, damage: 0 };
  state.stars = 0;
  state.undoMove = null;
  state.outcome = null;
  state.screen = 'battle';
  state.phase = 'player';
  state.mode = 'select';
  state.effects = [];
  state.floaters = [];
  state.particles = [];
  state.scorched = [];
  state.pendingSlam = null;
  state.activeId = null;
  state.orderIndex = 0;
  state.order = buildInitiative(state.units);
  state.selectedId = state.units.find((unit) => unit.faction === 'ally' && unit.alive)?.id ?? null;
  announce(state, 'YOUR MOVE');
  beginActivation(state);
  return state;
}

export function buildInitiative(units) {
  const living = units.filter((unit) => unit.alive && unit.hp > 0);
  const sorted = living.slice().sort((a, b) => b.speed - a.speed || a.id.localeCompare(b.id));
  if (!sorted.length) return [];
  const firstFaction = sorted[0].faction;
  const other = firstFaction === 'ally' ? 'enemy' : 'ally';
  const sides = { [firstFaction]: sorted.filter((unit) => unit.faction === firstFaction), [other]: sorted.filter((unit) => unit.faction === other) };
  const order = [];
  let side = firstFaction;
  while (sides.ally.length || sides.enemy.length) {
    if (!sides[side].length) side = side === 'ally' ? 'enemy' : 'ally';
    if (!sides[side].length) break;
    order.push(sides[side].shift().id);
    side = side === 'ally' ? 'enemy' : 'ally';
  }
  return order;
}

export function beginActivation(state) {
  state.preview = null;
  state.path = [];
  state.reachable = new Map();
  while (state.orderIndex < state.order.length) {
    const unit = state.units.find((entry) => entry.id === state.order[state.orderIndex] && entry.alive && entry.hp > 0);
    if (!unit) { state.orderIndex += 1; continue; }
    state.activeId = unit.id;
    unit.acted = false;
    unit.moved = false;
    unit.slowed = unit.pinned > 0;
    if (unit.pinned > 0) unit.pinned -= 1;
    if (unit.bleed > 0) {
      applyDamage(state, unit, 2, { source: 'bleed', trueDamage: true });
      unit.bleed -= 1;
      if (unit.hp <= 0) { if (checkOutcome(state)) return; state.orderIndex += 1; continue; }
    }
    if (unit.burn > 0) {
      applyDamage(state, unit, 3, { source: 'burn', trueDamage: true });
      unit.burn -= 1;
      if (unit.hp <= 0) { if (checkOutcome(state)) return; state.orderIndex += 1; continue; }
    } else if (state.terrain[unit.y]?.[unit.x]?.type === 'fire') {
      applyDamage(state, unit, 3, { source: 'burn', trueDamage: true });
      if (unit.hp <= 0) { if (checkOutcome(state)) return; state.orderIndex += 1; continue; }
    }
    const nextPhase = unit.faction === 'enemy' ? 'enemy' : 'player';
    if (state.phase !== nextPhase) announce(state, nextPhase === 'enemy' ? 'ASHEN LEGION' : 'YOUR MOVE');
    if (unit.faction === 'enemy') {
      state.phase = 'enemy';
      state.selectedId = null;
    } else {
      state.phase = 'player';
      state.selectedId = unit.id;
      state.reachable = pathCosts(unit, state.terrain, state.units).costs;
      state.mode = 'select';
    }
    return unit;
  }
  for (const scorch of state.scorched ?? []) {
    scorch.rounds -= 1;
    const tile = state.terrain[scorch.y]?.[scorch.x];
    if (scorch.rounds === 1 && tile?.type === 'fire' && tile.temporary) state.terrain[scorch.y][scorch.x] = { type: 'ash', ashRounds: 1 };
    else if (scorch.rounds <= 0 && tile?.type === 'ash' && tile.ashRounds) state.terrain[scorch.y][scorch.x] = { ...(scorch.previous ?? { type: 'grass', variant: 1 }) };
  }
  state.scorched = (state.scorched ?? []).filter((scorch) => scorch.rounds > 0);
  state.turnsTaken += 1;
  state.round += 1;
  for (const unit of state.units) if (unit.alive) {
    unit.acted = false;
    unit.moved = false;
    if (state.terrain[unit.y]?.[unit.x]?.type === 'fort') unit.hp = Math.min(unit.maxHp, unit.hp + 2);
  }
  state.order = buildInitiative(state.units);
  state.orderIndex = 0;
  announce(state, 'YOUR MOVE');
  return beginActivation(state);
}

export function finishActivation(state) {
  const actor = state.units.find((unit) => unit.id === state.activeId);
  if (actor) {
    actor.acted = true;
    actor.lostAlly = false;
  }
  state.orderIndex += 1;
  if (checkOutcome(state)) return;
  beginActivation(state);
}

export function announce(state, text) {
  state.banner = text;
  state.bannerTimer = 1.35;
  recordJournal(state, 'turn', text);
}

export function currentMap(state) { return getMap(state.mapIndex); }
export function currentObjective(state) { return OBJECTIVES[state.mapIndex]; }

export function checkOutcome(state) {
  if (state.screen !== 'battle') return false;
  const livingEnemies = state.units.filter((unit) => unit.faction === 'enemy' && unit.alive && unit.hp > 0);
  const livingHeroes = state.units.filter((unit) => unit.faction === 'ally' && unit.alive && unit.hp > 0);
  if (!livingHeroes.length) {
    state.outcome = 'defeat';
    state.screen = 'defeat';
    recordJournal(state, 'objective', 'The Banner Company is broken. Regroup and retry.');
    return true;
  }
  let won = false;
  if (state.mapIndex === 0) won = livingEnemies.length === 0;
  if (state.mapIndex === 1) {
    const bannerHolder = livingHeroes.find((unit) => state.terrain[unit.y]?.[unit.x]?.type === 'banner');
    state.objectiveProgress = bannerHolder ? state.objectiveProgress + 1 : 0;
    won = state.objectiveProgress >= 1;
  }
  if (state.mapIndex === 2) won = !livingEnemies.some((unit) => unit.className === 'Warlord');
  if (won) {
    state.outcome = 'victory';
    state.screen = 'victory';
    state.spoils = 35 + Math.max(0, 3 - state.turnsTaken) * 10 + livingHeroes.length * 4;
    state.stars = state.round <= 4 && livingHeroes.length >= 4 ? 3 : state.round <= 7 && livingHeroes.length >= 3 ? 2 : 1;
    state.campaignCleared = Math.max(state.campaignCleared, state.mapIndex + 1);
    recordVictory(state, livingHeroes);
    recordJournal(state, 'objective', `${currentObjective(state).goal} — victory with ${livingHeroes.length} standing.`);
    return true;
  }
  return false;
}

export function applyDamage(state, target, damage, options = {}) {
  if (!target?.alive || target.hp <= 0) return 0;
  if (target.shield > 0 && !options.trueDamage) {
    target.shield -= 1;
    addFloater(state, target.x, target.y, 'BLOCK', '#7CC8FF', 'shield');
    recordJournal(state, 'condition', `${target.className} blocks a hit with the shield wall.`, target.id);
    return 0;
  }
  const markedBonus = target.marked > 0 && !options.trueDamage ? 2 : 0;
  if (markedBonus) target.marked = 0;
  const actual = Math.max(0, Math.min(target.hp, Math.floor(damage + markedBonus)));
  target.hp -= actual;
  target.hitFlash = options.critical ? 0.32 : 0.2;
  if (options.burn) target.burn = Math.max(target.burn, options.burn);
  state.score.damage += target.faction === 'enemy' ? actual : 0;
  addFloater(state, target.x + (target.boss ? 1.6 : 0), target.y + (target.boss ? .6 : 0), `−${actual}`, options.critical ? '#FFD34D' : '#F2EEE6', 'damage');
  if (target.hp <= 0) {
    target.hp = 0;
    target.alive = false;
    for (const survivor of livingUnits(state, target.faction)) survivor.lostAlly = true;
    if (target.faction === 'enemy') state.score.kills += 1;
    state.particles.push({ x: target.x, y: target.y, kind: 'ash', age: 0, duration: 1.2 });
    recordJournal(state, 'damage', `${target.className} falls into ash.`, target.id);
  } else if (actual > 0) {
    recordJournal(state, 'damage', `${target.className} takes ${actual} damage${markedBonus ? ', including the Ash Mark' : ''}.`, target.id);
  }
  return actual;
}

export function addFloater(state, x, y, text, color, kind = 'note') {
  state.floaters.push({ x, y, text, color, kind, age: 0, duration: 1.15 });
}

export function findUnit(state, id) { return state.units.find((unit) => unit.id === id) ?? null; }
export function livingUnits(state, faction) { return state.units.filter((unit) => unit.alive && unit.hp > 0 && (!faction || unit.faction === faction)); }
export function makeUpgradeOptions(state) {
  const options = [
    { id: 'march', title: 'LONGER STRIDE', text: '+1 movement for every banner bearer', rarity: 'COMMON', apply: () => state.roster.forEach((unit) => { unit.move += 1; }) },
    { id: 'vitality', title: 'HARDENED LINE', text: '+2 maximum health to the whole company', rarity: 'RARE', apply: () => state.roster.forEach((unit) => { unit.maxHp += 2; unit.hp += 2; }) },
    { id: 'mastery', title: 'EMBER MASTERY', text: 'Abilities gain a stronger tier', rarity: 'EPIC', apply: () => state.roster.forEach((unit) => { unit.tier += 1; }) },
  ];
  return options;
}

export function chooseUpgrade(state, id) {
  const upgrade = makeUpgradeOptions(state).find((option) => option.id === id);
  if (!upgrade) return false;
  upgrade.apply();
  state.upgrades.push(id);
  state.upgradeChoice = id;
  state.pendingUpgrade = false;
  state.mapIndex += 1;
  state.screen = 'campaign';
  return true;
}

export function rosterUnitForClass(state, className) { return state.roster.find((unit) => unit.className === className) ?? null; }

