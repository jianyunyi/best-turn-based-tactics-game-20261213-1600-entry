import { COLORS, VIEW } from './config.js';
import { blastCells, crossCells, enemyThreats, tileAt } from './rules.js';

const { tile, boardX, boardY, cols, rows } = VIEW;
const tileRect = (x, y) => ({ x: boardX + x * tile, y: boardY + y * tile, w: tile, h: tile });

function seededNoise(x, y, amount) { return ((x * 17 + y * 31 + x * y * 7) % amount) / amount; }

function drawGrass(ctx, x, y, variant) {
  const colors = COLORS.grass;
  ctx.fillStyle = colors[variant % colors.length];
  ctx.fillRect(x, y, tile, tile);
  ctx.fillStyle = 'rgba(231,227,178,.12)';
  for (let index = 0; index < 5; index += 1) {
    const px = x + 8 + ((index * 19 + variant * 11) % 48);
    const py = y + 8 + ((index * 13 + variant * 7) % 48);
    ctx.fillRect(px, py, 2, 4);
  }
  ctx.strokeStyle = 'rgba(0,0,0,.08)';
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 48 + variant % 5);
  ctx.lineTo(x + 26, y + 45 + variant % 4);
  ctx.stroke();
}

function drawForest(ctx, x, y) {
  drawGrass(ctx, x, y, 1);
  ctx.fillStyle = '#24452f';
  ctx.beginPath();
  ctx.ellipse(x + 33, y + 41, 23, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.canopy;
  ctx.beginPath();
  ctx.arc(x + 25, y + 28, 17, 0, Math.PI * 2);
  ctx.arc(x + 42, y + 25, 15, 0, Math.PI * 2);
  ctx.arc(x + 33, y + 17, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(205,232,160,.24)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + 29, y + 21, 8, 3.7, 5.6);
  ctx.stroke();
  ctx.fillStyle = '#c5d6a1';
  ctx.font = 'bold 13px system-ui';
  ctx.fillText('⬡', x + 46, y + 56);
}

function drawHigh(ctx, x, y) {
  ctx.fillStyle = '#78694e';
  ctx.fillRect(x, y, tile, tile);
  ctx.fillStyle = '#423326'; ctx.fillRect(x+5,y+43,56,18);
  ctx.fillStyle = '#78502e';
  for (let step=0; step<5; step++) ctx.fillRect(x+7+step*11, y+40, 9, 19-step%2*3);
  ctx.fillStyle = COLORS.high;
  ctx.beginPath();
  ctx.moveTo(x + 3, y + 18);
  ctx.lineTo(x + 16, y + 6);
  ctx.lineTo(x + 54, y + 9);
  ctx.lineTo(x + 61, y + 47);
  ctx.lineTo(x + 48, y + 58);
  ctx.lineTo(x + 8, y + 54);
  ctx.closePath();
  ctx.fill();
  ctx.save(); ctx.translate(0,-6); ctx.shadowColor = '#382512'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 5;
  ctx.fillStyle = COLORS.highTop;
  ctx.beginPath();
  ctx.moveTo(x + 6, y + 17);
  ctx.lineTo(x + 18, y + 10);
  ctx.lineTo(x + 51, y + 13);
  ctx.lineTo(x + 57, y + 43);
  ctx.lineTo(x + 47, y + 51);
  ctx.lineTo(x + 11, y + 47);
  ctx.closePath();
  ctx.fill();
  ctx.restore(); ctx.strokeStyle = '#fce2a4';
  ctx.beginPath();
  ctx.moveTo(x + 13, y + 20);
  ctx.lineTo(x + 45, y + 21);
  ctx.stroke();
}

function drawRiver(ctx, x, y, gx, gy) {
  ctx.fillStyle = COLORS.river;
  ctx.fillRect(x, y, tile, tile);
  ctx.strokeStyle = COLORS.ripple;
  ctx.lineWidth = 2;
  for (let line = 0; line < 3; line += 1) {
    const offset = (gx * 7 + gy * 3 + line * 17) % 21;
    ctx.beginPath();
    ctx.moveTo(x + 6 + offset, y + 15 + line * 17);
    ctx.bezierCurveTo(x + 15 + offset, y + 8 + line * 17, x + 29 + offset, y + 23 + line * 17, x + 43 + offset, y + 15 + line * 17);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(242,239,214,.22)';
  ctx.fillRect(x + 8, y + 50, 13, 2);
}

function drawFort(ctx, x, y) {
  ctx.fillStyle = '#666c73';
  ctx.fillRect(x, y, tile, tile);
  ctx.fillStyle = COLORS.fort;
  ctx.fillRect(x + 4, y + 7, 56, 48);
  ctx.strokeStyle = '#5C6168';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 20 + row * 15);
    ctx.lineTo(x + 60, y + 20 + row * 15);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x + 20, y + 7); ctx.lineTo(x + 20, y + 20);
  ctx.moveTo(x + 46, y + 21); ctx.lineTo(x + 46, y + 35);
  ctx.moveTo(x + 31, y + 36); ctx.lineTo(x + 31, y + 55);
  ctx.stroke();
  ctx.fillStyle = COLORS.heal;
  ctx.fillRect(x + 44, y + 44, 3, 11);
  ctx.fillRect(x + 40, y + 48, 11, 3);
}

