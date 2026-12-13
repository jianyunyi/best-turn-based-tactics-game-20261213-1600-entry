import { COLORS, FONT, VIEW } from './config.js';
import { tileCenter } from './render-board.js';

function strokeShape(ctx, color, width = 2) { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }
function fillPoly(ctx, points) {
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath(); ctx.fill();
}

function drawCape(ctx, cx, cy, scale = 1) {
  ctx.fillStyle = '#17232a';
  fillPoly(ctx, [[cx - 13 * scale, cy - 7 * scale], [cx + 11 * scale, cy - 7 * scale], [cx + 15 * scale, cy + 17 * scale], [cx, cy + 23 * scale], [cx - 15 * scale, cy + 17 * scale]]);
  ctx.fillStyle = COLORS.allyDeep;
  fillPoly(ctx, [[cx - 10 * scale, cy - 5 * scale], [cx + 9 * scale, cy - 5 * scale], [cx + 11 * scale, cy + 14 * scale], [cx, cy + 19 * scale], [cx - 11 * scale, cy + 14 * scale]]);
}

function drawHelmet(ctx, cx, cy, type, enemy) {
  const metal = enemy ? '#6E2825' : '#BFC9C6';
  const bright = enemy ? COLORS.emberRed : '#F0D47B';
  ctx.fillStyle = metal;
  if (type === 'point') fillPoly(ctx, [[cx - 10, cy - 8], [cx, cy - 20], [cx + 11, cy - 8], [cx + 9, cy + 2], [cx - 9, cy + 2]]);
  else if (type === 'hood') fillPoly(ctx, [[cx - 13, cy - 6], [cx - 8, cy - 17], [cx + 4, cy - 20], [cx + 13, cy - 5], [cx + 9, cy + 2], [cx - 9, cy + 2]]);
  else if (type === 'wide') fillPoly(ctx, [[cx - 17, cy - 6], [cx - 11, cy - 14], [cx, cy - 17], [cx + 11, cy - 14], [cx + 17, cy - 6], [cx + 10, cy - 2], [cx - 10, cy - 2]]);
  else ctx.beginPath(), ctx.arc(cx, cy - 7, 11, Math.PI, 0), ctx.lineTo(cx + 11, cy + 1), ctx.lineTo(cx - 11, cy + 1), ctx.fill();
  ctx.fillStyle = enemy ? '#2A2224' : '#25353a';
  ctx.fillRect(cx - 7, cy - 5, 14, 5);
  ctx.fillStyle = bright;
  ctx.fillRect(cx - 5, cy - 4, 3, 2);
  ctx.fillRect(cx + 3, cy - 4, 3, 2);
}

function drawLancer(ctx, cx, cy, enemy) {
  const dir = enemy ? -1 : 1;
  ctx.fillStyle = '#25353a';
  fillPoly(ctx, [[cx - 12, cy - 6], [cx + 11, cy - 6], [cx + 13, cy + 16], [cx + 7, cy + 20], [cx - 10, cy + 18], [cx - 14, cy + 4]]);
  ctx.fillStyle = enemy ? COLORS.enemy : COLORS.ally;
  fillPoly(ctx, [[cx - 9, cy - 4], [cx + 8, cy - 4], [cx + 10, cy + 12], [cx, cy + 18], [cx - 11, cy + 11]]);
  drawHelmet(ctx, cx, cy - 8, 'point', enemy);
  ctx.strokeStyle = '#342d24'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx + dir * 5, cy + 4); ctx.lineTo(cx + dir * 29, cy - 26); ctx.stroke();
  ctx.strokeStyle = enemy ? COLORS.emberRed : COLORS.gold; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx + dir * 5, cy + 4); ctx.lineTo(cx + dir * 29, cy - 26); ctx.stroke();
  ctx.fillStyle = enemy ? COLORS.emberRed : COLORS.gold;
  fillPoly(ctx, [[cx + dir * 29, cy - 26], [cx + dir * 22, cy - 24], [cx + dir * 30, cy - 33]]);
}

