// Game Configuration
const CONFIG = {
    PARTICLES_PER_TYPE: 30,
    PARTICLE_RADIUS: 8,
    CANVAS_SIZE: 600,
    BOUNDARY_MARGIN: 20,
    SPEED_RANGE: { min: 2.7, max: 5.0 },
    COLLISION_DISTANCE: 16,
    CHECK_INTERVAL: 100, // ms for checking win condition
};

// Game State
let gameState = {
    selectedElement: null,
    particles: [],
    gameRunning: false,
    gameStartTime: 0,
    lastCheckTime: 0,
    speedMultiplier: 1,
};

const elementIcons = {
    leaf: '🍃',
    fire: '🔥',
    water: '💧',
};

const elementColors = {
    leaf: '#3e8d41',
    fire: '#da3f3f',
    water: '#2080cf',
};

// Elements interaction rules: if A contacts B, what does A become?
const interactions = {
    leaf: { fire: 'fire', leaf: 'leaf', water: 'leaf' },  // water turns to leaf
    fire: { water: 'water', fire: 'fire', leaf: 'fire' },  // fire turns to water, leaf turns to fire
    water: { leaf: 'leaf', water: 'water', fire: 'water' }, // leaf turns to leaf
};

function getRandomSpeed() {
    return CONFIG.SPEED_RANGE.min + Math.random() * (CONFIG.SPEED_RANGE.max - CONFIG.SPEED_RANGE.min);
}

