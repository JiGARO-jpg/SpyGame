const setupScreen = document.getElementById('setup');
const flashcardsScreen = document.getElementById('flashcards');
const gameScreen = document.getElementById('game');
const card = document.getElementById('card');
const cardFront = document.getElementById('card-front');
const cardBack = document.getElementById('card-back');
const playerLabel = document.getElementById('player-label');

// Language toggle & translatable UI elements
const langButtons = document.querySelectorAll('.lang-btn');
const appTitle = document.getElementById('app-title');
const playersLabel = document.getElementById('players-label');
const spiesLabel = document.getElementById('spies-label');
const categoryLabel = document.getElementById('category-label');
const footerPrefix = document.getElementById('footer-prefix');
const gameHeading = document.getElementById('game-heading');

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

// State
let currentLang = localStorage.getItem('spyPartyLang') === 'ru' ? 'ru' : 'en';
let totalPlayers = 5;
let numSpies = 1;
let category = 'all';
let words = [];
let currentWord = '';
let spys = [];
let currentPlayerIndex = 0;
let isFlipped = false;
let isTransitioning = false;
let roundTime = 60;
let roundTimer = null;

// Translations
const translations = {
  en: {
    title: 'Spy Party',
    playersLabel: 'Total Players',
    spiesLabel: 'Spies',
    categoryLabel: 'Category',
    categories: {
      all: 'All Categories',
      places: 'Places',
      items: 'Everyday Items',
      professions: 'Professions',
      food: 'Food & Drink'
    },
    startBtn: 'Start Game',
    footerPrefix: 'Made by JiGARO',
    gameHeading: 'Round in progress',
    playAgainBtn: 'Play Again',
    spiesAlert: 'Number of spies must be less than total players',
    playerPrompt: (n) => `Player ${n} — Tap card to reveal`,
    spyCard: 'YOU ARE SPY',
    roundInfo: (players, spies) => `${players} players · ${spies} spy${spies > 1 ? 's' : ''}`,
    revealBtn: (time) => `Reveal Spy / End Round (Time: ${time}s)`,
    roundOver: 'Round Over',
    secretWord: 'Secret word:',
    spyHeading: (spies) => `Spy${spies > 1 ? 's' : ''}:`,
    spyPlayers: (spys) => `Player${spys.length > 1 ? 's' : ''} ${spys.join(', ')}`
  },
  ru: {
    title: 'Шпион',
    playersLabel: 'Всего игроков',
    spiesLabel: 'Шпионы',
    categoryLabel: 'Категория',
    categories: {
      all: 'Все категории',
      places: 'Места',
      items: 'Предметы',
      professions: 'Профессии',
      food: 'Еда и напитки'
    },
    startBtn: 'Начать игру',
    footerPrefix: 'Создано JiGARO',
    gameHeading: 'Раунд идёт',
    playAgainBtn: 'Играть снова',
    spiesAlert: 'Количество шпионов должно быть меньше количества игроков',
    playerPrompt: (n) => `Игрок ${n} — Нажмите на карту`,
    spyCard: 'ВЫ ШПИОН',
    roundInfo: (players, spies) => `Игроков: ${players} · Шпионов: ${spies}`,
    revealBtn: (time) => `Раскрыть шпиона / Завершить (${time}с)`,
    roundOver: 'Раунд окончен',
    secretWord: 'Загаданное слово:',
    spyHeading: (spies) => (spies > 1 ? 'Шпионы:' : 'Шпион:'),
    spyPlayers: (spys) => `${spys.length > 1 ? 'Игроки' : 'Игрок'} ${spys.join(', ')}`
  }
};

