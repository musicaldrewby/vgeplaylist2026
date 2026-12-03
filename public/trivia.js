import {questions, sources} from './trivia-questions.js';
import {newGame, transition, validSavedGame} from './trivia-engine.js?v=center-answers-1';

const $ = id => document.getElementById(id);
const storageKey = 'grizzly-hometown-trivia-v1';
const defaults = ['Team Red Chile','Team Green Chile'];
let state = null;
let saved = null;
let finishTimer = null;
try {
  const value = JSON.parse(localStorage.getItem(storageKey) || 'null');
  if (validSavedGame(value, questions)) {
    saved = value;
    if (saved.phase === 'ready') { saved.phase = 'open'; saved.message = 'Ring when you know!'; }
  }
} catch (_) { $('storage-note').hidden = false; }
if (saved) {
  $('name-left').value = saved.names[0]; $('name-right').value = saved.names[1];
  $('resume').hidden = saved.phase === 'finished';
}

let soundEnabled = true;
const sounds = {buzzer: $('audio-buzzer'), correct: $('audio-correct')};
function stopSounds() {
  for (const sound of Object.values(sounds)) { sound.pause(); sound.currentTime = 0; }
}
function playSound(kind) {
  if (!soundEnabled) return;
  stopSounds();
  $('audio-notice').hidden = true;
  const playing = sounds[kind].play();
  if (playing) playing.catch(error => { if (error.name !== 'AbortError') $('audio-notice').hidden = false; });
}
$('sound-toggle').onclick = () => {
  soundEnabled = !soundEnabled; stopSounds();
  $('sound-toggle').textContent = soundEnabled ? 'Sound on' : 'Sound off';
  $('sound-toggle').setAttribute('aria-pressed', String(soundEnabled));
};
$('test-buzzer').onclick = () => playSound('buzzer');
$('test-correct').onclick = () => playSound('correct');
window.addEventListener('pagehide', stopSounds);

