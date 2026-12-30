 // =====================================
// PASSWORD STRENGTH CHECKER
// JavaScript Security Logic
// =====================================

// 1. Get HTML elements

const passwordInput = document.getElementById("password");

const togglePassword = document.getElementById("togglePassword");

const strengthText = document.getElementById("strengthText");

const strengthFill = document.getElementById("strengthFill");


// 2. Get password requirement elements

const lengthCheck = document.getElementById("length");

const uppercaseCheck = document.getElementById("uppercase");

const lowercaseCheck = document.getElementById("lowercase");

const numberCheck = document.getElementById("number");

const specialCheck = document.getElementById("special");


// 3. Function to update requirement status

function updateRequirement(element, condition) {

    if (condition) {

        element.style.color = "#16834A";

        element.textContent = "✓ " + element.textContent.replace(/^✓ /, "");

    } else {

        element.style.color = "#606060";

        element.textContent = element.textContent.replace(/^✓ /, "");

    }

}


// 4. Password strength checking function

function checkPasswordStrength() {

    const password = passwordInput.value;

    // Check password conditions

    const hasLength = password.length >= 8;

    const hasUppercase = /[A-Z]/.test(password);

    const hasLowercase = /[a-z]/.test(password);

    const hasNumber = /[0-9]/.test(password);

    const hasSpecial = /[^A-Za-z0-9]/.test(password);


    // Update requirement checklist

    updateRequirement(lengthCheck, hasLength);

    updateRequirement(uppercaseCheck, hasUppercase);

    updateRequirement(lowercaseCheck, hasLowercase);

    updateRequirement(numberCheck, hasNumber);

    updateRequirement(specialCheck, hasSpecial);


    // Calculate score

    const score = [

        hasLength,

        hasUppercase,

        hasLowercase,

        hasNumber,

        hasSpecial

    ].filter(Boolean).length;


    // Empty password

    if (password.length === 0) {

        strengthText.textContent = "Not entered";

        strengthFill.style.width = "0%";

        strengthFill.style.background = "#E5E5E5";

        return;

    }


    // Determine password strength

    if (password.length < 8 || score <= 2) {

        strengthText.textContent = "Weak";

        strengthFill.style.width = "25%";

        strengthFill.style.background = "#DC5555";

    }

    else if (score <= 3) {

        strengthText.textContent = "Medium";

        strengthFill.style.width = "50%";

        strengthFill.style.background = "#E5A23B";

    }

    else if (score === 4) {

        strengthText.textContent = "Strong";

        strengthFill.style.width = "75%";

        strengthFill.style.background = "#1ABCFE";

    }

    else {

        strengthText.textContent = "Very Strong";

        strengthFill.style.width = "100%";

        strengthFill.style.background = "#16834A";

    }

}


// 5. Detect password input changes

passwordInput.addEventListener("input", checkPasswordStrength);


// 6. Show and hide password

togglePassword.addEventListener("click", function () {

    if (passwordInput.type === "password") {

        passwordInput.type = "text";

        togglePassword.textContent = "Hide";

    } else {

        passwordInput.type = "password";

        togglePassword.textContent = "Show";

    }

});