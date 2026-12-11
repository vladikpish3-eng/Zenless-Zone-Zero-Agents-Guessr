import { normalize } from '../data/agents.js';
export const MAX_ATTEMPTS=6, MAX_STAGE=4;
export function resolveGuess(agents, query){const key=normalize(query);if(!key)return null; const found=agents.filter(a=>a.aliases.some(s=>normalize(s)===key));return found.length===1?found[0]:null;}
export function searchAgents(agents,query){const key=normalize(query);return key?agents.filter(a=>a.aliases.some(s=>normalize(s).includes(key))).slice(0,8):[];}
export function stageAfter(attempts,stage){return Math.max(stage, attempts>=5?4:attempts>=3?3:attempts>=1?2:1);}
export function points(attempts,stage){return Math.max(100,700-(attempts-1)*100-(stage-1)*50);}
export function chooseAgent(agents,previous){const pool=agents.length>1?agents.filter(a=>a.id!==previous):agents;return pool[Math.floor(Math.random()*pool.length)];}
