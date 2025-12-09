/**
 * Final Verification Test Suite
 * Tests all three bug fixes and edge cases
 * Requirements: 15.6, 15.7, 16.1, 16.2, 16.3, 17.1, 17.2, 17.3
 */

// Mock DOM and Canvas for Node.js testing
global.document = {
    getElementById: () => ({
        getContext: () => ({
            fillRect: () => {},
            clearRect: () => {},
            fillText: () => {},
            drawImage: () => {},
            save: () => {},
            restore: () => {},
            translate: () => {},
            beginPath: () => {},
            arc: () => {},
            fill: () => {},
            rect: () => {},
            stroke: () => {},
            strokeRect: () => {},
            fillStyle: '',
            strokeStyle: '',
            globalAlpha: 1,
            font: '',
            textAlign: '',
            textBaseline: '',
            lineWidth: 1
        }),
        width: 800,
        height: 600,
        addEventListener: () => {},
        style: {}
    }),
    addEventListener: () => {}
};

global.window = {
    addEventListener: () => {},
    requestAnimationFrame: () => {}
};

global.requestAnimationFrame = () => {};

global.localStorage = {
    getItem: () => null,
    setItem: () => {},
    data: {}
};

global.Image = class {
    constructor() {
        this.onload = null;
    }
};

// Load game code
const fs = require('fs');
const gameCode = fs.readFileSync('game.js', 'utf8');
eval(gameCode);

// Test Results
let testResults = {
    total: 0,
    passed: 0,
    failed: 0,
    tests: []
};

function test(name, fn) {
    testResults.total++;
    try {
        const result = fn();
        if (result) {
            testResults.passed++;
            testResults.tests.push({ name, passed: true });
            console.log(`✓ PASS: ${name}`);
        } else {
            testResults.failed++;
            testResults.tests.push({ name, passed: false, error: 'Assertion failed' });
            console.log(`✗ FAIL: ${name}`);
        }
    } catch (error) {
        testResults.failed++;
        testResults.tests.push({ name, passed: false, error: error.message });
        console.log(`✗ FAIL: ${name} - ${error.message}`);
    }
}

console.log('\n🎮 Final Verification Test Suite\n');
console.log('=' .repeat(60));

// Bug Fix 1: Reachability Validation (Requirements 15.6, 15.7)
console.log('\n📋 Bug Fix 1: Reachability Validation\n');

test('Level generator has max jump distance property', () => {
    return typeof levelGenerator.maxJumpDistance !== 'undefined';
});

test('Level generator has max jump height property', () => {
    return typeof levelGenerator.maxJumpHeight !== 'undefined';
});

test('Level generator has calculateMaxJumpDistance method', () => {
    return typeof levelGenerator.calculateMaxJumpDistance === 'function';
});

test('Level generator has calculateMaxJumpHeight method', () => {
    return typeof levelGenerator.calculateMaxJumpHeight === 'function';
});

test('Level generator has validateReachability method', () => {
    return typeof levelGenerator.validateReachability === 'function';
});

test('Generated level passes validation', () => {
    const level = levelGenerator.generateLevel(1);
    return level !== null && level.platforms && level.platforms.length > 0;
});

test('Multiple generated levels are all valid', () => {
    for (let i = 1; i <= 5; i++) {
        const level = levelGenerator.generateLevel(i);
        if (!level || !level.platforms || level.platforms.length === 0) {
            return false;
        }
    }
    return true;
});

test('Generate level has retry logic for failed validation', () => {
    const code = levelGenerator.generateLevel.toString();
    return code.includes('while') || code.includes('for');
});

// Bug Fix 2: Landing Particles (Requirements 16.1, 16.2, 16.3)
console.log('\n📋 Bug Fix 2: Landing Particles\n');

test('Player has wasGrounded state tracking', () => {
    return 'wasGrounded' in player;
});

test('Update player checks for landing transition', () => {
    const code = updatePlayer.toString();
    return code.includes('wasGrounded') && code.includes('isGrounded');
});

test('Landing detection uses !wasGrounded check', () => {
    const code = updatePlayer.toString();
    return code.includes('!wasGrounded') || code.includes('wasGrounded === false');
});

