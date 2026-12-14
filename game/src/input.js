import { VIEW } from './config.js';
import { audio } from './audio.js';
import { basicAttack, useAbility, previewAgainst } from './combat.js';
import { unitAtPoint } from './render-units.js';
import { occupant, pathCosts, tileAt } from './rules.js';
import { guidePageCount } from './guide.js';
import { addFloater, campaignStart, chooseUpgrade, finishActivation, findUnit, startBattle } from './state.js';
import { clearCampaignSave, restoreCampaign, saveCampaign } from './save.js';
import { recordJournal } from './journal.js';

function pointerPosition(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return { x: (event.clientX - rect.left) * VIEW.width / rect.width, y: (event.clientY - rect.top) * VIEW.height / rect.height };
}

function selectable(state) {
  const unit = findUnit(state, state.selectedId);
  return unit?.alive && unit.faction === 'ally' && unit.id === state.activeId && !unit.acted ? unit : null;
}

function updateReachable(state) {
  const unit = selectable(state);
  if (!unit || unit.moved) { state.reachable = new Map(); state.path = []; return; }
  state.reachable = pathCosts(unit, state.terrain, state.units).costs;
}

function clickBattle(state, point) {
  if (point.x > 1158 && point.y < 52) {
    state.muted = !audio.mute();
    return;
  }
  if (point.x > 960 && point.y > 666 && point.x < 1240) {
    waitUnit(state); return;
  }
  const tile = unitAtPoint(point);
  if (!tile) return;
  const target = occupant(state.units, tile.x, tile.y);
  const actor = selectable(state);
  if (!actor) return;
  if (state.mode === 'ability') {
    if (useAbility(state, actor, tile.x, tile.y)) {
      if (actor.className === 'Field Medic') audio.heal(); else audio.arrow();
      state.preview = null;
      updateReachable(state);
    }
    return;
  }
  if (target?.faction === 'enemy') {
    if (basicAttack(state, actor, target)) {
      audio.hit(); state.preview = null; updateReachable(state);
    }
    return;
  }
  if (target?.faction === 'ally') {
    if (target.id !== state.activeId) return;
    state.selectedId = target.id;
    state.preview = null;
    updateReachable(state);
    audio.select();
    return;
  }
  if (state.reachable.has(`${tile.x},${tile.y}`)) {
    const from = [actor.x, actor.y];
    const hpBefore = actor.hp;
    const burnBefore = actor.burn;
    const paths = pathCosts(actor, state.terrain, state.units, actor.move - (actor.slowed ? 1 : 0));
    const path = paths.paths.get(`${tile.x},${tile.y}`);
    state.undoMove = { id: actor.id, x: from[0], y: from[1], hp: hpBefore, burn: burnBefore, path: path ?? [] };
    actor.x = tile.x; actor.y = tile.y; actor.moved = true;
    state.effects.push({ kind: 'move', from, to: [tile.x, tile.y], age: 0, duration: 0.28, color: '#7CC8FF' });
    const terrain = tileAt(state.terrain, actor.x, actor.y);
    if (terrain.type === 'fire') {
      actor.hp = Math.max(1, actor.hp - 3); actor.burn = Math.max(actor.burn, 1);
      addFloater(state, actor.x, actor.y, '−3 FIRE', '#FF7A3D');
    }
    state.path = path ?? [];
    const terrainNote = terrain.type === 'high' ? ' on high ground' : terrain.type === 'forest' ? ' into forest cover' : '';
    recordJournal(state, 'move', `${actor.className} moves to ${tile.x + 1}, ${tile.y + 1}${terrainNote}.`, actor.id);
    state.preview = null;
    updateReachable(state);
    audio.select();
  }
}

function waitUnit(state) {
  const actor = selectable(state);
  if (!actor) return;
  actor.acted = true;
  state.mode = 'select'; state.preview = null; state.undoMove = null;
  finishActivation(state);
}

