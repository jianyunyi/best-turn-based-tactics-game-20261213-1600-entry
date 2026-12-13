import { CLASS_STATS, COLORS, FONT, HEROES, OBJECTIVES, VIEW } from './config.js';
import { abilityName } from './units.js';
import { drawMiniature } from './render-units.js';

function panel(ctx, x, y, w, h, title = '') {
  ctx.fillStyle = 'rgba(20,23,28,.94)'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = COLORS.panelEdge; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  if (title) {
    ctx.fillStyle = COLORS.bar; ctx.fillRect(x + 2, y + 2, w - 4, 35);
    ctx.fillStyle = COLORS.gold; ctx.fillRect(x + 2, y + 36, w - 4, 2);
    ctx.fillStyle = COLORS.text; ctx.font = `800 19px ${FONT}`; ctx.textAlign = 'left';
    ctx.fillText(title, x + 14, y + 26);
  }
}

function outlinedText(ctx, text, x, y, size, color = COLORS.text, align = 'left', weight = 800) {
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.lineJoin = 'round'; ctx.lineWidth = 3;
  ctx.strokeStyle = '#151719'; ctx.strokeText(text, x, y);
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}

function portrait(ctx, unit, x, y, size = 46) {
  ctx.fillStyle = unit.faction === 'ally' ? '#17323a' : '#3b211f';
  ctx.fillRect(x, y, size, size);
  ctx.strokeStyle = unit.faction === 'ally' ? '#2FB4D8' : '#B0302A'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);
  drawMiniature(ctx, unit, x + size / 2, y + size / 2 - 2, size - 3);
  const step = (size - 8) / 5;
  for (let pip = 0; pip < 5; pip++) {
    ctx.fillStyle = pip >= 5 * unit.hp / unit.maxHp ? '#101318' : unit.faction === 'ally' ? '#4FD17A' : '#E04A3A';
    ctx.fillRect(x + 4 + pip * step, y + size - 6, step - 1, 3);
  }
}