function drawFire(ctx, x, y, gx, gy, scorched = false) {
  ctx.fillStyle = scorched ? COLORS.ash : '#48352d';
  ctx.fillRect(x, y, tile, tile);
  if (scorched) {
    for (let mark = 0; mark < 18; mark++) {
      ctx.fillStyle = mark % 5 ? '#74645d' : COLORS.emberRed;
      ctx.fillRect(x + 5 + seededNoise(gx + mark, gy, 49) * 49, y + 5 + seededNoise(gy + mark, gx, 53) * 53, 5, 2);
    }
    return;
  }
  ctx.fillStyle = '#7A2A18';
  ctx.beginPath(); ctx.ellipse(x + 33, y + 39, 19, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = COLORS.fire;
  ctx.beginPath();
  ctx.moveTo(x + 15, y + 49); ctx.quadraticCurveTo(x + 9, y + 27, x + 26, y + 15);
  ctx.quadraticCurveTo(x + 23, y + 34, x + 34, y + 8); ctx.quadraticCurveTo(x + 49, y + 28, x + 48, y + 48);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = COLORS.ember;
  ctx.beginPath(); ctx.moveTo(x + 25, y + 48); ctx.quadraticCurveTo(x + 24, y + 32, x + 35, y + 23);
  ctx.quadraticCurveTo(x + 43, y + 37, x + 41, y + 48); ctx.closePath(); ctx.fill();
  for (let mote = 0; mote < 3; mote += 1) {
    const px = x + 12 + seededNoise(gx + mote, gy, 29) * 39;
    ctx.fillStyle = mote % 2 ? '#FF7A3D' : '#FFC24A';
    ctx.fillRect(px, y + 12 + mote * 8, 2, 2);
  }
}

function drawBanner(ctx, x, y) {
  drawGrass(ctx, x, y, 1);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + 32, y + 32, 23, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ad2920'; ctx.strokeStyle = '#ffdc73'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x+20,y+7); ctx.lineTo(x+56,y+13); ctx.lineTo(x+48,y+23);
  ctx.lineTo(x+55,y+36); ctx.lineTo(x+20,y+30); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffdf75'; ctx.fillRect(x+17,y+4,4,51);
  ctx.save(); ctx.font = 'bold 19px system-ui'; ctx.textAlign = 'center'; ctx.fillText('✦',x+35,y+28); ctx.restore();
}

export function drawTile(ctx, tileData, gx, gy, softGrid = false) {
  const { x, y } = tileRect(gx, gy);
  if (tileData.type === 'forest') drawForest(ctx, x, y);
  else if (tileData.type === 'high') drawHigh(ctx, x, y);
  else if (tileData.type === 'river') drawRiver(ctx, x, y, gx, gy);
  else if (tileData.type === 'fort') drawFort(ctx, x, y);
  else if (tileData.type === 'fire' || tileData.type === 'ash') drawFire(ctx, x, y, gx, gy, tileData.type === 'ash');
  else if (tileData.type === 'banner') drawBanner(ctx, x, y);
  else drawGrass(ctx, x, y, tileData.variant ?? ((gx + gy) % 3));
  ctx.strokeStyle = softGrid ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.28)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, tile - 1, tile - 1);
  if (softGrid) return;
  ctx.strokeStyle = 'rgba(255,255,255,.06)';
  ctx.strokeRect(x + 1.5, y + 1.5, tile - 3, tile - 3);
}

export function drawBoardBase(ctx, state) {
  ctx.fillStyle = '#101318';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#252930';
  ctx.fillRect(boardX - 8, boardY - 8, cols * tile + 16, rows * tile + 16);
  for (let y = 0; y < rows; y += 1) for (let x = 0; x < cols; x += 1) drawTile(ctx, state.terrain[y][x], x, y, state.coverCrit);
  for (let index = 0; index < 85; index++) {
    const drift = state.anim * (7 + index % 9);
    ctx.fillStyle = index % 3 ? '#fff6c28c' : '#ffa332';
    ctx.fillRect(boardX + (index*173 + drift) % 892, boardY + (index*71 + 576 - drift%576) % 576, 3, 2);
  }
  ctx.strokeStyle = 'rgba(255,255,255,.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(boardX, boardY, cols * tile, rows * tile);
}

