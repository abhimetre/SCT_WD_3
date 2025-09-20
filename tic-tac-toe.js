// Game State
class TicTacToeGame {
    constructor() {
        this.board = Array(9).fill(null);
        this.currentPlayer = 'X';
        this.gameMode = 'pvp'; // 'pvp' or 'computer'
        this.gameStatus = 'playing'; // 'playing', 'won', 'draw'
        this.winner = null;
        this.winningCells = [];
        this.score = { X: 0, O: 0, draws: 0 };
        
        this.winningCombinations = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
            [0, 4, 8], [2, 4, 6] // diagonals
        ];
        
        this.initializeGame();
    }
    
    initializeGame() {
        this.bindEvents();
        this.updateDisplay();
    }
    
    bindEvents() {
        // Mode selection
        document.getElementById('pvpMode').addEventListener('click', () => this.switchMode('pvp'));
        document.getElementById('computerMode').addEventListener('click', () => this.switchMode('computer'));
        
        // Game controls
        document.getElementById('resetGame').addEventListener('click', () => this.resetGame());
        document.getElementById('resetScore').addEventListener('click', () => this.resetScore());
        
        // Game board
        const cells = document.querySelectorAll('.game-cell');
        cells.forEach((cell, index) => {
            cell.addEventListener('click', () => this.handleCellClick(index));
        });
    }
    
    switchMode(mode) {
        this.gameMode = mode;
        this.resetGame();
        this.updateModeButtons();
        this.updatePlayerOLabel();
    }
    
    updateModeButtons() {
        const pvpBtn = document.getElementById('pvpMode');
        const computerBtn = document.getElementById('computerMode');
        
        if (this.gameMode === 'pvp') {
            pvpBtn.classList.add('active');
            computerBtn.classList.remove('active');
        } else {
            pvpBtn.classList.remove('active');
            computerBtn.classList.add('active');
        }
    }
    
    updatePlayerOLabel() {
        const label = document.getElementById('playerOLabel');
        label.textContent = this.gameMode === 'computer' ? 'Computer' : 'Player O';
    }
    
    handleCellClick(index) {
        if (this.gameMode === 'computer' && this.currentPlayer === 'O') return;
        if (this.board[index] || this.gameStatus !== 'playing') return;
        
        this.makeMove(index, this.currentPlayer);
    }
    
    makeMove(index, player) {
        if (this.board[index] || this.gameStatus !== 'playing') return false;
        
        this.board[index] = player;
        this.updateCellDisplay(index, player);
        
        const result = this.checkWinner();
        if (result.winner) {
            this.gameStatus = 'won';
            this.winner = result.winner;
            this.winningCells = result.winningCells;
            this.score[result.winner]++;
            this.highlightWinningCells();
            this.showToast(`Player ${result.winner} Wins!`, 'Congratulations! 🎉');
        } else if (this.isBoardFull()) {
            this.gameStatus = 'draw';
            this.score.draws++;
            this.showToast("It's a Draw!", 'Good game! 🤝');
        } else {
            this.currentPlayer = player === 'X' ? 'O' : 'X';
        }
        
        this.updateDisplay();
        
        // Computer move
        if (this.gameMode === 'computer' && this.currentPlayer === 'O' && this.gameStatus === 'playing') {
            setTimeout(() => this.makeComputerMove(), 500);
        }
        
        return true;
    }
    
    makeComputerMove() {
        const availableCells = this.board
            .map((cell, index) => cell === null ? index : null)
            .filter(val => val !== null);
            
        if (availableCells.length === 0) return;
        
        let bestMove = -1;
        
        // Try to win
        for (const cell of availableCells) {
            const testBoard = [...this.board];
            testBoard[cell] = 'O';
            if (this.checkWinnerForBoard(testBoard).winner === 'O') {
                bestMove = cell;
                break;
            }
        }
        
        // Try to block player
        if (bestMove === -1) {
            for (const cell of availableCells) {
                const testBoard = [...this.board];
                testBoard[cell] = 'X';
                if (this.checkWinnerForBoard(testBoard).winner === 'X') {
                    bestMove = cell;
                    break;
                }
            }
        }
        
        // Random move
        if (bestMove === -1) {
            bestMove = availableCells[Math.floor(Math.random() * availableCells.length)];
        }
        
        this.makeMove(bestMove, 'O');
    }
    
    checkWinner() {
        return this.checkWinnerForBoard(this.board);
    }
    
    checkWinnerForBoard(board) {
        for (const combination of this.winningCombinations) {
            const [a, b, c] = combination;
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                return { winner: board[a], winningCells: combination };
            }
        }
        return { winner: null, winningCells: [] };
    }
    
    isBoardFull() {
        return this.board.every(cell => cell !== null);
    }
    
    resetGame() {
        this.board = Array(9).fill(null);
        this.currentPlayer = 'X';
        this.gameStatus = 'playing';
        this.winner = null;
        this.winningCells = [];
        this.updateDisplay();
        this.clearBoard();
    }
    
    resetScore() {
        this.score = { X: 0, O: 0, draws: 0 };
        this.updateScoreDisplay();
    }
    
    updateDisplay() {
        this.updateGameStatus();
        this.updateScoreDisplay();
    }
    
    updateGameStatus() {
        const statusElement = document.getElementById('gameStatus');
        
        if (this.gameStatus === 'playing') {
            statusElement.textContent = `Player ${this.currentPlayer}'s Turn`;
            statusElement.className = 'status-badge';
        } else if (this.gameStatus === 'won') {
            statusElement.textContent = `${this.winner} Wins!`;
            statusElement.className = 'status-badge secondary';
        } else if (this.gameStatus === 'draw') {
            statusElement.textContent = 'Draw!';
            statusElement.className = 'status-badge secondary';
        }
    }
    
    updateScoreDisplay() {
        document.getElementById('scoreX').textContent = this.score.X;
        document.getElementById('scoreO').textContent = this.score.O;
        document.getElementById('scoreDraws').textContent = this.score.draws;
    }
    
    updateCellDisplay(index, player) {
        const cell = document.querySelector(`[data-index="${index}"]`);
        cell.textContent = player;
        cell.classList.add('filled', player.toLowerCase());
        
        if (this.gameStatus !== 'playing') {
            cell.classList.add('disabled');
        }
    }
    
    highlightWinningCells() {
        this.winningCells.forEach(index => {
            const cell = document.querySelector(`[data-index="${index}"]`);
            cell.classList.add('winning');
        });
        
        // Disable all cells
        document.querySelectorAll('.game-cell').forEach(cell => {
            cell.classList.add('disabled');
        });
    }
    
    clearBoard() {
        document.querySelectorAll('.game-cell').forEach(cell => {
            cell.textContent = '';
            cell.className = 'game-cell';
        });
    }
    
    showToast(title, description) {
        const toast = document.getElementById('toast');
        const toastTitle = document.getElementById('toastTitle');
        const toastDescription = document.getElementById('toastDescription');
        
        toastTitle.textContent = title;
        toastDescription.textContent = description;
        
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}

// Initialize the game when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TicTacToeGame();
});