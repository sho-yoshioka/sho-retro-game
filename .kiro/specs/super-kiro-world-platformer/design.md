# Design Document

## Overview

This design extends Super Kiro World with score persistence, visual effects, combat mechanics, power-up systems, time-based challenges, and procedural level generation. The implementation maintains the vanilla JavaScript architecture while adding new game systems for particle effects, enemy AI, state management, item interactions, dynamic collision detection, and level generation.

The core additions include:
- **Score Persistence System**: LocalStorage-based high score tracking
- **Particle System**: Unified rendering engine for trails, explosions, sparkles, and confetti
- **Enemy System**: Patrol AI with collision-based combat
- **Power-Up System**: State-based character progression (Normal → Large → Bomb)
- **Item Box System**: Interactive solid platforms that spawn power-ups
- **Timer System**: Countdown mechanism for level completion pressure
- **Dynamic Collision System**: State-aware collision detection that matches visual size
- **Procedural Level Generation**: Algorithmic level creation with increasing difficulty and reachability validation

## Architecture

### System Components

The game maintains a single-file architecture with the following new systems:

```
Game State
├── Score Management (existing + high score)
├── Timer System (new)
├── Level Generation System (new)
│   ├── Procedural Platform Generation
│   ├── Enemy Placement
│   ├── Item Box Placement
│   └── Reachability Validation
├── Player State Machine (new)
│   ├── Normal State
│   ├── Large State
│   ├── Bomb State
│   └── Dynamic Collision Box
├── Particle System (new)
│   ├── Trail Particles
│   ├── Explosion Particles
│   ├── Sparkle Particles
│   └── Confetti Particles
├── Enemy System (new)
│   ├── Enemy Entities
│   ├── Patrol AI
│   └── Collision Detection
├── Item System (new)
│   ├── Item Boxes (Solid Platforms)
│   ├── Ghost Items
│   └── Bomb Items
└── Bomb System (new)
    ├── Thrown Bombs
    ├── Explosion Detection
    └── Damage Calculation
```

### Data Flow

1. **Score Persistence Flow**:
   - Game Start → Load high score from localStorage
   - Score Update → Compare with high score → Update if exceeded → Save to localStorage
   - Game End → Persist final score

2. **Particle System Flow**:
   - Game Loop → Update all particles → Remove expired particles → Render active particles
   - Event Trigger → Create particles → Add to particle array

3. **Combat Flow**:
   - Collision Detection → Determine collision direction → Apply stomp or damage → Update state
   - Enemy Defeat → Remove enemy → Add score → Trigger explosion effect

4. **Power-Up Flow**:
   - Item Box Hit → Check player state → Spawn appropriate item → Item collection → State transition

5. **Bomb Flow**:
   - Throw Input → Create bomb entity → Update position → Timer expires → Create explosion → Check radius → Apply effects

6. **Level Generation Flow**:
   - Level Complete → Increase difficulty → Generate platforms with larger gaps → Place enemies based on difficulty → Place item boxes algorithmically → Validate reachability → Load new level

7. **Collision Detection Flow**:
   - Get player collision box based on current state → Check collisions with all entities → Apply appropriate response (platform landing, enemy damage, item collection, etc.)

## Components and Interfaces

### Score Persistence

```javascript
const scoreManager = {
    highScore: 0,
    
    loadHighScore() {
        // Load from localStorage, default to 0
    },
    
    saveHighScore(score) {
        // Save to localStorage
    },
    
    checkAndUpdateHighScore(currentScore) {
        // Compare and update if new high score
        // Trigger confetti effect if exceeded
    }
};
```

### Particle System

