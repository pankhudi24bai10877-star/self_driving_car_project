const carCanvas = document.getElementById("carCanvas");
carCanvas.width = 200;
const networkCanvas = document.getElementById("networkCanvas");
networkCanvas.width = 300;

const carCtx = carCanvas.getContext("2d");
const networkCtx = networkCanvas.getContext("2d");

const road = new Road(carCanvas.width/2, carCanvas.width*0.9);

// many AI cars with random brains run at the same time
const N = 100;
const cars = generateCars(N);
let bestCar = cars[0];

// start every new generation from the saved best brain:
// car 0 keeps it unchanged, the rest get slightly mutated copies
// (falls back to the pre-trained brain shipped with the project)
const savedBrain = loadBrain() || JSON.stringify(TRAINED_BRAIN);
if(savedBrain){
    for(let i = 0; i < cars.length; i++){
        cars[i].brain = JSON.parse(savedBrain);
        if(i != 0){
            NeuralNetwork.mutate(cars[i].brain, 0.1);
        }
    }
}

const traffic = [
    new Car(road.getLaneCenter(1), -100, 30, 50, "DUMMY", 2, getRandomColor()),
    new Car(road.getLaneCenter(0), -300, 30, 50, "DUMMY", 2, getRandomColor()),
    new Car(road.getLaneCenter(2), -300, 30, 50, "DUMMY", 2, getRandomColor()),
    new Car(road.getLaneCenter(0), -500, 30, 50, "DUMMY", 2, getRandomColor()),
    new Car(road.getLaneCenter(1), -500, 30, 50, "DUMMY", 2, getRandomColor()),
    new Car(road.getLaneCenter(1), -700, 30, 50, "DUMMY", 2, getRandomColor()),
    new Car(road.getLaneCenter(2), -700, 30, 50, "DUMMY", 2, getRandomColor())
];

animate();

function save(){
    try{
        localStorage.setItem("bestBrain", JSON.stringify(bestCar.brain));
    }catch(e){
        alert("Could not save the brain in this browser.");
    }
}

function discard(){
    try{
        localStorage.removeItem("bestBrain");
    }catch(e){}
}

function loadBrain(){
    try{
        return localStorage.getItem("bestBrain");
    }catch(e){
        return null;
    }
}

function generateCars(N){
    const cars = [];
    for(let i = 1; i <= N; i++){
        cars.push(new Car(road.getLaneCenter(1), 100, 30, 50, "AI"));
    }
    return cars;
}

function animate(time){
    for(let i = 0; i < traffic.length; i++){
        traffic[i].update(road.borders, []);
    }
    for(let i = 0; i < cars.length; i++){
        cars[i].update(road.borders, traffic);
    }

    // the best car is the one that has gone furthest up the road
    bestCar = cars.find(
        c => c.y == Math.min(...cars.map(c => c.y))
    );

    // resizing the canvases also clears them every frame
    carCanvas.height = window.innerHeight;
    networkCanvas.height = window.innerHeight;

    // camera follows the best car
    carCtx.save();
    carCtx.translate(0, -bestCar.y + carCanvas.height*0.7);

    road.draw(carCtx);
    for(let i = 0; i < traffic.length; i++){
        traffic[i].draw(carCtx);
    }

    carCtx.globalAlpha = 0.2;
    for(let i = 0; i < cars.length; i++){
        cars[i].draw(carCtx);
    }
    carCtx.globalAlpha = 1;
    bestCar.draw(carCtx, true);

    carCtx.restore();

    // animated dashes show the signal flowing through the network
    networkCtx.lineDashOffset = -time / 50;
    Visualizer.drawNetwork(networkCtx, bestCar.brain);

    requestAnimationFrame(animate);
}
