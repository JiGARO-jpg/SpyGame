// Prevent iOS Safari double-tap-to-zoom completely
let lastTouchEnd = 0;
document.addEventListener('touchend', (e) => {
  const now = Date.now();
  if (now - lastTouchEnd <= 300) {
    e.preventDefault();
  }
  lastTouchEnd = now;
}, { passive: false });

const setupScreen = document.getElementById('setup');
const flashcardsScreen = document.getElementById('flashcards');
const gameScreen = document.getElementById('game');
const card = document.getElementById('card');
const cardFront = document.getElementById('card-front');
const cardBack = document.getElementById('card-back');
const playerLabel = document.getElementById('player-label');

// Player/Spies controls
const playersDec = document.getElementById('players-dec');
const playersInc = document.getElementById('players-inc');
const playersCount = document.getElementById('players-count');
const spiesDec = document.getElementById('spies-dec');
const spiesInc = document.getElementById('spies-inc');
const spiesCount = document.getElementById('spies-count');

// Category selector
const categorySelect = document.getElementById('category-select');
const startBtn = document.getElementById('start-btn');
const revealBtn = document.getElementById('reveal-btn');
const playAgainBtn = document.getElementById('play-again-btn');
const revealResult = document.getElementById('reveal-result');
const roundInfo = document.getElementById('round-info');
const startingPlayerEl = document.getElementById('starting-player');

// State
let totalPlayers = 5;
let numSpies = 1;
let category = 'all';
let words = [];
let currentWord = { en: '', ru: '' };
let spys = [];
let currentPlayerIndex = 0;
let isFlipped = false;
let isTransitioning = false;
let roundTime = 300;
let roundTimer = null;