// Particle Class
class Particle {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.createdAt = Date.now();
        this.randomVelocitySet = false;
        this.initializeVelocity();
    }

    initializeVelocity() {
        const speed = getRandomSpeed();
        if (this.type === 'water') {
            this.vx = 0;
            this.vy = -speed;
        } else {
            const angle = Math.random() * Math.PI * 2;
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;
            this.randomVelocitySet = true;
        }
    }

    setRandomVelocity() {
        const speed = getRandomSpeed();
        const angle = Math.random() * Math.PI * 2;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.randomVelocitySet = true;
    }

    update() {
        if (this.type === 'water' && !this.randomVelocitySet) {
            const now = Date.now();
            if (now - gameState.gameStartTime >= 200) {
                this.setRandomVelocity();
            }
        } else if (this.type !== 'water' && !this.randomVelocitySet) {
            this.setRandomVelocity();
        }
        this.x += this.vx * gameState.speedMultiplier;
        this.y += this.vy * gameState.speedMultiplier;

        // Bounce off wall
        const minX = CONFIG.BOUNDARY_MARGIN + CONFIG.PARTICLE_RADIUS;
        const maxX = CONFIG.CANVAS_SIZE - CONFIG.BOUNDARY_MARGIN - CONFIG.PARTICLE_RADIUS;
        const minY = CONFIG.BOUNDARY_MARGIN + CONFIG.PARTICLE_RADIUS;
        const maxY = CONFIG.CANVAS_SIZE - CONFIG.BOUNDARY_MARGIN - CONFIG.PARTICLE_RADIUS;

        if (this.x < minX || this.x > maxX) this.vx *= -1;
        if (this.y < minY || this.y > maxY) this.vy *= -1;

        this.x = Math.max(minX, Math.min(maxX, this.x));
        this.y = Math.max(minY, Math.min(maxY, this.y));
    }

    draw(ctx) {
        ctx.font = `${CONFIG.PARTICLE_RADIUS * 2}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fff';
        ctx.fillText(elementIcons[this.type], this.x, this.y + 1);
    }

    distanceTo(other) {
        const dx = this.x - other.x;
        const dy = this.y - other.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
}

// Initialize game
function initializeGame() {
    gameState.particles = [];
    gameState.gameRunning = true;
    gameState.gameStartTime = Date.now();
    gameState.speedMultiplier = 1;
    
    const fastForwardBtn = document.getElementById('fastForwardBtn');
    fastForwardBtn.classList.remove('active');
    fastForwardBtn.textContent = '⏩ 2x Speed';

    const positions = getInitialPositions();
    const types = ['leaf', 'fire', 'water'];

    types.forEach((type, idx) => {
        const pos = positions[idx];
        for (let i = 0; i < CONFIG.PARTICLES_PER_TYPE; i++) {
            const angle = (Math.random() * Math.PI * 2);
            const distance = Math.random() * 20;
            const x = pos.x + Math.cos(angle) * distance;
            const y = pos.y + Math.sin(angle) * distance;
            gameState.particles.push(new Particle(x, y, type));
        }
    });
}

function getInitialPositions() {
    const margin = 50;
    return [
        { x: margin, y: margin },                                    // top-left
        { x: CONFIG.CANVAS_SIZE - margin, y: margin },               // top-right
        { x: CONFIG.CANVAS_SIZE / 2, y: CONFIG.CANVAS_SIZE - margin }, // bottom-center
    ];
}

function updateGame() {
    gameState.particles.forEach(p => p.update());
    checkCollisions();
    updateStats(getCurrentCounts());
    checkWinCondition();
}

function getCurrentCounts() {
    const counts = { leaf: 0, fire: 0, water: 0 };
    gameState.particles.forEach(p => counts[p.type]++);
    return counts;
}

function checkCollisions() {
    for (let i = 0; i < gameState.particles.length; i++) {
        for (let j = i + 1; j < gameState.particles.length; j++) {
            const p1 = gameState.particles[i];
            const p2 = gameState.particles[j];

            if (p1.distanceTo(p2) < CONFIG.COLLISION_DISTANCE) {
                // Apply interaction rules to both particles
                if (p1.type !== p2.type) {
                    const newType1 = interactions[p1.type][p2.type];
                    const newType2 = interactions[p2.type][p1.type];
                    p1.type = newType1;
                    p2.type = newType2;
                }
            }
        }
    }
}

function checkWinCondition() {
    const now = Date.now();
    if (now - gameState.lastCheckTime < CONFIG.CHECK_INTERVAL) return;

    gameState.lastCheckTime = now;

    const counts = { leaf: 0, fire: 0, water: 0 };
    gameState.particles.forEach(p => counts[p.type]++);

    updateStats(counts);

    let aliveTypes = Object.keys(counts).filter(type => counts[type] > 0).length;

    if (aliveTypes === 1) {
        gameState.gameRunning = false;
        const winner = Object.keys(counts).find(type => counts[type] > 0);
        endGame(winner);
    }
}

function updateStats(counts) {
    document.getElementById('leafCount').textContent = counts.leaf;
    document.getElementById('fireCount').textContent = counts.fire;
    document.getElementById('waterCount').textContent = counts.water;
}

function drawGame(ctx) {
    ctx.fillStyle = '#04000e';
    ctx.fillRect(0, 0, CONFIG.CANVAS_SIZE, CONFIG.CANVAS_SIZE);

    // Draw boundary
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 3;
    ctx.strokeRect(CONFIG.BOUNDARY_MARGIN, CONFIG.BOUNDARY_MARGIN,
        CONFIG.CANVAS_SIZE - 2 * CONFIG.BOUNDARY_MARGIN,
        CONFIG.CANVAS_SIZE - 2 * CONFIG.BOUNDARY_MARGIN);

    gameState.particles.forEach(p => p.draw(ctx));
}

function gameLoop() {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');

    drawGame(ctx);

    if (gameState.gameRunning) {
        updateGame();
        requestAnimationFrame(gameLoop);
    }
}

function endGame(winner) {
    const isWin = winner === gameState.selectedElement;
    const resultBox = document.getElementById('resultBox');

    if (isWin) {
        resultBox.className = 'result-box win';
        resultBox.innerHTML = `
            <div class="result-message">🎉 YOU WIN! 🎉</div>
            <div>The winning element is ${elementIcons[winner]}</div>
            <div>You picked ${elementIcons[gameState.selectedElement]} and won!</div>
        `;
    } else {
        resultBox.className = 'result-box lose';
        resultBox.innerHTML = `
            <div class="result-message">Game Over!</div>
            <div>The winning element was ${elementIcons[winner]}</div>
            <div>You picked ${elementIcons[gameState.selectedElement]} :(</div>
        `;
    }

    document.getElementById('gameScreen').style.display = 'none';
    document.getElementById('resultScreen').style.display = 'flex';
}

// Event Listeners
document.querySelectorAll('.element-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.element-btn').forEach(b => b.classList.remove('selected'));
        this.classList.add('selected');
        gameState.selectedElement = this.dataset.element;
        document.getElementById('startBtn').disabled = false;
    });
});

document.getElementById('startBtn').addEventListener('click', function() {
    document.getElementById('playerChoice').textContent = elementIcons[gameState.selectedElement];
    document.getElementById('selectionScreen').style.display = 'none';
    document.getElementById('gameScreen').style.display = 'flex';
    initializeGame();
    gameLoop();
});

document.getElementById('playAgainBtn').addEventListener('click', function() {
    document.getElementById('resultScreen').style.display = 'none';
    document.getElementById('gameScreen').style.display = 'flex';
    document.getElementById('leafCount').textContent = '0';
    document.getElementById('fireCount').textContent = '0';
    document.getElementById('waterCount').textContent = '0';
    initializeGame();
    gameLoop();
});

document.getElementById('changeElementBtn').addEventListener('click', function() {
    document.querySelectorAll('.element-btn').forEach(b => b.classList.remove('selected'));
    document.getElementById('startBtn').disabled = true;
    gameState.selectedElement = null;
    document.getElementById('resultScreen').style.display = 'none';
    document.getElementById('selectionScreen').style.display = 'flex';
});

document.getElementById('fastForwardBtn').addEventListener('click', function() {
    gameState.speedMultiplier = gameState.speedMultiplier === 1 ? 2 : 1;
    this.classList.toggle('active');
    this.textContent = gameState.speedMultiplier === 2 ? '⏩ 1x Speed' : '⏩ 2x Speed';
});
