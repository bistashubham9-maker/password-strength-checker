
// ======================================
// PASSWORD STRENGTH CHECKER 2.0
// ======================================

// HTML elements
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");

const strengthBar = document.getElementById("strength-bar");
const strengthText = document.getElementById("strength-text");
const scoreText = document.getElementById("score-text");

const analysisList = document.getElementById("analysis-list");
const suggestionsList = document.getElementById("suggestions-list");

// Common weak passwords
const commonPasswords = new Set([
    "password",
    "password123",
    "123456",
    "12345678",
    "123456789",
    "qwerty",
    "admin",
    "letmein",
    "welcome",
    "iloveyou",
    "abc123"
]);

// ======================================
// CHECK PASSWORD
// ======================================

function checkPassword() {

    const password = passwordInput.value;

    if (!password) {
        resetChecker();
        return;
    }

    // Basic requirements
    const checks = {
        length: password.length >= 12,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[^A-Za-z0-9]/.test(password)
    };

    updateRequirement("length", checks.length);
    updateRequirement("uppercase", checks.uppercase);
    updateRequirement("lowercase", checks.lowercase);
    updateRequirement("number", checks.number);
    updateRequirement("special", checks.special);

    let score = Object.values(checks).filter(Boolean).length;

    let warnings = [];
    let suggestions = [];

    // Common password check
    if (commonPasswords.has(password.toLowerCase())) {
        warnings.push("This is a commonly used weak password.");
        suggestions.push("Avoid common passwords and predictable words.");
        score = Math.min(score, 1);
    }

    // Repeated character check
    if (/(.)\1{2,}/.test(password)) {
        warnings.push("Repeated characters detected.");
        suggestions.push("Avoid repeating the same character three or more times.");
        score = Math.max(0, score - 1);
    }

    // Sequential character check
    if (hasSequence(password)) {
        warnings.push("A predictable character sequence was detected.");
        suggestions.push("Avoid sequences such as abc, 123 or 987.");
        score = Math.max(0, score - 1);
    }

    // Short password warning
    if (password.length < 8) {
        warnings.push("Your password is very short.");
        suggestions.push("Use a longer password or passphrase.");
    }

    // Add suggestions for missing requirements
    if (!checks.length) {
        suggestions.push("Use at least 12 characters.");
    }

    if (!checks.uppercase) {
        suggestions.push("Add an uppercase letter.");
    }

    if (!checks.lowercase) {
        suggestions.push("Add a lowercase letter.");
    }

    if (!checks.number) {
        suggestions.push("Add a number.");
    }

    if (!checks.special) {
        suggestions.push("Add a special character.");
    }

    // Remove duplicate suggestions
    suggestions = [...new Set(suggestions)];

    // Update strength
    updateStrength(score, password.length, warnings.length);

    // Update analysis
    if (warnings.length === 0) {
        warnings.push("No common-password or simple-pattern warnings found.");
    }

    displayList(analysisList, warnings);
    displayList(suggestionsList, suggestions);
}


// ======================================
// CHECK SEQUENCES
// ======================================

function hasSequence(password) {

    const lower = password.toLowerCase();

    for (let i = 0; i <= lower.length - 3; i++) {

        const a = lower.charCodeAt(i);
        const b = lower.charCodeAt(i + 1);
        const c = lower.charCodeAt(i + 2);

        if (
            (b === a + 1 && c === b + 1) ||
            (b === a - 1 && c === b - 1)
        ) {
            return true;
        }
    }

    return false;
}


// ======================================
// UPDATE CHECKLIST
// ======================================

function updateRequirement(id, passed) {

    const element = document.getElementById(id);

    const label = element.textContent.substring(2);

    if (passed) {
        element.textContent = "✓ " + label;
        element.style.color = "#22c55e";
    } else {
        element.textContent = "✗ " + label;
        element.style.color = "#94a3b8";
    }
}


// ======================================
// UPDATE STRENGTH METER
// ======================================

function updateStrength(score, length, warnings) {

    let percentage = score * 20;

    let strength = "Weak";
    let color = "#ef4444";

    if (score >= 3) {
        strength = "Medium";
        color = "#facc15";
    }

    if (score === 4) {
        strength = "Good";
        color = "#38bdf8";
    }

    if (score === 5 && warnings === 0 && length >= 12) {
        strength = "Strong";
        color = "#22c55e";
    }

    strengthBar.style.width = percentage + "%";
    strengthBar.style.background = color;

    strengthText.textContent = "Strength: " + strength;
    strengthText.style.color = color;

    scoreText.textContent = score + "/5";
}


// ======================================
// DISPLAY LIST
// ======================================

function displayList(element, items) {

    element.replaceChildren();

    items.forEach(item => {

        const li = document.createElement("li");

        li.textContent = item;

        element.appendChild(li);

    });
}


