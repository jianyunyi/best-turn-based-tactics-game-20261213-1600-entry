import { createGame, campaignStart, startBattle, checkOutcome, chooseUpgrade, applyDamage, livingUnits } from './state.js';
import { previewAgainst, useAbility } from './combat.js';
import { takeEnemyTurn } from './ai.js';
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
    startBattle(state, 0);
    for (const enemy of livingUnits(state, 'enemy')) applyDamage(state, enemy, enemy.hp);
    state.turnsTaken = 2; state.round = 3;
    checkOutcome(state);
    chooseUpgrade(state, 'vitality');
    return state;
  }
  if (name === 'victory') {
    startBattle(state, 2);
    for (const enemy of livingUnits(state, 'enemy')) applyDamage(state, enemy, enemy.hp);
    const heroes = livingUnits(state, 'ally');
    heroes.forEach((unit, index) => { unit.hp = Math.max(1, unit.maxHp - index * 2); unit.x = 2 + index * 2; unit.y = 5 + index % 2; });
    state.turnsTaken = 3;
    state.round = 4;
    checkOutcome(state);
    state.banner = null;
    return state;
  }
  const cover = name === 'cover';
  startBattle(state, cover ? 1 : 2);
  state.round = cover ? 3 : 4;
  const actor = state.units.find(unit => unit.id === (cover ? 'hero-2' : 'hero-1'));
  const target = state.units.find(unit => unit.id === (cover ? 'foe-1-1' : 'foe-2-4'));
  if (cover) {
    assignPositions(state, [
      ['hero-0',4,4],['hero-1',5,2],['hero-2',6,5],['hero-3',4,6],['hero-4',2,4],
      ['foe-1-0',8,3],['foe-1-1',9,4],['foe-1-2',11,3],['foe-1-3',10,5],['foe-1-4',11,7],
    ]);
    target.hp = 14;
    const features = {
      grass: [[6,5],[9,5]], fire: [[9,6]],
      river: [[7,0],[7,1],[7,2],[7,3],[7,4],[7,5],[7,6],[7,7],[6,7],[6,8]],
      forest: [[1,5],[1,6],[3,7],[4,7],[10,1],[11,1],[12,2],[12,5],[12,6],[9,7]],
      high: [[3,3],[11,2],[11,3],[10,6]], fort: [[9,4]], ash: [[8,6],[8,7]],
    };
    for (const [type,cells] of Object.entries(features)) {
      for (const [x,y] of cells) state.terrain[y][x] = { type };
    }
  } else {
    assignPositions(state, [
      ['hero-0',9,4],['hero-1',6,4],['hero-2',4,3],['hero-3',4,5],['hero-4',5,6],
      ['foe-2-0',11,4],['foe-2-1',12,2],['foe-2-2',11,6],['foe-2-3',3,2],['foe-2-4',7,4],
    ]);
    target.hp = Math.floor(target.maxHp*.48);
    state.activeId = target.id;
    state.order = [target.id,actor.id,...state.order.filter(id => id !== actor.id && id !== target.id)];
    takeEnemyTurn(state);
    state.terrain[actor.y][actor.x] = { type: 'high' };
  }
  state.order = [actor.id,...state.order.filter(id => id !== actor.id)];
  state.orderIndex = 0; state.activeId = actor.id; state.selectedId = actor.id;
  state.phase = 'player'; state.mode = cover ? 'ability' : 'select';
  state.hovered = { x: target.x, y: target.y };
  state.preview = previewAgainst(state, actor, target, true);
  actor.move = 2;
  state.reachable = pathCosts(actor, state.terrain, state.units).costs;
  const impact = { ...state, terrain: structuredClone(state.terrain), units: structuredClone(state.units), order: [...state.order], floaters: [], effects: [], particles: [] };
  useAbility(impact, impact.units.find(unit => unit.id === actor.id), target.x, target.y);
  state.effects = impact.effects;
  state.floaters = impact.floaters;
  if (cover) {
    const critical = impact.floaters.find(item => item.kind === 'crit' && item.x === target.x && item.y === target.y);
    const hit = critical && impact.floaters.find(item => item.kind === 'damage' && item.x === critical.x && item.y === critical.y);
    if (hit) {
      state.coverCrit = critical.text;
      state.knockouts = impact.units.filter(unit => !unit.alive && unit.faction === 'enemy');
      state.floaters = [];
    }
  }
  state.particles = impact.particles;
  for (const effect of state.effects) effect.age = Math.min(.33, effect.duration*.65);
  for (const floater of state.floaters) {
    floater.age = .25;
    if (!cover && floater.kind === 'note') floater.y -= 1.1;
    if (!cover && floater.kind === 'damage' && floater.x < target.x + 2) {
      floater.x = target.x + .5;
      floater.y = target.y - 1;
    }
  }
  state.banner = null; state.bannerTimer = 0;
  return state;
}