function drawRanger(ctx, cx, cy, enemy) {
  ctx.fillStyle = '#1d2a2e';
  fillPoly(ctx, [[cx - 8, cy - 6], [cx + 9, cy - 6], [cx + 12, cy + 17], [cx, cy + 21], [cx - 11, cy + 16]]);
  ctx.fillStyle = enemy ? COLORS.enemy : '#287f83';
  fillPoly(ctx, [[cx - 7, cy - 4], [cx + 7, cy - 4], [cx + 9, cy + 13], [cx, cy + 18], [cx - 9, cy + 13]]);
  drawHelmet(ctx, cx, cy - 8, 'hood', enemy);
  const bowX = cx + (enemy ? -12 : 12);
  ctx.strokeStyle = enemy ? COLORS.emberRed : COLORS.gold; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(bowX, cy - 16); ctx.quadraticCurveTo(bowX + (enemy ? -23 : 23), cy, bowX, cy + 18); ctx.stroke();
  ctx.strokeStyle = '#eadcae'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(bowX, cy - 15); ctx.lineTo(bowX, cy + 18); ctx.stroke();
  ctx.strokeStyle = '#493c28'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx + (enemy ? -8 : 8), cy - 12); ctx.lineTo(cx + (enemy ? -13 : 13), cy + 9); ctx.stroke();
}

function drawMage(ctx, cx, cy, enemy) {
  ctx.fillStyle = '#191d26';
  fillPoly(ctx, [[cx - 8, cy - 5], [cx + 8, cy - 5], [cx + 22, cy + 19], [cx + 9, cy + 22], [cx - 10, cy + 22], [cx - 21, cy + 18]]);
  ctx.fillStyle = enemy ? '#6A2525' : '#256c7a';
  fillPoly(ctx, [[cx - 6, cy - 3], [cx + 6, cy - 3], [cx + 17, cy + 16], [cx + 7, cy + 19], [cx - 8, cy + 19], [cx - 16, cy + 15]]);
  drawHelmet(ctx, cx, cy - 8, 'wide', enemy);
  ctx.fillStyle = enemy ? '#8A2B24' : '#2d2622';
  fillPoly(ctx, [[cx - 16, cy - 16], [cx - 2, cy - 35], [cx + 15, cy - 16]]);
  ctx.strokeStyle = enemy ? COLORS.emberRed : COLORS.gold; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx - 14, cy - 16); ctx.lineTo(cx + 14, cy - 16); ctx.stroke();
  const staffX = cx + (enemy ? -20 : 20);
  ctx.strokeStyle = '#654c32'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(staffX, cy + 17); ctx.lineTo(staffX, cy - 28); ctx.stroke();
  ctx.fillStyle = enemy ? COLORS.emberRed : '#7CE0FF';
  ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 9;
  ctx.beginPath(); ctx.arc(staffX, cy - 31, 6, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
}

function drawShield(ctx, cx, cy, enemy) {
  ctx.fillStyle = '#1d2529';
  fillPoly(ctx, [[cx - 15, cy - 8], [cx + 15, cy - 8], [cx + 16, cy + 14], [cx, cy + 21], [cx - 16, cy + 14]]);
  ctx.fillStyle = enemy ? '#6b2726' : '#277b92';
  fillPoly(ctx, [[cx - 11, cy - 5], [cx + 11, cy - 5], [cx + 12, cy + 12], [cx, cy + 17], [cx - 12, cy + 12]]);
  drawHelmet(ctx, cx, cy - 8, 'round', enemy);
  const sx = cx + (enemy ? -17 : 17);
  ctx.fillStyle = enemy ? '#7b302a' : '#1a6680';
  fillPoly(ctx, [[sx - 11, cy - 17], [sx + 11, cy - 14], [sx + 12, cy + 16], [sx, cy + 23], [sx - 12, cy + 15]]);
  strokeShape(ctx, enemy ? COLORS.emberRed : COLORS.gold, 2);
  ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx, cy - 10); ctx.lineTo(sx + 6, cy - 2); ctx.lineTo(sx, cy + 7); ctx.lineTo(sx - 6, cy - 2); ctx.closePath(); ctx.stroke();
}