// ======================================
// RESET CHECKER
// ======================================

function resetChecker() {

    strengthBar.style.width = "0%";

    strengthText.textContent = "Not checked";
    strengthText.style.color = "#38bdf8";

    scoreText.textContent = "0/5";

    const labels = {
        length: "At least 12 characters",
        uppercase: "One uppercase letter",
        lowercase: "One lowercase letter",
        number: "One number",
        special: "One special character"
    };

    Object.entries(labels).forEach(([id, label]) => {

        const element = document.getElementById(id);

        element.textContent = "✗ " + label;
        element.style.color = "#94a3b8";

    });

    displayList(analysisList, [
        "Enter a password to begin analysis."
    ]);

    displayList(suggestionsList, [
        "Your suggestions will appear here."
    ]);
}


// ======================================
// SHOW / HIDE PASSWORD
// ======================================

togglePassword.addEventListener("click", () => {

    const showing = passwordInput.type === "text";

    passwordInput.type = showing ? "password" : "text";

    togglePassword.textContent = showing ? "Show" : "Hide";

});


// Live checking
passwordInput.addEventListener("input", checkPassword);


// ======================================
// SECURE RANDOM NUMBER
// ======================================

function secureRandomIndex(max) {

    if (!Number.isSafeInteger(max) || max < 1 || max > 256) {
        throw new Error("Invalid random selection range.");
    }

    // Rejection sampling avoids modulo bias
    const limit = Math.floor(256 / max) * max;

    const randomValues = new Uint8Array(1);

    do {
        crypto.getRandomValues(randomValues);
    } while (randomValues[0] >= limit);

    return randomValues[0] % max;
}


// Secure shuffle
function secureShuffle(array) {

    for (let i = array.length - 1; i > 0; i--) {

        const j = secureRandomIndex(i + 1);

        [array[i], array[j]] = [array[j], array[i]];

    }

    return array;
}


// ======================================
// PASSWORD GENERATOR
// ======================================

const lengthSlider = document.getElementById("passwordLength");
const lengthValue = document.getElementById("lengthValue");

const generatedPassword = document.getElementById("generatedPassword");

const generateButton = document.getElementById("generatePassword");
const copyButton = document.getElementById("copyPassword");

const generatorMessage = document.getElementById("generator-message");

const toggleGenerated = document.getElementById("toggleGenerated");

lengthSlider.addEventListener("input", () => {

    lengthValue.textContent = lengthSlider.value;

});


function generateSecurePassword() {

    const length = Number(lengthSlider.value);

    const groups = [];

    if (document.getElementById("genUpper").checked) {
        groups.push("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
    }

    if (document.getElementById("genLower").checked) {
        groups.push("abcdefghijklmnopqrstuvwxyz");
    }

    if (document.getElementById("genNumbers").checked) {
        groups.push("0123456789");
    }

    if (document.getElementById("genSymbols").checked) {
        groups.push("!@#$%^&*()-_=+[]{};:,.?");
    }

    if (groups.length === 0) {
        generatorMessage.textContent = "Select at least one character type.";
        return;
    }

    if (length < groups.length) {
        generatorMessage.textContent =
            "Increase the length to fit all selected character types.";
        return;
    }

    try {

        // Ensure at least one character from every selected group
        const passwordCharacters = groups.map(group => {
            return group[secureRandomIndex(group.length)];
        });

        const allCharacters = groups.join("");

        // Fill the remaining length
        while (passwordCharacters.length < length) {

            passwordCharacters.push(
                allCharacters[secureRandomIndex(allCharacters.length)]
            );

        }

        // Shuffle using secure randomness
        secureShuffle(passwordCharacters);

        const password = passwordCharacters.join("");

        generatedPassword.value = password;
        generatedPassword.type = "password";
        toggleGenerated.textContent = "Show";

        generatorMessage.textContent = "Secure password generated.";

    } catch (error) {

        generatorMessage.textContent =
            "Secure generation unavailable. Use a supported HTTPS browser.";

        console.error(error);

    }

}


// Generate button
generateButton.addEventListener("click", generateSecurePassword);


// Show / hide generated password
toggleGenerated.addEventListener("click", () => {

    const showing = generatedPassword.type === "text";

    generatedPassword.type = showing ? "password" : "text";

    toggleGenerated.textContent = showing ? "Show" : "Hide";

});


// Copy generated password
copyButton.addEventListener("click", async () => {

    if (!generatedPassword.value) {
        generatorMessage.textContent = "Generate a password first.";
        return;
    }

    try {

        await navigator.clipboard.writeText(generatedPassword.value);

        generatorMessage.textContent = "Password copied successfully!";

    } catch (error) {

        generatorMessage.textContent =
            "Copy unavailable. Try using a supported browser.";

    }

});


// Initial state
resetChecker();
