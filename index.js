/* ========================================
   DICE BATTLE ARENA - ULTIMATE Game Logic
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
const soundToggle = document.getElementById('soundToggle');
const player1Zone = document.getElementById('player1Zone');
const player2Zone = document.getElementById('player2Zone');
const streakBanner = document.getElementById('streakBanner');
const streakTextEl = document.getElementById('streakText');
const streak1El = document.getElementById('streak1');
const streak2El = document.getElementById('streak2');
const hot1 = document.getElementById('hot1');
const hot2 = document.getElementById('hot2');
const power1 = document.getElementById('power1');
const power2 = document.getElementById('power2');
const diceGlow1 = document.getElementById('diceGlow1');
const diceGlow2 = document.getElementById('diceGlow2');
const lightning = document.getElementById('lightning');
const bestStreakEl = document.getElementById('bestStreak');
const winRate1El = document.getElementById('winRate1');
const winRate2El = document.getElementById('winRate2');
const comboDisplay = document.getElementById('comboDisplay');
const comboCount = document.getElementById('comboCount');
const confettiContainer = document.getElementById('confetti');
const player1Status = document.getElementById('player1Status');
const player2Status = document.getElementById('player2Status');
const modeBtns = document.querySelectorAll('.mode-btn');

// Game State
let score1 = 0;
let score2 = 0;
let totalRolls = 0;
let totalDraws = 0;
let streak1 = 0;
let streak2 = 0;
let bestStreak = 0;
let lastWinner = null;
let comboCounter = 0;
let isRolling = false;
let soundEnabled = true;
let gameMode = 'normal';

// Audio Context for sounds
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
}

function playSound(type) {
  if (!soundEnabled) return;
  initAudio();

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  switch (type) {
    case 'roll':
      osc.frequency.setValueAtTime(200, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(400, audioCtx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);
      break;
    case 'win':
      osc.frequency.setValueAtTime(523, audioCtx.currentTime);
      osc.frequency.setValueAtTime(659, audioCtx.currentTime + 0.1);
      osc.frequency.setValueAtTime(784, audioCtx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.4);
      break;
    case 'draw':
      osc.frequency.setValueAtTime(300, audioCtx.currentTime);
      osc.frequency.setValueAtTime(250, audioCtx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.2);
      break;
    case 'combo':
      osc.frequency.setValueAtTime(600, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.4, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.3);
      break;
  }
}

// Create background particles
function createParticles() {
  const particlesContainer = document.getElementById('particles');
  const particleCount = 25;
  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    const size = Math.random() * 10 + 5;
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.animationDelay = `${Math.random() * 15}s`;
    particle.style.animationDuration = `${Math.random() * 10 + 10}s`;
    particlesContainer.appendChild(particle);
  }
}

// Confetti explosion
function createConfetti(count = 50) {
  const colors = ['#ff6b6b', '#ffd700', '#00d9ff', '#ff6b9d', '#00ff88', '#ff4500', '#9b59b6'];
  for (let i = 0; i < count; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    confetti.style.left = `${Math.random() * 100}%`;
    confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.animationDelay = `${Math.random() * 0.5}s`;
    confetti.style.transform = `rotate(${Math.random() * 360}deg)`;

    const shapes = ['50%', '0', '50% 0 50% 50%'];
    confetti.style.borderRadius = shapes[Math.floor(Math.random() * shapes.length)];

    confettiContainer.appendChild(confetti);
    setTimeout(() => confetti.remove(), 3000);
  }
}

// Screen shake
function screenShake(intensity = 'normal') {
  document.body.classList.remove('shake', 'epic-shake');
  void document.body.offsetWidth;
  document.body.classList.add(intensity === 'epic' ? 'epic-shake' : 'shake');
  setTimeout(() => document.body.classList.remove('shake', 'epic-shake'), 500);
}

// Theme Toggle
function toggleTheme() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
  localStorage.setItem('theme', isDark ? 'light' : 'dark');
}

function loadTheme() {
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
}

// Sound Toggle
function toggleSound() {
  soundEnabled = !soundEnabled;
  soundToggle.classList.toggle('muted', !soundEnabled);
  localStorage.setItem('sound', soundEnabled);
}

function loadSound() {
  const saved = localStorage.getItem('sound');
  soundEnabled = saved !== 'false';
  soundToggle.classList.toggle('muted', !soundEnabled);
}

// Mode selection
function setMode(mode) {
  gameMode = mode;
  modeBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });
}

// Update stats
function updateStats() {
  const total = score1 + score2;
  winRate1El.textContent = total > 0 ? `${Math.round((score1 / total) * 100)}%` : '0%';
  winRate2El.textContent = total > 0 ? `${Math.round((score2 / total) * 100)}%` : '0%';

  // Update power bars
  const maxScore = Math.max(score1, score2, 1);
  power1.style.width = `${(score1 / maxScore) * 100}%`;
  power2.style.width = `${(score2 / maxScore) * 100}%`;

  // Hot/Cold indicators
  if (streak1 >= 3) {
    player1Status.classList.add('hot');
    player1Status.classList.remove('cold');
    hot1.classList.add('active');
  } else if (streak2 >= 2) {
    player1Status.classList.add('cold');
    player1Status.classList.remove('hot');
    hot1.classList.remove('active');
  } else {
    player1Status.classList.remove('hot', 'cold');
    hot1.classList.remove('active');
  }

  if (streak2 >= 3) {
    player2Status.classList.add('hot');
    player2Status.classList.remove('cold');
    hot2.classList.add('active');
  } else if (streak1 >= 2) {
    player2Status.classList.add('cold');
    player2Status.classList.remove('hot');
    hot2.classList.remove('active');
  } else {
    player2Status.classList.remove('hot', 'cold');
    hot2.classList.remove('active');
  }
}

// Roll the dice
function rollDice() {
  if (isRolling) return;
  isRolling = true;
  rollBtn.disabled = true;
  rollBtn.classList.add('pulsing');

  initAudio();
  playSound('roll');

  // Reset states
  player1Zone.classList.remove('winner');
  player2Zone.classList.remove('winner');
  winnerBanner.classList.remove('player1-win', 'player2-win', 'draw', 'celebrating');
  diceGlow1.classList.remove('active');
  diceGlow2.classList.remove('active');
  lightning.classList.remove('clash');

  // Add rolling animation based on mode
  const rollClass = gameMode === 'turbo' ? 'turbo-rolling' : gameMode === 'epic' ? 'epic-rolling' : 'rolling';
  dice1.classList.add(rollClass);
  dice2.classList.add(rollClass);
  rollNum1.textContent = '?';
  rollNum2.textContent = '?';

  // Animation timing
  const duration = gameMode === 'turbo' ? 300 : gameMode === 'epic' ? 1000 : 600;
  const interval = gameMode === 'turbo' ? 30 : 60;

  let rollCount = 0;
  const maxRolls = Math.floor(duration / interval);

  const rollInterval = setInterval(() => {
    const temp1 = Math.floor(Math.random() * 6) + 1;
    const temp2 = Math.floor(Math.random() * 6) + 1;
    diceImg1.src = `images/dice${temp1}.png`;
    diceImg2.src = `images/dice${temp2}.png`;
    rollCount++;
    if (rollCount >= maxRolls) {
      clearInterval(rollInterval);
      finishRoll(rollClass);
    }
  }, interval);
}

function finishRoll(rollClass) {
  const num1 = Math.floor(Math.random() * 6) + 1;
  const num2 = Math.floor(Math.random() * 6) + 1;

  diceImg1.src = `images/dice${num1}.png`;
  diceImg2.src = `images/dice${num2}.png`;
  rollNum1.textContent = num1;
  rollNum2.textContent = num2;
  rollNum1.classList.add('big');
  rollNum2.classList.add('big');

  dice1.classList.remove(rollClass);
  dice2.classList.remove(rollClass);

  totalRolls++;
  totalRollsEl.textContent = totalRolls;

  // Lightning clash effect
  lightning.classList.add('clash');

  setTimeout(() => {
    rollNum1.classList.remove('big');
    rollNum2.classList.remove('big');

    if (num1 > num2) {
      handleWin(1, num1, num2);
    } else if (num2 > num1) {
      handleWin(2, num1, num2);
    } else {
      handleDraw();
    }

    rollBtn.classList.remove('pulsing');
    isRolling = false;
    rollBtn.disabled = false;
    updateStats();
  }, 200);
}

function handleWin(winner, num1, num2) {
  playSound('win');

  if (winner === 1) {
    score1++;
    score1El.textContent = score1;
    score1El.classList.add('pop');
    setTimeout(() => score1El.classList.remove('pop'), 500);

    winnerText.textContent = '🏆 PLAYER 1 WINS! 🏆';
    winnerBanner.classList.add('player1-win', 'celebrating');
    player1Zone.classList.add('winner');
    diceGlow1.classList.add('active');

    // Streak logic
    if (lastWinner === 1) {
      streak1++;
      comboCounter++;
    } else {
      streak1 = 1;
      comboCounter = 1;
    }
    streak2 = 0;
    lastWinner = 1;
  } else {
    score2++;
    score2El.textContent = score2;
    score2El.classList.add('pop');
    setTimeout(() => score2El.classList.remove('pop'), 500);

    winnerText.textContent = '🏆 PLAYER 2 WINS! 🏆';
    winnerBanner.classList.add('player2-win', 'celebrating');
    player2Zone.classList.add('winner');
    diceGlow2.classList.add('active');

    if (lastWinner === 2) {
      streak2++;
      comboCounter++;
    } else {
      streak2 = 1;
      comboCounter = 1;
    }
    streak1 = 0;
    lastWinner = 2;
  }

  // Update streak displays
  streak1El.textContent = `🔥 ${streak1}`;
  streak2El.textContent = `🔥 ${streak2}`;
  streak1El.classList.toggle('active', streak1 >= 2);
  streak2El.classList.toggle('active', streak2 >= 2);

  // Best streak
  const currentStreak = Math.max(streak1, streak2);
  if (currentStreak > bestStreak) {
    bestStreak = currentStreak;
    bestStreakEl.textContent = bestStreak;
  }

  // Streak banner
  if (currentStreak >= 3) {
    streakBanner.classList.add('active');
    streakTextEl.textContent = `🔥 ${currentStreak} WIN STREAK! 🔥`;
    createConfetti(currentStreak * 20);
    screenShake(currentStreak >= 5 ? 'epic' : 'normal');
  } else {
    streakBanner.classList.remove('active');
    if (gameMode === 'epic') createConfetti(30);
  }

  // Combo display
  if (comboCounter >= 2) {
    playSound('combo');
    comboCount.textContent = comboCounter;
    comboDisplay.classList.add('active');
    setTimeout(() => comboDisplay.classList.remove('active'), 1500);
  }

  // Screen shake for high rolls
  if (num1 === 6 || num2 === 6) {
    screenShake();
    dice1.classList.toggle('critical', num1 === 6);
    dice2.classList.toggle('critical', num2 === 6);
    setTimeout(() => {
      dice1.classList.remove('critical');
      dice2.classList.remove('critical');
    }, 500);
  }
}

function handleDraw() {
  playSound('draw');
  totalDraws++;
  totalDrawsEl.textContent = totalDraws;
  winnerText.textContent = "⚔️ IT'S A TIE! ⚔️";
  winnerBanner.classList.add('draw', 'celebrating');

  // Reset streaks on draw
  streak1 = 0;
  streak2 = 0;
  comboCounter = 0;
  lastWinner = null;
  streak1El.textContent = '🔥 0';
  streak2El.textContent = '🔥 0';
  streak1El.classList.remove('active');
  streak2El.classList.remove('active');
  streakBanner.classList.remove('active');
}

function resetScores() {
  score1 = score2 = totalRolls = totalDraws = streak1 = streak2 = bestStreak = comboCounter = 0;
  lastWinner = null;

  score1El.textContent = score2El.textContent = totalRollsEl.textContent = totalDrawsEl.textContent = bestStreakEl.textContent = '0';
  winRate1El.textContent = winRate2El.textContent = '0%';
  streak1El.textContent = streak2El.textContent = '🔥 0';
  rollNum1.textContent = rollNum2.textContent = '?';
  diceImg1.src = diceImg2.src = 'images/dice1.png';
  power1.style.width = power2.style.width = '0%';

  winnerText.textContent = '🎮 Ready to Battle!';
  winnerBanner.classList.remove('player1-win', 'player2-win', 'draw', 'celebrating');
  player1Zone.classList.remove('winner');
  player2Zone.classList.remove('winner');
  streakBanner.classList.remove('active');
  streak1El.classList.remove('active');
  streak2El.classList.remove('active');
  diceGlow1.classList.remove('active');
  diceGlow2.classList.remove('active');
  player1Status.classList.remove('hot', 'cold');
  player2Status.classList.remove('hot', 'cold');
  hot1.classList.remove('active');
  hot2.classList.remove('active');
}

function handleKeyPress(e) {
  if (e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault();
    rollDice();
  }
  if (e.code === 'KeyR') resetScores();
  if (e.code === 'Digit1') setMode('normal');
  if (e.code === 'Digit2') setMode('turbo');
  if (e.code === 'Digit3') setMode('epic');
}

// Event Listeners
rollBtn.addEventListener('click', rollDice);
resetBtn.addEventListener('click', resetScores);
themeToggle.addEventListener('click', toggleTheme);
soundToggle.addEventListener('click', toggleSound);
document.addEventListener('keydown', handleKeyPress);
modeBtns.forEach(btn => btn.addEventListener('click', () => setMode(btn.dataset.mode)));

// Initialize
loadTheme();
loadSound();
createParticles();

console.log('🎲 DICE BATTLE ARENA ULTIMATE loaded!');
console.log('⌨️ Controls: SPACE/ENTER=Roll, R=Reset, 1/2/3=Modes');