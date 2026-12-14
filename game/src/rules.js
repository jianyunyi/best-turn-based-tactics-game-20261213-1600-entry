export const CARDINALS = Object.freeze([[1, 0], [-1, 0], [0, 1], [0, -1]]);
export const tileAt = (terrain, x, y) => terrain[y]?.[x] ?? { type: 'void' };
export const inside = (x, y, cols = 14, rows = 9) => x >= 0 && y >= 0 && x < cols && y < rows;
export const manhattan = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
export const footprint = unit => unit.boss
  ? [[unit.x, unit.y], [unit.x + 1, unit.y], [unit.x, unit.y + 1], [unit.x + 1, unit.y + 1]]
  : [[unit.x, unit.y]];
export const occupant = (units, x, y) => units.find(unit => unit.alive && footprint(unit).some(([col, row]) => col === x && row === y));
export const enraged = unit => unit.boss && unit.alive && unit.hp * 2 < unit.maxHp;
export const blastCells = (x, y, radius) => [...crossCells(x, y, radius), [x-1,y-1], [x+1,y-1], [x-1,y+1], [x+1,y+1]];

export function movementCost(tile) {
  if (!tile || tile.type === 'void') return Infinity;
  if (tile.type === 'river') return 2;
  if (tile.type === 'forest') return 1;
  if (tile.type === 'ash') return 2;
  return 1;
}

export function pathCosts(unit, terrain, units = [], maxCost = unit.move - Number(!!unit.slowed)) {
  const blocked = new Set(units.filter(other => other.alive && other.id !== unit.id).flatMap(footprint).map(cell => cell.join(',')));
  const costs = new Map([[`${unit.x},${unit.y}`, 0]]);
  const paths = new Map([[`${unit.x},${unit.y}`, [[unit.x, unit.y]]]]);
  const pending = [{ x: unit.x, y: unit.y, cost: 0 }];
  while (pending.length) {
    pending.sort((a, b) => a.cost - b.cost);
    const current = pending.shift();
    const key = `${current.x},${current.y}`;
    if (current.cost !== costs.get(key)) continue;
    for (const [dx, dy] of CARDINALS) {
      const x = current.x + dx;
      const y = current.y + dy;
      const nextKey = `${x},${y}`;
      if (!inside(x, y, terrain[0]?.length ?? 14, terrain.length) || blocked.has(nextKey)) continue;
      const cost = current.cost + movementCost(tileAt(terrain, x, y));
      if (cost > maxCost || cost >= (costs.get(nextKey) ?? Infinity)) continue;
      costs.set(nextKey, cost);
      paths.set(nextKey, [...paths.get(key), [x, y]]);
      pending.push({ x, y, cost });
    }
  }
  costs.delete(`${unit.x},${unit.y}`);
  paths.delete(`${unit.x},${unit.y}`);
  return { costs, paths };
}

export function lineOfSight(a, b, terrain) {
  let x0 = a.x;
  let y0 = a.y;
  const x1 = b.x;
  const y1 = b.y;
  const dx = Math.abs(x1 - x0);
  const sx = x0 < x1 ? 1 : -1;
  const dy = -Math.abs(y1 - y0);
  const sy = y0 < y1 ? 1 : -1;
  let error = dx + dy;
  while (x0 !== x1 || y0 !== y1) {
    const twice = 2 * error;
    if (twice >= dy) { error += dy; x0 += sx; }
    if (twice <= dx) { error += dx; y0 += sy; }
    if (x0 === x1 && y0 === y1) break;
    if (tileAt(terrain, x0, y0).type === 'forest') return false;
  }
  return true;
}

export const shaken = unit => unit.hp < unit.maxHp * .3 || !!unit.lostAlly;

export function flanking(attacker, target, units = []) {
  const width = target.boss ? 2 : 1;
  return footprint(attacker).some(([col, row]) => CARDINALS.some(([dx, dy]) => {
    if (!occupant([target], col + dx, row + dy)) return false;
    const ally = occupant(units, col + dx * (width + 1), row + dy * (width + 1));
    return ally && ally.id !== attacker.id && ally.faction === attacker.faction;
  }));
}

export function hitChance(attacker, target, terrain, options = {}) {
  let chance = options.base ?? 75;
  const targetTile = tileAt(terrain, target.x, target.y);
  const attackerTile = tileAt(terrain, attacker.x, attacker.y);
  const reasons = [];
  const flank = flanking(attacker, target, options.units);
  if (flank) {
    chance += 15;
    reasons.push({ label: 'FLANK · +2 DMG', value: 15 });
  }
  if (shaken(attacker)) {
    chance -= 10;
    reasons.push({ label: attacker.hp < attacker.maxHp * .3 ? 'SHAKEN · low HP' : 'SHAKEN · loss', value: -10 });
  }
  if (targetTile.type === 'forest' || targetTile.type === 'fort') {
    chance -= 25;
    reasons.push({ label: targetTile.type === 'forest' ? 'Forest cover' : 'Fort cover', value: -25 });
  }
  if (attackerTile.type === 'high') {
    chance += 10;
    reasons.push({ label: 'High ground', value: 10 });
  }
  if (targetTile.type === 'river' || attackerTile.type === 'river') {
    chance -= 10;
    reasons.push({ label: 'River footing', value: -10 });
  }
  if (target.shield > 0) {
    chance -= 15;
    reasons.push({ label: 'Shield wall', value: -15 });
  }
  if (options.bonus) {
    chance += options.bonus;
    reasons.push({ label: options.bonusLabel ?? 'Aim bonus', value: options.bonus });
  }
  return { chance: Math.max(20, Math.min(95, chance)), reasons, flank };
}

