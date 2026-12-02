export const ROUND_LENGTH = 10;

export function shuffle(values, random = Math.random) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function newGame(bank, names, random = Math.random) {
  const topics = [...new Set(bank.map(q => q.topic))];
  if (topics.length < ROUND_LENGTH) throw new Error('Not enough question topics.');
  const deck = shuffle(topics, random).slice(0, ROUND_LENGTH).map(topic => {
    const q = shuffle(bank.filter(q => q.topic === topic), random)[0];
    return { id: q.id, choices: shuffle([q.answer, ...q.distractors], random) };
  });
  return { version: 1, names, deck, index: 0, scores: [0, 0], phase: 'open', active: null, attempted: [], wrong: [], message: 'Ring when you know!' };
}

export function transition(state, action, bank) {
  const s = structuredClone(state);
  const q = bank.find(q => q.id === s.deck[s.index].id);
  if (action.type === 'buzz' && s.phase === 'open' && [0, 1].includes(action.team) && !s.attempted.includes(action.team)) {
    s.active = action.team; s.phase = 'answering'; s.attempted.push(action.team);
    s.message = `${s.names[action.team]} rang first. Tap your answer in the middle.`;
  } else if (action.type === 'answer' && s.phase === 'answering' && action.team === s.active && s.deck[s.index].choices.includes(action.value) && !s.wrong.includes(action.value)) {
    if (action.value === q.answer) {
      s.scores[action.team]++; s.phase = 'resolved';
      s.message = `${s.names[action.team]} earns one point!`;
    } else {
      s.wrong.push(action.value); s.active = null;
      if (s.attempted.length === 2) { s.phase = 'resolved'; s.message = 'No point this time. Here is the answer.'; }
      else { s.phase = 'open'; s.message = `Not quite. ${s.names[1 - action.team]}, you can ring in!`; }
    }
  } else if (action.type === 'pass' && ['ready', 'open', 'answering'].includes(s.phase)) {
    s.phase = 'resolved'; s.active = null; s.message = 'Answer revealed. No points awarded.';
  } else if (action.type === 'next' && s.phase === 'resolved') {
    if (s.index === ROUND_LENGTH - 1) { s.phase = 'finished'; s.active = null; }
    else { s.index++; s.phase = 'open'; s.active = null; s.attempted = []; s.wrong = []; s.message = 'Ring when you know!'; }
  }
  return s;
}

export function validSavedGame(s, bank) {
  if (!s || s.version !== 1 || !Array.isArray(s.deck) || s.deck.length !== ROUND_LENGTH || !Number.isInteger(s.index) || s.index < 0 || s.index >= ROUND_LENGTH) return false;
  if (!Array.isArray(s.names) || s.names.length !== 2 || s.names.some(n => typeof n !== 'string' || !n.trim() || n.length > 24)) return false;
  if (!Array.isArray(s.scores) || s.scores.length !== 2 || s.scores.some(n => !Number.isInteger(n) || n < 0 || n > ROUND_LENGTH) || s.scores[0] + s.scores[1] > ROUND_LENGTH) return false;
  if (!['ready','open','answering','resolved','finished'].includes(s.phase) || ![null,0,1].includes(s.active)) return false;
  if (s.phase === 'answering' && s.active === null) return false;
  if (!Array.isArray(s.attempted) || s.attempted.some(n => ![0,1].includes(n)) || new Set(s.attempted).size !== s.attempted.length || !Array.isArray(s.wrong) || s.wrong.some(x => typeof x !== 'string')) return false;
  if (new Set(s.deck.map(q => q.id)).size !== ROUND_LENGTH) return false;
  return s.deck.every(card => {
    const q = bank.find(q => q.id === card.id);
    return q && Array.isArray(card.choices) && card.choices.length === 3 && new Set(card.choices).size === 3 && card.choices.every(c => [q.answer,...q.distractors].includes(c));
  });
}
