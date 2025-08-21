class TicTacToe {
    constructor() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameMode = 'pvp';
        this.difficulty = 'hard';
        this.boardSize = 3;
        this.gameActive = true;
        this.moveTimer = null;
        this.timePerMove = 10;
        this.currentTime = 10;
        this.moveHistory = [];
        this.gameStartTime = null;
        this.isSpeedMode = false;
        
        // Player data
        this.players = {
            X: { name: 'Player 1', avatar: '🎮' },
            O: { name: 'Player 2', avatar: '🎯' }
        };
        
        // Statistics and achievements
        this.stats = {
            totalGames: 0,
            wins: { X: 0, O: 0 },
            draws: 0,
            totalMoves: 0,
            fastestWin: null,
            achievements: new Set()
        };
        
        this.achievementsList = [
            { id: 'first_win', title: 'First Victory', desc: 'Win your first game', icon: '🏆' },
            { id: 'speed_demon', title: 'Speed Demon', desc: 'Win in under 10 seconds', icon: '⚡' },
            { id: 'ai_slayer', title: 'AI Slayer', desc: 'Beat the AI on hard mode', icon: '🤖' },
            { id: 'marathon_player', title: 'Marathon Player', desc: 'Play 50 games', icon: '🏃' }
        ];
        
        this.scores = { x: 0, o: 0, draws: 0 };
        this.winningCombinations = this.generateWinningCombinations(3);
        this.particleSystem = new ParticleSystem();
        
        this.initializeGame();
        this.loadData();
    }
    
    generateWinningCombinations(size) {
        const combinations = [];
        
        // Rows
        for (let i = 0; i < size; i++) {
            const row = [];
            for (let j = 0; j < size; j++) {
                row.push(i * size + j);
            }
            combinations.push(row);
        }
        
        // Columns
        for (let i = 0; i < size; i++) {
            const col = [];
            for (let j = 0; j < size; j++) {
                col.push(j * size + i);
            }
            combinations.push(col);
        }
        
        // Diagonals
        const diag1 = [], diag2 = [];
        for (let i = 0; i < size; i++) {
            diag1.push(i * size + i);
            diag2.push(i * size + (size - 1 - i));
        }
        combinations.push(diag1, diag2);
        
        return combinations;
    }

    initializeGame() {
        this.bindEvents();
        this.updateDisplay();
        this.initializeTheme();
        this.particleSystem.init();
    }
    
    bindEvents() {
        // Game board clicks
        document.getElementById('game-board').addEventListener('click', (e) => {
            if (e.target.classList.contains('cell')) {
                this.handleCellClick(e.target);
            }
        });
        
        // Mode selection
        document.getElementById('pvp-mode').addEventListener('click', () => this.setGameMode('pvp'));
        document.getElementById('ai-mode').addEventListener('click', () => this.setGameMode('ai'));
        document.getElementById('tournament-mode').addEventListener('click', () => this.setGameMode('tournament'));
        document.getElementById('speed-mode').addEventListener('click', () => this.setGameMode('speed'));
        
        // Game options
        document.getElementById('difficulty').addEventListener('change', (e) => {
            this.difficulty = e.target.value;
        });
        
        document.getElementById('board-size').addEventListener('change', (e) => {
            this.setBoardSize(parseInt(e.target.value));
        });
        
        document.getElementById('move-timer').addEventListener('change', (e) => {
            this.timePerMove = parseInt(e.target.value);
        });
        
        // Action buttons
        document.getElementById('restart-btn').addEventListener('click', () => this.restartGame());
        document.getElementById('reset-score-btn').addEventListener('click', () => this.resetScores());
        document.getElementById('undo-move').addEventListener('click', () => this.undoMove());
        document.getElementById('hint-btn').addEventListener('click', () => this.showHint());
        document.getElementById('toggle-history').addEventListener('click', () => this.toggleHistory());
        
        // Player setup
        document.getElementById('setup-players').addEventListener('click', () => this.showPlayerSetup());
        document.getElementById('save-players').addEventListener('click', () => this.savePlayerSetup());
        document.getElementById('cancel-setup').addEventListener('click', () => this.hidePlayerSetup());
        
        // Statistics and achievements
        document.getElementById('view-stats').addEventListener('click', () => this.showStatistics());
        document.getElementById('achievements').addEventListener('click', () => this.showAchievements());
        document.getElementById('close-stats').addEventListener('click', () => this.hideModal('stats-modal'));
        document.getElementById('close-achievements').addEventListener('click', () => this.hideModal('achievements-modal'));
        
        // Tournament
        document.getElementById('close-tournament').addEventListener('click', () => this.hideModal('tournament-modal'));
        
        // Replay
        document.getElementById('replay-btn').addEventListener('click', () => this.replayGame());
        
        // Theme toggle
        document.getElementById('theme-btn').addEventListener('click', () => this.toggleTheme());
        
        // Avatar selection
        this.bindAvatarSelection();
    }
    
    bindAvatarSelection() {
        document.querySelectorAll('.avatar-option').forEach(option => {
            option.addEventListener('click', (e) => {
                const parent = e.target.closest('.player-input');
                parent.querySelectorAll('.avatar-option').forEach(opt => opt.classList.remove('selected'));
                e.target.classList.add('selected');
            });
        });
    }

    handleCellClick(cell) {
        const index = parseInt(cell.dataset.index);
        
        if (!this.gameActive || this.board[index] !== '') {
            return;
        }
        
        if (this.isSpeedMode) {
            this.clearTimer();
        }
        
        const moveTime = this.gameStartTime ? Date.now() - this.gameStartTime : 0;
        this.makeMove(index, this.currentPlayer, moveTime);
        
        if (this.gameActive && this.gameMode === 'ai' && this.currentPlayer === 'O') {
            setTimeout(() => {
                this.makeAIMove();
            }, 500);
        }
    }
    
    makeMove(index, player, moveTime = 0) {
        this.board[index] = player;
        const cell = document.querySelector(`[data-index="${index}"]`);
        cell.textContent = player;
        cell.classList.add('filled', player.toLowerCase());
        
        // Add to move history
        this.moveHistory.push({
            player,
            position: index,
            time: moveTime,
            boardState: [...this.board]
        });
        
        this.updateMoveHistory();
        this.stats.totalMoves++;
        
        const result = this.checkGameEnd();
        
        if (result.gameOver) {
            this.endGame(result);
        } else {
            this.switchPlayer();
            this.updateDisplay();
            
            if (this.isSpeedMode) {
                this.startTimer();
            }
        }
    }
    
    makeAIMove() {
        if (!this.gameActive) return;
        
        let move;
        if (this.difficulty === 'easy') {
            move = this.getRandomMove();
        } else if (this.difficulty === 'aggressive') {
            move = this.getAggressiveMove();
        } else if (this.difficulty === 'defensive') {
            move = this.getDefensiveMove();
        } else {
            move = this.getBestMove();
        }
        
        if (move !== -1) {
            this.makeMove(move, 'O');
        }
    }
    
    getAggressiveMove() {
        const winMove = this.findWinningMove('O');
        if (winMove !== -1) return winMove;
        
        const blockMove = this.findWinningMove('X');
        if (blockMove !== -1) return blockMove;
        
        const center = Math.floor(this.boardSize * this.boardSize / 2);
        if (this.board[center] === '') return center;
        
        return this.getRandomMove();
    }
    
    getDefensiveMove() {
        const blockMove = this.findWinningMove('X');
        if (blockMove !== -1) return blockMove;
        
        const winMove = this.findWinningMove('O');
        if (winMove !== -1) return winMove;
        
        return this.getRandomMove();
    }
    
    findWinningMove(player) {
        for (let i = 0; i < this.board.length; i++) {
            if (this.board[i] === '') {
                this.board[i] = player;
                const result = this.checkGameEnd();
                const isWin = result.gameOver && result.winner === player;
                this.board[i] = '';
                if (isWin) return i;
            }
        }
        return -1;
    }
    
    setBoardSize(size) {
        this.boardSize = size;
        this.board = Array(size * size).fill('');
        this.winningCombinations = this.generateWinningCombinations(size);
        this.createBoard();
        this.restartGame();
    }
    
    createBoard() {
        const gameBoard = document.getElementById('game-board');
        gameBoard.innerHTML = '';
        gameBoard.className = `game-board board-${this.boardSize}x${this.boardSize}`;
        
        for (let i = 0; i < this.boardSize * this.boardSize; i++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.index = i;
            gameBoard.appendChild(cell);
        }
    }
    
    setGameMode(mode) {
        this.gameMode = mode;
        this.isSpeedMode = mode === 'speed';
        
        document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('active'));
        document.getElementById(`${mode}-mode`).classList.add('active');
        
        document.getElementById('difficulty-selector').style.display = 
            (mode === 'ai') ? 'flex' : 'none';
        document.getElementById('timer-selector').style.display = 
            (mode === 'speed') ? 'flex' : 'none';
        
        this.updatePlayerLabels();
        this.restartGame();
    }
    
    updatePlayerLabels() {
        const playerOLabel = document.getElementById('player-o-label');
        if (this.gameMode === 'ai') {
            playerOLabel.textContent = 'Computer';
        } else {
            playerOLabel.textContent = this.players.O.name;
        }
    }
    
    startTimer() {
        this.currentTime = this.timePerMove;
        this.updateTimerDisplay();
        
        this.moveTimer = setInterval(() => {
            this.currentTime--;
            this.updateTimerDisplay();
            
            if (this.currentTime <= 3) {
                document.getElementById('timer-display').classList.add('urgent');
            }
            
            if (this.currentTime <= 0) {
                this.handleTimeOut();
            }
        }, 1000);
    }
    
    clearTimer() {
        if (this.moveTimer) {
            clearInterval(this.moveTimer);
            this.moveTimer = null;
        }
        document.getElementById('timer-display').classList.remove('urgent');
    }
    
    updateTimerDisplay() {
        document.getElementById('timer-value').textContent = this.currentTime;
        document.getElementById('timer-display').style.display = 
            this.isSpeedMode && this.gameActive ? 'block' : 'none';
    }
    
    handleTimeOut() {
        this.clearTimer();
        const availableMoves = this.board
            .map((cell, index) => cell === '' ? index : null)
            .filter(val => val !== null);
        
        if (availableMoves.length > 0) {
            const randomMove = availableMoves[Math.floor(Math.random() * availableMoves.length)];
            this.makeMove(randomMove, this.currentPlayer);
        }
    }
    
    showHint() {
        if (this.gameMode === 'ai' && this.currentPlayer === 'X') {
            const bestMove = this.getBestMove();
            if (bestMove !== -1) {
                const cell = document.querySelector(`[data-index="${bestMove}"]`);
                cell.classList.add('hint');
                setTimeout(() => cell.classList.remove('hint'), 2000);
            }
        }
    }
    
    undoMove() {
        if (this.moveHistory.length === 0 || !this.gameActive) return;
        
        const movesToUndo = this.gameMode === 'ai' ? 2 : 1;
        
        for (let i = 0; i < movesToUndo && this.moveHistory.length > 0; i++) {
            const lastMove = this.moveHistory.pop();
            const cell = document.querySelector(`[data-index="${lastMove.position}"]`);
            cell.textContent = '';
            cell.classList.remove('filled', 'x', 'o');
            this.board[lastMove.position] = '';
        }
        
        this.currentPlayer = this.moveHistory.length % 2 === 0 ? 'X' : 'O';
        this.updateDisplay();
        this.updateMoveHistory();
    }
    
    toggleHistory() {
        const historyDiv = document.getElementById('move-history');
        historyDiv.style.display = historyDiv.style.display === 'none' ? 'block' : 'none';
    }
    
    updateMoveHistory() {
        const historyList = document.getElementById('history-list');
        historyList.innerHTML = '';
        
        this.moveHistory.forEach((move, index) => {
            const item = document.createElement('div');
            item.className = 'history-item';
            const timeStr = move.time > 0 ? `(${(move.time / 1000).toFixed(1)}s)` : '';
            item.innerHTML = `
                <span>Move ${index + 1}: ${move.player} → ${move.position}</span>
                <span>${timeStr}</span>
            `;
            historyList.appendChild(item);
        });
    }
    
    replayGame() {
        if (this.moveHistory.length === 0) return;
        
        const savedHistory = [...this.moveHistory];
        this.restartGame();
        let moveIndex = 0;
        
        const replayInterval = setInterval(() => {
            if (moveIndex >= savedHistory.length) {
                clearInterval(replayInterval);
                return;
            }
            
            const move = savedHistory[moveIndex];
            const cell = document.querySelector(`[data-index="${move.position}"]`);
            cell.textContent = move.player;
            cell.classList.add('filled', move.player.toLowerCase());
            
            moveIndex++;
        }, 800);
    }
    
    showPlayerSetup() {
        document.getElementById('player-setup-modal').style.display = 'flex';
        document.getElementById('player-x-name').value = this.players.X.name;
        document.getElementById('player-o-name').value = this.players.O.name;
    }
    
    hidePlayerSetup() {
        document.getElementById('player-setup-modal').style.display = 'none';
    }
    
    savePlayerSetup() {
        const xName = document.getElementById('player-x-name').value || 'Player 1';
        const oName = document.getElementById('player-o-name').value || 'Player 2';
        
        const xAvatar = document.querySelector('#player-setup-modal .player-input:first-child .avatar-option.selected').dataset.avatar;
        const oAvatar = document.querySelector('#player-setup-modal .player-input:last-child .avatar-option.selected').dataset.avatar;
        
        this.players.X = { name: xName, avatar: xAvatar };
        this.players.O = { name: oName, avatar: oAvatar };
        
        this.updateDisplay();
        this.updateScoreboard();
        this.hidePlayerSetup();
        this.saveData();
    }
    
    showStatistics() {
        this.updateStatisticsDisplay();
        document.getElementById('stats-modal').style.display = 'flex';
    }
    
    updateStatisticsDisplay() {
        document.getElementById('total-games').textContent = this.stats.totalGames;
        
        const winRate = this.stats.totalGames > 0 
            ? Math.round((this.stats.wins.X / this.stats.totalGames) * 100)
            : 0;
        document.getElementById('win-rate').textContent = `${winRate}%`;
        
        const avgMoves = this.stats.totalGames > 0 
            ? Math.round(this.stats.totalMoves / this.stats.totalGames)
            : 0;
        document.getElementById('avg-moves').textContent = avgMoves;
        
        document.getElementById('fastest-win').textContent = 
            this.stats.fastestWin ? `${(this.stats.fastestWin / 1000).toFixed(1)}s` : '--';
    }
    
    showAchievements() {
        this.updateAchievementsDisplay();
        document.getElementById('achievements-modal').style.display = 'flex';
    }
    
    updateAchievementsDisplay() {
        const achievementsList = document.getElementById('achievements-list');
        achievementsList.innerHTML = '';
        
        this.achievementsList.forEach(achievement => {
            const item = document.createElement('div');
            item.className = `achievement-item ${this.stats.achievements.has(achievement.id) ? 'unlocked' : ''}`;
            item.innerHTML = `
                <span class="achievement-icon">${achievement.icon}</span>
                <div class="achievement-title">${achievement.title}</div>
                <div class="achievement-desc">${achievement.desc}</div>
            `;
            achievementsList.appendChild(item);
        });
    }
    
    hideModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
    }
    
    checkAchievements(result) {
        const gameTime = Date.now() - this.gameStartTime;
        
        if (result.winner && !this.stats.achievements.has('first_win')) {
            this.unlockAchievement('first_win');
        }
        
        if (result.winner && gameTime < 10000 && !this.stats.achievements.has('speed_demon')) {
            this.unlockAchievement('speed_demon');
        }
        
        if (result.winner === 'X' && this.gameMode === 'ai' && this.difficulty === 'hard') {
            this.unlockAchievement('ai_slayer');
        }
        
        if (this.stats.totalGames >= 50) {
            this.unlockAchievement('marathon_player');
        }
    }
    
    unlockAchievement(achievementId) {
        if (!this.stats.achievements.has(achievementId)) {
            this.stats.achievements.add(achievementId);
            this.showAchievementNotification(achievementId);
            this.saveData();
        }
    }
    
    showAchievementNotification(achievementId) {
        const achievement = this.achievementsList.find(a => a.id === achievementId);
        if (achievement) {
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed; top: 20px; right: 20px; z-index: 2000;
                background: var(--success-color); color: white; padding: 16px;
                border-radius: 8px; box-shadow: var(--shadow-lg);
                animation: slideIn 0.3s ease-out;
            `;
            notification.innerHTML = `
                <div style="display: flex; align-items: center; gap: 12px;">
                    <span style="font-size: 1.5rem;">${achievement.icon}</span>
                    <div>
                        <div style="font-weight: 600;">Achievement Unlocked!</div>
                        <div style="font-size: 14px; opacity: 0.9;">${achievement.title}</div>
                    </div>
                </div>
            `;
            
            document.body.appendChild(notification);
            setTimeout(() => notification.remove(), 3000);
        }
    }
    
    saveData() {
        localStorage.setItem('ticTacToeEnhanced', JSON.stringify({
            players: this.players,
            stats: {
                ...this.stats,
                achievements: Array.from(this.stats.achievements)
            },
            scores: this.scores
        }));
    }
    
    loadData() {
        const saved = localStorage.getItem('ticTacToeEnhanced');
        if (saved) {
            const data = JSON.parse(saved);
            this.players = data.players || this.players;
            this.stats = {
                ...this.stats,
                ...data.stats,
                achievements: new Set(data.stats?.achievements || [])
            };
            this.scores = data.scores || this.scores;
        }
        this.updateDisplay();
        this.updateScoreboard();
    }
    
    getRandomMove() {
        const availableMoves = this.board
            .map((cell, index) => cell === '' ? index : null)
            .filter(val => val !== null);
        
        return availableMoves.length > 0 
            ? availableMoves[Math.floor(Math.random() * availableMoves.length)]
            : -1;
    }
    
    getBestMove() {
        let bestScore = -Infinity;
        let bestMove = -1;
        
        for (let i = 0; i < 9; i++) {
            if (this.board[i] === '') {
                this.board[i] = 'O';
                let score = this.minimax(this.board, 0, false);
                this.board[i] = '';
                
                if (score > bestScore) {
                    bestScore = score;
                    bestMove = i;
                }
            }
        }
        
        return bestMove;
    }
    
    minimax(board, depth, isMaximizing) {
        const result = this.checkGameEnd();
        
        if (result.gameOver) {
            if (result.winner === 'O') return 10 - depth;
            if (result.winner === 'X') return depth - 10;
            return 0;
        }
        
        if (isMaximizing) {
            let bestScore = -Infinity;
            for (let i = 0; i < 9; i++) {
                if (board[i] === '') {
                    board[i] = 'O';
                    let score = this.minimax(board, depth + 1, false);
                    board[i] = '';
                    bestScore = Math.max(score, bestScore);
                }
            }
            return bestScore;
        } else {
            let bestScore = Infinity;
            for (let i = 0; i < 9; i++) {
                if (board[i] === '') {
                    board[i] = 'X';
                    let score = this.minimax(board, depth + 1, true);
                    board[i] = '';
                    bestScore = Math.min(score, bestScore);
                }
            }
            return bestScore;
        }
    }
    
    checkGameEnd() {
        // Check for winner
        for (let combination of this.winningCombinations) {
            const [a, b, c] = combination;
            if (this.board[a] && 
                this.board[a] === this.board[b] && 
                this.board[a] === this.board[c]) {
                return {
                    gameOver: true,
                    winner: this.board[a],
                    winningCombination: combination
                };
            }
        }
        
        // Check for draw
        if (this.board.every(cell => cell !== '')) {
            return {
                gameOver: true,
                winner: null,
                winningCombination: null
            };
        }
        
        return { gameOver: false };
    }
    
    endGame(result) {
        this.gameActive = false;
        this.clearTimer();
        
        const gameTime = Date.now() - this.gameStartTime;
        this.stats.totalGames++;
        
        if (result.winner) {
            this.highlightWinningCells(result.winningCombination);
            this.updateScores(result.winner);
            this.stats.wins[result.winner]++;
            
            if (!this.stats.fastestWin || gameTime < this.stats.fastestWin) {
                this.stats.fastestWin = gameTime;
            }
            
            this.showGameStatus(`${this.getPlayerName(result.winner)} Wins! 🎉`);
            this.particleSystem.celebrate();
        } else {
            this.updateScores('draw');
            this.stats.draws++;
            this.showGameStatus("It's a Draw! 🤝");
        }
        
        this.checkAchievements(result);
        this.saveData();
        document.getElementById('game-board').classList.add('game-over');
    }
    
    getPlayerName(player) {
        return this.gameMode === 'ai' && player === 'O' ? 'Computer' : this.players[player].name;
    }
    
    highlightWinningCells(combination) {
        combination.forEach(index => {
            const cell = document.querySelector(`[data-index="${index}"]`);
            cell.classList.add('winning');
        });
    }
    
    updateScores(result) {
        if (result === 'X') {
            this.scores.x++;
        } else if (result === 'O') {
            this.scores.o++;
        } else {
            this.scores.draws++;
        }
        
        this.saveScores();
        this.displayScores();
    }
    
    switchPlayer() {
        this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
    }
    
    setGameMode(mode) {
        this.gameMode = mode;
        
        // Update UI
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        if (mode === 'pvp') {
            document.getElementById('pvp-mode').classList.add('active');
            document.getElementById('difficulty-selector').style.display = 'none';
            document.getElementById('player-o-label').textContent = 'Player O';
        } else {
            document.getElementById('ai-mode').classList.add('active');
            document.getElementById('difficulty-selector').style.display = 'flex';
            document.getElementById('player-o-label').textContent = 'Computer';
        }
        
        this.restartGame();
    }
    
    restartGame() {
        this.board = Array(this.boardSize * this.boardSize).fill('');
        this.currentPlayer = 'X';
        this.gameActive = true;
        this.moveHistory = [];
        this.gameStartTime = Date.now();
        this.clearTimer();
        
        // Clear board
        document.querySelectorAll('.cell').forEach(cell => {
            cell.textContent = '';
            cell.classList.remove('filled', 'x', 'o', 'winning', 'hint');
        });
        
        document.getElementById('game-board').classList.remove('game-over');
        this.updateDisplay();
        this.updateMoveHistory();
        
        if (this.isSpeedMode) {
            this.startTimer();
        }
    }
    
    resetScores() {
        this.scores = { x: 0, o: 0, draws: 0 };
        this.updateScoreboard();
        this.saveData();
    }
    
    
    updateDisplay() {
        const currentPlayerName = this.getPlayerName(this.currentPlayer);
        const currentPlayerAvatar = this.players[this.currentPlayer].avatar;
        
        document.getElementById('current-player-text').textContent = `${currentPlayerName}'s Turn`;
        document.getElementById('current-player-avatar').textContent = currentPlayerAvatar;
        document.getElementById('game-status').textContent = '';
    }
    
    updateScoreboard() {
        document.getElementById('score-x').textContent = this.scores.x;
        document.getElementById('score-o').textContent = this.scores.o;
        document.getElementById('score-draws').textContent = this.scores.draws;
        
        document.querySelector('.scoreboard .score-item:first-child .score-label').textContent = this.players.X.name;
        document.getElementById('player-o-label').textContent = this.getPlayerName('O');
    }
    
    showGameStatus(message) {
        document.getElementById('game-status').textContent = message;
        document.getElementById('current-player-text').textContent = 'Game Over';
    }
    
    displayScores() {
        document.getElementById('score-x').textContent = this.scores.x;
        document.getElementById('score-o').textContent = this.scores.o;
        document.getElementById('score-draws').textContent = this.scores.draws;
    }
    
    saveScores() {
        localStorage.setItem('ticTacToeScores', JSON.stringify(this.scores));
    }
    
    loadScores() {
        const savedScores = localStorage.getItem('ticTacToeScores');
        if (savedScores) {
            this.scores = JSON.parse(savedScores);
        }
        this.displayScores();
    }
    
    initializeTheme() {
        const savedTheme = localStorage.getItem('ticTacToeTheme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        this.updateThemeButton(savedTheme);
    }
    
    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('ticTacToeTheme', newTheme);
        this.updateThemeButton(newTheme);
    }
    
    updateThemeButton(theme) {
        const themeBtn = document.getElementById('theme-btn');
        themeBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
}

// Particle System for celebrations
class ParticleSystem {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.particles = [];
        this.animationId = null;
    }
    
    init() {
        this.canvas = document.getElementById('particles-canvas');
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        
        window.addEventListener('resize', () => this.resizeCanvas());
    }
    
    resizeCanvas() {
        if (!this.canvas) return;
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    celebrate() {
        if (!this.ctx) return;
        
        // Create celebration particles
        for (let i = 0; i < 50; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                life: 1,
                decay: Math.random() * 0.02 + 0.01,
                size: Math.random() * 8 + 2,
                color: `hsl(${Math.random() * 60 + 300}, 70%, 60%)`
            });
        }
        
        this.animate();
    }
    
    animate() {
        if (!this.ctx) return;
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.particles = this.particles.filter(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life -= particle.decay;
            particle.vy += 0.1; // gravity
            
            this.ctx.save();
            this.ctx.globalAlpha = particle.life;
            this.ctx.fillStyle = particle.color;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
            
            return particle.life > 0;
        });
        
        if (this.particles.length > 0) {
            this.animationId = requestAnimationFrame(() => this.animate());
        }
    }
}

// Initialize the game when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TicTacToe();
});

// Add some fun sound effects (optional - using Web Audio API)
class SoundEffects {
    constructor() {
        this.audioContext = null;
        this.initAudio();
    }
    
    initAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }
    
    playTone(frequency, duration, type = 'sine') {
        if (!this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
        oscillator.type = type;
        
        gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }
    
    playMoveSound() {
        this.playTone(800, 0.1);
    }
    
    playWinSound() {
        this.playTone(523.25, 0.2); // C5
        setTimeout(() => this.playTone(659.25, 0.2), 100); // E5
        setTimeout(() => this.playTone(783.99, 0.3), 200); // G5
    }
    
    playDrawSound() {
        this.playTone(400, 0.5, 'triangle');
    }
}

// Optional: Add sound effects to the game
const soundEffects = new SoundEffects();

// Add event listeners for sound effects
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('game-board').addEventListener('click', (e) => {
        if (e.target.classList.contains('cell') && !e.target.classList.contains('filled')) {
            soundEffects.playMoveSound();
        }
    });
});
