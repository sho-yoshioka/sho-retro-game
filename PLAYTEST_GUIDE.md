# Super Kiro World - Final Playtest Guide

## Quick Start
1. Open `index.html` in your browser
2. Use Arrow Keys or WASD to move
3. Press Space/Up/W to jump
4. Press X or Shift to throw bombs (when in Bomb state)

## What to Test

### 1. Collision Detection Fairness
**Goal**: Verify collision feels fair in all player states

**Test Steps:**
1. Start the game in Normal state (small size)
2. Jump around platforms - collision should feel tight and precise
3. Collect a ghost item to become Large (1.5x size)
4. Notice your collision box grows with your visual size
5. Try jumping through the same gaps - larger size makes it harder (as expected)
6. Collect a bomb item to become Bomb state (same size as Large)
7. Verify collision still matches visual size

**Expected Results:**
- ✅ Collision box always matches what you see
- ✅ No unfair hits where you appear to avoid something but still collide
- ✅ No gaps where you appear to hit something but pass through
- ✅ State transitions update collision immediately

### 2. Item Boxes as Platforms
**Goal**: Verify item boxes work as solid platforms

**Test Steps:**
1. Find an item box (orange with "?")
2. Jump on top of it - you should be able to stand on it
3. Try walking into it from the side - it should block you
4. Jump and hit it from below - it should spawn an item and block your jump
5. Try the same with enemies - they should bounce off item boxes

**Expected Results:**
- ✅ Can stand on item boxes like regular platforms
- ✅ Item boxes block horizontal movement
- ✅ Hitting from below spawns items (ghost in Normal, bomb in Large)
- ✅ Used boxes show ghost effect but don't spawn more items
- ✅ Enemies treat item boxes as obstacles

### 3. Procedural Level Generation
**Goal**: Verify generated levels are fun and balanced

**Test Steps:**
1. Complete the first level (reach the green flag)
2. Click "Next Level" to generate a new level
3. Notice the difficulty increases (shown in HUD)
4. Play through several levels, observing:
   - Platform gaps get gradually larger
   - More enemies appear
   - Fewer item boxes spawn
5. Try to complete each level - all should be possible

**Expected Results:**
- ✅ Levels generate quickly (no noticeable delay)
- ✅ Platform gaps increase with difficulty but remain jumpable
- ✅ Enemy count increases appropriately
- ✅ Item boxes become less frequent at higher difficulties
- ✅ All levels are completable (reachability validation works)
- ✅ Levels feel balanced and fun

### 4. Complete Game Flow
**Goal**: Verify all systems work together

**Test Steps:**
1. Start a new game
2. Collect coins (purple circles) - score increases
3. Hit item boxes to get power-ups
4. Defeat enemies by stomping on them (jump on top)
5. Avoid taking damage from side collisions
6. Throw bombs when in Bomb state (X or Shift)
7. Watch the timer count down
8. Complete the level before time runs out
9. Progress to next level with increased difficulty

**Expected Results:**
- ✅ Score tracking works (current and high score)
- ✅ Lives system works (3 lives, lose one when falling or taking damage in Normal state)
- ✅ Timer counts down and triggers game over at 0
- ✅ Power-up progression: Normal → Large → Bomb
- ✅ Damage progression: Bomb → Large → Normal → lose life
- ✅ Bomb explosions damage both enemies and player
- ✅ Level progression increases difficulty
- ✅ High score persists across sessions

### 5. Visual Polish
**Goal**: Verify visual effects enhance gameplay

**Test Steps:**
1. Move around - notice trail particles following you
2. Land on platforms - see explosion particles
3. Pass near platforms - see sparkle particles
4. Achieve a new high score - see confetti celebration
5. Take damage - notice invincibility flashing
6. Throw a bomb - see explosion radius indicator
7. Observe state indicators (green glow for Large, red for Bomb)

**Expected Results:**
- ✅ Trail particles follow player movement
- ✅ Explosion particles on collisions
- ✅ Sparkle particles near platforms
- ✅ Confetti on new high score
- ✅ Clear visual feedback for all actions
- ✅ Particle effects don't impact performance

## Performance Checklist

### Frame Rate
- ✅ Game runs at smooth 60 FPS
- ✅ No stuttering or lag
- ✅ Level generation doesn't cause frame drops

### Responsiveness
- ✅ Controls feel responsive
- ✅ Jump timing is precise
- ✅ Collision detection is immediate
- ✅ State transitions are instant

### Memory
- ✅ No memory leaks during extended play
- ✅ Particle count is capped (no infinite growth)
- ✅ Game remains stable across multiple levels

## Balance Checklist

### Difficulty Progression
- ✅ Difficulty 1-3: Easy, good for learning
- ✅ Difficulty 4-7: Medium, requires skill
- ✅ Difficulty 8-10: Hard, challenging but fair
- ✅ Difficulty 10+: Very hard, for experienced players

### Power-Up Balance
- ✅ Ghost items provide meaningful protection
- ✅ Bomb items are powerful but risky (self-damage)
- ✅ Item boxes are placed at strategic locations
- ✅ Power-ups feel rewarding to collect

### Enemy Balance
- ✅ Enemies are visible and avoidable
- ✅ Stomp mechanic is satisfying
- ✅ Enemy count scales appropriately
- ✅ Enemies don't feel unfair or cheap

## Common Issues to Watch For

### Collision Issues
- ❌ Player gets stuck in geometry
- ❌ Collision box doesn't match visual size
- ❌ Unfair hits or misses
- ❌ State transition causes clipping

### Generation Issues
- ❌ Impossible jumps (gaps too large)
- ❌ Unreachable platforms
- ❌ Enemies spawn inside geometry
- ❌ Item boxes too high to reach

### Integration Issues
- ❌ Systems don't work together
- ❌ State transitions break other systems
- ❌ Particle effects cause lag
- ❌ Timer doesn't stop on level complete

## Bug Reporting Template

If you find any issues, report them using this format:

```
**Issue**: [Brief description]
**Steps to Reproduce**:
1. [Step 1]
2. [Step 2]
3. [Step 3]

**Expected Behavior**: [What should happen]
**Actual Behavior**: [What actually happens]
**Player State**: [Normal/Large/Bomb]
**Difficulty Level**: [1-20]
**Screenshot**: [If applicable]
```

## Success Criteria

The game is considered complete and polished when:

- ✅ All collision detection feels fair and predictable
- ✅ Item boxes work as platforms in all scenarios
- ✅ Generated levels are balanced and completable
- ✅ Performance is smooth (60 FPS, < 100ms generation)
- ✅ All systems integrate seamlessly
- ✅ Visual effects enhance gameplay
- ✅ Game flow is smooth from start to finish
- ✅ No critical bugs or issues

## Final Notes

**Congratulations!** If all the above tests pass, Super Kiro World is complete and ready to play. The game features:

- ✨ Dynamic collision detection matching visual size
- ✨ Item boxes as interactive solid platforms
- ✨ Procedural level generation with increasing difficulty
- ✨ Complete power-up system (Normal → Large → Bomb)
- ✨ Enemy AI with stomp mechanics
- ✨ Bomb throwing with explosion mechanics
- ✨ Particle effects for visual polish
- ✨ Timer system for urgency
- ✨ Score persistence with high score tracking
- ✨ Smooth level progression

**Enjoy playing Super Kiro World!** 🎮✨
