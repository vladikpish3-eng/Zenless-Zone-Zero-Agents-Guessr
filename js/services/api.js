import { FALLBACK_AGENTS, normalize } from '../data/agents.js';
const ROOT = 'https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/zzz';
const CDN = 'https://enka.network';
const CACHE = 'zzz_catalog_v3';
const unknown = 'Not available';
export async function getJSON(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally { clearTimeout(timeout); }
}
function cdn(path) { return typeof path === 'string' && path.startsWith('/ui/zzz/') ? CDN + path : ''; }
function wiki(file) { return 'https://zenless-zone-zero.fandom.com/wiki/Special:FilePath/' + encodeURIComponent(file.replaceAll(' ', '_')); }
export function imageCandidates(agent, kind) {
  if (kind === 'weapon') return [agent.weaponIcon, agent.weaponName !== unknown ? wiki(`W-Engine ${agent.weaponName} Icon.png`) : ''].filter(Boolean);
  return [agent.avatar, agent.circleAvatar, wiki(`Agent ${agent.name} Icon.png`), wiki(`Agent ${agent.name} Circle Icon.png`)].filter(Boolean);
}
function english(locs) { return locs.en || locs.EN || locs['en-us'] || locs.en_US || {}; }
const elements = { Elec:'Electric', Electric:'Electric', Fire:'Fire', Ice:'Ice', Physical:'Physical', Ether:'Ether', Wind:'Wind', Frost:'Frost' };
export function mergeCatalog(avatars, locs, weapons = {}) {
  const names = english(locs);
  if (!avatars || typeof avatars !== 'object' || !Object.keys(names).length) throw new Error('Invalid catalog');
  const indexed = new Map();
  for (const [id, row] of Object.entries(avatars)) {
    const name = names[row?.Name];
    if (typeof name === 'string' && row.Image && row.ProfessionType) indexed.set(normalize(name), { ...row, id });
  }
  const agents = FALLBACK_AGENTS.map(agent => {
    const row = agent.aliases.map(a => indexed.get(normalize(a))).find(Boolean);
    if (!row) return agent;
    const weapon = weapons[String(row.WeaponId)];
    const weaponName = names[weapon?.ItemName];
    // Signature art only if the API weapon name agrees with the curated signature.
    const weaponIcon = normalize(weaponName) && normalize(weaponName) === normalize(agent.weaponName) ? cdn(weapon.ImagePath) : '';
    const special = ['Frost','Auric Ink','Honed Edge','Lumiflux','Genesis Flare'].includes(agent.element);
    const apiElement = elements[row.ElementTypes?.[0]];
    const specialty = ['Attack','Stun','Anomaly','Support','Defense','Rupture','Armorer'].includes(row.ProfessionType) ? row.ProfessionType : agent.specialty;
    return { ...agent, apiId: row.id, avatar: cdn(row.Image), circleAvatar: cdn(row.CircleIcon), weaponIcon,
      rank: agent.rank === 'I' ? 'I' : ({3:'A',4:'S'}[row.Rarity] || agent.rank), specialty,
      element: special ? agent.element : (apiElement || agent.element) };
  });
  if (!agents.some(a => a.apiId)) throw new Error('No matching API agents');
  return agents;
}
function readCache() { try { const c = JSON.parse(localStorage.getItem(CACHE)); return Array.isArray(c) ? c : []; } catch { return []; } }
export async function fetchAllAgents() {
  try {
    const [avatars, locs, weapons] = await Promise.all([getJSON(`${ROOT}/avatars.json`), getJSON(`${ROOT}/locs.json`), getJSON(`${ROOT}/weapons.json`).catch(()=>({}))]);
    const agents = mergeCatalog(avatars, locs, weapons);
    try { localStorage.setItem(CACHE, JSON.stringify(agents)); } catch {}
    return { agents, source:'LIVE', matched:agents.filter(a=>a.apiId).length };
  } catch (error) {
    console.warn('ZZZ catalog fallback:', error.message);
    const cached = new Map(readCache().map(a=>[a.id,a]));
    const agents = FALLBACK_AGENTS.map(a=>cached.has(a.id)?{...a, ...cached.get(a.id)}:a);
    return { agents, source:cached.size?'CACHE':'OFFLINE', matched:0 };
  }
}
