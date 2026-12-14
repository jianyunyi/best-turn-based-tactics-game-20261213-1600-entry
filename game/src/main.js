import { VIEW } from './config.js';
import { takeEnemyTurn } from './ai.js';
import { telegraphInfo } from './combat.js';
import { updateEffects, drawEffects, drawTurnBanner } from './effects.js';
import { bindInput } from './input.js';
import { drawBoardBase, drawOverlays, tileCenter } from './render-board.js';
import { drawCoverImpact, drawUnit, drawUnits } from './render-units.js';
import { drawBattleUI, drawCampaign, drawMute, drawTitle, drawUpgradeScreen, drawVictory } from './render-ui.js';
import { drawFieldGuide } from './guide.js';
import { createGame } from './state.js';
import { stageShot } from './shots.js';
import { audio } from './audio.js';
import { hasCampaignSave } from './save.js';
import { accessibleJournalText } from './journal.js';

const canvas = document.querySelector('#game');
const context = canvas.getContext('2d', { alpha: false });
const liveStatus = document.querySelector('#status');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const query = new URLSearchParams(window.location.search);
const seed = Number.parseInt(query.get('seed') ?? '7', 10) || 7;
const shot = query.get('shot');
const state = shot ? stageShot(shot, seed) : createGame(seed);
state.howTo = false;
state.aiWait = 0;
state.saveAvailable = !shot && hasCampaignSave();
bindInput(canvas, state);

function drawGhostPreview() {
  if (!state.preview?.target) return;
  const target = state.preview.target;
  const attacker = state.units.find((unit) => unit.id === state.selectedId);
  if (state.preview.landing?.pushed) {
    const ghost = { ...target, x: state.preview.landing.x, y: state.preview.landing.y, alive: true };
    drawUnit(context, ghost, state, { ghost: true });
    const from = tileCenter(ghost.x, ghost.y);
    context.save(); context.globalAlpha = 0.75; context.strokeStyle = '#E8C15A'; context.lineWidth = 2;
    context.beginPath(); context.moveTo(from.x, from.y); context.lineTo(960, 260); context.stroke(); context.restore();
  }
  if (state.preview.ability === 'Piercing Shot' && attacker && (attacker.x === target.x || attacker.y === target.y)) {
    const from = tileCenter(attacker.x, attacker.y);
    const to = tileCenter(target.x, target.y);
    context.save(); context.globalAlpha = 0.4; context.strokeStyle = '#FFFFFF'; context.lineWidth = 4;
    context.setLineDash([9, 6]); context.beginPath(); context.moveTo(from.x, from.y); context.lineTo(to.x, to.y); context.stroke();
    context.setLineDash([]); context.restore();
  }
  if (target.hp <= state.preview.damage && state.preview.chance >= 50) {
    drawUnit(context, target, state, { ghost: true });
    const point = tileCenter(target.x, target.y);
    context.save(); context.fillStyle = '#F2EEE6'; context.strokeStyle = '#17191C'; context.lineWidth = 4;
    context.font = '900 25px system-ui'; context.textAlign = 'center';
    context.strokeText('☠', point.x, point.y - 30); context.fillText('☠', point.x, point.y - 30); context.restore();
  }
}

function drawTelegraph() {
  const mark = telegraphInfo(state);
  if (!mark) return;
  const point = tileCenter(mark.x, mark.y);
  context.save(); context.strokeStyle = '#FFD34D'; context.lineWidth = 3; context.setLineDash([8, 5]);
  context.beginPath(); context.arc(point.x, point.y, 25, 0, Math.PI * 2); context.stroke(); context.setLineDash([]);
  context.fillStyle = '#FFD34D'; context.font = '900 19px system-ui'; context.textAlign = 'center'; context.fillText('SLAM', point.x, point.y + 6); context.restore();
}

function drawBattle() {
  context.save();
  if (!state.frozen && state.shake > 0) {
    const magnitude = state.shake * 28;
    context.translate(Math.sin(state.anim * 73) * magnitude, Math.cos(state.anim * 91) * magnitude * 0.62);
  }
  drawBoardBase(context, state);
  drawOverlays(context, state);
  drawTelegraph();
  drawUnits(context, state);
  drawGhostPreview();
  drawEffects(context, state);
  if (state.coverCrit) drawCoverImpact(context, state);
  drawTurnBanner(context, state);
  drawBattleUI(context, state);
  if (state.preview?.target) {
    const target = state.preview.target;
    const from = tileCenter(target.x, target.y);
    context.save(); context.strokeStyle = 'rgba(232,193,90,.75)'; context.lineWidth = 1.5;
    context.beginPath(); context.moveTo(from.x + 28, from.y - 25); context.lineTo(960, 145); context.stroke(); context.restore();
  }
  if (state.guideOpen) drawFieldGuide(context, state);
  context.restore();
}

function draw() {
  context.setTransform(canvas.width / VIEW.width, 0, 0, canvas.height / VIEW.height, 0, 0);
  if (state.screen === 'title') drawTitle(context, state, state.howTo);
  else if (state.screen === 'campaign') drawCampaign(context, state);
  else if (state.screen === 'battle') drawBattle();
  else if (state.screen === 'victory' || state.screen === 'defeat') {
    if (state.screen === 'defeat') drawBattle();
    drawVictory(context, state, state.screen === 'defeat');
  } else if (state.screen === 'upgrade') {
    drawCampaign(context, state); drawUpgradeScreen(context, state);
  }
  if (!shot && (state.screen === 'title' || state.screen === 'campaign')) drawMute(context, audio.isMuted());
  if (shot && !window.__ashenbanner?.ready) window.__ashenbanner = { ready: true };
}

let previous = 0;
let lastAnnouncedEvent = 0;
function frame(timestamp) {
  const delta = previous ? Math.min(0.05, (timestamp - previous) / 1000) : 0;
  previous = timestamp;
  if (!state.frozen) {
    updateEffects(state, delta);
    if (!shot && state.screen === 'victory' && lastScreen === 'battle') audio.victory();
    if (state.screen === 'battle' && state.phase === 'enemy') {
      state.aiWait += delta;
      if (state.aiWait >= 0.46) {
        state.aiWait = 0;
        takeEnemyTurn(state);
      }
    } else state.aiWait = 0;
  }
  draw();
  if (liveStatus && state.journalSequence !== lastAnnouncedEvent) {
    liveStatus.textContent = accessibleJournalText(state);
    lastAnnouncedEvent = state.journalSequence;
  }
  lastScreen = state.screen;
  requestAnimationFrame(frame);
}

let lastScreen = state.screen;
if (shot) window.__ashenbanner = { ready: false, seed, shot };
requestAnimationFrame(frame);

