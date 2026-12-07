# Self-Driving Car (Vanilla JavaScript)

A self-driving car simulation built from scratch with plain JavaScript and the HTML5 Canvas, with no libraries.
Based on Radu Mariescu-Istodor's freeCodeCamp course *Self-Driving Car with JavaScript*.

## Current progress

- **Car driving mechanics:** acceleration, a top speed (half speed in reverse), friction, and steering that flips direction when reversing.
- **Road:** a multi-lane road with solid borders and dashed lane markings. Lane centers are computed so the car spawns in a lane.
- **Camera:** the view follows the car, so the road appears endless.

Next up: ray-casting sensors, collision detection, traffic, a neural network, and a genetic algorithm.

## Run it

Open `index.html` in any modern browser. No build step or server is needed.

## Controls

| Key | Action |
| --- | --- |
| ↑ | Accelerate |
| ↓ | Brake / reverse |
| ← / → | Steer |

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Canvas and script loading |
| `main.js` | Animation loop and camera |
| `car.js` | Car physics and drawing |
| `controls.js` | Keyboard input |
| `road.js` | Road, lanes and borders |
| `utils.js` | `lerp` helper |
