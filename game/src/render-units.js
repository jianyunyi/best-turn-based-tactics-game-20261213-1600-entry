import { COLORS, FONT, VIEW } from './config.js';
import { enraged, shaken } from './rules.js';
import { tileCenter } from './render-board.js';

function strokeShape(ctx, color, width = 2) { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }
function fillPoly(ctx, points) {
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath(); ctx.fill();
}

export function drawMiniature(ctx, unit, x, y, size) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size / 68, size / 68);
  if (unit.boss) {
    ctx.scale(.46,.46); drawWarlord(ctx,unit,{ anim: 0 },0,0,true);
  } else drawSilhouette(ctx, unit, 0, 2);
  ctx.restore();
}

function drawSilhouette(ctx, unit, cx, cy, options = {}) {
  const enemy = unit.faction === 'enemy';
  const role = ({ Raider:'Lancer', Hexer:'Ash Mage', Brute:'Shieldbearer', Arbalist:'Ranger' })[unit.className] ?? unit.className;
  const bow = role === 'Ranger', mage = role === 'Ash Mage', heavy = role === 'Shieldbearer', medic = role === 'Field Medic';
  const ink = '#14100c', gold = enemy ? '#ff903c' : '#ffda72';
  const cloth = enemy ? '#bd3529' : bow ? '#548e43' : medic ? '#f8efd3' : '#248ac0';
  const dark = enemy ? '#5e1812' : '#1d3c7a', metal = enemy ? '#8e4142' : '#9ebaca';
  const light = enemy ? '#ff9870' : '#fff4cd';
  ctx.save(); ctx.translate(cx,cy); ctx.scale(enemy ? -1 : 1,1);
  if (options.ghost) ctx.globalAlpha *= .45;
  const shape = (color, path, width = 2) => {
    const outline = new Path2D(path);
    ctx.fillStyle = color; ctx.fill(outline);
    if (width) { strokeShape(ctx,ink,width); ctx.stroke(outline); }
  };
  const line = (color, width, path) => { strokeShape(ctx,color,width); ctx.stroke(new Path2D(path)); };
  ctx.shadowColor = '#100e10aa'; ctx.shadowBlur = 4;
  ctx.fillStyle = '#100c1059'; ctx.beginPath(); ctx.ellipse(0,22,22,5,0,0,Math.PI*2); ctx.fill(); ctx.shadowBlur = 0;
  if (options.board) {
    ctx.translate(0,22); ctx.scale(1.12,1.12); ctx.translate(0,-22);
  }
  if (enemy) ctx.rotate(.07);
  shape(dark, enemy ? 'M-9 -7 Q-23 -2 -28 19 L-19 14 L-21 23 L-9 16 L-6 21 L9 13 L6 -5Z' : 'M-9 -7 Q-18 -5 -26 17 L-19 15 L-22 21 L-11 18 L-9 21 L7 13 L6 -5Z');
  shape(enemy ? '#9e2a22' : '#386dd1','M-8 -5 Q-17 -1 -22 14 L-13 9 L-15 16 L-3 9Z',0);
  if (bow) {
    line(ink,9,'M-10 6 L-19 -11'); line('#91572e',5,'M-10 6 L-19 -11');
    line(gold,2,'M-19 -10 L-25 -19 M-17 -11 L-19 -22');
    line(light,3,'M-24 -17 L-26 -20 M-19 -19 L-19 -22');
  }
  if (!mage) for (const side of [-1,1]) {
    ctx.save(); ctx.scale(side,1); ctx.translate(0,side);
    shape('#3b2a20','M2 8 L10 8 L12 18 Q18 19 16 23 H4 L3 17Z');
    line(metal,3,'M5 14 L10 13'); ctx.restore();
  }
  shape(cloth,mage ? 'M-10 -6 L9 -6 Q9 7 19 20 Q2 27 -21 20 Q-10 8 -10 -6Z' : 'M-13 -4 L-4 -9 L12 -5 L8 7 L11 12 L1 16 L-10 12 L-8 6Z');
  shape(dark,mage ? 'M0 4 L-8 21 L5 22Z' : 'M-9 1 L6 6 L0 13 L-9 10Z',0);
  line(gold,2,mage ? 'M-18 19 Q-2 25 16 19 M0 7 L4 21' : 'M-9 -3 L1 3 L9 -4');
  line(ink,4,'M-9 6 L8 6'); line(gold,3,'M0 6 L3 6');
  shape(heavy || role === 'Lancer' ? metal : cloth,'M-5 -6 Q-16 -11 -18 3 L-10 6 L-5 0Z');
  line(light,2,'M-16 0 Q-14 -6 -9 -5');
  line(ink,9,'M9 -2 L13 3 L19 1'); line(cloth,5,'M9 -2 L13 3 L19 1');
  shape('#b07a55','M-10 -16 Q-6 -27 8 -20 L11 -12 L8 -6 L1 -4 L-8 -8Z');
  shape('#f4bf8b','M-3 -17 L9 -17 L11 -11 L7 -6 L1 -6 L-3 -10Z',0);
  shape(enemy ? '#2c1821' : '#603621','M-11 -17 L-3 -21 L8 -18 L2 -13 L-2 -15 L-4 -7 L-10 -6Z',1);
  line('#2a1a14',2.4,'M1 -12 L5 -11 L10 -12'); line('#fff3ca',1,'M4 -10 L5 -10');
  if (mage) {
    shape(enemy ? '#641c36' : '#373571','M-19 -13 L-11 -19 L-6 -28 L-16 -30 L-4 -32 L5 -29 L10 -19 L17 -16 Q2 -11 -19 -13Z');
    line(gold,2.5,'M-11 -18 L9 -20'); line(light,1.5,'M-17 -14 L-6 -15');
  } else if (bow) {
    shape(cloth,'M-16 -6 L-12 -19 L-15 -25 L-3 -24 Q7 -25 12 -15 Q0 -20 -4 -12 L-2 -5 L-11 -2Z');
    line('#bcea84',2,'M-12 -23 Q4 -24 9 -17');
  } else if (medic) {
    shape('#fff6da','M-11 -14 Q-16 -25 -4 -25 Q10 -27 11 -16 L-5 -15Z');
    line('#ce4034',2.5,'M2 -23 V-17 M-1 -20 H5');
    shape('#a5622f','M-19 0 L-6 2 L-7 14 L-21 12Z'); line(gold,2,'M-18 4 L-9 5');
  } else {
    if (heavy) shape(enemy ? '#f65a23' : '#39c9ef','M2 -19 Q3 -35 -14 -30 L-20 -21 L-11 -24 L-3 -19Z');
    shape(metal,heavy ? 'M-11 -20 L-6 -24 L10 -22 L12 -8 L3 -3 L-10 -8Z' : 'M-11 -10 L-11 -20 L-2 -29 L10 -21 L12 -15 L-3 -15 L-5 -7Z');
    line(light,2,'M-9 -15 L-9 -19 L-3 -24'); line(gold,2,'M-6 -16 L11 -16');
    if (heavy) line(ink,3,'M-5 -13 L10 -13');
  }
  if (enemy) {
    shape('#ffbd72','M-9 -12 Q-19 -14 -18 -26 L-12 -20 L-6 -19Z M7 -16 L15 -25 L14 -15 L10 -12Z');
    line(ink,5,'M-4 -12 L4 -11 L10 -12'); line('#ff572e',2,'M-3 -13 L4 -11 L10 -13');
  }
  if (bow) {
    const arc = 'M14 -22 Q39 0 14 21'; line(ink,6,arc); line(gold,3,arc);
    line('#fff3cb',1.5,'M14 -22 L9 0 L14 21'); line(ink,2,'M4 0 H31');
    shape(light,'M25 -4 L33 0 L25 4Z',1);
  } else if (mage || medic) {
    line(ink,6,'M17 21 L22 -17'); line(gold,2.5,'M17 21 L22 -17');
    if (mage) {
      ctx.shadowColor = '#ff7b17'; ctx.shadowBlur = 9;
      shape('#ff8020','M22 -29 Q36 -17 22 -11 Q8 -17 22 -29Z'); ctx.shadowBlur = 0;
      shape('#fff699','M22 -25 Q29 -16 21 -15 Q16 -17 22 -25Z',0);
    } else shape('#9affbd','M19 -27 H25 V-21 H31 V-15 H25 V-9 H19 V-15 H13 V-21 H19Z');
  } else if (heavy) {
    shape(gold,'M-24 -5 L-10 -9 L3 -5 L1 15 L-10 23 L-23 16Z');
    shape(dark,'M-21 -3 L-10 -6 L0 -3 L-2 13 L-10 19 L-20 14Z',1);
    shape(gold,'M-10 -4 L-7 4 L-3 6 L-8 8 L-10 16 L-13 8 L-18 6 L-13 4Z',0);
    line('#c9ced6',3,'M-18 0 h.2 M-4 0 h.2 M-17 12 h.2 M-5 12 h.2');
    shape(metal,'M17 8 L16 -12 L22 -20 L24 -10 L21 8Z');
  } else {
    line(ink,6,'M6 22 L26 -21'); line(gold,2.5,'M6 22 L26 -21');
    shape(enemy ? '#fc3920' : '#ffbd33','M24 -19 L9 -22 L13 -16 L8 -13 L21 -11Z',1.5);
    shape(light,'M22 -20 L31 -31 L30 -18 L24 -15Z');
  }
  shape('#875339','M15 -2 L21 -3 L22 3 L16 5Z',1.5);
  ctx.restore();
  if (unit.shield > 0) {
    ctx.strokeStyle = '#7CC8FF'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy + 1, 29, -0.8, 0.8); ctx.stroke();
  }
  if (unit.burn > 0) {
    ctx.fillStyle = '#FF7A3D'; ctx.beginPath(); ctx.arc(cx + 13, cy - 24, 3, 0, Math.PI * 2); ctx.fill();
  }
}

