const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = 800;
canvas.height = 600;

// Game state
let gameState = {
    score: 0,
    highScore: 0,
    lives: 3,
    isGameOver: false,
    isLevelComplete: false
};

// Timer System
const timer = {
    remaining: 180,
    active: true,
    
    start() {
        this.remaining = 180;
        this.active = true;
    },
    
    update(deltaTime) {
        if (this.active) {
            this.remaining -= deltaTime;
            
            // Clamp to minimum of 0
            if (this.remaining < 0) {
                this.remaining = 0;
            }
            
            // Trigger game over when timer reaches 0
            if (this.remaining === 0) {
                this.active = false;
                gameOver();
            }
        }
    },
    
    stop() {
        this.active = false;
    },
    
    getDisplayTime() {
        // Format as MM:SS
        const totalSeconds = Math.ceil(this.remaining);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        
        // Pad with zeros
        const minutesStr = String(minutes).padStart(2, '0');
        const secondsStr = String(seconds).padStart(2, '0');
        
        return `${minutesStr}:${secondsStr}`;
    }
};

// Score Manager
const scoreManager = {
    storageKey: 'superKiroWorld',
    
    loadHighScore() {
        try {
            const data = localStorage.getItem(this.storageKey);
            if (data) {
                const parsed = JSON.parse(data);
                return parsed.highScore || 0;
            }
        } catch (error) {
            console.warn('Failed to load high score:', error);
        }
        return 0;
    },
    
    saveHighScore(score) {
        try {
            const data = { highScore: score };
            localStorage.setItem(this.storageKey, JSON.stringify(data));
        } catch (error) {
            console.warn('Failed to save high score:', error);
        }
    },
    
    checkAndUpdateHighScore(currentScore) {
        if (currentScore > gameState.highScore) {
            gameState.highScore = currentScore;
            this.saveHighScore(currentScore);
            updateHUD();
            // Trigger confetti effect when new high score is achieved
            particleSystem.createConfettiParticles(30);
            // Flash the high score display
            this.flashHighScore();
            return true;
        }
        return false;
    },
    
    flashHighScore() {
        const highScoreElement = document.getElementById('highScore');
        if (highScoreElement) {
            highScoreElement.parentElement.style.animation = 'flash 0.5s ease-in-out 3';
        }
    }
};

// Player State Enumeration
const playerStates = {
    NORMAL: 'normal',
    LARGE: 'large',
    BOMB: 'bomb'
};

// Player
const player = {
    x: 100,
    y: 100,
    baseWidth: 40,
    baseHeight: 40,
    width: 40,
    height: 40,
    velocityX: 0,
    velocityY: 0,
    speed: 5,
    jumpPower: 12,
    gravity: 0.5,
    friction: 0.8,
    isGrounded: false,
    wasGrounded: false, // Track previous frame grounded state for landing detection
    image: new Image(),
    state: playerStates.NORMAL,
    invincible: false,
    invincibilityTimer: 0,
    invincibilityDuration: 2.0, // 2 seconds of invincibility after taking damage
    
    setState(newState) {
        const oldState = this.state;
        this.state = newState;
        
        // Update size based on state
        this.updateSize();
        
        // Adjust position to keep player grounded when growing
        if (oldState === playerStates.NORMAL && newState === playerStates.LARGE) {
            // When growing, move player up so bottom stays in same place
            const heightDiff = this.height - this.baseHeight;
            this.y -= heightDiff;
        }
    },
    
    updateSize() {
        // Update size based on current state
        if (this.state === playerStates.LARGE || this.state === playerStates.BOMB) {
            // Large and Bomb states have 1.5x size
            this.width = this.baseWidth * 1.5;
            this.height = this.baseHeight * 1.5;
        } else {
            // Normal state uses base size
            this.width = this.baseWidth;
            this.height = this.baseHeight;
        }
    },
    
    getSize() {
        return { width: this.width, height: this.height };
    },
    
    getCollisionBox() {
        // Return collision box that matches current visual size
        // This ensures collision detection is fair and matches what the player sees
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    },
    
    takeDamage(damageAmount = 1) {
        // Check if invincible
        if (this.invincible) {
            return;
        }
        
        // Apply state transition based on current state and damage amount
        if (damageAmount >= 2) {
            // Bomb self-damage: always revert to Normal regardless of current state
            const wasInNormalState = this.state === playerStates.NORMAL;
            const oldY = this.y;
            const oldHeight = this.height;
            
            this.setState(playerStates.NORMAL);
            
            // Adjust position when shrinking to keep player grounded
            const heightDiff = oldHeight - this.height;
            this.y += heightDiff;
            
            // If was already in Normal state, lose a life
            if (wasInNormalState) {
                loseLife();
            }
        } else {
            // Regular damage (1 point)
            if (this.state === playerStates.BOMB) {
                // Bomb -> Large (no life lost)
                const oldY = this.y;
                const oldHeight = this.height;
                
                this.setState(playerStates.LARGE);
                
                // Size doesn't change (both are 1.5x), so no position adjustment needed
            } else if (this.state === playerStates.LARGE) {
                // Large -> Normal (no life lost)
                const oldY = this.y;
                const oldHeight = this.height;
                
                this.setState(playerStates.NORMAL);
                
                // Adjust position when shrinking to keep player grounded
                const heightDiff = oldHeight - this.height;
                this.y += heightDiff;
            } else {
                // Normal -> lose life
                loseLife();
            }
        }
        
        // Grant invincibility period
        this.invincible = true;
        this.invincibilityTimer = this.invincibilityDuration;
    },
    
    updateInvincibility(deltaTime) {
        if (this.invincible) {
            this.invincibilityTimer -= deltaTime;
            
            if (this.invincibilityTimer <= 0) {
                this.invincible = false;
                this.invincibilityTimer = 0;
            }
        }
    }
};

player.image.src = 'kiro-logo.png';

// Camera
const camera = {
    x: 0,
    y: 0,
    smoothness: 0.1
};

// Platforms
const platforms = [
    { x: 0, y: 550, width: 400, height: 50 },
    { x: 500, y: 550, width: 300, height: 50 },
    { x: 900, y: 550, width: 400, height: 50 },
    { x: 400, y: 450, width: 150, height: 20 },
    { x: 650, y: 400, width: 150, height: 20 },
    { x: 900, y: 350, width: 150, height: 20 },
    { x: 1150, y: 300, width: 150, height: 20 },
    { x: 1400, y: 400, width: 200, height: 20 },
    { x: 1700, y: 500, width: 300, height: 20 },
    { x: 2100, y: 450, width: 150, height: 20 },
    { x: 2350, y: 350, width: 150, height: 20 },
    { x: 2600, y: 550, width: 400, height: 50 }
];

// Collectibles
const collectibles = [
    { x: 250, y: 500, width: 20, height: 20, collected: false },
    { x: 650, y: 500, width: 20, height: 20, collected: false },
    { x: 475, y: 400, width: 20, height: 20, collected: false },
    { x: 725, y: 350, width: 20, height: 20, collected: false },
    { x: 975, y: 300, width: 20, height: 20, collected: false },
    { x: 1225, y: 250, width: 20, height: 20, collected: false },
    { x: 1500, y: 350, width: 20, height: 20, collected: false },
    { x: 1850, y: 450, width: 20, height: 20, collected: false },
    { x: 2175, y: 400, width: 20, height: 20, collected: false },
    { x: 2425, y: 300, width: 20, height: 20, collected: false },
    { x: 2800, y: 500, width: 20, height: 20, collected: false }
];

// Goal
const goal = { x: 2850, y: 470, width: 50, height: 80 };

