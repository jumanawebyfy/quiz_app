// ============================================================
// JSON Quiz App - Complete JavaScript Logic with Timer
// ============================================================

// ============================================================
// DOM Elements
// ============================================================
const appEl = document.getElementById('app');
const statusEl = document.getElementById('quizStatus');

// ============================================================
// State Variables
// ============================================================
let allQuestions = [];
let shuffledQuestions = [];
let currentIndex = 0;
let isAnswering = false;
let userAnswered = false;

// ============================================================
// Timer Variables
// ============================================================
const TOTAL_TIME = 15 * 60; // 15 minutes in seconds
let timeRemaining = TOTAL_TIME;
let timerInterval = null;
let quizCompleted = false;

// ============================================================
// Score Tracker (CLOSURE)
// ============================================================
function createScoreTracker() {
    let score = 0;
    let total = 0;
    
    return {
        correct: () => { score++; total++; },
        wrong: () => { total++; },
        get: () => ({ score, total }),
        reset: () => { score = 0; total = 0; }
    };
}

const tracker = createScoreTracker();

// ============================================================
// Utility Functions
// ============================================================

// Fisher-Yates Shuffle for questions
function shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// NEW: Shuffle options within a question
function shuffleOptions(question) {
    // Create an array of objects with option text and original index
    const optionObjects = question.options.map((text, index) => ({
        text: text,
        originalIndex: index
    }));
    
    // Shuffle the options
    const shuffled = shuffle(optionObjects);
    
    // Return new options array (just the text)
    const newOptions = shuffled.map(item => item.text);
    
    // Find the new position of the correct answer
    const correctOptionText = question.options[question.correct];
    const newCorrectIndex = newOptions.indexOf(correctOptionText);
    
    return {
        options: newOptions,
        correct: newCorrectIndex
    };
}

