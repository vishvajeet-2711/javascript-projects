// Target date: 31 December, 11:59:59 PM of this year
// (agar nikal chuki hai to next year ki le leta hai)
function getTargetDate() {
    const now = new Date();
    let target = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
    if (target < now) {
        target = new Date(now.getFullYear() + 1, 11, 31, 23, 59, 59);
    }
    return target;
}

// Apni date chahiye to upar wale function ki jagah ye use karo:
// const targetDate = new Date("2027-01-01T00:00:00");
const targetDate = getTargetDate();

const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");

function updateCountdown() {
    const diff = targetDate - new Date();

    if (diff <= 0) {
        clearInterval(interval);
        document.getElementById("timer").innerHTML =
            '<div class="message">Happy New Year!</div>';
        return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    daysEl.textContent = days;
    hoursEl.textContent = hours;
    minutesEl.textContent = minutes;
    secondsEl.textContent = seconds;
}

updateCountdown();
const interval = setInterval(updateCountdown, 1000);