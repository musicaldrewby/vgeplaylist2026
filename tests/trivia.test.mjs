import test from 'node:test';
import assert from 'node:assert/strict';
import {questions} from '../public/trivia-questions.js';
import {newGame,transition,validSavedGame} from '../public/trivia-engine.js';
const names=['Red Chile','Green Chile'];
const step=(s,a)=>transition(s,a,questions);
const q=s=>questions.find(q=>q.id===s.deck[s.index].id);
const ready=()=>newGame(questions,names);
test('30 sourced questions; each round has 10 distinct topics and valid shuffled answers',()=>{
 assert.equal(questions.length,30);
 for(let i=0;i<200;i++){
  const s=newGame(questions,names);assert.equal(s.deck.length,10);assert.equal(new Set(s.deck.map(c=>questions.find(q=>q.id===c.id).topic)).size,10);assert.ok(validSavedGame(s,questions));
 }
});
test('buzzers open immediately; first team locks out second including simultaneous events',()=>{
 const initial=newGame(questions,names);assert.equal(initial.phase,'open');assert.equal(step(initial,{type:'buzz',team:0}).active,0);
 let s=ready();s=step(s,{type:'buzz',team:1});const locked=step(s,{type:'buzz',team:0});assert.equal(locked.active,1);assert.deepEqual(locked.attempted,[1]);
 assert.deepEqual(step(locked,{type:'answer',team:0,value:q(s).answer}),locked);
});
test('wrong answer permits only other team to steal; correct answer scores once',()=>{
 let s=ready();s=step(s,{type:'buzz',team:0});const wrong=q(s).distractors[0];s=step(s,{type:'answer',team:0,value:wrong});assert.equal(s.phase,'open');assert.equal(s.active,null);assert.deepEqual(step(s,{type:'buzz',team:0}),s);
 s=step(s,{type:'buzz',team:1});assert.deepEqual(step(s,{type:'answer',team:1,value:wrong}),s);
 const action={type:'answer',team:1,value:q(s).answer};s=step(s,action);assert.deepEqual(s.scores,[0,1]);assert.deepEqual(step(s,action),s);
});
test('two misses end a question without negative scores',()=>{
 let s=ready();for(let t=0;t<2;t++){s=step(s,{type:'buzz',team:t});s=step(s,{type:'answer',team:t,value:q(s).distractors[t]});}assert.equal(s.phase,'resolved');assert.deepEqual(s.scores,[0,0]);
});
test('a ten-question match finishes with exact scores; cannot advance or score question eleven',()=>{
 let s=newGame(questions,names);for(let i=0;i<10;i++){s=step(s,{type:'buzz',team:i%2});s=step(s,{type:'answer',team:i%2,value:q(s).answer});s=step(s,{type:'next'});}assert.equal(s.phase,'finished');assert.equal(s.index,9);assert.deepEqual(s.scores,[5,5]);assert.deepEqual(step(s,{type:'next'}),s);assert.deepEqual(step(s,{type:'buzz',team:0}),s);
});
test('pass does not award points, resets round locks, and repeated next does not skip',()=>{
 let s=ready();s=step(s,{type:'buzz',team:0});s=step(s,{type:'pass'});assert.deepEqual(s.scores,[0,0]);s=step(s,{type:'next'});assert.equal(s.index,1);assert.equal(s.phase,'open');assert.deepEqual(s.attempted,[]);assert.deepEqual(step(s,{type:'next'}),s);
});
test('JSON resume preserves a locked buzzer; invalid saved games rejected',()=>{
 let s=step(ready(),{type:'buzz',team:1});s=JSON.parse(JSON.stringify(s));assert.ok(validSavedGame(s,questions));assert.equal(s.active,1);assert.equal(validSavedGame({...s,index:99},questions),false);assert.equal(validSavedGame({...s,deck:[]},questions),false);assert.equal(validSavedGame({...s,active:null},questions),false);
});
