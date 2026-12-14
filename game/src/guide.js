import { COLORS, FONT, OBJECTIVES } from './config.js';

const PAGES = [
  {
    eyebrow: '01  ·  BATTLE RHYTHM',
    title: 'Win the ground before the blow.',
    lead: 'Every banner bearer gets one activation in the initiative order.',
    items: [
      ['MOVE', 'Blue tiles show affordable destinations. River costs two steps; units cannot pass through occupied tiles.'],
      ['STRIKE', 'After moving, click an enemy. Hover first to read hit chance, damage, critical odds and cover.'],
      ['SHAKEN', '! means −10% hit below 30% HP or until your activation ends after an ally falls. Space or E waits.'],
      ['UNDO', 'U returns a moved hero to their starting tile until they attack or end the activation.'],
      ['FLANK', 'Stand on opposite sides of an enemy with an adjacent ally for +15% hit and +2 damage.'],
    ],
  },
  {
    eyebrow: '02  ·  COMPANY DOCTRINE',
    title: 'Five skills. One connected line.',
    lead: 'Choose the active hero’s numbered skill, then click a valid tile or target.',
    items: [
      ['1 · LANCER', 'Shove pushes a foe away. A river or flame landing deals bonus damage; the spear can pierce its line.'],
      ['2 · RANGER', 'Piercing Shot travels along a row or column and can hit every foe in its path. High ground adds range.'],
      ['3 · ASH MAGE', 'Cinderburst hits a 3×3 square and recharges in two rounds. Fire leaves temporary ash.'],
      ['4 · SHIELDBEARER', 'Bulwark gives nearby allies a shield that blocks a hit and discourages enemy aim.'],
      ['5 · FIELD MEDIC', 'Mend is a range-two tonic: it restores health and clears burn or bleed on an ally.'],
    ],
  },
  {
    eyebrow: '03  ·  TERRAIN AT A GLANCE',
    title: 'The map is another weapon.',
    lead: 'Terrain remains visible beneath the movement and attack overlays.',
    items: [
      ['FOREST', 'Grants cover against incoming attacks and blocks arrows through its canopy.'],
      ['HIGH GROUND', 'Adds one attack tile and ten hit points of accuracy to attacks made from the rise.'],
      ['RIVER', 'Takes two movement points to cross and makes a standing unit harder to hit.'],
      ['FORT', 'Provides cover, then restores two health when a new round begins.'],
      ['FIRE / ASH', 'Flame deals three damage when a unit begins an activation there. Ash slows travel.'],
    ],
  },
  {
    eyebrow: '04  ·  ASHEN LEGION',
    title: 'Read their tells, break their plan.',
    lead: 'Enemy styles are different; the Warlord is dangerous because it waits.',
    items: [
      ['RAIDER', 'A close blade can leave a bleeding wound. Keep the medic near the front.'],
      ['ARBALIST', 'A pinning bolt can slow a hero’s next move. Trees can break its line of sight.'],
      ['HEXER', 'Ash Mark makes the next hit on that hero land harder. Shield up before the follow-through.'],
      ['BRUTE', 'A short-range crush catches nearby allies together. Spread before the impact.'],
      ['WARLORD', 'Red cross every third round. Leave before the slam. Below half health, it hits for 15 instead of 10.'],
    ],
  },
  {
    eyebrow: '05  ·  THE MARCH',
    title: 'The banner has a destination.',
    lead: 'Between battles, choose one doctrine to change how the company fights.',
    items: [
      ['RIVERBEND', `${OBJECTIVES[0].goal}. Preserve enough strength to push through the Legion’s line.`],
      ['CINDERWOOD', `${OBJECTIVES[1].goal}. The banner is worth more than a clean fight.`],
      ['THRONE OF ASH', `${OBJECTIVES[2].goal}. The telegraphed slam is a chance to take the flank.`],
      ['DOCTRINES', 'Longer Stride improves movement, Hardened Line adds health, Ember Mastery raises skill tiers.'],
      ['CONTROLS', 'T toggles threat hatching. Hold Shift to peek. Esc cancels an ability. M toggles sound. H closes this manual.'],
    ],
  },
];

function wrapLines(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else line = candidate;
  }
  if (line) lines.push(line);
  return lines;
}

function roundedPanel(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function drawFieldGuide(ctx, state) {
  const pageIndex = Math.max(0, Math.min(PAGES.length - 1, state.guidePage ?? 0));
  const page = PAGES[pageIndex];
  ctx.save();
  ctx.fillStyle = 'rgba(6,9,12,.7)';
  ctx.fillRect(0, 64, 1280, 656);
  roundedPanel(ctx, 250, 98, 780, 540, 14);
  ctx.fillStyle = '#14171C'; ctx.fill();
  ctx.strokeStyle = '#3A4250'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#1E242D'; ctx.fillRect(252, 100, 776, 53);
  ctx.fillStyle = COLORS.gold; ctx.fillRect(252, 151, 776, 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.gold; ctx.font = `900 15px ${FONT}`;
  ctx.fillText(page.eyebrow, 282, 132);
  ctx.textAlign = 'right'; ctx.fillStyle = COLORS.muted; ctx.font = `800 15px ${FONT}`;
  ctx.fillText(`PAGE ${pageIndex + 1} / ${PAGES.length}`, 998, 132);
  ctx.textAlign = 'left'; ctx.fillStyle = COLORS.text; ctx.font = `900 31px ${FONT}`;
  ctx.fillText(page.title, 282, 200);
  ctx.fillStyle = COLORS.muted; ctx.font = `600 17px ${FONT}`;
  const lead = wrapLines(ctx, page.lead, 708);
  lead.forEach((line, index) => ctx.fillText(line, 282, 232 + index * 23));
  let cursor = 282 + lead.length * 23 + 8;
  const rows = page.items;
  for (let index = 0; index < rows.length; index += 1) {
    const [label, description] = rows[index];
    ctx.fillStyle = index % 2 ? 'rgba(30,36,45,.62)' : 'rgba(30,36,45,.34)';
    ctx.fillRect(272, cursor - 17, 736, 52);
    ctx.fillStyle = index === 0 ? COLORS.gold : '#83CFD9';
    ctx.font = `900 15px ${FONT}`; ctx.fillText(label, 286, cursor + 2);
    ctx.fillStyle = COLORS.text; ctx.font = `600 15px ${FONT}`;
    const descriptionLines = wrapLines(ctx, description, 590);
    descriptionLines.slice(0, 2).forEach((line, lineIndex) => ctx.fillText(line, 414, cursor + lineIndex * 19));
    cursor += 55;
  }
  ctx.fillStyle = '#E8C15A'; ctx.font = `800 15px ${FONT}`;
  ctx.fillText('← / → CHANGE PAGE', 282, 608);
  ctx.textAlign = 'right'; ctx.fillStyle = COLORS.muted;
  ctx.fillText('H OR ESC CLOSE', 998, 608);
  ctx.restore();
}

export function guidePageCount() { return PAGES.length; }

