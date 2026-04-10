/* ============================================================
   TIKI TOPPLE — COMPLETE GAME ENGINE
   Clone of tikitopplee.lovable.app
   ============================================================ */
'use strict';

// ═══════════════════════════════════════════
// GAME DATA
// ═══════════════════════════════════════════

const TIKIS = [
  { id: 0, name: 'Orange', color: '#E67E22', img: 'images/tiki-orange.png' },
  { id: 1, name: 'Pink', color: '#FF69B4', img: 'images/tiki-pink.png' },
  { id: 2, name: 'Red', color: '#C0392B', img: 'images/tiki-red.png' },
  { id: 3, name: 'Brown', color: '#7F4E1E', img: 'images/tiki-tan.png' },
  { id: 4, name: 'Blue', color: '#2980B9', img: 'images/tiki-blue.png' },
  { id: 5, name: 'Yellow', color: '#F39C12', img: 'images/tiki-yellow.png' },
  { id: 6, name: 'Purple', color: '#8E44AD', img: 'images/tiki-purple.png' },
  { id: 7, name: 'Green', color: '#27AE60', img: 'images/tiki-green.png' },
  { id: 8, name: 'Blue-9', color: '#1A5276', img: 'images/tiki-blue.png' },
];

// Card types matching the exact game
const CARD_TYPES = [
  { type: 'tiki-up-1-purple', label: 'TIKI UP', num: '1', color: 'card-tiki-up-1-purple', desc: 'move a tiki up 1 space', textCol: '#FFFFFF', icon: '1' },
  { type: 'tiki-up-1-green',  label: 'TIKI UP', num: '1', color: 'card-tiki-up-1-green',  desc: 'move a tiki up 1 space', textCol: '#FFFFFF', icon: '1' },
  { type: 'tiki-up-2',        label: 'TIKI UP', num: '2', color: 'card-tiki-up-2',        desc: 'move a tiki up 2 spaces', textCol: '#FFFFFF', icon: '2' },
  { type: 'tiki-up-3',        label: 'TIKI UP', num: '3', color: 'card-tiki-up-3',        desc: 'move a tiki up 3 spaces', textCol: '#FFFFFF', icon: '3' },
  { type: 'tiki-topple',      label: 'TIKI TOPPLE', num: '↓', color: 'card-tiki-topple',  desc: 'move any tiki to the bottom', textCol: '#FFFFFF', icon: '⬇' },
  { type: 'tiki-toast',       label: 'TIKI TOAST', num: '✕', color: 'card-tiki-toast',    desc: 'remove bottom-most tiki', textCol: '#FFFFFF', icon: 'X' },
];

const PLAYER_COLORS = ['#E74C3C', '#3498DB', '#2ECC71', '#F39C12'];
const PLAYER_COLOR_NAMES = ['Red', 'Blue', 'Green', 'Orange'];

const BOT_NAMES = ['Bot 2', 'Bot 3', 'Bot 4'];

// ═══════════════════════════════════════════
// STATE
// ═══════════════════════════════════════════
let state = {
  players: [],
  totemStack: [],  // array of tiki IDs, index 0 = TOP
  eliminated: [],
  currentPlayerIdx: 0,
  round: 1,
  totalRounds: 4,
  gamePhase: 'idle',  // 'idle', 'selecting-card', 'selecting-tiki', 'bot-thinking', 'round-over', 'game-over'
  selectedCard: null,
  selectedCardEl: null,
  secretReveals: [],  // queue of players needing secret reveal
};

