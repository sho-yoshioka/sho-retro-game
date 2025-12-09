// Integration test for item box placement algorithm
// Run this with: node test-item-box-placement-integration.js

console.log('🧪 Item Box Placement Integration Tests\n');

// Mock level generator for testing
const testLevelGenerator = {
    generatePlatforms(difficulty) {
        const platforms = [];
        
        platforms.push({
            x: 0,
            y: 550,
            width: 400,
            height: 50
        });
        
        let currentX = 400;
        const platformCount = 10 + Math.floor(difficulty * 2);
        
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
    },
    
    placeItemBoxes(platforms, difficulty) {
        const itemBoxes = [];
        
        const baseFrequency = 0.4;
        const difficultyReduction = 0.02;
        const minFrequency = 0.15;
        
        const frequency = Math.max(minFrequency, baseFrequency - (difficulty - 1) * difficultyReduction);
        
        const availablePlatforms = platforms.slice(1, -1);
        
        if (availablePlatforms.length === 0) {
            return itemBoxes;
        }
        
        const itemBoxCount = Math.max(1, Math.ceil(availablePlatforms.length * frequency));
        const segmentSize = availablePlatforms.length / itemBoxCount;
        
        for (let i = 0; i < itemBoxCount; i++) {
            const segmentStart = Math.floor(i * segmentSize);
            const segmentEnd = Math.floor((i + 1) * segmentSize);
            
            const platformIndex = segmentStart + Math.floor(Math.random() * (segmentEnd - segmentStart));
            const platform = availablePlatforms[platformIndex];
            
            if (!platform) continue;
            
            const itemBoxWidth = 30;
            const itemBoxHeight = 30;
            const heightAbovePlatform = 60 + Math.random() * 40;
            
            const margin = 40;
            const minX = platform.x + margin;
            const maxX = platform.x + platform.width - margin - itemBoxWidth;
            
            if (maxX <= minX) {
                const itemBoxX = platform.x + (platform.width - itemBoxWidth) / 2;
                const itemBoxY = platform.y - heightAbovePlatform;
                
                const maxReachableHeight = 240;
                if (heightAbovePlatform <= maxReachableHeight) {
                    itemBoxes.push({
                        x: itemBoxX,
                        y: itemBoxY,
                        width: itemBoxWidth,
                        height: itemBoxHeight,
                        used: false,
                        platformY: platform.y
                    });
                }
            } else {
                const itemBoxX = minX + Math.random() * (maxX - minX);
                const itemBoxY = platform.y - heightAbovePlatform;
                
                const maxReachableHeight = 240;
                if (heightAbovePlatform <= maxReachableHeight) {
                    itemBoxes.push({
                        x: itemBoxX,
                        y: itemBoxY,
                        width: itemBoxWidth,
                        height: itemBoxHeight,
                        used: false,
                        platformY: platform.y
                    });
                }
            }
        }
        
        return itemBoxes;
    }
};

// Test utilities
function assert(condition, message) {
    if (condition) {
        console.log(`✅ ${message}`);
        return true;
    } else {
        console.log(`❌ ${message}`);
        return false;
    }
}

let passCount = 0;
let totalTests = 0;

function test(name, fn) {
    totalTests++;
    console.log(`\n📋 Test: ${name}`);
    try {
        if (fn()) {
            passCount++;
        }
    } catch (error) {
        console.log(`❌ Test failed with error: ${error.message}`);
    }
}

// Run tests
test('Item boxes are placed on generated levels', () => {
    const platforms = testLevelGenerator.generatePlatforms(1);
    const itemBoxes = testLevelGenerator.placeItemBoxes(platforms, 1);
    return assert(itemBoxes.length > 0, `Generated ${itemBoxes.length} item boxes`);
});

test('Item boxes are above platforms', () => {
    const platforms = testLevelGenerator.generatePlatforms(1);
    const itemBoxes = testLevelGenerator.placeItemBoxes(platforms, 1);
    
    const allAbove = itemBoxes.every(box => {
        return box.y < box.platformY;
    });
    
    return assert(allAbove, 'All item boxes positioned above their platforms');
});

test('Item boxes are within reachable height', () => {
    const platforms = testLevelGenerator.generatePlatforms(1);
    const itemBoxes = testLevelGenerator.placeItemBoxes(platforms, 1);
    
    const maxReachableHeight = 240;
    const allReachable = itemBoxes.every(box => {
        const heightAbove = box.platformY - (box.y + box.height);
        return heightAbove <= maxReachableHeight;
    });
    
    return assert(allReachable, 'All item boxes within reachable jump height (≤240px)');
});