```javascript
const particleSystem = {
    particles: [],
    
    createTrailParticle(x, y) {
        // Create particle with position, velocity, lifetime, color, opacity
    },
    
    createExplosionParticles(x, y, count) {
        // Create multiple particles with radial velocities
    },
    
    createSparkleParticles(x, y) {
        // Create twinkling particles
    },
    
    createConfettiParticles() {
        // Create falling confetti from top of screen
    },
    
    updateParticles(deltaTime) {
        // Update positions, apply physics, remove expired
    },
    
    renderParticles(ctx, camera) {
        // Draw all active particles with camera offset
    }
};

const particle = {
    x: 0,
    y: 0,
    velocityX: 0,
    velocityY: 0,
    lifetime: 0,
    maxLifetime: 0,
    color: '#790ECB',
    size: 3,
    opacity: 1,
    rotation: 0,        // For confetti
    rotationSpeed: 0    // For confetti
};
```

### Player State Machine

```javascript
const playerStates = {
    NORMAL: 'normal',
    LARGE: 'large',
    BOMB: 'bomb'
};

const player = {
    // ... existing properties
    state: playerStates.NORMAL,
    baseWidth: 40,
    baseHeight: 40,
    invincible: false,
    invincibilityTimer: 0,
    
    setState(newState) {
        // Transition to new state
        // Update size if transitioning to/from Large
        // Update collision box dimensions immediately
    },
    
    takeDamage(damageAmount) {
        // Check invincibility
        // Apply state transition based on current state
        // Trigger invincibility period
    },
    
    getSize() {
        // Return current size based on state
        // Normal: baseWidth x baseHeight
        // Large/Bomb: 1.5 * baseWidth x 1.5 * baseHeight
    },
    
    getCollisionBox() {
        // NEW: Return collision box matching current visual size
        // Uses getSize() to ensure collision matches appearance
    }
};
```

**Design Rationale**: The collision box system is designed to match visual size in all states to ensure fair and predictable gameplay. When the player transitions between states, the collision box updates immediately to prevent mismatches between what the player sees and how the game responds. This prevents frustrating situations where the player appears to avoid an obstacle but still takes damage.

### Enemy System

```javascript
const enemy = {
    x: 0,
    y: 0,
    width: 30,
    height: 30,
    velocityX: 2,
    patrolLeft: 0,
    patrolRight: 0,
    active: true
};

const enemySystem = {
    enemies: [],
    
    initializeEnemies() {
        // Create enemies at predefined locations
    },
    
    updateEnemies() {
        // Update patrol movement
        // Reverse direction at patrol bounds
    },
    
    checkEnemyCollisions(player) {
        // Detect collision
        // Determine if stomp or damage
        // Return collision result
    },
    
    defeatEnemy(enemy) {
        // Mark as inactive
        // Add score
        // Trigger explosion effect
    }
};
```

### Item Box System

```javascript
const itemBox = {
    x: 0,
    y: 0,
    width: 30,
    height: 30,
    used: false,
    type: 'box',
    isSolid: true  // NEW: Item boxes act as solid platforms
};

const itemBoxSystem = {
    boxes: [],
    activeItems: [],
    
    initializeBoxes() {
        // Create item boxes at predefined locations
    },
    
    checkBoxCollision(player) {
        // Detect collision from all directions
        // Handle as solid platform (top, sides, bottom)
        // Spawn item only when hit from below
        // Mark box as used
    },
    
    checkBoxCollisionWithEnemy(enemy) {
        // NEW: Detect enemy collision with item boxes
        // Treat boxes as solid obstacles for enemies
    },
    
    spawnItem(box, player) {
        // Create ghost or bomb item based on player state
        // Add to activeItems array
    },
    
    updateItems() {
        // Move items horizontally
        // Check collection
        // Remove off-screen items
    }
};

const item = {
    x: 0,
    y: 0,
    width: 20,
    height: 20,
    velocityX: 2,
    type: 'ghost' | 'bomb',
    active: true
};
```

### Bomb System