// ═══════════════════════════════════════════
// DOM REFERENCES
// ═══════════════════════════════════════════
const dom = {
  introScreen:         document.getElementById('introScreen'),
  homeScreen:          document.getElementById('homeScreen'),
  setupScreen:         document.getElementById('setupScreen'),
  multiplayerScreen:   document.getElementById('multiplayerScreen'),
  gameScreen:          document.getElementById('gameScreen'),
  resultsScreen:       document.getElementById('resultsScreen'),
  skipIntroBtn:        document.getElementById('skipIntroBtn'),
  localGameBtn:        document.getElementById('localGameBtn'),
  multiplayerBtn:      document.getElementById('multiplayerBtn'),
  playerCountBtns:     document.getElementById('playerCountBtns'),
  roundsNote:          document.getElementById('roundsNote'),
  playersList:         document.getElementById('playersList'),
  startGameBtn:        document.getElementById('startGameBtn'),
  setupBackBtn:        document.getElementById('setupBackBtn'),
  howToPlayToggle:     document.getElementById('howToPlayToggle'),
  howToPlayContent:    document.getElementById('howToPlayContent'),
  mpBackBtn:           document.getElementById('mpBackBtn'),
  createRoomBtn:       document.getElementById('createRoomBtn'),
  joinRoomBtn:         document.getElementById('joinRoomBtn'),
  mpRoomCode:          document.getElementById('mpRoomCode'),
  mpJoinForm:          document.getElementById('mpJoinForm'),
  roomCodeDisplay:     document.getElementById('roomCodeDisplay'),
  mpStartBtn:          document.getElementById('mpStartBtn'),
  joinRoomSubmit:      document.getElementById('joinRoomSubmit'),
  roomCodeInput:       document.getElementById('roomCodeInput'),
  scoreboards:         document.getElementById('scoreboards'),
  totemStack:          document.getElementById('totemStack'),
  cardsHand:           document.getElementById('cardsHand'),
  cardsLabel:          document.getElementById('cardsLabel'),
  cancelSelBtn:        document.getElementById('cancelSelBtn'),
  gameMessage:         document.getElementById('gameMessage'),
  gmIcon:              document.getElementById('gmIcon'),
  gmTitle:             document.getElementById('gmTitle'),
  gmText:              document.getElementById('gmText'),
  gmBtn:               document.getElementById('gmBtn'),
  turnIndicator:       document.getElementById('turnIndicator'),
  turnDot:             document.getElementById('turnDot'),
  turnName:            document.getElementById('turnName'),
  resultsTitle:        document.getElementById('resultsTitle'),
  resultsScores:       document.getElementById('resultsScores'),
  playAgainBtn:        document.getElementById('playAgainBtn'),
  resultsHomeBtn:      document.getElementById('resultsHomeBtn'),
  secretRevealOverlay: document.getElementById('secretRevealOverlay'),
  secretPlayerName:    document.getElementById('secretPlayerName'),
  secretTikis:         document.getElementById('secretTikis'),
  secretOkBtn:         document.getElementById('secretOkBtn'),
};

// Toast element
const toastEl = document.createElement('div');
toastEl.className = 'toast-notification';
document.body.appendChild(toastEl);
let toastTimer = null;

// Bot thinking indicator
const botThinkingEl = document.createElement('div');
botThinkingEl.className = 'bot-thinking hidden';
botThinkingEl.innerHTML = `🤖 Bot is thinking <span class="bot-dots"><span>.</span><span>.</span><span>.</span></span>`;
document.getElementById('gameScreen').appendChild(botThinkingEl);

// ═══════════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════════
function showScreen(screenEl) {
  [dom.introScreen, dom.homeScreen, dom.setupScreen, dom.multiplayerScreen,
   dom.gameScreen, dom.resultsScreen].forEach(s => {
    if (s) s.classList.add('hidden');
  });
  if (screenEl) screenEl.classList.remove('hidden');
}