// Word banks by language
const wordBanks = {
  en: {
    places: [
      'beach', 'casino', 'cinema', 'hospital', 'museum', 'market', 'park',
      'restaurant', 'school', 'airport', 'library', 'motel', 'office', 'bank',
      'stadium', 'plaza', 'theater', 'university', 'community center', 'police station',
      'fire station', 'bakery', 'dentist office', 'pharmacy', 'veterinary clinic',
      'laundry', 'gym', 'shopping mall', 'supermarket', 'grocery store', 'bookstore',
      'hotel', 'cathedral', 'municipal building', 'post office', 'telecommunications office',
      'cobbler', 'butcher', 'hairdresser', 'garage', 'taxi stand', 'parking lot',
      'playground', 'zen garden', 'antique store', 'railroad station', 'sports arena'
    ],
    items: [
      'remote control', 'key', 'stamp', 'glasses', 'umbrella', 'cup', 'phone',
      'wallet', 'watch', 'book', 'pencil', 'fork', 'mask', 'badge', 'candle',
      'compass', 'microphone', 'microscope', 'mirror', 'notebook', 'match', 'ring',
      'scissors', 'tape', 'trousers', 'hat', 'keychain', 'camera', 'charger', 'chain',
      'lighter', 'note', 'pen', 'plate', 'sponge', 'spoon', 'towel',
      'clock', 'vase', 'toolkit', 'ruler', 'tape measure', 'thermos', 'teapot',
      'walking stick', 'pot', 'pan', 'bowl', 'teaspoon', 'tongs',
      'hot plate', 'parchment paper', 'rubber gloves', 'paper towel'
    ],
    professions: [
      'architect', 'designer', 'digital artist', 'cook', 'engineer', 'electrician',
      'photographer', 'cameraman', 'chef', 'doctor', 'dentist', 'freshman',
      'lawyer', 'university lecturer', 'janitor', 'accountant',
      'astronomer', 'mechanic', 'manager', 'maid', 'carpenter', 'waitress',
      'security guard', 'ambulance driver', 'steward', 'farmer', 'teacher',
      'veterinary surgeon', 'translator', 'conductor', 'plumber', 'police officer',
      'pilot', 'operator', 'postman', 'boxer', 'director',
      'fireman', 'welder', 'rancher', 'actor', 'sailor', 'seamstress',
      'appraiser', 'tailor', 'musician', 'artist', 'writer', 'programmer'
    ],
    food: [
      'apple', 'candy', 'fish', 'latte', 'pasta', 'cracker', 'sauce',
      'bread', 'tuna', 'meatball', 'pizza', 'sushi', 'burger', 'beef',
      'pork', 'eggs', 'bacon', 'lamb', 'chicken', 'steak',
      'milk', 'tea', 'coffee', 'juice', 'wine', 'beer', 'soda',
      'cocktail', 'water', 'smoothie', 'shake', 'dessert', 'snack', 'breakfast',
      'dinner', 'lunch', 'fast food', 'mexican food', 'chinese food',
      'italian food', 'indian food', 'japanese food', 'french food', 'greek food',
      'turkish food', 'thai food', 'seafood', 'steakhouse', 'bistro',
      'cafe', 'restaurant', 'pub', 'bar', 'diner', 'buffet', 'food truck'
    ]
  },
  ru: {
    places: [
      'пляж', 'казино', 'кинотеатр', 'больница', 'музей', 'рынок', 'парк',
      'ресторан', 'школа', 'аэропорт', 'библиотека', 'мотель', 'офис', 'банк',
      'стадион', 'площадь', 'театр', 'университет', 'полицейский участок',
      'пожарная часть', 'пекарня', 'стоматология', 'аптека', 'ветклиника',
      'прачечная', 'спортзал', 'торговый центр', 'супермаркет', 'книжный магазин',
      'отель', 'собор', 'почта', 'парикмахерская', 'гараж', 'парковка',
      'детская площадка', 'антикварный магазин', 'вокзал', 'ледовая арена',
      'зоопарк', 'аквапарк', 'метро', 'заправка', 'сауна', 'ночной клуб'
    ],
    items: [
      'пульт', 'ключ', 'марка', 'очки', 'зонт', 'чашка', 'телефон',
      'кошелёк', 'часы', 'книга', 'карандаш', 'вилка', 'маска', 'бейдж', 'свеча',
      'компас', 'микрофон', 'микроскоп', 'зеркало', 'блокнот', 'спичка', 'кольцо',
      'ножницы', 'скотч', 'шляпа', 'брелок', 'камера', 'зарядка', 'цепь',
      'зажигалка', 'ручка', 'тарелка', 'губка', 'ложка', 'полотенце',
      'ваза', 'линейка', 'рулетка', 'термос', 'чайник', 'трость',
      'кастрюля', 'сковорода', 'миска', 'щипцы', 'бумажное полотенце', 'рюкзак'
    ],
    professions: [
      'архитектор', 'дизайнер', 'повар', 'инженер', 'электрик',
      'фотограф', 'оператор', 'шеф-повар', 'врач', 'стоматолог',
      'адвокат', 'преподаватель', 'уборщик', 'бухгалтер',
      'астроном', 'механик', 'менеджер', 'горничная', 'плотник', 'официантка',
      'охранник', 'водитель скорой', 'стюард', 'фермер', 'учитель',
      'ветеринар', 'переводчик', 'кондуктор', 'сантехник', 'полицейский',
      'пилот', 'почтальон', 'боксёр', 'режиссёр',
      'пожарный', 'сварщик', 'актёр', 'моряк', 'портной',
      'музыкант', 'художник', 'писатель', 'программист', 'бариста'
    ],
    food: [
      'яблоко', 'конфета', 'рыба', 'латте', 'паста', 'крекер', 'соус',
      'хлеб', 'тунец', 'тефтели', 'пицца', 'суши', 'бургер', 'говядина',
      'свинина', 'яйца', 'бекон', 'баранина', 'курица', 'стейк',
      'молоко', 'чай', 'кофе', 'сок', 'вино', 'пиво', 'газировка',
      'коктейль', 'вода', 'смузи', 'молочный коктейль', 'десерт', 'завтрак',
      'ужин', 'обед', 'фастфуд', 'борщ', 'пельмени', 'шашлык', 'шаурма',
      'мороженое', 'торт', 'сыр', 'шоколад', 'блины', 'плов', 'хинкали'
    ]
  }
};

