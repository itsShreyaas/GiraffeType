const quoteElement = document.getElementById("quote");
const inputElement = document.getElementById("input");

const timeElement = document.getElementById("time");
const wpmElement = document.getElementById("wpm");
const accuracyElement = document.getElementById("accuracy");

const restartBtn = document.getElementById("restartBtn");

const highscoreElement =
    document.getElementById("highscore");

const leaderboardElement =
    document.getElementById("leaderboard");
const themeBtn =
document.getElementById("themeBtn");

themeBtn.addEventListener("click",()=>{

    document.body.classList.toggle("light");

});

let currentQuote = "";

const timeMode =
document.getElementById("timeMode");

let selectedTime = 60;

let timeLeft = selectedTime;
let wpmHistory = [];
let labels = [];
timeMode.addEventListener("change",()=>{

    selectedTime =
    Number(timeMode.value);
    timeElement.innerText = selectedTime;

    restartGame();

});

let timer;

let started = false;

let highscore =
    Number(localStorage.getItem("highscore")) || 0;

highscoreElement.innerText = highscore;

let scores =
    JSON.parse(localStorage.getItem("scores")) || [];

showLeaderboard();

async function loadQuote() {

    quoteElement.innerHTML = "Loading...";

    try {

        const response =
            await fetch(
                "https://dummyjson.com/quotes/random"
            );

        const data =
            await response.json();

        currentQuote = data.quote;

    }
    catch {

        currentQuote =
            "Practice makes a programmer better every day.";

    }

    displayQuote();

}

function displayQuote() {

    quoteElement.innerHTML = "";

    currentQuote.split("").forEach(char => {

        const span =
            document.createElement("span");

        span.innerText = char;

        quoteElement.appendChild(span);

    });

}

function startTimer() {

    timer = setInterval(() => {

        labels.push(selectedTime - timeLeft);

        wpmHistory.push(
            Number(wpmElement.innerText)
        );

        updateChart();

        timeLeft--;

        timeElement.innerText = timeLeft;

        if (timeLeft <= 0) {

            clearInterval(timer);

            inputElement.disabled = true;

            saveScore();

        }

    }, 1000);

}

function calculateStats() {

    const typedText =
        inputElement.value;

    const characters =
        quoteElement.querySelectorAll("span");

    let correctChars = 0;

    characters.forEach((char, index) => {

        const typedChar =
            typedText[index];

        char.classList.remove(
            "correct",
            "incorrect",
            "current"
        );

        if (typedChar == null) {

            if (index === typedText.length) {

                char.classList.add("current");

            }

        }
        else if (typedChar === char.innerText) {

            char.classList.add("correct");

            correctChars++;

        }
        else {

            char.classList.add("incorrect");

        }

    });

    const elapsedMinutes =
((selectedTime - timeLeft) / 60) || (1 / 60);

    const words =
        typedText
            .trim()
            .split(/\s+/)
            .filter(word => word !== "")
            .length;

    const wpm =
        Math.round(words / elapsedMinutes);

    wpmElement.innerText = wpm;

    const accuracy =
        typedText.length === 0
            ? 100
            : Math.round(
                (correctChars /
                    typedText.length) * 100
            );

    accuracyElement.innerText =
        accuracy;

    if (wpm > highscore) {

        highscore = wpm;

        localStorage.setItem(
            "highscore",
            highscore
        );

        highscoreElement.innerText =
            highscore;

    }

    if (typedText === currentQuote) {

        inputElement.value = "";

        loadQuote();

    }

}

function saveScore() {

    const score =
        Number(wpmElement.innerText);

    scores.push(score);

    scores.sort((a, b) => b - a);

    scores = scores.slice(0, 5);

    localStorage.setItem(
        "scores",
        JSON.stringify(scores)
    );

    showLeaderboard();

}

function showLeaderboard() {

    leaderboardElement.innerHTML = "";

    scores.forEach(score => {

        const li =
            document.createElement("li");

        li.innerText =
            score + " WPM";

        leaderboardElement.appendChild(li);

    });

}

inputElement.addEventListener(
    "input",
    () => {

        if (!started) {

            started = true;

            startTimer();

        }

        calculateStats();

    }
);

restartBtn.addEventListener(
    "click",
    restartGame
);

async function restartGame() {

    clearInterval(timer);

    started = false;

    timeLeft = selectedTime;

    inputElement.disabled = false;

    inputElement.value = "";

    timeElement.innerText = selectedTime;

    wpmElement.innerText = 0;

    accuracyElement.innerText = 100;

    wpmHistory = [];

    labels = [];

    chart.data.labels = [];

    chart.data.datasets[0].data = [];

    chart.update();

    await loadQuote();

}

loadQuote();
const ctx =
document.getElementById("wpmChart");

const chart = new Chart(ctx, {

    type: "line",

    data: {

        labels: [],

        datasets: [

            {

                label: "WPM",

                data: [],

                borderWidth: 3,

                tension: 0.4

            }

        ]

    },

    options: {

        responsive: true,

        scales: {

            y: {

                beginAtZero: true

            }

        }

    }

});

function updateChart() {

    chart.data.labels = labels;

    chart.data.datasets[0].data = wpmHistory;

    chart.update();

}