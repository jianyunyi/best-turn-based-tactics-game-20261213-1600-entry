import { COLORS } from './config.js';
import { addFloater, announce, applyDamage, checkOutcome, finishActivation, livingUnits } from './state.js';
import { blastCells, canAttack, damagePreview, footprint, lineTargets, manhattan, occupant, shoveLanding, tileAt } from './rules.js';
import { abilityName } from './units.js';
import { recordJournal } from './journal.js';

function makeShot(state, attacker, target, kind = 'arrow', color = '#F6F2E8') {
  state.effects.push({ kind, from: [attacker.x, attacker.y], to: [target.x, target.y], age: 0, duration: 0.38, color });
}

export function previewAgainst(state, attacker, target, ability = false) {
  if (!attacker || !target || target.faction === attacker.faction) return null;
  let options = {};
  if (ability && attacker.className === 'Ash Mage') options = { damageBonus: attacker.atk + 2 + (attacker.tier > 1 ? 2 : 0), base: 100 };
  if (ability && attacker.className === 'Ranger') options = { damageBonus: attacker.atk + 2 + (attacker.tier > 1 ? 2 : 0) };
  if (ability && attacker.className === 'Lancer') options = { damageBonus: 1 + (attacker.tier > 1 ? 2 : 0), bonus: 5, bonusLabel: 'Spear rush' };
  if (ability && attacker.className === 'Ranger') options.critChance = 0;
  const preview = damagePreview(attacker, target, state.terrain, { ...options, units: state.units });
  const landing = ability && attacker.className === 'Lancer' ? shoveLanding(attacker, target, state.terrain, state.units) : null;
  const counter = counterPreview(state, attacker, target, ability);
  return { target, ...preview, landing, counter, ability: ability ? abilityName(attacker) : 'Strike' };
}

function counterPreview(state, attacker, defender, ability) {
  const check = canAttack(defender, attacker, state.terrain);
  if (!check.ok) return { reason: check.reason.startsWith('Forest') ? 'blocked' : 'out of range' };
  if (ability || defender.boss) return { reason: 'no reaction' };
  const reply = damagePreview(defender, attacker, state.terrain, { units: state.units });
  return { chance: reply.chance, damage: attacker.shield ? 0 : reply.damage + (attacker.marked ? 2 : 0) };
}

function rollHit(state, attacker, target, options = {}) {
  const preview = damagePreview(attacker, target, state.terrain, { ...options, units: state.units });
  const roll = state.random() * 100;
  if (roll >= preview.chance) {
    addFloater(state, target.x, target.y, `MISS — ${preview.reasons[0]?.label.toLowerCase() ?? 'cover'}`, COLORS.red, 'miss');
    recordJournal(state, 'attack', `${attacker.className} misses ${target.className} — ${preview.reasons[0]?.label ?? 'the shot is deflected'}.`, attacker.id);
    return { hit: false, preview };
  }
  const critical = state.random() < preview.crit / 100;
  const damage = Math.max(1, Math.round(preview.damage * (critical ? 1.5 : 1)));
  applyDamage(state, target, damage, { critical, burn: options.burn });
  if (critical) { state.shake = 0.18; addFloater(state, target.x, target.y, 'CRIT ' + damage, COLORS.crit, 'crit'); }
  return { hit: true, preview, critical };
}

function strike(state, attacker, target) {
  const check = canAttack(attacker, target, state.terrain);
  if (!check.ok) { addFloater(state, attacker.x, attacker.y, check.reason.toUpperCase(), COLORS.red); return false; }
  makeShot(state, attacker, target, attacker.className === 'Ranger' ? 'arrow' : 'slash', '#F2EEE6');
  rollHit(state, attacker, target);
  if (target.alive && !counterPreview(state, attacker, target, false).reason) {
    makeShot(state, target, attacker, 'shot', COLORS.emberRed);
    rollHit(state, target, attacker, { critChance: 0 });
  }
  return true;
}

