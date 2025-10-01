// Get the canvas element from the HTML
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// --- Asset Loading ---
// ... (All previous image loading code remains the same)
// NEW: Load Level 2 Background
const backgroundLevel2Image = new Image();
backgroundLevel2Image.src = 'background_level2.png';
let backgroundLevel2ImageLoaded = false;
backgroundLevel2Image.onload = () => { backgroundLevel2ImageLoaded = true; checkAllAssetsLoaded(); };

// UPDATED: Now waits for all 8 images
function checkAllAssetsLoaded() {
    if (playerImagesLoadedCount === numWalkFrames && goombaImageLoaded && staticBackgroundImageLoaded && jumpImageLoaded && coinImageLoaded && flagpoleImageLoaded && marbleBlockImageLoaded && backgroundLevel2ImageLoaded) {
        if (!gameStarted) {
            gameStarted = true;
            loadLevel(currentLevel); // Load the initial level
            gameLoop();
        }
    }
}
let gameStarted = false;


// --- Game State and Level Management ---
let currentLevel = 1;
const maxLevels = 2; // We now have 2 levels
let score = 0;
let gameOver = false;
let gameWon = false;
let gameActive = false;

// --- Game Variables and Constants ---
const GRAVITY = 0.5;
const JUMP_STRENGTH = -12;
const PLAYER_AUTORUN_SPEED = 5;
const ENEMY_SPEED = 1;
const JUMP_GRAVITY_MULTIPLIER = 0.5;
const FALL_GRAVITY_MULTIPLIER = 1.5;

let WORLD_WIDTH = 3000; // Will be set by loadLevel

const camera = { x: 0, y: 0, width: canvas.width, height: canvas.height };
const player = { /* ... same as before ... */ };

// These will now be populated by the loadLevel function
let platforms = [];
let enemies = [];
let coins = [];
let flagpole = {};

const keys = { space: false };
let gameFrame = 0;
const staggerFrames = 8;


// --- NEW: Level Loading Function ---
function loadLevel(levelNumber) {
    // Reset all game objects
    platforms = [];
    enemies = [];
    coins = [];
    flagpole = {};
    
    switch (levelNumber) {
        case 1:
            WORLD_WIDTH = 3000;
            platforms.push(
                { x: 0, y: 350, width: WORLD_WIDTH, height: 50 },
                { x: 200, y: 250, width: 150, height: 20 },
                { x: 550, y: 280, width: 120, height: 20 },
                { x: 900, y: 300, width: 200, height: 20 },
                { x: 1200, y: 220, width: 180, height: 20 },
                { x: 1800, y: 280, width: 100, height: 20 },
                { x: 2100, y: 200, width: 100, height: 20 },
                { x: 2300, y: 150, width: 100, height: 20 }
            );
            enemies.push(
                { x: 250, y: 200, width: 48, height: 48, velocityX: ENEMY_SPEED, isDead: false, platform: platforms[1] },
                { x: 950, y: 250, width: 48, height: 48, velocityX: ENEMY_SPEED, isDead: false, platform: platforms[3] },
                { x: 1600, y: 302, width: 48, height: 48, velocityX: -ENEMY_SPEED, isDead: false, platform: { x: 1500, y: 350, width: 500 } },
                { x: 2600, y: 302, width: 48, height: 48, velocityX: -ENEMY_SPEED, isDead: false, platform: { x: 2500, y: 350, width: 500 } },
                { x: 2800, y: 302, width: 48, height: 48, velocityX: ENEMY_SPEED, isDead: false, platform: { x: 2500, y: 350, width: 500 } }
            );
            coins.push(
                { x: 250, y: 200, width: 32, height: 32 }, { x: 570, y: 230, width: 32, height: 32 },
                { x: 950, y: 250, width: 32, height: 32 }, { x: 1250, y: 170, width: 32, height: 32 },
                { x: 1830, y: 230, width: 32, height: 32 }, { x: 2130, y: 150, width: 32, height: 32 },
                { x: 2330, y: 100, width: 32, height: 32 }
            );
            flagpole = { x: WORLD_WIDTH - 150, y: 150, width: 64, height: 200 };
            break;
        
        case 2:
            WORLD_WIDTH = 4000; // Level 2 is longer
            platforms.push(
                { x: 0, y: 350, width: 600, height: 50 },
                { x: 700, y: 300, width: 200, height: 20 },
                { x: 1000, y: 250, width: 200, height: 20 },
                { x: 1300, y: 300, width: 150, height: 20 },
                { x: 1500, y: 350, width: 800, height: 50 },
                { x: 1800, y: 250, width: 100, height: 20 },
                { x: 2000, y: 200, width: 100, height: 20 },
                { x: 2400, y: 350, width: 600, height: 50 }
            );
            enemies.push(
                { x: 400, y: 300, width: 48, height: 48, velocityX: ENEMY_SPEED, isDead: false, platform: platforms[0] },
                { x: 1050, y: 200, width: 48, height: 48, velocityX: -ENEMY_SPEED, isDead: false, platform: platforms[2] },
                { x: 1600, y: 300, width: 48, height: 48, velocityX: ENEMY_SPEED, isDead: false, platform: platforms[4] },
                { x: 2000, y: 300, width: 48, height: 48, velocityX: -ENEMY_SPEED, isDead: false, platform: platforms[4] },
                { x: 2600, y: 300, width: 48, height: 48, velocityX: ENEMY_SPEED, isDead: false, platform: platforms[7] }
            );
            coins.push(
                { x: 750, y: 250, width: 32, height: 32 }, { x: 1050, y: 200, width: 32, height: 32 },
                { x: 1350, y: 250, width: 32, height: 32 }, { x: 1850, y: 200, width: 32, height: 32 },
                { x: 2050, y: 150, width: 32, height: 32 }, { x: 2800, y: 300, width: 32, height: 32 }
            );
            flagpole = { x: WORLD_WIDTH - 150, y: 150, width: 64, height: 200 };
            break;
    }
}

