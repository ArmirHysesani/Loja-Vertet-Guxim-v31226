let state = GameLogic.createNewState();
let selectedTimer = null;
let pickingInterval = null;

const screens = [
  "homeScreen", "categoryScreen", "playersScreen", "tableScreen",
  "challengeScreen", "resultScreen", "winnerScreen"
];

document.addEventListener("DOMContentLoaded", init);

function init() {
  bindEvents();
  refreshContinueButton();
  renderAll();
}

function bindEvents() {
  document.getElementById("newGameBtn").addEventListener("click", startNewGame);
  document.getElementById("continueGameBtn").addEventListener("click", continueGame);
  const rules = document.getElementById("rulesModal");
  const fullRules = document.getElementById("fullRules");
  const toggleRules = document.getElementById("toggleFullRulesBtn");
  document.getElementById("howToPlayBtn").addEventListener("click", () => {
    fullRules.classList.add("hidden");
    toggleRules.setAttribute("aria-expanded", "false");
    rules.showModal();
    rules.querySelector(".dialog-body").scrollTop = 0;
  });
  document.getElementById("contactBtn").addEventListener("click", () => {
    document.getElementById("contactModal").showModal();
  });

  document.querySelectorAll("[data-back]").forEach(btn => {
    btn.addEventListener("click", () => showScreen(btn.dataset.back));
  });

  document.querySelectorAll(".category-btn").forEach(btn => {
    btn.addEventListener("click", () => selectCategory(btn.dataset.category));
  });

  document.getElementById("ageYesBtn").addEventListener("click", confirmAge);
  document.getElementById("ageNoBtn").addEventListener("click", () => hideModal("ageModal"));

  document.getElementById("addPlayerBtn").addEventListener("click", addPlayerFromInput);
  document.getElementById("playerNameInput").addEventListener("keydown", e => {
    if (e.key === "Enter") addPlayerFromInput();
  });

  document.querySelectorAll(".round-btn").forEach(btn => {
    btn.addEventListener("click", () => selectRoundLimit(btn.dataset.rounds));
  });

  document.getElementById("goTableBtn").addEventListener("click", goToTable);
  document.getElementById("homeFromTableBtn").addEventListener("click", () => {
    saveState();
    showScreen("homeScreen");
    refreshContinueButton();
  });

  document.getElementById("startPickBtn").addEventListener("click", startPicking);
  document.getElementById("goChallengeBtn").addEventListener("click", goToChallenge);

  document.getElementById("truthBtn").addEventListener("click", () => chooseTask("truth"));
  document.getElementById("dareBtn").addEventListener("click", () => chooseTask("dare"));
  document.getElementById("rescueBtn").addEventListener("click", useRescue);

  document.getElementById("doneBtn").addEventListener("click", () => completeTask(true));
  document.getElementById("failedBtn").addEventListener("click", () => completeTask(false));

  document.querySelectorAll(".menu-open").forEach(btn => btn.addEventListener("click", openMenu));
  document.getElementById("sheetBackdrop").addEventListener("click", closeMenu);

  document.getElementById("changeCategoryBtn").addEventListener("click", () => {
    closeMenu();
    showScreen("categoryScreen");
  });

  document.getElementById("editPlayersBtn").addEventListener("click", () => {
    closeMenu();
    document.getElementById("inProgressBadge").classList.remove("hidden");
    showScreen("playersScreen");
  });

  document.getElementById("resetScoresBtn").addEventListener("click", () => {
    closeMenu();
    if (confirm("Je i sigurt që do t'i kthesh pikët në 0?")) {
      GameLogic.resetScores(state);
      saveState();
      renderAll();
    }
  });

  document.getElementById("toggleSurpriseBtn").addEventListener("click", () => {
    state.surpriseEnabled = !state.surpriseEnabled;
    saveState();
    closeMenu();
    renderMenuLabels();
  });

  document.getElementById("skipPlayerBtn").addEventListener("click", () => {
    closeMenu();
    const item = GameLogic.skipPlayer(state);
    saveState();
    renderAll();
    if (item) showResult(item.label);
  });

  document.getElementById("quickRulesBtn").addEventListener("click", () => {
    closeMenu();
    showModal("quickRulesModal");
  });

  document.getElementById("finishGameBtn").addEventListener("click", () => {
    closeMenu();
    askFinishGame();
  });

  document.getElementById("goHomeMenuBtn").addEventListener("click", () => {
    closeMenu();
    saveState();
    showScreen("homeScreen");
    refreshContinueButton();
  });

  document.getElementById("closeQuickRulesBtn").addEventListener("click", () => hideModal("quickRulesModal"));
  toggleRules.addEventListener("click", () => {
    const collapsed = fullRules.classList.toggle("hidden");
    toggleRules.setAttribute("aria-expanded", String(!collapsed));
  });

  document.getElementById("winnerBackTableBtn").addEventListener("click", () => {
    showScreen("tableScreen");
    renderAll();
  });

  document.getElementById("winnerNewGameBtn").addEventListener("click", startNewGame);
}

