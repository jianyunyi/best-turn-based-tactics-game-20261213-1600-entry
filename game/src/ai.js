import { canAttack, damagePreview, enraged, manhattan, pathCosts, tileAt } from './rules.js';
import { applyDamage, addFloater, finishActivation, livingUnits } from './state.js';
import { recordJournal } from './journal.js';

function nearestTarget(enemy, heroes) {
  return heroes.slice().sort((a, b) => targetScore(enemy, a) - targetScore(enemy, b))[0];
}

function targetScore(enemy, hero) {
  const distance = manhattan(enemy, hero);
  const injury = 1 - hero.hp / hero.maxHp;
  const medicPriority = hero.className === 'Field Medic' ? 0.9 : 0;
  const bannerPriority = hero.className === 'Shieldbearer' ? 0.15 : 0;
  const bossThreat = enemy.className === 'Warlord' && hero.className === 'Ash Mage' ? 0.35 : 0;
  return distance * 0.55 + (1 - injury) * 2.6 - medicPriority - bannerPriority - bossThreat;
}

function chooseSlamCenter(boss, heroes) {
  let best = heroes[0];
  let bestScore = -Infinity;
  for (const candidate of heroes) {
    const cluster = heroes.filter((hero) => manhattan(hero, candidate) <= 1);
    const wounded = cluster.reduce((total, hero) => total + (1 - hero.hp / hero.maxHp), 0);
    const score = cluster.length * 3 + wounded + (3 - Math.min(3, manhattan(boss, candidate))) * 0.15;
    if (score > bestScore) { best = candidate; bestScore = score; }
  }
  return best;
}

function choosePosition(state, enemy, target) {
  const { costs, paths } = pathCosts(enemy, state.terrain, state.units, enemy.move - (enemy.slowed ? 1 : 0));
  let best = { x: enemy.x, y: enemy.y, score: Infinity, path: [] };
  for (const [key, cost] of costs) {
    const [x, y] = key.split(',').map(Number);
    const candidate = { x, y };
    const distance = manhattan(candidate, target);
    const terrain = tileAt(state.terrain, x, y).type;
    const idealDistance = enemy.range > 1 ? Math.min(enemy.range - 1, 3) : 1;
    const rangeFit = Math.abs(distance - idealDistance) * 0.72;
    const cover = terrain === 'forest' || terrain === 'fort' ? -0.9 : 0;
    const elevation = terrain === 'high' ? -0.6 : 0;
    const danger = heroesThreaten(state, candidate, enemy) ? 1.8 : 0;
    const score = distance * 0.38 + rangeFit + cost * 0.13 + cover + elevation + danger;
    if (score < best.score) best = { ...candidate, score, path: paths.get(key) };
  }
  return best;
}

function heroesThreaten(state, position, enemy) {
  return livingUnits(state, 'ally').some((hero) => {
    const rangeBonus = tileAt(state.terrain, hero.x, hero.y).type === 'high' ? 1 : 0;
    const distance = Math.abs(hero.x - position.x) + Math.abs(hero.y - position.y);
    return distance <= hero.range + rangeBonus && (hero.x === position.x || hero.y === position.y || hero.range <= 2);
  });
}

function attack(state, enemy, target) {
  const preview = damagePreview(enemy, target, state.terrain, { units: state.units });
  const hit = state.random() * 100 < preview.chance;
  state.effects.push({ kind: 'shot', from: [enemy.x, enemy.y], to: [target.x, target.y], age: 0, duration: 0.42, color: '#FF7A3D' });
  if (hit) applyDamage(state, target, preview.damage, { critical: state.random() < 0.1 });
  else addFloater(state, target.x, target.y, 'MISS — cover', '#FF6B5A', 'miss');
}

