import { FALLBACK_AGENTS } from './fallbackData.js';

const BASE_API = 'https://api.hakush.in/zzz';

const SPECIALTY_MAP = {
  1: 'Attack',
  2: 'Stun',
  3: 'Anomaly',
  4: 'Support',
  5: 'Defense',
  6: 'Rupture'
};

const ELEMENT_MAP = {
  200: 'Physical',
  201: 'Fire',
  202: 'Ice',
  203: 'Electric',
  205: 'Ether',
  206: 'Frost / Auric Ink'
};

const FACTION_MAP = {
  1: 'Cunning Hares',
  2: 'Victoria Housekeeping Co.',
  3: 'Belobog Heavy Industries',
  4: 'Sons of Calydon',
  5: 'Obol Squad',
  6: 'Hollow Special Operations Section 6',
  7: 'Criminal Investigation Special Response Team',
  8: 'Stars of Lyra',
  9: 'Mockingbird',
  10: 'Yunkui Summit',
  11: 'Spook Shack',
  12: 'Krampus Compliance Authority',
  13: 'Angels of Delusion'
};

let cachedWeapons = {};
let cachedDiscs = {};

function firstVal(val) {
  return Array.isArray(val) ? val[0] : val;
}

function estimatePatchById(id) {
  const num = Number(id);
  if (num <= 1191 && num !== 1091 && num !== 1171) return '1.0';
  if (num === 1201 || num === 1211 || num === 1251) return '1.1';
  if (num === 1221 || num === 1261) return '1.2';
  if (num === 1171 || num === 1241) return '1.3';
  if (num === 1091 || num === 1271) return '1.4';
  if (num === 1311 || num === 1321) return '1.5';
  if (num >= 1331 && num <= 1351) return '1.6';
  if (num >= 1361 && num <= 1371) return '1.7';
  if (num >= 1381 && num <= 1551) return '2.x';
  if (num > 1551) return '3.x';
  return 'New';
}

export async function fetchAllAgents() {
  try {
    const [charRes, weaponRes, equipRes] = await Promise.all([
      fetch(`${BASE_API}/data/character.json`),
      fetch(`${BASE_API}/data/weapon.json`),
      fetch(`${BASE_API}/data/equipment.json`)
    ]);

    if (!charRes.ok) throw new Error('ZZZ API unavailable');

    const charList = await charRes.json();
    cachedWeapons = weaponRes.ok ? await weaponRes.json() : {};
    cachedDiscs = equipRes.ok ? await equipRes.json() : {};

    const fallbackById = Object.fromEntries(FALLBACK_AGENTS.map(a => [a.id, a]));

    const apiAgents = Object.entries(charList)
      .filter(([id, c]) => c && (c.EN || c.code) && !['2011', '2021'].includes(id))
      .map(([id, c]) => {
        const fb = fallbackById[id] || {};
        const rankLetter = c.rank === 4 ? 'S' : 'A';
        const typeId = firstVal(c.type);
        const elemId = firstVal(c.element);
        const campId = firstVal(c.camp);
        const codeName = (c.code || '').toLowerCase();

        const sigWeaponEntry = Object.entries(cachedWeapons).find(([wId, w]) => {
          const wName = (w.EN || '').toLowerCase();
          return wId.endsWith(id.slice(0, 3)) || (codeName && wName.includes(codeName));
        });

        const cleanCharIcon = c.icon
          ? c.icon.split('/').pop().replace(/\.(png|webp)$/i, '')
          : `IconRoleCircle_${id}`;

        const cleanWeaponIcon = sigWeaponEntry?.[1]?.icon
          ? sigWeaponEntry[1].icon.split('/').pop().replace(/\.(png|webp)$/i, '')
          : `Weapon_${rankLetter}_${id}`;

        const factionName =
          (typeof c.camp === 'string' ? c.camp : FACTION_MAP[campId]) ||
          fb.faction ||
          'New Eridu';

        return {
          id,
          name: fb.name || c.EN || c.code,
          fullName: fb.fullName || c.EN || c.code,
          rank: fb.rank || rankLetter,
          specialty: SPECIALTY_MAP[typeId] || fb.specialty || `Class #${typeId || '?'}`,
          element: ELEMENT_MAP[elemId] || fb.element || `Attr #${elemId || '?'}`,
          faction: factionName,
          patch: fb.patch || estimatePatchById(id),
          birthday: fb.birthday || 'Classified',
          height: fb.height || 'Unknown',
          gender: fb.gender || 'Unknown',
          discs: fb.discs || '4pc Woodpecker Electro + 2pc Swing Jazz',
          extraQ: fb.extraQ || `${rankLetter}-Rank Agent affiliated with ${factionName}.`,
          avatar: `${BASE_API}/UI/${cleanCharIcon}.webp`,
          weaponName: fb.weaponName || sigWeaponEntry?.[1]?.EN || 'Signature W-Engine',
          weaponIcon: `${BASE_API}/UI/${cleanWeaponIcon}.webp`
        };
      });

    const mergedMap = new Map(FALLBACK_AGENTS.map(a => [a.id, a]));
    for (const agent of apiAgents) {
      mergedMap.set(agent.id, agent);
    }

    return { agents: Array.from(mergedMap.values()), isLive: true };
  } catch (err) {
    console.warn('Switched to offline ZZZ fallback database:', err);
    return { agents: FALLBACK_AGENTS, isLive: false };
  }
}

export async function fetchAgentDetails(agent) {
  try {
    const res = await fetch(`${BASE_API}/data/en/character/${agent.id}.json`);
    if (!res.ok) throw new Error('Detailed character JSON not found');
    const data = await res.json();
    const info = data.PartnerInfo || {};

    let discsText = agent.discs;
    const recEquip = data.Recommend?.Equip || data.Equip;
    if (Array.isArray(recEquip) && recEquip.length) {
      const discNames = recEquip
        .map(dId => cachedDiscs[String(dId)]?.EN)
        .filter(Boolean);
      if (discNames.length >= 2) {
        discsText = `4pc ${discNames[0]} + 2pc ${discNames[1]}`;
      } else if (discNames.length === 1) {
        discsText = `4pc ${discNames[0]}`;
      }
    }

    let weaponName = agent.weaponName;
    let weaponIcon = agent.weaponIcon;
    const recWeapon = data.Recommend?.Weapon?.[0] || data.Weapon?.[0];
    if (recWeapon && cachedWeapons[String(recWeapon)]) {
      const wObj = cachedWeapons[String(recWeapon)];
      weaponName = wObj.EN || weaponName;
      if (wObj.icon) {
        const cleanIcon = wObj.icon.split('/').pop().replace(/\.(png|webp)$/i, '');
        weaponIcon = `${BASE_API}/UI/${cleanIcon}.webp`;
      }
    }

    let trivia = info.Profile || agent.extraQ;
    if (trivia && data.Name) {
      const firstName = data.Name.split(' ')[0];
      trivia = trivia.replaceAll(data.Name, '[REDACTED]').replaceAll(firstName, '[REDACTED]');
      if (trivia.length > 130) trivia = trivia.slice(0, 127) + '...';
    }

    return {
      ...agent,
      name: data.Name || agent.name,
      fullName: info.FullName || data.Name || agent.name,
      faction: (typeof data.Camp === 'string' && data.Camp) ? data.Camp : agent.faction,
      birthday: info.Birthday || agent.birthday || 'Classified',
      height: info.Stature || info.Height || agent.height || 'Unknown',
      gender: info.Gender || agent.gender || 'Unknown',
      discs: discsText,
      weaponName,
      weaponIcon,
      extraQ: trivia
    };
  } catch {
    return agent;
  }
}