function startNewGame() {
  if (StorageService.hasSave()) {
    const ok = confirm("Ke një lojë të ruajtur. Do ta fshish dhe të nisësh lojë të re?");
    if (!ok) return;
  }

  StorageService.clear();
  state = GameLogic.createNewState();
  refreshContinueButton();
  renderAll();
  showScreen("categoryScreen");
}

function continueGame() {
  const saved = StorageService.load();
  if (!saved) return;
  state = saved;
  renderAll();
  if (!state.selectedCategory) return showScreen("categoryScreen");
  if (GameLogic.activePlayers(state).length < 2) return showScreen("playersScreen");
  if (GameLogic.getSelectedPlayer(state)) {
    showScreen("challengeScreen");
    renderChallengePlayer(GameLogic.getSelectedPlayer(state));
    if (state.currentTask) return showTask(state.currentTask);
    document.getElementById("choiceCard").classList.remove("hidden");
    document.getElementById("taskCard").classList.add("hidden");
    return;
  }
  showScreen("tableScreen");
}

function selectCategory(category) {
  if (category === "couples18" && !state.ageConfirmedThisGame) {
    showModal("ageModal");
    return;
  }

  state.selectedCategory = category;
  saveState();
  renderAll();
  showScreen("playersScreen");
}

function confirmAge() {
  state.ageConfirmedThisGame = true;
  state.selectedCategory = "couples18";
  hideModal("ageModal");
  saveState();
  renderAll();
  showScreen("playersScreen");
}

function addPlayerFromInput() {
  const input = document.getElementById("playerNameInput");
  const result = GameLogic.addPlayer(state, input.value);

  if (!result.ok) {
    alert(result.message);
    return;
  }

  input.value = "";
  saveState();
  renderAll();
}

function selectRoundLimit(value) {
  state.roundLimit = value === "unlimited" ? "unlimited" : Number(value);
  saveState();

  document.querySelectorAll(".round-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.rounds === String(value));
  });

  renderRoundStatus();
}

function goToTable() {
  document.getElementById("selectedCard").classList.add("hidden");
  if (!state.selectedCategory) {
    alert("Zgjidh fillimisht kategorinë.");
    showScreen("categoryScreen");
    return;
  }

  if (GameLogic.activePlayers(state).length < 2) {
    alert("Duhet të shtosh të paktën 2 lojtarë.");
    return;
  }

  saveState();
  renderAll();
  showScreen("tableScreen");
}

