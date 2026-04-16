// Global Variables
let currentPlayer = "";
let globalScore = 0;
let currentGame = "";
let currentQuestionIndex = 0;
let currentGameQuestions = [];
let timerInterval;

// DOM Elements
const scoreDisplays = document.querySelectorAll('.score-display span');
const questionText = document.getElementById('question-text');
const optionsGrid = document.getElementById('options-grid');
const timerContainer = document.getElementById('timer-container');
const timerProgress = document.getElementById('timer-progress');

// Game Data
const dataGambar = [
    { soal: '🐶', jawaban: 'Anjing', opsi: ['Kucing', 'Anjing', 'Serigala', 'Beruang'] },
    { soal: '🍎', jawaban: 'Apel', opsi: ['Jeruk', 'Apel', 'Mangga', 'Tomat'] },
    { soal: '🚗', jawaban: 'Mobil', opsi: ['Motor', 'Sepeda', 'Pesawat', 'Mobil'] },
    { soal: '🎸', jawaban: 'Gitar', opsi: ['Biola', 'Piano', 'Gitar', 'Drum'] },
    { soal: '🍔', jawaban: 'Burger', opsi: ['Pizza', 'Taco', 'Burger', 'Hotdog'] }
];

const dataNegara = [
    { soal: '🇯🇵', jawaban: 'Jepang', opsi: ['Jepang', 'Korea Selatan', 'Tiongkok', 'Vietnam'] },
    { soal: '🇧🇷', jawaban: 'Brasil', opsi: ['Argentina', 'Brasil', 'Kolombia', 'Chili'] },
    { soal: '🇨🇦', jawaban: 'Kanada', opsi: ['Amerika Serikat', 'Kanada', 'Inggris', 'Australia'] },
    { soal: '🇩🇪', jawaban: 'Jerman', opsi: ['Prancis', 'Belanda', 'Jerman', 'Italia'] },
    { soal: '🇪🇬', jawaban: 'Mesir', opsi: ['Maroko', 'Afrika Selatan', 'Mesir', 'Nigeria'] }
];

// Utility: Shuffle Array
function shuffle(array) {
    return array.sort(() => Math.random() - 0.5);
}

// Screen Management
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

function showHomeOrMenu() {
    if (currentPlayer) {
        showScreen('menu-screen');
    } else {
        showScreen('home-screen');
    }
}

// Player Management
function startGame() {
    const nameInput = document.getElementById('player-name').value.trim();
    if (nameInput === "") {
        alert("Silakan masukkan nama kamu!");
        return;
    }
    currentPlayer = nameInput;
    globalScore = 0;
    updateScoreDisplay();
    document.getElementById('display-name').textContent = currentPlayer;
    showScreen('menu-screen');
}

function logout() {
    saveToLeaderboard();
    currentPlayer = "";
    globalScore = 0;
    document.getElementById('player-name').value = "";
    showScreen('home-screen');
}

// Game Flow
function openGame(gameType) {
    currentGame = gameType;
    currentQuestionIndex = 0;
    timerContainer.style.display = 'none';
    
    if (gameType === 'gambar') {
        document.getElementById('game-title').textContent = "Tebak Gambar";
        currentGameQuestions = shuffle([...dataGambar]).slice(0, 5);
    } else if (gameType === 'negara') {
        document.getElementById('game-title').textContent = "Tebak Negara";
        currentGameQuestions = shuffle([...dataNegara]).slice(0, 5);
    } else if (gameType === 'hitung') {
        document.getElementById('game-title').textContent = "Berhitung Cepat";
        currentGameQuestions = generateMathQuestions(5);
        timerContainer.style.display = 'block';
    }
    
    showScreen('game-screen');
    loadQuestion();
}

function exitGame() {
    saveToLeaderboard();
    clearInterval(timerInterval);
    showScreen('menu-screen');
}

// Math logic
function generateMathQuestions(count) {
    let questions = [];
    for (let i = 0; i < count; i++) {
        let a = Math.floor(Math.random() * 20) + 1;
        let b = Math.floor(Math.random() * 20) + 1;
        const operators = ['+', '-', '*'];
        const op = operators[Math.floor(Math.random() * operators.length)];
        
        let answer;
        if(op === '+') answer = a + b;
        if(op === '-') answer = a - b;
        if(op === '*') {
            a = Math.floor(Math.random() * 10) + 1; // Make mult easier
            b = Math.floor(Math.random() * 10) + 1;
            answer = a * b;
        }

        let options = new Set([answer]);
        while(options.size < 4) {
            let fake = answer + Math.floor(Math.random() * 10) - 5;
            if(fake !== answer) options.add(fake);
        }

        questions.push({
            soal: `${a} ${op} ${b} = ?`,
            jawaban: answer.toString(),
            opsi: shuffle(Array.from(options).map(String))
        });
    }
    return questions;
}

