# Technology Stack

## Core Technologies
- **HTML5 Canvas** - Game rendering
- **Vanilla JavaScript** - Game logic (no frameworks)
- **CSS3** - UI styling and overlays

## Architecture
- Single-page application with no build system
- Client-side only (no server required)
- Direct file references (no bundler)

## Key Libraries
None - pure vanilla implementation for simplicity and learning

## Running the Game
1. Open `index.html` in a modern web browser
2. No compilation or build step required
3. For development, use a local server to avoid CORS issues with images:
   - Python: `python -m http.server 8000`
   - Node.js: `npx http-server`
   - VS Code: Use Live Server extension

## Game Controls
- Arrow Keys or WASD: Move left/right
- Space/Up/W: Jump

## File Structure
- `index.html` - Game container and UI overlays
- `game.js` - All game logic, physics, and rendering
- `style.css` - Visual styling with Kiro brand colors
- `kiro-logo.png` - Player sprite image