// Bilingual Word Bank (English + Russian)
const wordBank = {
  places: [
    { en: 'beach', ru: 'пляж' },
    { en: 'casino', ru: 'казино' },
    { en: 'cinema', ru: 'кинотеатр' },
    { en: 'hospital', ru: 'больница' },
    { en: 'museum', ru: 'музей' },
    { en: 'market', ru: 'рынок' },
    { en: 'park', ru: 'парк' },
    { en: 'restaurant', ru: 'ресторан' },
    { en: 'school', ru: 'школа' },
    { en: 'airport', ru: 'аэропорт' },
    { en: 'library', ru: 'библиотека' },
    { en: 'motel', ru: 'мотель' },
    { en: 'office', ru: 'офис' },
    { en: 'bank', ru: 'банк' },
    { en: 'stadium', ru: 'стадион' },
    { en: 'plaza', ru: 'площадь' },
    { en: 'theater', ru: 'театр' },
    { en: 'university', ru: 'университет' },
    { en: 'community center', ru: 'дом культуры' },
    { en: 'police station', ru: 'полицейский участок' },
    { en: 'fire station', ru: 'пожарная часть' },
    { en: 'bakery', ru: 'пекарня' },
    { en: 'dentist office', ru: 'стоматология' },
    { en: 'pharmacy', ru: 'аптека' },
    { en: 'veterinary clinic', ru: 'ветклиника' },
    { en: 'laundry', ru: 'прачечная' },
    { en: 'gym', ru: 'спортзал' },
    { en: 'shopping mall', ru: 'торговый центр' },
    { en: 'supermarket', ru: 'супермаркет' },
    { en: 'grocery store', ru: 'продуктовый магазин' },
    { en: 'bookstore', ru: 'книжный магазин' },
    { en: 'hotel', ru: 'отель' },
    { en: 'cathedral', ru: 'собор' },
    { en: 'municipal building', ru: 'мэрия' },
    { en: 'post office', ru: 'почта' },
    { en: 'butcher', ru: 'мясная лавка' },
    { en: 'hairdresser', ru: 'парикмахерская' },
    { en: 'garage', ru: 'гараж' },
    { en: 'taxi stand', ru: 'стоянка такси' },
    { en: 'parking lot', ru: 'парковка' },
    { en: 'playground', ru: 'детская площадка' },
    { en: 'zen garden', ru: 'сад камней' },
    { en: 'antique store', ru: 'антикварный магазин' },
    { en: 'railroad station', ru: 'вокзал' },
    { en: 'sports arena', ru: 'спортивная арена' }
  ],
  items: [
    { en: 'remote control', ru: 'пульт' },
    { en: 'key', ru: 'ключ' },
    { en: 'stamp', ru: 'марка' },
    { en: 'glasses', ru: 'очки' },
    { en: 'umbrella', ru: 'зонт' },
    { en: 'cup', ru: 'чашка' },
    { en: 'phone', ru: 'телефон' },
    { en: 'wallet', ru: 'кошелёк' },
    { en: 'watch', ru: 'наручные часы' },
    { en: 'book', ru: 'книга' },
    { en: 'pencil', ru: 'карандаш' },
    { en: 'fork', ru: 'вилка' },
    { en: 'mask', ru: 'маска' },
    { en: 'badge', ru: 'бейдж' },
    { en: 'candle', ru: 'свеча' },
    { en: 'compass', ru: 'компас' },
    { en: 'microphone', ru: 'микрофон' },
    { en: 'microscope', ru: 'микроскоп' },
    { en: 'mirror', ru: 'зеркало' },
    { en: 'notebook', ru: 'блокнот' },
    { en: 'match', ru: 'спичка' },
    { en: 'ring', ru: 'кольцо' },
    { en: 'scissors', ru: 'ножницы' },
    { en: 'tape', ru: 'скотч' },
    { en: 'trousers', ru: 'брюки' },
    { en: 'hat', ru: 'шляпа' },
    { en: 'keychain', ru: 'брелок' },
    { en: 'camera', ru: 'камера' },
    { en: 'charger', ru: 'зарядка' },
    { en: 'chain', ru: 'цепь' },
    { en: 'lighter', ru: 'зажигалка' },
    { en: 'pen', ru: 'ручка' },
    { en: 'plate', ru: 'тарелка' },
    { en: 'sponge', ru: 'губка' },
    { en: 'spoon', ru: 'ложка' },
    { en: 'towel', ru: 'полотенце' },
    { en: 'clock', ru: 'часы' },
    { en: 'vase', ru: 'ваза' },
    { en: 'toolkit', ru: 'набор инструментов' },
    { en: 'ruler', ru: 'линейка' },
    { en: 'tape measure', ru: 'рулетка' },
    { en: 'thermos', ru: 'термос' },
    { en: 'teapot', ru: 'чайник' },
    { en: 'walking stick', ru: 'трость' },
    { en: 'pot', ru: 'кастрюля' },
    { en: 'pan', ru: 'сковорода' },
    { en: 'bowl', ru: 'миска' },
    { en: 'tongs', ru: 'щипцы' },
    { en: 'rubber gloves', ru: 'резиновые перчатки' },
    { en: 'paper towel', ru: 'бумажное полотенце' }
  ],
  professions: [
    { en: 'architect', ru: 'архитектор' },
    { en: 'designer', ru: 'дизайнер' },
    { en: 'digital artist', ru: 'цифровой художник' },
    { en: 'cook', ru: 'повар' },
    { en: 'engineer', ru: 'инженер' },
    { en: 'electrician', ru: 'электрик' },
    { en: 'photographer', ru: 'фотограф' },
    { en: 'cameraman', ru: 'оператор' },
    { en: 'chef', ru: 'шеф-повар' },
    { en: 'doctor', ru: 'врач' },
    { en: 'dentist', ru: 'стоматолог' },
    { en: 'lawyer', ru: 'адвокат' },
    { en: 'university lecturer', ru: 'преподаватель вуза' },
    { en: 'janitor', ru: 'уборщик' },
    { en: 'accountant', ru: 'бухгалтер' },
    { en: 'astronomer', ru: 'астроном' },
    { en: 'mechanic', ru: 'механик' },
    { en: 'manager', ru: 'менеджер' },
    { en: 'maid', ru: 'горничная' },
    { en: 'carpenter', ru: 'плотник' },
    { en: 'waitress', ru: 'официантка' },
    { en: 'security guard', ru: 'охранник' },
    { en: 'ambulance driver', ru: 'водитель скорой' },
    { en: 'steward', ru: 'стюард' },
    { en: 'farmer', ru: 'фермер' },
    { en: 'teacher', ru: 'учитель' },
    { en: 'veterinary surgeon', ru: 'ветеринар' },
    { en: 'translator', ru: 'переводчик' },
    { en: 'conductor', ru: 'кондуктор' },
    { en: 'plumber', ru: 'сантехник' },
    { en: 'police officer', ru: 'полицейский' },
    { en: 'pilot', ru: 'пилот' },
    { en: 'postman', ru: 'почтальон' },
    { en: 'boxer', ru: 'боксёр' },
    { en: 'director', ru: 'режиссёр' },
    { en: 'fireman', ru: 'пожарный' },
    { en: 'welder', ru: 'сварщик' },
    { en: 'actor', ru: 'актёр' },
    { en: 'sailor', ru: 'моряк' },
    { en: 'tailor', ru: 'портной' },
    { en: 'musician', ru: 'музыкант' },
    { en: 'artist', ru: 'художник' },
    { en: 'writer', ru: 'писатель' },
    { en: 'programmer', ru: 'программист' }
  ],
  food: [
    { en: 'apple', ru: 'яблоко' },
    { en: 'candy', ru: 'конфета' },
    { en: 'fish', ru: 'рыба' },
    { en: 'latte', ru: 'латте' },
    { en: 'pasta', ru: 'паста' },
    { en: 'cracker', ru: 'крекер' },
    { en: 'sauce', ru: 'соус' },
    { en: 'bread', ru: 'хлеб' },
    { en: 'tuna', ru: 'тунец' },
    { en: 'meatball', ru: 'тефтеля' },
    { en: 'pizza', ru: 'пицца' },
    { en: 'sushi', ru: 'суши' },
    { en: 'burger', ru: 'бургер' },
    { en: 'beef', ru: 'говядина' },
    { en: 'pork', ru: 'свинина' },
    { en: 'eggs', ru: 'яйца' },
    { en: 'bacon', ru: 'бекон' },
    { en: 'lamb', ru: 'баранина' },
    { en: 'chicken', ru: 'курица' },
    { en: 'steak', ru: 'стейк' },
    { en: 'milk', ru: 'молоко' },
    { en: 'tea', ru: 'чай' },
    { en: 'coffee', ru: 'кофе' },
    { en: 'juice', ru: 'сок' },
    { en: 'wine', ru: 'вино' },
    { en: 'beer', ru: 'пиво' },
    { en: 'soda', ru: 'газировка' },
    { en: 'cocktail', ru: 'коктейль' },
    { en: 'water', ru: 'вода' },
    { en: 'smoothie', ru: 'смузи' },
    { en: 'milkshake', ru: 'молочный коктейль' },
    { en: 'dessert', ru: 'десерт' },
    { en: 'snack', ru: 'перекус' },
    { en: 'breakfast', ru: 'завтрак' },
    { en: 'dinner', ru: 'ужин' },
    { en: 'lunch', ru: 'обед' },
    { en: 'fast food', ru: 'фастфуд' },
    { en: 'mexican food', ru: 'мексиканская кухня' },
    { en: 'chinese food', ru: 'китайская кухня' },
    { en: 'italian food', ru: 'итальянская кухня' },
    { en: 'japanese food', ru: 'японская кухня' },
    { en: 'seafood', ru: 'морепродукты' },
    { en: 'steakhouse', ru: 'стейк-хаус' },
    { en: 'bistro', ru: 'бистро' },
    { en: 'cafe', ru: 'кафе' },
    { en: 'food truck', ru: 'фудтрак' },
    { en: 'street food', ru: 'уличная еда' }
  ]
};