function persist() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); }
  catch (_) { $('storage-note').hidden = false; }
}
function send(action) {
  if (!state) return;
  const before = state;
  state = transition(state, action, questions);
  if (action.type === 'buzz' && before.phase === 'open' && state.phase === 'answering') playSound('buzzer');
  if (action.type === 'answer' && state.scores.some((score,i) => score > before.scores[i])) playSound('correct');
  if (action.type === 'next' || action.type === 'pass') stopSounds();
  persist(); render();
  if (state.index !== before.index) $('question').focus({preventScroll:true});
  if (state.phase === 'finished') {
    $('winner').focus({preventScroll:true});
    $('results').scrollIntoView({block:'start', behavior:'instant'});
  }
}
function start() {
  stopSounds();
  const names = [$('name-left').value.trim(),$('name-right').value.trim()].map((n,i) => n.slice(0,24) || defaults[i]);
  if (names[0].toLowerCase() === names[1].toLowerCase()) { names[0] = names[0].slice(0,17)+' (left)'; names[1] = names[1].slice(0,16)+' (right)'; }
  state = newGame(questions, names); persist(); render(); $('question').focus({preventScroll:true});
}
function render() {
  window.clearTimeout(finishTimer);
  finishTimer = null;
  const finished = state.phase === 'finished';
  $('setup').hidden = true; $('game').hidden = finished; $('results').hidden = !finished; $('game-footer').hidden = finished;
  if (finished) {
    const tie = state.scores[0] === state.scores[1];
    const winnerIndex = tie ? null : state.scores[0] > state.scores[1] ? 0 : 1;
    $('results').dataset.winner = tie ? 'tie' : winnerIndex === 0 ? 'red' : 'green';
    $('winner').textContent = tie ? 'Both teams win!' : `${state.names[state.scores[0] > state.scores[1] ? 0 : 1]} wins!`;
    $('final-scores').replaceChildren(...state.names.map((name,i) => {
      const box=document.createElement('div'), label=document.createElement('span'), score=document.createElement('strong');
      box.classList.toggle('is-winner', tie || i === winnerIndex);
      const caption=document.createElement('small');
      caption.textContent=tie?'Shared winners':i===winnerIndex?'Winner':'Final score';
      label.textContent=name;score.textContent=state.scores[i];box.append(caption,label,score);return box;
    }));
    return;
  }
  const card = state.deck[state.index];
  const q = questions.find(q => q.id === card.id);
  $('round-count').textContent = `Question ${state.index+1} of 10`;
  $('category').textContent=q.category;$('question').textContent=q.prompt;
  $('progress').replaceChildren(...Array.from({length:10},(_,i)=>{const dot=document.createElement('i');dot.className=i<state.index?'done':i===state.index?'current':'';dot.setAttribute('aria-hidden','true');return dot;}));
  $('choices').replaceChildren(...card.choices.map((text,i)=>{
    const row=document.createElement('li'), button=document.createElement('button'), letter=document.createElement('span'), label=document.createElement('span');
    const answeringTeam = state.active;
    button.type='button'; button.className='choice-button';
    button.disabled=state.phase!=='answering'||answeringTeam===null||state.wrong.includes(text);
    button.setAttribute('aria-label',`${'ABC'[i]}. ${text}`);
    button.onclick=()=>send({type:'answer',team:answeringTeam,value:text});
    letter.className='choice-letter';letter.textContent='ABC'[i];label.textContent=text;button.append(letter,label);row.append(button);
    if(state.wrong.includes(text))row.className='wrong';
    if(state.phase==='resolved'&&text===q.answer)row.className='correct';
    return row;
  }));
  for (const [i,side] of ['left','right'].entries()) {
    $(`${side}-name`).textContent=state.names[i];$(`${side}-score`).textContent=state.scores[i];
    const answering = state.active===i&&state.phase==='answering';
    const correct = state.active===i&&state.phase==='resolved';
    $(`team-${side}`).classList.toggle('is-active',answering);
    $(`team-${side}`).classList.toggle('is-correct',correct);
    $(`buzz-${side}`).querySelector('span').textContent=correct?'Correct!':answering?'Your turn!':'Ring!';
    const eligible=state.phase==='open'&&!state.attempted.includes(i);
    $(`buzz-${side}`).disabled=!eligible;
    $(`buzz-${side}`).setAttribute('aria-label',`${state.names[i]} bell`);
    const hint = $(`${side}-hint`);
    hint.hidden = eligible || (state.phase==='resolved' && !correct);
    hint.textContent = state.phase==='resolved'?(correct?'+1 point!':''):state.phase==='answering'?(state.active===i?'Tap an answer in the middle.':'The other team is answering'):eligible?'':'You already had a turn.';
  }
  $('status').textContent=typeof state.message==='string'?state.message.replace('Choose an answer on your side.', 'Tap your answer in the middle.'):'Ready to continue.';
  $('next-question').hidden=state.phase!=='resolved';$('pass').hidden=state.phase==='resolved';
  $('next-question').textContent=state.index===9?'Show results now':'Next question';
  // Leave time to see the final answer, then always reveal the result.
  if (state.index===9 && state.phase==='resolved') {
    const finalState = state;
    finishTimer = window.setTimeout(() => {
      if (state === finalState) send({type:'next'});
    }, 3500);
  }
}
for (const [team,side] of ['left','right'].entries()) {
  const buzz=$(`buzz-${side}`);
  buzz.addEventListener('pointerdown',e=>{if(e.button===0&&!buzz.disabled){e.preventDefault();send({type:'buzz',team});}});
  buzz.addEventListener('click',()=>send({type:'buzz',team}));
}
$('start').onclick=()=>{if(saved&&saved.phase!=='finished')$('restart-dialog').showModal();else start();};
$('resume').onclick=()=>{state=saved;render();$('question').focus({preventScroll:true});};
$('pass').onclick=()=>send({type:'pass'});$('next-question').onclick=()=>send({type:'next'});
$('restart').onclick=()=>$('restart-dialog').showModal();
$('cancel-restart').onclick=()=>$('restart-dialog').close();
$('confirm-restart').onclick=()=>{$('restart-dialog').close();saved=null;start();};
$('again').onclick=()=>{saved=null;state=null;$('results').hidden=true;$('setup').hidden=false;$('resume').hidden=true;$('start').focus();};
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch(_){$('fullscreen').textContent='Use browser full screen';}};
document.addEventListener('fullscreenchange',()=>{$('fullscreen').textContent=document.fullscreenElement?'Exit full screen':'Full screen';});
$('review').onclick=()=>$('review-dialog').showModal();$('close-review').onclick=()=>$('review-dialog').close();
for (const q of questions) {
  const item=document.createElement('li'),title=document.createElement('h3'),answer=document.createElement('p'),note=document.createElement('p'),source=document.createElement('a');
  title.textContent=q.prompt;answer.textContent=`Answer: ${q.answer}`;note.textContent=q.note;
  source.textContent=sources[q.source][0];source.href=sources[q.source][1];source.target='_blank';source.rel='noopener noreferrer';
  item.append(title,answer,note,source);$('question-bank').append(item);
}
