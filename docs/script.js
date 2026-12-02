
// Get HTML elements
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const strengthBar = document.getElementById("strength-bar");
const strengthText = document.getElementById("strength-text");
const generateButton = document.getElementById("generatePassword");

// Check password strength
function checkPassword() {

    const password = passwordInput.value;

    // Check password requirements
    const hasLength = password.length >= 12;
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);

    // Update checklist
    updateRequirement("length", hasLength);
    updateRequirement("uppercase", hasUppercase);
    updateRequirement("lowercase", hasLowercase);
    updateRequirement("number", hasNumber);
    updateRequirement("special", hasSpecial);

    // Calculate score
    const score = [
        hasLength,
        hasUppercase,
        hasLowercase,
        hasNumber,
        hasSpecial
    ].filter(Boolean).length;

    // Update strength meter
    const percentage = (score / 5) * 100;

    strengthBar.style.width = percentage + "%";

    if (password.length === 0) {
        strengthText.textContent = "Password Strength: Not checked";
        strengthBar.style.width = "0%";
        return;
    }

    if (score <= 2) {
        strengthText.textContent = "Password Strength: Weak";
        strengthBar.style.background = "#ef4444";
    }
    else if (score <= 4) {
        strengthText.textContent = "Password Strength: Medium";
        strengthBar.style.background = "#facc15";
    }
    else {
        strengthText.textContent = "Password Strength: Strong";
        strengthBar.style.background = "#22c55e";
    }
}

// Update individual requirement
function updateRequirement(id, passed) {

    const element = document.getElementById(id);

    if (passed) {
        element.textContent = "✓ " + element.textContent.substring(2);
        element.style.color = "#22c55e";
    }
    else {
        element.textContent = "✗ " + element.textContent.substring(2);
        element.style.color = "#94a3b8";
    }
}

// Show and hide password
togglePassword.addEventListener("click", function () {

    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        togglePassword.textContent = "Hide";
    }
    else {
        passwordInput.type = "password";
        togglePassword.textContent = "Show";
    }

});

// Check password while typing
passwordInput.addEventListener("input", checkPassword);

// Generate random password
generateButton.addEventListener("click", function () {

    const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowercase = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const symbols = "!@#$%^&*";

    const allCharacters = uppercase + lowercase + numbers + symbols;

    let password = "";

    // Include at least one character from each group
    const required = [
        uppercase,
        lowercase,
        numbers,
        symbols
    ];

    for (let group of required) {
        password += group[Math.floor(Math.random() * group.length)];
    }

    // Fill remaining characters
    for (let i = 0; i < 12; i++) {
        password += allCharacters[
            Math.floor(Math.random() * allCharacters.length)
        ];
    }

    // Shuffle password
    password = password.split("").sort(() => Math.random() - 0.5).join("");

    passwordInput.value = password;

    checkPassword();

});