function enemyTechnique(state, enemy, target) {
  const distance = manhattan(enemy, target);
  if (enemy.className === 'Brute' && distance <= 2) {
    state.effects.push({ kind: 'slam', x: target.x, y: target.y, age: 0, duration: 0.72 });
    state.shake = 0.14;
    const struck = livingUnits(state, 'ally').filter((hero) => manhattan(hero, target) <= 1);
    for (const hero of struck) applyDamage(state, hero, 4, { trueDamage: false });
    addFloater(state, target.x, target.y, 'CRUSH', '#FF7A3D', 'warning');
    return true;
  }
  const check = canAttack(enemy, target, state.terrain);
  if (!check.ok) return false;
  if (enemy.className === 'Hexer') {
    target.marked = 1;
    addFloater(state, target.x, target.y, 'ASH MARK', '#C28BFF', 'warning');
    state.effects.push({ kind: 'telegraph', x: target.x, y: target.y, age: 0, duration: 0.75 });
    recordJournal(state, 'condition', `${target.className} is Ash Marked. The next hit will bite deeper.`, enemy.id);
    return true;
  }
  if (enemy.className === 'Raider') {
    attack(state, enemy, target);
    if (target.alive) {
      target.bleed = Math.max(target.bleed, 1);
      addFloater(state, target.x, target.y, 'BLEED', '#FF6B5A', 'warning');
      recordJournal(state, 'condition', `${target.className} is bleeding after the Raider's strike.`, enemy.id);
    }
    return true;
  }
  if (enemy.className === 'Arbalist') {
    attack(state, enemy, target);
    if (target.alive) {
      target.pinned = Math.max(target.pinned, 1);
      addFloater(state, target.x, target.y, 'PINNED', '#FF6B5A', 'warning');
      recordJournal(state, 'condition', `${target.className} is pinned and will lose movement.`, enemy.id);
    }
    return true;
  }
  return false;
}

function bossAction(state, boss, heroes) {
  if (boss.telegraph) {
    const [x, y] = boss.telegraph;
    state.effects.push({ kind: 'slam', x, y, age: 0, duration: 0.8 });
    state.shake = 0.35;
    for (const hero of heroes) if (manhattan(hero, { x, y }) <= 1) applyDamage(state, hero, enraged(boss) ? 15 : 10);
    boss.telegraph = null;
    return true;
  }
  if (state.round % 3 !== 1) return true;
  const target = chooseSlamCenter(boss, heroes);
  boss.telegraph = [target.x, target.y];
  addFloater(state, target.x, target.y, 'SLAM INCOMING', '#FFD34D', 'warning');
  state.effects.push({ kind: 'telegraph', x: target.x, y: target.y, age: 0, duration: 1.2 });
  recordJournal(state, 'warning', 'The Ashen Warlord marks its next slam tile.', boss.id);
  return true;
}

export function takeEnemyTurn(state) {
  const enemy = state.units.find((unit) => unit.id === state.activeId);
  if (!enemy || enemy.faction !== 'enemy' || !enemy.alive || state.screen !== 'battle') return false;
  const heroes = livingUnits(state, 'ally');
  if (!heroes.length) return false;
  if (enemy.className === 'Warlord' && bossAction(state, enemy, heroes)) {
    finishActivation(state);
    return true;
  }
  let target = nearestTarget(enemy, heroes);
  let attackCheck = canAttack(enemy, target, state.terrain);
  if (!attackCheck.ok && !enemy.moved) {
    const destination = choosePosition(state, enemy, target);
    if (destination.path?.length) {
      const old = [enemy.x, enemy.y];
      [enemy.x, enemy.y] = destination.path[destination.path.length - 1];
      enemy.moved = true;
      state.effects.push({ kind: 'move', from: old, to: [enemy.x, enemy.y], age: 0, duration: 0.3, color: '#FF7A3D' });
    }
    target = nearestTarget(enemy, heroes);
    attackCheck = canAttack(enemy, target, state.terrain);
  }
  if (attackCheck.ok && !enemyTechnique(state, enemy, target)) attack(state, enemy, target);
  finishActivation(state);
  return true;
}