function drawMedic(ctx, cx, cy, enemy) {
  ctx.fillStyle = '#202b2c';
  fillPoly(ctx, [[cx - 11, cy - 6], [cx + 11, cy - 6], [cx + 13, cy + 15], [cx + 8, cy + 21], [cx - 9, cy + 21], [cx - 14, cy + 14]]);
  ctx.fillStyle = enemy ? '#7a3025' : '#4a7770';
  fillPoly(ctx, [[cx - 8, cy - 4], [cx + 8, cy - 4], [cx + 10, cy + 13], [cx, cy + 18], [cx - 10, cy + 13]]);
  drawHelmet(ctx, cx, cy - 8, 'round', enemy);
  ctx.fillStyle = '#F4EEE0';
  ctx.fillRect(cx - 4, cy + 2, 8, 10);
  ctx.fillStyle = '#61bf77';
  ctx.fillRect(cx - 2, cy + 3, 4, 8); ctx.fillRect(cx - 4, cy + 5, 8, 4);
  ctx.fillStyle = '#76513a';
  ctx.fillRect(cx + 10, cy - 6, 10, 13);
  ctx.fillStyle = '#c5a372'; ctx.fillRect(cx + 12, cy - 4, 6, 2);
  ctx.strokeStyle = enemy ? COLORS.emberRed : '#ded2ae'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx - 18, cy + 17); ctx.lineTo(cx - 18, cy - 19); ctx.stroke();
  ctx.fillStyle = enemy ? COLORS.emberRed : '#f4eee0';
  ctx.fillRect(cx - 25, cy - 21, 14, 4); ctx.fillRect(cx - 20, cy - 26, 4, 15);
}

function drawGenericEnemy(ctx, cx, cy, unit) {
  ctx.save(); ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(39,30,37,.65)';
  ctx.beginPath(); ctx.moveTo(9, 5); ctx.bezierCurveTo(35, -5, 12, -12, 26, -27);
  ctx.bezierCurveTo(7, -18, 26, -11, 5, -6); ctx.fill();
  const classes = { Raider: drawLancer, Hexer: drawMage, Arbalist: drawRanger };
  const drawClass = classes[unit.className] ?? drawShield;
  drawClass(ctx, 0, 0, true);
  for (const side of [-1, 1]) {
    ctx.save(); ctx.scale(side, 1);
    ctx.fillStyle = '#F5B36B';
    fillPoly(ctx, [[6,-19],[12,-20],[16,-27],[15,-16],[9,-13]]);
    ctx.restore();
  }
  ctx.fillStyle = '#211820'; ctx.fillRect(-9,-14,18,7);
  ctx.fillStyle = '#FFB954'; ctx.fillRect(-6,-12,4,2); ctx.fillRect(2,-12,4,2);
  if (unit.boss) {
    ctx.fillStyle = COLORS.gold;
    fillPoly(ctx, [[-10,-19],[-12,-30],[-5,-25],[0,-32],[5,-25],[12,-30],[10,-19]]);
  }
  ctx.restore();
}

export function drawMiniature(ctx, unit, x, y, size) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size / 78, size / 78);
  drawSilhouette(ctx, unit, 0, 5);
  ctx.restore();
}