function startPicking() {
  const active = GameLogic.activePlayers(state);
  if (active.length < 2) {
    alert("Duhet të kesh të paktën 2 lojtarë aktivë.");
    return;
  }

  clearTimeout(selectedTimer);
  document.getElementById("selectedCard").classList.add("hidden");

  const btn = document.getElementById("startPickBtn");
  const ring = document.querySelector(".orbit-ring");
  const chips = [...document.querySelectorAll(".orbit-player")];

  btn.disabled = true;
  btn.textContent = "...";
  ring.classList.add("fast");
  chips.forEach(c => c.classList.remove("selected", "scanning"));

  let idx = 0;
  let elapsed = 0;
  const speed = 90;
  const total = 2100;

  pickingInterval = setInterval(() => {
    chips.forEach(c => c.classList.remove("scanning"));
    if (chips[idx]) chips[idx].classList.add("scanning");

    idx = (idx + 1) % chips.length;
    elapsed += speed;

    if (elapsed >= total) {
      clearInterval(pickingInterval);
      pickingInterval = null;

      chips.forEach(c => c.classList.remove("scanning"));

      const selected = GameLogic.pickPlayer(state);
      if (!selected) return;

      const selectedChip = document.querySelector(`[data-player-id="${selected.id}"]`);
      if (selectedChip) selectedChip.classList.add("selected");

      document.getElementById("selectedPlayerText").textContent = `${selected.avatar} ${selected.name}`;
      document.getElementById("selectedCard").classList.remove("hidden");

      btn.disabled = false;
      btn.textContent = "START";
      ring.classList.remove("fast");

      saveState();

      selectedTimer = setTimeout(() => {
        if (!document.getElementById("selectedCard").classList.contains("hidden")) {
          goToChallenge();
        }
      }, 3000);
    }
  }, speed);
}

function goToChallenge() {
  clearTimeout(selectedTimer);
  const player = GameLogic.getSelectedPlayer(state);
  if (!player) {
    alert("Zgjidh fillimisht një lojtar.");
    return;
  }

  state.currentTask = null;
  state.usedRescueThisTurn = false;
  saveState();

  document.getElementById("choiceCard").classList.remove("hidden");
  document.getElementById("taskCard").classList.add("hidden");

  renderChallengePlayer(player);
  showScreen("challengeScreen");
}

function chooseTask(type) {
  const card = GameLogic.getTask(state, type);
  saveState();
  showTask(card);
}

function useRescue() {
  const result = GameLogic.useRescue(state);
  if (!result.ok) {
    alert(result.message);
    return;
  }

  saveState();
  showTask(result.task);
}

function showTask(card) {
  document.getElementById("choiceCard").classList.add("hidden");
  document.getElementById("taskCard").classList.remove("hidden");

  const player = GameLogic.getSelectedPlayer(state);
  const prefix = player ? `${player.name}, ` : "";

  const taskType = document.getElementById("taskType");
  const taskText = document.getElementById("taskText");
  taskType.className = "task-type";

  if (card.type === "truth") {
    taskType.textContent = "💬 VËRTET";
  } else if (card.type === "dare") {
    taskType.textContent = "🔥 GUXIM";
    taskType.classList.add("dare");
  } else if (card.type === "rescue") {
    taskType.textContent = "🃏 KARTË SHPËTIMI";
    taskType.classList.add("rescue");
  } else {
    taskType.textContent = "🎁 KARTË SURPRIZË";
    taskType.classList.add("surprise");
  }

  taskText.textContent = prefix + card.text;

  const rescueBtn = document.getElementById("rescueBtn");
  if (card.type === "rescue" || card.type === "surprise") {
    rescueBtn.disabled = true;
  } else {
    const selected = GameLogic.getSelectedPlayer(state);
    rescueBtn.disabled = !selected || !selected.rescueAvailable;
  }
}

function completeTask(completed) {
  const item = GameLogic.applyResult(state, completed);
  saveState();
  renderAll();

  if (!item) return;

  showResult(item.label);
}

function showResult(text) {
  document.getElementById("resultText").textContent = text;
  document.getElementById("resultSubtext").textContent = "Po kthehemi te tavolina...";
  showScreen("resultScreen");
  setTimeout(() => {
    if (state.suddenDeath.active) {
      showWinnerScreen();
    } else if (GameLogic.isRoundLimitReached(state)) {
      const showWinner = confirm("Loja arriti numrin e raundeve. Do shfaqësh fituesin? OK = Shfaq fituesin, Cancel = Vazhdo pa limit.");
      if (showWinner) {
        showWinnerScreen();
      } else {
        state.roundLimit = "unlimited";
        saveState();
        renderAll();
        showScreen("tableScreen");
      }
    } else {
      document.getElementById("selectedCard").classList.add("hidden");
      showScreen("tableScreen");
    }
  }, 1300);
}

