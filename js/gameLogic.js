window.GameLogic = (function () {
  function createNewState() {
    return {
      selectedCategory: null,
      ageConfirmedThisGame: false,
      players: [],
      roundLimit: 10,
      roundsPlayed: 0,
      selectedPlayerId: null,
      blockedPlayerIds: [],
      recentCardIds: [],
      history: [],
      surpriseEnabled: false,
      inProgress: false,
      currentTask: null,
      usedRescueThisTurn: false,
      suddenDeath: {
        active: false,
        contenders: []
      }
    };
  }

  function activePlayers(state) {
    return state.players.filter(p => !p.removed);
  }

  function addPlayer(state, name) {
    const trimmed = name.trim();
    if (!trimmed) return { ok: false, message: "Shkruaj emrin e lojtarit." };

    if (activePlayers(state).length >= 12) {
      return { ok: false, message: "Maksimumi është 12 lojtarë." };
    }

    const exists = state.players.some(p => !p.removed && p.name.toLowerCase() === trimmed.toLowerCase());
    if (exists) return { ok: false, message: "Ky lojtar është shtuar njëherë." };

    const avatar = GameData.avatars[Math.floor(Math.random() * GameData.avatars.length)];

    state.players.push({
      id: cryptoId(),
      name: trimmed,
      avatar,
      score: 0,
      removed: false,
      rescueAvailable: true,
      immunity: false
    });

    return { ok: true };
  }

  function removePlayer(state, id) {
    const player = state.players.find(p => p.id === id);
    if (!player) return;
    player.removed = true;

    if (state.selectedPlayerId === id) {
      state.selectedPlayerId = null;
    }

    state.blockedPlayerIds = state.blockedPlayerIds.filter(x => x !== id);
  }

  function resetScores(state) {
    state.players.forEach(p => {
      p.score = 0;
      p.immunity = false;
      p.rescueAvailable = true;
    });
    state.history = [];
    state.roundsPlayed = 0;
    state.blockedPlayerIds = [];
    state.suddenDeath = { active: false, contenders: [] };
  }

  function pickPlayer(state) {
    const active = activePlayers(state);
    if (active.length < 2) return null;

    let pool = state.suddenDeath.active
      ? active.filter(p => state.suddenDeath.contenders.includes(p.id))
      : active;
    if (!pool.length) return null;

    if (active.length >= 4) {
      const filtered = pool.filter(p => !state.blockedPlayerIds.includes(p.id));
      if (filtered.length > 0) pool = filtered;
    }

    const selected = pool[Math.floor(Math.random() * pool.length)];
    state.selectedPlayerId = selected.id;

    return selected;
  }

  function lockSelectedPlayer(state) {
    const active = activePlayers(state);
    if (!state.selectedPlayerId) return;

    if (active.length >= 4) {
      state.blockedPlayerIds.unshift(state.selectedPlayerId);
      state.blockedPlayerIds = [...new Set(state.blockedPlayerIds)].slice(0, 2);
    } else {
      state.blockedPlayerIds = [];
    }
  }

  function getSelectedPlayer(state) {
    return state.players.find(p => p.id === state.selectedPlayerId) || null;
  }

  function getAvailableCategories(state) {
    if (state.selectedCategory === "mix") return ["family", "friends", "couples"];
    return [state.selectedCategory];
  }

  function maybeSurprise(state) {
    if (!state.surpriseEnabled) return false;
    return Math.random() < 0.10;
  }

  function getTask(state, type) {
    let taskType = type;

    if (type !== "rescue" && maybeSurprise(state)) {
      taskType = "surprise";
    }

    let candidates = GameData.cards.filter(card => {
      if (taskType === "rescue") return card.type === "rescue";
      if (taskType === "surprise") {
        if (state.selectedCategory === "family") {
          return card.type === "surprise" && !card.risky;
        }
        return card.type === "surprise";
      }

      const cats = getAvailableCategories(state);
      return card.type === taskType && cats.includes(card.category);
    });

    const notRecent = candidates.filter(card => !state.recentCardIds.includes(card.id));
    if (notRecent.length > 0) {
      candidates = notRecent;
    }

    const card = candidates[Math.floor(Math.random() * candidates.length)];
    state.currentTask = card;
    state.usedRescueThisTurn = taskType === "rescue";

    state.recentCardIds.unshift(card.id);
    state.recentCardIds = state.recentCardIds.slice(0, 5);

    return card;
  }

  function useRescue(state) {
    const player = getSelectedPlayer(state);
    if (!player || !player.rescueAvailable) {
      return { ok: false, message: "Ky lojtar nuk mund ta përdorë Kartën e shpëtimit këtë radhë." };
    }

    return { ok: true, task: getTask(state, "rescue") };
  }

  function applyResult(state, completed) {
    const player = getSelectedPlayer(state);
    if (!player || !state.currentTask) return null;

    let delta = 0;
    const task = state.currentTask;

    if (task.type === "surprise") {
      if (task.immunity) {
        player.immunity = true;
        delta = 0;
      } else if (task.risky) {
        delta = completed ? 2 : -1;
      } else {
        delta = typeof task.points === "number" ? task.points : 0;
      }
    } else if (task.type === "rescue") {
      delta = completed ? 0.5 : -1.5;
    } else {
      delta = completed ? 1 : -1;
    }

    if (!completed && delta < 0 && player.immunity) {
      delta = 0;
      player.immunity = false;
    }

    player.score = roundScore(player.score + delta);

    if (state.usedRescueThisTurn) {
      player.rescueAvailable = false;
    } else if (!player.rescueAvailable) {
      player.rescueAvailable = true;
    }

    const historyItem = {
      playerId: player.id,
      name: player.name,
      delta,
      label: `${player.name} ${formatDelta(delta)}`
    };

    state.history.unshift(historyItem);
    state.history = state.history.slice(0, 3);

    finishTurn(state);
    return historyItem;
  }

  function skipPlayer(state) {
    const player = getSelectedPlayer(state);
    if (!player) return null;

    if (!player.rescueAvailable) {
      player.rescueAvailable = true;
    }

    const item = {
      playerId: player.id,
      name: player.name,
      delta: 0,
      label: `${player.name} skip`
    };

    state.history.unshift(item);
    state.history = state.history.slice(0, 3);
    finishTurn(state);
    return item;
  }

  function finishTurn(state) {
    state.roundsPlayed += 1;
    lockSelectedPlayer(state);
    state.currentTask = null;
    state.usedRescueThisTurn = false;
    state.selectedPlayerId = null;
    state.inProgress = true;
  }

  function isRoundLimitReached(state) {
    if (state.roundLimit === "unlimited") return false;
    return state.roundsPlayed >= Number(state.roundLimit);
  }

  function sortedPlayers(state) {
    return [...state.players].sort((a, b) => b.score - a.score);
  }

  function topPlayers(state) {
    const active = sortedPlayers(state).filter(p =>
      !p.removed && (!state.suddenDeath.active || state.suddenDeath.contenders.includes(p.id))
    );
    if (active.length === 0) return [];
    const topScore = active[0].score;
    return active.filter(p => p.score === topScore);
  }

  function cryptoId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "id-" + Date.now() + "-" + Math.floor(Math.random() * 1000000);
  }

  function roundScore(value) {
    return Math.round(value * 10) / 10;
  }

  function formatScore(score) {
    return Number.isInteger(score) ? String(score) : score.toFixed(1);
  }

  function formatDelta(delta) {
    if (delta === 0) return "0";
    return delta > 0 ? `+${formatScore(delta)}` : formatScore(delta);
  }

  return {
    createNewState,
    activePlayers,
    addPlayer,
    removePlayer,
    resetScores,
    pickPlayer,
    getSelectedPlayer,
    getTask,
    useRescue,
    applyResult,
    skipPlayer,
    isRoundLimitReached,
    sortedPlayers,
    topPlayers,
    formatScore,
    formatDelta
  };
})();