// Word bank (combined for all categories)
let allWords = [];
Object.values(wordBank).forEach(wordsArr => {
  allWords = allWords.concat(wordsArr);
});

// Setup screen controls
playersDec.addEventListener('click', () => {
  if (totalPlayers > 3) {
    totalPlayers--;
    playersCount.textContent = totalPlayers;
    updateSpiesMax();
  }
});

playersInc.addEventListener('click', () => {
  if (totalPlayers < 20) {
    totalPlayers++;
    playersCount.textContent = totalPlayers;
    updateSpiesMax();
  }
});

function updateSpiesMax() {
  if (numSpies > totalPlayers - 1) {
    numSpies = totalPlayers - 1;
    spiesCount.textContent = numSpies;
  }
}

spiesDec.addEventListener('click', () => {
  if (numSpies > 1) {
    numSpies--;
    spiesCount.textContent = numSpies;
  }
});

spiesInc.addEventListener('click', () => {
  if (numSpies < totalPlayers - 1) {
    numSpies++;
    spiesCount.textContent = numSpies;
  }
});

startBtn.addEventListener('click', startGame);
revealBtn.addEventListener('click', revealSpy);
playAgainBtn.addEventListener('click', () => {
  resetGame();
  showScreen('setup');
});

// Flashcard tap handling — tap anywhere on the card
card.addEventListener('click', () => {
  if (isTransitioning) return;

  if (!isFlipped) {
    // First tap: reveal card
    isFlipped = true;
    card.classList.add('flipped');
  } else {
    // Second tap: hide card and advance only after flip-back finishes
    isTransitioning = true;
    isFlipped = false;
    cardBack.innerHTML = '';
    card.classList.remove('flipped');

    let handled = false;
    const finishFlipBack = () => {
      if (handled) return;
      handled = true;
      card.removeEventListener('transitionend', onTransitionEnd);
      isTransitioning = false;

      if (currentPlayerIndex < totalPlayers - 1) {
        currentPlayerIndex++;
        renderCard();
      } else {
        // All cards revealed, go to game screen
        showScreen('game');
        endFlashcards();
      }
    };

    const onTransitionEnd = (e) => {
      if (e.target === card && e.propertyName === 'transform') {
        finishFlipBack();
      }
    };

    card.addEventListener('transitionend', onTransitionEnd);
    setTimeout(finishFlipBack, 650);
  }
});