// Format time as MM:SS
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// ============================================================
// Data Loading
// ============================================================
async function loadQuestions() {
    try {
        statusEl.textContent = 'Loading questions...';
        
        const response = await fetch('./questions.json');
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: Could not load questions.json`);
        }
        
        const questions = await response.json();
        
        if (!Array.isArray(questions) || questions.length === 0) {
            throw new Error('Invalid data: Expected a non-empty array of questions');
        }
        
        questions.forEach((q, index) => {
            if (!q.question || !q.options || !Array.isArray(q.options) || q.correct === undefined) {
                throw new Error(`Question at index ${index} is missing required fields`);
            }
        });
        
        allQuestions = questions;
        statusEl.textContent = `✅ ${questions.length} questions loaded`;
        
        return questions;
        
    } catch (error) {
        console.error('Load error:', error);
        showError(`Failed to load quiz: ${error.message}`);
        return null;
    }
}

// ============================================================
// Timer Functions
// ============================================================

function startTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    
    timeRemaining = TOTAL_TIME;
    updateTimerDisplay();
    
    timerInterval = setInterval(() => {
        timeRemaining--;
        updateTimerDisplay();
        
        if (timeRemaining <= 60 && timeRemaining > 0) {
            document.getElementById('timerDisplay').classList.add('timer-warning');
            if (timeRemaining <= 10) {
                document.getElementById('timerDisplay').classList.add('timer-critical');
            }
        }
        
        if (timeRemaining <= 0) {
            clearInterval(timerInterval);
            timerInterval = null;
            handleTimeUp();
        }
    }, 1000);
}

function updateTimerDisplay() {
    const timerEl = document.getElementById('timerDisplay');
    if (timerEl) {
        timerEl.textContent = formatTime(timeRemaining);
    }
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function handleTimeUp() {
    if (quizCompleted) return;
    
    quizCompleted = true;
    
    document.querySelectorAll('.option-btn').forEach(btn => {
        btn.classList.add('disabled');
    });
    
    const nextBtn = document.getElementById('nextBtn');
    if (nextBtn) {
        nextBtn.disabled = true;
        nextBtn.classList.remove('enabled');
    }
    
    const container = document.getElementById('explanationContainer');
    container.style.display = 'block';
    container.innerHTML = `
        <div class="explanation" style="border-left-color: #e74c3c;">
            <span class="label" style="color:#e74c3c;">⏰ Time's Up!</span>
            <span class="text">You've run out of time. Click "Finish Quiz" to see your score.</span>
        </div>
    `;
    
    // Change button to "Finish Quiz"
    const nextBtnContainer = document.getElementById('nextBtnContainer');
    if (nextBtnContainer) {
        nextBtnContainer.innerHTML = `
            <button class="btn-finish" id="finishBtn">📊 Finish Quiz</button>
        `;
        document.getElementById('finishBtn').addEventListener('click', showResults);
    }
    
    statusEl.textContent = '⏰ Time\'s up!';
}

// ============================================================
// Render Functions
// ============================================================

function showError(message) {
    appEl.innerHTML = `
        <div class="error">
            <span class="icon">❌</span>
            <p>${message}</p>
            <p style="margin-top:15px;font-size:0.9rem;color:#888;">
                Make sure <strong>questions.json</strong> exists and is valid JSON.
            </p>
            <button class="btn-primary" style="margin-top:20px;" onclick="location.reload()">
                🔄 Try Again
            </button>
        </div>
    `;
    statusEl.textContent = '❌ Error loading quiz';
}

function renderQuestion(q, index, total) {
    const optionLetters = ['A', 'B', 'C', 'D'];
    
    userAnswered = false;
    quizCompleted = false;
    
    // Determine button text - "Finish Quiz" for last question, "Next Question" otherwise
    const isLastQuestion = (index === total - 1);
    const buttonText = isLastQuestion ? '🏁 Finish Quiz' : 'Next Question →';
    const buttonId = isLastQuestion ? 'finishBtn' : 'nextBtn';
    
    appEl.innerHTML = `
        <!-- Timer Display -->
        <div class="timer-header">
            <div class="timer-container">
                <span class="timer-icon">⏱️</span>
                <span class="timer-display" id="timerDisplay">${formatTime(timeRemaining)}</span>
            </div>
            <div class="question-counter">${index + 1} / ${total}</div>
        </div>
        
        <!-- Progress -->
        <div class="progress-bar">
            <div class="progress-bar-fill" style="width: ${((index + 1) / total) * 100}%"></div>
        </div>
        
        <!-- Category -->
        ${q.category ? `<span class="category-badge">${q.category}</span>` : ''}
        
        <!-- Question -->
        <div class="question-text">${q.question}</div>
        
        <!-- Options -->
        <div class="options" id="optionsContainer">
            ${q.options.map((opt, i) => `
                <button class="option-btn" data-index="${i}">
                    <span class="option-letter">${optionLetters[i]}</span>
                    <span>${opt}</span>
                </button>
            `).join('')}
        </div>
        
        <!-- Explanation Container -->
        <div id="explanationContainer" style="display: none;"></div>
        
        <!-- Next/Finish Button Container -->
        <div style="margin-top: 25px; text-align: right;" id="nextBtnContainer">
            <button class="btn-next" id="${buttonId}" disabled>
                ${buttonText}
            </button>
        </div>
    `;
    
    // Add event listeners to option buttons
    document.querySelectorAll('.option-btn').forEach(btn => {
        btn.addEventListener('click', handleAnswer);
    });
    
    // Add event listener to Next/Finish button
    const nextBtn = document.getElementById('nextBtn');
    const finishBtn = document.getElementById('finishBtn');
    
    if (nextBtn) {
        nextBtn.addEventListener('click', goToNextQuestion);
    }
    
    if (finishBtn) {
        finishBtn.addEventListener('click', showResults);
    }
    
    // Start timer if this is the first question
    if (index === 0) {
        startTimer();
    }
}

function showExplanation(explanation, isCorrect) {
    const container = document.getElementById('explanationContainer');
    container.style.display = 'block';
    container.innerHTML = `
        <div class="explanation">
            <span class="label">${isCorrect ? '✅ Correct!' : '❌ Incorrect!'}</span>
            <span class="text">${explanation}</span>
        </div>
    `;
}

function showResults() {
    stopTimer();
    quizCompleted = true;
    
    const { score, total } = tracker.get();
    const pct = Math.round((score / total) * 100);
    const timeTaken = TOTAL_TIME - timeRemaining;
    
    let message = '';
    let emoji = '';
    let pctClass = '';
    
    if (pct === 100) {
        emoji = '🏆';
        message = 'Perfect score! You\'re a genius!';
        pctClass = 'excellent';
    } else if (pct >= 80) {
        emoji = '🌟';
        message = 'Excellent work! You really know your stuff.';
        pctClass = 'excellent';
    } else if (pct >= 60) {
        emoji = '👍';
        message = 'Good job! Keep learning and you\'ll improve.';
        pctClass = 'good';
    } else if (pct >= 40) {
        emoji = '📖';
        message = 'Not bad! Review the topics and try again.';
        pctClass = 'fair';
    } else {
        emoji = '💪';
        message = 'Don\'t give up! Practice makes perfect.';
        pctClass = 'fair';
    }
    
    appEl.innerHTML = `
        <div class="results">
            <div class="score-icon">${emoji}</div>
            <div class="score-number">${score} / ${total}</div>
            <div class="score-label">Correct Answers</div>
            <div class="percentage ${pctClass}">${pct}%</div>
            
            <div class="stats-grid">
                <div class="stat-item">
                    <span class="stat-value">${formatTime(timeTaken)}</span>
                    <span class="stat-label">Time Taken</span>
                </div>
                <div class="stat-item">
                    <span class="stat-value">${total}</span>
                    <span class="stat-label">Questions</span>
                </div>
                <div class="stat-item">
                    <span class="stat-value">${timeRemaining > 0 ? formatTime(timeRemaining) : '⏰'}</span>
                    <span class="stat-label">Time Remaining</span>
                </div>
            </div>
            
            <p class="message">${message}</p>
            
            <div style="margin: 20px 0; display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
                <button class="btn-primary" id="replayBtn">🔄 Play Again</button>
            </div>
            
            <p style="font-size: 0.85rem; color: #888; margin-top: 10px;">
                Questions: ${total} | ${allQuestions.length} available
            </p>
        </div>
    `;
    
    document.getElementById('replayBtn').addEventListener('click', resetAndRestart);
    statusEl.textContent = '🎉 Quiz complete!';
}

// ============================================================
// Answer Handling
// ============================================================

function handleAnswer(event) {
    if (isAnswering || userAnswered || quizCompleted || timeRemaining <= 0) return;
    
    const btn = event.currentTarget;
    const chosen = parseInt(btn.dataset.index);
    const q = shuffledQuestions[currentIndex];
    const isCorrect = chosen === q.correct;
    
    userAnswered = true;
    isAnswering = true;
    
    if (isCorrect) {
        tracker.correct();
    } else {
        tracker.wrong();
    }
    
    const allBtns = document.querySelectorAll('.option-btn');
    allBtns.forEach(b => b.classList.add('disabled'));
    
    btn.classList.add(isCorrect ? 'correct' : 'wrong');
    
    if (!isCorrect) {
        allBtns.forEach((b, i) => {
            if (i === q.correct) {
                b.classList.add('show-correct');
            }
        });
    }
    
    showExplanation(q.explanation, isCorrect);
    
    // Enable the Next/Finish button
    const nextBtn = document.getElementById('nextBtn');
    const finishBtn = document.getElementById('finishBtn');
    
    if (nextBtn) {
        nextBtn.disabled = false;
        nextBtn.classList.add('enabled');
    }
    
    if (finishBtn) {
        finishBtn.disabled = false;
        finishBtn.classList.add('enabled');
    }
    
    isAnswering = false;
}

// ============================================================
// Navigation
// ============================================================

function goToNextQuestion() {
    if (!userAnswered || quizCompleted || timeRemaining <= 0) return;
    
    currentIndex++;
    
    if (currentIndex < shuffledQuestions.length) {
        renderQuestion(
            shuffledQuestions[currentIndex],
            currentIndex,
            shuffledQuestions.length
        );
    } else {
        // This shouldn't happen since last question shows Finish button
        stopTimer();
        showResults();
    }
}

// ============================================================
// Reset and Restart
// ============================================================

async function resetAndRestart() {
    stopTimer();
    timeRemaining = TOTAL_TIME;
    quizCompleted = false;
    userAnswered = false;
    
    // Shuffle questions and options for each question
    await startQuiz();
}

async function startQuiz() {
    tracker.reset();
    currentIndex = 0;
    isAnswering = false;
    userAnswered = false;
    quizCompleted = false;
    timeRemaining = TOTAL_TIME;
    
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    
    if (allQuestions.length === 0) {
        const loaded = await loadQuestions();
        if (!loaded) return;
    }
    
    // Shuffle the questions order
    shuffledQuestions = shuffle(allQuestions);
    
    // Shuffle options for EACH question individually
    shuffledQuestions = shuffledQuestions.map(q => {
        const shuffled = shuffleOptions(q);
        return {
            ...q,
            options: shuffled.options,
            correct: shuffled.correct
        };
    });
    
    renderQuestion(
        shuffledQuestions[0],
        0,
        shuffledQuestions.length
    );
    
    statusEl.textContent = `⏱️ 15:00 - Answer ${shuffledQuestions.length} questions`;
}

// ============================================================
// Keyboard Support
// ============================================================

document.addEventListener('keydown', (event) => {
    if (appEl.querySelector('.results')) return;
    if (isAnswering || userAnswered || quizCompleted || timeRemaining <= 0) return;
    
    const keyMap = {
        '1': 0,
        '2': 1,
        '3': 2,
        '4': 3
    };
    
    const index = keyMap[event.key];
    if (index !== undefined) {
        const btns = document.querySelectorAll('.option-btn:not(.disabled)');
        if (btns[index]) {
            btns[index].click();
        }
    }
    
    // Enter key - works for both Next and Finish buttons
    if (event.key === 'Enter') {
        const nextBtn = document.getElementById('nextBtn');
        const finishBtn = document.getElementById('finishBtn');
        
        if (finishBtn && !finishBtn.disabled) {
            finishBtn.click();
        } else if (nextBtn && !nextBtn.disabled) {
            nextBtn.click();
        }
    }
});

// ============================================================
// Initialize the App
// ============================================================

startQuiz();

console.log('📝 Quiz App loaded with:');
console.log('  ✅ 15-minute timer');
console.log('  ✅ Shuffled questions');
console.log('  ✅ Shuffled options per question');
console.log('  ✅ Finish Quiz button on last question');
console.log('Commands:');
console.log('  - startQuiz()  : Restart the quiz');
console.log('  - tracker.get(): Check current score');