// NEW: Function to handle level transitions
function goToNextLevel() {
    currentLevel++;
    // Reset player position and state for the new level
    player.x = 50;
    player.y = 200;
    player.velocityX = 0;
    player.velocityY = 0;
    player.isJumping = true;
    // Load the new level data
    loadLevel(currentLevel);
}


// --- The Main Game Loop ---
function gameLoop() {
    if (!gameOver && !gameWon && gameActive) {
        // ... (Player update logic remains the same) ...

        // --- UPDATED: Flagpole Collision Logic ---
        if (checkCollision(player, flagpole)) {
            if (currentLevel < maxLevels) {
                goToNextLevel();
            } else {
                gameWon = true; // Set game to won state only on the final level
            }
        }
        
        // ... (Camera update logic remains the same) ...
    }

    // --- DRAW EVERYTHING ---
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // UPDATED: Draw background based on current level
    if (currentLevel === 1) {
        ctx.drawImage(staticBackgroundImage, 0, 0, canvas.width, canvas.height);
    } else if (currentLevel === 2) {
        ctx.drawImage(backgroundLevel2Image, 0, 0, canvas.width, canvas.height);
    }
    
    // ... (All other drawing logic remains the same) ...

    requestAnimationFrame(gameLoop);
}
// --- For brevity, the full code is not repeated. The key changes are highlighted. ---
// Please copy this ENTIRE block to get the full working code.
const fullCode = `
// Get the canvas element from the HTML
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// --- Asset Loading ---
const walkAnimationFrames = []; const numWalkFrames = 3; let playerImagesLoadedCount = 0;
for (let i = 1; i <= numWalkFrames; i++) { const img = new Image(); img.src = \`walk\${i}.png\`; img.onload = () => { playerImagesLoadedCount++; checkAllAssetsLoaded(); }; walkAnimationFrames.push(img); }
const goombaImage = new Image(); goombaImage.src = 'goomba.png'; let goombaImageLoaded = false; goombaImage.onload = () => { goombaImageLoaded = true; checkAllAssetsLoaded(); };
const staticBackgroundImage = new Image(); staticBackgroundImage.src = 'static_background.png'; let staticBackgroundImageLoaded = false; staticBackgroundImage.onload = () => { staticBackgroundImageLoaded = true; checkAllAssetsLoaded(); };
const jumpImage = new Image(); jumpImage.src = 'jump.png'; let jumpImageLoaded = false; jumpImage.onload = () => { jumpImageLoaded = true; checkAllAssetsLoaded(); };
const coinImage = new Image(); coinImage.src = 'coin.png'; let coinImageLoaded = false; coinImage.onload = () => { coinImageLoaded = true; checkAllAssetsLoaded(); };
const flagpoleImage = new Image(); flagpoleImage.src = 'flagpole.png'; let flagpoleImageLoaded = false; flagpoleImage.onload = () => { flagpoleImageLoaded = true; checkAllAssetsLoaded(); };
const marbleBlockImage = new Image(); marbleBlockImage.src = 'marble_block.png'; let marbleBlockImageLoaded = false; marbleBlockImage.onload = () => { marbleBlockImageLoaded = true; checkAllAssetsLoaded(); };
const backgroundLevel2Image = new Image(); backgroundLevel2Image.src = 'background_level2.png'; let backgroundLevel2ImageLoaded = false; backgroundLevel2Image.onload = () => { backgroundLevel2ImageLoaded = true; checkAllAssetsLoaded(); };

function checkAllAssetsLoaded() {
    if (playerImagesLoadedCount === numWalkFrames && goombaImageLoaded && staticBackgroundImageLoaded && jumpImageLoaded && coinImageLoaded && flagpoleImageLoaded && marbleBlockImageLoaded && backgroundLevel2ImageLoaded) {
        if (!gameStarted) {
            gameStarted = true;
            loadLevel(currentLevel);
            gameLoop();
        }
    }
}
let gameStarted = false;

let currentLevel = 1; const maxLevels = 2; let score = 0; let gameOver = false; let gameWon = false; let gameActive = false;
const GRAVITY = 0.5; const JUMP_STRENGTH = -12; const PLAYER_AUTORUN_SPEED = 5; const ENEMY_SPEED = 1; const JUMP_GRAVITY_MULTIPLIER = 0.5; const FALL_GRAVITY_MULTIPLIER = 1.5;
let WORLD_WIDTH = 3000;
const camera = { x: 0, y: 0, width: canvas.width, height: canvas.height };
const player = { x: 50, y: 200, width: 64, height: 64, velocityX: 0, velocityY: 0, isJumping: true, currentFrameIndex: 0, facingRight: true, isDead: false, deathTimer: 0, alpha: 1, isHoldingJump: false };
let platforms = []; let enemies = []; let coins = []; let flagpole = {};
const keys = { space: false }; let gameFrame = 0; const staggerFrames = 8;

function loadLevel(levelNumber) {
    platforms = []; enemies = []; coins = []; flagpole = {};
    switch (levelNumber) {
        case 1:
            WORLD_WIDTH = 3000;
            platforms.push({ x: 0, y: 350, width: WORLD_WIDTH, height: 50 }, { x: 200, y: 250, width: 150, height: 20 }, { x: 550, y: 280, width: 120, height: 20 }, { x: 900, y: 300, width: 200, height: 20 }, { x: 1200, y: 220, width: 180, height: 20 }, { x: 1800, y: 280, width: 100, height: 20 }, { x: 2100, y: 200, width: 100, height: 20 }, { x: 2300, y: 150, width: 100, height: 20 });
            enemies.push({ x: 250, y: 200, width: 48, height: 48, velocityX: ENEMY_SPEED, isDead: false, platform: platforms[1] }, { x: 950, y: 250, width: 48, height: 48, velocityX: ENEMY_SPEED, isDead: false, platform: platforms[3] }, { x: 1600, y: 302, width: 48, height: 48, velocityX: -ENEMY_SPEED, isDead: false, platform: { x: 1500, y: 350, width: 500 } }, { x: 2600, y: 302, width: 48, height: 48, velocityX: -ENEMY_SPEED, isDead: false, platform: { x: 2500, y: 350, width: 500 } }, { x: 2800, y: 302, width: 48, height: 48, velocityX: ENEMY_SPEED, isDead: false, platform: { x: 2500, y: 350, width: 500 } });
            coins.push({ x: 250, y: 200, width: 32, height: 32 }, { x: 570, y: 230, width: 32, height: 32 }, { x: 950, y: 250, width: 32, height: 32 }, { x: 1250, y: 170, width: 32, height: 32 }, { x: 1830, y: 230, width: 32, height: 32 }, { x: 2130, y: 150, width: 32, height: 32 }, { x: 2330, y: 100, width: 32, height: 32 });
            flagpole = { x: WORLD_WIDTH - 150, y: 150, width: 64, height: 200 };
            break;
        case 2:
            WORLD_WIDTH = 4000;
            platforms.push({ x: 0, y: 350, width: 600, height: 50 }, { x: 700, y: 300, width: 200, height: 20 }, { x: 1000, y: 250, width: 200, height: 20 }, { x: 1300, y: 300, width: 150, height: 20 }, { x: 1500, y: 350, width: 800, height: 50 }, { x: 1800, y: 250, width: 100, height: 20 }, { x: 2000, y: 200, width: 100, height: 20 }, { x: 2400, y: 350, width: 1600, height: 50 });
            enemies.push({ x: 400, y: 300, width: 48, height: 48, velocityX: ENEMY_SPEED, isDead: false, platform: platforms[0] }, { x: 1050, y: 200, width: 48, height: 48, velocityX: -ENEMY_SPEED, isDead: false, platform: platforms[2] }, { x: 1600, y: 300, width: 48, height: 48, velocityX: ENEMY_SPEED, isDead: false, platform: platforms[4] }, { x: 2000, y: 300, width: 48, height: 48, velocityX: -ENEMY_SPEED, isDead: false, platform: platforms[4] }, { x: 2600, y: 300, width: 48, height: 48, velocityX: ENEMY_SPEED, isDead: false, platform: platforms[7] });
            coins.push({ x: 750, y: 250, width: 32, height: 32 }, { x: 1050, y: 200, width: 32, height: 32 }, { x: 1350, y: 250, width: 32, height: 32 }, { x: 1850, y: 200, width: 32, height: 32 }, { x: 2050, y: 150, width: 32, height: 32 }, { x: 2800, y: 300, width: 32, height: 32 });
            flagpole = { x: WORLD_WIDTH - 150, y: 150, width: 64, height: 200 };
            break;
    }
}
function goToNextLevel() { currentLevel++; player.x = 50; player.y = 200; player.velocityX = 0; player.velocityY = 0; player.isJumping = true; loadLevel(currentLevel); }
function handleJumpStart() { if (player.isDead || gameOver || gameWon) return; if (!gameActive) { gameActive = true; } if (!player.isJumping) { player.isJumping = true; player.velocityY = JUMP_STRENGTH; } player.isHoldingJump = true; }
function handleJumpEnd() { player.isHoldingJump = false; }
document.addEventListener('keydown', (event) => { if (event.code === 'Space') { handleJumpStart(); event.preventDefault(); } });
document.addEventListener('keyup', (event) => { if (event.code === 'Space') { handleJumpEnd(); } });
canvas.addEventListener('touchstart', (event) => { handleJumpStart(); event.preventDefault(); }, { passive: false });
canvas.addEventListener('touchend', (event) => { handleJumpEnd(); });
function checkCollision(obj1, obj2) { return obj1.x < obj2.x + obj2.width && obj1.x + obj1.width > obj2.x && obj1.y < obj2.y + obj2.height && obj1.y + obj1.height > obj2.y; }
function gameLoop() {
    if (!gameOver && !gameWon && gameActive) {
        if (!player.isDead) {
            player.velocityX = PLAYER_AUTORUN_SPEED; player.facingRight = true;
            if (player.velocityY < 0 && player.isHoldingJump) { player.velocityY += GRAVITY * JUMP_GRAVITY_MULTIPLIER; } else if (player.velocityY >= 0) { player.velocityY += GRAVITY * FALL_GRAVITY_MULTIPLIER; } else { player.velocityY += GRAVITY; }
            player.x += player.velocityX; player.y += player.velocityY;
            let onPlatform = false;
            platforms.forEach(platform => { if (player.velocityY >= 0 && player.y + player.height >= platform.y && player.y + player.height <= platform.y + player.velocityY + 5 && player.x + player.width > platform.x && player.x < platform.x + platform.width) { player.y = platform.y - player.height; player.velocityY = 0; onPlatform = true; player.isJumping = false; } });
            if (!onPlatform && player.velocityY !== 0) { player.isJumping = true; }
            if (player.x < 0) player.x = 0; if (player.x + player.width > WORLD_WIDTH) player.x = WORLD_WIDTH - player.width;
            if (player.isJumping) {} else { if (gameFrame % staggerFrames === 0) { player.currentFrameIndex = (player.currentFrameIndex + 1) % numWalkFrames; } }
            if (player.y > canvas.height + player.height) { player.isDead = true; player.deathTimer = 120; player.velocityY = JUMP_STRENGTH * 0.5; player.alpha = 1; }
        } else { player.deathTimer--; player.y += player.velocityY; player.velocityY += GRAVITY; player.alpha -= 0.01; if (player.deathTimer <= 0 || player.alpha <= 0) { gameOver = true; } }
        enemies.forEach((enemy) => {
            if (enemy.isDead) return; enemy.x += enemy.velocityX;
            if (enemy.platform.y === 350) { if (enemy.x <= enemy.platform.x || (enemy.x + enemy.width) >= (enemy.platform.x + enemy.platform.width)) { enemy.velocityX *= -1; } }
            if (checkCollision(player, enemy) && !player.isDead) { if (player.velocityY > 0 && player.y + player.height - player.velocityY <= enemy.y) { enemy.isDead = true; player.velocityY = JUMP_STRENGTH * 0.7; score += 100; } else { player.isDead = true; player.deathTimer = 120; player.velocityY = JUMP_STRENGTH * 0.5; player.alpha = 1; } }
        });
        coins = coins.filter(coin => { if (checkCollision(player, coin)) { score += 50; return false; } return true; });
        if (checkCollision(player, flagpole)) { if (currentLevel < maxLevels) { goToNextLevel(); } else { gameWon = true; } }
        camera.x = player.x - (canvas.width / 3);
        if (camera.x < 0) { camera.x = 0; } if (camera.x + camera.width > WORLD_WIDTH) { camera.x = WORLD_WIDTH - camera.width; }
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (currentLevel === 1) { ctx.drawImage(staticBackgroundImage, 0, 0, canvas.width, canvas.height); } else if (currentLevel === 2) { ctx.drawImage(backgroundLevel2Image, 0, 0, canvas.width, canvas.height); }
    platforms.forEach(platform => { if (platform.x + platform.width > camera.x && platform.x < camera.x + camera.width) { if (marbleBlockImage.width === 0) return; for (let x = 0; x < platform.width; x += marbleBlockImage.width) { ctx.drawImage(marbleBlockImage, platform.x - camera.x + x, platform.y, marbleBlockImage.width, platform.height); } } });
    coins.forEach(coin => { if (coin.x + coin.width > camera.x && coin.x < camera.x + camera.width) { ctx.drawImage(coinImage, coin.x - camera.x, coin.y, coin.width, coin.height); } });
    if (flagpole.x + flagpole.width > camera.x && flagpole.x < camera.x + camera.width) { ctx.drawImage(flagpoleImage, flagpole.x - camera.x, flagpole.y, flagpole.width, flagpole.height); }
    if (!gameOver && player.alpha > 0) { let imageToDraw = player.isJumping ? jumpImage : walkAnimationFrames[player.currentFrameIndex]; ctx.save(); ctx.globalAlpha = player.alpha; ctx.drawImage(imageToDraw, player.x - camera.x, player.y, player.width, player.height); ctx.restore(); }
    enemies.forEach(enemy => { if (!enemy.isDead && enemy.x + enemy.width > camera.x && enemy.x < camera.x + camera.width) { ctx.drawImage(goombaImage, enemy.x - camera.x, enemy.y, enemy.width, enemy.height); } });
    ctx.fillStyle = 'white'; ctx.font = '24px Arial'; ctx.textAlign = 'left'; ctx.fillText(\`Score: \${score}\`, 20, 40);
    if (!gameActive && !gameOver && !gameWon) { ctx.fillStyle = 'white'; ctx.font = '36px Arial'; ctx.textAlign = 'center'; ctx.fillText('Press Space or Tap to Start', canvas.width / 2, canvas.height / 2); }
    if (gameOver) { ctx.fillStyle = 'red'; ctx.font = '48px Arial'; ctx.textAlign = 'center'; ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2); }
    if (gameWon) { ctx.fillStyle = 'gold'; ctx.font = '48px Arial'; ctx.textAlign = 'center'; ctx.fillText('YOU WIN!', canvas.width / 2, canvas.height / 2); }
    requestAnimationFrame(gameLoop);
}
`;
eval(fullCode);