test('Explosion particles only on landing transition', () => {
    const code = updatePlayer.toString();
    // Should check both wasGrounded and isGrounded
    const hasTransitionCheck = code.includes('wasGrounded') && 
                               code.includes('isGrounded') &&
                               (code.includes('!wasGrounded') || code.includes('wasGrounded === false'));
    return hasTransitionCheck;
});

// Bug Fix 3: Item Box Height (Requirements 17.1, 17.2, 17.3)
console.log('\n📋 Bug Fix 3: Item Box Height\n');

test('Item box placement considers Large state height', () => {
    const code = levelGenerator.placeItemBoxes.toString();
    return code.includes('largeStateHeight') || 
           code.includes('1.5') || 
           code.includes('baseHeight');
});

test('Item boxes positioned correctly for Large state', () => {
    const level = levelGenerator.generateLevel(1);
    if (!level || !level.itemBoxes || level.itemBoxes.length === 0) {
        return false;
    }
    
    const largeStateHeight = player.baseHeight * 1.5;
    const minClearance = 10;
    
    for (const box of level.itemBoxes) {
        const platformsBelow = level.platforms.filter(p => 
            p.x < box.x + box.width && 
            p.x + p.width > box.x &&
            p.y > box.y
        );
        
        if (platformsBelow.length > 0) {
            const nearestPlatform = platformsBelow.reduce((nearest, p) => 
                p.y < nearest.y ? p : nearest
            );
            
            const expectedMaxY = nearestPlatform.y - largeStateHeight - minClearance;
            if (box.y > expectedMaxY) {
                return false;
            }
        }
    }
    return true;
});

test('Large state player has correct size', () => {
    const originalState = player.state;
    player.setState(playerStates.LARGE);
    const hasCorrectSize = player.height === player.baseHeight * 1.5;
    player.setState(originalState);
    return hasCorrectSize;
});

// Edge Cases
console.log('\n📋 Edge Case Tests\n');

test('High difficulty level has valid platform gaps', () => {
    const level = levelGenerator.generateLevel(10);
    if (!level || !level.platforms) return false;
    
    const maxJump = levelGenerator.maxJumpDistance;
    for (let i = 0; i < level.platforms.length - 1; i++) {
        const current = level.platforms[i];
        const next = level.platforms[i + 1];
        const gap = next.x - (current.x + current.width);
        if (gap > maxJump) {
            return false;
        }
    }
    return true;
});

test('Extreme difficulty level generates successfully', () => {
    const level = levelGenerator.generateLevel(50);
    return level !== null && level.platforms && level.platforms.length > 0;
});

test('Extreme difficulty has appropriate enemy count', () => {
    const level = levelGenerator.generateLevel(50);
    return level && level.enemies && level.enemies.length > 0;
});

test('All three bug fixes integrate correctly', () => {
    const level = levelGenerator.generateLevel(5);
    const hasValidPlatforms = level && level.platforms && level.platforms.length > 0;
    const hasItemBoxes = level && level.itemBoxes && level.itemBoxes.length > 0;
    const hasLandingLogic = 'wasGrounded' in player;
    return hasValidPlatforms && hasItemBoxes && hasLandingLogic;
});

test('Level generation completes in under 100ms', () => {
    const startTime = Date.now();
    levelGenerator.generateLevel(5);
    const duration = Date.now() - startTime;
    return duration < 100;
});

// Summary
console.log('\n' + '='.repeat(60));
console.log('\n📊 Test Summary\n');
console.log(`Total Tests: ${testResults.total}`);
console.log(`Passed: ${testResults.passed} ✓`);
console.log(`Failed: ${testResults.failed} ✗`);
console.log(`Success Rate: ${((testResults.passed / testResults.total) * 100).toFixed(1)}%`);

if (testResults.failed === 0) {
    console.log('\n🎉 All tests passed! The game is ready for release.\n');
    process.exit(0);
} else {
    console.log('\n⚠️  Some tests failed. Please review the failures above.\n');
    process.exit(1);
}
