# Implementation Plan

## 🔄 UPDATED IMPLEMENTATION PLAN

The design has been updated to include three new requirements:
- **Requirement 13**: Item box physical collision (solid platforms)
- **Requirement 14**: Dynamic collision detection matching visual size
- **Requirement 15**: Procedural level generation with increasing difficulty

New tasks have been added below to implement these features.

---

## Completed Implementation Tasks

- [x] 1. Implement score persistence system
  - Add localStorage integration for high score tracking
  - Update HUD to display both current score and high score
  - Load high score on game initialization
  - Save high score when exceeded
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [ ]* 1.1 Write property test for high score persistence
  - **Property 1: High score persistence**
  - **Validates: Requirements 1.3**

- [ ]* 1.2 Write property test for HUD score display
  - **Property 2: HUD displays all scores**
  - **Validates: Requirements 1.4**

- [x] 2. Create particle system foundation
  - Implement particle data structure and array
  - Create particle update function with lifetime management
  - Create particle render function with camera offset
  - Implement particle cleanup for expired particles
  - _Requirements: 2.3, 3.4, 4.4_

- [x] 2.1 Write property test for particle cleanup
  - **Property 5: Particle cleanup on expiration**
  - **Validates: Requirements 2.3, 3.4, 4.4**

- [x] 3. Implement trail particle effects
  - Generate trail particles during player movement
  - Apply opacity decay based on particle lifetime
  - Use Kiro purple color (#790ECB) with transparency
  - Reduce particle generation when player is stationary
  - _Requirements: 2.1, 2.2, 2.4, 2.5_

- [ ]* 3.1 Write property test for trail particle generation
  - **Property 3: Trail particle generation during movement**
  - **Validates: Requirements 2.1**

- [ ]* 3.2 Write property test for trail particle opacity decay
  - **Property 4: Trail particle opacity decay**
  - **Validates: Requirements 2.2**

- [ ]* 3.3 Write property test for trail particle color
  - **Property 6: Trail particle color consistency**
  - **Validates: Requirements 2.5**

- [x] 4. Implement explosion particle effects
  - Generate explosion particles on platform collisions
  - Emit particles in multiple directions from collision point
  - Apply velocity and gravity to explosion particles
  - Use contrasting colors for visibility
  - _Requirements: 3.1, 3.2, 3.3, 3.5_

- [ ]* 4.1 Write property test for explosion generation
  - **Property 7: Explosion generation on collision**
  - **Validates: Requirements 3.1**

- [ ]* 4.2 Write property test for explosion directionality
  - **Property 8: Explosion particle directionality**
  - **Validates: Requirements 3.2**

- [ ]* 4.3 Write property test for explosion physics
  - **Property 9: Explosion particle physics**
  - **Validates: Requirements 3.3**

- [x] 5. Implement sparkle particle effects
  - Detect player proximity to platforms
  - Generate sparkle particles when near obstacles
  - Create twinkling animation with varying opacity/size
  - Use bright colors with high opacity
  - _Requirements: 4.1, 4.2, 4.3, 4.5_

- [ ]* 5.1 Write property test for sparkle generation
  - **Property 10: Sparkle generation near platforms**
  - **Validates: Requirements 4.1, 4.5**

- [ ]* 5.2 Write property test for sparkle animation
  - **Property 11: Sparkle particle animation**
  - **Validates: Requirements 4.2**

- [ ]* 5.3 Write property test for sparkle brightness
  - **Property 12: Sparkle particle brightness**
  - **Validates: Requirements 4.3**

- [x] 6. Implement confetti particle effects
  - Trigger confetti when new high score is achieved
  - Spawn confetti particles from top of screen
  - Apply gravity and rotation for falling motion
  - Use multiple bright colors including Kiro purple
  - Remove confetti particles below screen
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [ ]* 6.1 Write property test for confetti trigger
  - **Property 13: Confetti trigger on high score**
  - **Validates: Requirements 5.1**

- [ ]* 6.2 Write property test for confetti spawn location
  - **Property 14: Confetti spawn location**
  - **Validates: Requirements 5.2**

- [ ]* 6.3 Write property test for confetti physics
  - **Property 15: Confetti physics**
  - **Validates: Requirements 5.3**

- [ ]* 6.4 Write property test for confetti color variety
  - **Property 16: Confetti color variety**
  - **Validates: Requirements 5.4**

- [ ]* 6.5 Write property test for confetti cleanup
  - **Property 17: Confetti cleanup below screen**
  - **Validates: Requirements 5.5**

- [x] 7. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Implement timer system
  - Create timer object with 180-second initialization
  - Implement countdown logic with delta time
  - Add timer display to HUD in MM:SS format
  - Trigger game over when timer reaches zero
  - Stop timer on level completion
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [ ]* 8.1 Write property test for timer countdown
  - **Property 18: Timer countdown**
  - **Validates: Requirements 6.2**

- [ ]* 8.2 Write property test for timer HUD display
  - **Property 19: Timer display in HUD**
  - **Validates: Requirements 6.4**

- [x] 9. Implement player state machine
  - Create state enumeration (Normal, Large, Bomb)
  - Implement state transition logic
  - Add size scaling for Large state (1.5x)
  - Implement invincibility system with timer
  - Update player rendering based on state
  - _Requirements: 8.1, 8.2, 8.3, 8.5, 10.3, 10.4_

- [ ]* 9.1 Write property test for state-based damage transitions
  - **Property 24: State-based damage transitions**
  - **Validates: Requirements 8.1, 8.2, 8.3**

- [ ]* 9.2 Write property test for damage invincibility
  - **Property 26: Damage grants invincibility**
  - **Validates: Requirements 8.5**

- [ ]* 9.3 Write property test for Large state size
  - **Property 32: Large state size increase**
  - **Validates: Requirements 10.3**

- [ ]* 9.4 Write property test for Large state persistence
  - **Property 33: Large state size persistence**
  - **Validates: Requirements 10.4**

- [x] 10. Implement enemy system
  - Create enemy data structure and array
  - Initialize enemies at predefined locations
  - Implement patrol movement with boundary detection
  - Add enemy rendering with visual distinction
  - _Requirements: 7.1, 7.2_

- [ ]* 10.1 Write property test for enemy patrol behavior
  - **Property 20: Enemy patrol behavior**
  - **Validates: Requirements 7.2**

- [x] 11. Implement enemy collision and combat
  - Detect collisions between player and enemies
  - Determine collision direction (stomp vs side)
  - Implement stomp mechanic to defeat enemies
  - Apply damage for non-stomp collisions
  - Increase score when enemy is defeated
  - Trigger explosion effect on enemy defeat
  - _Requirements: 7.3, 7.4, 7.5_

- [ ]* 11.1 Write property test for stomp defeats enemy
  - **Property 21: Stomp defeats enemy**
  - **Validates: Requirements 7.3**

- [ ]* 11.2 Write property test for non-stomp collision damage
  - **Property 22: Non-stomp collision damages player**
  - **Validates: Requirements 7.4**

- [ ]* 11.3 Write property test for enemy defeat score increase
  - **Property 23: Enemy defeat increases score**
  - **Validates: Requirements 7.5**

- [x] 12. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 13. Implement item box system
  - Create item box data structure and array
  - Initialize item boxes at predefined locations
  - Detect collision from below
  - Mark boxes as used after hit
  - Change visual appearance for used boxes
  - Display ghost effect for used boxes
  - _Requirements: 9.1, 9.3, 9.4_

- [ ]* 13.1 Write property test for item box used state
  - **Property 28: Item box marked as used**
  - **Validates: Requirements 9.3**

- [ ]* 13.2 Write property test for used box ghost effect
  - **Property 29: Used box shows ghost effect only**
  - **Validates: Requirements 9.4**

- [x] 14. Implement item spawning and collection
  - Spawn ghost item when Normal state player hits box
  - Spawn bomb item when Large state player hits box
  - Implement horizontal movement for spawned items
  - Detect item collection by player
  - Remove items when off-screen
  - _Requirements: 9.2, 9.5, 10.1, 10.5_

- [ ]* 14.1 Write property test for correct item spawning
  - **Property 27: Item box spawns correct item**
  - **Validates: Requirements 9.2, 10.1, 10.5**

- [ ]* 14.2 Write property test for item horizontal movement
  - **Property 30: Item horizontal movement**
  - **Validates: Requirements 9.5**

- [x] 15. Implement ghost item power-up
  - Transition player to Large state on ghost collection
  - Apply 1.5x size increase
  - Update collision detection for new size
  - Maintain size until damage is taken
  - _Requirements: 10.2, 10.3, 10.4_

- [ ]* 15.1 Write property test for ghost item state transition
  - **Property 31: Ghost item transitions to Large**
  - **Validates: Requirements 10.2**

- [x] 16. Implement bomb item power-up
  - Transition player to Bomb state on bomb collection
  - Add visual indicator for Bomb state
  - Maintain Bomb state until damage is taken
  - _Requirements: 11.1_

- [ ]* 16.1 Write property test for bomb item state transition
  - **Property 34: Bomb item transitions to Bomb state**
  - **Validates: Requirements 11.1**

- [x] 17. Implement bomb throwing mechanics
  - Add attack button input handling
  - Create bomb entity when attack pressed in Bomb state
  - Set bomb velocity based on player direction
  - Apply physics to bomb (gravity, velocity)
  - Render bomb with explosion radius indicator
  - _Requirements: 11.2, 12.4_

- [ ]* 17.1 Write property test for bomb throw
  - **Property 35: Bomb throw in Bomb state**
  - **Validates: Requirements 11.2**

- [ ]* 17.2 Write property test for bomb radius indicator
  - **Property 42: Bomb shows explosion radius indicator**
  - **Validates: Requirements 12.4**

- [x] 18. Implement bomb detonation and explosions
  - Implement 3-second countdown timer for bombs
  - Trigger explosion when timer reaches zero
  - Calculate explosion radius (2x player width)
  - Create explosion visual effect with particles
  - _Requirements: 11.3, 11.4, 12.5_

- [ ]* 18.1 Write property test for bomb detonation timer
  - **Property 36: Bomb detonation timer**
  - **Validates: Requirements 11.3**

- [ ]* 18.2 Write property test for explosion radius
  - **Property 37: Bomb explosion radius**
  - **Validates: Requirements 11.4**

- [ ]* 18.3 Write property test for explosion visual effect
  - **Property 43: Bomb detonation creates visual effect**
  - **Validates: Requirements 12.5**

- [x] 19. Implement bomb explosion damage
  - Check if enemies are within explosion radius
  - Defeat enemies caught in explosion
  - Check if player is within explosion radius
  - Apply 2 damage to player if in radius
  - Implement bomb self-damage state reset to Normal
  - Handle life loss if in Normal state
  - _Requirements: 11.5, 12.1, 12.2, 12.3, 8.4_

- [ ]* 19.1 Write property test for explosion defeats enemies
  - **Property 38: Explosion defeats enemies in radius**
  - **Validates: Requirements 11.5**

- [ ]* 19.2 Write property test for explosion damages player
  - **Property 39: Explosion damages player in radius**
  - **Validates: Requirements 12.1**

- [ ]* 19.3 Write property test for bomb damage resets state
  - **Property 40: Bomb damage resets to Normal**
  - **Validates: Requirements 12.2**

- [ ]* 19.4 Write property test for bomb damage loses life
  - **Property 41: Bomb damage in Normal state loses life**
  - **Validates: Requirements 12.3**

- [ ]* 19.5 Write property test for bomb self-damage reset
  - **Property 25: Bomb self-damage resets to Normal**
  - **Validates: Requirements 8.4**

- [x] 20. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 21. Polish and integration
  - Verify all visual effects work together
  - Test complete gameplay flow from start to finish
  - Ensure performance remains at 60 FPS
  - Verify all HUD elements display correctly
  - Test edge cases (multiple bombs, many enemies, etc.)
  - _Requirements: All_

---

## New Implementation Tasks (Requirements 13-15)

- [x] 22. Implement dynamic collision detection system





  - Add getCollisionBox() method to player that returns current collision dimensions
  - Update collision detection to use state-based dimensions (Normal: base, Large/Bomb: 1.5x)
  - Ensure collision box updates immediately on state transitions
  - Modify all collision checks (platforms, enemies, items, item boxes) to use dynamic collision box
  - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5_

- [ ]* 22.1 Write property test for Normal state collision dimensions
  - **Property 49: Normal state collision dimensions**
  - **Validates: Requirements 14.1**

- [ ]* 22.2 Write property test for Large state collision dimensions
  - **Property 50: Large state collision dimensions**
  - **Validates: Requirements 14.2**

- [ ]* 22.3 Write property test for Bomb state collision dimensions
  - **Property 51: Bomb state collision dimensions**
  - **Validates: Requirements 14.3**

- [ ]* 22.4 Write property test for collision box matches state
  - **Property 52: Collision box matches current state**
  - **Validates: Requirements 14.4**

- [ ]* 22.5 Write property test for immediate collision update
  - **Property 53: Immediate collision box update on state transition**
  - **Validates: Requirements 14.5**

- [x] 23. Implement item box solid collision




  - Add collision detection for player standing on top of item boxes
  - Implement side collision blocking for item boxes
  - Ensure bottom collision triggers item spawning and blocks upward movement
  - Use enlarged collision box for Large state interactions with item boxes
  - Add enemy collision with item boxes as solid obstacles
  - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5_

- [ ]* 23.1 Write property test for item box platform collision
  - **Property 44: Item box acts as solid platform from above**
  - **Validates: Requirements 13.1**

- [ ]* 23.2 Write property test for item box side blocking
  - **Property 45: Item box blocks horizontal movement**
  - **Validates: Requirements 13.2**

- [ ]* 23.3 Write property test for item box bottom collision
  - **Property 46: Item box blocks upward movement and spawns item**
  - **Validates: Requirements 13.3**

- [ ]* 23.4 Write property test for Large state item box collision
  - **Property 47: Large state collision uses enlarged box**
  - **Validates: Requirements 13.4**

- [ ]* 23.5 Write property test for enemy item box collision
  - **Property 48: Enemy collision with item boxes**
  - **Validates: Requirements 13.5**

- [x] 24. Checkpoint - Ensure collision system tests pass




  - Ensure all tests pass, ask the user if questions arise.


- [x] 25. Implement procedural level generation foundation













  - Create levelGenerator object with difficulty tracking
  - Implement generateLevel() function that creates level data structure
  - Add difficulty increment on level completion
  - Create basic platform generation algorithm
  - _Requirements: 15.1_

- [ ]* 25.1 Write property test for difficulty increase
  - **Property 54: Level generation increases difficulty**
  - **Validates: Requirements 15.1**

- [x] 26. Implement difficulty-based platform generation





  - Calculate platform gap distances based on difficulty level
  - Ensure gaps increase gradually with difficulty
  - Validate that gaps remain within maximum jump distance
  - Generate platform positions with appropriate spacing
  - _Requirements: 15.2_

- [ ]* 26.1 Write property test for platform gap scaling
  - **Property 55: Platform gaps scale with difficulty**
  - **Validates: Requirements 15.2**


- [x] 27. Implement difficulty-based enemy placement




  - Calculate enemy count based on difficulty level
  - Place enemies at algorithmically determined positions
  - Ensure enemies don't spawn inside solid geometry
  - Scale enemy count linearly or exponentially with difficulty
  - _Requirements: 15.3_

- [ ]* 27.1 Write property test for enemy count scaling
  - **Property 56: Enemy count scales with difficulty**
  - **Validates: Requirements 15.3**


- [x] 28. Implement algorithmic item box placement




  - Create algorithm to place item boxes based on platform positions
  - Balance item box accessibility with challenge level
  - Consider difficulty when determining item box frequency
  - Ensure item boxes are placed at reachable locations
  - _Requirements: 15.4_

- [ ]* 28.1 Write property test for algorithmic item placement
  - **Property 57: Item boxes placed algorithmically**
  - **Validates: Requirements 15.4**


- [x] 29. Implement level reachability validation




  - Create reachability validation algorithm
  - Check that all platforms are reachable from starting position
  - Verify goal is accessible
  - Reject and regenerate levels that fail validation
  - Add fallback to predefined level if generation fails repeatedly
  - _Requirements: 15.5_

- [ ]* 29.1 Write property test for level reachability
  - **Property 58: Generated levels are completable**
  - **Validates: Requirements 15.5**


- [x] 30. Integrate level generation with game flow




  - Trigger level generation on level completion
  - Load generated level data into game state
  - Reset timer and player state for new level
  - Display difficulty level in HUD
  - Test complete level progression flow
  - _Requirements: 15.1, 15.2, 15.3, 15.4, 15.5_



- [x] 31. Final checkpoint - Ensure all new features work


  - Ensure all tests pass, ask the user if questions arise.



- [x] 32. Final polish and integration for new features



  - Verify collision detection feels fair in all states
  - Test item boxes as platforms in various scenarios
  - Verify generated levels are balanced and fun
  - Ensure performance with procedural generation (< 100ms)
  - Test complete game flow with level progression
  - Verify all new features integrate smoothly with existing systems
  - _Requirements: 13.1-13.5, 14.1-14.5, 15.1-15.5_

---

## Bug Fix Tasks (Requirements 15.6-15.7, 16, 17)

- [x] 33. Fix reachability validation to use player physics





  - Calculate maximum jump distance from player physics (velocity, gravity, horizontal speed)
  - Calculate maximum jump height from player physics (jump velocity, gravity)
  - Update validateReachability() to use these calculated values
  - Implement breadth-first search or similar algorithm to verify all platforms are reachable
  - Ensure validation correctly identifies unreachable platforms
  - _Requirements: 15.6_

- [ ]* 33.1 Write property test for platform reachability validation
  - **Property 59: Platform reachability validation**
  - **Validates: Requirements 15.6**

- [x] 34. Implement level regeneration on validation failure





  - Add retry loop in generateLevel() function
  - Regenerate level if validateReachability() returns false
  - Add maximum retry limit with fallback to predefined level
  - Log validation failures for debugging
  - Ensure final generated level always passes validation
  - _Requirements: 15.7_

- [ ]* 34.1 Write property test for valid level output
  - **Property 60: Level generation produces valid output**
  - **Validates: Requirements 15.7**


- [x] 35. Fix landing particle effects to only trigger on landing




  - Track previous frame grounded state
  - Detect transition from airborne (wasGrounded = false) to grounded (isGrounded = true)
  - Generate explosion particles only on this transition
  - Suppress explosion particles when player remains grounded
  - Suppress explosion particles when player remains airborne
  - _Requirements: 16.1, 16.2, 16.3_

- [ ]* 35.1 Write property test for landing transition particles
  - **Property 61: Landing particles only on transition**
  - **Validates: Requirements 16.1, 16.3**

- [ ]* 35.2 Write property test for no particles while standing
  - **Property 62: No particles while standing**
  - **Validates: Requirements 16.2**

- [x] 36. Fix item box height for Large state accessibility





  - Calculate minimum clearance distance for comfortable hitting
  - Update placeItemBoxes() to use formula: itemBoxY = platformY - (largeStateHeight + minClearance)
  - Ensure all generated item boxes follow this formula
  - Test that Large state player can hit all item boxes from below
  - Adjust existing item box positions if needed
  - _Requirements: 17.1, 17.2, 17.3_

- [ ]* 36.1 Write property test for item box height formula
  - **Property 63: Item box height formula**
  - **Validates: Requirements 17.3**

- [ ]* 36.2 Write property test for Large state item box reachability
  - **Property 64: Item boxes reachable by Large state**
  - **Validates: Requirements 17.1**




- [x] 37. Final verification and testing


  - Test that generated levels are always completable
  - Verify landing particles only appear on actual landings
  - Verify Large state player can hit all item boxes
  - Test edge cases (very high platforms, maximum difficulty, etc.)
  - Ensure all three bugs are fixed
  - _Requirements: 15.6, 15.7, 16.1, 16.2, 16.3, 17.1, 17.2, 17.3_

---

## Summary

**Total Tasks**: 37 core implementation tasks (5 new bug fixes)
**Completed**: 32 (86%)
**Remaining**: 5 (14%)
**Optional Property Tests**: 64 total (6 new, marked with *)

The game has all original features implemented. Tasks 33-37 fix three critical bugs:
1. **Unreachable courses**: Strengthen reachability validation with physics-based calculations and regeneration
2. **Landing particle spam**: Fix particles to only trigger on landing transitions
3. **Item box height**: Ensure Large state players can always hit item boxes

These fixes will make the game more reliable, polished, and fair.