function endActivation(state) {
  const actor = selectable(state);
  if (!actor) return;
  actor.acted = true;
  state.preview = null; state.mode = 'select'; state.undoMove = null;
  finishActivation(state);
}

function hoverBattle(state, point) {
  const tile = unitAtPoint(point);
  state.hovered = tile;
  const actor = selectable(state);
  if (!tile || !actor) { state.preview = null; return; }
  const target = occupant(state.units, tile.x, tile.y);
  if (target?.faction === 'enemy') state.preview = previewAgainst(state, actor, target, state.mode === 'ability');
  else if (target?.faction === 'ally' && actor.className === 'Field Medic' && state.mode === 'ability') {
    state.preview = { target, damage: 0, chance: 100, crit: 0, reasons: [], ability: 'Mend' };
  } else state.preview = null;
}

function clickCampaign(state, point) {
  if (state.campaignCleared >= 3 && point.x > 950 && point.y > 590) {
    state.screen = 'title'; return;
  }
  if (state.campaignCleared > 0 && point.y >= 520 && point.y < 610) {
    if (state.upgradeChoice) return;
    const card = Math.floor((point.x - 54) / 248);
    const id = ['march', 'vitality', 'mastery'][card];
    if (id) {
      chooseUpgrade(state, id);
      state.upgradeChoice = id;
      saveCampaign(state);
      audio.select();
    }
    return;
  }
  if (point.x > 990 && point.y > 615) {
    if (state.campaignCleared >= 3) { state.screen = 'title'; return; }
    if (state.campaignCleared > 0 && !state.upgradeChoice) return;
    saveCampaign(state);
    startBattle(state, state.mapIndex);
    updateReachable(state);
  }
}

