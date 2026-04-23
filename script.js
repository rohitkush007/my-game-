const allEmojis = ["😀","😎","😍","🤩","😜","😡","🥶","🤖","👻","🎃","🐶","🐱","🍕","🍔","⚽","🏀","🚗","✈️"];

let cards = [];
let firstCard = null;
let secondCard = null;
let lock = false;
let moves = 0;
let time = 0;
let timer;
let matchedPairs = 0;
let size = 4;

// sounds
const flipSound = new Audio("https://www.soundjay.com/buttons/sounds/button-16.mp3");
const matchSound = new Audio("https://www.soundjay.com/buttons/sounds/button-4.mp3");
const winSound = new Audio("https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3");

function startGame() {
    size = parseInt(document.getElementById("level").value);

    let totalCards = size * size;
    let needed = totalCards / 2;

    let selected = allEmojis.slice(0, needed);
    cards = [...selected, ...selected].sort(() => 0.5 - Math.random());

    const game = document.getElementById("game");
    game.innerHTML = "";
    game.style.gridTemplateColumns = `repeat(${size}, 1fr)`;

    moves = 0;
    time = 0;
    matchedPairs = 0;

    document.getElementById("moves").innerText = 0;
    document.getElementById("time").innerText = 0;

    let best = localStorage.getItem("best_" + size);
    document.getElementById("best").innerText = best ? best : "-";

    clearInterval(timer);

    firstCard = null;
    secondCard = null;
    lock = false;

    cards.forEach(emoji => {
        const card = document.createElement("div");
        card.classList.add("card");
        card.dataset.emoji = emoji;

        card.innerHTML = `
            <div class="front">?</div>
            <div class="back">${emoji}</div>
        `;

        card.onclick = () => flipCard(card);

        game.appendChild(card);
    });
}

function flipCard(card) {
    if (lock || card.classList.contains("flipped")) return;
    if (card === firstCard) return;

    flipSound.play();

    if (!timer) {
        timer = setInterval(() => {
            time++;
            document.getElementById("time").innerText = time;
        }, 1000);
    }

    card.classList.add("flipped");

    if (!firstCard) {
        firstCard = card;
    } else {
        secondCard = card;
        moves++;
        document.getElementById("moves").innerText = moves;

        if (firstCard.dataset.emoji === secondCard.dataset.emoji) {
            matchSound.play();
            matchedPairs++;
            firstCard = null;
            secondCard = null;
        } else {
            lock = true;
            setTimeout(() => {
                firstCard.classList.remove("flipped");
                secondCard.classList.remove("flipped");
                firstCard = null;
                secondCard = null;
                lock = false;
            }, 700);
        }
    }

    checkWin();
}

function checkWin() {
    if (matchedPairs === cards.length / 2) {
        clearInterval(timer);
        timer = null;

        winSound.play();

        let key = "best_" + size;
        let best = localStorage.getItem(key);

        if (!best || moves < best) {
            localStorage.setItem(key, moves);
            best = moves;
        }

        document.getElementById("result").innerText =
            `Moves: ${moves} | Time: ${time}s | Best: ${best}`;

        document.getElementById("winPopup").style.display = "flex";
    }
}

function closePopup() {
    document.getElementById("winPopup").style.display = "none";
    startGame();
}