# Self-Driving Car (Vanilla JavaScript)

**[▶ Live demo](https://pankhudi24bai10877-star.github.io/self_driving_car_project/)**

![The trained car overtaking traffic](demo.gif)

A self-driving car simulation built from scratch with plain JavaScript and the HTML5 Canvas: no libraries and no ML frameworks.
Cars learn to drive through traffic using a neural network written by hand and a simple genetic algorithm.
Based on Radu Mariescu-Istodor's freeCodeCamp course *Self-Driving Car with JavaScript*.

## Features

- **Car physics:** acceleration, a top speed (half speed in reverse), friction, and steering that flips direction when reversing.
- **Road:** a multi-lane road with solid borders and dashed lane markings, and a camera that follows the car so the road is endless.
- **Ray-casting sensors:** 5 rays spread over 90° report the distance to the nearest road border or car, using segment intersection.
- **Collision detection:** each car is a rotated polygon. A car is damaged when its polygon crosses a road border or another car.
- **Traffic:** "dummy" cars drive straight ahead at a slower speed.
- **Neural network:** a feed-forward network with 5 inputs, 6 hidden neurons and 4 outputs, built from scratch. Sensor readings go in, and the outputs control forward, left, right and reverse.
- **Live visualizer:** draws the network's weights, biases and activations every frame.
- **Parallel training:** 100 cars with random brains drive at once. The camera follows whichever car has gone furthest.
- **Genetic algorithm:** save the best brain. On reload, one car keeps it unchanged and the other 99 get mutated copies.
- **Pre-trained brain:** the demo starts from a brain already trained with the same genetic algorithm (`trainedBrain.js`). That car overtakes all 7 traffic cars without crashing, so you see learned driving right away.

## Run it

Open `index.html` in any modern browser. No build step or server is needed.

## Train your own car

1. Watch the 100 cars. When one gets further than the rest, click 💾 to save its brain.
2. Reload the page. The next generation starts from that brain, with small random mutations.
3. Repeat until a car gets through all the traffic.

The saved brain is kept in the browser's `localStorage`. Click 🗑️ to forget it and go back to the pre-trained brain.

### Headless training

`training/train.js` runs the same simulation in Node without drawing it, 200 cars per generation. It ranks cars by how many traffic cars they overtook, then by distance, and keeps mutating the best brain until one gets past all the traffic without crashing:

```bash
node training/train.js . brain.json
```

How long it takes depends on the random starting brains: it can solve the road in about a dozen generations or get stuck. If it stalls, stop it and run it again. Paste the result into `trainedBrain.js`.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Canvases, buttons and script loading |
| `main.js` | Simulation loop, camera, traffic, save/discard |
| `car.js` | Car physics, collision polygon, damage, brain control |
| `controls.js` | Keyboard, dummy and AI control modes |
| `sensor.js` | Ray casting and readings |
| `road.js` | Road, lanes and borders |
| `network.js` | Neural network, feed-forward and mutation |
| `trainedBrain.js` | Pre-trained brain used by default |
| `training/train.js` | Headless genetic-algorithm trainer (Node) |
| `car.png` | Car sprite |
| `visualizer.js` | Network drawing |
| `utils.js` | `lerp`, segment intersection, polygon intersection, colors |

## Credits

Based on the course [*Self-Driving Car with JavaScript*](https://www.youtube.com/watch?v=Rs_rAxEsAvI) by Dr. Radu Mariescu-Istodor (freeCodeCamp).
The car sprite (`car.png`) comes from the course's [source code](https://github.com/gniziemazity/Self-driving-car), © 2022 Radu Mariescu-Istodor, MIT License.