function drawOverlayCell(ctx, x, y, fill, edge, alpha, region, width) {
  const { x: px, y: py } = tileRect(x, y);
  ctx.fillStyle = fill;
  ctx.globalAlpha = alpha;
  ctx.fillRect(px, py, tile, tile);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = edge;
  ctx.lineWidth = width;
  const has = (dx, dy) => region.has([dx, dy].join(','));
  ctx.beginPath();
  if (!has(x - 1, y)) { ctx.moveTo(px + 1, py); ctx.lineTo(px + 1, py + tile); }
  if (!has(x + 1, y)) { ctx.moveTo(px + tile - 1, py); ctx.lineTo(px + tile - 1, py + tile); }
  if (!has(x, y - 1)) { ctx.moveTo(px, py + 1); ctx.lineTo(px + tile, py + 1); }
  if (!has(x, y + 1)) { ctx.moveTo(px, py + tile - 1); ctx.lineTo(px + tile, py + tile - 1); }
  ctx.stroke();
}

export function drawOverlays(ctx, state) {
  if (state.showThreats || state.threatToggle) {
    ctx.save();
    ctx.strokeStyle = 'rgba(198,133,255,.56)'; ctx.lineWidth = 2;
    ctx.beginPath();
    for (const key of enemyThreats(state.terrain, state.units)) {
      const point = tileRect(...key.split(',').map(Number));
      for (let step = 8; step < tile * 2; step += 16) {
        const low = Math.max(0, step - tile), high = Math.min(tile, step);
        ctx.moveTo(point.x + low, point.y + high); ctx.lineTo(point.x + high, point.y + low);
      }
    }
    ctx.stroke(); ctx.restore();
  }
  for (const key of state.reachable.keys()) {
    const [x, y] = key.split(',').map(Number);
    const point = tileRect(x,y);
    ctx.fillStyle = '#06265a65'; ctx.fillRect(point.x,point.y,tile,tile);
    drawOverlayCell(ctx, x, y, COLORS.move, '#8eddff', state.mode === 'ability' ? 0.25 : 0.32, state.reachable, 3);
  }
  if (state.mode === 'ability' && state.selectedId) {
    const selected = state.units.find((unit) => unit.id === state.selectedId);
    const cells = selected?.className === 'Ash Mage'
      ? (() => {
        const center = state.hovered ?? (state.preview?.target ? { x: state.preview.target.x, y: state.preview.target.y } : selected);
        return blastCells(center.x, center.y, selected.tier > 1 ? 2 : 1)
          .filter(([x, y]) => x >= 0 && y >= 0 && x < cols && y < rows);
      })()
      : Array.from({ length: cols * rows }, (_, index) => [index % cols, Math.floor(index / cols)]).filter(([x, y]) => Math.abs(x - selected.x) + Math.abs(y - selected.y) <= selected.range);
    const region = new Set(cells.map(cell => cell.join(',')));
    for (const [x, y] of cells) drawOverlayCell(ctx, x, y, COLORS.attack, '#FF8A5C', 0.30, region, 3);
  }
  const mark = state.units.find(unit => unit.boss && unit.alive)?.telegraph;
  if (mark) {
    const area = crossCells(...mark).filter(([x,y]) => state.terrain[y]?.[x]);
    const region = new Set(area.map(cell => cell.join(',')));
    for (const [x,y] of area) drawOverlayCell(ctx, x, y, '#ed152c', '#ffbaa0', .69, region, 4);
  }
  if (state.preview?.target) {
    const target = state.preview.target;
    const { x, y } = tileRect(target.x, target.y);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    const arm = 14;
    for (const [cx, cy, sx, sy] of [[x + 3, y + 3, 1, 1], [x + tile - 3, y + 3, -1, 1], [x + 3, y + tile - 3, 1, -1], [x + tile - 3, y + tile - 3, -1, -1]]) {
      ctx.beginPath(); ctx.moveTo(cx, cy + sy * arm); ctx.lineTo(cx, cy); ctx.lineTo(cx + sx * arm, cy); ctx.stroke();
    }
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(255,255,255,.7)';
    ctx.beginPath(); ctx.moveTo(x + 32, y + 32); ctx.lineTo(x + tile + 8, y + 32); ctx.stroke();
    ctx.setLineDash([]);
  }
  if (state.path?.length > 1) {
    ctx.save(); ctx.strokeStyle = '#E8F6FF'; ctx.lineWidth = 3; ctx.setLineDash([8, 5]);
    ctx.beginPath();
    state.path.forEach(([x, y], index) => {
      const point = tileCenter(x, y);
      index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y);
    });
    ctx.stroke(); ctx.setLineDash([]);
    const last = tileCenter(...state.path[state.path.length - 1]);
    ctx.fillStyle = '#E8F6FF'; ctx.beginPath(); ctx.moveTo(last.x, last.y - 8); ctx.lineTo(last.x - 6, last.y + 2); ctx.lineTo(last.x + 6, last.y + 2); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

export function tileCenter(x, y) { return { x: boardX + x * tile + tile / 2, y: boardY + y * tile + tile / 2 }; }

