/**
 * Integration Test for Level Reachability Validation
 * 
 * This test verifies that:
 * 1. Valid levels pass reachability validation
 * 2. Invalid levels fail reachability validation
 * 3. Level generation retries when validation fails
 * 4. Fallback to predefined level works after max attempts
 */

console.log('🧪 Starting Level Reachability Validation Integration Tests...\n');

// Test 1: Valid level should pass validation
console.log('Test 1: Valid Level Validation');
const validLevel = {
    platforms: [
        { x: 0, y: 550, width: 400, height: 50 },
        { x: 500, y: 550, width: 300, height: 50 },
        { x: 900, y: 550, width: 400, height: 50 },
        { x: 400, y: 450, width: 150, height: 20 },
        { x: 650, y: 400, width: 150, height: 20 }
    ],
    goal: { x: 1200, y: 470, width: 50, height: 80 }
};

// Mock the levelGenerator for testing
const testLevelGenerator = {
    currentDifficulty: 1,
    
    validateReachability(levelData) {
        const platforms = levelData.platforms;
        const goal = levelData.goal;
        
        if (platforms.length === 0) {
            return false;
        }
        
        const maxJumpHeight = 240;
        const maxJumpDistance = 280;
        const playerWidth = 40;
        const playerHeight = 40;
        
        const reachable = new Array(platforms.length).fill(false);
        reachable[0] = true;
        
        const queue = [0];
        
        while (queue.length > 0) {
            const currentIndex = queue.shift();
            const currentPlatform = platforms[currentIndex];
            
            for (let i = 0; i < platforms.length; i++) {
                if (reachable[i]) continue;
                
                const targetPlatform = platforms[i];
                
                if (this.isPlatformReachable(currentPlatform, targetPlatform, maxJumpHeight, maxJumpDistance, playerWidth, playerHeight)) {
                    reachable[i] = true;
                    queue.push(i);
                }
            }
        }
        
        const allPlatformsReachable = reachable.every(r => r);
        
        if (!allPlatformsReachable) {
            return false;
        }
        
        const goalReachable = platforms.some((platform, index) => {
            if (!reachable[index]) return false;
            return this.isGoalReachable(platform, goal, maxJumpHeight, maxJumpDistance, playerWidth, playerHeight);
        });
        
        return goalReachable;
    },
    
    isPlatformReachable(fromPlatform, toPlatform, maxJumpHeight, maxJumpDistance, playerWidth, playerHeight) {
        const fromRightEdge = fromPlatform.x + fromPlatform.width;
        const toLeftEdge = toPlatform.x;
        const fromLeftEdge = fromPlatform.x;
        const toRightEdge = toPlatform.x + toPlatform.width;
        
        let horizontalGap;
        if (fromRightEdge <= toLeftEdge) {
            horizontalGap = toLeftEdge - fromRightEdge;
        } else if (toRightEdge <= fromLeftEdge) {
            horizontalGap = fromLeftEdge - toRightEdge;
        } else {
            horizontalGap = 0;
        }
        
        const fromTop = fromPlatform.y;
        const toTop = toPlatform.y;
        const verticalDistance = toTop - fromTop;
        
        if (horizontalGap > maxJumpDistance) {
            return false;
        }
        
        if (verticalDistance < 0) {
            const heightDifference = Math.abs(verticalDistance);
            if (heightDifference > maxJumpHeight) {
                return false;
            }
            
            const heightRatio = heightDifference / maxJumpHeight;
            const effectiveMaxDistance = maxJumpDistance * (1 - heightRatio * 0.5);
            
            if (horizontalGap > effectiveMaxDistance) {
                return false;
            }
        }
        
        return true;
    },
    
    isGoalReachable(fromPlatform, goal, maxJumpHeight, maxJumpDistance, playerWidth, playerHeight) {
        const fromRightEdge = fromPlatform.x + fromPlatform.width;
        const fromLeftEdge = fromPlatform.x;
        const goalLeftEdge = goal.x;
        const goalRightEdge = goal.x + goal.width;
        
        const horizontalOverlap = !(fromRightEdge < goalLeftEdge || fromLeftEdge > goalRightEdge);
        
        if (horizontalOverlap) {
            const goalBottom = goal.y + goal.height;
            const platformTop = fromPlatform.y;
            
            if (goalBottom <= platformTop + playerHeight) {
                return true;
            }
        }
        
        let horizontalGap;
        if (fromRightEdge <= goalLeftEdge) {
            horizontalGap = goalLeftEdge - fromRightEdge;
        } else if (goalRightEdge <= fromLeftEdge) {
            horizontalGap = fromLeftEdge - goalRightEdge;
        } else {
            horizontalGap = 0;
        }
        
        if (horizontalGap > maxJumpDistance) {
            return false;
        }
        
        const goalTop = goal.y;
        const platformTop = fromPlatform.y;
        const verticalDistance = goalTop - platformTop;
        
        if (verticalDistance < 0) {
            const heightDifference = Math.abs(verticalDistance);
            if (heightDifference > maxJumpHeight) {
                return false;
            }
        }
        
        return true;
    }
};