export function drawInitiative(ctx, state) {
  ctx.fillStyle = '#14171C'; ctx.fillRect(0, 0, VIEW.width, 64);
  ctx.fillStyle = '#E8C15A'; ctx.fillRect(0, 62, VIEW.width, 2);
  const shown = state.order.slice(state.orderIndex, state.orderIndex + 10);
  let x = 25;
  for (const id of shown) {
    const unit = state.units.find((entry) => entry.id === id);
    if (!unit) continue;
    const current = id === state.activeId;
    const size = current ? 46 : 40;
    const y = current ? 15 : 12;
    if (current) {
      ctx.fillStyle = 'rgba(232,193,90,.18)'; ctx.fillRect(x - 4, 1, 64, 61);
      ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 3; ctx.strokeRect(x - 3, 3, 62, 59);
      ctx.fillStyle = '#14171C'; ctx.fillRect(x + 6, 4, 34, 13);
      ctx.fillStyle = COLORS.gold; ctx.font = `900 11px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('NOW', x + size / 2, 14);
    }
    portrait(ctx, unit, x + 5, y, size);
    x += current ? 70 : 58;
  }
  if (state.order.length - state.orderIndex > 10) {
    ctx.fillStyle = COLORS.muted; ctx.font = `700 18px ${FONT}`; ctx.fillText(`+${state.order.length - state.orderIndex - 10}`, x, 38);
  }
  ctx.textAlign = 'right'; ctx.fillStyle = COLORS.muted; ctx.font = `700 15px ${FONT}`;
  ctx.fillText(`ROUND ${String(state.round).padStart(2, '0')}  ·  ${state.phase === 'enemy' ? 'ASHEN LEGION' : 'BANNER COMPANY'}`, 1235, 38);
  ctx.textAlign = 'left';
}

function reasonRow(ctx, label, value, x, y) {
  ctx.font = `700 17px ${FONT}`; ctx.textAlign = 'left';
  ctx.fillStyle = value > 0 ? COLORS.green : COLORS.red;
  ctx.fillText(value > 0 ? '＋' : '−', x, y);
  ctx.fillStyle = COLORS.muted; ctx.fillText(`${label} ${Math.abs(value)}%`, x + 22, y);
}

function drawPreview(ctx, state) {
  const x = 960; const y = 88; const w = 280; const h = 392;
  panel(ctx, x, y, w, h, 'COMBAT PREVIEW');
  const preview = state.preview;
  if (!preview) {
    ctx.fillStyle = COLORS.muted; ctx.font = `600 17px ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText('Choose a target', x + w / 2, y + 93);
    ctx.fillText('to read the odds.', x + w / 2, y + 119);
    ctx.textAlign = 'left';
    return;
  }
  const target = preview.target;
  const defender = target.className === 'Warlord' ? 'ASHEN WARLORD' : target.className.toUpperCase();
  ctx.fillStyle = COLORS.muted; ctx.font = `700 15px ${FONT}`; ctx.fillText(defender, x + 16, y + 61);
  ctx.fillStyle = COLORS.text; ctx.font = `700 18px ${FONT}`; ctx.fillText(`HP ${target.hp} / ${target.maxHp}`, x + 16, y + 84);
  ctx.fillStyle = '#1a2025'; ctx.fillRect(x + 16, y + 96, w - 32, 8);
  ctx.fillStyle = '#E04A3A'; ctx.fillRect(x + 17, y + 97, (w - 34) * Math.max(0, target.hp / target.maxHp), 6);
  ctx.fillStyle = COLORS.muted; ctx.font = `800 13px ${FONT}`; ctx.fillText('HIT CHANCE', x + 16, y + 139);
  ctx.fillStyle = COLORS.gold; ctx.font = `900 38px ${FONT}`; ctx.fillText(`${preview.chance}%`, x + 15, y + 180);
  ctx.fillStyle = COLORS.muted; ctx.font = `800 13px ${FONT}`; ctx.fillText('DAMAGE', x + 154, y + 139);
  ctx.fillStyle = COLORS.text; ctx.font = `900 38px ${FONT}`; ctx.fillText(`${preview.damage}`, x + 154, y + 180);
  ctx.fillStyle = COLORS.muted; ctx.font = `700 16px ${FONT}`; ctx.fillText(`CRIT ${preview.crit}%`, x + 16, y + 207);
  ctx.fillStyle = COLORS.gold; ctx.fillRect(x + 16, y + 224, w - 32, 1);
  ctx.fillStyle = COLORS.text; ctx.font = `800 15px ${FONT}`; ctx.fillText('MODIFIERS', x + 16, y + 250);
  const reasons = preview.reasons.slice(0, 3);
  if (!reasons.length) {
    ctx.fillStyle = COLORS.muted; ctx.font = `600 17px ${FONT}`; ctx.fillText('Clear shot', x + 17, y + 278);
  } else reasons.forEach((reason, index) => reasonRow(ctx, reason.label, reason.value, x + 17, y + 278 + index * 24));
  if (preview.counter) {
    const { reason, damage, chance } = preview.counter;
    ctx.fillStyle = COLORS.moveEdge; ctx.font = '700 15px system-ui'; ctx.textAlign = 'left';
    ctx.fillText('Counter: ' + (reason ? 'none — ' + reason : damage + ' @ ' + chance + '%'), x + 16, y + 350);
  }
  if (preview.landing?.pushed) {
    ctx.fillStyle = COLORS.gold; ctx.font = `700 15px ${FONT}`;
    ctx.fillText(`GHOST → ${preview.landing.terrain ?? 'OPEN GROUND'}`, x + 16, y + h - 18);
  }
  if (target.hp <= preview.damage) {
    ctx.fillStyle = COLORS.red; ctx.font = `900 17px ${FONT}`; ctx.textAlign = 'right';
    ctx.fillText('☠ FINISH', x + w - 16, y + h - 18); ctx.textAlign = 'left';
  }
}

function drawUnitCard(ctx, state) {
  const x = 960; const y = 500; const w = 280; const h = 164;
  panel(ctx, x, y, w, h, 'SELECTED COMPANY');
  const unit = state.units.find((entry) => entry.id === state.selectedId) ?? state.units.find((entry) => entry.id === state.activeId);
  if (!unit) return;
  portrait(ctx, unit, x + 14, y + 48, 48);
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.text; ctx.font = `900 19px ${FONT}`; ctx.fillText(unit.className.toUpperCase(), x + 74, y + 65);
  ctx.fillStyle = COLORS.muted; ctx.font = `700 15px ${FONT}`; ctx.fillText(`${unit.hp}/${unit.maxHp} HP  ·  ATK ${unit.atk}`, x + 74, y + 88);
  ctx.fillStyle = COLORS.gold; ctx.font = `800 16px ${FONT}`; ctx.fillText(abilityName(unit).toUpperCase(), x + 14, y + 123);
  ctx.fillStyle = COLORS.muted; ctx.font = `600 14px ${FONT}`; ctx.fillText(`MOVE ${unit.move}  ·  RANGE ${unit.range}`, x + 14, y + 148);
}

export function drawBattleUI(ctx, state) {
  drawInitiative(ctx, state);
  drawPreview(ctx, state);
  drawUnitCard(ctx, state);
  const map = OBJECTIVES[state.mapIndex];
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(20,23,28,.9)'; ctx.fillRect(40, 665, 896, 38);
  ctx.fillStyle = COLORS.gold; ctx.font = `800 15px ${FONT}`; ctx.fillText(map.title, 50, 690);
  ctx.fillStyle = COLORS.text; ctx.font = `600 15px ${FONT}`; ctx.fillText(`OBJECTIVE  ${map.goal}`, 320, 690);
  if (!state.frozen && state.lastJournal) {
    ctx.fillStyle = COLORS.muted; ctx.font = `700 12px ${FONT}`; ctx.textAlign = 'right';
    ctx.fillText(`${state.lastJournal.label}  ${state.lastJournal.message.slice(0, 30)}`, 925, 690);
    ctx.textAlign = 'left';
  }
  if (state.mode === 'ability') {
    ctx.fillStyle = 'rgba(20,23,28,.92)'; ctx.fillRect(695, 670, 240, 30);
    ctx.fillStyle = COLORS.gold; ctx.font = `800 14px ${FONT}`; ctx.textAlign = 'right'; ctx.fillText('ABILITY TARGETING  ·  ESC CANCEL', 924, 691); ctx.textAlign = 'left';
  }
  ctx.fillStyle = '#14171C'; ctx.fillRect(960, 672, 280, 30);
  ctx.fillStyle = COLORS.muted; ctx.font = `700 11px ${FONT}`; ctx.fillText('1–5 ABILITY · U UNDO · SPACE WAIT · E END · M SOUND', 967, 692);
}

function parchment(ctx) {
  ctx.fillStyle = '#C9B58A'; ctx.fillRect(0, 0, 1280, 720);
  for (let index = 0; index < 19; index += 1) {
    const x = (index * 173 + 21) % 1280;
    const y = (index * 97 + 13) % 720;
    ctx.fillStyle = 'rgba(91,70,43,.05)'; ctx.beginPath(); ctx.arc(x, y, 18 + index % 24, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#8A7550'; ctx.lineWidth = 3; ctx.strokeRect(15, 15, 1250, 690);
}

function drawCampaignNode(ctx, x, y, label, title, status, stars, objective) {
  const color = status === 'done' ? '#E8C15A' : status === 'current' ? '#B0302A' : '#77766f';
  ctx.save();
  ctx.fillStyle = 'rgba(36,34,29,.2)'; ctx.beginPath(); ctx.arc(x, y + 4, 50, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = status === 'locked' ? '#aaa38f' : '#332d26'; ctx.beginPath(); ctx.arc(x, y, 47, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = status === 'current' ? 5 : 4; ctx.setLineDash(status === 'done' ? [] : [8, 5]);
  ctx.beginPath(); ctx.arc(x, y, 43, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = color; ctx.font = `900 30px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(label, x, y + 11);
  if (status === 'locked') { ctx.fillStyle = '#4f4d48'; ctx.font = `900 24px ${FONT}`; ctx.fillText('▣', x, y + 56); }
  ctx.fillStyle = '#372c1f'; ctx.font = `900 20px ${FONT}`; ctx.fillText(title, x, y + 74);
  ctx.fillStyle = '#77664a'; ctx.font = `600 15px ${FONT}`; ctx.fillText(objective, x, y + 96);
  ctx.fillStyle = '#a87e21'; ctx.font = `900 21px ${FONT}`; ctx.fillText(stars || '☆ ☆ ☆', x, y + 122);
  ctx.restore();
}

function drawHeroCard(ctx, unit, x, y, index) {
  ctx.fillStyle = '#e0d0aa'; ctx.fillRect(x, y, 224, 136);
  ctx.strokeStyle = '#8A7550'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, 222, 134);
  ctx.fillStyle = index % 2 ? '#38505a' : '#2b3438';
  ctx.beginPath(); ctx.arc(x + 40, y + 42, 28, 0, Math.PI * 2); ctx.fill();
  drawMiniature(ctx, unit, x + 40, y + 42, 60);
  ctx.textAlign = 'left'; ctx.fillStyle = '#342c22'; ctx.font = `900 17px ${FONT}`; ctx.fillText(unit.className.toUpperCase(), x + 78, y + 29);
  const ranks = { 'Banner Bearer': 'BEARER', 'Road Veteran': 'VETERAN', 'Ember Guard': 'EMBER', 'Standard Keeper': 'KEEPER', 'Ashen Champion': 'CHAMPION' };
  ctx.fillStyle = '#685840'; ctx.font = `700 13px ${FONT}`; ctx.fillText(`${ranks[unit.rank] ?? 'BEARER'} · LV ${unit.level}`, x + 78, y + 52);
  ctx.fillStyle = '#9b2620'; ctx.font = `900 15px ${FONT}`; ctx.fillText(`${abilityName(unit).toUpperCase()}`, x + 12, y + 90);
  ctx.fillStyle = '#493f30'; ctx.font = `700 14px ${FONT}`; ctx.fillText(`HP ${unit.maxHp}   ATK ${unit.atk}   MOV ${unit.move}`, x + 12, y + 119);
}

function drawUpgradeCard(ctx, option, x, y, selected = false) {
  const rare = option.rarity === 'EPIC' ? '#B57CFF' : option.rarity === 'RARE' ? '#3FA9F5' : '#A9B0BA';
  ctx.fillStyle = '#1c2024'; ctx.fillRect(x, y, 238, 75);
  ctx.fillStyle = rare; ctx.fillRect(x, y, 6, 75);
  ctx.strokeStyle = selected ? COLORS.gold : '#3A4250'; ctx.lineWidth = selected ? 3 : 1; ctx.strokeRect(x + 1, y + 1, 236, 73);
  ctx.fillStyle = rare; ctx.font = `900 12px ${FONT}`; ctx.fillText(option.rarity, x + 14, y + 18);
  ctx.fillStyle = COLORS.text; ctx.font = `900 16px ${FONT}`; ctx.fillText(option.title, x + 14, y + 39);
  ctx.fillStyle = COLORS.muted; ctx.font = `700 14px ${FONT}`; ctx.fillText(option.text, x + 14, y + 60);
}

export function drawCampaign(ctx, state) {
  parchment(ctx);
  ctx.fillStyle = '#342a1f'; ctx.font = `900 39px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('ASHEN BANNER', 54, 60);
  ctx.fillStyle = '#806b4a'; ctx.font = `800 18px ${FONT}`; ctx.fillText('THE COMPANY MARCHES EAST', 57, 88);
  ctx.fillStyle = '#342a1f'; ctx.font = `700 17px ${FONT}`; ctx.textAlign = 'right'; ctx.fillText(`SPOILS  ${state.spoils}  ✦`, 1215, 56);
  ctx.textAlign = 'left';
  ctx.strokeStyle = '#8A7550'; ctx.lineWidth = 4; ctx.setLineDash([9, 7]);
  ctx.beginPath(); ctx.moveTo(240, 164); ctx.quadraticCurveTo(640, 110, 1035, 164); ctx.stroke(); ctx.setLineDash([]);
  const first = state.campaignCleared >= 1 ? '★★★' : '';
  drawCampaignNode(ctx, 240, 170, 'I', 'RIVERBEND AMBUSH', state.campaignCleared > 0 ? 'done' : state.mapIndex === 0 ? 'current' : 'done', first, '☠  ROUT THE LEGION');
  drawCampaignNode(ctx, 640, 170, 'II', 'CINDERWOOD PASS', state.campaignCleared > 1 ? 'done' : state.mapIndex === 1 ? 'current' : 'locked', state.campaignCleared > 1 ? '★★★' : '', '⚑  SEIZE THE BANNER');
  drawCampaignNode(ctx, 1035, 170, 'III', 'THRONE OF ASH', state.mapIndex === 2 && state.campaignCleared < 3 ? 'current' : state.campaignCleared >= 3 ? 'done' : 'locked', state.campaignCleared >= 3 ? '★★★' : '', '♜  DEFEAT THE WARLORD');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#574834'; ctx.font = `900 19px ${FONT}`; ctx.fillText('BANNER COMPANY  ·  VETERAN ROSTER', 54, 326);
  const roster = state.roster.length ? state.roster : HEROES.map((name, index) => ({ className: name, ...CLASS_STATS[name], hp: CLASS_STATS[name].hp, maxHp: CLASS_STATS[name].hp, level: 1, glyph: CLASS_STATS[name].glyph }));
  roster.forEach((unit, index) => drawHeroCard(ctx, unit, 54 + index * 234, 344, index));
  ctx.fillStyle = '#574834'; ctx.font = `900 18px ${FONT}`;
  const doctrineTitle = state.upgradeChoice ? 'FIELD DOCTRINE  ·  SELECTED FOR THIS MARCH' : state.campaignCleared > 0 ? 'FIELD DOCTRINE  ·  CHOOSE AN UPGRADE' : 'FIELD DOCTRINE  ·  UNLOCKS AFTER VICTORY';
  ctx.fillText(doctrineTitle, 54, 516);
  const options = [
    { rarity: 'COMMON', title: 'LONGER STRIDE', text: '+1 movement company-wide' },
    { rarity: 'RARE', title: 'HARDENED LINE', text: '+2 maximum health to all' },
    { rarity: 'EPIC', title: 'EMBER MASTERY', text: 'Stronger signature abilities' },
  ];
  options.forEach((option, index) => drawUpgradeCard(ctx, option, 54 + index * 248, 529, state.upgradeChoice === ['march', 'vitality', 'mastery'][index]));
  ctx.fillStyle = '#E8C15A'; ctx.fillRect(1001, 623, 225, 57);
  ctx.fillStyle = '#211d17'; ctx.font = `900 23px ${FONT}`; ctx.textAlign = 'center';
  ctx.fillText(state.campaignCleared >= 3 ? 'NEW CAMPAIGN' : `DEPLOY  ·  ${state.mapIndex + 1}`, 1113, 661);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#766447'; ctx.font = `700 14px ${FONT}`;
  ctx.fillText(state.upgradeChoice ? 'Doctrine chosen. Deploy to continue the march.  ·  Mouse / keyboard ready.' : 'Choose a doctrine after your first victory.  ·  Mouse / keyboard ready.', 54, 642);
}

function drawTitleBackdrop(ctx) {
  ctx.fillStyle = '#14171c'; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#293b32'; ctx.fillRect(0, 120, 1280, 600);
  for (let y = 0; y < 8; y += 1) for (let x = 0; x < 14; x += 1) {
    ctx.fillStyle = (x + y) % 2 ? '#5E7A45' : '#4F6838';
    ctx.fillRect(192 + x * 64, 150 + y * 64, 63, 63);
    ctx.strokeStyle = 'rgba(0,0,0,.24)'; ctx.strokeRect(192 + x * 64, 150 + y * 64, 64, 64);
  }
  ctx.fillStyle = '#2E6F8E'; ctx.fillRect(192 + 6 * 64, 150 + 5 * 64, 128, 64);
  ctx.fillStyle = '#2F5A3A'; ctx.fillRect(192 + 4 * 64, 150 + 2 * 64, 64, 64);
}

export function drawTitle(ctx, state, howTo = false) {
  drawTitleBackdrop(ctx);
  ctx.fillStyle = 'rgba(12,15,19,.8)'; ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8C15A'; ctx.font = `900 72px ${FONT}`; ctx.fillText('ASHEN BANNER', 640, 171);
  ctx.fillStyle = '#D5DED9'; ctx.font = `700 24px ${FONT}`; ctx.fillText('HOLD THE LINE. TURN THE ASHEN TIDE.', 640, 212);
  const titlePanelHeight = howTo ? 325 : state.saveAvailable ? 350 : 260;
  ctx.fillStyle = 'rgba(20,23,28,.94)'; ctx.fillRect(410, 270, 460, titlePanelHeight);
  ctx.strokeStyle = '#3A4250'; ctx.lineWidth = 2; ctx.strokeRect(411, 271, 458, titlePanelHeight - 2);
  if (howTo) {
    ctx.fillStyle = COLORS.gold; ctx.font = `900 27px ${FONT}`; ctx.fillText('FIELD MANUAL', 640, 316);
    ctx.textAlign = 'left'; ctx.fillStyle = COLORS.text; ctx.font = `600 18px ${FONT}`;
    const lines = [
      'Select a hero, move across blue tiles, then strike.',
      'Hover for odds. Click an enemy to strike.',
      '1–5 selects your class ability; Esc cancels.',
      'Space waits. E ends the active unit’s turn.',
      'Forest blocks arrows; high ground extends range.',
      'River costs two steps. Fire burns. Forts heal.',
      'Hold Shift to see enemy threats in red.',
    ];
    lines.forEach((line, index) => ctx.fillText(line, 454, 359 + index * 29));
    ctx.textAlign = 'center'; ctx.fillStyle = COLORS.gold; ctx.font = `800 17px ${FONT}`; ctx.fillText('CLICK OR PRESS ESC TO RETURN', 640, 559);
  } else {
    ctx.fillStyle = COLORS.gold; ctx.font = `900 27px ${FONT}`; ctx.fillText('THREE MAPS. ONE COMPANY.', 640, 328);
    ctx.fillStyle = COLORS.text; ctx.font = `600 18px ${FONT}`;
    ctx.fillText('A hand-drawn tactical campaign against the Ashen Legion.', 640, 365);
    const newY = state.saveAvailable ? 378 : 414;
    ctx.fillStyle = '#E8C15A'; ctx.fillRect(485, newY, 310, 62);
    ctx.fillStyle = '#17191C'; ctx.font = `900 24px ${FONT}`; ctx.fillText('NEW CAMPAIGN', 640, newY + 40);
    if (state.saveAvailable) {
      ctx.fillStyle = '#2D3940'; ctx.fillRect(485, 451, 310, 59);
      ctx.strokeStyle = '#7CC8FF'; ctx.lineWidth = 2; ctx.strokeRect(486, 452, 308, 57);
      ctx.fillStyle = COLORS.text; ctx.font = `900 21px ${FONT}`; ctx.fillText('CONTINUE MARCH', 640, 489);
      ctx.fillStyle = COLORS.muted; ctx.font = `700 16px ${FONT}`; ctx.fillText('HOW TO PLAY', 640, 544);
      ctx.fillText(`SOUND  ${state.muted ? 'OFF' : 'ON'}  ·  M TOGGLE`, 640, 578);
    } else {
      ctx.fillStyle = COLORS.muted; ctx.font = `700 17px ${FONT}`; ctx.fillText('HOW TO PLAY', 640, 521);
      ctx.fillText(`SOUND  ${state.muted ? 'OFF' : 'ON'}  ·  M TOGGLE`, 640, 557);
    }
  }
  ctx.textAlign = 'left';
}

export function drawVictory(ctx, state, defeat = false) {
  ctx.fillStyle = 'rgba(14,16,20,.76)'; ctx.fillRect(0, 64, 1280, 656);
  const boxY = defeat ? 125 : 87;
  ctx.fillStyle = 'rgba(20,23,28,.97)'; ctx.fillRect(236, boxY, 808, defeat ? 470 : 558);
  ctx.strokeStyle = defeat ? '#B0302A' : COLORS.gold; ctx.lineWidth = 3; ctx.strokeRect(238, boxY + 2, 804, defeat ? 466 : 554);
  ctx.textAlign = 'center';
  ctx.fillStyle = defeat ? '#FF6B5A' : COLORS.gold; ctx.font = `900 78px ${FONT}`;
  ctx.fillText(defeat ? 'DEFEAT' : 'VICTORY', 640, boxY + 103);
  ctx.fillStyle = COLORS.text; ctx.font = `700 20px ${FONT}`;
  ctx.fillText(defeat ? 'The banner falls, but the company can rise again.' : OBJECTIVES[state.mapIndex].title, 640, boxY + 136);
  if (!defeat) {
    ctx.fillStyle = COLORS.gold; ctx.font = `900 76px ${FONT}`; ctx.fillText('★'.repeat(state.stars || 3).split('').join('  '), 640, boxY + 227);
    const conditions = ['Objective secured', '3+ standing  /  By round 7', '4+ standing  /  By round 4'];
    ctx.fillStyle = COLORS.muted; ctx.font = '700 17px system-ui';
    ctx.fillText(conditions[state.stars - 1] + (state.stars > 1 ? '  /  Objective secured' : ''), 640, boxY + 255);
    const stats = [
      [`${state.round}`, 'TURNS'],
      [`${state.units.filter((unit) => unit.faction === 'ally' && unit.alive).length}`, 'SURVIVORS'],
      [`${state.score.kills}`, 'KILLS'],
      [`${state.score.damage}`, 'DAMAGE'],
    ];
    stats.forEach(([number, label], index) => {
      const x = 340 + index * 200;
      ctx.fillStyle = '#1E242D'; ctx.fillRect(x - 77, boxY + 286, 154, 104);
      ctx.fillStyle = COLORS.text; ctx.font = `900 40px ${FONT}`; ctx.fillText(number, x, boxY + 333);
      ctx.fillStyle = COLORS.muted; ctx.font = `800 14px ${FONT}`; ctx.fillText(label, x, boxY + 366);
    });
    ctx.fillStyle = COLORS.gold; ctx.font = `800 19px ${FONT}`; ctx.fillText(`SPOILS  +${state.spoils} ✦`, 640, boxY + 425);
  }
  ctx.fillStyle = defeat ? '#B0302A' : COLORS.gold; ctx.fillRect(462, boxY + (defeat ? 356 : 450), 356, 66);
  ctx.fillStyle = '#151719'; ctx.font = `900 22px ${FONT}`;
  const action = defeat ? 'RETRY BATTLE' : state.mapIndex < 2 ? 'CHOOSE CAMPAIGN UPGRADE' : 'RETURN TO CAMPAIGN';
  ctx.fillText(action, 640, boxY + (defeat ? 399 : 491));
  ctx.fillStyle = COLORS.muted; ctx.font = `700 15px ${FONT}`; ctx.fillText('CLICK TO CONTINUE  ·  ENTER', 640, boxY + (defeat ? 438 : 540));
  ctx.textAlign = 'left';
}

export function drawUpgradeScreen(ctx, state) {
  ctx.fillStyle = 'rgba(12,15,19,.88)'; ctx.fillRect(0, 64, 1280, 656);
  ctx.fillStyle = '#14171C'; ctx.fillRect(140, 136, 1000, 450);
  ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 3; ctx.strokeRect(142, 138, 996, 446);
  ctx.textAlign = 'center'; ctx.fillStyle = COLORS.gold; ctx.font = `900 47px ${FONT}`; ctx.fillText('CARRY THE MOMENTUM', 640, 211);
  ctx.fillStyle = COLORS.text; ctx.font = `700 20px ${FONT}`; ctx.fillText('Choose one doctrine before the next march.', 640, 250);
  const options = [
    { id: 'march', rarity: 'COMMON', title: 'LONGER STRIDE', text: '+1 movement for every banner bearer' },
    { id: 'vitality', rarity: 'RARE', title: 'HARDENED LINE', text: '+2 maximum health to the whole company' },
    { id: 'mastery', rarity: 'EPIC', title: 'EMBER MASTERY', text: 'Abilities gain a stronger tier' },
  ];
  options.forEach((option, index) => drawUpgradeCard(ctx, option, 184 + index * 302, 326, false));
  ctx.fillStyle = COLORS.muted; ctx.font = `700 16px ${FONT}`; ctx.fillText('Every choice changes the company for the battles ahead.', 640, 458);
  ctx.fillStyle = '#E8C15A'; ctx.fillRect(488, 490, 304, 62);
  ctx.fillStyle = '#17191C'; ctx.font = `900 21px ${FONT}`; ctx.fillText('RETURN TO THE MAP', 640, 529);
  ctx.textAlign = 'left';
}

export function drawMute(ctx, muted) {
  ctx.fillStyle = 'rgba(20,23,28,.85)'; ctx.fillRect(1160, 8, 80, 42);
  ctx.strokeStyle = '#3A4250'; ctx.strokeRect(1161, 9, 78, 40);
  ctx.fillStyle = muted ? COLORS.red : COLORS.green; ctx.font = `800 16px ${FONT}`; ctx.textAlign = 'center';
  ctx.fillText(muted ? 'MUTED' : 'SOUND', 1200, 35); ctx.textAlign = 'left';
}

export function classLabel(name) { return CLASS_STATS[name]?.ability ?? 'Ability'; }