// Level Generator System
const levelGenerator = {
    currentDifficulty: 1,
    maxJumpDistance: 0,  // Calculated from player physics
    maxJumpHeight: 0,    // Calculated from player physics
    
    calculateMaxJumpDistance() {
        // Calculate maximum horizontal jump distance from player physics
        // Based on jump velocity, gravity, and horizontal speed
        
        // Time to reach peak of jump: t = jumpPower / gravity
        const timeToApex = player.jumpPower / player.gravity;
        
        // Total air time (up and down): 2 * timeToApex
        const totalAirTime = 2 * timeToApex;
        
        // Horizontal distance = horizontal speed * air time
        const maxDistance = player.speed * totalAirTime;
        
        return maxDistance;
    },
    
    calculateMaxJumpHeight() {
        // Calculate maximum vertical jump height from player physics
        // Based on jump velocity and gravity
        // Using kinematic equation: v² = u² + 2as
        // At apex: v = 0, u = jumpPower, a = -gravity
        // 0 = jumpPower² - 2 * gravity * height
        // height = jumpPower² / (2 * gravity)
        
        const maxHeight = (player.jumpPower * player.jumpPower) / (2 * player.gravity);
        
        return maxHeight;
    },
    
    generateLevel(difficulty) {
        // Generate new level with increased difficulty
        // Returns level data structure with platforms, enemies, items, collectibles, and goal
        
        const maxAttempts = 10; // Maximum number of generation attempts
        let attempts = 0;
        
        while (attempts < maxAttempts) {
            attempts++;
            
            const levelData = {
                platforms: [],
                enemies: [],
                itemBoxes: [],
                collectibles: [],
                goal: {},
                difficulty: difficulty
            };
            
            // Generate platforms using basic algorithm
            levelData.platforms = this.generatePlatforms(difficulty);
            
            // Generate enemies based on difficulty
            levelData.enemies = this.placeEnemies(levelData.platforms, difficulty);
            
            // Generate item boxes based on platform positions and difficulty
            levelData.itemBoxes = this.placeItemBoxes(levelData.platforms, difficulty);
            
            // Set goal at the end of the level
            const lastPlatform = levelData.platforms[levelData.platforms.length - 1];
            levelData.goal = {
                x: lastPlatform.x + lastPlatform.width - 50,
                y: lastPlatform.y - 80,
                width: 50,
                height: 80
            };
            
            // Validate reachability
            if (this.validateReachability(levelData)) {
                // Level is valid and completable
                return levelData;
            }
            
            // Level failed validation, try again
            console.log(`Level generation attempt ${attempts} failed reachability validation`);
        }
        
        // If all attempts failed, fall back to predefined level
        console.warn('Level generation failed after maximum attempts, using predefined level');
        return this.getPredefinedLevel();
    },
    
    generatePlatforms(difficulty) {
        const platforms = [];
        
        // Starting platform (always safe and wide)
        platforms.push({
            x: 0,
            y: 550,
            width: 400,
            height: 50
        });
        
        // Generate platforms with increasing gaps based on difficulty
        let currentX = 400;
        const platformCount = 10 + Math.floor(difficulty * 2); // More platforms as difficulty increases
        
        // Calculate gap parameters based on difficulty
        // Gaps increase gradually with difficulty but stay within jumpable range
        const minGap = 80;  // Minimum gap (easy jumps)
        const maxJumpDistance = this.calculateMaxJumpDistance(); // Calculate from player physics
        
        // Difficulty scaling: gradually increase gaps
        // At difficulty 1: gaps range from 80-120
        // At difficulty 5: gaps range from 80-180
        // At difficulty 10+: gaps range from 80-250 (approaching max jump distance)
        const difficultyFactor = Math.min(difficulty / 10, 1); // Cap at difficulty 10 for scaling
        const maxGapForDifficulty = minGap + (maxJumpDistance - minGap) * difficultyFactor;
        
        for (let i = 0; i < platformCount; i++) {
            // Calculate gap distance with gradual increase based on difficulty
            // Use a mix of minimum gap and difficulty-scaled maximum
            const gapRange = maxGapForDifficulty - minGap;
            const randomFactor = Math.random() * 0.7 + 0.3; // Random between 0.3 and 1.0
            const gap = minGap + gapRange * randomFactor;
            
            // Validate gap is within maximum jump distance
            const validatedGap = Math.min(gap, maxJumpDistance);
            
            currentX += validatedGap;
            
            // Vary platform height with appropriate spacing
            const minY = 300;
            const maxY = 550;
            const y = minY + Math.random() * (maxY - minY);
            
            // Vary platform width (wider platforms at lower difficulties)
            const minWidth = 100;
            const maxWidth = 300 - (difficulty * 10); // Platforms get narrower with difficulty
            const actualMaxWidth = Math.max(minWidth, maxWidth); // Ensure min width is respected
            const width = minWidth + Math.random() * (actualMaxWidth - minWidth);
            
            // Platform height is consistent
            const height = i === platformCount - 1 ? 50 : 20; // Last platform is taller
            
            platforms.push({
                x: currentX,
                y: y,
                width: width,
                height: height
            });
            
            currentX += width;
        }
        
        return platforms;
    },
    
    calculateEnemyCount(difficulty) {
        // Calculate enemy count based on difficulty level
        // Scale linearly with difficulty: start with 3 enemies at difficulty 1
        // Add 2 enemies per difficulty level
        const baseEnemyCount = 3;
        const enemiesPerDifficulty = 2;
        
        return baseEnemyCount + (difficulty - 1) * enemiesPerDifficulty;
    },
    
    placeEnemies(platforms, difficulty) {
        const enemies = [];
        const enemyCount = this.calculateEnemyCount(difficulty);
        
        // Skip the first platform (starting platform) to give player safe spawn
        const availablePlatforms = platforms.slice(1);
        
        // Don't place enemies on the last platform (near goal)
        if (availablePlatforms.length > 1) {
            availablePlatforms.pop();
        }
        
        if (availablePlatforms.length === 0) {
            return enemies; // No platforms available for enemy placement
        }
        
        // Place enemies on algorithmically selected platforms
        for (let i = 0; i < enemyCount; i++) {
            // Select platform using distribution algorithm
            // Spread enemies across the level, with preference for middle platforms
            const platformIndex = Math.floor((i / enemyCount) * availablePlatforms.length);
            const platform = availablePlatforms[platformIndex];
            
            // Ensure we have a valid platform
            if (!platform) continue;
            
            // Calculate enemy position on platform
            // Place enemy on top of platform, not inside it
            const enemyWidth = 30;
            const enemyHeight = 30;
            
            // Random position along platform width, with margins to avoid edges
            const margin = 50; // Keep enemies away from platform edges
            const minX = platform.x + margin;
            const maxX = platform.x + platform.width - margin - enemyWidth;
            
            // Ensure valid placement range
            if (maxX <= minX) {
                // Platform too narrow, place in center
                const enemyX = platform.x + (platform.width - enemyWidth) / 2;
                const enemyY = platform.y - enemyHeight; // On top of platform
                
                // Define patrol boundaries (stay on platform)
                const patrolLeft = platform.x + 10;
                const patrolRight = platform.x + platform.width - 10;
                
                enemies.push({
                    x: enemyX,
                    y: enemyY,
                    width: enemyWidth,
                    height: enemyHeight,
                    velocityX: 2,
                    patrolLeft: patrolLeft,
                    patrolRight: patrolRight,
                    active: true
                });
            } else {
                // Random position within valid range
                const enemyX = minX + Math.random() * (maxX - minX);
                const enemyY = platform.y - enemyHeight; // On top of platform
                
                // Define patrol boundaries (stay on platform with margins)
                const patrolLeft = platform.x + 20;
                const patrolRight = platform.x + platform.width - 20;
                
                enemies.push({
                    x: enemyX,
                    y: enemyY,
                    width: enemyWidth,
                    height: enemyHeight,
                    velocityX: 2,
                    patrolLeft: patrolLeft,
                    patrolRight: patrolRight,
                    active: true
                });
            }
        }
        
        return enemies;
    },
    
    placeItemBoxes(platforms, difficulty) {
        const itemBoxes = [];
        
        // Calculate item box frequency based on difficulty
        // At lower difficulties, place more item boxes for player assistance
        // At higher difficulties, reduce frequency to increase challenge
        const baseFrequency = 0.4; // 40% of platforms at difficulty 1
        const difficultyReduction = 0.02; // Reduce by 2% per difficulty level
        const minFrequency = 0.15; // Minimum 15% of platforms
        
        const frequency = Math.max(minFrequency, baseFrequency - (difficulty - 1) * difficultyReduction);
        
        // Skip the first platform (starting platform) to give player safe spawn
        // Skip the last platform (near goal) to avoid trivializing the end
        const availablePlatforms = platforms.slice(1, -1);
        
        if (availablePlatforms.length === 0) {
            return itemBoxes; // No platforms available for item box placement
        }
        
        // Calculate how many item boxes to place
        // Use Math.ceil to ensure we meet minimum frequency requirement
        const itemBoxCount = Math.max(1, Math.ceil(availablePlatforms.length * frequency));
        
        // Use algorithmic distribution to spread item boxes across the level
        // Divide the level into segments and place one item box per segment
        const segmentSize = availablePlatforms.length / itemBoxCount;
        
        // Calculate Large state player height for item box positioning
        // Large state is 1.5x the base height (60px)
        const largeStateHeight = player.baseHeight * 1.5;
        
        // Item box positioning logic:
        // - Box must be high enough that Large state player can walk under it
        // - Box must be low enough that Large state player can hit it from below
        // 
        // Box bottom position: itemBoxY + 30 (box height)
        // Large player head when standing: platformY - 60
        // 
        // For player to walk under comfortably: boxBottom should be above playerHead
        // Let's give 20px clearance for safety
        // boxBottom = platformY - 60 - 20 = platformY - 80
        // itemBoxY = boxBottom - 30 = platformY - 80 - 30 = platformY - 110
        // 
        // This gives:
        // - Box bottom at: platformY - 80
        // - Large player head at: platformY - 60
        // - Clearance: 20px ✓
        const itemBoxHeight = 30;
        const heightAbovePlatform = 110; // Fixed height for consistent behavior
        
        for (let i = 0; i < itemBoxCount; i++) {
            // Select platform from current segment
            const segmentStart = Math.floor(i * segmentSize);
            const segmentEnd = Math.floor((i + 1) * segmentSize);
            
            // Pick a random platform within this segment
            const platformIndex = segmentStart + Math.floor(Math.random() * (segmentEnd - segmentStart));
            const platform = availablePlatforms[platformIndex];
            
            // Ensure we have a valid platform
            if (!platform) continue;
            
            // Calculate item box position
            const itemBoxWidth = 30;
            const itemBoxHeight = 30;
            
            // Use fixed height above platform
            // This ensures Large state players can walk under and hit boxes from below
            const itemBoxY = platform.y - heightAbovePlatform;
            
            // Random horizontal position on platform, with margins
            const margin = 40; // Keep item boxes away from platform edges
            const minX = platform.x + margin;
            const maxX = platform.x + platform.width - margin - itemBoxWidth;
            
            // Ensure valid placement range
            if (maxX <= minX) {
                // Platform too narrow, place in center
                const itemBoxX = platform.x + (platform.width - itemBoxWidth) / 2;
                
                itemBoxes.push({
                    x: itemBoxX,
                    y: itemBoxY,
                    width: itemBoxWidth,
                    height: itemBoxHeight,
                    used: false
                });
            } else {
                // Random position within valid range
                const itemBoxX = minX + Math.random() * (maxX - minX);
                
                itemBoxes.push({
                    x: itemBoxX,
                    y: itemBoxY,
                    width: itemBoxWidth,
                    height: itemBoxHeight,
                    used: false
                });
            }
        }
        
        return itemBoxes;
    },
    
    validateReachability(levelData) {
        // Verify that the level is completable by checking if all platforms
        // are reachable from the starting position and the goal is accessible
        
        const platforms = levelData.platforms;
        const goal = levelData.goal;
        
        if (platforms.length === 0) {
            return false; // No platforms to reach
        }
        
        // Calculate maximum jump distance and height from player physics
        // This ensures validation uses actual game physics rather than hardcoded values
        const maxJumpHeight = this.calculateMaxJumpHeight();
        const maxJumpDistance = this.calculateMaxJumpDistance();
        const playerWidth = player.baseWidth;
        const playerHeight = player.baseHeight;
        
        // Starting position (on first platform)
        const startPlatform = platforms[0];
        
        // Track which platforms are reachable
        const reachable = new Array(platforms.length).fill(false);
        reachable[0] = true; // Starting platform is always reachable
        
        // Use a queue for breadth-first search
        const queue = [0]; // Start with first platform index
        
        while (queue.length > 0) {
            const currentIndex = queue.shift();
            const currentPlatform = platforms[currentIndex];
            
            // Check all other platforms to see if they're reachable from current platform
            for (let i = 0; i < platforms.length; i++) {
                if (reachable[i]) continue; // Already marked as reachable
                
                const targetPlatform = platforms[i];
                
                // Check if target platform is reachable from current platform
                if (this.isPlatformReachable(currentPlatform, targetPlatform, maxJumpHeight, maxJumpDistance, playerWidth, playerHeight)) {
                    reachable[i] = true;
                    queue.push(i);
                }
            }
        }
        
        // Check if all platforms are reachable
        const allPlatformsReachable = reachable.every(r => r);
        
        if (!allPlatformsReachable) {
            return false; // Some platforms are unreachable
        }
        
        // Check if goal is reachable from any platform
        const goalReachable = platforms.some((platform, index) => {
            if (!reachable[index]) return false; // Platform itself is unreachable
            
            // Check if goal is reachable from this platform
            return this.isGoalReachable(platform, goal, maxJumpHeight, maxJumpDistance, playerWidth, playerHeight);
        });
        
        return goalReachable;
    },
    
    isPlatformReachable(fromPlatform, toPlatform, maxJumpHeight, maxJumpDistance, playerWidth, playerHeight) {
        // Calculate if toPlatform is reachable from fromPlatform
        
        // Calculate horizontal distance between platforms
        // Consider the player can start from anywhere on the source platform
        // and land anywhere on the target platform
        const fromRightEdge = fromPlatform.x + fromPlatform.width;
        const toLeftEdge = toPlatform.x;
        const fromLeftEdge = fromPlatform.x;
        const toRightEdge = toPlatform.x + toPlatform.width;
        
        // Calculate minimum horizontal gap (closest edges)
        let horizontalGap;
        if (fromRightEdge <= toLeftEdge) {
            // Target is to the right
            horizontalGap = toLeftEdge - fromRightEdge;
        } else if (toRightEdge <= fromLeftEdge) {
            // Target is to the left
            horizontalGap = fromLeftEdge - toRightEdge;
        } else {
            // Platforms overlap horizontally - can drop down or jump up
            horizontalGap = 0;
        }
        
        // Calculate vertical distance
        const fromTop = fromPlatform.y;
        const toTop = toPlatform.y;
        const verticalDistance = toTop - fromTop;
        
        // Check if horizontal gap is within jump distance
        if (horizontalGap > maxJumpDistance) {
            return false; // Too far horizontally
        }
        
        // Check vertical reachability
        if (verticalDistance < 0) {
            // Target is above - check if we can jump up to it
            const heightDifference = Math.abs(verticalDistance);
            if (heightDifference > maxJumpHeight) {
                return false; // Too high to jump
            }
            
            // For upward jumps, horizontal distance is more limited
            // Use a conservative estimate: reduce max jump distance based on height
            const heightRatio = heightDifference / maxJumpHeight;
            const effectiveMaxDistance = maxJumpDistance * (1 - heightRatio * 0.5);
            
            if (horizontalGap > effectiveMaxDistance) {
                return false; // Too far for an upward jump
            }
        } else {
            // Target is below or at same level - always reachable if horizontal gap is OK
            // Player can fall any distance
        }
        
        return true;
    },
    
    isGoalReachable(fromPlatform, goal, maxJumpHeight, maxJumpDistance, playerWidth, playerHeight) {
        // Check if goal is reachable from the given platform
        // Goal is typically on the last platform, so this checks if player can reach it
        
        // Calculate horizontal distance
        const fromRightEdge = fromPlatform.x + fromPlatform.width;
        const fromLeftEdge = fromPlatform.x;
        const goalLeftEdge = goal.x;
        const goalRightEdge = goal.x + goal.width;
        
        // Check if goal overlaps with platform horizontally
        const horizontalOverlap = !(fromRightEdge < goalLeftEdge || fromLeftEdge > goalRightEdge);
        
        if (horizontalOverlap) {
            // Goal is on this platform - check vertical distance
            const goalBottom = goal.y + goal.height;
            const platformTop = fromPlatform.y;
            
            // Goal should be above or at platform level
            if (goalBottom <= platformTop + playerHeight) {
                return true; // Goal is reachable
            }
        }
        
        // Calculate minimum horizontal gap
        let horizontalGap;
        if (fromRightEdge <= goalLeftEdge) {
            horizontalGap = goalLeftEdge - fromRightEdge;
        } else if (goalRightEdge <= fromLeftEdge) {
            horizontalGap = fromLeftEdge - goalRightEdge;
        } else {
            horizontalGap = 0;
        }
        
        // Check if within jump distance
        if (horizontalGap > maxJumpDistance) {
            return false;
        }
        
        // Check vertical distance
        const goalTop = goal.y;
        const platformTop = fromPlatform.y;
        const verticalDistance = goalTop - platformTop;
        
        if (verticalDistance < 0) {
            // Goal is above platform
            const heightDifference = Math.abs(verticalDistance);
            if (heightDifference > maxJumpHeight) {
                return false;
            }
        }
        
        return true;
    },
    
    getPredefinedLevel() {
        // Fallback to a predefined, guaranteed-completable level
        // This is used when procedural generation fails validation repeatedly
        
        return {
            platforms: [
                { x: 0, y: 550, width: 400, height: 50 },
                { x: 500, y: 550, width: 300, height: 50 },
                { x: 900, y: 550, width: 400, height: 50 },
                { x: 400, y: 450, width: 150, height: 20 },
                { x: 650, y: 400, width: 150, height: 20 },
                { x: 900, y: 350, width: 150, height: 20 },
                { x: 1150, y: 300, width: 150, height: 20 },
                { x: 1400, y: 400, width: 200, height: 20 },
                { x: 1700, y: 500, width: 300, height: 20 },
                { x: 2100, y: 450, width: 150, height: 20 },
                { x: 2350, y: 350, width: 150, height: 20 },
                { x: 2600, y: 550, width: 400, height: 50 }
            ],
            enemies: [
                { x: 600, y: 520, width: 30, height: 30, velocityX: 2, patrolLeft: 500, patrolRight: 750, active: true },
                { x: 1000, y: 320, width: 30, height: 30, velocityX: 2, patrolLeft: 900, patrolRight: 1100, active: true },
                { x: 1500, y: 370, width: 30, height: 30, velocityX: 2, patrolLeft: 1400, patrolRight: 1650, active: true },
                { x: 1850, y: 470, width: 30, height: 30, velocityX: 2, patrolLeft: 1700, patrolRight: 2000, active: true },
                { x: 2200, y: 420, width: 30, height: 30, velocityX: 2, patrolLeft: 2100, patrolRight: 2300, active: true },
                { x: 2700, y: 520, width: 30, height: 30, velocityX: 2, patrolLeft: 2600, patrolRight: 2900, active: true }
            ],
            itemBoxes: [
                { x: 450, y: 380, width: 30, height: 30, used: false },
                { x: 700, y: 330, width: 30, height: 30, used: false },
                { x: 1200, y: 230, width: 30, height: 30, used: false },
                { x: 1750, y: 430, width: 30, height: 30, used: false },
                { x: 2400, y: 280, width: 30, height: 30, used: false }
            ],
            collectibles: [],
            goal: { x: 2850, y: 470, width: 50, height: 80 },
            difficulty: this.currentDifficulty
        };
    },
    
    increaseDifficulty() {
        // Increment difficulty level
        this.currentDifficulty++;
    }
};

