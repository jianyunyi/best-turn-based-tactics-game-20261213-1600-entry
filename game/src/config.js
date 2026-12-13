export const VIEW = Object.freeze({ width: 1280, height: 720, tile: 64, boardX: 40, boardY: 88, cols: 14, rows: 9 });
export const COLORS = Object.freeze({
  grass: ['#5E7A45', '#6E8C50', '#4F6838'], forest: '#2F5A3A', canopy: '#3E7448',
  high: '#9A8460', highTop: '#B39B72', cliff: '#6B5A40', river: '#2E6F8E', ripple: '#4F93B0',
  fort: '#8A8F96', seam: '#5C6168', heal: '#7BD88F', fire: '#E8562A', ember: '#FFC24A', ash: '#3A2620',
  ally: '#2FB4D8', allyDeep: '#1A6E8A', gold: '#E8C15A', enemy: '#B0302A', enemyDeep: '#5E1714',
  emberRed: '#FF7A3D', move: '#3FA9F5', moveEdge: '#7CC8FF', attack: '#FF4A2E', panel: '#14171C',
  panelEdge: '#3A4250', bar: '#1E242D', text: '#F2EEE6', muted: '#A9B0BA', green: '#7BD88F', red: '#FF6B5A',
  crit: '#FFD34D',
});
export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const CLASS_STATS = Object.freeze({
  Lancer: { hp: 25, atk: 7, range: 2, move: 4, speed: 5, ability: 'Shove', glyph: '✦' },
  Ranger: { hp: 19, atk: 6, range: 5, move: 4, speed: 7, ability: 'Piercing Shot', glyph: '⌁' },
  'Ash Mage': { hp: 18, atk: 8, range: 4, move: 3, speed: 6, ability: 'Cinderburst', glyph: '✧' },
  Shieldbearer: { hp: 30, atk: 5, range: 1, move: 3, speed: 3, ability: 'Bulwark', glyph: '⬟' },
  'Field Medic': { hp: 20, atk: 4, range: 2, move: 4, speed: 4, ability: 'Mend', glyph: '+' },
  Raider: { hp: 17, atk: 5, range: 1, move: 4, speed: 5, ability: 'Rend', glyph: '!' },
  Arbalist: { hp: 16, atk: 5, range: 4, move: 3, speed: 4, ability: 'Pinning Bolt', glyph: '⌖' },
  Hexer: { hp: 17, atk: 6, range: 3, move: 3, speed: 5, ability: 'Ash Mark', glyph: '◈' },
  Brute: { hp: 27, atk: 7, range: 1, move: 3, speed: 2, ability: 'Crush', glyph: '◆' },
  Warlord: { hp: 46, atk: 9, range: 1, move: 3, speed: 4, ability: 'Slam', glyph: '♜' },
});
export const HEROES = Object.freeze(['Lancer', 'Ranger', 'Ash Mage', 'Shieldbearer', 'Field Medic']);
export const OBJECTIVES = Object.freeze([
  { title: 'RIVERBEND AMBUSH', goal: 'Rout the Ashen Legion', kind: 'rout' },
  { title: 'CINDERWOOD PASS', goal: 'Seize the gold banner', kind: 'banner' },
  { title: 'THRONE OF ASH', goal: 'Defeat the Ashen Warlord', kind: 'boss' },
]);