function drawWarlord(ctx, unit, state, x, y, miniature = false) {
  ctx.save(); ctx.translate(x, y);
  const rage = enraged(unit);
  const plate = (color, points) => {
    ctx.fillStyle = color; fillPoly(ctx, points); strokeShape(ctx, '#211526', 3); ctx.stroke();
  };
  ctx.fillStyle = '#220b14af'; ctx.beginPath(); ctx.ellipse(0,39,62,22,0,0,Math.PI*2); ctx.fill();
  if (rage) {
    for (let ray = 0; ray < 8; ray++) {
      ctx.save(); ctx.rotate(ray * Math.PI / 4);
      strokeShape(ctx,'#512521',6); const crack = new Path2D('M0 16 L8 48 L-2 59 L7 80'); ctx.stroke(crack);
      strokeShape(ctx,'#ff8226',2); ctx.stroke(crack); ctx.restore();
    }
    ctx.shadowColor = '#ff3100'; ctx.shadowBlur = 16;
    for (let index=0; index<32; index++) {
      const angle = index*Math.PI/16;
      const base = 56*Math.cos(angle), top = 40*Math.sin(angle)+8;
      const height = 38 + 26*Math.sin(index*13.5 + state.anim*7);
      ctx.fillStyle = index%2 ? '#ff4b08' : '#ffae19';
      fillPoly(ctx, [[base-11,top],[base+10,top],[base*1.23,top-height],[base,top-13],[base-13,top-28]]);
    }
    ctx.shadowBlur = 0;
  }
  plate('#a32229',[[-36,-23],[36,-23],[48,48],[0,38],[-48,48]]);
  for (const side of [-1,1]) {
    ctx.save(); ctx.scale(side,1);
    plate('#302439',[[4,12],[26,12],[36,44],[9,47]]);
    for (let spike = 0; spike < 3; spike++) {
      const root = 22 + spike * 11;
      plate('#e58d54',[[root-6,-20],[root+spike*5,-45+spike*4],[root+8,-18]]);
    }
    plate('#ffcb83',[[12,-27],[32,-41],[41,-60],[40,-32],[17,-14]]);
    plate('#574459',[[14,-23],[48,-31],[57,-3],[37,12],[13,1]]);
    plate('#ffb644',[[19,-23],[49,-33],[51,-24],[22,-13]]);
    plate('#ffe1a0',[[14,-25],[39,-42],[47,-62],[45,-32],[22,-11]]);
    ctx.restore();
  }
  plate('#352b40',[[-32,-16],[32,-16],[24,24],[0,36],[-24,24]]);
  plate('#ff7322',[[0,0],[11,15],[0,29],[-11,15]]);
  ctx.shadowColor = '#ff5818'; ctx.shadowBlur = 10; strokeShape(ctx,'#ff7624',3);
  ctx.stroke(new Path2D('M-23 -9 L-12 4 L-16 9 L0 16 L13 1 L19 4 L27 -10')); ctx.shadowBlur = 0;
  const haft = new Path2D('M-51 36 L48 -9');
  strokeShape(ctx,'#1c111c',10); ctx.stroke(haft); strokeShape(ctx,'#bc7741',5); ctx.stroke(haft);
  plate('#aaa0a0',[[29,-24],[56,-29],[48,-11],[65,1],[43,12],[36,-6]]);
  plate('#822336',[[34,-19],[48,-22],[43,-11],[56,0],[45,4]]);
  for (const side of [-1,1]) {
    const grip = side*23, level = 13-side*10;
    plate('#73333c',[[grip-10,level-6],[grip+6,level-10],[grip+10,level+5],[grip-5,level+10]]);
  }
  for (let mote=0; mote<8; mote++) {
    ctx.fillStyle = '#84756c'; ctx.fillRect(-52+mote*14,42+Math.sin(mote*4)*7,5,3);
  }
  plate('#160f21',[[-21,-36],[21,-36],[17,-7],[0,5],[-17,-7]]);
  plate('#ffbc43',[[-21,-32],[-25,-56],[-10,-43],[0,-65],[10,-43],[25,-56],[21,-32]]);
  ctx.fillStyle = '#ff5f1b'; fillPoly(ctx,[[-16,-24],[0,-19],[16,-24],[11,-15],[-11,-15]]);
  if (miniature) { ctx.restore(); return; }
  ctx.textAlign = 'center'; ctx.font = '900 17px system-ui';
  ctx.fillStyle = '#241322'; ctx.fillRect(-94,-107,188,36);
  ctx.fillStyle = '#ffe1a0'; ctx.fillText('ASHEN WARLORD',0,-87);
  ctx.fillStyle = '#ff4027'; ctx.fillRect(-90,-82,180*unit.hp/unit.maxHp,7);
  if (rage) {
    ctx.fillStyle = '#8d1b16'; ctx.fillRect(-58,42,116,25);
    ctx.fillStyle = '#fff1ae'; ctx.fillText('ENRAGED',0,61);
  }
  ctx.restore();
}

