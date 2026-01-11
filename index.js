/* ========================================
   DICE BATTLE ARENA - Game Logic
   ======================================== */

// DOM Elements
const dice1 = document.getElementById('dice1');
const dice2 = document.getElementById('dice2');
const diceImg1 = document.getElementById('diceImg1');
const diceImg2 = document.getElementById('diceImg2');
const rollNum1 = document.getElementById('rollNum1');
const rollNum2 = document.getElementById('rollNum2');
const rollBtn = document.getElementById('rollBtn');
const resetBtn = document.getElementById('resetBtn');
const score1El = document.getElementById('score1');
const score2El = document.getElementById('score2');
const winnerBanner = document.getElementById('winnerBanner');
const winnerText = document.getElementById('winnerText');
const totalRollsEl = document.getElementById('totalRolls');
const totalDrawsEl = document.getElementById('totalDraws');
const themeToggle = document.getElementById('themeToggle');
const player1Zone = document.querySelector('.player1-zone');
const player2Zone = document.querySelector('.player2-zone');

// Game State
let score1 = 0;
let score2 = 0;
let totalRolls = 0;
let totalDraws = 0;
let isRolling = false;

// Create background particles
function createParticles() {
  const particlesContainer = document.getElementById('particles');
  const particleCount = 20;

  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    
    // Random properties
    const size = Math.random() * 10 + 5;
    const left = Math.random() * 100;
    const delay = Math.random() * 15;
    const duration = Math.random() * 10 + 10;
    
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.left = `${left}%`;
    particle.style.animationDelay = `${delay}s`;
    particle.style.animationDuration = `${duration}s`;
    
    particlesContainer.appendChild(particle);
  }
}

// Theme Toggle
function toggleTheme() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
  localStorage.setItem('theme', isDark ? 'light' : 'dark');
}

// Load saved theme
function loadTheme() {
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
}

// Roll the dice with animation
function rollDice() {
  if (isRolling) return;
  isRolling = true;
  rollBtn.disabled = true;

  // Reset states
  player1Zone.classList.remove('winner');
  player2Zone.classList.remove('winner');
  winnerBanner.classList.remove('player1-win', 'player2-win', 'draw', 'celebrating');

  // Add rolling animation
  dice1.classList.add('rolling');
  dice2.classList.add('rolling');
  rollNum1.textContent = '?';
  rollNum2.textContent = '?';

  // Simulate dice roll during animation
  let rollCount = 0;
  const maxRolls = 10;
  const rollInterval = setInterval(() => {
    const tempRoll1 = Math.floor(Math.random() * 6) + 1;
    const tempRoll2 = Math.floor(Math.random() * 6) + 1;
    diceImg1.src = `images/dice${tempRoll1}.png`;
    diceImg2.src = `images/dice${tempRoll2}.png`;
    rollCount++;

    if (rollCount >= maxRolls) {
      clearInterval(rollInterval);
      finishRoll();
    }
  }, 60);
}

function finishRoll() {
  // Generate final random numbers
  const randomNumber1 = Math.floor(Math.random() * 6) + 1;
  const randomNumber2 = Math.floor(Math.random() * 6) + 1;

  // Update dice images
  diceImg1.src = `images/dice${randomNumber1}.png`;
  diceImg2.src = `images/dice${randomNumber2}.png`;

  // Update roll numbers
  rollNum1.textContent = randomNumber1;
  rollNum2.textContent = randomNumber2;

  // Remove rolling animation
  dice1.classList.remove('rolling');
  dice2.classList.remove('rolling');

  // Update stats
  totalRolls++;
  totalRollsEl.textContent = totalRolls;

  // Determine winner and update UI
  setTimeout(() => {
    if (randomNumber1 > randomNumber2) {
      // Player 1 wins
      score1++;
      score1El.textContent = score1;
      winnerText.textContent = '🎉 Player 1 Wins! 🎉';
      winnerBanner.classList.add('player1-win', 'celebrating');
      player1Zone.classList.add('winner');
    } else if (randomNumber2 > randomNumber1) {
      // Player 2 wins
      score2++;
      score2El.textContent = score2;
      winnerText.textContent = '🎉 Player 2 Wins! 🎉';
      winnerBanner.classList.add('player2-win', 'celebrating');
      player2Zone.classList.add('winner');
    } else {
      // Draw
      totalDraws++;
      totalDrawsEl.textContent = totalDraws;
      winnerText.textContent = "🤝 It's a Draw! 🤝";
      winnerBanner.classList.add('draw', 'celebrating');
    }

    isRolling = false;
    rollBtn.disabled = false;
  }, 100);
}

// Reset scores
function resetScores() {
  score1 = 0;
  score2 = 0;
  totalRolls = 0;
  totalDraws = 0;

  score1El.textContent = '0';
  score2El.textContent = '0';
  totalRollsEl.textContent = '0';
  totalDrawsEl.textContent = '0';

  rollNum1.textContent = '?';
  rollNum2.textContent = '?';
  diceImg1.src = 'images/dice1.png';
  diceImg2.src = 'images/dice1.png';

  winnerText.textContent = 'Roll to start!';
  winnerBanner.classList.remove('player1-win', 'player2-win', 'draw', 'celebrating');
  player1Zone.classList.remove('winner');
  player2Zone.classList.remove('winner');
}

// Keyboard support
function handleKeyPress(e) {
  if (e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault();
    rollDice();
  }
  if (e.code === 'KeyR') {
    resetScores();
  }
}

// Event Listeners
rollBtn.addEventListener('click', rollDice);
resetBtn.addEventListener('click', resetScores);
themeToggle.addEventListener('click', toggleTheme);
document.addEventListener('keydown', handleKeyPress);

// Initialize
loadTheme();
createParticles();

console.log('🎲 Dice Battle Arena loaded! Press SPACE to roll, R to reset.');