function showToast(msg, duration = 2500) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), duration);
}

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getTiki(id) {
  return TIKIS[id];
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

// ═══════════════════════════════════════════
// INTRO SEQUENCE
// ═══════════════════════════════════════════
let selectedPlayerCount = 2;

function initIntro() {
  dom.skipIntroBtn.addEventListener('click', skipIntro);
  setTimeout(() => skipIntro(), 2600);
}

function skipIntro() {
  dom.introScreen.classList.add('fade-out');
  setTimeout(() => {
    dom.introScreen.style.display = 'none';
    showScreen(dom.homeScreen);
  }, 600);
}

// ═══════════════════════════════════════════
// HOME SCREEN
// ═══════════════════════════════════════════
function initHome() {
  dom.localGameBtn.addEventListener('click', () => {
    showScreen(dom.setupScreen);
    initSetupScreen();
  });

  dom.multiplayerBtn.addEventListener('click', () => {
    showScreen(dom.multiplayerScreen);
    initMultiplayerScreen();
  });
}

// ═══════════════════════════════════════════
// SETUP SCREEN
// ═══════════════════════════════════════════
function initSetupScreen() {
  selectedPlayerCount = 2;
  renderPlayerCountBtns();
  renderPlayersList();

  dom.setupBackBtn.addEventListener('click', () => showScreen(dom.homeScreen));

  dom.playerCountBtns.addEventListener('click', (e) => {
    const btn = e.target.closest('.count-btn');
    if (!btn) return;
    selectedPlayerCount = parseInt(btn.dataset.count);
    renderPlayerCountBtns();
    renderPlayersList();
  });

  dom.howToPlayToggle.addEventListener('click', () => {
    dom.howToPlayContent.classList.toggle('hidden');
    dom.howToPlayToggle.querySelector('span').textContent =
      dom.howToPlayContent.classList.contains('hidden')
        ? '▼ ► 📺 How to Play'
        : '▲ ► 📺 How to Play';
  });

  dom.startGameBtn.addEventListener('click', () => {
    collectPlayerConfig();
    startGame();
  });
}

function renderPlayerCountBtns() {
  dom.playerCountBtns.querySelectorAll('.count-btn').forEach(btn => {
    btn.classList.toggle('active', parseInt(btn.dataset.count) === selectedPlayerCount);
  });
  const cardMap = { 2: 7, 3: 6, 4: 6 };
  dom.roundsNote.textContent = `4 rounds • ${cardMap[selectedPlayerCount]} action cards each • 1 secret tiki card`;
}

function renderPlayersList() {
  dom.playersList.innerHTML = '';
  for (let i = 0; i < selectedPlayerCount; i++) {
    const isBot = i > 0;
    const color = PLAYER_COLORS[i];
    const defaultName = isBot ? BOT_NAMES[i - 1] : 'Player 1';
    const row = document.createElement('div');
    row.className = 'player-row slide-in-up';
    row.style.animationDelay = `${i * 0.05}s`;
    row.innerHTML = `
      <div class="player-dot" style="background:${color}"></div>
      <input class="player-name-input" type="text" 
             value="${defaultName}" 
             data-idx="${i}"
             placeholder="Player name"
             ${isBot ? '' : ''}
      />
      <button class="player-type-btn" data-idx="${i}" title="${isBot ? 'Switch to Human' : 'Switch to Bot'}">
        ${isBot ? '🤖' : '👤'}
      </button>
    `;
    dom.playersList.appendChild(row);

    // Toggle bot/human
    row.querySelector('.player-type-btn').addEventListener('click', (e) => {
      const btn = e.currentTarget;
      const idx = parseInt(btn.dataset.idx);
      const isCurrentBot = btn.textContent.trim() === '🤖';
      btn.textContent = isCurrentBot ? '👤' : '🤖';
      btn.title = isCurrentBot ? 'Switch to Bot' : 'Switch to Human';
      const input = row.querySelector('.player-name-input');
      if (!isCurrentBot) input.value = BOT_NAMES[idx - 1] || `Bot ${idx + 1}`;
      else input.value = `Player ${idx + 1}`;
    });
  }
}

function collectPlayerConfig() {
  const rows = dom.playersList.querySelectorAll('.player-row');
  state.players = Array.from(rows).map((row, i) => ({
    id: i,
    name: row.querySelector('.player-name-input').value.trim() || `Player ${i + 1}`,
    color: PLAYER_COLORS[i],
    isBot: row.querySelector('.player-type-btn').textContent.trim() === '🤖',
    hand: [],
    secretTikis: [],
    score: 0,
    roundScores: [],
    cardsUsed: 0,
  }));
}

// ═══════════════════════════════════════════
// MULTIPLAYER SCREEN
// ═══════════════════════════════════════════
function initMultiplayerScreen() {
  dom.mpBackBtn.addEventListener('click', () => showScreen(dom.homeScreen));

  dom.createRoomBtn.addEventListener('click', () => {
    const code = 'TIKI-' + Math.floor(1000 + Math.random() * 9000);
    dom.roomCodeDisplay.textContent = code;
    dom.mpRoomCode.classList.remove('hidden');
    dom.mpJoinForm.classList.add('hidden');
    dom.createRoomBtn.disabled = true;
    dom.joinRoomBtn.disabled = true;
  });

  dom.joinRoomBtn.addEventListener('click', () => {
    dom.mpJoinForm.classList.remove('hidden');
    dom.mpRoomCode.classList.add('hidden');
    dom.createRoomBtn.disabled = true;
  });

  dom.mpStartBtn.addEventListener('click', () => {
    showToast('🌐 Starting multiplayer... (Simulated - use Local Game for full gameplay!)');
    setTimeout(() => {
      selectedPlayerCount = 2;
      state.players = [
        { id: 0, name: 'You', color: PLAYER_COLORS[0], isBot: false, hand: [], secretTikis: [], score: 0, roundScores: [], cardsUsed: 0 },
        { id: 1, name: 'Bot 2', color: PLAYER_COLORS[1], isBot: true,  hand: [], secretTikis: [], score: 0, roundScores: [], cardsUsed: 0 },
      ];
      startGame();
    }, 1200);
  });

  dom.joinRoomSubmit.addEventListener('click', () => {
    const code = dom.roomCodeInput.value.trim();
    if (code.length < 4) {
      showToast('⚠️ Please enter a valid room code');
      return;
    }
    showToast(`🔍 Looking for room ${code}... (Simulated)`);
    setTimeout(() => {
      showToast('❌ Room not found. Try Local Game!', 3000);
    }, 1500);
  });
}

// ═══════════════════════════════════════════
// GAME START
// ═══════════════════════════════════════════
function startGame() {
  // Initialize totem statically instead of randomized
  state.totemStack = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  state.eliminated = [];
  state.currentPlayerIdx = 0;
  state.round = 1;
  state.totalRounds = 4;
  state.gamePhase = 'playing';
  state.selectedCard = null;
  state.selectedCardEl = null;

  // Deal cards and secret tikis
  dealCards();
  dealSecretTikis();

  // Show game screen
  showScreen(dom.gameScreen);

  // Render
  renderScoreboards();
  renderTotem();
  renderHand();
  updateTurnIndicator();

  // Secret reveal queue
  state.secretReveals = [...state.players.filter(p => !p.isBot).map(p => p.id)];
  nextSecretReveal();
}

function dealCards() {
  state.players.forEach(player => {
    player.hand = [];
    player.cardsUsed = 0;
    
    // Explicit distribution based on player count
    let dist = [];
    if (state.players.length === 2) {
      dist = [
        { type: 'tiki-up-1-purple', count: 1 },
        { type: 'tiki-up-1-green', count: 1 },
        { type: 'tiki-up-2', count: 1 },
        { type: 'tiki-up-3', count: 1 },
        { type: 'tiki-topple', count: 1 },
        { type: 'tiki-toast', count: 2 },
      ];
    } else {
      dist = [
        { type: 'tiki-up-1-purple', count: 1 },
        { type: 'tiki-up-2', count: 1 },
        { type: 'tiki-up-3', count: 1 },
        { type: 'tiki-topple', count: 1 },
        { type: 'tiki-toast', count: 2 },
      ];
    }

    dist.forEach(entry => {
      for (let i = 0; i < entry.count; i++) {
        const cardDef = CARD_TYPES.find(c => c.type === entry.type);
        player.hand.push({ ...cardDef, used: false, id: Math.random().toString(36).substr(2, 9) });
      }
    });
    player.hand = shuffle(player.hand);
  });
}

function dealSecretTikis() {
  // Each player gets 3 secret tikis
  state.players.forEach(player => {
    const shuffledTikis = shuffle([...Array(9).keys()]);
    player.secretTikis = shuffledTikis.slice(0, 3);
  });
}

// ═══════════════════════════════════════════
// SECRET TIKI REVEAL
// ═══════════════════════════════════════════
function nextSecretReveal() {
  if (state.secretReveals.length === 0) {
    beginTurn();
    return;
  }
  const pid = state.secretReveals.shift();
  const player = state.players[pid];
  showSecretReveal(player);
}

function showSecretReveal(player) {
  dom.secretPlayerName.textContent = player.name;
  dom.secretTikis.innerHTML = '';
  player.secretTikis.forEach(tikId => {
    const tiki = TIKIS[tikId];
    const el = document.createElement('div');
    el.className = 'secret-tiki bounce-in';
    el.innerHTML = `
      <div class="secret-tiki-face" style="background-image:url('${tiki.img}');background-size:cover;border-radius:8px;width:44px;height:44px;"></div>
      <div class="secret-tiki-name">${tiki.name}</div>
    `;
    dom.secretTikis.appendChild(el);
  });
  dom.secretRevealOverlay.classList.remove('hidden');

  // One-time handler
  const onOk = () => {
    dom.secretRevealOverlay.classList.add('hidden');
    dom.secretOkBtn.removeEventListener('click', onOk);
    setTimeout(() => nextSecretReveal(), 300);
  };
  dom.secretOkBtn.addEventListener('click', onOk);
}

// ═══════════════════════════════════════════
// TURN MANAGEMENT
// ═══════════════════════════════════════════
function beginTurn() {
  const player = currentPlayer();
  state.gamePhase = 'selecting-card';
  state.selectedCard = null;
  state.selectedCardEl = null;

  updateTurnIndicator();
  renderScoreboards();
  renderHand();

  dom.cancelSelBtn.classList.add('hidden');

  if (player.isBot) {
    state.gamePhase = 'bot-thinking';
    showBotThinking(true);
    setTimeout(() => doBotTurn(), rand(800, 2000));
  }
}

function currentPlayer() {
  return state.players[state.currentPlayerIdx];
}

function advanceTurn() {
  // Check if round over
  const activeTikis = state.totemStack.filter(id => !state.eliminated.includes(id));

  if (activeTikis.length <= 3) {
    endRound('Few tikis remain');
    return;
  }

  // Check if all players are out of cards
  const anyCardsLeft = state.players.some(p => p.hand.some(c => !c.used));
  if (!anyCardsLeft) {
    endRound('All cards used');
    return;
  }

  // Next player (skip if bot turn was already handled)
  let next = (state.currentPlayerIdx + 1) % state.players.length;
  // Skip players with no cards (shouldn't happen often)
  let attempts = 0;
  while (state.players[next].hand.every(c => c.used) && attempts < state.players.length) {
    next = (next + 1) % state.players.length;
    attempts++;
  }
  state.currentPlayerIdx = next;
  beginTurn();
}

// ═══════════════════════════════════════════
// CARD SELECTION
// ═══════════════════════════════════════════
function onCardClick(card, cardEl) {
  if (state.gamePhase !== 'selecting-card') return;
  if (card.used) return;

  // Deselect previous
  if (state.selectedCardEl) {
    state.selectedCardEl.classList.remove('selected-card');
  }

  state.selectedCard = card;
  state.selectedCardEl = cardEl;
  cardEl.classList.add('selected-card');

  // Toast instant card
  if (card.type === 'tiki-toast') {
    showToast('🔥 Tiki Toast! Eliminates the bottom tiki!');
    state.gamePhase = 'selecting-tiki';
    dom.cancelSelBtn.classList.remove('hidden');
    highlightTotem('bottom-only');
  } else {
    showToast(`${card.label} ${card.num} selected — tap a tiki!`);
    state.gamePhase = 'selecting-tiki';
    dom.cancelSelBtn.classList.remove('hidden');
    highlightTotem('all');
  }
}

function highlightTotem(mode) {
  const items = dom.totemStack.querySelectorAll('.tiki-item');
  items.forEach((item, idx) => {
    const tikId = parseInt(item.dataset.tikid);
    if (state.eliminated.includes(tikId)) return;

    if (mode === 'bottom-only') {
      // Only bottom tiki is selectable (last active)
      const active = state.totemStack.filter(id => !state.eliminated.includes(id));
      const isBottom = tikId === active[active.length - 1];
      if (isBottom) {
        item.classList.add('selectable');
        item.classList.remove('selected');
      }
    } else {
      item.classList.add('selectable');
    }
  });
}

function clearTotemHighlight() {
  dom.totemStack.querySelectorAll('.tiki-item').forEach(item => {
    item.classList.remove('selectable', 'selected');
  });
}

dom.cancelSelBtn.addEventListener('click', () => {
  state.gamePhase = 'selecting-card';
  state.selectedCard = null;
  if (state.selectedCardEl) {
    state.selectedCardEl.classList.remove('selected-card');
    state.selectedCardEl = null;
  }
  clearTotemHighlight();
  dom.cancelSelBtn.classList.add('hidden');
});

// ═══════════════════════════════════════════
// TIKI SELECTION & CARD APPLICATION
// ═══════════════════════════════════════════
function onTikiClick(tikId) {
  if (state.gamePhase !== 'selecting-tiki') return;
  if (!state.selectedCard) return;

  const card = state.selectedCard;
  applyCard(card, tikId);
}

function applyCard(card, tikId) {
  state.gamePhase = 'animating';
  dom.cancelSelBtn.classList.add('hidden');
  clearTotemHighlight();

  // Mark card as used
  card.used = true;
  currentPlayer().cardsUsed++;

  if (state.selectedCardEl) {
    state.selectedCardEl.classList.add('used');
    state.selectedCardEl.classList.remove('selected-card');
  }

  let toastMsg = '';
  const tiki = TIKIS[tikId];

  if (card.type.startsWith('tiki-up-1') || card.type === 'tiki-up-2' || card.type === 'tiki-up-3') {
    let spaces = 1;
    if (card.type === 'tiki-up-2') spaces = 2;
    if (card.type === 'tiki-up-3') spaces = 3;
    
    const oldPos = state.totemStack.indexOf(tikId);
    const newPos = Math.max(0, oldPos - spaces);
    // Move in array
    state.totemStack.splice(oldPos, 1);
    state.totemStack.splice(newPos, 0, tikId);
    toastMsg = `↑ ${tiki.name} moved up ${spaces} space${spaces > 1 ? 's' : ''}!`;

  } else if (card.type === 'tiki-topple') {
    // Send to very bottom
    const oldPos = state.totemStack.indexOf(tikId);
    state.totemStack.splice(oldPos, 1);
    state.totemStack.push(tikId);
    toastMsg = `⬇ ${tiki.name} was toppled to the bottom!`;

  } else if (card.type === 'tiki-toast') {
    // Remove bottom active tiki
    const active = state.totemStack.filter(id => !state.eliminated.includes(id));
    const bottomId = active[active.length - 1];
    const bottomTiki = TIKIS[bottomId];
    state.eliminated.push(bottomId);
    toastMsg = `🔥 ${bottomTiki.name} was toasted and eliminated!`;
  }

  showToast(toastMsg, 2000);

  // Re-render with animation
  setTimeout(() => {
    renderTotem(tikId);
    renderScoreboards();

    state.gamePhase = 'playing';

    setTimeout(() => advanceTurn(), 600);
  }, 350);
}

// ═══════════════════════════════════════════
// BOT AI
// ═══════════════════════════════════════════
function doBotTurn() {
  showBotThinking(false);
  const bot = currentPlayer();
  const availCards = bot.hand.filter(c => !c.used);
  if (availCards.length === 0) {
    advanceTurn();
    return;
  }

  // Bot strategy: try to move its secret tikis up, or topple human player's tikis
  const activeTikis = state.totemStack.filter(id => !state.eliminated.includes(id));

  // Find human players
  const humanPlayers = state.players.filter(p => !p.isBot);

  let chosenCard = null;
  let targetTiki = null;

  // Prefer tiki-up cards to move bot's secret tikis up
  const upCards = availCards.filter(c => c.type.startsWith('tiki-up'));
  if (upCards.length > 0 && bot.secretTikis.some(id => activeTikis.includes(id))) {
    chosenCard = upCards[Math.floor(Math.random() * upCards.length)];
    // Find a secret tiki that's not at top
    const targetCandidates = bot.secretTikis.filter(id => activeTikis.includes(id));
    // Prefer one lower in stack
    targetCandidates.sort((a, b) =>
      state.totemStack.indexOf(b) - state.totemStack.indexOf(a));
    targetTiki = targetCandidates[0];
  }

  // Use topple on a human player's secret tiki if available
  if (!chosenCard && availCards.find(c => c.type === 'tiki-topple') && humanPlayers.length > 0) {
    const toppleCard = availCards.find(c => c.type === 'tiki-topple');
    // Find a human's secret tiki near top of totem
    const humanTikis = humanPlayers.flatMap(p => p.secretTikis).filter(id => activeTikis.includes(id));
    humanTikis.sort((a, b) => state.totemStack.indexOf(a) - state.totemStack.indexOf(b));
    if (humanTikis.length > 0 && Math.random() > 0.4) {
      chosenCard = toppleCard;
      targetTiki = humanTikis[0];
    }
  }

  // Toast: eliminate bottom tiki
  if (!chosenCard && availCards.find(c => c.type === 'tiki-toast')) {
    const bottomActive = activeTikis[activeTikis.length - 1];
    const isOwnTiki = bot.secretTikis.includes(bottomActive);
    if (!isOwnTiki && Math.random() > 0.5) {
      chosenCard = availCards.find(c => c.type === 'tiki-toast');
      targetTiki = bottomActive;
    }
  }

  // Fallback: random card + random tiki
  if (!chosenCard) {
    chosenCard = availCards[Math.floor(Math.random() * availCards.length)];
  }

  if (!targetTiki) {
    if (chosenCard.type === 'tiki-toast') {
      targetTiki = activeTikis[activeTikis.length - 1];
    } else {
      targetTiki = activeTikis[Math.floor(Math.random() * activeTikis.length)];
    }
  }

  // Apply the card
  state.selectedCard = chosenCard;
  state.gamePhase = 'selecting-tiki';
  applyCard(chosenCard, targetTiki);
}

function showBotThinking(show) {
  botThinkingEl.classList.toggle('hidden', !show);
}

// ═══════════════════════════════════════════
// ROUND END
// ═══════════════════════════════════════════
function endRound(reason) {
  state.gamePhase = 'round-over';

  // Score this round
  scoreRound();

  const isLastRound = state.round >= state.totalRounds;

  dom.gmIcon.textContent = isLastRound ? '🏆' : '🌺';
  dom.gmTitle.textContent = isLastRound ? 'Game Over!' : `Round ${state.round} Complete!`;

  // Build score summary
  const summaryLines = state.players.map(p => {
    const rs = p.roundScores[p.roundScores.length - 1] || 0;
    return `${p.name}: +${rs} pts (Total: ${p.score})`;
  }).join('\n');

  dom.gmText.textContent = reason + '\n\n' + summaryLines;
  dom.gameMessage.classList.remove('hidden');

  const btnText = isLastRound ? '🏆 See Results' : `Round ${state.round + 1} →`;
  dom.gmBtn.textContent = btnText;

  // One-time click
  const onContinue = () => {
    dom.gmBtn.removeEventListener('click', onContinue);
    dom.gameMessage.classList.add('hidden');

    if (isLastRound) {
      showResults();
    } else {
      state.round++;
      nextRound();
    }
  };
  dom.gmBtn.addEventListener('click', onContinue);
}

function scoreRound() {
  const activeTikis = state.totemStack.filter(id => !state.eliminated.includes(id));
  const totalActive = activeTikis.length;

  state.players.forEach(player => {
    let roundScore = 0;
    player.secretTikis.forEach(tikId => {
      if (state.eliminated.includes(tikId)) {
        roundScore += 0; // eliminated = 0
      } else {
        const pos = activeTikis.indexOf(tikId);
        if (pos === -1) {
          roundScore += 0;
        } else {
          // Position 0 = top = highest score
          // Score = totalActive - pos (so top = totalActive pts, bottom = 1 pt)
          roundScore += Math.max(1, totalActive - pos);
        }
      }
    });
    player.roundScores.push(roundScore);
    player.score += roundScore;
  });
}

function nextRound() {
  // Reset totem statically
  state.totemStack = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  state.eliminated = [];
  state.currentPlayerIdx = 0;
  state.gamePhase = 'playing';

  dealCards();
  dealSecretTikis();

  renderScoreboards();
  renderTotem();
  renderHand();

  // Brief secret reveal for human players
  state.secretReveals = [...state.players.filter(p => !p.isBot).map(p => p.id)];
  nextSecretReveal();
}

// ═══════════════════════════════════════════
// RESULTS
// ═══════════════════════════════════════════
function showResults() {
  showScreen(dom.resultsScreen);

  // Sort by score descending
  const sorted = [...state.players].sort((a, b) => b.score - a.score);

  const winner = sorted[0];
  dom.resultsTitle.textContent = `${winner.name} Wins! 🎉`;

  dom.resultsScores.innerHTML = '';
  const rankLabels = ['🥇', '🥈', '🥉', '4️⃣'];
  const rankClass = ['gold', 'silver', 'bronze', ''];

  sorted.forEach((player, i) => {
    const row = document.createElement('div');
    row.className = 'result-row slide-in-up';
    row.style.animationDelay = `${i * 0.08}s`;
    row.innerHTML = `
      <div class="result-rank ${rankClass[i]}">${rankLabels[i]}</div>
      <div class="result-dot" style="background:${player.color}"></div>
      <div class="result-name">${player.name}</div>
      <div class="result-score">${player.score}<span class="result-score-pts">pts</span></div>
    `;
    dom.resultsScores.appendChild(row);
  });

  dom.playAgainBtn.addEventListener('click', () => {
    showScreen(dom.setupScreen);
    initSetupScreen();
  }, { once: true });

  dom.resultsHomeBtn.addEventListener('click', () => {
    showScreen(dom.homeScreen);
  }, { once: true });
}

// ═══════════════════════════════════════════
// RENDER FUNCTIONS
// ═══════════════════════════════════════════
function renderTotem(movedTikiId = null) {
  dom.totemStack.innerHTML = '';

  state.totemStack.forEach((tikId, idx) => {
    const tiki = TIKIS[tikId];
    const isEliminated = state.eliminated.includes(tikId);

    const el = document.createElement('div');
    el.className = 'tiki-item';
    el.dataset.tikid = tikId;

    if (isEliminated) el.classList.add('eliminated');

    el.style.background = `linear-gradient(135deg, ${tiki.color}DD, ${tiki.color}88)`;

    // Find owner (secret tiki)
    const ownerIdx = state.players.findIndex(p => p.secretTikis && p.secretTikis.includes(tikId));

    el.innerHTML = `
      <span class="tiki-pos">${idx + 1}</span>
      <div class="tiki-face" style="background-image:url('${tiki.img}')"></div>
      ${ownerIdx >= 0 ? `<span class="tiki-owner-dot" style="background:${PLAYER_COLORS[ownerIdx]}"></span>` : ''}
    `;

    // Click to select tiki during card play
    if (!isEliminated) {
      el.addEventListener('click', () => onTikiClick(tikId));
    }

    // Animate recently moved tiki
    if (tikId === movedTikiId) {
      el.classList.add('tiki-move-up');
    }

    dom.totemStack.appendChild(el);
  });
}

function renderHand() {
  const player = currentPlayer();
  dom.cardsHand.innerHTML = '';

  const isPlayerHuman = !player.isBot;
  dom.cardsLabel.textContent = isPlayerHuman ? 'Your Cards' : `${player.name}'s Turn`;

  if (!isPlayerHuman) {
    // Show face-down cards for bot
    const cardCount = player.hand.filter(c => !c.used).length;
    for (let i = 0; i < cardCount; i++) {
      const el = document.createElement('div');
      el.className = 'action-card';
      el.style.background = 'linear-gradient(160deg, #3A2010, #2A1608)';
      el.style.borderColor = 'rgba(255,200,120,0.2)';
      el.innerHTML = `<span class="tiki-face" style="font-size:28px">🃏</span>`;
      dom.cardsHand.appendChild(el);
    }
    return;
  }

  player.hand.forEach(card => {
    const el = document.createElement('div');
    el.className = `action-card ${card.color}`;
    if (card.used) el.classList.add('used');

    el.innerHTML = `
      <span class="card-type-label">${card.label}</span>
      <span class="card-icon">${card.icon}</span>
      <span class="card-num">${card.num}</span>
      <span class="card-type-label-bottom">${card.label}</span>
    `;

    if (!card.used) {
      el.addEventListener('click', () => onCardClick(card, el));
    }

    dom.cardsHand.appendChild(el);
  });
}

function renderScoreboards() {
  dom.scoreboards.innerHTML = '';

  state.players.forEach((player, i) => {
    const isActive = i === state.currentPlayerIdx;
    const cardsLeft = player.hand.filter(c => !c.used).length;

    const el = document.createElement('div');
    el.className = `scoreboard-item${isActive ? ' active-turn' : ''}`;
    el.innerHTML = `
      <div class="sb-header">
        <div class="sb-dot" style="background:${player.color}"></div>
        <span class="sb-name">${player.name}</span>
        ${player.isBot ? '<span class="sb-bot-icon">🤖</span>' : ''}
      </div>
      <div class="sb-cards">
        ${cardsLeft} cards • ${player.isBot ? '🔒 Secret mission' : '🔒 Secret mission'}
      </div>
      <div class="sb-score">${player.score}</div>
      <div class="sb-score-label">total</div>
    `;
    dom.scoreboards.appendChild(el);
  });
}

function updateTurnIndicator() {
  const player = currentPlayer();
  dom.turnDot.style.background = player.color;
  dom.turnName.textContent = player.isBot ? `${player.name}'s Turn` : 'Your Turn';
  dom.turnIndicator.style.borderColor = `${player.color}66`;
}

// ═══════════════════════════════════════════
// INITIALIZE
// ═══════════════════════════════════════════
initIntro();
initHome();

console.log('%c🗿 TIKI TOPPLE — Clone Ready!', 'font-size: 16px; color: #FF8C00; font-weight: bold;');
console.log('%cPlay at: tikitopplee.lovable.app', 'font-size: 12px; color: #2BADA0;');
