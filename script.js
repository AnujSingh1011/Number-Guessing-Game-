document.addEventListener('DOMContentLoaded', () => {
    // --- Configuration & State ---
    const MAX_LEVELS = 10;
    
    // Level configurations: define difficulty progression
    const LEVEL_CONFIG = {
        1: { maxRange: 50, attempts: 10 },
        2: { maxRange: 100, attempts: 10 },
        3: { maxRange: 150, attempts: 9 },
        4: { maxRange: 200, attempts: 9 },
        5: { maxRange: 300, attempts: 8 },
        6: { maxRange: 400, attempts: 8 },
        7: { maxRange: 500, attempts: 7 },
        8: { maxRange: 750, attempts: 7 },
        9: { maxRange: 900, attempts: 6 },
        10: { maxRange: 1000, attempts: 5 }
    };

    let currentState = {
        level: 1,
        score: 0,
        targetNumber: 0,
        attemptsLeft: 0,
        gameActive: false
    };

    // --- DOM Elements ---
    const ui = {
        level: document.getElementById('current-level'),
        score: document.getElementById('current-score'),
        minRange: document.getElementById('min-range'),
        maxRange: document.getElementById('max-range'),
        attempts: document.getElementById('attempts-left'),
        feedback: document.getElementById('feedback-text'),
        feedbackArea: document.getElementById('feedback-area'),
        input: document.getElementById('guess-input'),
        guessBtn: document.getElementById('guess-btn'),
        overlay: document.getElementById('game-overlay'),
        overlayTitle: document.getElementById('overlay-title'),
        overlayMessage: document.getElementById('overlay-message'),
        restartBtn: document.getElementById('restart-btn'),
        nextLevelBtn: document.getElementById('next-level-btn')
    };

    // --- Game Logic ---

    function initGame(level = 1, resetScore = false) {
        if (resetScore) currentState.score = 0;
        currentState.level = level;
        
        const config = LEVEL_CONFIG[level];
        currentState.targetNumber = Math.floor(Math.random() * config.maxRange) + 1;
        currentState.attemptsLeft = config.attempts;
        currentState.gameActive = true;

        updateUI();
        resetInput();
        
        console.log(`Debug: Level ${level}, Target ${currentState.targetNumber}`); // Keep for verification if needed, remove in prod or use debug flag
    }

    function updateUI() {
        const config = LEVEL_CONFIG[currentState.level];
        ui.level.textContent = currentState.level;
        ui.score.textContent = currentState.score;
        ui.minRange.textContent = '1';
        ui.maxRange.textContent = config.maxRange;
        ui.attempts.textContent = currentState.attemptsLeft;
        
        // Reset feedback styling
        ui.feedback.textContent = `Type a number between 1 and ${config.maxRange}`;
        ui.feedback.className = 'feedback-text';
        
        // Hide overlay
        ui.overlay.classList.add('hidden');
        ui.nextLevelBtn.classList.add('hidden');
        ui.restartBtn.classList.remove('hidden'); // Default state
    }

    function handleGuess() {
        if (!currentState.gameActive) return;

        const guess = parseInt(ui.input.value);
        const config = LEVEL_CONFIG[currentState.level];

        // Validation
        if (isNaN(guess) || guess < 1 || guess > config.maxRange) {
            showFeedback(`Please enter a number between 1 and ${config.maxRange}`, 'text-warning', true);
            return;
        }

        currentState.attemptsLeft--;
        ui.attempts.textContent = currentState.attemptsLeft;

        if (guess === currentState.targetNumber) {
            handleWin();
        } else if (currentState.attemptsLeft <= 0) {
            handleLoss();
        } else {
            const hint = guess < currentState.targetNumber ? "Too Low! 📉" : "Too High! 📈";
            showFeedback(hint, guess < currentState.targetNumber ? 'text-accent' : 'text-warning', true);
            ui.input.value = '';
            ui.input.focus();
        }
    }

    function handleWin() {
        currentState.gameActive = false;
        const attemptsUsed = LEVEL_CONFIG[currentState.level].attempts - currentState.attemptsLeft;
        const levelBonus = currentState.level * 10;
        const attemptBonus = currentState.attemptsLeft * 5;
        const roundScore = levelBonus + attemptBonus;
        
        currentState.score += roundScore;
        ui.score.textContent = currentState.score;

        showFeedback("Correct! 🎉", 'text-success');

        setTimeout(() => {
            showOverlay('Level Complete!', `You guessed ${currentState.targetNumber} correctly! +${roundScore} pts`, true);
        }, 1000);
    }

    function handleLoss() {
        currentState.gameActive = false;
        showFeedback(`Game Over! The number was ${currentState.targetNumber}`, 'text-error');
        
        setTimeout(() => {
            showOverlay('Game Over', `You reached Level ${currentState.level} with ${currentState.score} points.`, false);
        }, 1500);
    }

    function showFeedback(text, colorClass, shake = false) {
        ui.feedback.textContent = text;
        ui.feedback.className = `feedback-text ${colorClass}`;
        
        if (shake) {
            ui.feedbackArea.classList.remove('shake');
            void ui.feedbackArea.offsetWidth; // trigger reflow
            ui.feedbackArea.classList.add('shake');
        } else {
            ui.feedback.classList.remove('pop');
            void ui.feedback.offsetWidth;
            ui.feedback.classList.add('pop');
        }
    }

    function showOverlay(title, message, isWin) {
        ui.overlayTitle.textContent = title;
        ui.overlayMessage.textContent = message;
        ui.overlay.classList.remove('hidden');

        if (isWin) {
            if (currentState.level < MAX_LEVELS) {
                ui.nextLevelBtn.classList.remove('hidden');
                ui.restartBtn.classList.add('hidden'); // Hide restart, incentivize next level
                ui.nextLevelBtn.focus();
            } else {
                ui.overlayTitle.textContent = "Victory!";
                ui.overlayMessage.textContent = `You beat all 10 Levels! Final Score: ${currentState.score}`;
                ui.nextLevelBtn.classList.add('hidden');
                ui.restartBtn.classList.remove('hidden');
                ui.restartBtn.textContent = "Play Again";
            }
        } else {
            ui.nextLevelBtn.classList.add('hidden');
            ui.restartBtn.classList.remove('hidden');
            ui.restartBtn.textContent = "Try Again";
            ui.restartBtn.focus();
        }
    }

    function resetInput() {
        ui.input.value = '';
        ui.input.focus();
    }

    // --- Event Listeners ---
    
    ui.guessBtn.addEventListener('click', handleGuess);

    ui.input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleGuess();
    });

    ui.nextLevelBtn.addEventListener('click', () => {
        initGame(currentState.level + 1, false);
    });

    ui.restartBtn.addEventListener('click', () => {
        initGame(1, true);
    });

    // Start
    initGame(1, true);
});
