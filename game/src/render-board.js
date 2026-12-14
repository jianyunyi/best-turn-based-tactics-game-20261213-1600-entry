import { COLORS, VIEW } from './config.js';
import { blastCells, crossCells, enemyThreats, tileAt } from './rules.js';

const { tile, boardX, boardY, cols, rows } = VIEW;
const tileRect = (x, y) => ({ x: boardX + x * tile, y: boardY + y * tile, w: tile, h: tile });

function seededNoise(x, y, amount) { return ((x * 17 + y * 31 + x * y * 7) % amount) / amount; }

function drawGrass(ctx, x, y) {
  const seed = ((x * 71 + y * 301 + x*y) >>> 6) % 997;
  ctx.fillStyle = ['#658946','#608342','#638746','#688b49'][seed%4];
  ctx.fillRect(x,y,tile,tile);
  for (let patch=0; patch<8; patch++) {
    const left = x+11+(seed*13+patch*29)%42, top = y+8+(seed*7+patch*17)%48;
    ctx.fillStyle = patch%2 ? '#d9db7230' : '#2c552b35';
    ctx.beginPath(); ctx.ellipse(left,top,10,4,-.2,0,Math.PI*2); ctx.fill();
    if (patch%2) continue;
    ctx.strokeStyle = patch%4 ? '#93b75c' : '#426533'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (const blade of [-1,0,1]) { ctx.moveTo(left+blade,top); ctx.lineTo(left+blade*4,top-6+Math.abs(blade)*2); }
    ctx.stroke();
  }
  if (y === boardY + 4*tile) {
    ctx.save(); ctx.beginPath(); ctx.rect(x,y,tile,tile); ctx.clip();
    const trail = new Path2D();
    for (let step=0; step<=64; step+=4) trail.lineTo(x+step,y+32+11*Math.sin((x+step)/67));
    for (const [width,color] of [[36,'#63533166'],[30,'#ab905a'],[20,'#c3a267']]) {
      ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke(trail);
    }
    for (let mark=0; mark<12; mark++) {
      const pos = x+(seed+mark*37)%64;
      ctx.fillStyle = mark%2 ? '#896c42' : '#e2be7f'; ctx.fillRect(pos,y+20+11*Math.sin(pos/67)+(seed+mark*17)%24,5,2);
    }
    ctx.restore();
  }
}

