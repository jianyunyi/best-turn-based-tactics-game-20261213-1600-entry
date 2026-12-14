const makeGrid = () => Array.from({ length: 9 }, (_, y) => Array.from({ length: 14 }, (_, x) => ({
  type: (x * 7 + y * 11) % 5 === 0 ? 'grass' : 'grass', variant: (x + y * 2) % 3,
})));

function paint(grid, cells, type, extra = {}) {
  for (const [x, y] of cells) grid[y][x] = { type, ...extra };
}

function riverbend() {
  const terrain = makeGrid();
  for (let y = 0; y < 9; y += 1) {
    const x = y < 3 ? 6 : y < 6 ? 7 : 8;
    for (const dx of [0, 1]) terrain[y][x + dx] = { type: 'river' };
  }
  paint(terrain, [[2, 1], [3, 1], [2, 2], [10, 1], [11, 1], [11, 2], [4, 6], [5, 6]], 'forest');
  paint(terrain, [[8, 2], [9, 2], [9, 3], [3, 4]], 'high');
  paint(terrain, [[1, 7], [12, 7]], 'fort');
  return { id: 0, name: 'Riverbend Ambush', objective: 'Rout the enemy', terrain };
}

function cinderwood() {
  const terrain = makeGrid();
  paint(terrain, [[2, 1], [3, 1], [2, 2], [4, 2], [10, 1], [11, 1], [11, 2], [9, 5], [10, 5]], 'forest');
  paint(terrain, [[3, 1], [11, 2], [9, 5]], 'fire');
  paint(terrain, [[5, 2], [6, 2], [5, 3], [6, 3], [8, 4]], 'high');
  paint(terrain, [[6, 5], [7, 5]], 'river');
  paint(terrain, [[6, 4]], 'banner');
  paint(terrain, [[2, 7], [11, 7]], 'fort');
  paint(terrain, [[0,3],[3,5],[8,7],[13,3]], 'forest');
  return { id: 1, name: 'Cinderwood Pass', objective: 'Seize the banner tile', terrain };
}

function throne() {
  const terrain = makeGrid();
  paint(terrain, [[4, 2], [5, 2], [8, 2], [9, 2], [4, 3], [9, 3], [5, 6], [8, 6]], 'fort');
  paint(terrain, [[3, 1], [10, 1], [3, 7], [10, 7]], 'forest');
  paint(terrain, [[6, 1], [7, 1], [6, 7], [7, 7]], 'high');
  paint(terrain, [[6, 4]], 'banner');
  paint(terrain, [[0,2],[1,5],[3,4],[12,1],[13,5],[12,7]], 'forest');
  paint(terrain, [[4,5],[8,3],[11,6],[10,2],[6,8],[13,3]], 'fire');
  paint(terrain, [[2,3],[5,4],[7,2],[9,7],[11,3],[12,5],[7,5]], 'ash');
  return { id: 2, name: 'Throne of Ash', objective: 'Defeat the Warlord', terrain };
}

export const MAPS = Object.freeze([riverbend(), cinderwood(), throne()]);
export const getMap = (index) => MAPS[Math.max(0, Math.min(MAPS.length - 1, index))];