```javascript
const bomb = {
    x: 0,
    y: 0,
    width: 15,
    height: 15,
    velocityX: 5,
    velocityY: 0,
    timer: 3.0,
    explosionRadius: 0,  // Will be 2 * player.width
    active: true
};

const bombSystem = {
    activeBombs: [],
    
    throwBomb(player) {
        // Create bomb at player position
        // Set velocity based on player direction
        // Add to activeBombs array
    },
    
    updateBombs(deltaTime) {
        // Update positions with physics
        // Decrement timers
        // Trigger explosions when timer reaches 0
    },
    
    explodeBomb(bomb) {
        // Create explosion effect
        // Check all entities in radius
        // Apply damage to player if in range
        // Defeat enemies in range
        // Remove bomb
    },
    
    checkExplosionRadius(bomb, entity) {
        // Calculate distance
        // Return true if within explosion radius
    }
};
```

### Timer System

```javascript
const timer = {
    remaining: 180,
    active: true,
    
    start() {
        // Initialize to 180 seconds
    },
    
    update(deltaTime) {
        // Decrement by deltaTime
        // Trigger game over if reaches 0
    },
    
    stop() {
        // Pause timer
    },
    
    getDisplayTime() {
        // Format as MM:SS
    }
};
```

### Procedural Level Generation System

```javascript
const levelGenerator = {
    currentDifficulty: 1,
    maxJumpDistance: 0,  // Calculated from player physics
    maxJumpHeight: 0,    // Calculated from player physics
    
    generateLevel(difficulty) {
        // Generate new level with increased difficulty
        // Returns level data structure with platforms, enemies, items
        // Regenerates if reachability validation fails
    },
    
    calculatePlatformGaps(difficulty) {
        // Increase gap distances based on difficulty
        // Ensure gaps remain within maxJumpDistance
        // Validate each gap is jumpable
    },
    
    calculateEnemyCount(difficulty) {
        // Increase enemy count with difficulty
        // Scale linearly or exponentially
    },
    
    placeItemBoxes(platforms, difficulty) {
        // Algorithmically determine item box positions
        // Calculate minimum height for Large state accessibility
        // Ensure boxes are at: platform.y - (largeStateHeight + minClearance)
        // Balance accessibility with challenge
    },
    
    validateReachability(levelData) {
        // Verify level is completable using maxJumpDistance and maxJumpHeight
        // Check all platforms are reachable from starting position
        // Use breadth-first search or similar algorithm
        // Ensure goal is accessible
        // Return false if any platform or goal is unreachable
    },
    
    calculateMaxJumpDistance() {
        // Calculate maximum horizontal jump distance from player physics
        // Based on jump velocity, gravity, and horizontal speed
    },
    
    calculateMaxJumpHeight() {
        // Calculate maximum vertical jump height from player physics
        // Based on jump velocity and gravity
    },
    
    increaseDifficulty() {
        // Increment difficulty level
        // Called on level completion
    }
};

const levelData = {
    platforms: [],      // Generated platform positions
    enemies: [],        // Generated enemy spawn points
    itemBoxes: [],      // Generated item box locations
    collectibles: [],   // Generated coin positions
    goal: {},           // Goal flag position
    difficulty: 1       // Current difficulty level
};
```

**Design Rationale**: The procedural generation system creates replayability by generating unique levels with increasing difficulty. The system uses algorithmic placement for platforms, enemies, and items while ensuring each level remains completable through reachability validation. Platform gaps increase gradually to challenge player skill progression, and enemy counts scale to maintain engagement without overwhelming the player. Item boxes are placed strategically to provide power-ups at appropriate intervals.

**Reachability Validation**: The system calculates maximum jump distance and height from player physics constants, then validates that all platforms can be reached from the starting position using these constraints. If validation fails, the level is regenerated. This prevents impossible levels where the player cannot progress.

**Item Box Height Calculation**: Item boxes are positioned at a minimum height that ensures Large state players (1.5x base height) can hit them from below. The calculation is: `itemBoxY = platformY - (largeStateHeight + minClearance)` where minClearance provides comfortable hitting distance.

## Data Models

### LocalStorage Schema

```javascript
{
    "superKiroWorld": {
        "highScore": number
    }
}
```

### Particle Data Structure

