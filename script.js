document.addEventListener("DOMContentLoaded", () => {

const board = document.getElementById("board");
const levelText = document.getElementById("level");
const movesText = document.getElementById("moves");
const timeText = document.getElementById("time");
const resetBtn = document.getElementById("resetBtn");
const celebration = document.getElementById("celebration");

const icons = [ "🍎","🍌","🍇","🍓","🍍","🥝","🍒","🍑","🥭","🍉","🍐","🍋", "🍊","🥥","🍈","🍏", "🥕","🌽","🍆","🥔", "🍄","🧅","🌶","🥦",
"🐶","🐱","🐭","🐹","🐰","🦊","🐻","🐼",
"⭐","🌙","☀️","⚡",
"🔥","❄️","🌈","💎",
"🎈","🎯","🎲","🎵",
"🏆","🎁","🎮","🧠"];

let stage = 1;
let rows = 2;
let cols = 2;

let moves = 0;
let matched = 0;
let flipped = [];
let timer = 0;
let interval;

let audioCtx = null;
let audioUnlocked = false;

function unlockAudio() 
{
    if (!audioUnlocked) 
    {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        audioCtx.resume();
        audioUnlocked = true;
    }
}
function playWinSound() {
    if (!audioUnlocked || !audioCtx) return;

    const now = audioCtx.currentTime;
    const notes = [523, 659, 784];

    notes.forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, now + i * 0.08);
        gain.gain.linearRampToValueAtTime(0.18, now + i * 0.08 + 0.05);
        gain.gain.linearRampToValueAtTime(0, now + i * 0.08 + 0.4);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.45);
    });
}

/* ⏱ TIMER */
function startTimer() {
    clearInterval(interval);
    timer = 0;
    timeText.textContent = "00:00";
    interval = setInterval(() => {
        timer++;
        timeText.textContent =
            `${String(Math.floor(timer / 60)).padStart(2, "0")}:${String(timer % 60).padStart(2, "0")}`;
    }, 1000);
}

/* ADAPTIVE DIFFICULTY */
function adaptDifficulty() {
    const pairs = (rows * cols) / 2;
    const efficiency = moves / pairs;

    if (efficiency < 2 && timer < 30) {
        if (cols < 6) cols++;
        else rows++;
    } else if (efficiency > 3 || timer > 70) {
        if (stage % 2 === 0 && cols < 6) cols++;
        else if (rows < cols) rows++;
    } else {
        if (cols <= rows && cols < 6) cols++;
        else rows++;
    }
}

/* PREVIEW */
function previewCards() {
    const cards = document.querySelectorAll(".card");
    cards.forEach(c => c.classList.add("flipped"));
    setTimeout(() => {
        cards.forEach(c => c.classList.remove("flipped"));
    }, 900);
}

/*▶START GAME */
function startGame() {
    board.innerHTML = "";
    flipped = [];
    matched = 0;
    moves = 0;

    levelText.textContent = `Stage ${stage}`;
    movesText.textContent = `Moves: ${moves}`;

    board.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

    const totalCards = rows * cols;
    const pairs = totalCards / 2;
    const set = icons.slice(0, pairs);
    const cards = [...set, ...set].sort(() => Math.random() - 0.5);

    cards.forEach(icon => {
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `
            <div class="inner">
                <div class="front"></div>
                <div class="back">${icon}</div>
            </div>
        `;
        card.addEventListener("click", () => {
            unlockAudio();
            flipCard(card, icon);
        });
        board.appendChild(card);
    });

    previewCards();
    startTimer();
}

/*🃏FLIP */
function flipCard(card, icon) {
    if (card.classList.contains("flipped") || flipped.length === 2) return;

    card.classList.add("flipped");
    flipped.push({ card, icon });

    if (flipped.length === 2) {
        moves++;
        movesText.textContent = `Moves: ${moves}`;

        if (flipped[0].icon === flipped[1].icon) {
            flipped.forEach(f => f.card.classList.add("matched"));
            flipped = [];
            matched++;

            if (matched === board.children.length / 2) {
                clearInterval(interval);

                celebration.classList.add("show");
                playWinSound();

                setTimeout(() => celebration.classList.remove("show"), 1200);

                setTimeout(() => {
                    stage++;
                    adaptDifficulty();
                    startGame();
                }, 1400);
            }
        } else {
            setTimeout(() => {
                flipped.forEach(f => f.card.classList.remove("flipped"));
                flipped = [];
            }, 650);
        }
    }
}

/* 🔄 RESET */
resetBtn.addEventListener("click", () => {
    stage = 1;
    rows = 2;
    cols = 2;
    startGame();
});
startGame();
});