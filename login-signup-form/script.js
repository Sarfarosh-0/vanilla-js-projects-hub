document.getElementById("authForm").addEventListener("submit", function (e) {
  e.preventDefault();
  validateForm();
});

function validateForm() {
  const emailInput = document.getElementById("userEmail");
  const emailValue = emailInput.value.trim();
  const emailHint = document.getElementById("emailHint");

  const passwordInput = document.getElementById("userPassword");
  const passwordValue = passwordInput.value;
  const passwordHint = document.getElementById("passwordHint");

  const cnfPasswordInput = document.getElementById("cnfUserPassword");
  const cnfPasswordHint = document.getElementById("cnfPasswordHint");
  const cnfPasswordValue = cnfPasswordInput ? cnfPasswordInput.value : null;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const specialCharRegex = /[`!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~]/;

  let isPasswordValid = false;

  // --- Email Validation ---
  if (emailValue === "") {
    showError(emailInput, emailHint, "Email cannot be empty.");
  } else if (!emailRegex.test(emailValue)) {
    showError(emailInput, emailHint, "Please enter a valid email address.");
  } else {
    showSuccess(emailInput, emailHint, "Valid Email");
  }


  //--password validation==
 if (passwordValue === "") {
  showError(passwordInput, passwordHint, "Password cannot be empty.");

} else if (/\s/.test(passwordValue)) {
  showError(passwordInput, passwordHint, "Password cannot contain spaces.");

} else if (passwordValue.length <= 6) {
  showError(
    passwordInput,
    passwordHint,
    "Password must be longer than 6 characters.",
  );

} else if (!specialCharRegex.test(passwordValue)) {
  showError(
    passwordInput,
    passwordHint,
    "Must contain at least one special character.",
  );

} else {
  showSuccess(passwordInput, passwordHint, "Valid Password");
  isPasswordValid = true;
}


  // --- Confirm Password Validation (Only runs if element exists) ---
  if (cnfPasswordInput && cnfPasswordHint) {
    if (isPasswordValid === false) {
      showError(cnfPasswordInput, cnfPasswordHint, "Invalid Password");
    } else {
      if (cnfPasswordValue !== passwordValue) {
        showError(cnfPasswordInput, cnfPasswordHint, "Password Does not Match");
      } else {
        showSuccess(cnfPasswordInput, cnfPasswordHint, "Password Match");
      }
    }
  }
}

function showError(inputElement, hintElement, message) {
  hintElement.textContent = message;
  hintElement.style.color = "var(--error-color)";
  inputElement.style.borderColor = "var(--error-color)";
}

function showSuccess(inputElement, hintElement, message) {
  hintElement.textContent = message;
  hintElement.style.color = "var(--success-color)";
  inputElement.style.borderColor = "var(--success-color)";
}

// Input listeners
document.getElementById("userEmail").addEventListener("input", function () {
  this.style.borderColor = "var(--border-color)";
  document.getElementById("emailHint").textContent = "";
});

document.getElementById("userPassword").addEventListener("input", function () {
  this.style.borderColor = "var(--border-color)";
  document.getElementById("passwordHint").textContent = "";
});

const cnfInput = document.getElementById("cnfUserPassword");
const cnfHint = document.getElementById("cnfPasswordHint");

if (cnfInput && cnfHint) {
  cnfInput.addEventListener("input", function () {
    const hadMatchResult =
      cnfHint.textContent === "Password Does not Match" ||
      cnfHint.textContent === "Password Match";

    this.style.borderColor = "var(--border-color)";
    cnfHint.textContent = "";

    // A match result is already on screen: recheck it against the current input
    if (hadMatchResult) {
      const passwordValue = document.getElementById("userPassword").value;
      if (this.value === passwordValue) {
        showSuccess(this, cnfHint, "Password Match");
      } else {
        showError(this, cnfHint, "Password Does not Match");
      }
    }
  });
}

const showButton = document.getElementById("showPassword");
const passwordIn = document.getElementById("userPassword");
const cnfPassword = document.getElementById("cnfUserPassword");

if (showButton && passwordIn) {
  showButton.addEventListener("click", function () {
    const isPassword = passwordIn.type === "password";

    passwordIn.type = isPassword ? "text" : "password";
    if (cnfPassword) cnfPassword.type = isPassword ? "text" : "password";

    showButton.textContent = isPassword ? "Hide" : "Show";
    showButton.setAttribute(
      "aria-label",
      isPassword ? "Hide password" : "Show password",
    );
  });
}