export function useAbility(state, actor, x, y) {
  if (!actor?.alive || actor.faction !== 'ally' || actor.acted) return false;
  const target = occupant(state.units, x, y);
  const aim = { x, y };
  const name = actor.className;
  if (name === 'Lancer') {
    if (!target || target.faction === actor.faction || manhattan(actor, aim) > 2 || (actor.x !== x && actor.y !== y)) return false;
    const line = lineTargets(actor, aim, state.units, 2);
    if (!line.length) return false;
    for (const foe of line) {
      makeShot(state, actor, foe, 'lunge', COLORS.gold);
      const result = rollHit(state, actor, foe, { damageBonus: 1 + (actor.tier > 1 ? 2 : 0), bonus: 5, bonusLabel: 'Spear rush' });
      if (result.hit && foe.id === target.id) {
        const landing = shoveLanding(actor, foe, state.terrain, state.units);
        if (landing.pushed) {
          const oldX = foe.x; const oldY = foe.y;
          foe.x = landing.x; foe.y = landing.y;
          state.effects.push({ kind: 'shove', from: [oldX, oldY], to: [landing.x, landing.y], age: 0, duration: 0.35, color: COLORS.gold });
          if (landing.bonus) applyDamage(state, foe, landing.bonus, { trueDamage: true });
          if (landing.terrain === 'fire') foe.burn = Math.max(foe.burn, 1);
          if (landing.terrain === 'fire' || landing.terrain === 'river') addFloater(state, landing.x, landing.y, `${landing.terrain.toUpperCase()} +${landing.bonus}`, COLORS.emberRed);
        }
      }
    }
    addFloater(state, actor.x, actor.y, 'SHOVE', COLORS.gold);
    recordJournal(state, 'ability', 'Shove pierces the line and drives its target back.', actor.id);
  } else if (name === 'Ranger') {
    if (!target || target.faction === actor.faction || !canAttack(actor, aim, state.terrain, { line: true }).ok) return false;
    const highBonus = tileAt(state.terrain, actor.x, actor.y).type === 'high' ? 1 : 0;
    const hits = lineTargets(actor, aim, state.units, actor.range + highBonus);
    if (!hits.length) return false;
    for (const enemy of hits) {
      makeShot(state, actor, enemy, 'arrow', '#EAF7FF');
      rollHit(state, actor, enemy, { damageBonus: actor.atk + 2 + (actor.tier > 1 ? 2 : 0), critChance: 0 });
    }
    state.effects.push({ kind: 'pierce', count: hits.length, from: [actor.x, actor.y], to: [hits[hits.length - 1].x, hits[hits.length - 1].y], age: 0, duration: 0.55, color: '#7CC8FF' });
    addFloater(state, actor.x, actor.y, `PIERCE ×${hits.length}`, COLORS.gold);
    recordJournal(state, 'ability', `Piercing Shot passes through ${hits.length} Legion unit${hits.length === 1 ? '' : 's'}.`, actor.id);
  } else if (name === 'Ash Mage') {
    if (state.round < actor.readyRound) return false;
    const rangeBonus = state.terrain[actor.y]?.[actor.x]?.type === 'high' ? 1 : 0;
    if (manhattan(actor, { x, y }) > actor.range + rangeBonus) return false;
    actor.readyRound = state.round + 2;
    const radius = actor.tier > 1 ? 2 : 1;
    const cells = blastCells(x, y, radius).filter(([cx, cy]) => cx >= 0 && cy >= 0 && cx < 14 && cy < 9);
    const victims = state.units.filter(unit => unit.alive && unit.faction !== actor.faction &&
      footprint(unit).some(([col, row]) => cells.some(([cx, cy]) => col === cx && row === cy)));
    for (const enemy of victims) {
      makeShot(state, actor, enemy, 'cinder', '#FF8A5C');
      rollHit(state, actor, enemy, { base: 100, damageBonus: actor.atk + 2 + (actor.tier > 1 ? 2 : 0), burn: 1 });
    }
    for (const [cx, cy] of cells) {
      const old = state.terrain[cy][cx];
      if (old.type === 'river' || old.type === 'fort' || old.type === 'banner') continue;
      state.terrain[cy][cx] = { type: 'fire', temporary: 1 };
      state.scorched ??= [];
      const existing = state.scorched.find(cell => cell.x === cx && cell.y === cy);
      if (existing) existing.rounds = 2;
      else state.scorched.push({ x: cx, y: cy, rounds: 2, previous: { ...old } });
    }
    state.effects.push({ kind: 'burst', x, y, age: 0, duration: 0.94 });
    state.shake = 0.32;
    addFloater(state, x, Math.max(0.6, y - 1.85), abilityName(actor).toUpperCase(), COLORS.ember, 'spell');
    recordJournal(state, 'ability', `Cinderburst ignites ${cells.length} tiles and strikes ${victims.length} foe${victims.length === 1 ? '' : 's'}.`, actor.id);
  } else if (name === 'Shieldbearer') {
    const allies = livingUnits(state, 'ally').filter((unit) => manhattan(actor, unit) <= 1);
    if (!allies.length) return false;
    for (const ally of allies) {
      ally.shield = Math.max(ally.shield, 1 + (actor.tier > 1 ? 1 : 0));
      state.effects.push({ kind: 'ward', x: ally.x, y: ally.y, age: 0, duration: 0.75 });
    }
    addFloater(state, actor.x, actor.y, 'BULWARK', COLORS.moveEdge);
    recordJournal(state, 'ability', `Bulwark shields ${allies.length} nearby allies.`, actor.id);
  } else if (name === 'Field Medic') {
    if (!target || target.faction !== 'ally' || manhattan(actor, target) > 2) return false;
    const wasBurning = target.burn > 0;
    target.hp = Math.min(target.maxHp, target.hp + 7 + (actor.tier > 1 ? 2 : 0));
    target.burn = 0;
    addFloater(state, target.x, target.y, wasBurning ? '+MEND · CLEAN' : '+MEND', COLORS.green, 'heal');
    state.effects.push({ kind: 'heal', from: [actor.x, actor.y], to: [target.x, target.y], age: 0, duration: 0.5, color: COLORS.green });
    recordJournal(state, 'ability', `Mend restores ${target.className} and clears harmful status.`, actor.id);
  } else return false;
  if (name === 'Ranger' || name === 'Lancer') state.shake = Math.max(state.shake, .13);
  actor.acted = true;
  state.undoMove = null;
  state.mode = 'select';
  if (checkOutcome(state)) return true;
  finishActivation(state);
  return true;
}

export function basicAttack(state, actor, target) {
  if (!actor || actor.acted || !target || target.faction === actor.faction) return false;
  if (!strike(state, actor, target)) return false;
  actor.acted = true;
  state.undoMove = null;
  state.mode = 'select';
  if (!checkOutcome(state)) finishActivation(state);
  return true;
}

export function telegraphInfo(state) {
  const boss = state.units.find((unit) => unit.className === 'Warlord' && unit.alive);
  return boss?.telegraph ? { x: boss.telegraph[0], y: boss.telegraph[1] } : null;
}