```javascript
{
    x: number,              // Position X
    y: number,              // Position Y
    velocityX: number,      // Horizontal velocity
    velocityY: number,      // Vertical velocity
    lifetime: number,       // Current age in seconds
    maxLifetime: number,    // Maximum age before removal
    color: string,          // CSS color
    size: number,           // Radius or width
    opacity: number,        // 0-1 transparency
    rotation: number,       // Angle in radians (confetti only)
    rotationSpeed: number   // Angular velocity (confetti only)
}
```

### Game State Extensions

```javascript
gameState = {
    score: number,
    highScore: number,          // NEW
    lives: number,
    timer: number,              // NEW
    isGameOver: boolean,
    isLevelComplete: boolean,
    playerState: string         // NEW: 'normal', 'large', 'bomb'
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: High score persistence
*For any* score that exceeds the current high score, the high score in localStorage should be updated immediately to match the new score.
**Validates: Requirements 1.3**

### Property 2: HUD displays all scores
*For any* game state with a current score and high score, the rendered HUD should contain both values.
**Validates: Requirements 1.4**

### Property 3: Trail particle generation during movement
*For any* player position update where velocity is non-zero, trail particles should be generated at the player's position.
**Validates: Requirements 2.1**

### Property 4: Trail particle opacity decay
*For any* trail particle, as its lifetime increases toward maxLifetime, its opacity should decrease proportionally.
**Validates: Requirements 2.2**

### Property 5: Particle cleanup on expiration
*For any* particle (trail, explosion, sparkle, or confetti) where lifetime exceeds maxLifetime, it should be removed from the rendering queue.
**Validates: Requirements 2.3, 3.4, 4.4**

### Property 6: Trail particle color consistency
*For any* trail particle, its color should be #790ECB with transparency applied.
**Validates: Requirements 2.5**

### Property 7: Explosion generation on collision
*For any* collision between the player and a platform, explosion particles should be generated at the collision point.
**Validates: Requirements 3.1**

### Property 8: Explosion particle directionality
*For any* explosion effect, the generated particles should have velocities in multiple different directions from the origin point.
**Validates: Requirements 3.2**

### Property 9: Explosion particle physics
*For any* explosion particle, its position should be updated by velocity, and velocity should be affected by gravity over time.
**Validates: Requirements 3.3**

### Property 10: Sparkle generation near platforms
*For any* player position within a threshold distance of a platform, sparkle particles should be generated.
**Validates: Requirements 4.1, 4.5**

### Property 11: Sparkle particle animation
*For any* sparkle particle, its visual properties (opacity or size) should vary over its lifetime to create a twinkling effect.
**Validates: Requirements 4.2**

### Property 12: Sparkle particle brightness
*For any* sparkle particle, its opacity should be greater than 0.7 (high opacity).
**Validates: Requirements 4.3**

### Property 13: Confetti trigger on high score
*For any* score update where the new score exceeds the previous high score, a confetti effect should be triggered.
**Validates: Requirements 5.1**

### Property 14: Confetti spawn location
*For any* confetti particle at creation, its Y position should be at or above the top of the visible screen (y <= 0).
**Validates: Requirements 5.2**

### Property 15: Confetti physics
*For any* confetti particle, its position should be updated by velocity, velocity should be affected by gravity, and rotation should be updated by rotationSpeed.
**Validates: Requirements 5.3**

### Property 16: Confetti color variety
*For any* confetti effect, the generated particles should include at least 3 different colors, including #790ECB.
**Validates: Requirements 5.4**

### Property 17: Confetti cleanup below screen
*For any* confetti particle where Y position exceeds the screen height, it should be removed from the rendering queue.
**Validates: Requirements 5.5**

### Property 18: Timer countdown
*For any* time interval during active gameplay, the timer should decrease by an amount equal to the elapsed time.
**Validates: Requirements 6.2**

### Property 19: Timer display in HUD
*For any* timer value, the HUD should display the remaining time in MM:SS format.
**Validates: Requirements 6.4**

### Property 20: Enemy patrol behavior
*For any* active enemy, its position should oscillate between its patrolLeft and patrolRight bounds, reversing direction at boundaries.
**Validates: Requirements 7.2**

### Property 21: Stomp defeats enemy
*For any* collision between player and enemy where player's bottom edge is above enemy's center and player has downward velocity, the enemy should be marked as defeated.
**Validates: Requirements 7.3**

### Property 22: Non-stomp collision damages player
*For any* collision between player and enemy that is not a stomp (player not above enemy or no downward velocity), damage should be applied to the player.
**Validates: Requirements 7.4**

### Property 23: Enemy defeat increases score
*For any* enemy defeat event, the current score should increase by a fixed amount.
**Validates: Requirements 7.5**

### Property 24: State-based damage transitions
*For any* damage event, the player state should transition according to: Normal → lose life, Large → Normal (no life lost), Bomb → Large (no life lost).
**Validates: Requirements 8.1, 8.2, 8.3**

### Property 25: Bomb self-damage resets to Normal
*For any* damage event caused by the player's own bomb, the player state should transition to Normal regardless of current state.
**Validates: Requirements 8.4**

### Property 26: Damage grants invincibility
*For any* damage event, the player should become invincible for a temporary period, preventing additional damage.
**Validates: Requirements 8.5**

### Property 27: Item box spawns correct item
*For any* item box hit from below, the spawned item type should match the player's current state: Normal → ghost, Large → bomb, Bomb → no item (ghost effect only).
**Validates: Requirements 9.2, 10.1, 10.5**

### Property 28: Item box marked as used
*For any* item box that is hit, it should be marked as used and its visual appearance should change.
**Validates: Requirements 9.3**

### Property 29: Used box shows ghost effect only
*For any* item box that is already marked as used and is hit again, no item should spawn but a ghost effect should display.
**Validates: Requirements 9.4**

### Property 30: Item horizontal movement
*For any* spawned item, its X position should continuously update in a horizontal direction until collected or moving off-screen.
**Validates: Requirements 9.5**

### Property 31: Ghost item transitions to Large
*For any* ghost item collection event, the player state should transition to Large.
**Validates: Requirements 10.2**

### Property 32: Large state size increase
*For any* player in Large state, the character width and height should be 1.5 times the base size.
**Validates: Requirements 10.3**

### Property 33: Large state size persistence
*For any* player in Large state who has not taken damage, the character size should remain at 1.5x base size.
**Validates: Requirements 10.4**

### Property 34: Bomb item transitions to Bomb state
*For any* bomb item collection event when player is in Large state, the player state should transition to Bomb.
**Validates: Requirements 11.1**

### Property 35: Bomb throw in Bomb state
*For any* attack input when player is in Bomb state, a bomb entity should be created and added to the active bombs array.
**Validates: Requirements 11.2**

### Property 36: Bomb detonation timer
*For any* thrown bomb, it should detonate after exactly 3 seconds have elapsed.
**Validates: Requirements 11.3**

### Property 37: Bomb explosion radius
*For any* bomb detonation, the explosion radius should equal 2 times the player character's base width.
**Validates: Requirements 11.4**

### Property 38: Explosion defeats enemies in radius
*For any* enemy within the explosion radius of a detonating bomb, the enemy should be defeated.
**Validates: Requirements 11.5**

### Property 39: Explosion damages player in radius
*For any* player character within the explosion radius of a detonating bomb, 2 damage should be applied.
**Validates: Requirements 12.1**

### Property 40: Bomb damage resets to Normal
*For any* player taking 2 damage from a bomb explosion, the player state should transition to Normal immediately.
**Validates: Requirements 12.2**

### Property 41: Bomb damage in Normal state loses life
*For any* player in Normal state taking bomb damage, lives should decrease by one.
**Validates: Requirements 12.3**

### Property 42: Bomb shows explosion radius indicator
*For any* active bomb, a visual indicator of the explosion radius should be rendered.
**Validates: Requirements 12.4**

### Property 43: Bomb detonation creates visual effect
*For any* bomb detonation event, explosion particles should be created at the bomb's position.
**Validates: Requirements 12.5**

### Property 44: Item box acts as solid platform from above
*For any* collision between player and item box from above, the player should be able to stand on the item box as a solid platform.
**Validates: Requirements 13.1**

### Property 45: Item box blocks horizontal movement
*For any* collision between player and item box from the side, horizontal movement through the box should be prevented.
**Validates: Requirements 13.2**

### Property 46: Item box blocks upward movement and spawns item
*For any* collision between player and item box from below, upward movement should be blocked and item spawning should be triggered.
**Validates: Requirements 13.3**

### Property 47: Large state collision uses enlarged box
*For any* player in Large state, all collision detection with item boxes should use the 1.5x enlarged collision box dimensions.
**Validates: Requirements 13.4**

### Property 48: Enemy collision with item boxes
*For any* collision between enemy and item box, the item box should act as a solid obstacle preventing enemy movement.
**Validates: Requirements 13.5**

### Property 49: Normal state collision dimensions
*For any* player in Normal state, collision detection should use the base character dimensions.
**Validates: Requirements 14.1**

### Property 50: Large state collision dimensions
*For any* player in Large state, collision detection should use 1.5 times the base dimensions.
**Validates: Requirements 14.2**

### Property 51: Bomb state collision dimensions
*For any* player in Bomb state, collision detection should use 1.5 times the base dimensions.
**Validates: Requirements 14.3**

### Property 52: Collision box matches current state
*For any* collision detection operation, the collision box dimensions should match the player's current state dimensions.
**Validates: Requirements 14.4**

### Property 53: Immediate collision box update on state transition
*For any* player state transition, the collision box dimensions should update immediately to match the new state.
**Validates: Requirements 14.5**

### Property 54: Level generation increases difficulty
*For any* level completion event, the next generated level should have a higher difficulty value than the previous level.
**Validates: Requirements 15.1**

### Property 55: Platform gaps scale with difficulty
*For any* generated level, platform gap distances should increase proportionally with the difficulty level.
**Validates: Requirements 15.2**

### Property 56: Enemy count scales with difficulty
*For any* generated level, the number of enemies should increase based on the difficulty level.
**Validates: Requirements 15.3**

### Property 57: Item boxes placed algorithmically
*For any* generated level, item box positions should be determined by the placement algorithm based on platform positions and difficulty.
**Validates: Requirements 15.4**

### Property 58: Generated levels are completable
*For any* generated level, the reachability validation should confirm that the goal is accessible from the starting position.
**Validates: Requirements 15.5**

### Property 59: Platform reachability validation
*For any* generated level, all platforms should be reachable from the starting position using the player's maximum jump distance and height.
**Validates: Requirements 15.6**

### Property 60: Level generation produces valid output
*For any* level generation attempt, the final generated level should pass reachability validation.
**Validates: Requirements 15.7**

### Property 61: Landing particles only on transition
*For any* frame where the player transitions from airborne to grounded state, explosion particles should be generated, and for any frame where the player remains grounded or remains airborne, no landing explosion particles should be generated.
**Validates: Requirements 16.1, 16.3**

### Property 62: No particles while standing
*For any* frame where the player is grounded and was grounded in the previous frame, no landing explosion particles should be generated.
**Validates: Requirements 16.2**

### Property 63: Item box height formula
*For any* generated item box, its Y position should equal the platform Y position minus the sum of Large state player height and minimum clearance distance.
**Validates: Requirements 17.3**

### Property 64: Item boxes reachable by Large state
*For any* generated item box positioned above a platform, a Large state player standing on that platform should be able to hit the item box from below.
**Validates: Requirements 17.1**

## Error Handling

### LocalStorage Errors
- **Quota Exceeded**: Gracefully handle storage quota errors by continuing without persistence
- **Access Denied**: Fall back to in-memory high score if localStorage is unavailable
- **Corrupted Data**: Validate loaded data and reset to defaults if invalid

### Particle System Errors
- **Memory Management**: Limit maximum particle count to prevent performance degradation
- **Invalid Particle Data**: Skip rendering particles with invalid properties
- **Performance Throttling**: Reduce particle generation rate if frame rate drops below threshold

### Collision Detection Errors
- **Floating Point Precision**: Use epsilon comparisons for collision boundaries
- **Overlapping Entities**: Resolve collisions in priority order (player > enemies > items)
- **Rapid Collisions**: Implement invincibility frames to prevent multiple damage events

### State Machine Errors
- **Invalid State Transitions**: Log warnings and maintain current state if transition is invalid
- **State Synchronization**: Ensure visual size matches state after all transitions
- **Concurrent State Changes**: Process state changes sequentially to avoid race conditions

### Timer Errors
- **Negative Time**: Clamp timer to minimum of 0
- **Delta Time Spikes**: Cap maximum delta time to prevent large jumps
- **Pause/Resume**: Maintain timer state correctly across game pause events

### Collision Detection Errors (Extended)
- **State-Size Mismatch**: Ensure collision box always matches visual size during state transitions
- **Item Box Collision Priority**: Handle simultaneous collisions from multiple directions correctly
- **Large State Clipping**: Prevent player from getting stuck in geometry when transitioning to Large state

### Level Generation Errors
- **Impossible Gaps**: Validate that all platform gaps are within maximum jump distance
- **Unreachable Areas**: Ensure reachability validation catches isolated platforms
- **Enemy Spawn Conflicts**: Prevent enemies from spawning inside solid geometry
- **Difficulty Overflow**: Cap maximum difficulty to prevent extreme or unplayable levels
- **Generation Failures**: Fall back to predefined level if procedural generation fails validation

## Testing Strategy

### Unit Testing

Unit tests will verify specific examples and edge cases:

1. **LocalStorage Operations**
   - Test saving and loading high scores
   - Test handling of empty localStorage (edge case)
   - Test handling of corrupted data

2. **State Transitions**
   - Test each state transition path (Normal → Large → Bomb)
   - Test damage transitions from each state
   - Test bomb self-damage from each state

3. **Timer Initialization**
   - Test timer starts at 180 seconds (example)
   - Test timer stops on level completion (example)
   - Test game over triggers at zero (edge case)

4. **Entity Initialization**
   - Test enemies spawn at correct locations (example)
   - Test item boxes spawn at correct locations (example)

5. **Particle Generation**
   - Test stationary player reduces trail generation (example)

6. **Item Box Collision**
   - Test player can stand on item box (example)
   - Test player blocked by item box sides (example)
   - Test enemy blocked by item box (example)

7. **Collision Box Sizing**
   - Test Normal state uses base dimensions (example)
   - Test Large state uses 1.5x dimensions (example)
   - Test collision box updates on state transition (example)

8. **Level Generation**
   - Test level generation produces valid level data (example)
   - Test difficulty increases after level completion (example)
   - Test reachability validation catches impossible levels (edge case)
   - Test reachability validation uses correct max jump distance (example)
   - Test level regeneration on validation failure (example)
   - Test item box height calculation formula (example)
   - Test landing particles only trigger on state transition (example)
   - Test no landing particles while standing still (example)

### Property-Based Testing

Property-based tests will verify universal properties across all inputs using a JavaScript PBT library (fast-check). Each test will run a minimum of 100 iterations.

**Testing Framework**: fast-check (JavaScript property-based testing library)

**Test Configuration**: Minimum 100 iterations per property test

**Property Test Requirements**:
- Each property-based test MUST be tagged with a comment referencing the design document property
- Tag format: `// Feature: super-kiro-world-platformer, Property {number}: {property_text}`
- Each correctness property MUST be implemented by a SINGLE property-based test

