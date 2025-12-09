// Integration test for platform generation
// Tests that the platform generation system works correctly with difficulty scaling

console.log('=== Platform Generation Integration Test ===\n');

// Mock level generator (same as in game.js)
const levelGenerator = {
    currentDifficulty: 1,
    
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
        const platformCount = 10 + Math.floor(difficulty * 2);
        
        // Calculate gap parameters based on difficulty
        const minGap = 80;
        const maxJumpDistance = 280;
        
        const difficultyFactor = Math.min(difficulty / 10, 1);
        const maxGapForDifficulty = minGap + (maxJumpDistance - minGap) * difficultyFactor;
        
        for (let i = 0; i < platformCount; i++) {
            const gapRange = maxGapForDifficulty - minGap;
            const randomFactor = Math.random() * 0.7 + 0.3;
            const gap = minGap + gapRange * randomFactor;
            
            const validatedGap = Math.min(gap, maxJumpDistance);
            
            currentX += validatedGap;
            
            const minY = 300;
            const maxY = 550;
            const y = minY + Math.random() * (maxY - minY);
            
            const minWidth = 100;
            const maxWidth = 300 - (difficulty * 10);
            const actualMaxWidth = Math.max(minWidth, maxWidth);
            const width = minWidth + Math.random() * (actualMaxWidth - minWidth);
            
            const height = i === platformCount - 1 ? 50 : 20;
            
            platforms.push({
                x: currentX,
                y: y,
                width: width,
                height: height
            });
            
            currentX += width;
        }
        
        return platforms;
    }
};

// Test helper functions
function calculateGaps(platforms) {
    const gaps = [];
    for (let i = 1; i < platforms.length; i++) {
        const prevPlatform = platforms[i - 1];
        const currentPlatform = platforms[i];
        const gap = currentPlatform.x - (prevPlatform.x + prevPlatform.width);
        gaps.push(gap);
    }
    return gaps;
}

function testDifficultyScaling() {
    console.log('Test 1: Difficulty Scaling');
    console.log('Testing that gaps increase with difficulty...\n');
    
    const difficulties = [1, 3, 5, 7, 10];
    const avgGaps = [];
    
    for (const difficulty of difficulties) {
        const samples = [];
        for (let i = 0; i < 20; i++) {
            const platforms = levelGenerator.generatePlatforms(difficulty);
            const gaps = calculateGaps(platforms);
            const avgGap = gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length;
            samples.push(avgGap);
        }
        const overallAvg = samples.reduce((sum, val) => sum + val, 0) / samples.length;
        avgGaps.push(overallAvg);
        console.log(`  Difficulty ${difficulty}: Average gap = ${overallAvg.toFixed(2)} pixels`);
    }
    
    // Check monotonic increase
    let isMonotonic = true;
    for (let i = 1; i < avgGaps.length; i++) {
        if (avgGaps[i] <= avgGaps[i - 1]) {
            isMonotonic = false;
            console.log(`  ✗ FAIL: Gap at difficulty ${difficulties[i]} (${avgGaps[i].toFixed(2)}) not greater than difficulty ${difficulties[i-1]} (${avgGaps[i-1].toFixed(2)})`);
        }
    }
    
    if (isMonotonic) {
        console.log('  ✓ PASS: Gaps increase monotonically with difficulty\n');
    } else {
        console.log('  ✗ FAIL: Gaps do not increase monotonically\n');
    }
    
    return isMonotonic;
}

function testMaximumJumpDistance() {
    console.log('Test 2: Maximum Jump Distance Validation');
    console.log('Testing that all gaps remain within maximum jump distance...\n');
    
    const maxJumpDistance = 280;
    let allValid = true;
    let maxGapFound = 0;
    
    // Test across various difficulties
    for (let difficulty = 1; difficulty <= 20; difficulty++) {
        for (let i = 0; i < 10; i++) {
            const platforms = levelGenerator.generatePlatforms(difficulty);
            const gaps = calculateGaps(platforms);
            
            for (const gap of gaps) {
                maxGapFound = Math.max(maxGapFound, gap);
                if (gap > maxJumpDistance) {
                    console.log(`  ✗ FAIL: Gap ${gap.toFixed(2)} exceeds maximum ${maxJumpDistance} at difficulty ${difficulty}`);
                    allValid = false;
                }
            }
        }
    }
    
    console.log(`  Maximum gap found across all tests: ${maxGapFound.toFixed(2)} pixels`);
    
    if (allValid) {
        console.log('  ✓ PASS: All gaps within maximum jump distance\n');
    } else {
        console.log('  ✗ FAIL: Some gaps exceed maximum jump distance\n');
    }
    
    return allValid;
}

function testMinimumGap() {
    console.log('Test 3: Minimum Gap Validation');
    console.log('Testing that all gaps are above minimum...\n');
    
    const minGap = 80;
    let allValid = true;
    let minGapFound = Infinity;
    
    for (let difficulty = 1; difficulty <= 20; difficulty++) {
        for (let i = 0; i < 10; i++) {
            const platforms = levelGenerator.generatePlatforms(difficulty);
            const gaps = calculateGaps(platforms);
            
            for (const gap of gaps) {
                minGapFound = Math.min(minGapFound, gap);
                if (gap < minGap - 1) { // Allow small floating point error
                    console.log(`  ✗ FAIL: Gap ${gap.toFixed(2)} below minimum ${minGap} at difficulty ${difficulty}`);
                    allValid = false;
                }
            }
        }
    }
    
    console.log(`  Minimum gap found across all tests: ${minGapFound.toFixed(2)} pixels`);
    
    if (allValid) {
        console.log('  ✓ PASS: All gaps above minimum\n');
    } else {
        console.log('  ✗ FAIL: Some gaps below minimum\n');
    }
    
    return allValid;
}

function testPlatformCount() {
    console.log('Test 4: Platform Count Scaling');
    console.log('Testing that platform count increases with difficulty...\n');
    
    const difficulties = [1, 5, 10, 15];
    let allValid = true;
    
    for (const difficulty of difficulties) {
        const platforms = levelGenerator.generatePlatforms(difficulty);
        const expectedCount = 10 + Math.floor(difficulty * 2) + 1; // +1 for starting platform
        const actualCount = platforms.length;
        
        console.log(`  Difficulty ${difficulty}: ${actualCount} platforms (expected ${expectedCount})`);
        
        if (actualCount !== expectedCount) {
            console.log(`  ✗ FAIL: Platform count mismatch`);
            allValid = false;
        }
    }
    
    if (allValid) {
        console.log('  ✓ PASS: Platform counts match expected values\n');
    } else {
        console.log('  ✗ FAIL: Platform count mismatch\n');
    }
    
    return allValid;
}

// Run all tests
const results = {
    difficultyScaling: testDifficultyScaling(),
    maxJumpDistance: testMaximumJumpDistance(),
    minimumGap: testMinimumGap(),
    platformCount: testPlatformCount()
};

// Summary
console.log('=== Test Summary ===');
console.log(`Difficulty Scaling: ${results.difficultyScaling ? 'PASS' : 'FAIL'}`);
console.log(`Maximum Jump Distance: ${results.maxJumpDistance ? 'PASS' : 'FAIL'}`);
console.log(`Minimum Gap: ${results.minimumGap ? 'PASS' : 'FAIL'}`);
console.log(`Platform Count: ${results.platformCount ? 'PASS' : 'FAIL'}`);

const allPassed = Object.values(results).every(result => result === true);
console.log(`\nOverall: ${allPassed ? '✓ ALL TESTS PASSED' : '✗ SOME TESTS FAILED'}`);

process.exit(allPassed ? 0 : 1);
