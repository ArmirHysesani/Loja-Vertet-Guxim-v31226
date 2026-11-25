let players = [];
let selectedPlayerIndex = null;
let currentTask = "";
let currentType = "";
let isAlternativeTask = false;
let alternativeUsedThisTurn = false;

let activeMode = "Mix";
let categoryOrigin = "players";
let pickInterval = null;
const usedCards = { truth: new Set(), dare: new Set() };

window.onload = function () {
    loadPlayers();
    document.querySelectorAll("[data-mode]").forEach(button => {
        button.addEventListener("click", () => selectCategory(button.dataset.mode));
    });
    renderPlayersList();
    renderTable();
    renderScores();

    const input = document.getElementById("playerInput");

    input.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            addPlayer();
        }
    });
};

function showScreen(screenId) {
    if (pickInterval !== null) {
        clearInterval(pickInterval);
        pickInterval = null;
        document.getElementById("startPickBtn").disabled = false;
    }
    document.querySelectorAll(".screen").forEach(screen => {
        screen.classList.toggle("hidden", screen.id !== screenId);
    });
}

function goHome() {
    showScreen("homeScreen");
}

function goToPlayers() {
    showScreen("playersScreen");
}

function openCategories(origin) {
    if (players.length < 2) {
        alert("Duhet të shtosh të paktën 2 lojtarë.");
        return;
    }
    categoryOrigin = origin;
    document.querySelectorAll("[data-mode]").forEach(button => {
        button.setAttribute("aria-pressed", String(button.dataset.mode === activeMode));
    });
    showScreen("categoryScreen");
}

function leaveCategories() {
    if (categoryOrigin === "table") {
        goToTable();
    } else {
        goToPlayers();
    }
}

function selectCategory(mode) {
    const rules = gameCards.modes[mode];
    if (!rules) return;
    if (rules.minimumAge && !window.confirm("Kjo kategori është vetëm për të rritur. A jeni të gjithë 18 vjeç ose më shumë?")) return;
    activeMode = mode;
    goToTable();
}

function goToTable() {
    if (players.length < 2) {
        alert("Duhet të shtosh të paktën 2 lojtarë.");
        return;
    }

    selectedPlayerIndex = null;
    document.getElementById("tableMode").textContent = activeMode;
    document.getElementById("selectedBox").classList.add("hidden");

    renderTable();
    renderScores();
    showScreen("tableScreen");
}

function goToChallenge() {
    if (selectedPlayerIndex === null) {
        alert("Zgjidh fillimisht një lojtar me butonin START.");
        return;
    }

    const player = players[selectedPlayerIndex];

    currentTask = "";
    currentType = "";
    isAlternativeTask = false;
    alternativeUsedThisTurn = false;

    document.getElementById("challengePlayerName").innerText = player.name;
    document.getElementById("activePlayerName").innerText = player.name;
    document.getElementById("activePlayerScore").innerText = player.score + " pikë";

    document.getElementById("choicePanel").classList.remove("hidden");
    document.getElementById("taskPanel").classList.add("hidden");

    document.getElementById("alternativeBtn").disabled = false;
    document.getElementById("alternativeInfo").innerText =
        "Mundësia tjetër mund të përdoret vetëm një herë në këtë raund dhe vlen 0.5 pikë nëse kryhet.";

    showScreen("challengeScreen");
}

function addPlayer() {
    const input = document.getElementById("playerInput");
    const name = input.value.trim();

    if (name === "") {
        alert("Shkruaj emrin e lojtarit.");
        return;
    }

    const exists = players.some(player => {
        return player.name.toLowerCase() === name.toLowerCase();
    });

    if (exists) {
        alert("Ky lojtar është shtuar njëherë.");
        return;
    }

    players.push({
        name: name,
        score: 0
    });

    input.value = "";
    input.focus();

    savePlayers();
    renderPlayersList();
    renderTable();
    renderScores();
}

function removePlayer(index) {
    players.splice(index, 1);

    if (selectedPlayerIndex === index) {
        selectedPlayerIndex = null;
    }

    savePlayers();
    renderPlayersList();
    renderTable();
    renderScores();
}

function renderPlayersList() {
    const list = document.getElementById("playersList");
    const count = document.getElementById("playersCount");

    list.innerHTML = "";

    players.forEach(function (player, index) {
        const li = document.createElement("li");

        const name = document.createElement("span");
        name.innerText = player.name;

        const removeBtn = document.createElement("button");
        removeBtn.innerText = "Hiq";
        removeBtn.className = "remove-btn";
        removeBtn.onclick = function () {
            removePlayer(index);
        };

        li.appendChild(name);
        li.appendChild(removeBtn);
        list.appendChild(li);
    });

    count.innerText = players.length === 1 ? "1 lojtar" : players.length + " lojtarë";
}

function renderTable() {
    const table = document.getElementById("roundTable");
    const startBtn = document.getElementById("startPickBtn");

    table.innerHTML = "";
    table.appendChild(startBtn);

    players.forEach(function (player, index) {
        const chip = document.createElement("div");
        chip.className = "player-chip";
        chip.id = "playerChip-" + index;
        chip.innerText = player.name;

        const angle = (2 * Math.PI / players.length) * index - Math.PI / 2;

        chip.style.left = (50 + 46 * Math.cos(angle)) + "%";
        chip.style.top = (50 + 46 * Math.sin(angle)) + "%";

        table.appendChild(chip);
    });
}

