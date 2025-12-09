# Project Structure

## Root Files
```
├── index.html          # Main HTML with canvas and UI overlays
├── game.js             # Complete game implementation
├── style.css           # Styling with Kiro brand colors
└── kiro-logo.png       # Player character sprite
```

## Code Organization in game.js

### Game State Management
- `gameState` - Score, lives, game over/complete flags
- `player` - Position, velocity, physics properties, sprite
- `camera` - Smooth scrolling camera system
- `platforms` - Static collision objects
- `collectibles` - Coins with collection state
- `goal` - Level completion trigger

### Core Systems
1. **Input Handling** - Keyboard event listeners for controls
2. **Physics Engine** - Gravity, friction, velocity, collision detection
3. **Camera System** - Smooth following with bounds checking
4. **Rendering** - Canvas 2D drawing with camera offset
5. **Game Loop** - RequestAnimationFrame-based update cycle

### Key Functions
- `updatePlayer()` - Movement, physics, collision resolution
- `updateCamera()` - Smooth camera following
- `draw()` - Render all game objects with camera transform
- `checkCollision()` - AABB collision detection
- `gameLoop()` - Main update/render loop

## Styling Conventions
- Dark theme with Kiro purple (`#790ECB`) as primary accent
- HUD at top with score and lives
- Centered overlays for game over/level complete
- Smooth hover effects on interactive elements

## Extension Points
When adding features, consider:
- New game objects follow the same structure as `collectibles`
- Physics modifications go in `updatePlayer()`
- Visual effects added in `draw()` function
- UI elements added to `index.html` overlays
