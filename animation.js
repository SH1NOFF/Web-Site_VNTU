const scene = document.getElementById("driveScene");
const car = document.getElementById("animatedCar");
const road = document.getElementById("road");
const statusText = document.getElementById("driveStatus");

const startButton = document.getElementById("startButton");
const pauseButton = document.getElementById("pauseButton");
const resetButton = document.getElementById("resetButton");
const lightsButton = document.getElementById("lightsButton");

let timer = null;
let carPosition = 12;
let roadPosition = 0;
let lightsOn = false;

function moveCar() {
    carPosition += 3;
    roadPosition += 3;

    if (carPosition > scene.clientWidth) {
        carPosition = -car.clientWidth;
    }

    car.style.left = `${carPosition}px`;
    road.style.backgroundPositionX = `${roadPosition}px`;
}

function startAnimation() {
    if (timer !== null) {
        return;
    }

    timer = setInterval(moveCar, 30);
    car.classList.add("is-driving");
    statusText.textContent = "Автомобіль рухається.";
}

function pauseAnimation() {
    clearInterval(timer);
    timer = null;
    car.classList.remove("is-driving");
    statusText.textContent = "Анімацію призупинено.";
}

function resetAnimation() {
    pauseAnimation();
    carPosition = 12;
    roadPosition = 0;
    car.style.left = `${carPosition}px`;
    road.style.backgroundPositionX = "0px";
    statusText.textContent = "Автомобіль повернувся на старт.";
}

function toggleLights() {
    lightsOn = !lightsOn;
    car.classList.toggle("lights-on", lightsOn);

    if (lightsOn) {
        lightsButton.textContent = "Вимкнути фари";
        statusText.textContent = "Фари увімкнено.";
    } else {
        lightsButton.textContent = "Увімкнути фари";
        statusText.textContent = "Фари вимкнено.";
    }
}

startButton.addEventListener("click", startAnimation);
pauseButton.addEventListener("click", pauseAnimation);
resetButton.addEventListener("click", resetAnimation);
lightsButton.addEventListener("click", toggleLights);