// Mechanics
function loadQuestion() {
    if (currentQuestionIndex >= currentGameQuestions.length) {
        setTimeout(exitGame, 1000); // End game after 5 questions
        return;
    }

    const q = currentGameQuestions[currentQuestionIndex];
    optionsGrid.innerHTML = '';
    
    // Setup Question View
    questionText.className = 'question-container'; // reset
    if (currentGame === 'gambar') {
        questionText.innerHTML = `<span class="blurred-image">${q.soal}</span>`;
    } else if (currentGame === 'negara') {
        questionText.innerHTML = `<span style="font-size: 5rem;">${q.soal}</span>`;
    } else {
        questionText.textContent = q.soal;
    }

    // Options
    q.opsi.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = opt;
        btn.onclick = () => checkAnswer(opt, btn, q.jawaban);
        optionsGrid.appendChild(btn);
    });

    // Timer logic for math
    if (currentGame === 'hitung') {
        startTimer();
    }
}

function startTimer() {
    clearInterval(timerInterval);
    timerProgress.style.transition = 'none';
    timerProgress.style.width = '100%';
    
    setTimeout(() => {
        timerProgress.style.transition = 'width 5s linear';
        timerProgress.style.width = '0%';
    }, 50);

    timerInterval = setTimeout(() => {
        handleWrongTimeOut();
    }, 5000);
}

function checkAnswer(selected, btnElement, correctAns) {
    clearInterval(timerInterval);
    const buttons = document.querySelectorAll('.option-btn');
    buttons.forEach(b => b.disabled = true);

    if (currentGame === 'gambar') {
        document.querySelector('.blurred-image').classList.add('reveal');
    }

    if (selected === correctAns) {
        btnElement.classList.add('correct');
        let points = currentGame === 'hitung' ? 20 : 10;
        globalScore += points;
        updateScoreDisplay();
        triggerScoreAnimation();
    } else {
        btnElement.classList.add('wrong');
        // Highlight correct
        buttons.forEach(b => {
            if (b.textContent === correctAns) b.classList.add('correct');
        });
    }

    currentQuestionIndex++;
    setTimeout(loadQuestion, 1500);
}

function handleWrongTimeOut() {
    const buttons = document.querySelectorAll('.option-btn');
    buttons.forEach(b => {
        b.disabled = true;
        if (b.textContent === currentGameQuestions[currentQuestionIndex].jawaban) {
            b.classList.add('correct');
        }
    });
    
    currentQuestionIndex++;
    setTimeout(loadQuestion, 1500);
}

// Score & UI Updates
function updateScoreDisplay() {
    scoreDisplays.forEach(el => el.textContent = globalScore);
}

function triggerScoreAnimation() {
    scoreDisplays.forEach(el => {
        el.parentElement.classList.remove('score-increase');
        void el.parentElement.offsetWidth; // trigger reflow
        el.parentElement.classList.add('score-increase');
    });
}

// Leaderboard Logic
function saveToLeaderboard() {
    if (!currentPlayer || globalScore === 0) return;
    
    let lb = JSON.parse(localStorage.getItem('miniGameLeaderboard') || '[]');
    
    // Check if player exists
    let existingEntry = lb.find(e => e.name === currentPlayer);
    if (existingEntry) {
        if (globalScore > existingEntry.score) {
            existingEntry.score = globalScore;
        }
    } else {
        lb.push({ name: currentPlayer, score: globalScore });
    }
    
    // Sort descending
    lb.sort((a, b) => b.score - a.score);
    localStorage.setItem('miniGameLeaderboard', JSON.stringify(lb));
}

function renderLeaderboard() {
    const list = document.getElementById('leaderboard-list');
    list.innerHTML = '';
    
    let lb = JSON.parse(localStorage.getItem('miniGameLeaderboard') || '[]');
    let top3 = lb.slice(0, 3);
    
    if (top3.length === 0) {
        list.innerHTML = '<li class="leaderboard-item">Belum ada pemain.</li>';
        return;
    }

    const medals = ['🥇', '🥈', '🥉'];
    
    top3.forEach((entry, index) => {
        const li = document.createElement('li');
        li.className = `leaderboard-item rank-${index + 1}`;
        li.innerHTML = `<span>${medals[index]} ${entry.name}</span> <span>${entry.score} 🌟</span>`;
        list.appendChild(li);
    });
}

function resetLeaderboard() {
    if(confirm('Yakin ingin reset semua leaderboard?')) {
        localStorage.removeItem('miniGameLeaderboard');
        renderLeaderboard();
    }
}