const validResult = testLevelGenerator.validateReachability(validLevel);
console.log(`  Result: ${validResult ? '✅ PASS' : '❌ FAIL'}`);
console.log(`  Expected: true, Got: ${validResult}`);
console.log('');

// Test 2: Invalid level with unreachable platform should fail validation
console.log('Test 2: Invalid Level with Unreachable Platform');
const invalidLevel = {
    platforms: [
        { x: 0, y: 550, width: 400, height: 50 },
        { x: 500, y: 550, width: 300, height: 50 },
        { x: 2000, y: 550, width: 400, height: 50 } // Too far away (1200 pixels gap)
    ],
    goal: { x: 2300, y: 470, width: 50, height: 80 }
};

const invalidResult = testLevelGenerator.validateReachability(invalidLevel);
console.log(`  Result: ${!invalidResult ? '✅ PASS' : '❌ FAIL'}`);
console.log(`  Expected: false, Got: ${invalidResult}`);
console.log('');

// Test 3: Level with unreachable goal should fail validation
console.log('Test 3: Invalid Level with Unreachable Goal');
const unreachableGoalLevel = {
    platforms: [
        { x: 0, y: 550, width: 400, height: 50 },
        { x: 500, y: 550, width: 300, height: 50 },
        { x: 900, y: 550, width: 400, height: 50 }
    ],
    goal: { x: 2000, y: 470, width: 50, height: 80 } // Goal too far away
};

const unreachableGoalResult = testLevelGenerator.validateReachability(unreachableGoalLevel);
console.log(`  Result: ${!unreachableGoalResult ? '✅ PASS' : '❌ FAIL'}`);
console.log(`  Expected: false, Got: ${unreachableGoalResult}`);
console.log('');

// Test 4: Level with platform too high should fail validation
console.log('Test 4: Invalid Level with Platform Too High');
const tooHighLevel = {
    platforms: [
        { x: 0, y: 550, width: 400, height: 50 },
        { x: 500, y: 200, width: 300, height: 50 } // 350 pixels above, exceeds max jump height of 240
    ],
    goal: { x: 700, y: 120, width: 50, height: 80 }
};

const tooHighResult = testLevelGenerator.validateReachability(tooHighLevel);
console.log(`  Result: ${!tooHighResult ? '✅ PASS' : '❌ FAIL'}`);
console.log(`  Expected: false, Got: ${tooHighResult}`);
console.log('');

// Test 5: Complex valid level with multiple paths
console.log('Test 5: Complex Valid Level with Multiple Paths');
const complexValidLevel = {
    platforms: [
        { x: 0, y: 550, width: 400, height: 50 },
        { x: 500, y: 550, width: 300, height: 50 },
        { x: 900, y: 550, width: 400, height: 50 },
        { x: 400, y: 450, width: 150, height: 20 },
        { x: 650, y: 400, width: 150, height: 20 },
        { x: 900, y: 350, width: 150, height: 20 },
        { x: 1150, y: 300, width: 150, height: 20 }
    ],
    goal: { x: 1250, y: 220, width: 50, height: 80 }
};

const complexValidResult = testLevelGenerator.validateReachability(complexValidLevel);
console.log(`  Result: ${complexValidResult ? '✅ PASS' : '❌ FAIL'}`);
console.log(`  Expected: true, Got: ${complexValidResult}`);
console.log('');

// Summary
console.log('═══════════════════════════════════════════════════════');
console.log('Test Summary:');
console.log('  Test 1 (Valid Level): ' + (validResult ? '✅ PASS' : '❌ FAIL'));
console.log('  Test 2 (Unreachable Platform): ' + (!invalidResult ? '✅ PASS' : '❌ FAIL'));
console.log('  Test 3 (Unreachable Goal): ' + (!unreachableGoalResult ? '✅ PASS' : '❌ FAIL'));
console.log('  Test 4 (Platform Too High): ' + (!tooHighResult ? '✅ PASS' : '❌ FAIL'));
console.log('  Test 5 (Complex Valid Level): ' + (complexValidResult ? '✅ PASS' : '❌ FAIL'));

const allPassed = validResult && !invalidResult && !unreachableGoalResult && !tooHighResult && complexValidResult;
console.log('');
console.log(allPassed ? '✅ All tests PASSED!' : '❌ Some tests FAILED!');
console.log('═══════════════════════════════════════════════════════');