**Property Tests to Implement**:

1. **Score Persistence Properties** (Properties 1-2)
   - Generate random scores and verify localStorage updates
   - Generate random game states and verify HUD rendering

2. **Particle System Properties** (Properties 3-17)
   - Generate random player movements and verify particle generation
   - Generate random particle states and verify lifetime/opacity behavior
   - Generate random collision events and verify explosion creation
   - Generate random player positions and verify sparkle generation
   - Generate random score increases and verify confetti triggering

3. **Timer Properties** (Properties 18-19)
   - Generate random time intervals and verify countdown behavior
   - Generate random timer values and verify HUD display format

4. **Enemy System Properties** (Properties 20-23)
   - Generate random enemy positions and verify patrol behavior
   - Generate random collision scenarios and verify stomp vs damage detection
   - Generate random enemy defeats and verify score increases

5. **Damage System Properties** (Properties 24-26)
   - Generate random damage events in each state and verify transitions
   - Generate random bomb damage events and verify Normal state reset
   - Generate random damage events and verify invincibility application

6. **Item System Properties** (Properties 27-34)
   - Generate random item box hits in each state and verify correct item spawning
   - Generate random item box hits and verify used state marking
   - Generate random used box hits and verify ghost effect without item
   - Generate random item spawns and verify horizontal movement
   - Generate random ghost collections and verify Large state transition
   - Generate random Large state durations and verify size persistence