function startPicking() {
    if (pickInterval !== null) return;
    if (players.length < 2) {
        alert("Duhet të shtosh të paktën 2 lojtarë.");
        return;
    }

    document.getElementById("selectedBox").classList.add("hidden");

    const chips = document.querySelectorAll(".player-chip");
    chips.forEach(function (chip) {
        chip.classList.remove("selected");
        chip.classList.remove("active-scan");
    });

    let scanIndex = 0;
    let elapsed = 0;
    const scanSpeed = 120;
    const totalTime = 2000;

    document.getElementById("startPickBtn").disabled = true;
    pickInterval = setInterval(function () {
        chips.forEach(function (chip) {
            chip.classList.remove("active-scan");
        });

        chips[scanIndex].classList.add("active-scan");

        scanIndex++;
        if (scanIndex >= chips.length) {
            scanIndex = 0;
        }

        elapsed += scanSpeed;

        if (elapsed >= totalTime) {
            clearInterval(pickInterval);
            pickInterval = null;
            document.getElementById("startPickBtn").disabled = false;

            chips.forEach(function (chip) {
                chip.classList.remove("active-scan");
            });

            selectedPlayerIndex = Math.floor(Math.random() * players.length);

            const selectedChip = document.getElementById("playerChip-" + selectedPlayerIndex);
            selectedChip.classList.add("selected");

            document.getElementById("selectedPlayerName").innerText = players[selectedPlayerIndex].name;
            document.getElementById("selectedBox").classList.remove("hidden");
        }
    }, scanSpeed);
}

function drawCard(type) {
    const pool = gameCards.modes[activeMode].include.flatMap(group => gameCards.categories[group][type]);
    const used = usedCards[type];
    let available = pool.filter(card => !used.has(card.id));
    if (!available.length) {
        pool.forEach(card => used.delete(card.id));
        available = pool;
    }
    // Kur nis një cikël i ri, alternativa duhet të ndryshojë nga karta në ekran.
    if (available.length > 1 && currentTask) {
        available = available.filter(card => card.text !== currentTask);
    }
    const card = getRandomItem(available);
    used.add(card.id);
    return card.text;
}

function chooseTruth() {
    currentType = "truth";
    currentTask = drawCard(currentType);
    showTask();
}

function chooseDare() {
    currentType = "dare";
    currentTask = drawCard(currentType);
    showTask();
}

function showTask() {
    document.getElementById("choicePanel").classList.add("hidden");
    document.getElementById("taskPanel").classList.remove("hidden");

    const typeLabel = currentType === "truth" ? "Vërtet" : "Guxim";
    document.getElementById("taskType").innerText = isAlternativeTask ? "Mundësi tjetër · " + typeLabel : typeLabel;
    document.getElementById("taskText").innerText = currentTask;
}

function useAlternative() {
    if (alternativeUsedThisTurn) {
        alert("Mundësia tjetër është përdorur njëherë në këtë raund.");
        return;
    }

    alternativeUsedThisTurn = true;
    isAlternativeTask = true;
    currentTask = drawCard(currentType);
    showTask();

    document.getElementById("alternativeBtn").disabled = true;
    document.getElementById("alternativeInfo").innerText =
        "Tani je te mundësia tjetër. Nëse e kryen, merr 0.5 pikë.";
}

function taskDone() {
    if (selectedPlayerIndex === null) {
        return;
    }

    if (isAlternativeTask) {
        players[selectedPlayerIndex].score += 0.5;
    } else {
        players[selectedPlayerIndex].score += 1;
    }

    savePlayers();
    renderScores();

    goToTable();
}

function taskFailed() {
    if (selectedPlayerIndex === null) {
        return;
    }

    savePlayers();
    renderScores();

    goToTable();
}

function renderScores() {
    const scoreList = document.getElementById("scoreList");
    scoreList.innerHTML = "";

    const sortedPlayers = [...players].sort(function (a, b) {
        return b.score - a.score;
    });

    sortedPlayers.forEach(function (player) {
        const li = document.createElement("li");

        const name = document.createElement("span");
        name.innerText = player.name;

        const score = document.createElement("strong");
        score.innerText = player.score + " pikë";

        li.appendChild(name);
        li.appendChild(score);

        scoreList.appendChild(li);
    });
}

function getRandomItem(array) {
    const randomIndex = Math.floor(Math.random() * array.length);
    return array[randomIndex];
}

function savePlayers() {
    try {
        localStorage.setItem("vertetGuximPlayers", JSON.stringify(players));
    } catch {
        // Kur ruajtja lokale bllokohet, loja vazhdon në këtë sesion.
    }
}

function loadPlayers() {
    try {
        const saved = JSON.parse(localStorage.getItem("vertetGuximPlayers"));
        if (Array.isArray(saved)) {
            players = saved.filter(player => player && typeof player.name === "string" && player.name.trim())
                .map(player => ({name: player.name, score: Number.isFinite(player.score) ? player.score : 0}));
        }
    } catch {
        players = [];
    }
}

if ("serviceWorker" in navigator && ["http:", "https:"].includes(location.protocol)) {
    navigator.serviceWorker.register("./sw.js").catch(error => {
        console.warn("Ruajtja për lojë pa internet nuk u aktivizua.", error);
    });
}
