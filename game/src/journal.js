const LIMIT = 24;

const LABELS = Object.freeze({
  turn: 'TURN',
  move: 'MOVE',
  attack: 'ATTACK',
  ability: 'SKILL',
  damage: 'DAMAGE',
  condition: 'STATUS',
  objective: 'OBJECTIVE',
  campaign: 'CAMPAIGN',
  warning: 'WARNING',
});

function actorName(state, actorId) {
  if (!actorId) return '';
  const actor = state.units.find((unit) => unit.id === actorId) ?? state.roster.find((unit) => unit.id === actorId);
  return actor?.className ?? '';
}

export function recordJournal(state, type, message, actorId = null) {
  state.journalSequence = (state.journalSequence ?? 0) + 1;
  const entry = {
    id: state.journalSequence,
    round: state.round,
    type: LABELS[type] ? type : 'warning',
    label: LABELS[type] ?? LABELS.warning,
    actor: actorName(state, actorId),
    message: String(message).slice(0, 100),
  };
  state.journal ??= [];
  state.journal.push(entry);
  if (state.journal.length > LIMIT) state.journal.splice(0, state.journal.length - LIMIT);
  state.lastJournal = entry;
  return entry;
}

export function recentJournal(state, count = 6) {
  return (state.journal ?? []).slice(-Math.max(0, count)).reverse();
}

export function accessibleJournalText(state) {
  const entry = state.lastJournal;
  if (!entry) return 'ASHEN BANNER. Select a hero to begin.';
  return `Round ${entry.round}. ${entry.actor ? `${entry.actor}: ` : ''}${entry.message}`;
}

export function journalLabel(type) { return LABELS[type] ?? LABELS.warning; }