// Item Box System
const itemBoxSystem = {
    boxes: [],
    activeItems: [],
    
    initializeBoxes() {
        // Create item boxes at predefined locations
        // Using fixed height: itemBoxY = platformY - 110
        // Box bottom at: platformY - 110 + 30 = platformY - 80
        // Large player head at: platformY - 60
        // Clearance for walking under: 20px ✓
        // Normal player head at: platformY - 40
        // Clearance for walking under: 40px ✓
        this.boxes = [
            { x: 450, y: 340, width: 30, height: 30, used: false },  // Platform at y: 450, 450 - 110 = 340
            { x: 700, y: 290, width: 30, height: 30, used: false },  // Platform at y: 400, 400 - 110 = 290
            { x: 1200, y: 190, width: 30, height: 30, used: false }, // Platform at y: 300, 300 - 110 = 190
            { x: 1750, y: 390, width: 30, height: 30, used: false }, // Platform at y: 500, 500 - 110 = 390
            { x: 2400, y: 240, width: 30, height: 30, used: false }  // Platform at y: 350, 350 - 110 = 240
        ];
    },
    
    checkBoxCollision(player) {
        this.boxes.forEach(box => {
            // Use dynamic collision box that matches current state
            const playerBox = player.getCollisionBox();
            
            // Check if player is colliding with box
            if (checkCollision(playerBox, box)) {
                // Determine collision direction based on player's previous position
                const playerCenterX = player.x + player.width / 2;
                const playerCenterY = player.y + player.height / 2;
                const boxCenterX = box.x + box.width / 2;
                const boxCenterY = box.y + box.height / 2;
                
                // Calculate overlap on each axis
                const overlapX = Math.min(player.x + player.width, box.x + box.width) - Math.max(player.x, box.x);
                const overlapY = Math.min(player.y + player.height, box.y + box.height) - Math.max(player.y, box.y);
                
                // Determine collision direction based on smallest overlap
                if (overlapX < overlapY) {
                    // Horizontal collision (side)
                    if (playerCenterX < boxCenterX) {
                        // Collision from left side
                        player.x = box.x - player.width;
                    } else {
                        // Collision from right side
                        player.x = box.x + box.width;
                    }
                    player.velocityX = 0;
                } else {
                    // Vertical collision (top or bottom)
                    if (playerCenterY < boxCenterY) {
                        // Collision from top (player standing on box)
                        player.y = box.y - player.height;
                        player.velocityY = 0;
                        player.isGrounded = true;
                    } else {
                        // Collision from bottom (player hitting box from below)
                        if (!box.used) {
                            // First hit - spawn item based on player state
                            this.spawnItem(box, player);
                            box.used = true;
                        } else {
                            // Already used - show ghost effect
                            this.showGhostEffect(box);
                        }
                        
                        // Block upward movement
                        player.y = box.y + box.height;
                        player.velocityY = 0;
                    }
                }
            }
        });
    },
    
    spawnItem(box, player) {
        let itemType = null;
        
        // Determine item type based on player state
        if (player.state === playerStates.NORMAL) {
            itemType = 'ghost';
        } else if (player.state === playerStates.LARGE) {
            itemType = 'bomb';
        }
        // If player is in Bomb state, don't spawn an item (just show ghost effect)
        
        if (itemType) {
            // Create item above the box
            const item = {
                x: box.x + box.width / 2 - 10, // Center item above box
                y: box.y - 25, // Position above box
                width: 20,
                height: 20,
                velocityX: 2, // Move horizontally
                type: itemType,
                active: true
            };
            
            this.activeItems.push(item);
        }
    },
    
    showGhostEffect(box) {
        // Create ghost particles at box location
        const centerX = box.x + box.width / 2;
        const centerY = box.y + box.height / 2;
        
        // Create a few ghost particles
        for (let i = 0; i < 5; i++) {
            particleSystem.createParticle({
                x: centerX,
                y: centerY,
                velocityX: (Math.random() - 0.5) * 50,
                velocityY: -Math.random() * 50 - 20, // Upward motion
                maxLifetime: 0.5,
                color: '#FFFFFF',
                size: 3,
                opacity: 0.6,
                type: 'ghost'
            });
        }
    },
    
    checkEnemyBoxCollision(enemy) {
        // Check if enemy collides with any item box
        this.boxes.forEach(box => {
            if (checkCollision(enemy, box)) {
                // Determine collision direction
                const enemyCenterX = enemy.x + enemy.width / 2;
                const boxCenterX = box.x + box.width / 2;
                
                // Calculate overlap
                const overlapLeft = (enemy.x + enemy.width) - box.x;
                const overlapRight = (box.x + box.width) - enemy.x;
                
                // Block horizontal movement based on collision side
                if (enemyCenterX < boxCenterX) {
                    // Enemy hitting from left
                    enemy.x = box.x - enemy.width;
                    enemy.velocityX = -enemy.velocityX; // Reverse direction
                } else {
                    // Enemy hitting from right
                    enemy.x = box.x + box.width;
                    enemy.velocityX = -enemy.velocityX; // Reverse direction
                }
            }
        });
    },
    
    updateItems(deltaTime) {
        // Update all active items
        for (let i = this.activeItems.length - 1; i >= 0; i--) {
            const item = this.activeItems[i];
            
            if (!item.active) {
                this.activeItems.splice(i, 1);
                continue;
            }
            
            // Move item horizontally
            item.x += item.velocityX;
            
            // Check if item is collected by player
            // Use dynamic collision box that matches current state
            const playerBox = player.getCollisionBox();
            if (checkCollision(playerBox, item)) {
                this.collectItem(item, player);
                this.activeItems.splice(i, 1);
                continue;
            }
            
            // Remove items that are off-screen (far left or far right)
            if (item.x < camera.x - 100 || item.x > camera.x + canvas.width + 100) {
                this.activeItems.splice(i, 1);
            }
        }
    },
    
    collectItem(item, player) {
        if (item.type === 'ghost') {
            // Transition to Large state
            player.setState(playerStates.LARGE);
        } else if (item.type === 'bomb') {
            // Transition to Bomb state
            player.setState(playerStates.BOMB);
        }
        
        // Create collection effect
        particleSystem.createExplosionParticles(item.x + item.width / 2, item.y + item.height / 2, 8);
    },
    
    renderBoxes(ctx, camera) {
        this.boxes.forEach(box => {
            // Camera offset is already applied by ctx.translate in draw()
            // So we use world coordinates directly
            
            if (box.used) {
                // Used box - draw with ghost effect (semi-transparent, darker)
                ctx.globalAlpha = 0.4;
                ctx.fillStyle = '#666666';
                ctx.fillRect(box.x, box.y, box.width, box.height);
                
                // Draw outline
                ctx.strokeStyle = '#444444';
                ctx.lineWidth = 2;
                ctx.strokeRect(box.x, box.y, box.width, box.height);
                
                // Draw question mark (faded)
                ctx.fillStyle = '#888888';
                ctx.font = 'bold 20px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('?', box.x + box.width / 2, box.y + box.height / 2);
                
                ctx.globalAlpha = 1.0;
            } else {
                // Unused box - draw with bright colors
                ctx.fillStyle = '#FFA500'; // Orange
                ctx.fillRect(box.x, box.y, box.width, box.height);
                
                // Draw outline
                ctx.strokeStyle = '#FF8C00';
                ctx.lineWidth = 2;
                ctx.strokeRect(box.x, box.y, box.width, box.height);
                
                // Draw question mark
                ctx.fillStyle = '#FFFFFF';
                ctx.font = 'bold 20px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('?', box.x + box.width / 2, box.y + box.height / 2);
            }
        });
    },
    
    renderItems(ctx, camera) {
        this.activeItems.forEach(item => {
            // Camera offset is already applied by ctx.translate in draw()
            // So we use world coordinates directly
            
            if (item.type === 'ghost') {
                // Draw ghost item (white with transparency)
                ctx.globalAlpha = 0.8;
                ctx.fillStyle = '#FFFFFF';
                ctx.beginPath();
                ctx.arc(item.x + item.width / 2, item.y + item.height / 2, item.width / 2, 0, Math.PI * 2);
                ctx.fill();
                
                // Draw eyes
                ctx.fillStyle = '#000000';
                ctx.beginPath();
                ctx.arc(item.x + 7, item.y + 8, 2, 0, Math.PI * 2);
                ctx.arc(item.x + 13, item.y + 8, 2, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.globalAlpha = 1.0;
            } else if (item.type === 'bomb') {
                // Draw bomb item (black sphere with fuse)
                ctx.fillStyle = '#000000';
                ctx.beginPath();
                ctx.arc(item.x + item.width / 2, item.y + item.height / 2, item.width / 2, 0, Math.PI * 2);
                ctx.fill();
                
                // Draw fuse
                ctx.strokeStyle = '#8B4513'; // Brown
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(item.x + item.width / 2, item.y);
                ctx.lineTo(item.x + item.width / 2 - 3, item.y - 5);
                ctx.stroke();
                
                // Draw spark at end of fuse
                ctx.fillStyle = '#FF4500';
                ctx.beginPath();
                ctx.arc(item.x + item.width / 2 - 3, item.y - 5, 2, 0, Math.PI * 2);
                ctx.fill();
            }
        });
    }
};

// Enemy System
const enemySystem = {
    enemies: [],
    
    initializeEnemies() {
        // Create enemies at predefined locations with patrol boundaries
        this.enemies = [
            { x: 600, y: 520, width: 30, height: 30, velocityX: 2, patrolLeft: 500, patrolRight: 750, active: true },
            { x: 1000, y: 320, width: 30, height: 30, velocityX: 2, patrolLeft: 900, patrolRight: 1100, active: true },
            { x: 1500, y: 370, width: 30, height: 30, velocityX: 2, patrolLeft: 1400, patrolRight: 1650, active: true },
            { x: 1850, y: 470, width: 30, height: 30, velocityX: 2, patrolLeft: 1700, patrolRight: 2000, active: true },
            { x: 2200, y: 420, width: 30, height: 30, velocityX: 2, patrolLeft: 2100, patrolRight: 2300, active: true },
            { x: 2700, y: 520, width: 30, height: 30, velocityX: 2, patrolLeft: 2600, patrolRight: 2900, active: true }
        ];
    },
    
    updateEnemies() {
        this.enemies.forEach(enemy => {
            if (!enemy.active) return;
            
            // Update position
            enemy.x += enemy.velocityX;
            
            // Check collision with item boxes (treat as solid obstacles)
            itemBoxSystem.checkEnemyBoxCollision(enemy);
            
            // Check patrol boundaries and reverse direction
            if (enemy.x <= enemy.patrolLeft) {
                enemy.x = enemy.patrolLeft;
                enemy.velocityX = Math.abs(enemy.velocityX); // Move right
            } else if (enemy.x + enemy.width >= enemy.patrolRight) {
                enemy.x = enemy.patrolRight - enemy.width;
                enemy.velocityX = -Math.abs(enemy.velocityX); // Move left
            }
        });
    },
    
    checkEnemyCollisions(player) {
        for (const enemy of this.enemies) {
            if (!enemy.active) continue;
            
            // Use dynamic collision box that matches current state
            const playerBox = player.getCollisionBox();
            
            // Check if player and enemy are colliding
            if (checkCollision(playerBox, enemy)) {
                // Determine collision direction
                const playerBottom = player.y + player.height;
                const playerCenterY = player.y + player.height / 2;
                const enemyCenterY = enemy.y + enemy.height / 2;
                
                // Check if this is a stomp (player coming from above with downward velocity)
                const isStompingFromAbove = playerBottom - player.velocityY <= enemy.y + enemy.height / 3;
                const hasDownwardVelocity = player.velocityY > 0;
                
                if (isStompingFromAbove && hasDownwardVelocity) {
                    // Stomp: defeat the enemy
                    this.defeatEnemy(enemy);
                    
                    // Give player a small bounce
                    player.velocityY = -8;
                    
                    return { type: 'stomp', enemy: enemy };
                } else {
                    // Side collision: damage the player
                    return { type: 'damage', enemy: enemy };
                }
            }
        }
        
        return null;
    },
    
    defeatEnemy(enemy) {
        // Mark enemy as inactive
        enemy.active = false;
        
        // Add score
        gameState.score += 50;
        scoreManager.checkAndUpdateHighScore(gameState.score);
        updateHUD();
        
        // Trigger explosion effect at enemy position
        const explosionX = enemy.x + enemy.width / 2;
        const explosionY = enemy.y + enemy.height / 2;
        particleSystem.createExplosionParticles(explosionX, explosionY, 12);
    },
    
    renderEnemies(ctx, camera) {
        this.enemies.forEach(enemy => {
            if (!enemy.active) return;
            
            // Camera offset is already applied by ctx.translate in draw()
            // So we use world coordinates directly
            
            // Draw enemy body (red color for visual distinction)
            ctx.fillStyle = '#FF4444';
            ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
            
            // Draw enemy outline
            ctx.strokeStyle = '#AA0000';
            ctx.lineWidth = 2;
            ctx.strokeRect(enemy.x, enemy.y, enemy.width, enemy.height);
            
            // Draw eyes to show direction
            const eyeSize = 4;
            const eyeY = enemy.y + 8;
            
            ctx.fillStyle = '#FFFFFF';
            if (enemy.velocityX > 0) {
                // Moving right - eyes on right side
                ctx.fillRect(enemy.x + enemy.width - 12, eyeY, eyeSize, eyeSize);
                ctx.fillRect(enemy.x + enemy.width - 12, eyeY + 10, eyeSize, eyeSize);
            } else {
                // Moving left - eyes on left side
                ctx.fillRect(enemy.x + 8, eyeY, eyeSize, eyeSize);
                ctx.fillRect(enemy.x + 8, eyeY + 10, eyeSize, eyeSize);
            }
        });
    }
};

// Particle System
const particleSystem = {
    particles: [],
    trailSpawnTimer: 0,
    trailSpawnInterval: 0.03, // Spawn trail particles every 30ms
    maxParticles: 500, // Limit to prevent performance issues
    
    createParticle(config) {
        // Check particle limit
        if (this.particles.length >= this.maxParticles) {
            // Remove oldest particle to make room
            this.particles.shift();
        }
        
        const particle = {
            x: config.x || 0,
            y: config.y || 0,
            velocityX: config.velocityX || 0,
            velocityY: config.velocityY || 0,
            lifetime: 0,
            maxLifetime: config.maxLifetime || 1.0,
            color: config.color || '#790ECB',
            size: config.size || 3,
            opacity: config.opacity || 1,
            rotation: config.rotation || 0,
            rotationSpeed: config.rotationSpeed || 0,
            type: config.type || 'default'
        };
        this.particles.push(particle);
        return particle;
    },
    
    createTrailParticle(x, y) {
        // Create trail particle with slight random offset
        const offsetX = (Math.random() - 0.5) * player.width * 0.5;
        const offsetY = (Math.random() - 0.5) * player.height * 0.5;
        
        this.createParticle({
            x: x + player.width / 2 + offsetX,
            y: y + player.height / 2 + offsetY,
            velocityX: (Math.random() - 0.5) * 20,
            velocityY: (Math.random() - 0.5) * 20,
            maxLifetime: 0.5,
            color: '#790ECB',
            size: 4,
            opacity: 0.8,
            type: 'trail'
        });
    },
    
    createExplosionParticles(x, y, count = 8) {
        // Create multiple particles in different directions
        const colors = ['#FFD700', '#FFA500', '#FF6347', '#FF4500', '#FFFF00']; // Gold, orange, red, yellow for contrast
        
        for (let i = 0; i < count; i++) {
            // Calculate angle for even distribution
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
            
            // Random speed for each particle
            const speed = 100 + Math.random() * 100;
            const velocityX = Math.cos(angle) * speed;
            const velocityY = Math.sin(angle) * speed;
            
            // Random color from contrasting palette
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            this.createParticle({
                x: x,
                y: y,
                velocityX: velocityX,
                velocityY: velocityY,
                maxLifetime: 0.6 + Math.random() * 0.4, // 0.6-1.0 seconds
                color: color,
                size: 3 + Math.random() * 3, // 3-6 pixels
                opacity: 1,
                type: 'explosion',
                gravity: 200 // Apply gravity to explosion particles
            });
        }
    },
    
    createSparkleParticles(x, y) {
        // Create sparkle particles with bright colors and high opacity
        const colors = ['#FFFFFF', '#FFD700', '#FFFF00', '#FFA500', '#00FFFF']; // White, gold, yellow, orange, cyan
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        // Random offset for variety
        const offsetX = (Math.random() - 0.5) * 30;
        const offsetY = (Math.random() - 0.5) * 30;
        
        this.createParticle({
            x: x + offsetX,
            y: y + offsetY,
            velocityX: (Math.random() - 0.5) * 10,
            velocityY: (Math.random() - 0.5) * 10,
            maxLifetime: 0.8 + Math.random() * 0.4, // 0.8-1.2 seconds
            color: color,
            size: 2 + Math.random() * 3, // 2-5 pixels, will vary during animation
            opacity: 0.9 + Math.random() * 0.1, // High opacity: 0.9-1.0
            type: 'sparkle',
            twinklePhase: Math.random() * Math.PI * 2, // Random starting phase for twinkling
            baseSize: 2 + Math.random() * 3 // Store base size for animation
        });
    },
    
    updateParticles(deltaTime) {
        // Update trail spawn timer
        this.trailSpawnTimer += deltaTime;
        
        // Update each particle
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            
            // Update lifetime
            particle.lifetime += deltaTime;
            
            // Remove expired particles
            if (particle.lifetime >= particle.maxLifetime) {
                this.particles.splice(i, 1);
                continue;
            }
            
            // Apply gravity to explosion and confetti particles
            if ((particle.type === 'explosion' || particle.type === 'confetti') && particle.gravity) {
                particle.velocityY += particle.gravity * deltaTime;
            }
            
            // Update position
            particle.x += particle.velocityX * deltaTime;
            particle.y += particle.velocityY * deltaTime;
            
            // Remove confetti particles that fall below the screen
            if (particle.type === 'confetti' && particle.y > canvas.height) {
                this.particles.splice(i, 1);
                continue;
            }
            
            // Update rotation (for confetti)
            particle.rotation += particle.rotationSpeed * deltaTime;
            
            // Update opacity based on lifetime (fade out)
            const lifetimeRatio = particle.lifetime / particle.maxLifetime;
            
            // Trail particles fade out smoothly
            if (particle.type === 'trail') {
                particle.opacity = 0.8 * (1 - lifetimeRatio);
            } else if (particle.type === 'sparkle') {
                // Sparkle particles twinkle with varying opacity and size
                particle.twinklePhase += deltaTime * 8; // Twinkle speed
                const twinkle = (Math.sin(particle.twinklePhase) + 1) / 2; // 0-1 oscillation
                
                // Vary opacity between 0.7 and 1.0 (high opacity)
                particle.opacity = 0.7 + twinkle * 0.3;
                
                // Vary size for twinkling effect
                particle.size = particle.baseSize * (0.7 + twinkle * 0.6);
                
                // Fade out near end of lifetime
                if (lifetimeRatio > 0.7) {
                    particle.opacity *= (1 - (lifetimeRatio - 0.7) / 0.3);
                }
            } else if (particle.type === 'confetti') {
                // Confetti maintains full opacity (no fade)
                particle.opacity = 1;
            } else {
                particle.opacity = 1 - lifetimeRatio;
            }
        }
    },
    
    generateTrailParticles(deltaTime) {
        // Check if player is moving (velocity threshold)
        const velocityMagnitude = Math.sqrt(player.velocityX * player.velocityX + player.velocityY * player.velocityY);
        const movementThreshold = 0.5;
        
        // Only generate trail particles if player is moving
        if (velocityMagnitude > movementThreshold) {
            // Check if enough time has passed to spawn a new particle
            if (this.trailSpawnTimer >= this.trailSpawnInterval) {
                this.createTrailParticle(player.x, player.y);
                this.trailSpawnTimer = 0;
            }
        } else {
            // Reset timer when stationary to reduce particle generation
            this.trailSpawnTimer = 0;
        }
    },
    
    checkPlayerProximityToPlatforms() {
        // Proximity threshold for sparkle generation
        const proximityThreshold = 60; // pixels
        
        // Check each platform
        for (const platform of platforms) {
            // Calculate closest point on platform to player center
            const playerCenterX = player.x + player.width / 2;
            const playerCenterY = player.y + player.height / 2;
            
            // Find closest point on platform rectangle
            const closestX = Math.max(platform.x, Math.min(playerCenterX, platform.x + platform.width));
            const closestY = Math.max(platform.y, Math.min(playerCenterY, platform.y + platform.height));
            
            // Calculate distance
            const distanceX = playerCenterX - closestX;
            const distanceY = playerCenterY - closestY;
            const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
            
            // If within threshold, return true and the closest point
            if (distance < proximityThreshold && distance > 0) {
                return { near: true, x: closestX, y: closestY };
            }
        }
        
        return { near: false };
    },
    
    generateSparkleParticles(deltaTime) {
        // Check if player is near any platform
        const proximity = this.checkPlayerProximityToPlatforms();
        
        if (proximity.near) {
            // Generate sparkle particles at a slower rate than trail particles
            const sparkleSpawnInterval = 0.08; // Every 80ms
            
            if (!this.sparkleSpawnTimer) {
                this.sparkleSpawnTimer = 0;
            }
            
            this.sparkleSpawnTimer += deltaTime;
            
            if (this.sparkleSpawnTimer >= sparkleSpawnInterval) {
                // Generate 1-2 sparkle particles
                const count = Math.random() < 0.5 ? 1 : 2;
                for (let i = 0; i < count; i++) {
                    this.createSparkleParticles(proximity.x, proximity.y);
                }
                this.sparkleSpawnTimer = 0;
            }
        } else {
            // Reset timer when not near platforms
            this.sparkleSpawnTimer = 0;
        }
    },
    
    createConfettiParticles(count = 30) {
        // Multiple bright colors including Kiro purple
        const colors = ['#790ECB', '#FFD700', '#FF1493', '#00FFFF', '#FF4500', '#00FF00', '#FFFF00', '#FF69B4'];
        
        // Spawn confetti from top of screen
        for (let i = 0; i < count; i++) {
            // Random X position across the screen width (accounting for camera)
            const x = camera.x + Math.random() * canvas.width;
            
            // Spawn from top of screen or slightly above
            const y = -20 - Math.random() * 50;
            
            // Random horizontal velocity (slight drift)
            const velocityX = (Math.random() - 0.5) * 100;
            
            // Initial downward velocity
            const velocityY = Math.random() * 50 + 50; // 50-100 pixels per second
            
            // Random color from the palette
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            // Random rotation and rotation speed
            const rotation = Math.random() * Math.PI * 2;
            const rotationSpeed = (Math.random() - 0.5) * 8; // -4 to 4 radians per second
            
            this.createParticle({
                x: x,
                y: y,
                velocityX: velocityX,
                velocityY: velocityY,
                maxLifetime: 5.0, // Long lifetime for confetti
                color: color,
                size: 6 + Math.random() * 4, // 6-10 pixels
                opacity: 1,
                rotation: rotation,
                rotationSpeed: rotationSpeed,
                type: 'confetti',
                gravity: 150 // Apply gravity for falling motion
            });
        }
    },
    
    renderParticles(ctx, camera) {
        ctx.save();
        
        this.particles.forEach(particle => {
            ctx.globalAlpha = particle.opacity;
            ctx.fillStyle = particle.color;
            
            // Apply camera offset for particles
            // Note: Particles are rendered AFTER ctx.restore() in draw(), 
            // so they need their own camera offset
            const screenX = particle.x - camera.x;
            const screenY = particle.y;
            
            // Draw particle
            if (particle.rotation !== 0) {
                // Draw rotated particle (for confetti)
                ctx.save();
                ctx.translate(screenX, screenY);
                ctx.rotate(particle.rotation);
                ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
                ctx.restore();
            } else {
                // Draw simple circle particle
                ctx.beginPath();
                ctx.arc(screenX, screenY, particle.size, 0, Math.PI * 2);
                ctx.fill();
            }
        });
        
        ctx.restore();
    },
    
    clear() {
        this.particles = [];
    }
};

