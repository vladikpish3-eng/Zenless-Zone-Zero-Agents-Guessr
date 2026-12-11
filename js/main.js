import { fetchAllAgents } from './services/api.js';
import { MAX_ATTEMPTS, MAX_STAGE, resolveGuess, searchAgents, stageAfter, points, chooseAgent } from './game/rules.js';
import { $, renderClues, showResult, suggestions, history, resetRound } from './ui/ui.js';
import { setupMusic } from './ui/music.js';
let agents=[],target=null,attempts=0,stage=1,score=0,streak=0,gameOver=true,active=-1;
let best=0;try{best=Math.max(0,Number(localStorage.getItem('zzz_best_score'))||0);}catch{}
const input=$('guess-input'),list=$('autocomplete-list');
const signalGif=$('signal-gif');
function showSignalGif(){signalGif.hidden=false;$('signal-fallback').hidden=true;}
signalGif.addEventListener('load',showSignalGif);
if(signalGif.complete&&signalGif.naturalWidth)showSignalGif();
function controls(){input.disabled=gameOver;$('submit-btn').disabled=gameOver;$('skip-btn').disabled=gameOver;$('next-clue-btn').disabled=gameOver||stage>=MAX_STAGE;}
function stats(){$('score').textContent=score;$('streak').textContent=streak;$('best-score').textContent=best;}
function start(){if(!agents.length)return;target=chooseAgent(agents,target?.id);attempts=0;stage=1;active=-1;gameOver=false;resetRound();renderClues(target,stage);controls();input.focus();}
function finish(win,text){gameOver=true;stage=MAX_STAGE;suggestions([]);controls();renderClues(target,stage);showResult(target,win,text);}
function guess(selected){if(gameOver||!target)return;const agent=selected||resolveGuess(agents,input.value);if(!agent){$('guess-message').textContent='Select a valid agent from the list.';return;} $('guess-message').textContent='';attempts++;$('attempts-count').textContent=attempts;const win=agent.id===target.id;history(agent.name,win,attempts===1);input.value='';suggestions([]);active=-1;
 if(win){const earned=points(attempts,stage);score+=earned;streak++;if(score>best){best=score;try{localStorage.setItem('zzz_best_score',String(best));}catch{}}stats();finish(true,`Guessed in ${attempts} attempt(s) (+${earned} pts)!`);}
 else if(attempts>=MAX_ATTEMPTS){streak=0;stats();finish(false,'Out of attempts! Agent signal lost.');}
 else {stage=stageAfter(attempts,stage);renderClues(target,stage);controls();}}
input.addEventListener('input',()=>{active=-1;$('guess-message').textContent='';suggestions(searchAgents(agents,input.value));});
input.addEventListener('keydown',e=>{const items=[...list.querySelectorAll('li')];if(!list.classList.contains('hidden')&&items.length){if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();active=e.key==='ArrowDown'?(active+1)%items.length:active<0?items.length-1:(active-1+items.length)%items.length;items.forEach((li,i)=>li.classList.toggle('active',i===active));return;}if(e.key==='Escape'){suggestions([]);return;}if(e.key==='Enter'&&active>=0){e.preventDefault();guess(agents.find(a=>a.id===items[active].dataset.id));return;}}if(e.key==='Enter'){e.preventDefault();guess();}});
list.addEventListener('click',e=>{const li=e.target.closest('li');if(li)guess(agents.find(a=>a.id===li.dataset.id));});
document.addEventListener('click',e=>{if(!e.target.closest('.input-wrapper'))suggestions([]);});
$('submit-btn').addEventListener('click',()=>guess());$('next-clue-btn').addEventListener('click',()=>{if(!gameOver&&stage<MAX_STAGE){stage++;renderClues(target,stage);controls();}});
$('skip-btn').addEventListener('click',()=>{if(!gameOver){streak=0;stats();finish(false,'Round skipped.');}});$('play-again-btn').addEventListener('click',start);
async function init(){controls();stats();setupMusic();const data=await fetchAllAgents();agents=data.agents;start();}
init();
