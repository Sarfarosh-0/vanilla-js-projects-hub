"use strict";

const MAX_ATTEMPT = 6;

const ALPHABET="ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const category1= document.querySelector("#category");
const chances1 = document.querySelector("#chances");
const word1 = document.querySelector("#word");
const wordText1 = document.querySelector("#word-text");
const wrong1 = document.querySelector("#wrong-letters");
const status1 = document.querySelector("#status");
const keyboard1 = document.querySelector("#keyboard");
const playAgainButton= document.querySelector("#play-again");
const parts = document.querySelectorAll(".part");

let secretWord = "";
let category = "";
const guessedLetter = new Set();

function randomItem(list){
return list[Math.floor(Math.random() * list.length)];

}
function isLetter(char){
    return char.length === 1 && ALPHABET.includes(char);

}

function getWrongLetters(){
    return[...guessedLetter].filter((letter) => !secretWord.includes(letter));

}
function hasWon(){
    return[...secretWord].every((char) => !isLetter(char) || 
guessedLetter.has(char));
 
}

function hasLost(){
return getWrongLetters().length >= MAX_ATTEMPT;

}
function isGameOver(){
return hasWon() || hasLost();
}

function renderWord(){
    word1.textContent = "";
    const spoke = [];

    secretWord.split(" ").forEach((part , index) => {
        const group = document.createElement("span");
        group.className = "word-group";
        const spokeWord = [];

        for(const char of part){
            const slot = document.createElement("span");
            const visible = !isLetter(char) || guessedLetter.has(char) || hasLost();

            slot.className = isLetter(char) ? "slot" : "symbol";
            slot.textContent = visible ? char : " ";
            group.append(slot);
            spokeWord.push(visible ? (char === "-" ? "hyphen" : char) : "blank");
        }
        word1.append(group);
        spoke.push((index > 0 ? "space , " : "") + spokeWord.join(", "));

    });
    wordText1.textContent = `Word: ${spoke.join(", ")}`;

}

function renderKeyboard(){
    for (const button of keyboard1.children){
        const letter = button.textContent;
        const used = guessedLetter.has(letter);

        button.setAttribute("aria-disabled" , String(used || isGameOver()));
        button.classList.toggle("correct", used && secretWord.includes(letter));
        button.classList.toggle("wrong" , used && !secretWord.includes(letter));
    }
}

function render(){
    const wrong = getWrongLetters();
    category1.textContent = category;
    chances1.textContent = MAX_ATTEMPT - wrong.length;
    wrong1.textContent= wrong.length ? wrong.join(", ") : "none";
    parts.forEach((part , index) => part.classList.toggle("show" , index < wrong.length));
    renderWord();
    renderKeyboard();
}

function startGame(){
    const previousWord = secretWord;
    do{
        category = randomItem(Object.keys(WORD_CATEGORIES));
        secretWord = randomItem(WORD_CATEGORIES[category]);
    }
    while(secretWord === previousWord);
        guessedLetter.clear();
        status1.textContent = "New Game. Guess a letter.";
        render();
    

}

function makeGuess(letter){
    if(!isLetter(letter) || isGameOver() || guessedLetter.has(letter)){
        return;
    }
    guessedLetter.add(letter);
    render();

    if(hasWon()){
        status1.textContent = `You won! The anwser is ${secretWord}.`;
        playAgainButton.focus();
    } else if(hasLost()){
        status1.textContent = `You lost! The anwser is ${secretWord}.`;
        playAgainButton.focus();
    } else{
        const result = secretWord.includes(letter) ? "is in the word" : "is not in the word";
        const left = MAX_ATTEMPT - getWrongLetters().length;
        status1.textContent = `${letter} ${result}. Chances left: ${left}.`;
    }
}

for(const letter of ALPHABET){
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = letter;
    keyboard1.append(button);
}
keyboard1.addEventListener("click" , (event) => {
const button = event.target.closest("button");
if(button){
    makeGuess(button.textContent);
}

});

document.addEventListener("keydown" , (event) => {
    if(event.ctrlKey || event.altKey || event.metaKey || event.repeat){
        return;
    }
    makeGuess(event.key.toUpperCase());
});
playAgainButton.addEventListener("click", () => {
    startGame();
    keyboard1.firstElementChild.focus();
});
startGame();
