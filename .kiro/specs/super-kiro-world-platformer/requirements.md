# Requirements Document

## Introduction

This document specifies requirements for enhancing Super Kiro World with score persistence and visual effects. The enhancements will add game history tracking with high score functionality and multiple particle-based visual effects to improve player feedback and game feel.

## Glossary

- **Game System**: The Super Kiro World browser-based platformer application
- **Player**: The user controlling the Kiro character
- **Player Character**: The Kiro sprite controlled by the player
- **High Score**: The maximum score achieved across all game sessions
- **Current Score**: The score accumulated in the active game session
- **Local Storage**: Browser-based persistent storage mechanism
- **Particle System**: Visual effect rendering system for dynamic animations
- **Trail Particle**: Visual effect following the player character during movement
- **Explosion Effect**: Visual effect triggered upon collision with game objects
- **Sparkle Effect**: Visual effect displayed when passing through obstacles
- **Confetti Effect**: Visual effect celebrating achievement of a new high score
- **Collision**: Physical intersection between the player and game objects
- **Enemy**: Non-player character that can damage the player character
- **Stomp**: Attack method where the player character lands on an enemy from above
- **Damage**: Reduction in player character state or lives
- **Item Box**: Interactive object that releases power-up items when hit from below
- **Normal State**: Base player character state with no power-ups active
- **Large State**: Enhanced player character state with 1.5x size after collecting ghost item
- **Bomb State**: Advanced player character state with bomb-throwing ability
- **Ghost Item**: Power-up that increases player character size to Large State
- **Bomb Item**: Power-up that grants bomb-throwing ability
- **Timer**: Countdown mechanism that triggers game over when reaching zero
- **Landing**: The moment when the player character transitions from falling to standing on a surface
- **Collision Box**: The rectangular area used to detect physical interactions between game objects
- **Procedural Generation**: Algorithmic creation of game content with controlled randomness
- **Difficulty Level**: Numeric indicator of stage complexity that increases with each completed level

## Requirements

### Requirement 1

**User Story:** As a player, I want my scores to be saved and tracked, so that I can see my progress and compete against my previous best performances.

#### Acceptance Criteria

1. WHEN a game session ends THEN the Game System SHALL persist the current score to local storage
2. WHEN the Game System starts THEN the Game System SHALL retrieve the high score from local storage
3. WHEN the current score exceeds the high score THEN the Game System SHALL update the high score in local storage immediately
4. WHEN the HUD renders THEN the Game System SHALL display both the current score and the high score
5. WHERE local storage is empty THEN the Game System SHALL initialize the high score to zero

### Requirement 2

**User Story:** As a player, I want to see trail particles behind Kiro as it moves, so that the movement feels more dynamic and visually engaging.

#### Acceptance Criteria

