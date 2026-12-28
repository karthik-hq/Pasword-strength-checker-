// Find the parts of the page we need
const byId = (id) => document.getElementById(id);
const passwordBox = byId("password");
const historyList = [];

// Very common words that attackers try first
const commonWords = ["password", "qwerty", "admin", "welcome", "letmein", "iloveyou",
                     "monkey", "dragon", "football", "india", "abc123", "123456"];

// ---------- Checking strength ----------

// Entropy = a rough measure of how hard a password is to guess
function getEntropy(password) {
    let pool = 0; // how many different characters are possible
    if (/[a-z]/.test(password)) pool += 26;
    if (/[A-Z]/.test(password)) pool += 26;
    if (/[0-9]/.test(password)) pool += 10;
    if (/[^A-Za-z0-9]/.test(password)) pool += 33;
    if (pool === 0) return 0;

    // Read @ as a, 0 as o and $ as s, so "p@ssw0rd" is still caught
    const plain = password.toLowerCase().replace(/@/g, "a").replace(/0/g, "o").replace(/\$/g, "s");
    const lower = password.toLowerCase();

    let length = password.length;
    let bonus = 0;

    // A common word counts as one easy guess, not many letters
    for (const word of commonWords) {
        if (lower.includes(word) || plain.includes(word)) {
            length -= word.length;
            bonus += 10;
            break;
        }
    }

    // Repeats like "aaaa" add very little
    const repeats = password.match(/(.)\1{2,}/g) || [];
    for (const group of repeats) length -= group.length - 1;

    return Math.max(length, 0) * Math.log2(pool) + bonus;
}

function getLevel(password, bits) {
    if (password.length < 8 || bits < 50) return "Weak";
    if (password.length < 12 || bits < 70) return "Medium";
    return "Strong";
}

// Assumes an attacker makes 10 billion guesses every second
function getCrackTime(bits) {
    const seconds = Math.pow(2, bits - 1) / 1e10;
    if (seconds < 1) return "less than a second";
    if (seconds < 60) return "under a minute";
    if (seconds < 3600) return "under an hour";
    if (seconds < 86400) return "under a day";
    if (seconds < 31536000) return "under a year";
    const years = seconds / 31536000;
    if (years < 1000) return "about " + Math.round(years) + " years";
    if (years < 1e6) return "thousands of years";
    return "over a million years";
}

function getSuggestions(password) {
    const tips = [];
    if (password.length < 12) tips.push("Use at least 12 characters");
    if (!/[A-Z]/.test(password)) tips.push("Add an uppercase letter");
    if (!/[a-z]/.test(password)) tips.push("Add a lowercase letter");
    if (!/[0-9]/.test(password)) tips.push("Add a number");
    if (!/[^A-Za-z0-9]/.test(password)) tips.push("Add a symbol");
    const lower = password.toLowerCase().replace(/@/g, "a").replace(/0/g, "o").replace(/\$/g, "s");
    if (commonWords.some((w) => lower.includes(w) || password.toLowerCase().includes(w))) {
        tips.push("Avoid common words and number patterns");
    }
    if (/(.)\1{2,}/.test(password)) tips.push("Avoid repeating the same character");
    return tips;
}

// Update everything on screen
function update() {
    const password = passwordBox.value;
    const bits = getEntropy(password);
    const level = password ? getLevel(password, bits) : "";
    const widths = { "": "0%", Weak: "33%", Medium: "66%", Strong: "100%" };

    byId("result").textContent = level ? level + " password" : "Enter a password";
    byId("fill").style.width = widths[level];
    byId("entropy").textContent = "Entropy: " + bits.toFixed(1) + " bits";
    byId("time").textContent = "Estimated time to crack: " + (password ? getCrackTime(bits) : "-");

    byId("suggestions").replaceChildren(...getSuggestions(password).map((tip) => {
        const item = document.createElement("li");
        item.textContent = tip;
        return item;
    }));
}

// ---------- Generator ----------

// A secure random number from 0 to max - 1
function randomNumber(max) {
    const box = new Uint32Array(1);
    const limit = Math.floor(4294967296 / max) * max;
    do { crypto.getRandomValues(box); } while (box[0] >= limit);
    return box[0] % max;
}

function generate() {
    const sets = [];
    if (byId("upper").checked) sets.push("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
    if (byId("lower").checked) sets.push("abcdefghijklmnopqrstuvwxyz");
    if (byId("numbers").checked) sets.push("0123456789");
    if (byId("symbols").checked) sets.push("!@#$%^&*()-_=+[]{};:,.<>?");
    if (sets.length === 0) return showStatus("Tick at least one option.");

    // Keep the length between 8 and 64
    const length = Math.min(64, Math.max(8, parseInt(byId("length").value, 10) || 14));
    byId("length").value = length;

    // One character from each ticked set, then fill the rest
    const all = sets.join("");
    const chars = sets.map((set) => set[randomNumber(set.length)]);
    while (chars.length < length) chars.push(all[randomNumber(all.length)]);

    // Shuffle the characters
    for (let i = chars.length - 1; i > 0; i--) {
        const j = randomNumber(i + 1);
        [chars[i], chars[j]] = [chars[j], chars[i]];
    }

    passwordBox.value = chars.join("");
    historyList.unshift(passwordBox.value);
    historyList.splice(5); // keep only 5
    showHistory();
    update();
    showStatus("Password generated.");
}

// ---------- History, copy, export ----------

function showHistory() {
    byId("history").replaceChildren(...historyList.map((password) => {
        const item = document.createElement("li");
        item.textContent = password;
        return item;
    }));
}

function showStatus(message) {
    byId("status").textContent = message;
}

async function copyPassword() {
    if (!passwordBox.value) return showStatus("Nothing to copy yet.");
    try {
        await navigator.clipboard.writeText(passwordBox.value);
        showStatus("Copied.");
    } catch (error) {
        showStatus("Copy was blocked. Show the password and copy it by hand.");
    }
}

// Saves only generated passwords, never ones you typed
function exportHistory() {
    if (historyList.length === 0) return showStatus("Generate a password first.");
    const file = new Blob([historyList.join("\n")], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "passwords.txt";
    link.click();
    URL.revokeObjectURL(link.href);
    showStatus("Saved. Anyone who opens this file can read the passwords.");
}

// ---------- Connect actions ----------
passwordBox.addEventListener("input", update);
byId("show").addEventListener("change", (e) => passwordBox.type = e.target.checked ? "text" : "password");
byId("dark").addEventListener("change", (e) => document.body.classList.toggle("dark", e.target.checked));
byId("generate").addEventListener("click", generate);
byId("copy").addEventListener("click", copyPassword);
byId("export").addEventListener("click", exportHistory);
update();