function getAllWords(lang) {
  let combined = [];
  Object.values(wordBanks[lang]).forEach(wordsArr => {
    combined = combined.concat(wordsArr);
  });
  return [...new Set(combined)].sort();
}

function applyLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('spyPartyLang', lang);
  document.documentElement.lang = lang;

  const t = translations[lang];
  document.title = t.title;
  appTitle.textContent = t.title;
  playersLabel.textContent = t.playersLabel;
  spiesLabel.textContent = t.spiesLabel;
  categoryLabel.textContent = t.categoryLabel;
  startBtn.textContent = t.startBtn;
  footerPrefix.textContent = t.footerPrefix;
  gameHeading.textContent = t.gameHeading;
  playAgainBtn.textContent = t.playAgainBtn;

  Array.from(categorySelect.options).forEach(opt => {
    if (t.categories[opt.value]) {
      opt.textContent = t.categories[opt.value];
    }
  });

  langButtons.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });
}

langButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    applyLanguage(btn.dataset.lang);
  });
});

// Apply initial language on load
applyLanguage(currentLang);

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
  const t = translations[currentLang];

  if (numSpies >= totalPlayers) {
    alert(t.spiesAlert);
    return;
  }

  category = categorySelect.value;

  // Get words for selected category and language
  if (category === 'all') {
    words = getAllWords(currentLang).sort(() => 0.5 - Math.random());
  } else {
    const selectedWords = wordBanks[currentLang][category];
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
  const t = translations[currentLang];

  playerLabel.textContent = t.playerPrompt(currentPlayerIndex + 1);
  cardFront.textContent = playerLabel.textContent;
  cardBack.innerHTML = '';

  if (spys.includes(currentPlayerIndex + 1)) {
    const spyText = document.createElement('div');
    spyText.className = 'spy-text';
    spyText.textContent = t.spyCard;
    cardBack.appendChild(spyText);
  } else {
    const wordText = document.createElement('div');
    wordText.className = 'card-content';
    wordText.textContent = currentWord;

    const categoryText = document.createElement('div');
    categoryText.className = 'card-category';
    categoryText.textContent = category === 'all'
      ? currentWord
      : t.categories[category].toUpperCase();

    cardBack.appendChild(wordText);
    cardBack.appendChild(categoryText);
  }
}

// End flashcards setup (called after game screen shows)
function endFlashcards() {
  const t = translations[currentLang];
  roundInfo.textContent = t.roundInfo(totalPlayers, numSpies);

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
  revealBtn.textContent = translations[currentLang].revealBtn(roundTime);
}

// Reveal spies and end round
function revealSpy() {
  clearInterval(roundTimer);
  const t = translations[currentLang];

  revealResult.classList.remove('hidden');
  revealResult.innerHTML = `
    <h3>${t.roundOver}</h3>
    <p><strong>${t.secretWord}</strong> ${currentWord}</p>
    <p><strong>${t.spyHeading(numSpies)}</strong></p>
    <p class="spy-players">${t.spyPlayers(spys)}</p>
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
  currentWord = '';
  spys = [];
  currentPlayerIndex = 0;
  isFlipped = false;
  isTransitioning = false;
  clearInterval(roundTimer);

  playersCount.textContent = totalPlayers;
  spiesCount.textContent = numSpies;
  revealBtn.classList.remove('hidden');
  playAgainBtn.classList.add('hidden');
  revealResult.classList.add('hidden');
  revealResult.innerHTML = '';
  card.classList.remove('flipped');

  showScreen('setup');
}
