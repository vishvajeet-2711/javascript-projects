
const timerDisplay = document.getElementById("timer");
const hoursInput = document.getElementById("hours");
const minutesInput = document.getElementById("minutes");
const secondsInput = document.getElementById("seconds");
const statusText = document.getElementById("status");

const startBtn = document.getElementById("start");
const pauseBtn = document.getElementById("pause");
const resetBtn = document.getElementById("reset");
const circle = document.querySelector(".timer-circle");

let remainingTime = 300;
let totalTime = 300;
let interval = null;
let endTime = 0;

function formatTime(time) {
  const hours = Math.floor(time / 3600);
  const minutes = Math.floor((time % 3600) / 60);
  const seconds = time % 60;

  return [hours, minutes, seconds]
    .map(value => String(value).padStart(2, "0"))
    .join(":");
}

function updateDisplay() {
  timerDisplay.textContent = formatTime(remainingTime);

  const progress = totalTime > 0
    ? remainingTime / totalTime
    : 0;

  const degrees = progress * 360;

  circle.style.background = `
    conic-gradient(
      #a78bfa ${degrees}deg,
      #292e4c ${degrees}deg
    )
  `;
}

function getInputTime() {
  const h = Number(hoursInput.value);
  const m = Number(minutesInput.value);
  const s = Number(secondsInput.value);

  if (
    !Number.isInteger(h) ||
    !Number.isInteger(m) ||
    !Number.isInteger(s) ||
    h < 0 || h > 99 ||
    m < 0 || m > 59 ||
    s < 0 || s > 59
  ) {
    alert("Please enter valid time values.");
    return null;
  }

  return h * 3600 + m * 60 + s;
}

function startTimer() {
  if (interval) return;

  if (remainingTime <= 0) {
    const time = getInputTime();

    if (time === null || time === 0) {
      alert("Please enter a time greater than zero.");
      return;
    }

    remainingTime = time;
    totalTime = time;
  }

  endTime = Date.now() + remainingTime * 1000;
  statusText.textContent = "Timer running...";

  interval = setInterval(() => {
    remainingTime = Math.max(
      0,
      Math.ceil((endTime - Date.now()) / 1000)
    );

    updateDisplay();

    if (remainingTime === 0) {
      clearInterval(interval);
      interval = null;

      statusText.textContent = "Time's up!";
      playSound();
    }
  }, 200);

  updateDisplay();
}

function pauseTimer() {
  if (!interval) return;

  clearInterval(interval);
  interval = null;

  remainingTime = Math.max(
    0,
    Math.ceil((endTime - Date.now()) / 1000)
  );

  statusText.textContent = "Timer paused";
  updateDisplay();
}

function resetTimer() {
  clearInterval(interval);
  interval = null;

  remainingTime = 0;
  totalTime = 0;

  hoursInput.value = 0;
  minutesInput.value = 5;
  secondsInput.value = 0;

  statusText.textContent = "Ready to start";

  updateDisplay();
}

function playSound() {
  const audio = new AudioContext();
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();

  oscillator.connect(gain);
  gain.connect(audio.destination);

  oscillator.frequency.value = 800;
  gain.gain.value = 0.2;

  oscillator.start();
  oscillator.stop(audio.currentTime + 0.5);

  oscillator.onended = () => audio.close();
}

document.querySelectorAll(".preset").forEach(button => {
  button.addEventListener("click", () => {
    clearInterval(interval);
    interval = null;

    const time = Number(button.dataset.time);

    remainingTime = time;
    totalTime = time;

    hoursInput.value = Math.floor(time / 3600);
    minutesInput.value = Math.floor((time % 3600) / 60);
    secondsInput.value = time % 60;

    statusText.textContent = "Ready to start";

    updateDisplay();
  });
});

startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", pauseTimer);
resetBtn.addEventListener("click", resetTimer);

updateDisplay();