function askFinishGame() {
  const ok = confirm("A do ta mbyllësh lojën dhe të shfaqësh fituesin?");
  if (!ok) return;
  showWinnerScreen();
}

function showWinnerScreen() {
  const top = GameLogic.topPlayers(state);
  if (!top.length) {
    alert("Shto lojtarë për të shfaqur fituesin.");
    return showScreen("playersScreen");
  }

  if (top.length > 1) {
    if (!state.suddenDeath.active) {
      alert("Ka barazim në vend të parë. Aktivizohet Sudden Death: vazhdoni me lojtarët në barazim derisa të mbetet një fitues.");
    }
    state.suddenDeath.active = true;
    state.suddenDeath.contenders = top.map(p => p.id);
    saveState();
    renderAll();
    return showScreen("tableScreen");
  }

  state.suddenDeath = { active: false, contenders: [] };
  saveState();
  const winner = top[0];
  const ranking = [winner, ...GameLogic.sortedPlayers(state).filter(player => player.id !== winner.id)];

  document.getElementById("winnerName").textContent = `${winner.avatar} ${winner.name}`;
  document.getElementById("winnerScore").textContent = `${GameLogic.formatScore(winner.score)} pikë`;

  renderFinalRanking(ranking);
  showScreen("winnerScreen");
}

function renderAll() {
  renderPlayers();
  renderRoundOptions();
  renderTable();
  renderScores();
  renderHistory();
  renderRoundStatus();
  renderMenuLabels();
}

function renderPlayers() {
  const list = document.getElementById("playersList");
  const playersCount = document.getElementById("playersCount");

  list.innerHTML = "";

  state.players.forEach(player => {
    const li = document.createElement("li");
    li.className = player.removed ? "removed" : "";

    const left = document.createElement("div");
    left.className = "player-mini";
    left.innerHTML = `<span class="avatar-dot">${player.avatar}</span><strong>${escapeHtml(player.name)}</strong>${player.removed ? "<small>i larguar</small>" : ""}`;

    const remove = document.createElement("button");
    remove.className = "remove-btn";
    remove.textContent = player.removed ? "Larguar" : "Hiq";
    remove.disabled = player.removed;
    remove.addEventListener("click", () => {
      GameLogic.removePlayer(state, player.id);
      saveState();
      renderAll();
    });

    li.appendChild(left);
    li.appendChild(remove);
    list.appendChild(li);
  });

  playersCount.textContent = `${GameLogic.activePlayers(state).length}/12`;
}

function renderRoundOptions() {
  document.querySelectorAll(".round-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.rounds === String(state.roundLimit));
  });
}

function renderTable() {
  const table = document.getElementById("orbitalTable");
  const startBtn = document.getElementById("startPickBtn");
  const ring = table.querySelector(".orbit-ring");

  table.innerHTML = "";
  table.appendChild(ring);
  table.appendChild(startBtn);

  const active = GameLogic.activePlayers(state);
  const center = 135;
  const radius = 128;

  active.forEach((player, index) => {
    const chip = document.createElement("div");
    chip.className = "orbit-player";
    chip.dataset.playerId = player.id;

    const angle = (2 * Math.PI / active.length) * index - Math.PI / 2;
    const x = center + radius * Math.cos(angle) - 38;
    const y = center + radius * Math.sin(angle) - 21;

    chip.style.left = `${x}px`;
    chip.style.top = `${y}px`;
    chip.innerHTML = `<span class="small-emoji">${player.avatar}</span>${escapeHtml(player.name)}`;

    table.appendChild(chip);
  });
}

function renderScores() {
  const scoreList = document.getElementById("scoreList");
  scoreList.innerHTML = "";

  GameLogic.sortedPlayers(state).forEach(player => {
    const li = document.createElement("li");
    li.className = player.removed ? "removed" : "";
    li.innerHTML = `
      <span>${player.avatar} ${escapeHtml(player.name)} ${player.removed ? "<small>i larguar</small>" : ""}</span>
      <strong>${GameLogic.formatScore(player.score)} pikë</strong>
    `;
    scoreList.appendChild(li);
  });
}