function drawForest(ctx, x, y) {
  drawGrass(ctx,x,y);
  ctx.save(); ctx.translate(x,y);
  ctx.fillStyle = '#132b21a6'; ctx.beginPath(); ctx.ellipse(35,46,28,12,0,0,Math.PI*2); ctx.fill();
  for (const [left,top] of [[42,20],[18,24],[35,33]]) {
    ctx.fillStyle = '#452e20'; ctx.fillRect(left-4,top+4,9,20);
    ctx.fillStyle = '#af8046'; ctx.fillRect(left-3,top+7,3,15);
    for (const [dx,dy,radius,color] of [[1,3,17,'#183e2a'],[0,0,16,'#285a31'],[-5,-4,11,'#407838'],[6,-5,8,'#396d35'],[-6,-9,6,'#639745'],[-10,-10,3,'#9ebf5f']]) {
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(left+dx,top+dy,radius,0,Math.PI*2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawHigh(ctx, x, y) {
  ctx.fillStyle = '#78694e';
  ctx.fillRect(x, y, tile, tile);
  ctx.fillStyle = '#423326'; ctx.fillRect(x+5,y+43,56,18);
  ctx.fillStyle = '#78502e';
  for (let step=0; step<5; step++) ctx.fillRect(x+7+step*11, y+40, 9, 19-step%2*3);
  ctx.fillStyle = '#5a4a34';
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
  ctx.restore(); ctx.strokeStyle = '#362d24'; ctx.lineWidth = 2;
  ctx.save(); ctx.translate(x,y); ctx.stroke(new Path2D('M20 44 l3 5 -2 6 M42 45 l-3 5 2 6 M55 27 l4 4')); ctx.restore();
  ctx.strokeStyle = '#fce2a4';
  ctx.beginPath();
  ctx.moveTo(x + 13, y + 20);
  ctx.lineTo(x + 45, y + 21);
  ctx.stroke();
}

function drawRiver(ctx, x, y, gx, gy, terrain) {
  ctx.fillStyle = '#2d6e9e';
  ctx.fillRect(x, y, tile, tile);
  ctx.strokeStyle = '#5fa3cf';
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
  for (const [dx,dy,angle] of [[0,-1,0],[1,0,1],[0,1,2],[-1,0,3]]) {
    if (!terrain?.[gy+dy]?.[gx+dx] || terrain[gy+dy][gx+dx].type === 'river') continue;
    ctx.save(); ctx.translate(x+32,y+32); ctx.rotate(angle*Math.PI/2);
    ctx.fillStyle = '#795d3b'; ctx.fillRect(-32,-32,64,4);
    ctx.strokeStyle = '#a9ede1'; ctx.stroke(new Path2D('M-32 -27 Q-18 -23 0 -28 T32 -27'));
    ctx.restore();
  }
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
  for (let block=0; block<4; block++) {
    ctx.fillStyle = '#464550'; ctx.fillRect(x+3+block*15,y+4,12,12);
    ctx.fillStyle = '#bcb8a8'; ctx.fillRect(x+3+block*15,y+3,11,9);
  }
  ctx.fillStyle = '#504035'; ctx.fillRect(x+9,y+21,3,26);
  ctx.fillStyle = '#f7c95b'; ctx.fillRect(x+12,y+21,13,9);
}

function drawFire(ctx, x, y, gx, gy, scorched = false) {
  ctx.fillStyle = scorched ? COLORS.ash : '#48352d';
  ctx.fillRect(x, y, tile, tile);
  if (scorched) {
    ctx.save(); ctx.translate(x+32,y+32);
    for (let ray=0; ray<7; ray++) {
      ctx.rotate(.9); ctx.lineWidth = 3; ctx.strokeStyle = '#1f191b';
      ctx.stroke(new Path2D('M0 0 L5 12 L1 18 L7 30 M5 12 L13 14'));
      ctx.strokeStyle = '#c8501e99'; ctx.lineWidth = 1.5; ctx.stroke(new Path2D('M0 0 L5 12 L1 18'));
    }
    ctx.restore();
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

export function drawTile(ctx, tileData, gx, gy, terrain) {
  const { x, y } = tileRect(gx, gy);
  if (tileData.type === 'forest') drawForest(ctx, x, y);
  else if (tileData.type === 'high') drawHigh(ctx, x, y);
  else if (tileData.type === 'river') drawRiver(ctx, x, y, gx, gy, terrain);
  else if (tileData.type === 'fort') drawFort(ctx, x, y);
  else if (tileData.type === 'fire' || tileData.type === 'ash') drawFire(ctx, x, y, gx, gy, tileData.type === 'ash');
  else if (tileData.type === 'banner') drawBanner(ctx, x, y);
  else drawGrass(ctx, x, y);
  ctx.strokeStyle = 'rgba(0,0,0,.18)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, tile - 1, tile - 1);
  ctx.strokeStyle = 'rgba(255,255,255,.08)';
  ctx.strokeRect(x + 1.5, y + 1.5, tile - 3, tile - 3);
}

export function drawBoardBase(ctx, state) {
  ctx.fillStyle = '#101318';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#252930';
  ctx.fillRect(boardX - 8, boardY - 8, cols * tile + 16, rows * tile + 16);
  for (let y = 0; y < rows; y += 1) for (let x = 0; x < cols; x += 1) drawTile(ctx, state.terrain[y][x], x, y, state.terrain);
  const light = ctx.createRadialGradient(330,220,10,488,376,542);
  light.addColorStop(0,'#ffde782b'); light.addColorStop(.62,'#ffdb7604'); light.addColorStop(1,'#11152065');
  ctx.fillStyle = light; ctx.fillRect(boardX,boardY,cols*tile,rows*tile);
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
    const threats = enemyThreats(state.terrain,state.units);
    for (const key of threats) {
      const point = tileRect(...key.split(',').map(Number));
      for (let step = 8; step < tile * 2; step += 16) {
        const low = Math.max(0, step - tile), high = Math.min(tile, step);
        ctx.moveTo(point.x + low, point.y + high); ctx.lineTo(point.x + high, point.y + low);
      }
    }
    ctx.stroke(); ctx.restore();
    for (const unit of state.units) {
      if (!unit.alive || unit.faction !== 'ally' || !threats.has([unit.x,unit.y].join(','))) continue;
      const center = tileCenter(unit.x,unit.y);
      ctx.strokeStyle = '#ff4a3a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(center.x,center.y+20,27,10,0,0,Math.PI*2); ctx.stroke();
    }
  }
  for (const key of state.reachable.keys()) {
    const [x, y] = key.split(',').map(Number);
    const point = tileRect(x,y);
    drawOverlayCell(ctx, x, y, '#4aa3ff', '#8addff', state.mode === 'ability' ? .08 : .15, state.reachable, 2);
    ctx.fillStyle = '#cceeffaa'; ctx.fillRect(point.x+30,point.y+30,4,4);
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