7. **Bomb System Properties** (Properties 35-43)
   - Generate random attack inputs in Bomb state and verify bomb creation
   - Generate random bomb throws and verify 3-second detonation
   - Generate random bomb detonations and verify explosion radius
   - Generate random entity positions and verify explosion damage/defeat
   - Generate random bomb explosions and verify visual effects

8. **Item Box Collision Properties** (Properties 44-48)
   - Generate random player-item box collisions from different directions and verify solid platform behavior
   - Generate random Large state collisions and verify enlarged collision box usage
   - Generate random enemy-item box collisions and verify obstacle behavior

9. **Collision Box Properties** (Properties 49-53)
   - Generate random player states and verify collision box dimensions match state
   - Generate random state transitions and verify immediate collision box updates

10. **Level Generation Properties** (Properties 54-64)
    - Generate random level completions and verify difficulty increases
    - Generate random difficulty levels and verify platform gap scaling
    - Generate random difficulty levels and verify enemy count scaling
    - Generate random levels and verify algorithmic item box placement
    - Generate random levels and verify reachability validation
    - Generate random levels and verify all platforms are reachable using max jump distance
    - Generate random level generation attempts and verify final output passes validation
    - Generate random item box placements and verify height formula
    - Generate random item box placements and verify Large state reachability

