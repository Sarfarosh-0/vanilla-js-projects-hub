// Generate random number between 1 and 100
const compGuess = Math.floor(Math.random() * 100) + 1;

const submitButton = document.getElementById("CheckAnswer");
submitButton.addEventListener("click", checkAnswer);
document.getElementById("guessNumber").addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    checkAnswer();
  }
});

let attemptsLeft = 5;

const BEST_SCORE_KEY = "number-guessing-game:best-score";

function loadBestScore() {
  try {
    const saved = parseInt(localStorage.getItem(BEST_SCORE_KEY), 10);
    return Number.isInteger(saved) && saved > 0 ? saved : null;
  } catch (e) {
    return null;
  }
}

function renderBestScore(best) {
  document.getElementById("bestScore").textContent =
    best === null ? "none yet" : `${best} guesses`;
}

// Saves the guess count when it beats the stored best (fewest guesses wins).
function updateBestScore(guesses) {
  let best = loadBestScore();
  if (best === null || guesses < best) {
    best = guesses;
    try {
      localStorage.setItem(BEST_SCORE_KEY, String(guesses));
    } catch (e) {
      // Storage unavailable: the best score is shown for this page only.
    }
  }
  renderBestScore(best);
}

renderBestScore(loadBestScore());

function checkAnswer() {
  const inputElement = document.getElementById("guessNumber");
  const hintElement = document.getElementById("hintMessage");
  const attemptElement = document.getElementById("attemptLeft");

  // Digits only: parseInt alone would turn 50.9 into 50 and 1e2 into 1.
  const isWholeNumber = /^\d+$/.test(inputElement.value);
  const userGuess = parseInt(inputElement.value, 10);

  if (!isWholeNumber || userGuess < 1 || userGuess > 100) {
    hintElement.textContent = "Enter a whole number between 1 and 100";
    inputElement.value = "";
    return;
  }

  attemptsLeft--;

  if (userGuess === compGuess) {
    hintElement.innerText = "Congratulations! You guessed it!";
    // Guesses used so far: attemptsLeft was already decremented for this guess.
    updateBestScore(5 - attemptsLeft);
    endGame(inputElement, submitButton);
    return;
  }

  if (userGuess < compGuess) {
    hintElement.innerText = "Too low! Try a bigger number.";
  } else {
    hintElement.innerText = "Too high! Try a smaller number.";
  }

  if (attemptsLeft > 0) {
    attemptElement.innerText = attemptsLeft;
  } else {
    attemptElement.innerText = "0";
    hintElement.innerText = `Game Over! Correct Guess is ${compGuess}`;
    endGame(inputElement, submitButton);
  }

  inputElement.value = "";
}

function endGame(input, button) {
  input.disabled = true;
  button.disabled = true;
  button.style.opacity = "0.5";
  button.style.cursor = "not-allowed";

  setTimeout(() => {
    location.reload();
  }, 3000);
}
