// Integration test for enemy placement in level generation
// Run this in the browser console while the game is running

console.log('=== Enemy Placement Integration Test ===');

// Test the level generator directly
function testLevelGeneration() {
    console.log('\n--- Testing Level Generation ---');
    
    for (let difficulty = 1; difficulty <= 5; difficulty++) {
        const levelData = levelGenerator.generateLevel(difficulty);
        
        console.log(`\nDifficulty ${difficulty}:`);
        console.log(`  Platforms: ${levelData.platforms.length}`);
        console.log(`  Enemies: ${levelData.enemies.length}`);
        console.log(`  Expected enemies: ${levelGenerator.calculateEnemyCount(difficulty)}`);
        
        // Verify enemy count matches expected
        const expectedCount = levelGenerator.calculateEnemyCount(difficulty);
        if (levelData.enemies.length === expectedCount) {
            console.log(`  ✓ Enemy count correct`);
        } else {
            console.error(`  ✗ Enemy count mismatch! Expected ${expectedCount}, got ${levelData.enemies.length}`);
        }
        
        // Verify enemies are on platforms
        let enemiesOnPlatforms = 0;
        levelData.enemies.forEach(enemy => {
            const enemyBottom = enemy.y + enemy.height;
            
            for (const platform of levelData.platforms) {
                if (Math.abs(enemyBottom - platform.y) < 1 && 
                    enemy.x >= platform.x - 50 && 
                    enemy.x <= platform.x + platform.width + 50) {
                    enemiesOnPlatforms++;
                    break;
                }
            }
        });
        
        if (enemiesOnPlatforms === levelData.enemies.length) {
            console.log(`  ✓ All enemies on platforms`);
        } else {
            console.error(`  ✗ ${levelData.enemies.length - enemiesOnPlatforms} enemies not on platforms`);
        }
        
        // Verify no enemies on starting platform
        const startPlatform = levelData.platforms[0];
        let enemiesOnStart = 0;
        levelData.enemies.forEach(enemy => {
            const enemyBottom = enemy.y + enemy.height;
            if (Math.abs(enemyBottom - startPlatform.y) < 1 && 
                enemy.x >= startPlatform.x && 
                enemy.x <= startPlatform.x + startPlatform.width) {
                enemiesOnStart++;
            }
        });
        
        if (enemiesOnStart === 0) {
            console.log(`  ✓ No enemies on starting platform`);
        } else {
            console.error(`  ✗ ${enemiesOnStart} enemies on starting platform`);
        }
        
        // Verify patrol boundaries
        let validPatrols = 0;
        levelData.enemies.forEach(enemy => {
            if (enemy.patrolLeft < enemy.patrolRight && 
                enemy.x >= enemy.patrolLeft && 
                enemy.x + enemy.width <= enemy.patrolRight) {
                validPatrols++;
            }
        });
        
        if (validPatrols === levelData.enemies.length) {
            console.log(`  ✓ All patrol boundaries valid`);
        } else {
            console.error(`  ✗ ${levelData.enemies.length - validPatrols} enemies have invalid patrol boundaries`);
        }
    }
}

// Test enemy count calculation
function testEnemyCountCalculation() {
    console.log('\n--- Testing Enemy Count Calculation ---');
    
    const testCases = [
        { difficulty: 1, expected: 3 },
        { difficulty: 2, expected: 5 },
        { difficulty: 3, expected: 7 },
        { difficulty: 5, expected: 11 },
        { difficulty: 10, expected: 21 }
    ];
    
    let allPassed = true;
    testCases.forEach(test => {
        const actual = levelGenerator.calculateEnemyCount(test.difficulty);
        const passed = actual === test.expected;
        
        if (passed) {
            console.log(`✓ Difficulty ${test.difficulty}: ${actual} enemies (expected ${test.expected})`);
        } else {
            console.error(`✗ Difficulty ${test.difficulty}: ${actual} enemies (expected ${test.expected})`);
            allPassed = false;
        }
    });
    
    return allPassed;
}

// Run all tests
testEnemyCountCalculation();
testLevelGeneration();

console.log('\n=== Test Complete ===');
console.log('To test in-game, complete a level and observe enemy placement in the next level.');
console.log('Enemy count should increase with each level completion.');
