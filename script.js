document.addEventListener('DOMContentLoaded', () => {
    // Game State
    const STATE = {
        board: Array(9).fill(null).map(() => Array(9).fill(null)),
        macroBoard: Array(9).fill(null),
        currentPlayer: 'X',
        nextMacroIndex: null, // Index of required next macro cell. Null means any valid.
        gameActive: false, // Start false until names are entered
        names: {
            X: 'Player X',
            O: 'Player O'
        }
    };

    const CONSTANTS = {
        WIN_PATTERNS: [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ]
    };

    // DOM Elements
    const gameBoard = document.getElementById('game-board');
    const playerXIndicator = document.getElementById('player-x');
    const playerOIndicator = document.getElementById('player-o');
    const messageBox = document.getElementById('message-box');
    const restartBtn = document.getElementById('restart-btn');

    // Win Modal
    const winModal = document.getElementById('win-modal');
    const modalRestartBtn = document.getElementById('modal-restart');
    const winTitle = document.getElementById('win-title');
    const winMessage = document.getElementById('win-message');

    // Name Modal
    const nameModal = document.getElementById('name-modal');
    const startGameBtn = document.getElementById('start-game-btn');
    const playerXInput = document.getElementById('player-x-input');
    const playerOInput = document.getElementById('player-o-input');

    // === Initialization with Name Entry ===
    function showNameModal() {
        nameModal.classList.remove('hidden');
        STATE.gameActive = false;
    }

    function initGame() {
        // Reset Logic
        STATE.board = Array(9).fill(null).map(() => Array(9).fill(null));
        STATE.macroBoard = Array(9).fill(null);
        STATE.currentPlayer = 'X';
        STATE.nextMacroIndex = null;
        STATE.gameActive = true;

        renderBoard();
        updateUI();
        winModal.classList.add('hidden');
    }

    startGameBtn.addEventListener('click', () => {
        const xName = playerXInput.value.trim() || "Player X";
        const oName = playerOInput.value.trim() || "Player O";

        STATE.names.X = xName;
        STATE.names.O = oName;

        nameModal.classList.add('hidden');
        initGame();
    });

    // === Game Logic ===

    function renderBoard() {
        gameBoard.innerHTML = '';

        for (let i = 0; i < 9; i++) {
            const macroCell = document.createElement('div');
            macroCell.classList.add('macro-cell');
            macroCell.dataset.index = i;

            if (STATE.macroBoard[i]) {
                macroCell.classList.add('completed');
                macroCell.setAttribute('data-winner', STATE.macroBoard[i]);
            } else if (STATE.nextMacroIndex === null || STATE.nextMacroIndex === i) {
                if (STATE.gameActive) {
                    macroCell.classList.add('valid-target');
                }
            }

            for (let j = 0; j < 9; j++) {
                const cell = document.createElement('button');
                cell.classList.add('cell');
                cell.dataset.macro = i;
                cell.dataset.micro = j;

                if (STATE.board[i][j]) {
                    cell.textContent = STATE.board[i][j];
                    cell.classList.add(STATE.board[i][j].toLowerCase());
                    cell.classList.add('taken');
                }

                cell.addEventListener('click', () => handleMove(i, j));
                macroCell.appendChild(cell);
            }

            gameBoard.appendChild(macroCell);
        }
    }

    function handleMove(macroIndex, microIndex) {
        if (!STATE.gameActive) return;

        // Validation
        if (STATE.nextMacroIndex !== null && STATE.nextMacroIndex !== macroIndex) {
            shakeBoard();
            return;
        }

        if (STATE.board[macroIndex][microIndex]) return;
        if (STATE.macroBoard[macroIndex]) return;

        // Execute Move
        STATE.board[macroIndex][microIndex] = STATE.currentPlayer;

        checkLocalWin(macroIndex);

        const globalWin = checkGlobalWin();
        if (globalWin) {
            endGame(globalWin);
            renderBoard();
            return;
        }

        // Determining next macro index
        if (STATE.macroBoard[microIndex] !== null || isMacroFull(microIndex)) {
            STATE.nextMacroIndex = null;
        } else {
            STATE.nextMacroIndex = microIndex;
        }

        // Switch Player
        STATE.currentPlayer = STATE.currentPlayer === 'X' ? 'O' : 'X';

        updateUI();
        renderNextMoveVisuals(); // Lightweight DOM update to keep animations
    }

    function checkLocalWin(macroIndex) {
        const board = STATE.board[macroIndex];
        let winner = null;

        for (const pattern of CONSTANTS.WIN_PATTERNS) {
            const [a, b, c] = pattern;
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                winner = board[a];
                break;
            }
        }

        if (winner) {
            STATE.macroBoard[macroIndex] = winner;
        } else if (board.every(cell => cell !== null)) {
            STATE.macroBoard[macroIndex] = 'D'; // Draw
        }
    }

    function checkGlobalWin() {
        const board = STATE.macroBoard;
        for (const pattern of CONSTANTS.WIN_PATTERNS) {
            const [a, b, c] = pattern;
            if (board[a] && board[a] !== 'D' && board[a] === board[b] && board[a] === board[c]) {
                return board[a];
            }
        }
        if (board.every(cell => cell !== null)) return 'D';
        return null;
    }

    function isMacroFull(macroIndex) {
        return STATE.board[macroIndex].every(cell => cell !== null);
    }

    function endGame(winner) {
        STATE.gameActive = false;

        if (winner === 'D') {
            winTitle.textContent = "It's a Draw!";
            winTitle.style.color = '#b2bec3';
            winMessage.textContent = "Well played " + STATE.names.X + " and " + STATE.names.O + "!";
        } else {
            const winnerName = winner === 'X' ? STATE.names.X : STATE.names.O;
            winTitle.textContent = winnerName + " Wins!";
            winTitle.style.color = winner === 'X' ? 'var(--x-color)' : 'var(--o-color)';
            winMessage.textContent = "Congratulations on the victory!";
        }

        setTimeout(() => {
            winModal.classList.remove('hidden');
        }, 500);
    }

    function updateUI() {
        // Toggle active class and update text names
        if (STATE.currentPlayer === 'X') {
            playerXIndicator.classList.add('active');
            playerOIndicator.classList.remove('active');

            messageBox.textContent = STATE.names.X + "'s Turn";
            messageBox.style.color = 'var(--x-color)';
        } else {
            playerOIndicator.classList.add('active');
            playerXIndicator.classList.remove('active');

            messageBox.textContent = STATE.names.O + "'s Turn";
            messageBox.style.color = 'var(--o-color)';
        }
    }

    function renderNextMoveVisuals() {
        for (let i = 0; i < 9; i++) {
            const mCell = document.querySelector(`.macro-cell[data-index="${i}"]`);
            if (!mCell) continue;

            if (STATE.macroBoard[i]) {
                if (!mCell.classList.contains('completed')) {
                    mCell.classList.add('completed');
                    mCell.setAttribute('data-winner', STATE.macroBoard[i]);
                }
            }

            if (!STATE.macroBoard[i]) {
                if (STATE.nextMacroIndex === null || STATE.nextMacroIndex === i) {
                    mCell.classList.add('valid-target');
                } else {
                    mCell.classList.remove('valid-target');
                }
            } else {
                mCell.classList.remove('valid-target');
            }

            const cells = mCell.querySelectorAll('.cell');
            for (let j = 0; j < 9; j++) {
                const originalVal = STATE.board[i][j];
                if (originalVal && cells[j].textContent === '') {
                    cells[j].textContent = originalVal;
                    cells[j].classList.add(originalVal.toLowerCase());
                    cells[j].classList.add('taken');
                    cells[j].animate([
                        { transform: 'scale(0)' },
                        { transform: 'scale(1)' }
                    ], {
                        duration: 200,
                        easing: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)'
                    });
                }
            }
        }
    }

    function shakeBoard() {
        gameBoard.animate([
            { transform: 'translateX(0)' },
            { transform: 'translateX(-5px)' },
            { transform: 'translateX(5px)' },
            { transform: 'translateX(-5px)' },
            { transform: 'translateX(5px)' },
            { transform: 'translateX(0)' }
        ], { duration: 300 });
    }

    // "Restart Game" during play just re-opens name modal or quick restarts?
    // Usually restart means keep names, reset board.
    restartBtn.addEventListener('click', () => {
        // Confirm? Nah, simple.
        initGame();
    });

    // Modal play again
    modalRestartBtn.addEventListener('click', initGame);

    // Initial Load - Show Name Modal
    showNameModal();
});
