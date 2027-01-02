
const lightBtn = document.querySelector(".light");
const darkBtn = document.querySelector(".dark");

lightBtn.addEventListener("click", () => {
  document.body.setAttribute("data-theme", "light");
  resetInactivityTimer();
});

darkBtn.addEventListener("click", () => {
  document.body.setAttribute("data-theme", "dark");
  resetInactivityTimer();
});

const heightUnit = document.getElementById("cm_feet");
const weightUnit = document.getElementById("kg_pounds");

const POUNDS_PER_KG = 2.20462;

heightUnit.addEventListener("change", () => {
  updateHeightExample();
  resetInactivityTimer();
});

weightUnit.addEventListener("change", () => {
  updateWeightExample();
  resetInactivityTimer();
});

function updateHeightExample() {
  if (heightUnit.value === "Cm") {
    document.getElementById("heightExample").textContent =
      "Examples : 165, 170, 180";
  } else {
    document.getElementById("heightExample").textContent =
      "Examples : 5.6, 6.0 , 5.11";
  }
}

function updateWeightExample() {
  if (weightUnit.value === "Kg") {
    document.getElementById("weightExample").textContent =
      "Examples : 60, 70, 80";
  } else {
    document.getElementById("weightExample").textContent =
      "Examples : 132, 160, 180";
  }
}

const CalculateBMI = document.getElementById("calculateBMI");
const inputCard = document.querySelector(".inputCard");

CalculateBMI.addEventListener("click", () => {
  if (Validate()) {
    Calculate();
  }
});

inputCard.addEventListener("keydown", (e) => {
  resetInactivityTimer();

  if (e.key === "Enter") {
    if (Validate()) {
      Calculate();
    }
  }
});

inputCard.addEventListener("input", resetInactivityTimer);
inputCard.addEventListener("change", resetInactivityTimer);
inputCard.addEventListener("click", resetInactivityTimer);

function Validate() {
  const height = parseFloat(document.getElementById("userHeight").value);
  const weight = parseFloat(document.getElementById("userWeight").value);

  if (isNaN(height) || isNaN(weight)) {
    alert("Please fill all fields.");
    return false;
  }

  if (height <= 0 || weight <= 0) {
    alert("Values must be greater than 0.");
    return false;
  }

  if (heightUnit.value === "Feet") {
    const parts = document
      .getElementById("userHeight")
      .value.toString()
      .split(".");
    const inches = parseInt(parts[1], 10) || 0;

    if (inches >= 12) {
      alert("Inches must be less than 12. Use 5.11 for 5 feet 11 inches.");
      return false;
    }
  }

  return true;
}

let resetTimer = null;
const RESET_DELAY = 30000;

function resetInactivityTimer() {
  clearTimeout(resetTimer);

  resetTimer = setTimeout(() => {
    resetFormAndResult();
  }, RESET_DELAY);
}

function resetFormAndResult() {
  document.getElementById("userHeight").value = "";
  document.getElementById("userWeight").value = "";

  const BMI = document.getElementById("BMI");
  const BMICategory = document.getElementById("BMICategory");

  BMI.style.color = "#64748b";
  BMI.textContent = "--";

  BMICategory.style.color = "#2563eb";
  BMICategory.textContent = "--";

  resetTimer = null;
}

function Calculate() {
  const heightVal = document.getElementById("userHeight").value;
  let weight = parseFloat(document.getElementById("userWeight").value);
  let bmi = 0;

  if (heightUnit.value === "Cm") {
    if (weightUnit.value === "Pounds") {
      weight /= POUNDS_PER_KG;
    }

    const heightCm = parseFloat(heightVal);
    bmi = Number((weight / (heightCm / 100) ** 2).toFixed(1));
  } else if (heightUnit.value === "Feet") {
    if (weightUnit.value === "Kg") {
      weight *= POUNDS_PER_KG;
    }

    const parts = heightVal.toString().split(".");
    const feet = parseInt(parts[0], 10) || 0;
    const inches = parseInt(parts[1], 10) || 0;
    const totalInches = feet * 12 + inches;

    bmi = Number(((weight * 703) / totalInches ** 2).toFixed(1));
  }

  Categories(bmi);
  document.getElementById("BMI").textContent = bmi;

  // Keep the input values until 30 seconds of inactivity.
  resetInactivityTimer();
}

function Categories(bmi) {
  let BMI = document.getElementById("BMI");
  let BMICategory = document.getElementById("BMICategory");

  if (bmi < 18.5) {
    BMI.style.color = "#3B82F6";
    BMICategory.style.color = "#3B82F6";
    BMICategory.textContent = "Underweight";
  } else if (bmi >= 18.5 && bmi < 25) {
    BMI.style.color = "#22C55E";
    BMICategory.style.color = "#22C55E";
    BMICategory.textContent = "Normal";
  } else if (bmi >= 25 && bmi < 30) {
    BMI.style.color = "#FACC15";
    BMICategory.style.color = "#FACC15";
    BMICategory.textContent = "Overweight";
  } else {
    BMI.style.color = "#F97316";
    BMICategory.style.color = "#F97316";
    BMICategory.textContent = "Obese";
  }
}
