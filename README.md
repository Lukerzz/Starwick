# Starwick

A pixel-art space game. The stars went out, and you are the last lamp.

Land on six dark planets, relight their beacons, beat the bosses and level up. Play solo, or in co-op or versus with up to four players using a room code.

## Play

There is nothing to build. Host this folder on any static site host (such as Netlify), or run it on your computer:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Controls

| | Keyboard | Touch | Controller (Switch) |
|---|---|---|---|
| Move | W A S D | Left thumb | Left stick |
| Aim and fire | Mouse, I J K L or arrow keys | Right thumb | Right stick |
| Dash | Space | Dash button | B, ZL or ZR |
| Flare | Q | Flare button | X or R |
| Use | E | Pop-up button | A |
| Switch weapon | R or 1 to 7 | Weapon button | Y or D-pad |

## Files

- `index.html`, `style.css`: the page, menus and layout
- `js/core.js`: input and sound
- `js/art.js`: all pixel art, drawn in code
- `js/world.js`: planets, map generation and puzzles
- `js/data.js`: weapons, skills, achievements and saving
- `js/net.js`: multiplayer
- `js/game.js`: combat, enemies and bosses
- `js/render.js`: drawing
- `js/story.js`: story lines, characters and cutscenes
- `js/tutorial.js`: the practice world
- `js/ui.js`: menus, HUD and the main loop
