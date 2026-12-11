// In-game icon files are used where available; local SVGs remain as offline fallbacks.
const paths = {
 fire:'M12 2c2 5-3 6 0 10 2-1 3-3 3-5 4 4 6 7 5 11a8 8 0 0 1-16-1c0-4 4-7 8-15Z',
 ice:'M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4M18 19l-1-4 4-1M3 14l4 1-1 4M18 5l-1 4 4 1',
 electric:'M13 2 4 14h7l-1 8 10-13h-7l1-7Z', physical:'M4 20 20 4M4 4l16 16M3 9V3h6M15 21h6v-6',
 ether:'M12 2 21 12 12 22 3 12 12 2Z M12 7l5 5-5 5-5-5 5-5Z', wind:'M3 8h13a3 3 0 1 0-3-3M2 12h18a2 2 0 0 1 0 4M4 16h8a3 3 0 1 1-3 3',
 attack:'m3 21 7-7m-3-3 6 6m-2-4L21 3l-2 8-6 6', stun:'M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M19 5l-3 3M8 16l-3 3M12 8l4 4-4 4-4-4Z', anomaly:'M3 12h4l3-7 4 14 3-7h4', support:'M12 4v16M4 12h16M5 5l3 3m8 8 3 3M19 5l-3 3M8 16l-3 3', defense:'M12 2 21 6v6c0 5-4 8-9 10-5-2-9-5-9-10V6Z', rupture:'m3 3 8 6-2 4 6 2-3 6 9-9-7-2 3-7Z', armorer:'M4 4h16v5l-3 3v8H7v-8L4 9Z M9 8h6',
 birthday:'M4 11h16v10H4zM3 15h18M8 11V8m4 3V8m4 3V8M8 4v1m4-1v1m4-1v1', patch:'M4 4h16v16H4zM8 2v4m8-4v4M4 9h16m-12 4h8m-8 4h5', height:'M7 3h10v18H7zM7 7h4m-4 5h6m-6 5h4', gender:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-6 10v-3a6 6 0 0 1 12 0v3m4-15h3m-1.5-1.5v3', discs:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z', faction:'M3 21V6l9-4 9 4v15M3 9h18M9 21v-7h6v7', weapon:'M4 12a8 8 0 1 0 16 0 8 8 0 0 0-16 0Zm8-5v10m-5-5h10', rank:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z', note:'M5 3h14v18H5zM8 7h8m-8 5h8m-8 5h5', unknown:'M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 4m0 4h.01'
};
const variants = {'Frost':'frost','Auric Ink':'auricink','Honed Edge':'physical','Lumiflux':'ether','Genesis Flare':'fire'};
export function icon(value) {
 const key = variants[value] || String(value).toLowerCase();
 if (['attack','stun','anomaly','support','defense'].includes(key)) {
   const sprite = document.createElement('span');
   sprite.className = `clue-icon class-sprite class-${key}`;
   sprite.setAttribute('aria-hidden', 'true');
   return sprite;
 }
 if (key === 'rank-a' || key === 'rank-s') {
   const img = document.createElement('img');
   img.className = 'clue-icon icon-rank';
   img.alt = '';
   img.src = `./assets/icons/ranks/${key.slice(-1)}.png`;
   img.onerror = () => img.replaceWith(svgIcon('rank'));
   return img;
 }
 const gameIcons = new Set(['fire','ice','electric','physical','ether','wind','frost','auricink','attack','stun','anomaly','support','defense','rupture','armorer']);
 if (gameIcons.has(key)) {
   const img = document.createElement('img');
   img.className = `clue-icon icon-${key}`;
   img.alt = '';
   const group = ['fire','ice','electric','physical','ether','wind','frost','auricink'].includes(key) ? 'attributes' : 'classes';
   img.src = `./assets/icons/${group}/${key}.png`;
   img.onerror = () => {
     img.onerror = () => {
       img.onerror = () => img.replaceWith(svgIcon(key));
       const filename = key === 'auricink' ? 'Auric Ink' : key[0].toUpperCase()+key.slice(1);
       img.src = `https://zenless-zone-zero.fandom.com/wiki/Special:FilePath/Icon_${encodeURIComponent(filename)}.png`;
     };
     img.src = `./assets/icons/${key}.png`;
   };
   return img;
 }
 return svgIcon(key);
}
function svgIcon(key) {
 const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24'); svg.setAttribute('aria-hidden','true'); svg.setAttribute('class',`clue-icon icon-${key.replace(/[^a-z]/g,'')}`);
 const path = document.createElementNS(svg.namespaceURI,'path'); path.setAttribute('d',paths[key] || paths.unknown); path.setAttribute('fill','none'); path.setAttribute('stroke','currentColor'); path.setAttribute('stroke-width','1.8'); path.setAttribute('stroke-linecap','round'); path.setAttribute('stroke-linejoin','round'); svg.append(path); return svg;
}