export function drawUnit(ctx, unit, state, options = {}) {
  const { x, y } = tileCenter(unit.x, unit.y);
  ctx.save();
  if (options.alpha !== undefined) ctx.globalAlpha = options.alpha;
  if (unit.alive && unit.hp > 0) {
    if (unit.boss) {
      if (!options.ghost) drawWarlord(ctx, unit, state, x+32, y+32);
      ctx.restore(); return;
    }
    ctx.save();
    ctx.shadowColor = '#10101cbb'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 3;
    drawSilhouette(ctx, unit, x, y, { ...options, board: true }); ctx.restore();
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
    for (let index=0; index<6; index++) {
      ctx.fillStyle = ['#433b40','#8d8081','#584644'][index%3];
      const left = x-22+index*7;
      fillPoly(ctx,[[left,y+18],[left+5,y+6+index%3*4],[left+13,y+19]]);
    }
    ctx.fillStyle = '#d3c4ab'; ctx.translate(x,y+10); ctx.rotate(-.52); ctx.fillRect(-16,-4,32,5); ctx.fillRect(-10,-10,4,17);
  }
  ctx.restore();
}

function drawConditions(ctx, unit, x, y) {
  const badges = [];
  if (shaken(unit)) badges.push(['!', '#ffce5c']);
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

export function drawCoverImpact(ctx, state) {
  const target = state.preview.target;
  const center = tileCenter(target.x, target.y);
  const layer = document.createElement('canvas');
  layer.width = layer.height = 256;
  const mask = layer.getContext('2d');
  const enemies = state.units.filter(unit => unit.faction === 'enemy' && Math.max(Math.abs(unit.x - target.x), Math.abs(unit.y - target.y)) <= 1);
  for (const unit of enemies) {
    const point = tileCenter(unit.x, unit.y);
    mask.save();
    mask.translate(128 + point.x - center.x, 128 + point.y - center.y);
    drawSilhouette(mask, unit, 0, 0, { board: true });
    mask.restore();
  }
  mask.globalCompositeOperation = 'source-in';
  mask.fillStyle = '#FF3B2F';
  mask.fillRect(0, 0, 256, 256);
  for (let angle = 0; angle < 2 * Math.PI; angle += Math.PI / 4) {
    ctx.drawImage(layer, center.x - 128 + 2 * Math.cos(angle), center.y - 128 + 2 * Math.sin(angle));
  }
  for (const unit of enemies) drawUnit(ctx, unit, state);
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#1A0A06';
  ctx.lineWidth = 8;
  ctx.textAlign = 'center';
  for (const fallen of state.knockouts) {
    const point = tileCenter(fallen.x,fallen.y);
    ctx.font = '900 18px system-ui'; ctx.lineWidth = 5;
    ctx.strokeText('KO',point.x+22,point.y+23); ctx.fillText('KO',point.x+22,point.y+23);
  }
  ctx.lineWidth = 7; ctx.font = `900 54px ${FONT}`;
  ctx.fillStyle = '#FFD23F';
  ctx.strokeText(state.coverCrit, center.x, center.y - 134);
  ctx.fillText(state.coverCrit, center.x, center.y - 134);
  ctx.fillStyle = '#7a1e18'; ctx.shadowColor = '#20131b'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 4;
  ctx.fill(new Path2D('M40 88 H432 L412 101 L427 110 L406 126 L422 150 H40Z'));
  ctx.shadowBlur = ctx.shadowOffsetY = 0;
  const gold = ctx.createLinearGradient(0, 99, 0, 132);
  gold.addColorStop(0, '#FFE7A8');
  gold.addColorStop(1, '#C8862E');
  ctx.fillStyle = gold;
  ctx.font = 'bold 40px Georgia, serif';
  ctx.lineWidth = 5;
  ctx.textAlign = 'left';
  ctx.strokeText('ASHEN BANNER', 54, 126);
  ctx.fillText('ASHEN BANNER', 54, 126);
  ctx.fillStyle = '#ffe5b2'; ctx.font = 'bold 13px system-ui'; ctx.letterSpacing = '2px';
  ctx.fillText('TURN-BASED TACTICS',56,144);
  ctx.restore();
}

export function drawUnits(ctx, state) {
  const sorted = state.units.slice().sort((a, b) => a.y - b.y);
  for (const unit of sorted) drawUnit(ctx, unit, state);
}

