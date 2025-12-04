// ===== DOM Elements =====
const categorySpan = document.getElementById('category');
const wordPlaceholdersDiv = document.getElementById('lettersGuess');
const lettersDiv = document.getElementById('lettersGrid');

// Array to store visual hangman parts for display
const hangmanParts = [
  document.querySelector('.head'),
  document.querySelector('.body'),
  document.querySelector('.arm-left'),
  document.querySelector('.arm-right'),
  document.querySelector('.leg-left'),
  document.querySelector('.leg-right')
];

// Popup modal elements for displaying game results
const resetButton = document.getElementById('btnRestart');
const popup = document.getElementById('popup');
const popupTitle = document.getElementById('popupTitle');
const popupMsg = document.getElementById('popupMsg');

// ===== Game variables =====
let wordsData = {}; // Stores all words grouped by category
let selectedWord = ''; // Current word to guess
let guessedLetters = []; // Array of letters player has guessed
let wrongGuesses = 0; // Counter for incorrect guesses
const maxWrongGuesses = hangmanParts.length; // Game ends when this limit is reached

// ===== Load words and start game =====
fetch('words.json')
  .then(res => res.json())
  .then(data => {
    wordsData = data;
    startGame();
  })
  .catch(err => console.error('Error loading words.json:', err));

// ===== Start game =====
// Initialize game state and reset all UI elements
function startGame() {
  guessedLetters = [];
  wrongGuesses = 0;
  lettersDiv.innerHTML = ''; // Clear previous letter buttons
  wordPlaceholdersDiv.innerHTML = ''; // Clear previous word display
  hangmanParts.forEach(part => part.style.display = 'none'); // Hide all hangman parts
  popup.classList.add('hidden'); // Hide result popup
  shuffleWord();
  createWordPlaceholders();
  createLetterButtons();
}

// ===== Pick a random word =====
function shuffleWord() {
  const categories = Object.keys(wordsData);
  // Select a random category
  const randomCategory = categories[Math.floor(Math.random() * categories.length)];
  const wordsArray = wordsData[randomCategory];
  // Select a random word from the chosen category
  selectedWord = wordsArray[Math.floor(Math.random() * wordsArray.length)].toLowerCase();
  categorySpan.textContent = randomCategory;
}

// ===== Create placeholders for letters =====
function createWordPlaceholders() {
    wordPlaceholdersDiv.innerHTML = '';
    // Create underscore for each letter, space for spaces
    [...selectedWord].forEach(char => {
      const span = document.createElement('span');
      span.className = 'letter-placeholder';
      span.textContent = char === ' ' ? ' ' : '_';
      wordPlaceholdersDiv.appendChild(span);
    });
  }
  
// ===== Create letter buttons =====
function createLetterButtons() {
  lettersDiv.innerHTML = '';
  // Create buttons for A-Z (ASCII 65-90)
  for (let i = 65; i <= 90; i++) {
    const letter = String.fromCharCode(i);
    const btn = document.createElement('button');
    btn.textContent = letter;
    btn.className = ' mob-btn letter-button w-[50px] h-[50px] text-[1.2rem] font-bold text-[#fef3c7] bg-[#065f46] border-2 border-[#047857] rounded-lg cursor-pointer transition-all ease-linear duration-200';
    btn.addEventListener('click', () => handleLetterClick(letter.toLowerCase(), btn));
    lettersDiv.appendChild(btn);
  }
}

// ===== Handle letter click =====
function handleLetterClick(letter, btn) {
  btn.disabled = true; // Prevent clicking the same letter twice
  guessedLetters.push(letter);

  // Check if letter is in the word
  if (selectedWord.includes(letter)) {
    revealLetters(letter);
    checkWin();
  } else {
    // Letter is incorrect, increment wrong guess counter
    wrongGuesses++;
    updateHangman();
    checkLoss();
  }
}

// ===== Reveal correct letters =====
function revealLetters(letter) {
  const placeholders = wordPlaceholdersDiv.children;
  // Update all matching letter positions in the word display
  for (let i = 0; i < selectedWord.length; i++) {
    if (selectedWord[i] === letter) placeholders[i].textContent = letter;
  }
}

// ===== Check if player won =====
function checkWin() {
  const placeholders = wordPlaceholdersDiv.children;
  // Check if all non-space letters have been revealed
  for (let i = 0; i < selectedWord.length; i++) {
    if (selectedWord[i] !== ' ' && placeholders[i].textContent === '_') return;
  }
  // If we reach here, all letters are guessed
  showPopup('You Win!', '🎉 Congratulations! You guessed the word!');
}

// ===== Check if player lost =====
function checkLoss() {
  // Game over when max wrong guesses reached
  if (wrongGuesses >= maxWrongGuesses) {
    revealAllLetters();
    showPopup('Game Over', `💀 The word was: ${selectedWord}`);
    
  }
}

// ===== Show hangman parts =====
function updateHangman() {
  // Display hangman parts progressively based on wrong guess count
  if (wrongGuesses > 0 && wrongGuesses <= maxWrongGuesses) {
    hangmanParts[wrongGuesses - 1].style.display = 'block';
  }
}

// ===== Reveal all letters =====
function revealAllLetters() {
  const placeholders = wordPlaceholdersDiv.children;
  // Show the complete word when player loses
  for (let i = 0; i < selectedWord.length; i++) {
    placeholders[i].textContent = selectedWord[i];
  }
}

// ===== Show popup =====
function showPopup(title, msg) {
  popupTitle.textContent = title;
  popupMsg.textContent = msg;
  popup.classList.remove('hidden'); // Make popup visible
  disableAllButtons();
}

// ===== Disable all letter buttons =====
function disableAllButtons() {
  // Prevent further guesses after game ends
  Array.from(lettersDiv.children).forEach(btn => btn.disabled = true);
}

// ===== Restart game =====
resetButton.addEventListener('click', startGame);
