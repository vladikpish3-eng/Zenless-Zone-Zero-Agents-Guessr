import { fetchAllAgents, fetchAgentDetails } from './api.js';

let allAgents = [];
let targetAgent = null;
let attempts = 0;
let unlockedStage = 1;
let score = 0;
let streak = 0;
let bestScore = Number(localStorage.getItem('zzz_best_score') || 0);
let gameOver = false;
let activeAutoIndex = -1;

const MAX_ATTEMPTS = 6;

const inputEl = document.getElementById('guess-input');
const autoListEl = document.getElementById('autocomplete-list');
const submitBtn = document.getElementById('submit-btn');
const nextClueBtn = document.getElementById('next-clue-btn');
const skipBtn = document.getElementById('skip-btn');
const attemptsCountEl = document.getElementById('attempts-count');
const stageLabelEl = document.getElementById('stage-label');
const historyEl = document.getElementById('attempts-history');
const modalEl = document.getElementById('result-modal');

async function init() {
  document.getElementById('best-score').textContent = String(bestScore);

  const { agents, isLive } = await fetchAllAgents();
  allAgents = agents;

  const statusEl = document.getElementById('api-status');
  statusEl.textContent = isLive ? `API: ONLINE (${allAgents.length} AGENTS)` : 'API: OFFLINE FALLBACK';
  statusEl.style.color = isLive ? '#d8fa00' : '#ff6b00';

  await startNewRound();
}

async function startNewRound() {
  gameOver = false;
  attempts = 0;
  unlockedStage = 1;
  activeAutoIndex = -1;
  inputEl.value = '';
  historyEl.innerHTML = '<span class="empty-history">No attempts yet. Select an agent from the list above.</span>';
  modalEl.classList.add('hidden');
  attemptsCountEl.textContent = '0';

  const randomBase = allAgents[Math.floor(Math.random() * allAgents.length)];
  targetAgent = await fetchAgentDetails(randomBase);

  renderClues();
  inputEl.focus();
}

function renderClues() {
  document.getElementById('clue-birthday').textContent = targetAgent.birthday;
  document.getElementById('clue-specialty').textContent = targetAgent.specialty;
  document.getElementById('clue-element').textContent = targetAgent.element;

  const stage2Card = document.getElementById('stage-2-card');
  const stage2Body = document.getElementById('stage-2-body');
  if (unlockedStage >= 2) {
    stage2Card.classList.replace('locked', 'unlocked');
    stage2Body.innerHTML = `
      <div class="clue-item"><span>Release Patch</span><strong>v${targetAgent.patch}</strong></div>
      <div class="clue-item"><span>Height / Gender</span><strong>${targetAgent.height} • ${targetAgent.gender}</strong></div>
      <div class="clue-item"><span>Drive Discs</span><strong>${targetAgent.discs}</strong></div>
    `;
  } else {
    stage2Card.classList.replace('unlocked', 'locked');
    stage2Body.innerHTML = `<div class="lock-msg">Unlocks after 1st guess or via «Next Clue»</div>`;
  }

  const stage3Card = document.getElementById('stage-3-card');
  const stage3Body = document.getElementById('stage-3-body');
  if (unlockedStage >= 3) {
    stage3Card.classList.replace('locked', 'unlocked');
    stage3Body.innerHTML = `
      <div class="clue-item"><span>Faction</span><strong>${targetAgent.faction}</strong></div>
      <div class="clue-item weapon-box">
        <img src="${targetAgent.weaponIcon}" alt="W-Engine" onerror="this.style.display='none'">
        <div><span>Signature W-Engine</span><strong>${targetAgent.weaponName}</strong></div>
      </div>
    `;
  } else {
    stage3Card.classList.replace('unlocked', 'locked');
    stage3Body.innerHTML = `<div class="lock-msg">Unlocks after 3rd guess</div>`;
  }

  const stage4Card = document.getElementById('stage-4-card');
  const stage4Body = document.getElementById('stage-4-body');
  if (unlockedStage >= 4) {
    stage4Card.classList.replace('locked', 'unlocked');
    stage4Body.innerHTML = `
      <div class="clue-item"><span>Agent Rank</span><strong>${targetAgent.rank}-Rank</strong></div>
      <div class="clue-item"><span>Archive Note</span><strong>${targetAgent.extraQ}</strong></div>
    `;
  } else {
    stage4Card.classList.replace('unlocked', 'locked');
    stage4Body.innerHTML = `<div class="lock-msg">Unlocks on 5th guess</div>`;
  }

  const stageNames = {
    1: 'STAGE 1: HARD CLUE',
    2: 'STAGE 2: MEDIUM CLUE',
    3: 'STAGE 3: STRONG CLUE',
    4: 'STAGE 4: ALL ARCHIVES OPEN'
  };
  stageLabelEl.textContent = stageNames[unlockedStage];
}