// Start game
function startGame() {
  if (numSpies >= totalPlayers) {
    alert('Number of spies must be less than total players');
    return;
  }

  category = categorySelect.value;

  // Get words for selected category
  if (category === 'all') {
    words = [...allWords].sort(() => 0.5 - Math.random());
  } else {
    const selectedWords = wordBank[category];
    words = [...selectedWords].sort(() => 0.5 - Math.random());
  }

  // Pick random word
  currentWord = words[Math.floor(Math.random() * words.length)];

  // Assign spies
  const playerSpies = new Set();
  while (playerSpies.size < numSpies) {
    playerSpies.add(Math.floor(Math.random() * totalPlayers) + 1);
  }
  spys = Array.from(playerSpies).sort((a, b) => a - b);

  // Reset indices
  currentPlayerIndex = 0;
  isFlipped = false;
  isTransitioning = false;

  // Show flashcards screen
  card.classList.remove('flipped');
  showScreen('flashcards');
  renderCard();
}

// Render current player's card
function renderCard() {
  playerLabel.textContent = `Player ${currentPlayerIndex + 1} — Tap card to reveal`;
  cardFront.textContent = playerLabel.textContent;
  cardBack.innerHTML = '';

  if (spys.includes(currentPlayerIndex + 1)) {
    const spyText = document.createElement('div');
    spyText.className = 'spy-text';
    spyText.textContent = 'YOU ARE SPY';
    cardBack.appendChild(spyText);
  } else {
    const wordEn = document.createElement('div');
    wordEn.className = 'card-content';
    wordEn.textContent = currentWord.en;

    const wordRu = document.createElement('div');
    wordRu.className = 'card-translation';
    wordRu.textContent = currentWord.ru;

    cardBack.appendChild(wordEn);
    cardBack.appendChild(wordRu);
  }
}

// End flashcards setup (called after game screen shows)
function endFlashcards() {
  roundInfo.textContent = `${totalPlayers} players · ${numSpies} spy${numSpies > 1 ? 's' : ''}`;

  // Robust parsing to guarantee numeric output
  const total = parseInt(totalPlayers, 10) || 5;
  const firstSpeaker = Math.floor(Math.random() * total) + 1;
  startingPlayerEl.innerHTML = `<span>Player ${firstSpeaker}</span> starts talking!`;
  startingPlayerEl.classList.remove('hidden');

  roundTime = 60;
  updateRevealBtn();

  clearInterval(roundTimer);
  roundTimer = setInterval(() => {
    roundTime--;
    updateRevealBtn();
    if (roundTime <= 0) {
      clearInterval(roundTimer);
      revealSpy();
    }
  }, 1000);
}

// Update reveal button text
function updateRevealBtn() {
  revealBtn.textContent = `Reveal Spy / End Round (Time: ${roundTime}s)`;
}

// Reveal spies and end round
function revealSpy() {
  clearInterval(roundTimer);

  startingPlayerEl.classList.add('hidden');
  revealResult.classList.remove('hidden');
  revealResult.innerHTML = `
    <h3>Round Over</h3>
    <p><strong>Secret word:</strong> ${currentWord.en} / ${currentWord.ru}</p>
    <p><strong>Spy${numSpies > 1 ? 's' : ''}:</strong></p>
    <p class="spy-players">Player${numSpies > 1 ? 's' : ''} ${spys.join(', ')}</p>
  `;

  revealBtn.classList.add('hidden');
  playAgainBtn.classList.remove('hidden');
}

// Show specific screen
function showScreen(screenName) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(screenName).classList.add('active');
}

// Reset game and return to setup
function resetGame() {
  totalPlayers = 5;
  numSpies = 1;
  currentWord = { en: '', ru: '' };
  spys = [];
  currentPlayerIndex = 0;
  isFlipped = false;
  isTransitioning = false;
  clearInterval(roundTimer);

  playersCount.textContent = totalPlayers;
  spiesCount.textContent = numSpies;
  startingPlayerEl.classList.add('hidden');
  startingPlayerEl.innerHTML = '';
  revealBtn.classList.remove('hidden');
  playAgainBtn.classList.add('hidden');
  revealResult.classList.add('hidden');
  revealResult.innerHTML = '';
  card.classList.remove('flipped');

  showScreen('setup');
}
