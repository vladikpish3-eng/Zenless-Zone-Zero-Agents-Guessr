import { icon } from './icons.js';
import { imageCandidates } from '../services/api.js';
export const $ = id => document.getElementById(id);
function node(tag, text, className) { const el=document.createElement(tag); if(text) el.textContent=text; if(className) el.className=className; return el; }
function value(el, text, symbol) { el.replaceChildren(icon(symbol), document.createTextNode(text || 'Not available')); }
function item(label, text, symbol) { const div=node('div','','clue-item'); const strong=node('strong'); value(strong,text,symbol); div.append(node('span',label),strong); return div; }
export function loadImage(img, urls, unavailable) {
 let index=0; img.hidden=false; img.removeAttribute('src');
 const next=()=>{ if(index<urls.length) img.src=urls[index++]; else {img.hidden=true; img.removeAttribute('src'); img.onerror=null; unavailable?.();} };
 img.onerror=next; next();
}
function weapon(agent) { const div=node('div','','clue-item weapon-box'); const img=node('img'); img.alt='Signature W-Engine'; const info=node('div'); const strong=node('strong'); value(strong,agent.weaponName,'weapon'); info.append(node('span','Signature W-Engine'),strong); div.append(img,info); loadImage(img,imageCandidates(agent,'weapon')); return div; }
const stages=['HARD CLUE','MEDIUM CLUE','STRONG CLUE','ALL ARCHIVES OPEN'];
const locks=['','Unlocks after 1st guess or via Next Clue','Unlocks after 3rd guess','Unlocks on 5th guess'];
export function renderClues(agent, stage) {
 value($('clue-specialty'),agent.specialty,agent.specialty); value($('clue-gender'),agent.gender,'gender');
 const rows=[()=>[],()=>[item('Birthday',agent.birthday,'birthday'),item('Attribute (Element)',agent.element,agent.element)],()=>[item('Release Patch',`v${agent.patch}`,'patch'),item('Faction',agent.faction,'faction')],()=>[item('Agent Rank',`${agent.rank}-Rank`,`rank-${agent.rank.toLowerCase()}`),weapon(agent)]];
 for(let n=2;n<=4;n++){const card=$(`stage-${n}-card`),body=$(`stage-${n}-body`),open=stage>=n; card.classList.toggle('unlocked',open);card.classList.toggle('locked',!open);body.replaceChildren(...(open?rows[n-1]():[node('div',locks[n-1],'lock-msg')]));}
 $('stage-label').textContent=`STAGE ${stage}: ${stages[stage-1]}`;
}
export function showResult(agent, win, subtitle) {
 $('result-badge').textContent=win?'SIGNAL CONFIRMED':'CONTRACT FAILED';
 $('result-name').textContent=`${agent.name} (${agent.rank}-Rank)`;
 $('result-desc').textContent=`${subtitle} Faction: ${agent.faction} • Attribute: ${agent.element}.`;
 const img=$('result-avatar'), fallback=$('portrait-status'); fallback.hidden=true; img.alt=agent.name;
 loadImage(img,imageCandidates(agent,'avatar'),()=>{fallback.hidden=false;fallback.textContent='Portrait unavailable — check your connection';});
 $('result-modal').classList.remove('hidden'); $('play-again-btn').focus();
}
export function suggestions(agents) { const list=$('autocomplete-list'); list.replaceChildren(); for(const a of agents){const li=node('li');li.dataset.id=a.id;li.append(node('span',a.name),node('small',`${a.specialty} • ${a.element}`));list.append(li);} list.classList.toggle('hidden',!agents.length); }
export function history(name,correct,first){const h=$('attempts-history');if(first)h.replaceChildren();h.prepend(node('div',`${correct?'✔':'✖'} ${name}`,`history-chip${correct?' win':''}`));}
export function resetRound(){ $('guess-input').value='';suggestions([]);$('attempts-history').replaceChildren(node('span','No attempts yet. Select an agent from the list above.','empty-history'));$('result-modal').classList.add('hidden');$('attempts-count').textContent='0';$('guess-message').textContent=''; }