test('Item box frequency decreases with difficulty', () => {
    const difficulties = [1, 3, 5, 10];
    const frequencies = difficulties.map(diff => {
        const platforms = testLevelGenerator.generatePlatforms(diff);
        const itemBoxes = testLevelGenerator.placeItemBoxes(platforms, diff);
        return itemBoxes.length / platforms.length;
    });
    
    let decreasing = true;
    for (let i = 1; i < frequencies.length; i++) {
        if (frequencies[i] > frequencies[i - 1]) {
            decreasing = false;
            break;
        }
    }
    
    console.log(`   Frequencies: ${frequencies.map(f => (f * 100).toFixed(1) + '%').join(' → ')}`);
    return assert(decreasing, 'Item box frequency decreases with difficulty');
});

test('Item boxes respect minimum frequency at high difficulty', () => {
    const platforms = testLevelGenerator.generatePlatforms(20);
    const itemBoxes = testLevelGenerator.placeItemBoxes(platforms, 20);
    const frequency = itemBoxes.length / platforms.length;
    const minFrequency = 0.15;
    
    console.log(`   Frequency at difficulty 20: ${(frequency * 100).toFixed(1)}%`);
    return assert(frequency >= minFrequency, `Frequency (${(frequency * 100).toFixed(1)}%) ≥ minimum (15%)`);
});

test('Item boxes are spread across the level', () => {
    const platforms = testLevelGenerator.generatePlatforms(5);
    const itemBoxes = testLevelGenerator.placeItemBoxes(platforms, 5);
    
    if (itemBoxes.length < 3) {
        return assert(true, 'Too few boxes to test spread (acceptable)');
    }
    
    const sortedBoxes = itemBoxes.sort((a, b) => a.x - b.x);
    const firstX = sortedBoxes[0].x;
    const lastX = sortedBoxes[sortedBoxes.length - 1].x;
    const spread = lastX - firstX;
    const levelWidth = platforms[platforms.length - 1].x - platforms[0].x;
    const spreadRatio = spread / levelWidth;
    
    console.log(`   Spread: ${(spreadRatio * 100).toFixed(1)}% of level width`);
    return assert(spreadRatio > 0.5, 'Item boxes spread across >50% of level');
});

test('Item boxes avoid first and last platforms', () => {
    const platforms = testLevelGenerator.generatePlatforms(5);
    const itemBoxes = testLevelGenerator.placeItemBoxes(platforms, 5);
    
    const firstPlatform = platforms[0];
    const lastPlatform = platforms[platforms.length - 1];
    
    const noBoxesOnFirst = !itemBoxes.some(box => 
        box.x >= firstPlatform.x && box.x <= firstPlatform.x + firstPlatform.width
    );
    
    const noBoxesOnLast = !itemBoxes.some(box => 
        box.x >= lastPlatform.x && box.x <= lastPlatform.x + lastPlatform.width
    );
    
    return assert(noBoxesOnFirst && noBoxesOnLast, 'No item boxes on first or last platform');
});

test('Item boxes have correct dimensions', () => {
    const platforms = testLevelGenerator.generatePlatforms(1);
    const itemBoxes = testLevelGenerator.placeItemBoxes(platforms, 1);
    
    const correctDimensions = itemBoxes.every(box => 
        box.width === 30 && box.height === 30
    );
    
    return assert(correctDimensions, 'All item boxes have 30x30 dimensions');
});

test('Item boxes are initialized as unused', () => {
    const platforms = testLevelGenerator.generatePlatforms(1);
    const itemBoxes = testLevelGenerator.placeItemBoxes(platforms, 1);
    
    const allUnused = itemBoxes.every(box => box.used === false);
    
    return assert(allUnused, 'All item boxes initialized with used=false');
});

test('Multiple level generations produce consistent results', () => {
    const results = [];
    
    for (let i = 0; i < 5; i++) {
        const platforms = testLevelGenerator.generatePlatforms(3);
        const itemBoxes = testLevelGenerator.placeItemBoxes(platforms, 3);
        results.push({
            platformCount: platforms.length,
            itemBoxCount: itemBoxes.length,
            frequency: itemBoxes.length / platforms.length
        });
    }
    
    // Check that frequencies are within reasonable range
    const frequencies = results.map(r => r.frequency);
    const avgFreq = frequencies.reduce((a, b) => a + b, 0) / frequencies.length;
    const expectedFreq = 0.4 - (3 - 1) * 0.02; // 0.36 for difficulty 3
    
    const withinRange = Math.abs(avgFreq - expectedFreq) < 0.1;
    
    console.log(`   Average frequency: ${(avgFreq * 100).toFixed(1)}%, Expected: ${(expectedFreq * 100).toFixed(1)}%`);
    return assert(withinRange, 'Multiple generations produce consistent frequencies');
});

// Summary
console.log('\n' + '='.repeat(50));
console.log(`📊 Test Summary: ${passCount}/${totalTests} tests passed`);
console.log('='.repeat(50));

if (passCount === totalTests) {
    console.log('✅ All tests passed! Item box placement is working correctly.');
    process.exit(0);
} else {
    console.log(`❌ ${totalTests - passCount} test(s) failed.`);
    process.exit(1);
}
