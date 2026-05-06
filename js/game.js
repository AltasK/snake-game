import Snake from './snake.js';
import Food from './food.js';
import SoundManager from './sound.js';

class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.gridSize = 20;
        this.score = 0;
        this.highScore = parseInt(localStorage.getItem('snakeHighScore')) || 0;
        this.level = 1;
        this.baseSpeed = 250;
        this.backgroundImage = localStorage.getItem('snakeBackground') || null;
        this.currentSpeed = this.baseSpeed;
        this.state = 'idle';
        this.animationId = null;
        this.lastUpdate = 0;

        this.snake = new Snake(this.canvas.width, this.canvas.height, this.gridSize);
        this.food = new Food(this.canvas.width, this.canvas.height, this.gridSize);
        this.sound = new SoundManager();

        this.ui = {
            score: document.getElementById('score'),
            highScore: document.getElementById('high-score'),
            level: document.getElementById('level'),
            startBtn: document.getElementById('start-btn'),
            pauseBtn: document.getElementById('pause-btn'),
            restartBtn: document.getElementById('restart-btn'),
            muteBtn: document.getElementById('mute-btn'),
            bgmSelect: document.getElementById('bgm-select'),
            bgBtn: document.getElementById('bg-btn'),
            bgInput: document.getElementById('bg-input'),
            resetBgBtn: document.getElementById('reset-bg-btn'),
            modal: document.getElementById('game-over-modal'),
            modalScore: document.getElementById('modal-score'),
            nameForm: document.getElementById('name-form'),
            nameInput: document.getElementById('player-name'),
            nameList: document.getElementById('name-list'),
            leaderboardList: document.getElementById('leaderboard-list')
        };

        this.ui.highScore.textContent = this.highScore;
        this.ui.bgmSelect.value = this.sound.getCurrentBGMIndex();
        this.loadBackground();
        this.loadLeaderboard();
        this.bindEvents();
        this.drawIdle();
    }

    bindEvents() {
        document.addEventListener('keydown', (e) => this.handleKeydown(e));
        this.ui.startBtn.addEventListener('click', () => this.start());
        this.ui.pauseBtn.addEventListener('click', () => this.togglePause());
        this.ui.restartBtn.addEventListener('click', () => this.restart());
        this.ui.muteBtn.addEventListener('click', () => this.toggleMute());
        this.ui.bgmSelect.addEventListener('change', (e) => this.changeBGM(e));
        this.ui.bgBtn.addEventListener('click', () => this.ui.bgInput.click());
        this.ui.bgInput.addEventListener('change', (e) => this.handleBackgroundUpload(e));
        this.ui.resetBgBtn.addEventListener('click', () => this.resetBackground());
        this.ui.nameForm.addEventListener('submit', (e) => this.handleSubmitScore(e));
    }

    handleKeydown(e) {
        const key = e.key.toLowerCase();
        const directions = {
            'arrowup': { x: 0, y: -this.gridSize },
            'arrowdown': { x: 0, y: this.gridSize },
            'arrowleft': { x: -this.gridSize, y: 0 },
            'arrowright': { x: this.gridSize, y: 0 },
            'w': { x: 0, y: -this.gridSize },
            's': { x: 0, y: this.gridSize },
            'a': { x: -this.gridSize, y: 0 },
            'd': { x: this.gridSize, y: 0 }
        };

        if (directions[key]) {
            e.preventDefault();
            if (this.state === 'playing') {
                this.snake.changeDirection(directions[key]);
            }
        }

        if (key === ' ') {
            e.preventDefault();
            if (this.state === 'idle' || this.state === 'gameover') {
                this.start();
            } else if (this.state === 'playing' || this.state === 'paused') {
                this.togglePause();
            }
        }

        if (key === 'r') {
            e.preventDefault();
            this.restart();
        }

        if (key === 'm') {
            e.preventDefault();
            this.toggleMute();
        }
    }

    drawIdle() {
        this.drawBackground();
        this.ctx.fillStyle = '#fff';
        this.ctx.font = 'bold 30px sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('点击「开始游戏」', this.canvas.width / 2, this.canvas.height / 2);
    }

    start() {
        if (this.state === 'idle' || this.state === 'gameover') {
            this.sound.init();
            this.sound.playBGMLoop();
            this.reset();
            this.state = 'playing';
            this.ui.startBtn.disabled = true;
            this.ui.pauseBtn.disabled = false;
            this.lastUpdate = performance.now();
            this.gameLoop(this.lastUpdate);
        }
    }

    reset() {
        this.snake.reset();
        this.food.spawn(this.snake.body);
        this.score = 0;
        this.level = 1;
        this.currentSpeed = this.baseSpeed;
        this.updateUI();
    }

    restart() {
        this.sound.stopBGM();
        this.state = 'idle';
        this.ui.startBtn.disabled = false;
        this.ui.pauseBtn.disabled = true;
        this.ui.pauseBtn.textContent = '暂停';
        this.drawIdle();
    }

    togglePause() {
        if (this.state === 'playing') {
            this.state = 'paused';
            this.ui.pauseBtn.textContent = '继续';
            if (this.animationId) {
                cancelAnimationFrame(this.animationId);
            }
            this.drawPaused();
        } else if (this.state === 'paused') {
            this.state = 'playing';
            this.ui.pauseBtn.textContent = '暂停';
            this.lastUpdate = performance.now();
            this.gameLoop(this.lastUpdate);
        }
    }

    toggleMute() {
        const muted = this.sound.toggleMute();
        this.ui.muteBtn.textContent = muted ? '取消静音' : '静音';
    }

    changeBGM(e) {
        const index = parseInt(e.target.value);
        this.sound.setBGMIndex(index);
        if (this.state === 'playing') {
            this.sound.playBGMLoop();
        }
    }

    drawPaused() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.fillStyle = '#fff';
        this.ctx.font = 'bold 40px sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('已暂停', this.canvas.width / 2, this.canvas.height / 2);
    }

    gameLoop(timestamp) {
        if (this.state !== 'playing') return;

        this.animationId = requestAnimationFrame((t) => this.gameLoop(t));

        if (timestamp - this.lastUpdate < this.currentSpeed) return;
        this.lastUpdate = timestamp;

        this.update();
        this.draw();
    }

    update() {
        this.snake.move();

        if (this.snake.checkWallCollision() || this.snake.checkSelfCollision()) {
            this.gameOver();
            return;
        }

        if (this.food.checkCollision(this.snake.body[0])) {
            this.score += 10 * this.level;
            this.snake.grow();
            this.sound.playEat();

            if (this.score % 100 === 0) {
                this.level++;
                this.currentSpeed = Math.max(100, this.baseSpeed - (this.level - 1) * 10);
                this.sound.playLevelUp();
            }

            this.food.spawn(this.snake.body);
            this.updateUI();
        } else {
            this.snake.shrink();
        }
    }

    draw() {
        this.drawBackground();
        this.drawGrid();
        this.food.draw(this.ctx);
        this.snake.draw(this.ctx);
    }

    drawGrid() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
        this.ctx.lineWidth = 1;
        for (let x = 0; x <= this.canvas.width; x += this.gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        for (let y = 0; y <= this.canvas.height; y += this.gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
    }

    loadBackground() {
        if (this.backgroundImage) {
            this.bgImg = new Image();
            this.bgImg.src = this.backgroundImage;
        }
    }

    drawBackground() {
        if (this.bgImg && this.bgImg.complete) {
            this.ctx.drawImage(this.bgImg, 0, 0, this.canvas.width, this.canvas.height);
        } else {
            this.ctx.fillStyle = '#0a0a1a';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }

    handleBackgroundUpload(e) {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            this.backgroundImage = event.target.result;
            localStorage.setItem('snakeBackground', this.backgroundImage);
            this.bgImg = new Image();
            this.bgImg.src = this.backgroundImage;
            this.bgImg.onload = () => {
                if (this.state === 'idle') this.drawIdle();
            };
        };
        reader.readAsDataURL(file);
    }

    resetBackground() {
        localStorage.removeItem('snakeBackground');
        this.backgroundImage = null;
        this.bgImg = null;
        if (this.state === 'idle') this.drawIdle();
    }

    updateUI() {
        this.ui.score.textContent = this.score;
        this.ui.level.textContent = this.level;
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.ui.highScore.textContent = this.highScore;
            localStorage.setItem('snakeHighScore', this.highScore);
        }
    }

    loadLeaderboard() {
        this.leaderboard = JSON.parse(localStorage.getItem('snakeLeaderboard')) || [];
        this.renderLeaderboard();
        this.updateNameDatalist();
    }

    renderLeaderboard() {
        const sorted = this.leaderboard.sort((a, b) => b.score - a.score).slice(0, 10);
        if (sorted.length === 0) {
            this.ui.leaderboardList.innerHTML = '<li>暂无记录</li>';
            return;
        }
        this.ui.leaderboardList.innerHTML = sorted.map((entry, i) => {
            const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`;
            return `<li class="leaderboard-entry"><span class="rank">${medal}</span><span class="name">${entry.name}</span><span class="score">${entry.score}</span></li>`;
        }).join('');
    }

    updateNameDatalist() {
        const names = [...new Set(this.leaderboard.map(entry => entry.name))];
        this.ui.nameList.innerHTML = names.map(name => `<option value="${name}">`).join('');
    }

    handleSubmitScore(e) {
        e.preventDefault();
        const name = this.ui.nameInput.value.trim() || '匿名玩家';
        this.leaderboard.push({ name, score: this.score, date: new Date().toISOString() });
        localStorage.setItem('snakeLeaderboard', JSON.stringify(this.leaderboard));
        this.renderLeaderboard();
        this.updateNameDatalist();
        this.ui.modal.classList.add('hidden');
        this.state = 'idle';
        this.ui.startBtn.disabled = false;
        this.ui.pauseBtn.disabled = true;
        this.ui.pauseBtn.textContent = '暂停';
        this.ui.nameInput.value = '';
        this.drawIdle();
    }

    gameOver() {
        this.state = 'gameover';
        this.sound.playGameOver();
        this.sound.stopBGM();
        this.ui.startBtn.disabled = false;
        this.ui.pauseBtn.disabled = true;

        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.fillStyle = '#f5576c';
        this.ctx.font = 'bold 40px sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('游戏结束', this.canvas.width / 2, this.canvas.height / 2 - 20);
        this.ctx.fillStyle = '#fff';
        this.ctx.font = '24px sans-serif';
        this.ctx.fillText(`得分: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2 + 20);

        this.ui.modalScore.textContent = this.score;
        this.ui.modal.classList.remove('hidden');
        this.ui.nameInput.focus();
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new Game();
});