export function bindInput(canvas, state) {
  const onClick = (event) => {
    const point = pointerPosition(canvas, event);
    if (state.guideOpen) { state.guideOpen = false; return; }
    if (state.screen === 'title') {
      if (state.howTo) { state.howTo = false; return; }
      if ((state.saveAvailable && point.y > 380 && point.y < 452) || (!state.saveAvailable && point.y > 390 && point.y < 490)) {
        campaignStart(state); clearCampaignSave(); state.saveAvailable = false;
      } else if (state.saveAvailable && point.y >= 454 && point.y < 522) {
        if (!restoreCampaign(state)) { clearCampaignSave(); state.saveAvailable = false; }
      } else if ((!state.saveAvailable && point.y > 485 && point.y < 545) || (state.saveAvailable && point.y > 522 && point.y < 568)) state.howTo = true;
      else if ((!state.saveAvailable && point.y > 545) || (state.saveAvailable && point.y > 568)) state.muted = !audio.mute();
      return;
    }
    if (state.screen === 'campaign') { clickCampaign(state, point); return; }
    if (state.screen === 'upgrade') {
      if (point.y > 300 && point.y < 415) {
        const index = Math.floor((point.x - 184) / 302);
        const id = ['march', 'vitality', 'mastery'][index];
        if (id) { chooseUpgrade(state, id); saveCampaign(state); audio.select(); }
      }
      return;
    }
    if (state.screen === 'victory') {
      if (state.mapIndex < 2) { state.pendingUpgrade = true; state.screen = 'upgrade'; }
      else { state.campaignCleared = 3; state.screen = 'campaign'; }
      saveCampaign(state);
      return;
    }
    if (state.screen === 'defeat') { startBattle(state, state.mapIndex); updateReachable(state); return; }
    if (state.screen === 'battle') clickBattle(state, point);
  };
  const onMove = (event) => {
    if (state.screen === 'battle') hoverBattle(state, pointerPosition(canvas, event));
  };
  const onKey = (event) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
    if (state.screen === 'title' && state.howTo && event.code === 'Escape') { state.howTo = false; return; }
    if (state.guideOpen) {
      if (event.code === 'Escape' || event.code === 'KeyH') state.guideOpen = false;
      else if (event.code === 'ArrowRight') state.guidePage = ((state.guidePage ?? 0) + 1) % guidePageCount();
      else if (event.code === 'ArrowLeft') state.guidePage = ((state.guidePage ?? 0) + guidePageCount() - 1) % guidePageCount();
      return;
    }
    if (state.screen === 'title' && (event.code === 'Enter' || event.code === 'Space')) {
      campaignStart(state); clearCampaignSave(); state.saveAvailable = false; return;
    }
    if (state.screen === 'campaign' && event.code === 'Enter') {
      if (state.campaignCleared >= 3) { state.screen = 'title'; return; }
      if (state.campaignCleared === 0 || state.upgradeChoice) { saveCampaign(state); startBattle(state, state.mapIndex); }
      updateReachable(state); return;
    }
    if (state.screen === 'victory' && event.code === 'Enter') {
      if (state.mapIndex < 2) { state.pendingUpgrade = true; state.screen = 'upgrade'; }
      else { state.campaignCleared = 3; state.screen = 'campaign'; }
      saveCampaign(state); return;
    }
    if (state.screen === 'defeat' && event.code === 'Enter') { startBattle(state, state.mapIndex); updateReachable(state); return; }
    if (state.screen === 'upgrade' && ['Digit1', 'Digit2', 'Digit3'].includes(event.code)) {
      const index = Number(event.code.slice(-1)) - 1;
      chooseUpgrade(state, ['march', 'vitality', 'mastery'][index]); saveCampaign(state); return;
    }
    if (state.screen !== 'battle') return;
    if (event.key === 'Shift') state.showThreats = true;
    if (event.code === 'KeyT' && !event.repeat) state.threatToggle = !state.threatToggle;
    if (event.code === 'KeyH') { state.guideOpen = true; return; }
    if (event.code === 'Escape') { state.mode = 'select'; state.preview = null; return; }
    if (event.code === 'KeyM') { state.muted = !audio.mute(); return; }
    if (event.code === 'KeyU') {
      const undo = state.undoMove;
      const actor = selectable(state);
      if (undo && actor?.id === undo.id && !actor.acted) {
        actor.x = undo.x; actor.y = undo.y; actor.hp = undo.hp; actor.burn = undo.burn; actor.moved = false;
        state.path = []; state.undoMove = null; state.effects = state.effects.filter((effect) => effect.kind !== 'move');
        updateReachable(state); audio.select();
      }
      return;
    }
    if (event.code === 'KeyE') { endActivation(state); updateReachable(state); return; }
    if (event.code === 'Space') { waitUnit(state); updateReachable(state); return; }
    if (event.code.startsWith('Digit') && Number(event.code.slice(-1)) >= 1 && Number(event.code.slice(-1)) <= 5) {
      const actor = selectable(state);
      if (!actor) return;
      const classIndex = ['Lancer', 'Ranger', 'Ash Mage', 'Shieldbearer', 'Field Medic'].indexOf(actor.className) + 1;
      if (Number(event.code.slice(-1)) !== classIndex) return;
      if (state.round < actor.readyRound) {
        addFloater(state,actor.x,actor.y,'READY ROUND ' + actor.readyRound,'#ffce5c');
        return;
      }
      if (actor.className === 'Shieldbearer') {
        if (useAbility(state, actor, actor.x, actor.y)) audio.heal();
      } else state.mode = state.mode === 'ability' ? 'select' : 'ability';
      state.preview = null; updateReachable(state);
    }
  };
  canvas.addEventListener('click', onClick);
  canvas.addEventListener('pointermove', onMove);
  const clearThreats = event => { if (!event.shiftKey) state.showThreats = false; };
  window.addEventListener('keyup', clearThreats);
  window.addEventListener('blur', clearThreats);
  window.addEventListener('keydown', onKey);
  return () => {
    canvas.removeEventListener('click', onClick);
    canvas.removeEventListener('pointermove', onMove);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('keyup', clearThreats);
    window.removeEventListener('blur', clearThreats);
  };
}

