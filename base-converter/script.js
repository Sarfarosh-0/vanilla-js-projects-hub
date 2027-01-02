
// Base Converter - JavaScript

const numberInput = document.getElementById("number-input");
const sourceBase = document.getElementById("source-base");
const inputError = document.getElementById("input-error");
const copyStatus = document.getElementById("copy-status");

const resultElements = {
    binary: document.getElementById("binary-result"),
    octal: document.getElementById("octal-result"),
    decimal: document.getElementById("decimal-result"),
    hexadecimal: document.getElementById("hexadecimal-result")
};

const baseNames = {
    2: "Binary",
    8: "Octal",
    10: "Decimal",
    16: "Hexadecimal"
};

// Convert the input string into a BigInt.
function parseNumber(value, base) {
    let number = 0n;

    for (const character of value) {
        const digit = parseInt(character, 36);

        if (Number.isNaN(digit) || digit >= base) {
            throw new Error(`Invalid digit "${character}" for ${baseNames[base]} base.`);
        }

        number = number * BigInt(base) + BigInt(digit);
    }

    return number;
}

// Format a BigInt into the selected base.
function formatNumber(number, base, prefix = "") {
    return prefix + number.toString(base);
}

// Clear all conversion results.
function clearResults() {
    Object.values(resultElements).forEach((element) => {
        element.textContent = "—";
    });
}

// Display validation errors.
function showError(message) {
    inputError.textContent = message;
    clearResults();
}

// Convert the number into all four bases.
function convertNumber() {
    const value = numberInput.value.trim();
    const base = Number(sourceBase.value);

    inputError.textContent = "";
    copyStatus.textContent = "";

    if (value === "") {
        showError("Please enter a number.");
        return;
    }

    if (value.startsWith("-")) {
        showError("Negative numbers are not supported.");
        return;
    }

    if (!/^[0-9a-fA-F]+$/.test(value)) {
        showError("Please enter a valid whole number.");
        return;
    }

    try {
        const number = parseNumber(value, base);

        resultElements.binary.textContent =
            formatNumber(number, 2, "0b");

        resultElements.octal.textContent =
            formatNumber(number, 8, "0o");

        resultElements.decimal.textContent =
            formatNumber(number, 10);

        resultElements.hexadecimal.textContent =
            formatNumber(number, 16, "0x");
    } catch (error) {
        showError(error.message);
    }
}

// Update results whenever input or source base changes.
numberInput.addEventListener("input", convertNumber);
sourceBase.addEventListener("change", convertNumber);

// Copy an individual conversion result.
document.querySelectorAll(".copy-button").forEach((button) => {
    button.addEventListener("click", async () => {
        const resultKey = button.dataset.copy;
        const result = resultElements[resultKey];

        if (!result || result.textContent === "—") {
            copyStatus.textContent = "Nothing to copy.";
            return;
        }

        try {
            await navigator.clipboard.writeText(result.textContent);
            copyStatus.textContent = "Copied!";
        } catch {
            copyStatus.textContent = "Copy failed. Please copy manually.";
        }
    });
});

// Show the initial empty state.
clearResults();
