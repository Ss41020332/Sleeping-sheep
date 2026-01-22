class SheepCounter {
    constructor() {
        this.currentNumber = 1;
        this.maxSheep = 16;  // 固定16隻
        this.isGameWon = false;
        this.isMuted = false;
        this.audioCtx = null;
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.playBGM();
        this.generateNewBatch(); // 生成第一批16隻綿羊
    }
    
    setupEventListeners() {
        document.getElementById('gameArea').addEventListener('click', (e) => {
            if (e.target.classList.contains('sheep')) {
                this.handleSheepClick(e.target);
            }
        });
        
        document.getElementById('restart-btn').addEventListener('click', () => {
            this.restartGame();
        });
        
        document.getElementById('mute-btn').addEventListener('click', () => {
            this.toggleMute();
        });
    }
    
    // 核心：隨機打亂位置生成16隻綿羊
    generateNewBatch() {
        let sheepContainer = document.querySelector('.sheep-container');
        
        // 確保容器存在
        if (!sheepContainer) {
            sheepContainer = this.createSheepContainer();
        }
        
        // 清空舊綿羊
        sheepContainer.innerHTML = '';
        
        // 生成數字陣列：保證包含目標數字 + 15個隨機數字
        const numbers = [this.currentNumber]; // 先加入目標數字
        
        // 填滿15個隨機數字
        while (numbers.length < this.maxSheep) {
            const randomNum = Math.floor(Math.random() * 100) + 1;
            if (!numbers.includes(randomNum)) { // 避免重複
                numbers.push(randomNum);
            }
        }
        
        // 🎯 關鍵：完全隨機打亂陣列，讓目標數字隨機位置
        for (let i = numbers.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
        }
        
        // 依序生成（位置已隨機）
        numbers.forEach((number, index) => {
            setTimeout(() => {
                this.spawnSheep(number, sheepContainer);
            }, index * 80); // 微小延遲增加入場效果
        });
    }
    
    createSheepContainer() {
        const gameArea = document.getElementById('gameArea');
        const sheepContainer = document.createElement('div');
        sheepContainer.className = 'sheep-container';
        gameArea.appendChild(sheepContainer);
        return sheepContainer;
    }
    
    spawnSheep(number, container) {
        const sheep = document.createElement('div');
        sheep.className = 'sheep entering';
        sheep.textContent = number;
        sheep.dataset.number = number.toString();
        
        container.appendChild(sheep);
        
        setTimeout(() => {
            sheep.classList.remove('entering');
            sheep.classList.add('float');
        }, 400);
    }
    
    handleSheepClick(sheep) {
        const number = parseInt(sheep.dataset.number);
        
        if (number === this.currentNumber) {
            sheep.classList.remove('float');
            sheep.classList.add('correct');
            
            this.currentNumber++;
            
            if (this.currentNumber > 100) {
                this.showWinMessage();
                return;
            }
            
            this.updateProgress();
            
            // 0.7秒後刷新新一批16隻
            setTimeout(() => {
                this.generateNewBatch();
            }, 700);
            
        } else {
            sheep.classList.add('clicked');
            setTimeout(() => {
                sheep.classList.remove('clicked');
            }, 500);
        }
    }
    
    updateProgress() {
        document.getElementById('current-count').textContent = this.currentNumber;
    }
    
    showWinMessage() {
        document.getElementById('winMessage').style.display = 'block';
        this.stopBGM();
    }
    
    restartGame() {
        this.currentNumber = 1;
        this.isGameWon = false;
        
        document.getElementById('winMessage').style.display = 'none';
        const oldContainer = document.querySelector('.sheep-container');
        if (oldContainer) {
            oldContainer.remove();
        }
        
        this.updateProgress();
        this.generateNewBatch();
        
        if (!this.isMuted) {
            this.playBGM();
        }
    }
    
    playBGM() {
        try {
            if (this.audioCtx) {
                this.audioCtx.close();
            }
            this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = this.audioCtx.createOscillator();
            const gainNode = this.audioCtx.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioCtx.destination);
            
            gainNode.gain.setValueAtTime(0, this.audioCtx.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.06, this.audioCtx.currentTime + 1);
            
            oscillator.frequency.setValueAtTime(261.63, this.audioCtx.currentTime);
            oscillator.start();
            
        } catch(e) {
            console.log('音效需要用戶互動啟動');
        }
    }
    
    stopBGM() {
        if (this.audioCtx) {
            this.audioCtx.close();
            this.audioCtx = null;
        }
    }
    
    toggleMute() {
        this.isMuted = !this.isMuted;
        document.getElementById('mute-btn').textContent = this.isMuted ? '🔇' : '🔊';
    }
}

let game;
document.addEventListener('DOMContentLoaded', () => {
    game = new SheepCounter();
});