11. **Landing Particle Properties** (Properties 61-62)
    - Generate random player state transitions and verify particles only on landing transitions
    - Generate random grounded frames and verify no particles while standing still

### Integration Testing

Integration tests will verify system interactions:

1. **Complete Power-Up Flow**: Hit box → collect item → state change → size update → collision box update
2. **Complete Combat Flow**: Enemy collision → damage → state transition → invincibility → collision box resize
3. **Complete Bomb Flow**: Throw bomb → timer countdown → explosion → radius damage
4. **Complete Score Flow**: Collect coin → update score → check high score → save to localStorage → trigger confetti if new high score
5. **Complete Level Progression Flow**: Complete level → increase difficulty → generate new level → validate reachability → spawn entities
6. **Item Box Platform Flow**: Jump on item box → stand on top → hit from below → spawn item → collect item

### Visual Testing

Manual verification of visual effects:

1. Trail particles follow player smoothly
2. Explosions appear at correct collision points
3. Sparkles appear when near platforms
4. Confetti celebrates new high scores
5. Player size visually matches state and collision box
6. Bomb explosion radius indicator is clear
7. All particle effects use appropriate colors
8. Item boxes appear solid and can be stood upon
9. Player collision appears fair in all states (no clipping or unfair hits)
10. Generated levels appear balanced and completable

### Performance Testing

Verify game maintains 60 FPS with:

1. Maximum particle count (100+ particles)
2. Multiple active enemies (10+ enemies)
3. Multiple active bombs (5+ bombs)
4. All visual effects active simultaneously
5. Level generation completes within acceptable time (< 100ms)
6. Reachability validation completes quickly for complex levels
7. Collision detection with multiple item boxes and enlarged player state
