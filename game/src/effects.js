import { COLORS, VIEW } from './config.js';
import { tileCenter } from './render-board.js';

export function updateEffects(state, delta) {
  const step = Math.min(0.05, Math.max(0, delta));
  for (const effect of state.effects) effect.age += step;
  for (const floater of state.floaters) floater.age += step;
  for (const particle of state.particles) particle.age += step;
  for (const unit of state.units) unit.hitFlash = Math.max(0, (unit.hitFlash ?? 0) - step);
  state.effects = state.effects.filter((effect) => effect.age < effect.duration);
  state.floaters = state.floaters.filter((floater) => floater.age < floater.duration);
  state.particles = state.particles.filter((particle) => particle.age < particle.duration);
  state.bannerTimer = Math.max(0, state.bannerTimer - step);
  state.shake = Math.max(0, state.shake - step);
  state.anim += step;
}

function lerp(a, b, amount) { return a + (b - a) * amount; }
function pointAt(cell, amount) {
  const from = tileCenter(cell[0], cell[1]);
  return { x: from.x, y: from.y - 9 };
}

export function drawEffects(ctx, state) {
  for (const effect of state.effects) {
    const progress = Math.min(1, effect.age / effect.duration);
    ctx.save();
    if (effect.kind === 'arrow') {
      const from = pointAt(effect.from, 0);
      const to = pointAt(effect.to, 1);
      ctx.globalAlpha = 1 - progress * 0.25;
      ctx.strokeStyle = effect.color ?? '#fff';
      ctx.lineWidth = 3;
      ctx.shadowColor = effect.color ?? '#fff'; ctx.shadowBlur = 10;
      const tail = Math.max(0, progress - 0.2);
      const arcPoint = (amount) => ({ x: lerp(from.x, to.x, amount), y: lerp(from.y, to.y, amount) - Math.sin(amount * Math.PI) * 28 });
      const tailPoint = arcPoint(tail);
      const headPoint = arcPoint(progress);
      ctx.beginPath();
      ctx.moveTo(tailPoint.x, tailPoint.y);
      ctx.quadraticCurveTo((tailPoint.x + headPoint.x) / 2, (tailPoint.y + headPoint.y) / 2 - 5, headPoint.x, headPoint.y);
      ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(headPoint.x, headPoint.y, 4, 0, Math.PI * 2); ctx.fill();
    } else if (effect.kind === 'shot' || effect.kind === 'slash' || effect.kind === 'lunge' || effect.kind === 'cinder') {
      const from = pointAt(effect.from, 0);
      const to = pointAt(effect.to, 1);
      ctx.globalAlpha = 1 - progress * 0.25;
      ctx.strokeStyle = effect.color ?? '#fff'; ctx.lineWidth = 4;
      ctx.shadowColor = effect.color ?? '#fff'; ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(lerp(from.x, to.x, Math.max(0, progress - 0.18)), lerp(from.y, to.y, Math.max(0, progress - 0.18)));
      ctx.lineTo(lerp(from.x, to.x, progress), lerp(from.y, to.y, progress));
      ctx.stroke();
    } else if (effect.kind === 'pierce') {
      const from = pointAt(effect.from, 0);
      const to = pointAt(effect.to, 1);
      ctx.globalAlpha = 1 - progress;
      if (effect.count > 1) {
        ctx.save(); ctx.globalAlpha = 1;
        const boss = state.units.find(unit => unit.boss && unit.x === effect.to[0] && unit.y === effect.to[1]);
        const badgeX = boss ? to.x + 32 : 857;
        const badgeY = boss ? Math.max(100,to.y - 103) : 100;
        ctx.fillStyle = COLORS.gold; ctx.fillRect(badgeX-66,badgeY,132,32);
        ctx.fillStyle = COLORS.panel; ctx.textAlign = 'center'; ctx.font = '900 19px system-ui';
        ctx.fillText('CHAIN ×' + effect.count, badgeX, badgeY+23); ctx.restore();
      }
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 7; ctx.shadowColor = '#7CC8FF'; ctx.shadowBlur = 11;
      ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(lerp(from.x, to.x, Math.max(progress, 0.8)), lerp(from.y, to.y, Math.max(progress, 0.8))); ctx.stroke();
      ctx.strokeStyle = '#7CC8FF'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(from.x, from.y + 5); ctx.lineTo(to.x, to.y + 5); ctx.stroke();
    } else if (effect.kind === 'burst') {
      const center = tileCenter(effect.x, effect.y);
      ctx.translate(center.x, center.y);
      const radius = 14 + 123 * (1 - (1-progress)**2);
      ctx.globalAlpha = Math.min(1, (1-progress)*2);
      const glow = ctx.createRadialGradient(0,0,0,0,0,radius*1.5);
      glow.addColorStop(0, '#ffdb5630'); glow.addColorStop(.55, '#ff440099'); glow.addColorStop(1, '#ff260000');
      ctx.fillStyle = glow; ctx.fillRect(-220,-220,440,440);
      ctx.shadowColor = '#ff4100'; ctx.shadowBlur = 20;
      for (const [color,width] of [['#ff3908',22],['#ff9b0b',12],['#fff9ac',5]]) {
        ctx.strokeStyle = color; ctx.lineWidth = width;
        ctx.beginPath(); ctx.arc(0,0,radius,0,Math.PI*2); ctx.stroke();
      }
      ctx.shadowBlur = 0;
      for (let index=0; index<112; index++) {
        ctx.save(); ctx.rotate(index*2.4 + progress*.7);
        const length = 9 + (index*71%43)*(1-progress);
        const offset = radius + (index%3 ? 0 : (index%11-5)*12);
        ctx.fillStyle = index%3 ? '#ff6b08' : '#ffe779';
        ctx.beginPath(); ctx.moveTo(offset-4,-5); ctx.lineTo(offset+length, -length*.48);
        ctx.lineTo(offset+7,4); ctx.fill();
        ctx.fillStyle = '#fff9b3'; ctx.fillRect(offset+length+progress*44,0,5,3); ctx.restore();
      }
    } else if (effect.kind === 'ward') {
      const center = tileCenter(effect.x, effect.y);
      ctx.globalAlpha = Math.min(1, (1 - progress) * 2);
      ctx.strokeStyle = '#7CC8FF'; ctx.lineWidth = 3; ctx.fillStyle = 'rgba(63,169,245,.35)';
      ctx.beginPath();
      for (let i = 0; i < 6; i += 1) {
        const angle = i * Math.PI / 3 + Math.PI / 6;
        const x = center.x + Math.cos(angle) * (28 + progress * 4);
        const y = center.y + Math.sin(angle) * (28 + progress * 4);
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.clip(); ctx.strokeStyle = 'rgba(214,244,255,.35)'; ctx.lineWidth = 1;
      for (let row = -3; row <= 3; row++) for (let col = -3; col <= 3; col++) {
        ctx.beginPath();
        for (let corner = 0; corner < 6; corner++) {
          const angle = (corner + 0.5) * Math.PI / 3;
          ctx.lineTo(center.x + (col + (row % 2) / 2) * 14 + 8 * Math.cos(angle), center.y + row * 12 + 8 * Math.sin(angle));
        }
        ctx.closePath(); ctx.stroke();
      }
    } else if (effect.kind === 'slam' || effect.kind === 'telegraph') {
      const center = tileCenter(effect.x, effect.y);
      ctx.globalAlpha = effect.kind === 'slam' ? 1 - progress : 0.75;
      ctx.strokeStyle = effect.kind === 'slam' ? '#FF7A3D' : '#FFD34D';
      ctx.lineWidth = effect.kind === 'slam' ? 7 : 3;
      ctx.setLineDash(effect.kind === 'telegraph' ? [7, 5] : []);
      ctx.beginPath(); ctx.arc(center.x, center.y, 22 + progress * 45, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      if (effect.kind === 'telegraph') {
        ctx.fillStyle = '#FFD34D'; ctx.font = 'bold 18px system-ui'; ctx.textAlign = 'center'; ctx.fillText('!', center.x, center.y + 6);
      }
    } else if (effect.kind === 'heal') {
      const from = pointAt(effect.from, 0); const to = pointAt(effect.to, 1);
      ctx.globalAlpha = 1 - progress; ctx.strokeStyle = effect.color; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.quadraticCurveTo((from.x + to.x) / 2, Math.min(from.y, to.y) - 32, to.x, to.y); ctx.stroke();
    }
    if (['heal','ward','lunge','pierce','slam'].includes(effect.kind)) {
      const center = effect.to ? pointAt(effect.to) : tileCenter(effect.x,effect.y);
      ctx.translate(center.x,center.y); ctx.globalAlpha = 1-progress;
      ctx.fillStyle = effect.color ?? (effect.kind === 'ward' ? COLORS.moveEdge : COLORS.ember);
      for (let index=0; index<18; index++) {
        ctx.rotate(Math.PI/9); ctx.fillRect(14+progress*(40+index%4*12),0,12,3);
      }
    }
    ctx.restore();
  }
  for (const floater of state.floaters) {
    const center = tileCenter(floater.x, floater.y);
    const rise = Math.min(22, floater.age * 28) + (floater.kind === 'crit' ? 32 : 0);
    ctx.save(); ctx.globalAlpha = Math.min(1, 2 - 2*floater.age/floater.duration);
    ctx.font = `900 ${floater.kind === 'damage' ? 34 : floater.kind === 'spell' ? 35 : floater.kind === 'crit' ? 30 : floater.kind === 'miss' ? 22 : 26}px system-ui`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = '#17191d';
    ctx.strokeText(floater.text, center.x, center.y - 21 - rise);
    ctx.fillStyle = floater.color; ctx.fillText(floater.text, center.x, center.y - 21 - rise);
    ctx.restore();
  }
  for (const particle of state.particles) {
    const center = tileCenter(particle.x, particle.y);
    const progress = particle.age / particle.duration;
    for (let mote = 0; mote < 9; mote += 1) {
      const angle = (mote / 9) * Math.PI * 2;
      const radius = 5 + progress * (16 + mote % 3 * 4);
      ctx.globalAlpha = 1 - progress;
      ctx.fillStyle = mote % 2 ? '#6D5346' : '#E8562A';
      ctx.beginPath(); ctx.arc(center.x + Math.cos(angle) * radius, center.y + Math.sin(angle) * radius, 2 + (mote % 2), 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

export function drawTurnBanner(ctx, state) {
  if (!state.banner || state.bannerTimer <= 0) return;
  if (state.effects.length || state.floaters.length) return;
  const elapsed = 1.35 - state.bannerTimer;
  const entered = Math.min(1, elapsed / 0.24);
  const leaving = Math.min(1, state.bannerTimer / 0.2);
  const x = VIEW.width / 2 + (1 - entered) * VIEW.width;
  ctx.save(); ctx.globalAlpha = Math.min(0.88, entered * 4, leaving * 4);
  ctx.fillStyle = 'rgba(20,23,28,.9)'; ctx.fillRect(0, 295, VIEW.width, 120);
  ctx.fillStyle = '#E8C15A'; ctx.fillRect(0, 295, VIEW.width, 2); ctx.fillRect(0, 413, VIEW.width, 2);
  ctx.font = '900 56px system-ui'; ctx.textAlign = 'center'; ctx.letterSpacing = '4px';
  ctx.fillStyle = '#F2EEE6'; ctx.fillText(state.banner, x, 371);
  ctx.restore();
}