// Bomb System
const bombSystem = {
    activeBombs: [],
    
    throwBomb(player) {
        // Only throw bomb if player is in Bomb state
        if (player.state !== playerStates.BOMB) {
            return;
        }
        
        // Create bomb at player position
        const bomb = {
            x: player.x + player.width / 2 - 7.5, // Center bomb on player
            y: player.y + player.height / 2 - 7.5,
            width: 15,
            height: 15,
            velocityX: player.velocityX >= 0 ? 200 : -200, // Throw in direction player is facing (based on velocity)
            velocityY: -50, // Slight upward arc
            timer: 3.0,
            explosionRadius: player.baseWidth * 2, // 2x player base width
            active: true
        };
        
        this.activeBombs.push(bomb);
    },
    
    updateBombs(deltaTime) {
        for (let i = this.activeBombs.length - 1; i >= 0; i--) {
            const bomb = this.activeBombs[i];
            
            if (!bomb.active) {
                this.activeBombs.splice(i, 1);
                continue;
            }
            
            // Apply physics
            bomb.velocityY += player.gravity * 100 * deltaTime; // Apply gravity
            bomb.x += bomb.velocityX * deltaTime;
            bomb.y += bomb.velocityY * deltaTime;
            
            // Decrement timer
            bomb.timer -= deltaTime;
            
            // Trigger explosion when timer reaches 0
            if (bomb.timer <= 0) {
                this.explodeBomb(bomb);
                this.activeBombs.splice(i, 1);
            }
        }
    },
    
    explodeBomb(bomb) {
        // Create explosion visual effect
        const explosionX = bomb.x + bomb.width / 2;
        const explosionY = bomb.y + bomb.height / 2;
        particleSystem.createExplosionParticles(explosionX, explosionY, 20);
        
        // Check all entities in radius
        // Check enemies
        enemySystem.enemies.forEach(enemy => {
            if (enemy.active && this.checkExplosionRadius(bomb, enemy)) {
                enemySystem.defeatEnemy(enemy);
            }
        });
        
        // Check player
        // Use dynamic collision box that matches current state
        const playerBox = player.getCollisionBox();
        if (this.checkExplosionRadius(bomb, playerBox)) {
            // Apply 2 damage to player
            player.takeDamage(2);
        }
    },
    
    checkExplosionRadius(bomb, entity) {
        // Calculate distance between bomb center and entity center
        const bombCenterX = bomb.x + bomb.width / 2;
        const bombCenterY = bomb.y + bomb.height / 2;
        const entityCenterX = entity.x + entity.width / 2;
        const entityCenterY = entity.y + entity.height / 2;
        
        const distanceX = bombCenterX - entityCenterX;
        const distanceY = bombCenterY - entityCenterY;
        const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
        
        // Check if within explosion radius
        return distance <= bomb.explosionRadius;
    },
    
    renderBombs(ctx, camera) {
        this.activeBombs.forEach(bomb => {
            // Camera offset is already applied by ctx.translate in draw()
            // So we use world coordinates directly
            
            // Draw explosion radius indicator (semi-transparent circle)
            ctx.globalAlpha = 0.2;
            ctx.fillStyle = '#FF4500';
            ctx.beginPath();
            ctx.arc(bomb.x + bomb.width / 2, bomb.y + bomb.height / 2, bomb.explosionRadius, 0, Math.PI * 2);
            ctx.fill();
            
            // Draw radius outline
            ctx.globalAlpha = 0.5;
            ctx.strokeStyle = '#FF4500';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(bomb.x + bomb.width / 2, bomb.y + bomb.height / 2, bomb.explosionRadius, 0, Math.PI * 2);
            ctx.stroke();
            
            ctx.globalAlpha = 1.0;
            
            // Draw bomb body (black sphere)
            ctx.fillStyle = '#000000';
            ctx.beginPath();
            ctx.arc(bomb.x + bomb.width / 2, bomb.y + bomb.height / 2, bomb.width / 2, 0, Math.PI * 2);
            ctx.fill();
            
            // Draw fuse
            ctx.strokeStyle = '#8B4513'; // Brown
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(bomb.x + bomb.width / 2, bomb.y);
            ctx.lineTo(bomb.x + bomb.width / 2 - 3, bomb.y - 5);
            ctx.stroke();
            
            // Draw spark at end of fuse (flashing based on timer)
            const flashSpeed = 5; // flashes per second
            const flashPhase = (3.0 - bomb.timer) * flashSpeed;
            const isVisible = Math.floor(flashPhase) % 2 === 0;
            
            if (isVisible) {
                ctx.fillStyle = '#FF4500';
                ctx.beginPath();
                ctx.arc(bomb.x + bomb.width / 2 - 3, bomb.y - 5, 2, 0, Math.PI * 2);
                ctx.fill();
            }
            
            // Draw timer text above bomb
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.fillText(Math.ceil(bomb.timer).toString(), bomb.x + bomb.width / 2, bomb.y - 10);
        });
    }
};