function renderHistory() {
  const historyList = document.getElementById("historyList");
  historyList.innerHTML = "";

  if (state.history.length === 0) {
    const li = document.createElement("li");
    li.textContent = "Ende nuk ka veprime.";
    historyList.appendChild(li);
    return;
  }

  state.history.forEach(item => {
    const li = document.createElement("li");
    li.textContent = item.label;
    historyList.appendChild(li);
  });
}

function renderRoundStatus() {
  const category = GameData.categories[state.selectedCategory] || GameData.categories.mix;
  document.getElementById("tableCategory").textContent = `${category.emoji} ${category.label}`;

  const current = state.roundsPlayed + 1;
  const limit = state.roundLimit === "unlimited" ? "∞" : state.roundLimit;
  document.getElementById("roundStatus").textContent = `${current} / ${limit}`;
}

function renderChallengePlayer(player) {
  document.getElementById("challengeHeaderName").textContent = player.name;
  document.getElementById("activeAvatar").textContent = player.avatar;
  document.getElementById("activePlayerName").textContent = player.name;
  document.getElementById("activePlayerScore").textContent = `${GameLogic.formatScore(player.score)} pikë`;
}

function renderFinalRanking(ranking) {
  const list = document.getElementById("finalRanking");
  list.innerHTML = "";

  const medals = ["🥇", "🥈", "🥉"];

  ranking.forEach((player, index) => {
    const li = document.createElement("li");
    const medal = medals[index] || `${index + 1}.`;
    li.innerHTML = `
      <span>${medal} ${player.avatar} ${escapeHtml(player.name)} ${player.removed ? "<small>i larguar</small>" : ""}</span>
      <strong>${GameLogic.formatScore(player.score)}</strong>
    `;
    list.appendChild(li);
  });
}

function openMenu() {
  stopPicking();
  const isChallenge = document.getElementById("challengeScreen").classList.contains("active");

  document.querySelectorAll(".table-only").forEach(el => el.classList.toggle("hidden", isChallenge));
  document.querySelectorAll(".challenge-only").forEach(el => el.classList.toggle("hidden", !isChallenge));

  renderMenuLabels();

  document.getElementById("sheetBackdrop").classList.remove("hidden");
  document.getElementById("bottomSheet").classList.remove("hidden");
}

function closeMenu() {
  document.getElementById("sheetBackdrop").classList.add("hidden");
  document.getElementById("bottomSheet").classList.add("hidden");
}

function renderMenuLabels() {
  document.getElementById("toggleSurpriseBtn").textContent = `Kartat surprizë: ${state.surpriseEnabled ? "ON" : "OFF"}`;
}

function showScreen(id) {
  if (id !== "tableScreen" && document.getElementById("tableScreen").classList.contains("active")) stopPicking();
  screens.forEach(screenId => document.getElementById(screenId).classList.remove("active"));
  document.getElementById(id).classList.add("active");
  if (id === "tableScreen") clearSelectedCard();
  refreshContinueButton();
}

function showModal(id) {
  document.getElementById(id).classList.remove("hidden");
}

function hideModal(id) {
  document.getElementById(id).classList.add("hidden");
}

function saveState() {
  StorageService.save(state);
  refreshContinueButton();
}

function refreshContinueButton() {
  const btn = document.getElementById("continueGameBtn");
  btn.disabled = !StorageService.hasSave();
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, s => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[s]));
}


function clearSelectedCard() {
  const card = document.getElementById("selectedCard");
  if (card) card.classList.add("hidden");

  document.querySelectorAll(".orbit-player").forEach(chip => {
    chip.classList.remove("selected", "scanning");
  });
}

function stopPicking() {
  clearInterval(pickingInterval);
  clearTimeout(selectedTimer);
  pickingInterval = null;
  clearSelectedCard();
  const button = document.getElementById("startPickBtn");
  button.disabled = false;
  button.textContent = "START";
  document.querySelector(".orbit-ring").classList.remove("fast");
}