export function damagePreview(attacker, target, terrain, options = {}) {
  const hit = hitChance(attacker, target, terrain, options);
  const damage = Math.max(1, attacker.atk + (options.damageBonus ?? 0) + (hit.flank ? 2 : 0) - (target.shield > 0 ? 1 : 0));
  const critical = options.critChance ?? 10;
  return { ...hit, damage, crit: critical, expected: Math.round(damage * (hit.chance / 100) * (1 + critical / 100)) };
}

export function canAttack(attacker, target, terrain, options = {}) {
  if (target.boss) {
    const checks = footprint(target).map(([x, y]) => canAttack(attacker, { x, y }, terrain, options));
    return checks.find(check => check.ok) ?? checks[0];
  }
  const distance = manhattan(attacker, target);
  const highBonus = tileAt(terrain, attacker.x, attacker.y).type === 'high' ? 1 : 0;
  const maxRange = (options.range ?? attacker.range) + highBonus;
  const aligned = attacker.x === target.x || attacker.y === target.y;
  if (distance > maxRange || distance === 0) return { ok: false, reason: 'Out of range' };
  if (options.line && !aligned) return { ok: false, reason: 'Line required' };
  if (attacker.className !== 'Lancer' && !lineOfSight(attacker, target, terrain)) return { ok: false, reason: 'Forest blocks line of sight' };
  return { ok: true, range: maxRange };
}

export function enemyThreats(terrain, units) {
  const cells = new Set();
  for (const enemy of units.filter(unit => unit.alive && unit.faction === 'enemy')) {
    if (enemy.boss) {
      if (enemy.telegraph) for (const cell of crossCells(...enemy.telegraph)) {
        if (inside(...cell, terrain[0].length, terrain.length)) cells.add(cell.join(','));
      }
      continue;
    }
    const origins = pathCosts(enemy, terrain, units).costs;
    origins.set([enemy.x, enemy.y].join(','), 0);
    for (const key of origins.keys()) {
      const [x, y] = key.split(',').map(Number);
      const origin = { ...enemy, x, y };
      const reach = enemy.className === 'Brute' ? 2 : enemy.range + 1;
      for (let row = Math.max(0, y - reach); row <= Math.min(terrain.length - 1, y + reach); row++) {
        for (let col = Math.max(0, x - reach); col <= Math.min(terrain[0].length - 1, x + reach); col++) {
          if (enemy.className === 'Brute' ? manhattan(origin, { x: col, y: row }) > 2 : !canAttack(origin, { x: col, y: row }, terrain).ok) continue;
          const area = enemy.className === 'Brute' ? crossCells(col, row) : [[col, row]];
          for (const cell of area) if (inside(...cell, terrain[0].length, terrain.length)) cells.add(cell.join(','));
        }
      }
    }
  }
  return cells;
}

export function shoveLanding(attacker, target, terrain, units) {
  const dx = Math.sign(target.x - attacker.x);
  const dy = Math.sign(target.y - attacker.y);
  const x = target.x + dx;
  const y = target.y + dy;
  const occupied = target.boss || occupant(units, x, y);
  if (!inside(x, y, terrain[0]?.length ?? 14, terrain.length) || occupied) return { x: target.x, y: target.y, pushed: false, bonus: 0 };
  const type = tileAt(terrain, x, y).type;
  return { x, y, pushed: true, bonus: type === 'fire' ? 4 : type === 'river' ? 2 : 0, terrain: type };
}

export function crossCells(x, y, radius = 1) {
  const cells = [];
  for (let offset = -radius; offset <= radius; offset += 1) {
    cells.push([x + offset, y]);
    if (offset !== 0) cells.push([x, y + offset]);
  }
  return cells;
}

export function unitsInCross(units, x, y, radius = 1) {
  const cells = new Set(crossCells(x, y, radius).map(([cx, cy]) => `${cx},${cy}`));
  return units.filter((unit) => unit.alive && cells.has(`${unit.x},${unit.y}`));
}

export function lineTargets(attacker, target, units, maxRange) {
  const dx = Math.sign(target.x - attacker.x);
  const dy = Math.sign(target.y - attacker.y);
  if (dx !== 0 && dy !== 0) return [];
  return units.filter((unit) => unit.alive && unit.faction !== attacker.faction &&
    footprint(unit).some(([x, y]) =>
      (dx && y === attacker.y && Math.sign(x - attacker.x) === dx && Math.abs(x - attacker.x) <= maxRange) ||
      (dy && x === attacker.x && Math.sign(y - attacker.y) === dy && Math.abs(y - attacker.y) <= maxRange)))
    .sort((first, second) => manhattan(attacker, first) - manhattan(attacker, second));
}
