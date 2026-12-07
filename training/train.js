// Headless genetic-algorithm trainer that runs the project's own JS files in Node.
// Usage (from the project folder): node training/train.js . brain.json [maxGenerations]
// Then paste the contents of brain.json into trainedBrain.js.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const repo = process.argv[2];
const outFile = process.argv[3];
const maxGen = parseInt(process.argv[4] || "400");

// minimal browser stubs: the simulation logic never draws during training
const stubCtx = { fillRect(){}, rect(){}, fill(){}, drawImage(){} };
const sandbox = {
    Math, JSON, console,
    Image: function(){ this.src = ""; },
    document: { createElement: () => ({ getContext: () => stubCtx }) },
};
vm.createContext(sandbox);
const files = ["utils.js", "network.js", "road.js", "sensor.js", "controls.js", "car.js"];
let src = files.map(f => fs.readFileSync(path.join(repo, f), "utf8")).join("\n");
src += `
this.makeWorld = function(N, brains){
    const road = new Road(100, 180);
    const traffic = [
        new Car(road.getLaneCenter(1), -100, 30, 50, "DUMMY", 2),
        new Car(road.getLaneCenter(0), -300, 30, 50, "DUMMY", 2),
        new Car(road.getLaneCenter(2), -300, 30, 50, "DUMMY", 2),
        new Car(road.getLaneCenter(0), -500, 30, 50, "DUMMY", 2),
        new Car(road.getLaneCenter(1), -500, 30, 50, "DUMMY", 2),
        new Car(road.getLaneCenter(1), -700, 30, 50, "DUMMY", 2),
        new Car(road.getLaneCenter(2), -700, 30, 50, "DUMMY", 2)
    ];
    const cars = [];
    for(let i = 0; i < N; i++){
        const c = new Car(road.getLaneCenter(1), 100, 30, 50, "AI");
        if(brains && brains[i]) c.brain = brains[i];
        cars.push(c);
    }
    return {road, traffic, cars};
};
this.mutate = (b, a) => NeuralNetwork.mutate(b, a);
`;
vm.runInContext(src, sandbox);

const FRAMES = 1500;

function simulate(brains, N){
    const w = sandbox.makeWorld(N, brains);
    for(let f = 0; f < FRAMES; f++){
        for(const t of w.traffic) t.update(w.road.borders, []);
        let alive = 0;
        for(const c of w.cars){
            if(!c.damaged){
                c.update(w.road.borders, w.traffic); alive++;
                // most traffic cars this car has been ahead of at any moment
                let n = 0;
                for(const t of w.traffic) if(c.y < t.y - 60) n++;
                c.maxOvertaken = Math.max(c.maxOvertaken || 0, n);
            }
        }
        if(alive == 0) break;
    }
    return w.cars.map((c, i) => {
        const overtaken = c.maxOvertaken || 0;
        return {
            i, y: c.y, damaged: c.damaged, overtaken,
            // passed = undamaged and clearly ahead of every traffic car
            passed: !c.damaged && w.traffic.every(t => c.y < t.y - 60),
            brain: c.brain
        };
    });
}

const clone = b => JSON.parse(JSON.stringify(b));
const N = 200;
let best = null;
for(let gen = 1; gen <= maxGen; gen++){
    const brains = [];
    for(let i = 0; i < N; i++){
        if(!best){ brains.push(null); continue; }      // random brains in generation 1
        const b = clone(best);
        if(i > 0){
            // mostly small mutations like the course (0.1), some bigger jumps to escape plateaus
            const amt = i < N*0.7 ? 0.1 : (i < N*0.9 ? 0.2 : 0.4);
            sandbox.mutate(b, amt);
        }
        brains.push(b);
    }
    const res = simulate(brains, N);
    // fitness like the course: furthest up the road (smallest y), prefer undamaged
    // fitness: passed first, then most traffic cars overtaken, then furthest up the road
    res.sort((a, b) =>
        (b.passed - a.passed) || (b.overtaken - a.overtaken) || (a.y - b.y));
    best = clone(res[0].brain);
    const passed = res.filter(r => r.passed).length;
    console.log(`gen ${gen}: best y=${res[0].y.toFixed(0)} overtaken=${res[0].overtaken} damaged=${res[0].damaged} passed=${passed}/${N}`);
    if(res[0].passed){
        // check the saved brain on its own, exactly like car 0 in the browser
        const solo = simulate([clone(best)], 1)[0];
        console.log(`solo check: y=${solo.y.toFixed(0)} damaged=${solo.damaged} passed=${solo.passed}`);
        if(solo.passed){
            fs.writeFileSync(outFile, JSON.stringify(best));
            console.log("SOLVED, saved to " + outFile);
            process.exit(0);
        }
    }
}
fs.writeFileSync(outFile, JSON.stringify(best));
console.log("NOT SOLVED within generation limit; saved best so far");
process.exit(1);
