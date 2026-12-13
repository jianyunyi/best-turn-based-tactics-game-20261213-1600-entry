const SAVE_KEY = 'ashen-banner.campaign.v1';
const VERSION = 1;
const HERO_CLASSES = ['Lancer', 'Ranger', 'Ash Mage', 'Shieldbearer', 'Field Medic'];

import { createRng } from './rng.js';

function storage() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function boundedNumber(value, fallback, minimum, maximum) {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(minimum, Math.min(maximum, value));
}

function rosterRecord(unit) {
  return {
    className: unit.className,
    hp: unit.hp,
    maxHp: unit.maxHp,
    atk: unit.atk,
    move: unit.move,
    tier: unit.tier,
    level: unit.level,
    xp: unit.xp ?? 0,
    rank: unit.rank ?? 'Banner Bearer',
    scar: unit.scar ?? 0,
  };
}

export function hasCampaignSave() {
  const store = storage();
  if (!store) return false;
  try {
    const record = JSON.parse(store.getItem(SAVE_KEY) ?? 'null');
    return record?.version === VERSION && Array.isArray(record.roster) && record.roster.length === HERO_CLASSES.length;
  } catch {
    return false;
  }
}

export function saveCampaign(state) {
  const store = storage();
  if (!store || !Array.isArray(state.roster) || state.roster.length !== HERO_CLASSES.length) return false;
  const record = {
    version: VERSION,
    mapIndex: state.mapIndex,
    campaignCleared: state.campaignCleared,
    spoils: state.spoils,
    upgrades: state.upgrades,
    upgradeChoice: state.upgradeChoice,
    pendingUpgrade: state.pendingUpgrade,
    seed: state.seed,
    roster: state.roster.map(rosterRecord),
  };
  try {
    store.setItem(SAVE_KEY, JSON.stringify(record));
    state.saveAvailable = true;
    return true;
  } catch {
    return false;
  }
}

export function restoreCampaign(state) {
  const store = storage();
  if (!store) return false;
  try {
    const record = JSON.parse(store.getItem(SAVE_KEY) ?? 'null');
    if (record?.version !== VERSION || !Array.isArray(record.roster) || record.roster.length !== HERO_CLASSES.length) return false;
    const savedByClass = new Map(record.roster.map((unit) => [unit.className, unit]));
    if (HERO_CLASSES.some((className) => !savedByClass.has(className))) return false;
    state.roster = state.roster.map((unit) => {
      const saved = savedByClass.get(unit.className);
      return {
        ...unit,
        hp: boundedNumber(saved.hp, unit.hp, 1, 99),
        maxHp: boundedNumber(saved.maxHp, unit.maxHp, unit.hp, 120),
        atk: boundedNumber(saved.atk, unit.atk, 1, 40),
        move: boundedNumber(saved.move, unit.move, 1, 12),
        tier: boundedNumber(saved.tier, 1, 1, 5),
        level: boundedNumber(saved.level, 1, 1, 20),
        xp: boundedNumber(saved.xp, 0, 0, 10000),
        rank: typeof saved.rank === 'string' ? saved.rank.slice(0, 32) : 'Banner Bearer',
        scar: boundedNumber(saved.scar, 0, 0, 20),
      };
    });
    state.mapIndex = boundedNumber(record.mapIndex, 0, 0, 2);
    state.campaignCleared = boundedNumber(record.campaignCleared, 0, 0, 3);
    state.spoils = boundedNumber(record.spoils, 0, 0, 999999);
    state.upgrades = Array.isArray(record.upgrades) ? record.upgrades.filter((id) => ['march', 'vitality', 'mastery'].includes(id)).slice(0, 3) : [];
    state.upgradeChoice = ['march', 'vitality', 'mastery'].includes(record.upgradeChoice) ? record.upgradeChoice : null;
    state.pendingUpgrade = record.pendingUpgrade === true;
    state.seed = boundedNumber(record.seed, state.seed, 1, 2147483647);
    state.random = createRng(state.seed);
    state.screen = state.pendingUpgrade ? 'upgrade' : 'campaign';
    state.saveAvailable = true;
    return true;
  } catch {
    return false;
  }
}

export function clearCampaignSave() {
  const store = storage();
  if (!store) return false;
  try {
    store.removeItem(SAVE_KEY);
    return true;
  } catch {
    return false;
  }
}