// Input
const keys = {};

window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    
    // Attack button (X key or Shift key)
    if ((e.key === 'x' || e.key === 'X' || e.key === 'Shift') && player.state === playerStates.BOMB) {
        bombSystem.throwBomb(player);
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Update player
function updatePlayer(deltaTime) {
    // Update invincibility timer
    player.updateInvincibility(deltaTime);
    
    // Horizontal movement
    if (keys['ArrowLeft'] || keys['a']) {
        player.velocityX = -player.speed;
    } else if (keys['ArrowRight'] || keys['d']) {
        player.velocityX = player.speed;
    } else {
        player.velocityX *= player.friction;
    }

    // Jump
    if ((keys['ArrowUp'] || keys['w'] || keys[' ']) && player.isGrounded) {
        player.velocityY = -player.jumpPower;
        player.isGrounded = false;
    }

    // Apply gravity
    player.velocityY += player.gravity;

    // Update position
    player.x += player.velocityX;
    player.y += player.velocityY;

    // Track previous grounded state before checking collisions
    player.wasGrounded = player.isGrounded;
    
    // Check ground collision
    player.isGrounded = false;
    
    platforms.forEach(platform => {
        // Use dynamic collision box that matches current state
        const playerBox = player.getCollisionBox();
        if (checkCollision(playerBox, platform)) {
            // Top collision (landing on platform)
            if (player.velocityY > 0 && player.y + player.height - player.velocityY <= platform.y) {
                player.y = platform.y - player.height;
                player.velocityY = 0;
                player.isGrounded = true;
            }
            // Bottom collision
            else if (player.velocityY < 0 && player.y - player.velocityY >= platform.y + platform.height) {
                // Create explosion particles at collision point
                const explosionX = player.x + player.width / 2;
                const explosionY = platform.y + platform.height;
                particleSystem.createExplosionParticles(explosionX, explosionY, 6);
                
                player.y = platform.y + platform.height;
                player.velocityY = 0;
            }
            // Side collisions
            else {
                if (player.velocityX > 0) {
                    // Create explosion particles at collision point
                    const explosionX = platform.x;
                    const explosionY = player.y + player.height / 2;
                    particleSystem.createExplosionParticles(explosionX, explosionY, 6);
                    
                    player.x = platform.x - player.width;
                } else if (player.velocityX < 0) {
                    // Create explosion particles at collision point
                    const explosionX = platform.x + platform.width;
                    const explosionY = player.y + player.height / 2;
                    particleSystem.createExplosionParticles(explosionX, explosionY, 6);
                    
                    player.x = platform.x + platform.width;
                }
                player.velocityX = 0;
            }
        }
    });
    
    // Generate landing particles only on transition from airborne to grounded
    // This ensures particles only appear when actually landing, not while standing
    if (player.isGrounded && !player.wasGrounded) {
        // Just landed - create explosion particles at landing point
        const explosionX = player.x + player.width / 2;
        const explosionY = player.y + player.height; // Bottom of player
        particleSystem.createExplosionParticles(explosionX, explosionY, 8);
    }

    // Check collectibles
    collectibles.forEach(collectible => {
        // Use dynamic collision box that matches current state
        const playerBox = player.getCollisionBox();
        if (!collectible.collected && checkCollision(playerBox, collectible)) {
            collectible.collected = true;
            gameState.score += 10;
            scoreManager.checkAndUpdateHighScore(gameState.score);
            updateHUD();
        }
    });

    // Check goal
    // Use dynamic collision box that matches current state
    const playerBox = player.getCollisionBox();
    if (checkCollision(playerBox, goal)) {
        levelComplete();
    }
    
    // Check enemy collisions
    const enemyCollision = enemySystem.checkEnemyCollisions(player);
    if (enemyCollision) {
        if (enemyCollision.type === 'damage') {
            // Apply damage to player
            player.takeDamage(1);
        }
        // Note: stomp case is already handled in checkEnemyCollisions (enemy defeated, player bounces)
    }
    
    // Check item box collisions
    itemBoxSystem.checkBoxCollision(player);

    // Fall off map
    if (player.y > canvas.height + 100) {
        loseLife();
    }
}

// Collision detection
function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// Update camera
function updateCamera() {
    const targetX = player.x - canvas.width / 2 + player.width / 2;
    camera.x += (targetX - camera.x) * camera.smoothness;
    
    // Keep camera in bounds
    camera.x = Math.max(0, camera.x);
}

// Draw
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    ctx.save();
    ctx.translate(-camera.x, 0);
    
    // Draw platforms
    ctx.fillStyle = '#4a4a4a';
    platforms.forEach(platform => {
        ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
        ctx.strokeStyle = '#790ECB';
        ctx.lineWidth = 2;
        ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
    });
    
    // Draw collectibles
    collectibles.forEach(collectible => {
        if (!collectible.collected) {
            ctx.fillStyle = '#790ECB';
            ctx.beginPath();
            ctx.arc(collectible.x + collectible.width / 2, collectible.y + collectible.height / 2, 
                    collectible.width / 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#9a3de0';
            ctx.lineWidth = 2;
            ctx.stroke();
        }
    });
    
    // Draw goal
    ctx.fillStyle = '#00ff00';
    ctx.fillRect(goal.x, goal.y, goal.width, goal.height);
    ctx.strokeStyle = '#00aa00';
    ctx.lineWidth = 3;
    ctx.strokeRect(goal.x, goal.y, goal.width, goal.height);
    
    // Draw enemies
    enemySystem.renderEnemies(ctx, camera);
    
    // Draw item boxes
    itemBoxSystem.renderBoxes(ctx, camera);
    
    // Draw items
    itemBoxSystem.renderItems(ctx, camera);
    
    // Draw bombs
    bombSystem.renderBombs(ctx, camera);
    
    // Draw player
    // Apply invincibility flashing effect
    if (player.invincible) {
        // Flash by alternating opacity
        const flashSpeed = 10; // flashes per second
        const flashPhase = (Date.now() / 1000) * flashSpeed;
        const isVisible = Math.floor(flashPhase) % 2 === 0;
        
        if (!isVisible) {
            ctx.globalAlpha = 0.3;
        }
    }
    
    // Draw player with state-based visual indicators
    if (player.image.complete) {
        ctx.drawImage(player.image, player.x, player.y, player.width, player.height);
    } else {
        ctx.fillStyle = '#790ECB';
        ctx.fillRect(player.x, player.y, player.width, player.height);
    }
    
    // Draw state indicator
    if (player.state === playerStates.LARGE) {
        // Draw a subtle glow for Large state
        ctx.strokeStyle = '#00FF00';
        ctx.lineWidth = 3;
        ctx.strokeRect(player.x - 2, player.y - 2, player.width + 4, player.height + 4);
    } else if (player.state === playerStates.BOMB) {
        // Draw a red glow for Bomb state
        ctx.strokeStyle = '#FF4500';
        ctx.lineWidth = 3;
        ctx.strokeRect(player.x - 2, player.y - 2, player.width + 4, player.height + 4);
    }
    
    // Reset alpha
    ctx.globalAlpha = 1.0;
    
    ctx.restore();
    
    // Draw particles (after restoring context, so they use camera offset from renderParticles)
    particleSystem.renderParticles(ctx, camera);
}

// Update HUD
function updateHUD() {
    document.getElementById('score').textContent = gameState.score;
    document.getElementById('highScore').textContent = gameState.highScore;
    document.getElementById('lives').textContent = gameState.lives;
    document.getElementById('timer').textContent = timer.getDisplayTime();
    document.getElementById('difficulty').textContent = levelGenerator.currentDifficulty;
    
    // Update player state display
    const stateElement = document.getElementById('playerState');
    if (stateElement) {
        const stateText = player.state.charAt(0).toUpperCase() + player.state.slice(1);
        stateElement.textContent = stateText;
        
        // Color code the state
        if (player.state === playerStates.NORMAL) {
            stateElement.style.color = '#FFFFFF';
        } else if (player.state === playerStates.LARGE) {
            stateElement.style.color = '#00FF00';
        } else if (player.state === playerStates.BOMB) {
            stateElement.style.color = '#FF4500';
        }
    }
}

// Lose life
function loseLife() {
    gameState.lives--;
    updateHUD();
    
    if (gameState.lives <= 0) {
        gameOver();
    } else {
        resetPlayerPosition();
    }
}

// Reset player position
function resetPlayerPosition() {
    player.x = 100;
    player.y = 100;
    player.velocityX = 0;
    player.velocityY = 0;
    player.isGrounded = false;
    player.wasGrounded = false;
    player.setState(playerStates.NORMAL);
    player.invincible = false;
    player.invincibilityTimer = 0;
    camera.x = 0;
}

// Game over
function gameOver() {
    gameState.isGameOver = true;
    scoreManager.checkAndUpdateHighScore(gameState.score);
    document.getElementById('finalScore').textContent = gameState.score;
    document.getElementById('gameOver').classList.remove('hidden');
}

// Level complete
function levelComplete() {
    gameState.isLevelComplete = true;
    timer.stop();
    scoreManager.checkAndUpdateHighScore(gameState.score);
    
    // Increase difficulty for next level
    levelGenerator.increaseDifficulty();
    
    document.getElementById('completeScore').textContent = gameState.score;
    document.getElementById('levelComplete').classList.remove('hidden');
}

// Load level data into game state
function loadLevel(levelData) {
    // Update platforms
    platforms.length = 0;
    platforms.push(...levelData.platforms);
    
    // Update goal
    goal.x = levelData.goal.x;
    goal.y = levelData.goal.y;
    goal.width = levelData.goal.width;
    goal.height = levelData.goal.height;
    
    // Update enemies with generated data
    enemySystem.enemies.length = 0;
    enemySystem.enemies.push(...levelData.enemies);
    
    // Update item boxes with generated data
    itemBoxSystem.boxes.length = 0;
    itemBoxSystem.boxes.push(...levelData.itemBoxes);
    
    // Update collectibles (will be implemented in future tasks)
    // collectibles = levelData.collectibles;
}

// Restart game
function restartGame() {
    gameState.score = 0;
    gameState.lives = 3;
    gameState.isGameOver = false;
    gameState.isLevelComplete = false;
    
    // Reset difficulty and use predefined level
    levelGenerator.currentDifficulty = 1;
    
    resetPlayerPosition();
    enemySystem.initializeEnemies();
    itemBoxSystem.initializeBoxes();
    bombSystem.activeBombs = [];
    timer.start();
    
    collectibles.forEach(c => c.collected = false);
    particleSystem.clear();
    
    updateHUD();
    document.getElementById('gameOver').classList.add('hidden');
    document.getElementById('levelComplete').classList.add('hidden');
    
    lastTime = performance.now();
    gameLoop(lastTime);
}

// Next level (generate new level with increased difficulty)
function nextLevel() {
    gameState.isLevelComplete = false;
    
    // Generate new level with current difficulty
    const newLevelData = levelGenerator.generateLevel(levelGenerator.currentDifficulty);
    
    // Load the generated level (includes enemies and item boxes)
    loadLevel(newLevelData);
    
    resetPlayerPosition();
    // Don't call enemySystem.initializeEnemies() - enemies are loaded from levelData
    // Don't call itemBoxSystem.initializeBoxes() - item boxes are loaded from levelData
    bombSystem.activeBombs = [];
    timer.start();
    
    collectibles.forEach(c => c.collected = false);
    particleSystem.clear();
    
    updateHUD();
    document.getElementById('levelComplete').classList.add('hidden');
    
    lastTime = performance.now();
    gameLoop(lastTime);
}

// Event listeners
document.getElementById('restartBtn').addEventListener('click', restartGame);
document.getElementById('nextLevelBtn').addEventListener('click', nextLevel);

// Game loop
let lastTime = performance.now();
const MAX_DELTA_TIME = 0.1; // Cap delta time to prevent large jumps

function gameLoop(currentTime) {
    if (!gameState.isGameOver && !gameState.isLevelComplete) {
        // Calculate delta time in seconds
        let deltaTime = (currentTime - lastTime) / 1000;
        lastTime = currentTime;
        
        // Cap delta time to prevent physics issues when tab is inactive
        deltaTime = Math.min(deltaTime, MAX_DELTA_TIME);
        
        updatePlayer(deltaTime);
        updateCamera();
        timer.update(deltaTime);
        enemySystem.updateEnemies();
        itemBoxSystem.updateItems(deltaTime);
        bombSystem.updateBombs(deltaTime);
        particleSystem.generateTrailParticles(deltaTime);
        particleSystem.generateSparkleParticles(deltaTime);
        particleSystem.updateParticles(deltaTime);
        updateHUD();
        draw();
        requestAnimationFrame(gameLoop);
    }
}

// Initialize game
function initGame() {
    gameState.highScore = scoreManager.loadHighScore();
    enemySystem.initializeEnemies();
    itemBoxSystem.initializeBoxes();
    timer.start();
    updateHUD();
    lastTime = performance.now();
    gameLoop(lastTime);
}

// Start game
initGame();
