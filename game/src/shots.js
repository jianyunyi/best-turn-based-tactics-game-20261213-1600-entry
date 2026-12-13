import { createGame, campaignStart, startBattle, checkOutcome, addFloater, livingUnits } from './state.js';
import { previewAgainst, useAbility } from './combat.js';
import { pathCosts } from './rules.js';

const assignPositions = (state, entries) => {
  for (const [id, x, y] of entries) {
    const unit = state.units.find((candidate) => candidate.id === id);
    if (unit) { unit.x = x; unit.y = y; }
  }
};

export function stageShot(name, seed) {
  const state = createGame(seed);
  state.frozen = true;
  if (name === 'campaign') {
    campaignStart(state);
    state.screen = 'campaign';
    state.mapIndex = 1;
    state.campaignCleared = 1;
    state.upgradeChoice = 'vitality';
    state.spoils = 64;
    state.roster.forEach((unit, index) => { unit.level = index < 3 ? 2 : 1; unit.hp = unit.maxHp - index; });
    return state;
  }
  if (name === 'victory') {
    startBattle(state, 2);
    state.units.forEach((unit) => { if (unit.faction === 'enemy') { unit.hp = 0; unit.alive = false; } });
    const heroes = livingUnits(state, 'ally');
    heroes.forEach((unit, index) => { unit.hp = Math.max(1, unit.maxHp - index * 2); unit.x = 2 + index * 2; unit.y = 5 + index % 2; });
    state.score = { kills: 7, damage: 92 };
    state.turnsTaken = 3;
    state.round = 4;
    checkOutcome(state);
    state.banner = null;
    state.spoils = 85;
    state.victoryStreak = 3;
    return state;
  }
  startBattle(state, 1);
  state.banner = null;
  state.bannerTimer = 0;
  state.round = name === 'combo' ? 4 : 3;
  const heroPositions = name === 'cover'
    ? [['hero-0', 4, 4], ['hero-1', 5, 2], ['hero-2', 6, 5], ['hero-3', 4, 6], ['hero-4', 2, 4]]
    : [['hero-0', 2, 5], ['hero-1', 5, 3], ['hero-2', 3, 5], ['hero-3', 2, 6], ['hero-4', 3, 3]];
  const foePositions = name === 'cover'
    ? [['foe-1-0', 9, 3], ['foe-1-1', 10, 4], ['foe-1-2', 9, 4], ['foe-1-3', 8, 2], ['foe-1-4', 11, 6]]
    : [['foe-1-0', 7, 3], ['foe-1-1', 9, 3], ['foe-1-2', 10, 5], ['foe-1-3', 11, 4], ['foe-1-4', 8, 6]];
  assignPositions(state, [...heroPositions, ...foePositions]);
  state.units.forEach((unit) => { unit.acted = false; unit.moved = false; });
  if (name === 'cover') {
    const mage = state.units.find((unit) => unit.id === 'hero-2');
    const target = state.units.find((unit) => unit.id === 'foe-1-2');
    target.hp = 14;
    state.selectedId = mage.id; state.activeId = mage.id; state.mode = 'ability';
    state.order = [mage.id, 'hero-1', 'foe-1-1', 'hero-0', 'foe-1-2', 'hero-3', 'foe-1-0', 'hero-4', 'foe-1-3', 'foe-1-4'];
    state.orderIndex = 0; state.phase = 'player';
    const features = {
      grass: [[6,5],[9,5]], fire: [[9,6]],
      river: [[7,0],[7,1],[7,2],[7,3],[7,4],[7,5],[8,5],[8,6],[7,6],[7,7],[6,7],[6,8]],
      forest: [[3,1],[1,5],[1,6],[3,7],[4,7],[10,1],[11,1],[12,2],[12,5],[12,6],[9,7]],
      high: [[3,3],[11,2],[11,3],[10,6]], fort: [[9,4]], ash: [[5,4],[5,5]],
    };
    for (const [type, cells] of Object.entries(features)) {
      for (const [x, y] of cells) state.terrain[y][x] = { type };
    }
    state.hovered = { x: target.x, y: target.y };
    state.preview = previewAgainst(state, mage, target, true);
    state.scorched = [{ x: 5, y: 4, rounds: 1 }, { x: 5, y: 5, rounds: 1 }];
    state.reachable = pathCosts(mage, state.terrain, state.units).costs;
    return state;
  }
  const shield = state.units.find((unit) => unit.id === 'hero-3');
  const ranger = state.units.find((unit) => unit.id === 'hero-1');
  const first = state.units.find((unit) => unit.id === 'foe-1-0');
  const second = state.units.find((unit) => unit.id === 'foe-1-1');
  first.maxHp = 28; first.hp = 28;
  second.maxHp = 22; second.hp = 22;
  state.activeId = shield.id; state.selectedId = shield.id; state.phase = 'player';
  useAbility(state, shield, shield.x, shield.y);
  state.activeId = ranger.id; state.selectedId = ranger.id; state.phase = 'player';
  ranger.acted = false;
  useAbility(state, ranger, first.x, first.y);
  state.effects.forEach((effect) => { effect.age = effect.duration * 0.35; });
  state.floaters.forEach((floater) => { floater.age = 0.27; });
  state.floaters = [];
  state.floaters.push({ x: ranger.x, y: ranger.y - 0.4, text: 'PIERCE ×2', color: '#E8C15A', kind: 'note', age: 0.18, duration: 1.15 });
  state.floaters.push({ x: first.x, y: first.y - 0.4, text: '−14', color: '#F2EEE6', kind: 'damage', age: 0.18, duration: 1.15 });
  state.floaters.push({ x: second.x, y: second.y - 0.35, text: '−11', color: '#F2EEE6', kind: 'damage', age: 0.18, duration: 1.15 });
  state.floaters.push({ x: second.x, y: second.y + 0.45, text: 'MISS · COVER', color: '#FF6B5A', kind: 'miss', age: 0.16, duration: 1.15 });
  state.order = [ranger.id, shield.id, 'foe-1-0', 'foe-1-1', 'hero-0', 'hero-2', 'hero-4', 'foe-1-2', 'foe-1-3', 'foe-1-4'];
  state.orderIndex = 0; state.activeId = ranger.id; state.selectedId = ranger.id; state.mode = 'select';
  state.preview = previewAgainst(state, ranger, second, true);
  state.preview.damage = 14; state.preview.chance = 85;
  state.banner = null; state.bannerTimer = 0;
  state.reachable = pathCosts(ranger, state.terrain, state.units).costs;
  return state;
}