function handleGuess() {
  if (gameOver) return;
  const query = inputEl.value.trim();
  if (!query) return;

  const matchedAgent = allAgents.find(
    a => a.name.toLowerCase() === query.toLowerCase() || a.name.toLowerCase().includes(query.toLowerCase())
  );

  const guessName = matchedAgent ? matchedAgent.name : query;
  const isCorrect =
    (matchedAgent && matchedAgent.id === targetAgent.id) ||
    guessName.toLowerCase() === targetAgent.name.toLowerCase();

  if (attempts === 0) historyEl.innerHTML = '';

  attempts++;
  attemptsCountEl.textContent = String(attempts);
  inputEl.value = '';
  autoListEl.classList.add('hidden');
  activeAutoIndex = -1;

  const chip = document.createElement('div');
  chip.className = `history-chip ${isCorrect ? 'win' : ''}`;
  chip.textContent = isCorrect ? `✔ ${guessName}` : `✖ ${guessName}`;
  historyEl.prepend(chip);

  if (isCorrect) {
    const earned = Math.max(100, 700 - (attempts - 1) * 100 - (unlockedStage - 1) * 50);
    score += earned;
    streak++;
    if (score > bestScore) {
      bestScore = score;
      localStorage.setItem('zzz_best_score', String(bestScore));
    }
    updateStats();
    endRound(true, `Guessed in ${attempts} attempt(s) (+${earned} pts)!`);
    return;
  }

  if (attempts >= MAX_ATTEMPTS) {
    streak = 0;
    updateStats();
    endRound(false, 'Out of attempts! Agent signal lost.');
    return;
  }

  if (attempts >= 1 && unlockedStage < 2) unlockedStage = 2;
  if (attempts >= 3 && unlockedStage < 3) unlockedStage = 3;
  if (attempts >= 5 && unlockedStage < 4) unlockedStage = 4;
  renderClues();
}

function endRound(isWin, subtitle) {
  gameOver = true;
  unlockedStage = 4;
  renderClues();

  document.getElementById('result-badge').textContent = isWin ? 'SIGNAL CONFIRMED' : 'CONTRACT FAILED';

  const avatarEl = document.getElementById('result-avatar');
  avatarEl.onerror = () => {
    avatarEl.onerror = null;
    avatarEl.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140">
        <rect width="140" height="140" fill="#16181d"/>
        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#d8fa00" font-family="sans-serif" font-weight="bold" font-size="18">${targetAgent.rank}-RANK</text>
      </svg>`
    );
  };
  avatarEl.src = targetAgent.avatar;

  document.getElementById('result-name').textContent = `${targetAgent.name} (${targetAgent.rank}-Rank)`;
  document.getElementById('result-desc').textContent =
    `${subtitle} Faction: ${targetAgent.faction} • Attribute: ${targetAgent.element}.`;
  modalEl.classList.remove('hidden');
}

function updateStats() {
  document.getElementById('score').textContent = String(score);
  document.getElementById('streak').textContent = String(streak);
  document.getElementById('best-score').textContent = String(bestScore);
}

inputEl.addEventListener('input', () => {
  const val = inputEl.value.trim().toLowerCase();
  activeAutoIndex = -1;
  if (!val) {
    autoListEl.classList.add('hidden');
    return;
  }
  const matches = allAgents.filter(a => a.name.toLowerCase().includes(val)).slice(0, 8);
  if (!matches.length) {
    autoListEl.classList.add('hidden');
    return;
  }
  autoListEl.innerHTML = matches
    .map(a => `<li data-name="${a.name}"><span>${a.name}</span><small>${a.specialty} • ${a.element}</small></li>`)
    .join('');
  autoListEl.classList.remove('hidden');
});

inputEl.addEventListener('keydown', e => {
  const items = autoListEl.querySelectorAll('li');
  if (!autoListEl.classList.contains('hidden') && items.length) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeAutoIndex = (activeAutoIndex + 1) % items.length;
      updateActiveAutoItem(items);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeAutoIndex = (activeAutoIndex - 1 + items.length) % items.length;
      updateActiveAutoItem(items);
      return;
    }
    if (e.key === 'Enter' && activeAutoIndex >= 0) {
      e.preventDefault();
      inputEl.value = items[activeAutoIndex].dataset.name;
      autoListEl.classList.add('hidden');
      handleGuess();
      return;
    }
  }
  if (e.key === 'Enter') handleGuess();
});

function updateActiveAutoItem(items) {
  items.forEach((li, idx) => li.classList.toggle('active', idx === activeAutoIndex));
}

autoListEl.addEventListener('click', e => {
  const li = e.target.closest('li');
  if (!li) return;
  inputEl.value = li.dataset.name;
  autoListEl.classList.add('hidden');
  handleGuess();
});

document.addEventListener('click', e => {
  if (!e.target.closest('.input-wrapper')) autoListEl.classList.add('hidden');
});

submitBtn.addEventListener('click', handleGuess);

nextClueBtn.addEventListener('click', () => {
  if (gameOver || unlockedStage >= 4) return;
  unlockedStage++;
  renderClues();
});

skipBtn.addEventListener('click', () => {
  if (gameOver) return;
  streak = 0;
  updateStats();
  endRound(false, 'Round skipped.');
});

document.getElementById('play-again-btn').addEventListener('click', startNewRound);

init();