1. WHILE the player character moves, the Game System SHALL generate trail particles at the player's position
2. WHEN trail particles are created THEN the Game System SHALL render them with decreasing opacity over time
3. WHEN trail particles age beyond their lifetime THEN the Game System SHALL remove them from the rendering queue
4. WHEN the player character is stationary THEN the Game System SHALL reduce or stop trail particle generation
5. WHEN rendering trail particles THEN the Game System SHALL use the Kiro purple color (#790ECB) with transparency

### Requirement 3

**User Story:** As a player, I want to see explosion effects when Kiro lands on platforms, so that impacts feel more satisfying and provide clear visual feedback.

#### Acceptance Criteria

1. WHEN the player character lands on a platform THEN the Game System SHALL generate explosion particles at the landing point
2. WHEN explosion particles are created THEN the Game System SHALL emit them in multiple directions from the collision point
3. WHEN explosion particles are rendered THEN the Game System SHALL apply velocity and gravity to create realistic motion
4. WHEN explosion particles age beyond their lifetime THEN the Game System SHALL remove them from the rendering queue
5. WHEN rendering explosion particles THEN the Game System SHALL use colors that contrast with the game environment
6. WHILE the player character remains on a platform without landing, the Game System SHALL suppress explosion particle generation

### Requirement 4

**User Story:** As a player, I want to see sparkle effects when passing through obstacles, so that successful navigation feels rewarding and visually interesting.

#### Acceptance Criteria

1. WHEN the player character passes through the vertical space near platforms THEN the Game System SHALL generate sparkle particles
2. WHEN sparkle particles are created THEN the Game System SHALL render them with a twinkling animation effect
3. WHEN sparkle particles are rendered THEN the Game System SHALL use bright colors with high opacity
4. WHEN sparkle particles age beyond their lifetime THEN the Game System SHALL remove them from the rendering queue
5. WHILE the player character is distant from obstacles, the Game System SHALL stop sparkle particle generation

### Requirement 5

**User Story:** As a player, I want to see confetti effects when I achieve a new high score, so that the accomplishment feels celebrated and memorable.

#### Acceptance Criteria

1. WHEN the current score exceeds the high score THEN the Game System SHALL trigger a confetti effect
2. WHEN confetti particles are created THEN the Game System SHALL emit them from the top of the screen
3. WHEN confetti particles are rendered THEN the Game System SHALL apply gravity and rotation for realistic falling motion
4. WHEN confetti particles are rendered THEN the Game System SHALL use multiple bright colors including Kiro purple
5. WHEN confetti particles fall below the visible screen THEN the Game System SHALL remove them from the rendering queue

### Requirement 6

**User Story:** As a player, I want a time limit for completing the level, so that the game provides an additional challenge and sense of urgency.

#### Acceptance Criteria

1. WHEN a game session starts THEN the Game System SHALL initialize a timer to 180 seconds
2. WHILE the game is active, the Game System SHALL decrement the timer by one second per second
3. WHEN the timer reaches zero THEN the Game System SHALL trigger a game over condition
4. WHEN the HUD renders THEN the Game System SHALL display the remaining time
5. WHEN the level is completed THEN the Game System SHALL stop the timer

### Requirement 7

**User Story:** As a player, I want enemies that I can defeat by stomping on them, so that the game has combat mechanics and increased challenge.

#### Acceptance Criteria

1. WHEN the game initializes THEN the Game System SHALL spawn enemies at predefined locations
2. WHILE enemies are active, the Game System SHALL move them horizontally with patrol behavior
3. WHEN the player character collides with an enemy from above THEN the Game System SHALL defeat the enemy and remove it
4. WHEN the player character collides with an enemy from any other direction THEN the Game System SHALL apply damage to the player character
5. WHEN an enemy is defeated THEN the Game System SHALL increase the current score

### Requirement 8

**User Story:** As a player, I want to take damage separately from losing lives, so that power-ups can provide protection before I lose a life.

#### Acceptance Criteria

1. WHEN the player character is in Normal State and takes damage THEN the Game System SHALL decrement lives by one
2. WHEN the player character is in Large State and takes damage THEN the Game System SHALL revert to Normal State without losing a life
3. WHEN the player character is in Bomb State and takes damage THEN the Game System SHALL revert to Large State without losing a life
4. WHEN the player character takes damage from their own bomb THEN the Game System SHALL revert to Normal State regardless of current state
5. WHEN the player character takes damage THEN the Game System SHALL provide temporary invincibility period

### Requirement 9

**User Story:** As a player, I want item boxes that release power-ups when hit from below, so that I can enhance my character's abilities.

#### Acceptance Criteria

1. WHEN the game initializes THEN the Game System SHALL place item boxes at predefined locations
2. WHEN the player character hits an item box from below THEN the Game System SHALL spawn an item based on current player state
3. WHEN an item box is hit THEN the Game System SHALL mark it as used and change its visual appearance
4. WHEN an item box is already used and hit again THEN the Game System SHALL display a ghost effect without spawning an item
5. WHEN an item is spawned THEN the Game System SHALL move it horizontally until collected or off-screen

### Requirement 10

**User Story:** As a player, I want to collect ghost items to increase my size, so that I can take an extra hit before losing a life.

#### Acceptance Criteria

1. WHEN the player character is in Normal State and hits an item box THEN the Game System SHALL spawn a ghost item
2. WHEN the player character collects a ghost item THEN the Game System SHALL transition to Large State
3. WHEN the player character transitions to Large State THEN the Game System SHALL increase the character size to 1.5 times the base size
4. WHEN the player character is in Large State THEN the Game System SHALL maintain the increased size until taking damage
5. WHEN the player character is in Large State and hits an item box THEN the Game System SHALL spawn a bomb item

### Requirement 11

**User Story:** As a player, I want to collect bomb items to throw bombs at enemies, so that I have a ranged attack option.

#### Acceptance Criteria

1. WHEN the player character is in Large State and collects a bomb item THEN the Game System SHALL transition to Bomb State
2. WHEN the player character is in Bomb State and presses the attack button THEN the Game System SHALL throw a bomb forward
3. WHEN a bomb is thrown THEN the Game System SHALL detonate it after 3 seconds
4. WHEN a bomb detonates THEN the Game System SHALL create an explosion with radius of two character lengths
5. WHEN an explosion hits an enemy THEN the Game System SHALL defeat the enemy

### Requirement 12

**User Story:** As a player, I want bombs to damage me if I'm caught in the explosion, so that I must use them strategically.

#### Acceptance Criteria

1. WHEN a bomb explosion radius includes the player character THEN the Game System SHALL apply 2 damage to the player character
2. WHEN the player character takes 2 damage from a bomb THEN the Game System SHALL revert to Normal State immediately
3. WHEN the player character is in Normal State and takes bomb damage THEN the Game System SHALL decrement lives by one
4. WHEN a bomb is thrown THEN the Game System SHALL render a visual indicator of the explosion radius
5. WHEN a bomb detonates THEN the Game System SHALL trigger an explosion visual effect

### Requirement 13

**User Story:** As a player, I want item boxes to have physical collision, so that I can stand on them and they feel like solid objects in the game world.

#### Acceptance Criteria

1. WHEN the player character collides with an item box from above THEN the Game System SHALL treat the item box as a solid platform
2. WHEN the player character collides with an item box from the side THEN the Game System SHALL prevent horizontal movement through the box
3. WHEN the player character collides with an item box from below THEN the Game System SHALL trigger item spawning and block upward movement
4. WHEN the player character is in Large State THEN the Game System SHALL use the enlarged collision box for all item box interactions
5. WHEN enemies collide with item boxes THEN the Game System SHALL treat item boxes as solid obstacles

### Requirement 14

**User Story:** As a player, I want my collision detection to match my visual size in all states, so that the game feels fair and predictable.

#### Acceptance Criteria

1. WHEN the player character is in Normal State THEN the Game System SHALL use the base character dimensions for collision detection
2. WHEN the player character is in Large State THEN the Game System SHALL use 1.5 times the base dimensions for collision detection
3. WHEN the player character is in Bomb State THEN the Game System SHALL use 1.5 times the base dimensions for collision detection
4. WHEN collision detection is performed THEN the Game System SHALL use the current state dimensions for all collision types
5. WHEN the player character transitions between states THEN the Game System SHALL update the collision box dimensions immediately

### Requirement 15

**User Story:** As a player, I want each new level to be procedurally generated with increasing difficulty, so that the game remains challenging and replayable.

#### Acceptance Criteria

1. WHEN the player character completes a level THEN the Game System SHALL generate a new level with increased difficulty
2. WHEN generating a new level THEN the Game System SHALL increase platform gaps based on the current difficulty level
3. WHEN generating a new level THEN the Game System SHALL increase enemy count based on the current difficulty level
4. WHEN generating a new level THEN the Game System SHALL place item boxes at algorithmically determined positions
5. WHEN generating a new level THEN the Game System SHALL ensure the level is completable through reachability validation
6. WHEN validating level reachability THEN the Game System SHALL verify all platforms are reachable using the player's maximum jump distance
7. WHEN a generated level fails reachability validation THEN the Game System SHALL regenerate the level until validation passes

### Requirement 16

**User Story:** As a player, I want landing particle effects to only appear when I actually land on a surface, so that the visual feedback is clear and not distracting.

#### Acceptance Criteria

1. WHEN the player character transitions from falling to standing on a surface THEN the Game System SHALL generate explosion particles at the landing point
2. WHILE the player character remains on a surface without a new landing event, the Game System SHALL suppress explosion particle generation
3. WHEN the player character is airborne THEN the Game System SHALL not generate landing explosion particles

### Requirement 17

**User Story:** As a player, I want item boxes to be positioned at an appropriate height when I'm in Large state, so that I can always hit them from below.

#### Acceptance Criteria

1. WHEN generating item box positions THEN the Game System SHALL place item boxes at a minimum height that allows Large state player character to hit them from below
2. WHEN the player character is in Large state THEN the Game System SHALL ensure the collision box can reach item boxes positioned above platforms
3. WHEN placing item boxes algorithmically THEN the Game System SHALL calculate minimum height as platform height plus Large state player height plus minimum clearance distance