function drawSilhouette(ctx, unit, cx, cy, options = {}) {
  const enemy = unit.faction === 'enemy';
  if (options.ghost) {
    ctx.save(); ctx.globalAlpha = 0.4; ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(cx, cy + 17, 16, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy - 9, 9, 0, Math.PI * 2); ctx.fill();
    fillPoly(ctx, [[cx - 10, cy - 3], [cx + 10, cy - 3], [cx + 13, cy + 17], [cx, cy + 21], [cx - 13, cy + 17]]);
    ctx.restore(); return;
  }
  ctx.fillStyle = enemy ? 'rgba(176,48,42,.85)' : 'rgba(47,180,216,.85)';
  ctx.beginPath(); ctx.ellipse(cx, cy + 19, 24, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = enemy ? '#7c3028' : 'rgba(232,193,90,.8)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.save(); ctx.translate(cx, cy); ctx.scale(1.18, unit.className === 'Ash Mage' || unit.className === 'Hexer' ? 0.98 : 1.13); ctx.translate(-cx, -cy);
  if (enemy) {
    drawGenericEnemy(ctx, cx, cy, unit);
  } else {
    ctx.strokeStyle = '#0E2A36'; ctx.lineWidth = 2;
    if (unit.className === 'Lancer') drawLancer(ctx, cx, cy, enemy);
    else if (unit.className === 'Ranger') drawRanger(ctx, cx, cy, enemy);
    else if (unit.className === 'Ash Mage') drawMage(ctx, cx, cy, enemy);
    else if (unit.className === 'Shieldbearer') drawShield(ctx, cx, cy, enemy);
    else drawMedic(ctx, cx, cy, enemy);
    ctx.strokeStyle = 'rgba(159,230,255,.48)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy - 4, 22, Math.PI, 0); ctx.stroke();
  }
  ctx.restore();
  if (unit.shield > 0) {
    ctx.strokeStyle = '#7CC8FF'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy + 1, 29, -0.8, 0.8); ctx.stroke();
  }
  if (unit.burn > 0) {
    ctx.fillStyle = '#FF7A3D'; ctx.beginPath(); ctx.arc(cx + 13, cy - 24, 3, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawUnit(ctx, unit, state, options = {}) {
  const { x, y } = tileCenter(unit.x, unit.y);
  ctx.save();
  if (options.alpha !== undefined) ctx.globalAlpha = options.alpha;
  if (unit.alive && unit.hp > 0) {
    drawSilhouette(ctx, unit, x, y, options);
    if (!options.ghost && state.terrain[unit.y][unit.x].type === 'high') {
      ctx.strokeStyle = '#FFF0AC'; ctx.lineWidth = 2.5;
      for (const offset of [0, 6]) {
        ctx.beginPath(); ctx.moveTo(x - 29, y + offset); ctx.lineTo(x - 23, y - 5 + offset); ctx.lineTo(x - 17, y + offset); ctx.stroke();
      }
    }
    if (!options.ghost) {
      if (unit.hitFlash > 0) {
        ctx.globalAlpha = Math.min(0.72, unit.hitFlash * 3.2);
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(x, y - 1, 15, 21, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
      }
      drawHealth(ctx, unit, x, y, state);
      drawConditions(ctx, unit, x, y);
    }
  } else if (!options.ghost) {
    ctx.fillStyle = 'rgba(28,24,25,.72)';
    ctx.beginPath(); ctx.ellipse(x, y + 18, 22, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a5845d'; ctx.font = `bold 14px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('ASH', x, y + 22);
  }
  ctx.restore();
}

function drawConditions(ctx, unit, x, y) {
  const badges = [];
  if (unit.bleed > 0) badges.push(['B', '#FF6B5A']);
  if (unit.pinned > 0) badges.push(['P', '#7CC8FF']);
  if (unit.marked > 0) badges.push(['✦', '#C28BFF']);
  if (unit.burn > 0) badges.push(['F', '#FF7A3D']);
  if (!badges.length) return;
  const gap = 15;
  const start = x - (badges.length - 1) * gap / 2;
  badges.forEach(([label, color], index) => {
    const bx = start + index * gap;
    ctx.fillStyle = '#17191C'; ctx.beginPath(); ctx.arc(bx, y - 47, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = color; ctx.font = `900 11px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(label, bx, y - 43);
  });
  ctx.textAlign = 'left';
}

function drawHealth(ctx, unit, x, y, state) {
  const width = 44;
  const top = y - 38;
  ctx.fillStyle = '#1A1A1A'; ctx.fillRect(x - width / 2, top, width, 6);
  const ratio = Math.max(0, unit.hp / unit.maxHp);
  ctx.fillStyle = unit.faction === 'ally' ? '#4FD17A' : '#E04A3A';
  ctx.fillRect(x - width / 2 + 1, top + 1, (width - 2) * ratio, 4);
  if (state.preview?.target?.id === unit.id) {
    const loss = Math.min(unit.hp, state.preview.damage);
    ctx.fillStyle = 'rgba(255,255,255,.72)';
    ctx.fillRect(x - width / 2 + 1 + (width - 2) * Math.max(0, ratio - loss / unit.maxHp), top + 1, (width - 2) * loss / unit.maxHp, 4);
  }
}

export function unitAtPoint(point) {
  const gx = Math.floor((point.x - VIEW.boardX) / VIEW.tile);
  const gy = Math.floor((point.y - VIEW.boardY) / VIEW.tile);
  if (gx < 0 || gy < 0 || gx >= VIEW.cols || gy >= VIEW.rows) return null;
  return { x: gx, y: gy };
}

export function drawUnits(ctx, state) {
  const sorted = state.units.slice().sort((a, b) => a.y - b.y);
  for (const unit of sorted) drawUnit(ctx, unit, state);
}

