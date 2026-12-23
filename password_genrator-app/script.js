
const passwordInput = document.getElementById("password");
const lengthInput = document.getElementById("length");
const lengthValue = document.getElementById("lengthValue");
const generateBtn = document.getElementById("generateBtn");
const copyBtn = document.getElementById("copyBtn");

const strengthText = document.getElementById("strengthText");
const strengthBar = document.getElementById("strengthBar");
const historyList = document.getElementById("historyList");

let history = [];

// Password length
lengthInput.addEventListener("input", () => {
    lengthValue.textContent = lengthInput.value;
});

// Secure random number without modulo bias
function secureRandom(max) {
    const range = 0x100000000;
    const limit = range - (range % max);
    const array = new Uint32Array(1);

    do {
        crypto.getRandomValues(array);
    } while (array[0] >= limit);

    return array[0] % max;
}

// Secure shuffle
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = secureRandom(i + 1);
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Generate password
function generatePassword() {
    const length = Number(lengthInput.value);

    const groups = [];

    if (document.getElementById("uppercase").checked)
        groups.push("ABCDEFGHIJKLMNOPQRSTUVWXYZ");

    if (document.getElementById("lowercase").checked)
        groups.push("abcdefghijklmnopqrstuvwxyz");

    if (document.getElementById("numbers").checked)
        groups.push("0123456789");

    if (document.getElementById("symbols").checked)
        groups.push("!@#$%^&*()_+-=[]{}?");

    if (groups.length === 0) {
        alert("Select at least one character option!");
        return;
    }

    if (groups.length > length) {
        alert("Increase password length to match selected options.");
        return;
    }

    const allCharacters = groups.join("");
    let passwordArray = [];

    // Ensure every selected character type is included
    groups.forEach(group => {
        passwordArray.push(
            group[secureRandom(group.length)]
        );
    });

    // Fill remaining characters
    while (passwordArray.length < length) {
        passwordArray.push(
            allCharacters[secureRandom(allCharacters.length)]
        );
    }

    const password = shuffle(passwordArray).join("");

    passwordInput.value = password;

    checkStrength(password);
    addHistory(password);
}

// Strength checker
function checkStrength(password) {
    let score = 0;

    if (password.length >= 12) score++;
    if (password.length >= 16) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 2) {
        strengthText.textContent = "Weak";
        strengthText.style.color = "#f87171";
        strengthBar.style.width = "30%";
        strengthBar.style.background = "#ef4444";
    } else if (score <= 4) {
        strengthText.textContent = "Medium";
        strengthText.style.color = "#fbbf24";
        strengthBar.style.width = "65%";
        strengthBar.style.background = "#f59e0b";
    } else {
        strengthText.textContent = "Strong";
        strengthText.style.color = "#34d399";
        strengthBar.style.width = "100%";
        strengthBar.style.background = "#22c55e";
    }
}

// Copy password
copyBtn.addEventListener("click", async () => {
    if (!passwordInput.value) {
        alert("Generate a password first!");
        return;
    }

    try {
        await navigator.clipboard.writeText(passwordInput.value);
        copyBtn.textContent = "✓";

        setTimeout(() => {
            copyBtn.textContent = "⧉";
        }, 1500);
    } catch {
        alert("Copy failed. Please copy manually.");
    }
});

// Password history
function addHistory(password) {
    history.unshift(password);
    history = history.slice(0, 5);

    renderHistory();
}

function renderHistory() {
    historyList.innerHTML = "";

    if (history.length === 0) {
        const li = document.createElement("li");
        li.className = "empty-history";
        li.textContent = "No passwords generated yet.";
        historyList.appendChild(li);
        return;
    }

    history.forEach(password => {
        const li = document.createElement("li");
        li.textContent = password;
        historyList.appendChild(li);
    });
}

// Clear history
document.getElementById("clearHistory")
    .addEventListener("click", () => {
        history = [];
        renderHistory();
    });

// Clear password
document.getElementById("generateBtn")
    .addEventListener("click", generatePassword);

// Theme switcher
const themeBtn = document.getElementById("themeBtn");

themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("light-theme");

    themeBtn.textContent =
        document.body.classList.contains("light-theme")
        ? "☾"
        : "☀";
});

// Generate first password
generatePassword();
