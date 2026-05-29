# Element Wars - Game Requirements

## Project Overview
A web-based interactive game where particles representing three elements (Leaf, Fire, Water) battle each other based on rock-paper-scissors rules. Players pick an element and win if their chosen element survives to be the last one standing.

---

## Functional Requirements

### 1. Element Selection Screen
- **Description:** When the game first opens, players must choose between 3 elements
- **Elements:** 
  - 🍃 Leaf
  - 🔥 Fire
  - 💧 Water
- **Representation:** Each element is represented by an emoji icon
- **UI:** Large, clickable buttons (120x120px) with hover effects
- **Interaction:** Player must select exactly one element before starting the game
- **Button State:** "Start Game" button only enabled after selection

### 2. Game Arena Setup
- **Container:** Large square space (600x600px) with visible border
- **Boundary:** Black border restricts particle movement
- **Particles:** 
  - 30 Leaf particles (🍃 Green - #4CAF50)
  - 30 Fire particles (🔥 Red - #FF6B6B)
  - 30 Water particles (💧 Blue - #2196F3)
  - Rendered as emoji icons inside the canvas instead of filled color circles
- **Initial Positioning:** Elements start at 3 farthest locations
  - Leaves: Top-left corner (50, 50)
  - Fire: Top-right corner (550, 50)
  - Water: Bottom-center (300, 580)
- **Particle Scatter:** Each group scatters randomly around its starting position (±20px radius)

### 3. Particle Movement
- **Random Movement:**
  - Leaf particles: Move randomly in all directions (speed: 2.7-5.0 units/frame)
  - Fire particles: Move randomly in all directions (speed: 2.7-5.0 units/frame)
  - Water particles: 
    - First 0.2 seconds: Move straight upward only (vx=0, vy=-speed)
    - After 0.2 seconds: Switch to random movement like other elements
- **Boundary Behavior:** Particles bounce off walls and stay within the bordered area
- **Speed Multiplier:** Can be toggled to 2x for faster gameplay

### 4. Interaction Rules (Rock-Paper-Scissors)
When two different element particles collide/overlap:

| Collision | Result |
|-----------|--------|
| Leaf + Fire | Both become Fire (Fire wins) |
| Fire + Water | Both become Water (Water wins) |
| Water + Leaf | Both become Leaf (Leaf wins) |
| Same + Same | No change (same element stays) |

**Logic:** When particles touch (collision distance ≤ 16px), both particles transform based on the interaction rules.

### 5. Win Condition
- **Game End:** Automatically ends when only ONE element type remains in the arena
- **Winner:** The last remaining element type
- **Detection:** Checked every 100ms

### 6. Win/Lose Determination
- **WIN:** The remaining element matches the player's initially selected element ✅
- **LOSE:** The remaining element differs from the player's initially selected element ❌
- **Result Screen:** Displays appropriate win/lose message with emojis and colors
  - Win: Dark green tinted background, accent green border, celebration message 🎉
  - Lose: Dark red tinted background, accent red border, loss message

### 7. Play Again Options
- **Play Again Button:** Restart game with same selected element
  - Resets all particles to their starting positions
  - Resets speed multiplier to 1x
  - Clears particle counts
  - Runs new game with identical rules
- **Choose Different Element Button:** Return to element selection screen
  - Deselect current element
  - Re-enable element selection
  - Disable "Start Game" button until new selection

### 8. Game Statistics Display
- **Real-time Counter:** Shows live count of remaining particles
  - 🍃 Leaf count
  - 🔥 Fire count
  - 💧 Water count
- **Update Frequency:** Every game frame
- **Display Location:** Below game canvas

### 9. Speed Control
- **Fast Forward Button:** ⏩ 2x Speed button in game header
- **Function:** Toggles between 1x and 2x speed multiplier
- **Visual Feedback:** 
  - Normal state: Orange button with "⏩ 2x Speed" text
  - Active state: Red button with "⏩ 1x Speed" text
- **Effect:** Multiplies particle velocity by 2 when active
- **Reset:** Auto-resets to 1x when starting new game

---

## Technical Requirements

### Architecture
- **HTML:** Structure and UI elements (index.html)
- **CSS:** Styling, animations, responsive design (style.css)
- **JavaScript:** Game logic, particle physics, collision detection (script.js)

### Game Configuration (CONFIG object)
```
- PARTICLES_PER_TYPE: 30
- PARTICLE_RADIUS: 8px
- CANVAS_SIZE: 600x600px
- BOUNDARY_MARGIN: 20px
- SPEED_RANGE: 2.7-5.0 units/frame
- COLLISION_DISTANCE: 16px
- CHECK_INTERVAL: 100ms (win condition check)
```

### Particle Class
- **Properties:** x, y, type, vx, vy, createdAt, randomVelocitySet
- **Methods:** 
  - `update()` - Update position, handle bouncing, manage water transition
  - `draw(ctx)` - Render particle on canvas
  - `distanceTo(other)` - Calculate distance to another particle

### Game State
```javascript
{
  selectedElement: string,
  particles: Particle[],
  gameRunning: boolean,
  gameStartTime: timestamp,
  lastCheckTime: timestamp,
  speedMultiplier: 1 or 2
}
```

### Animation & Rendering
- **Frame Rate:** requestAnimationFrame (60 FPS)
- **Canvas Rendering:** 2D context
- **Collision Detection:** O(n²) brute force for simplicity

---

## User Interface Requirements

### Screen States
1. **Selection Screen:** Element selection view
2. **Game Screen:** Active gameplay with canvas and stats
3. **Result Screen:** Win/lose announcement with action buttons

### Responsive Design
- Mobile-friendly layout
- Adapts to screen sizes < 600px width
- Buttons scale appropriately on smaller screens

### Color Scheme
- Primary: #4c5bb5 (Muted blue)
- Secondary: #394256 (Slate gray)
- Background: #10141f (Dark navy)
- Canvas: #04000e (Near-black)
- Particle border: subtle light border for dark contrast
- Leaf: #3e8d41 (Green)
- Fire: #da3f3f (Red)
- Water: #2080cf (Blue)
- Speed Button: #326976 (Teal) → #bf2c35 (Red) when active

### Accessibility
- Clear button labels
- Emoji icons for visual representation
- High contrast on dark backgrounds
- Hover effects for interactive controls

---

## Game Flow

```
Start Game
    ↓
Element Selection Screen
    ↓ (Select Element & Click "Start Game")
Game Screen (Initialization)
    ├─ Load 90 particles (30 of each type)
    ├─ Position at 3 corner locations
    ├─ Display player's selected element
    └─ Start game loop
    ↓
Gameplay Loop
    ├─ Update all particles (position, movement)
    ├─ Check collisions & apply transformations
    ├─ Update particle counts
    ├─ Check win condition (every 100ms)
    └─ Render particles
    ↓ (When only 1 element remains)
Result Screen
    ├─ Compare winner with selected element
    ├─ Display WIN or LOSE message
    └─ Show action buttons
    ↓ (Player Choice)
    ├─ "Play Again" → Return to Gameplay Loop
    └─ "Choose Different Element" → Return to Selection Screen
```

---

## Performance Considerations
- Collision detection optimized for 90 particles
- Game loop uses requestAnimationFrame for smooth animation
- Canvas rendering for efficient 2D graphics
- Particle count updates throttled to 100ms intervals

---

## Notes
- Water particles have special initial behavior (upward movement for 0.2 seconds)
- Particles are rendered as emoji icons rather than filled circles
- All particles scatter randomly in local area around starting positions
- Interaction rules are symmetric (both particles transform)
- Game continues until deterministic winner (only one element type)
