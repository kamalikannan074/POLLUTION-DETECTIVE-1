/**
 * Pollution Detective — Phase 1 Canvas Engine
 * Pure Vanilla JavaScript + HTML5 Canvas
 */

(() => {
  const CANVAS_WIDTH = 960;
  const CANVAS_HEIGHT = 600;
  const SCAN_RANGE = 72;
  const DETECT_RANGE = 185;
  const PLAYER_RADIUS = 16;
  const PLAYER_SPEED = 225;

  // DOM Elements
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const hudLevel = document.getElementById("hudLevel");
  const hudClues = document.getElementById("hudClues");
  const hudScore = document.getElementById("hudScore");
  const hudTime = document.getElementById("hudTime");
  const hudHealthBar = document.getElementById("hudHealthBar");
  const evWater = document.getElementById("evWater");
  const evSoil = document.getElementById("evSoil");
  const evAir = document.getElementById("evAir");
  const evidenceCounter = document.getElementById("evidenceCounter");
  const evidenceLog = document.getElementById("evidenceLog");

  const btnBoard = document.getElementById("btnBoard");
  const btnMute = document.getElementById("btnMute");
  const btnPause = document.getElementById("btnPause");

  const overlayMenu = document.getElementById("overlayMenu");
  const overlayStory = document.getElementById("overlayStory");
  const overlayLevelSelect = document.getElementById("overlayLevelSelect");
  const overlayHowToPlay = document.getElementById("overlayHowToPlay");
  const overlayEvidenceGuide = document.getElementById("overlayEvidenceGuide");
  const overlayBriefing = document.getElementById("overlayBriefing");
  const overlayPause = document.getElementById("overlayPause");
  const overlayBoard = document.getElementById("overlayBoard");
  const overlayCompare = document.getElementById("overlayCompare");
  const overlayResult = document.getElementById("overlayResult");
  const boardTitle = document.getElementById("boardTitle");
  const boardClues = document.getElementById("boardClues");
  const boardSuspects = document.getElementById("boardSuspects");
  const boardFeedback = document.getElementById("boardFeedback");
  const comparePrompt = document.getElementById("comparePrompt");
  const compareOptions = document.getElementById("compareOptions");
  const compareFeedback = document.getElementById("compareFeedback");
  const levelGrid = document.getElementById("levelGrid");

  const briefingLocation = document.getElementById("briefingLocation");
  const briefingTitle = document.getElementById("briefingTitle");
  const briefingText = document.getElementById("briefingText");
  const briefingClues = document.getElementById("briefingClues");
  const briefingTime = document.getElementById("briefingTime");

  const resultEyebrow = document.getElementById("resultEyebrow");
  const resultTitle = document.getElementById("resultTitle");
  const resultMessage = document.getElementById("resultMessage");
  const resultScore = document.getElementById("resultScore");
  const resultTotalScore = document.getElementById("resultTotalScore");
  const btnNextAction = document.getElementById("btnNextAction");

  // Synthesized Web Audio SFX & Ambient Background Music (zero external audio dependencies)
  const SoundFX = {
    ctx: null,
    muted: false,
    bgmTimer: null,
    bgmStep: 0,
    ensureContext() {
      if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    },
    startMusic() {
      if (this.bgmTimer || this.muted) return;
      const notes = [196.0, 246.94, 293.66, 220.0, 261.63, 329.63];
      this.bgmTimer = setInterval(() => {
        if (this.muted || state.mode !== "PLAYING") return;
        const note = notes[this.bgmStep % notes.length];
        this.playTone(note, 0.9, "sine", 0.025);
        this.bgmStep += 1;
      }, 1350);
    },
    stopMusic() {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    },
    warning() {
      this.playTone(440, 0.12, "square", 0.05, 360);
    },
    playTone(freq, duration, type = "sine", volume = 0.12, slideTo = null) {
      if (this.muted) return;
      this.ensureContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      }
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    },
    scan() {
      this.playTone(520, 0.14, "sine", 0.08, 780);
    },
    tag() {
      this.playTone(587, 0.1, "triangle", 0.14);
      setTimeout(() => this.playTone(880, 0.18, "triangle", 0.14), 85);
    },
    hit() {
      this.playTone(190, 0.22, "sawtooth", 0.12, 95);
    },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => {
        setTimeout(() => this.playTone(f, 0.2, "triangle", 0.12), i * 110);
      });
    },
    lose() {
      [330, 277, 220].forEach((f, i) => {
        setTimeout(() => this.playTone(f, 0.25, "sawtooth", 0.09), i * 140);
      });
    }
  };

  // Game State
  const savedUnlock = Number.parseInt(localStorage.getItem("pd_unlocked_index") || "1", 10);
  let savedCompleted = [];
  try {
    savedCompleted = JSON.parse(localStorage.getItem("pd_completed_levels") || "[]");
    if (!Array.isArray(savedCompleted)) savedCompleted = [];
  } catch {
    savedCompleted = [];
  }
  const state = {
    mode: "MENU", // MENU | BRIEFING | PLAYING | PAUSED | BOARD | COMPARE | LEVEL_COMPLETE | GAME_OVER | VICTORY
    levelIndex: 0,
    unlockedLevelIndex: Number.isNaN(savedUnlock) ? 1 : Math.max(1, savedUnlock),
    completedLevels: new Set(savedCompleted),
    totalScore: 0,
    levelScore: 0,
    timeLeft: 0,
    elapsed: 0,
    keys: new Set(),
    player: {
      x: 100,
      y: 100,
      vx: 0,
      vy: 0,
      facingX: 1,
      facingY: 0,
      direction: "right", // "up" | "down" | "left" | "right"
      isMoving: false,
      health: 100,
      maxHealth: 100,
      invulnTimer: 0,
      walkCycle: 0
    },
    clues: [],
    hazards: [],
    obstacles: [],
    movingObstacles: [],
    particles: [],
    floatingTexts: [],
    scanPulse: { active: false, x: 0, y: 0, radius: 0, maxRadius: DETECT_RANGE, fieldTimer: 0 },
    wind: { angle: 0, label: "E", timer: 8 }
  };

  function getCurrentLevel() {
    return window.GAME_LEVELS[state.levelIndex];
  }

  function showOverlay(targetOverlay) {
    [
      overlayMenu,
      overlayStory,
      overlayLevelSelect,
      overlayHowToPlay,
      overlayEvidenceGuide,
      overlayBriefing,
      overlayPause,
      overlayBoard,
      overlayCompare,
      overlayResult
    ].forEach((el) => {
      el.classList.toggle("active", el === targetOverlay);
    });
  }

  function getZoneIconSvg(zoneType) {
    if (zoneType === "river" || zoneType === "valley") {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/></svg>';
    }
    if (zoneType === "road") {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20h20"/><path d="M5 20V8l5 4V8l5 4V4h4v16"/></svg>';
    }
    if (zoneType === "forest") {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-7 9h4l-3 7h12l-3-7h4z"/><line x1="12" y1="19" x2="12" y2="22"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="3"/><line x1="12" y1="22" x2="12" y2="8"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/></svg>';
  }

  function renderLevelSelect() {
    levelGrid.innerHTML = "";
    window.GAME_LEVELS.forEach((level, idx) => {
      const card = document.createElement("button");
      card.type = "button";
      const isLocked = idx > state.unlockedLevelIndex;
      const isCompleted = state.completedLevels.has(level.id);
      card.className = isLocked ? "level-card level-card-locked" : "level-card";
      card.disabled = isLocked;
      const shortTitle = level.title.replace(/^(Case \d+|Tutorial|Final Case):\s*/i, "");
      const badgeLabel = isLocked
        ? "🔒 Locked"
        : isCompleted
          ? "✅ Completed"
          : level.isTutorial
            ? "Tutorial"
            : `Case ${level.id}`;
      const realClueCount = level.clues.filter((c) => !c.isMisleading).length;
      card.innerHTML = `
        <div class="level-card-top">
          <span class="level-icon">${getZoneIconSvg(level.theme.zoneType)}</span>
          <span class="level-num">${badgeLabel}</span>
        </div>
        <h3>${shortTitle}</h3>
        <div class="level-loc">${isLocked ? "Complete previous case to unlock" : level.location}</div>
        <div class="level-meta">
          <span>${realClueCount} Clues</span>
          <span>${level.timeLimit}s</span>
        </div>
      `;
      if (!isLocked) {
        card.addEventListener("click", () => {
          state.totalScore = 0;
          loadLevelBriefing(idx);
        });
      }
      levelGrid.appendChild(card);
    });
  }

  function getClueCategory(clue) {
    if (clue.category) return clue.category;
    if (clue.type === "pipe" || (clue.name && /river|water|foam|bilge/i.test(clue.name))) return "water";
    if (clue.type === "smokestack" || clue.type === "exhaust") return "air";
    return "soil";
  }

  function updateHUD() {
    const level = getCurrentLevel();
    const realClues = state.clues.filter((c) => !c.isMisleading);
    const taggedCount = realClues.filter((c) => c.tagged).length;

    const cats = { water: { done: 0, total: 0 }, soil: { done: 0, total: 0 }, air: { done: 0, total: 0 } };
    realClues.forEach((c) => {
      const cat = getClueCategory(c);
      cats[cat].total += 1;
      if (c.tagged) cats[cat].done += 1;
    });

    if (evWater) {
      evWater.textContent = `💧 Water ${cats.water.done}/${cats.water.total}`;
      evWater.classList.toggle("ev-cat-done", cats.water.total > 0 && cats.water.done === cats.water.total);
    }
    if (evSoil) {
      evSoil.textContent = `🌱 Soil ${cats.soil.done}/${cats.soil.total}`;
      evSoil.classList.toggle("ev-cat-done", cats.soil.total > 0 && cats.soil.done === cats.soil.total);
    }
    if (evAir) {
      evAir.textContent = `💨 Air ${cats.air.done}/${cats.air.total}`;
      evAir.classList.toggle("ev-cat-done", cats.air.total > 0 && cats.air.done === cats.air.total);
    }

    hudLevel.textContent =
      state.mode === "MENU" ? "—" : level.isTutorial ? "TUT" : `${level.id}/${window.GAME_LEVELS.length - 1}`;
    hudClues.textContent = `${taggedCount} / ${realClues.length}`;
    if (evidenceCounter) {
      evidenceCounter.textContent = `${taggedCount} / ${realClues.length}`;
    }
    hudScore.textContent = `${state.totalScore + state.levelScore}`;
    hudTime.textContent = `${Math.max(0, Math.ceil(state.timeLeft))}s`;

    const pct = Math.max(0, Math.min(100, (state.player.health / state.player.maxHealth) * 100));
    hudHealthBar.style.width = `${pct}%`;
    if (pct > 55) {
      hudHealthBar.style.background = "linear-gradient(90deg, #22c55e, #4ade80)";
    } else if (pct > 25) {
      hudHealthBar.style.background = "linear-gradient(90deg, #f59e0b, #fbbf24)";
    } else {
      hudHealthBar.style.background = "linear-gradient(90deg, #ef4444, #f87171)";
    }

    if (btnBoard) {
      btnBoard.disabled = state.mode !== "PLAYING" && state.mode !== "BOARD";
    }
    btnPause.disabled = state.mode !== "PLAYING" && state.mode !== "PAUSED";
    btnPause.textContent = state.mode === "PAUSED" ? "▶ Resume" : "⏸ Pause";
  }

  function loadLevelBriefing(index) {
    state.levelIndex = index;
    const level = getCurrentLevel();
    state.mode = "BRIEFING";

    briefingLocation.textContent = level.location;
    briefingTitle.textContent = level.title;
    briefingText.textContent = level.briefing;
    briefingClues.textContent = level.clues.length;
    briefingTime.textContent = `${level.timeLimit}s`;

    // Pre-populate state for background preview behind briefing
    setupLevelEntities(level);
    showOverlay(overlayBriefing);
    updateHUD();
  }

  function setupLevelEntities(level) {
    state.levelScore = 0;
    state.timeLeft = level.timeLimit;
    state.player.x = level.playerStart.x;
    state.player.y = level.playerStart.y;
    state.player.vx = 0;
    state.player.vy = 0;
    state.player.health = 100;
    state.player.invulnTimer = 0;
    state.player.facingX = 1;
    state.player.facingY = 0;
    state.player.direction = "right";
    state.player.isMoving = false;
    state.player.walkCycle = 0;

    state.obstacles = level.obstacles.map((o) => ({ ...o }));
    state.movingObstacles = (level.movingObstacles || []).map((m) => ({ ...m }));
    state.clues = level.clues.map((c) => ({ ...c, tagged: false, revealed: !c.hidden, highlightTimer: 0 }));
    state.hazards = level.hazards.map((h) => ({ ...h }));
    state.particles = [];
    state.floatingTexts = [];
    state.scanPulse.active = false;
    state.scanPulse.fieldTimer = 0;
    state.tutorialHasScanned = false;

    evidenceLog.textContent = level.isTutorial
      ? "Tutorial Step 1: Press Space to scan for pollution clues."
      : "Press Space to scan for clues, then press E near a pollution object to collect a sample.";
  }

  function startPlaying() {
    state.mode = "PLAYING";
    SoundFX.startMusic();
    showOverlay(null);
    updateHUD();
  }

  function toggleBoard() {
    if (state.mode === "PLAYING") {
      const level = getCurrentLevel();
      boardTitle.textContent = `${level.title} — Evidence Board`;
      boardClues.innerHTML = "";
      boardSuspects.innerHTML = "";
      boardFeedback.textContent = "";

      const discovered = state.clues.filter((c) => c.tagged);
      if (discovered.length === 0) {
        const empty = document.createElement("div");
        empty.className = "board-item board-item-empty";
        empty.textContent = "No samples collected yet. Scan with Space and press E near clues.";
        boardClues.appendChild(empty);
      } else {
        discovered.forEach((c) => {
          const item = document.createElement("div");
          item.className = "board-item";
          const tag = c.isMisleading ? "[FALSE ALARM]" : `[${getClueCategory(c).toUpperCase()}]`;
          item.innerHTML = `<span class="board-item-tag">${tag}</span><strong>${c.name}</strong><br>${c.fact}`;
          boardClues.appendChild(item);
        });
      }

      const realClues = state.clues.filter((c) => !c.isMisleading);
      const allCollected = realClues.every((c) => c.tagged);

      if (level.sourceIdentification) {
        level.sourceIdentification.options.forEach((opt) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "compare-btn";
          btn.textContent = opt.label;
          btn.disabled = !allCollected;
          btn.addEventListener("click", () => {
            if (opt.id === level.sourceIdentification.correctId) {
              SoundFX.win();
              const bonus = 250;
              state.levelScore += bonus;
              boardFeedback.style.color = "#4ade80";
              boardFeedback.textContent = `+${bonus} pts — ${opt.reason}`;
              updateHUD();
              setTimeout(() => {
                if (state.mode === "BOARD") endLevel(true);
              }, 850);
            } else {
              SoundFX.hit();
              const penalty = 75;
              state.levelScore = Math.max(0, state.levelScore - penalty);
              boardFeedback.style.color = "#f87171";
              boardFeedback.textContent = `-${penalty} pts — ${opt.reason}`;
              updateHUD();
            }
          });
          boardSuspects.appendChild(btn);
        });
        if (!allCollected) {
          boardFeedback.style.color = "#fde68a";
          boardFeedback.textContent = "Collect all real Water, Soil, and Air clues before identifying the polluter.";
        }
      } else {
        state.obstacles
          .filter((o) => o.kind === "factory" || o.kind === "building")
          .forEach((o) => {
            const item = document.createElement("div");
            item.className = "board-item";
            item.innerHTML = `<span class="board-item-tag">[SITE]</span><strong>${o.label || o.kind}</strong>`;
            boardSuspects.appendChild(item);
          });
        if (!boardSuspects.children.length) {
          const item = document.createElement("div");
          item.className = "board-item board-item-empty";
          item.textContent = "Collect all clues in this zone to pinpoint the source.";
          boardSuspects.appendChild(item);
        }
      }

      state.mode = "BOARD";
      showOverlay(overlayBoard);
      updateHUD();
    } else if (state.mode === "BOARD") {
      state.mode = "PLAYING";
      showOverlay(null);
      updateHUD();
    }
  }

  function togglePause() {
    if (state.mode === "PLAYING") {
      state.mode = "PAUSED";
      showOverlay(overlayPause);
    } else if (state.mode === "PAUSED") {
      state.mode = "PLAYING";
      showOverlay(null);
    }
    updateHUD();
  }

  function endLevel(success, reason) {
    if (success) {
      const isLastLevel = state.levelIndex >= window.GAME_LEVELS.length - 1;
      const timeBonus = Math.ceil(state.timeLeft) * 5;
      const missionReward = isLastLevel ? 500 : 300;
      const healthBonus = state.player.health >= 80 ? 100 : 0;
      state.levelScore += timeBonus + missionReward + healthBonus;
      state.totalScore += state.levelScore;

      state.completedLevels.add(getCurrentLevel().id);
      localStorage.setItem("pd_completed_levels", JSON.stringify([...state.completedLevels]));

      const unlockedNext = !isLastLevel && state.levelIndex + 1 > state.unlockedLevelIndex;
      if (!isLastLevel && state.levelIndex + 1 > state.unlockedLevelIndex) {
        state.unlockedLevelIndex = state.levelIndex + 1;
        localStorage.setItem("pd_unlocked_index", String(state.unlockedLevelIndex));
      }

      state.mode = isLastLevel ? "VICTORY" : "LEVEL_COMPLETE";
      SoundFX.win();

      resultEyebrow.textContent = isLastLevel ? "All Cases Solved" : "Case Closed";
      resultTitle.textContent = isLastLevel ? "Chief Pollution Detective!" : "Site Cleared!";
      const nextLevel = !isLastLevel ? window.GAME_LEVELS[state.levelIndex + 1] : null;
      const unlockNote =
        unlockedNext && nextLevel ? ` Unlocked: ${nextLevel.title}!` : "";
      const effNote = healthBonus > 0 ? ` +${healthBonus} mask bonus,` : "";
      resultMessage.textContent = isLastLevel
        ? `Mission complete! (+${timeBonus} time,${effNote} +${missionReward} final reward).`
        : `Mission complete! (+${timeBonus} time,${effNote} +${missionReward} reward).${unlockNote}`;
      btnNextAction.textContent = isLastLevel ? "Play Again" : "Next Case";
    } else {
      state.mode = "GAME_OVER";
      SoundFX.lose();

      resultEyebrow.textContent = "Case Incomplete";
      resultTitle.textContent = "Investigation Halted";
      resultMessage.textContent = reason || "Your air mask failed before all evidence was collected.";
      btnNextAction.textContent = "Retry Case";
    }

    resultScore.textContent = state.levelScore;
    resultTotalScore.textContent = state.totalScore;
    showOverlay(overlayResult);
    updateHUD();
  }

  function spawnParticles(x, y, color, count = 14) {
    const MAX_PARTICLES = 90;
    for (let i = 0; i < count; i++) {
      if (state.particles.length >= MAX_PARTICLES) {
        state.particles.shift();
      }
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 40 + Math.random() * 90;
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.55 + Math.random() * 0.35,
        maxLife: 0.9,
        size: 3 + Math.random() * 3,
        color
      });
    }
  }

  function addFloatingText(x, y, text, color = "#f8fafc") {
    state.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 1.15
    });
  }

  function collectClueSample(clue) {
    clue.tagged = true;
    clue.highlightTimer = 0;
    if (clue.isMisleading) {
      SoundFX.scan();
      spawnParticles(clue.x, clue.y, "#94a3b8", 12);
      addFloatingText(clue.x, clue.y - 24, "False Alarm!", "#cbd5e1");
      evidenceLog.textContent = `${clue.name} — ${clue.fact}`;
      return;
    }
    const cat = getClueCategory(clue).toUpperCase();
    state.levelScore += clue.points;
    SoundFX.tag();
    spawnParticles(clue.x, clue.y, "#22c55e", 18);
    addFloatingText(clue.x, clue.y - 24, `+${clue.points} [${cat}]`, "#4ade80");
    evidenceLog.textContent = `[${cat}] ${clue.name} — ${clue.fact}`;
  }

  function openSourceComparison(level) {
    state.mode = "COMPARE";
    comparePrompt.textContent = level.sourceIdentification.prompt;
    compareFeedback.textContent = "";
    compareOptions.innerHTML = "";

    level.sourceIdentification.options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "compare-btn";
      btn.textContent = opt.label;
      btn.addEventListener("click", () => {
        if (opt.id === level.sourceIdentification.correctId) {
          SoundFX.win();
          const bonus = 250;
          state.levelScore += bonus;
          compareFeedback.style.color = "#4ade80";
          compareFeedback.textContent = `+${bonus} pts — ${opt.reason}`;
          updateHUD();
          setTimeout(() => {
            if (state.mode === "COMPARE") {
              endLevel(true);
            }
          }, 900);
        } else {
          SoundFX.hit();
          const penalty = 75;
          state.levelScore = Math.max(0, state.levelScore - penalty);
          compareFeedback.style.color = "#f87171";
          compareFeedback.textContent = `-${penalty} pts — ${opt.reason}`;
          updateHUD();
        }
      });
      compareOptions.appendChild(btn);
    });

    showOverlay(overlayCompare);
    updateHUD();
  }

  function investigateNearestClue() {
    if (state.mode !== "PLAYING") return;

    let nearest = null;
    let nearestDist = Infinity;
    for (const clue of state.clues) {
      if (clue.tagged) continue;
      const dist = Math.hypot(clue.x - state.player.x, clue.y - state.player.y);
      if (dist <= SCAN_RANGE + clue.radius * 0.45 && dist < nearestDist) {
        nearest = clue;
        nearestDist = dist;
      }
    }

    if (nearest) {
      collectClueSample(nearest);
      updateHUD();
      const realClues = state.clues.filter((c) => !c.isMisleading);
      if (realClues.every((c) => c.tagged)) {
        const level = getCurrentLevel();
        setTimeout(() => {
          if (state.mode === "PLAYING") {
            if (level.sourceIdentification) {
              openSourceComparison(level);
            } else {
              endLevel(true);
            }
          }
        }, 450);
      }
    } else {
      addFloatingText(state.player.x, state.player.y - 26, "No clue nearby", "#f59e0b");
    }
  }

  function triggerScan() {
    if (state.mode !== "PLAYING") return;

    state.tutorialHasScanned = true;
    SoundFX.scan();
    state.scanPulse.active = true;
    state.scanPulse.x = state.player.x;
    state.scanPulse.y = state.player.y;
    state.scanPulse.radius = 14;
    state.scanPulse.fieldTimer = 0.95;
    spawnParticles(state.player.x, state.player.y, "#38bdf8", 10);

    let detectedAny = false;
    let inCollectRange = false;
    for (const clue of state.clues) {
      if (clue.tagged) continue;
      const dist = Math.hypot(clue.x - state.player.x, clue.y - state.player.y);
      if (dist <= SCAN_RANGE + clue.radius * 0.45) {
        clue.revealed = true;
        clue.highlightTimer = 3.5;
        detectedAny = true;
        inCollectRange = true;
        spawnParticles(clue.x, clue.y, "#38bdf8", 10);
      } else if (dist <= DETECT_RANGE) {
        if (clue.hidden && !clue.revealed) {
          clue.revealed = true;
          addFloatingText(clue.x, clue.y - 24, "Hidden Clue Revealed!", "#38bdf8");
        }
        clue.highlightTimer = 3.0;
        detectedAny = true;
        spawnParticles(clue.x, clue.y, "#38bdf8", 8);
      }
    }

    if (inCollectRange) {
      addFloatingText(state.player.x, state.player.y - 26, "Press E to collect!", "#4ade80");
    } else if (detectedAny) {
      addFloatingText(state.player.x, state.player.y - 26, "Clue Detected! Move closer", "#38bdf8");
    } else if (getCurrentLevel().theme.hasWind) {
      const nearestReal = state.clues
        .filter((c) => !c.tagged && !c.isMisleading)
        .sort(
          (a, b) =>
            Math.hypot(a.x - state.player.x, a.y - state.player.y) -
            Math.hypot(b.x - state.player.x, b.y - state.player.y)
        )[0];
      const aqi = nearestReal
        ? Math.max(55, Math.min(280, Math.round(280 - Math.hypot(nearestReal.x - state.player.x, nearestReal.y - state.player.y) * 0.4)))
        : 40;
      addFloatingText(state.player.x, state.player.y - 26, `AQI ${aqi} (Wind ${state.wind.label})`, "#facc15");
    } else {
      addFloatingText(state.player.x, state.player.y - 26, "Scanning...", "#38bdf8");
    }

    updateHUD();
  }

  // Sprite-based Collision Helpers (Circle vs Rect & Circle vs Circle)
  function resolveCircleRect(circleX, circleY, radius, rect) {
    const closestX = Math.max(rect.x, Math.min(circleX, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(circleY, rect.y + rect.h));
    const dx = circleX - closestX;
    const dy = circleY - closestY;
    const distSq = dx * dx + dy * dy;

    if (distSq < radius * radius) {
      let nx = 0;
      let ny = 0;
      let overlap = 0;

      if (distSq > 0.0001) {
        const dist = Math.sqrt(distSq);
        nx = dx / dist;
        ny = dy / dist;
        overlap = radius - dist;
      } else {
        // Center is inside rect; push out along shortest axis
        const leftPen = circleX - rect.x;
        const rightPen = rect.x + rect.w - circleX;
        const topPen = circleY - rect.y;
        const bottomPen = rect.y + rect.h - circleY;
        const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
        if (minPen === leftPen) { nx = -1; overlap = leftPen + radius; }
        else if (minPen === rightPen) { nx = 1; overlap = rightPen + radius; }
        else if (minPen === topPen) { ny = -1; overlap = topPen + radius; }
        else { ny = 1; overlap = bottomPen + radius; }
      }

      return {
        hit: true,
        x: circleX + nx * overlap,
        y: circleY + ny * overlap,
        nx,
        ny
      };
    }
    return { hit: false, x: circleX, y: circleY, nx: 0, ny: 0 };
  }

  function resolveCircleCircle(circleX, circleY, radius, targetX, targetY, targetRadius) {
    const dx = circleX - targetX;
    const dy = circleY - targetY;
    const minDist = radius + targetRadius;
    const distSq = dx * dx + dy * dy;

    if (distSq < minDist * minDist) {
      const dist = Math.sqrt(distSq) || 0.001;
      const nx = dx / dist;
      const ny = dy / dist;
      const overlap = minDist - dist;
      return {
        hit: true,
        x: circleX + nx * overlap,
        y: circleY + ny * overlap,
        nx,
        ny
      };
    }
    return { hit: false, x: circleX, y: circleY, nx: 0, ny: 0 };
  }

  function getObstacleHitbox(obs) {
    if (obs.kind === "factory") {
      return { x: obs.x + 2, y: obs.y + 14, w: obs.w - 4, h: obs.h - 14 };
    }
    if (obs.kind === "trees" || obs.kind === "damagedTrees") {
      return { x: obs.x + 6, y: obs.y + 6, w: obs.w - 12, h: obs.h - 12 };
    }
    return { x: obs.x, y: obs.y, w: obs.w, h: obs.h };
  }

  function getEnvironmentColliders(level) {
    const colliders = [];
    const { theme } = level;
    if (theme.zoneType === "valley") {
      const zr = theme.zoneRect;
      // Solid river water segments between the west footbridge (235..291) and east road bridge (671..739)
      colliders.push(
        { x: 0, y: zr.y + 6, w: 235, h: zr.h - 12 },
        { x: 291, y: zr.y + 6, w: 380, h: zr.h - 12 },
        { x: 739, y: zr.y + 6, w: CANVAS_WIDTH - 739, h: zr.h - 12 }
      );
    }
    return colliders;
  }

  function getClueHitbox(clue) {
    // Physical pollution props (barrels, pipes, vents, waste mounds) have a solid core sprite
    return { x: clue.x, y: clue.y, r: clue.solidRadius || 13 };
  }

  function cancelInwardVelocity(nx, ny) {
    const vn = state.player.vx * nx + state.player.vy * ny;
    if (vn < 0) {
      state.player.vx -= vn * nx;
      state.player.vy -= vn * ny;
    }
  }

  function resolvePlayerCollisions(level) {
    const envColliders = getEnvironmentColliders(level);

    // Two passes prevent corner-wedging between adjacent solid objects
    for (let pass = 0; pass < 2; pass++) {
      // 1. Solid obstacles (factory, buildings, tree groves, crates, sheds)
      for (const obs of state.obstacles) {
        const res = resolveCircleRect(state.player.x, state.player.y, PLAYER_RADIUS, getObstacleHitbox(obs));
        if (res.hit) {
          state.player.x = res.x;
          state.player.y = res.y;
          cancelInwardVelocity(res.nx, res.ny);
        }
      }

      // 2. Solid environment zones (e.g. river water outside bridges)
      for (const rect of envColliders) {
        const res = resolveCircleRect(state.player.x, state.player.y, PLAYER_RADIUS, rect);
        if (res.hit) {
          state.player.x = res.x;
          state.player.y = res.y;
          cancelInwardVelocity(res.nx, res.ny);
        }
      }

      // 3. Solid pollution source sprites (oil drums, pipes, vents, waste mounds)
      for (const clue of state.clues) {
        const hb = getClueHitbox(clue);
        const res = resolveCircleCircle(state.player.x, state.player.y, PLAYER_RADIUS, hb.x, hb.y, hb.r);
        if (res.hit) {
          state.player.x = res.x;
          state.player.y = res.y;
          cancelInwardVelocity(res.nx, res.ny);
        }
      }

      // 4. Moving obstacles (vans, barges)
      for (const m of state.movingObstacles) {
        const res = resolveCircleRect(state.player.x, state.player.y, PLAYER_RADIUS, m);
        if (res.hit) {
          state.player.x = res.x;
          state.player.y = res.y;
          cancelInwardVelocity(res.nx, res.ny);
        }
      }
    }
  }

  function update(dt) {
    state.elapsed += dt;

    if (state.mode !== "PLAYING") return;

    // Countdown timer
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      endLevel(false, "Time ran out before all pollution sources were documented.");
      return;
    }

    // Smooth WASD & Arrow Key Movement
    let inputX = 0;
    let inputY = 0;
    if (state.keys.has("ArrowLeft") || state.keys.has("KeyA")) inputX -= 1;
    if (state.keys.has("ArrowRight") || state.keys.has("KeyD")) inputX += 1;
    if (state.keys.has("ArrowUp") || state.keys.has("KeyW")) inputY -= 1;
    if (state.keys.has("ArrowDown") || state.keys.has("KeyS")) inputY += 1;

    if (inputX !== 0 || inputY !== 0) {
      const len = Math.hypot(inputX, inputY);
      inputX /= len;
      inputY /= len;
    }

    const targetVx = inputX * PLAYER_SPEED;
    const targetVy = inputY * PLAYER_SPEED;
    // Smooth acceleration & deceleration (frame-rate independent)
    const accelRate = inputX !== 0 || inputY !== 0 ? 14 : 16;
    const blend = 1 - Math.exp(-accelRate * dt);
    state.player.vx += (targetVx - state.player.vx) * blend;
    state.player.vy += (targetVy - state.player.vy) * blend;

    const currentSpeed = Math.hypot(state.player.vx, state.player.vy);
    state.player.isMoving = currentSpeed > 12;

    if (inputX !== 0 || inputY !== 0) {
      // Smoothly rotate facing vector toward input direction
      const turnBlend = 1 - Math.exp(-16 * dt);
      state.player.facingX += (inputX - state.player.facingX) * turnBlend;
      state.player.facingY += (inputY - state.player.facingY) * turnBlend;
      const fLen = Math.hypot(state.player.facingX, state.player.facingY) || 1;
      state.player.facingX /= fLen;
      state.player.facingY /= fLen;

      if (Math.abs(inputX) >= Math.abs(inputY)) {
        state.player.direction = inputX > 0 ? "right" : "left";
      } else {
        state.player.direction = inputY > 0 ? "down" : "up";
      }
    }

    if (state.player.isMoving) {
      state.player.walkCycle += (currentSpeed / PLAYER_SPEED) * dt * 13;
    } else {
      state.player.walkCycle = 0;
    }

    state.player.x += state.player.vx * dt;
    state.player.y += state.player.vy * dt;

    // Update changing wind direction (for Industrial City)
    const activeLevel = getCurrentLevel();
    if (activeLevel.theme.hasWind) {
      state.wind.timer -= dt;
      if (state.wind.timer <= 0) {
        const dirs = [
          { angle: 0, label: "E" },
          { angle: Math.PI / 4, label: "SE" },
          { angle: Math.PI / 2, label: "S" },
          { angle: (3 * Math.PI) / 4, label: "SW" },
          { angle: Math.PI, label: "W" },
          { angle: (-3 * Math.PI) / 4, label: "NW" },
          { angle: -Math.PI / 2, label: "N" },
          { angle: -Math.PI / 4, label: "NE" }
        ];
        const next = dirs[Math.floor(Math.random() * dirs.length)];
        state.wind.angle = next.angle;
        state.wind.label = next.label;
        state.wind.timer = 7.5;
      }
    }

    // Update moving obstacles
    for (const m of state.movingObstacles) {
      m.x += m.vx * dt;
      if (m.x < m.minX || m.x + m.w > m.maxX) {
        m.vx *= -1;
        m.x = Math.max(m.minX, Math.min(m.maxX - m.w, m.x));
      }
    }

    // Resolve sprite-based collisions with obstacles, environment objects, and solid props
    resolvePlayerCollisions(getCurrentLevel());

    // Prevent movement outside the game boundaries
    const minX = PLAYER_RADIUS + 8;
    const maxX = CANVAS_WIDTH - PLAYER_RADIUS - 8;
    const minY = PLAYER_RADIUS + 8;
    const maxY = CANVAS_HEIGHT - PLAYER_RADIUS - 8;
    if (state.player.x <= minX) {
      state.player.x = minX;
      if (state.player.vx < 0) state.player.vx = 0;
    } else if (state.player.x >= maxX) {
      state.player.x = maxX;
      if (state.player.vx > 0) state.player.vx = 0;
    }
    if (state.player.y <= minY) {
      state.player.y = minY;
      if (state.player.vy < 0) state.player.vy = 0;
    } else if (state.player.y >= maxY) {
      state.player.y = maxY;
      if (state.player.vy > 0) state.player.vy = 0;
    }

    // Invulnerability timer
    if (state.player.invulnTimer > 0) {
      state.player.invulnTimer -= dt;
    }

    // Update hazards and check player damage
    for (const h of state.hazards) {
      h.x += h.vx * dt;
      h.y += h.vy * dt;

      if (h.minX !== undefined && (h.x < h.minX || h.x > h.maxX)) {
        h.vx *= -1;
        h.x = Math.max(h.minX, Math.min(h.maxX, h.x));
      }
      if (h.minY !== undefined && (h.y < h.minY || h.y > h.maxY)) {
        h.vy *= -1;
        h.y = Math.max(h.minY, Math.min(h.maxY, h.y));
      }

      const dist = Math.hypot(h.x - state.player.x, h.y - state.player.y);
      if (dist < h.radius + PLAYER_RADIUS - 4 && state.player.invulnTimer <= 0) {
        state.player.health = Math.max(0, state.player.health - h.damage);
        state.player.invulnTimer = 1.0;
        SoundFX.hit();
        spawnParticles(state.player.x, state.player.y, "#ef4444", 12);
        addFloatingText(state.player.x, state.player.y - 24, `-${h.damage} Mask`, "#f87171");

        if (state.player.health <= 0) {
          endLevel(false, "Your air mask filter was overwhelmed by toxic hazards.");
          return;
        }
      }
    }

    // Update clue highlight timers
    for (const clue of state.clues) {
      if (clue.highlightTimer > 0) {
        clue.highlightTimer = Math.max(0, clue.highlightTimer - dt);
      }
    }

    // Update scan pulse & visible scanner field
    if (state.scanPulse.fieldTimer > 0) {
      state.scanPulse.fieldTimer = Math.max(0, state.scanPulse.fieldTimer - dt);
    }
    if (state.scanPulse.active) {
      state.scanPulse.radius += 360 * dt;
      if (state.scanPulse.radius >= state.scanPulse.maxRadius) {
        state.scanPulse.active = false;
      }
    }

    // Update particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    // Update floating texts
    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.y -= 28 * dt;
      ft.life -= dt;
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }

    updateHUD();
  }

  // Rendering Helpers
  function drawBackground(level) {
    const { theme } = level;
    ctx.fillStyle = theme.ground;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Subtle ground grid / texture
    ctx.strokeStyle = theme.groundDetail;
    ctx.lineWidth = 1;
    for (let x = 0; x < CANVAS_WIDTH; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y < CANVAS_HEIGHT; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_WIDTH, y);
      ctx.stroke();
    }

    // Roads (for valley layout)
    if (theme.roadH) {
      const rh = theme.roadH;
      ctx.fillStyle = "#2b303b";
      ctx.fillRect(rh.x, rh.y, rh.w, rh.h);
      ctx.fillStyle = "#475569";
      ctx.fillRect(rh.x, rh.y, rh.w, 3);
      ctx.fillRect(rh.x, rh.y + rh.h - 3, rh.w, 3);
      ctx.strokeStyle = "rgba(250, 204, 21, 0.55)";
      ctx.lineWidth = 3;
      ctx.setLineDash([20, 16]);
      ctx.beginPath();
      ctx.moveTo(rh.x, rh.y + rh.h / 2);
      ctx.lineTo(rh.x + rh.w, rh.y + rh.h / 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (theme.roadV) {
      const rv = theme.roadV;
      ctx.fillStyle = "#2b303b";
      ctx.fillRect(rv.x, rv.y, rv.w, rv.h);
      ctx.fillStyle = "#475569";
      ctx.fillRect(rv.x, rv.y, 3, rv.h);
      ctx.fillRect(rv.x + rv.w - 3, rv.y, 3, rv.h);
      ctx.strokeStyle = "rgba(250, 204, 21, 0.55)";
      ctx.lineWidth = 3;
      ctx.setLineDash([18, 14]);
      ctx.beginPath();
      ctx.moveTo(rv.x + rv.w / 2, rv.y + 26);
      ctx.lineTo(rv.x + rv.w / 2, rv.y + rv.h);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Zone (river, valley river, road, or harbor water)
    const zr = theme.zoneRect;
    if (theme.zoneType === "valley") {
      // Riverbank border
      ctx.fillStyle = "#4a5d4e";
      ctx.fillRect(zr.x, zr.y - 6, zr.w, zr.h + 12);
    }
    ctx.fillStyle = theme.zoneColor;
    ctx.fillRect(zr.x, zr.y, zr.w, zr.h);

    if (theme.zoneType === "river" || theme.zoneType === "harbor" || theme.zoneType === "valley") {
      // Animated water ripples
      ctx.strokeStyle = "rgba(56, 189, 248, 0.24)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const rx = ((i * 140 + state.elapsed * 28) % (CANVAS_WIDTH + 80)) - 40;
        const ry = zr.y + 24 + (i % 3) * (zr.h / 3.5);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + 42, ry);
        ctx.stroke();
      }

      if (theme.zoneType === "valley") {
        // Contaminated water plumes (toxic runoff & chemical foam)
        if (theme.contaminatedWater) {
          for (const cw of theme.contaminatedWater) {
            const pulse = 1 + Math.sin(state.elapsed * 2.5 + cw.x) * 0.05;
            const grad = ctx.createRadialGradient(cw.x, cw.y, 8, cw.x, cw.y, cw.rx * pulse);
            grad.addColorStop(0, "rgba(163, 230, 53, 0.48)");
            grad.addColorStop(0.55, "rgba(132, 204, 22, 0.25)");
            grad.addColorStop(1, "rgba(14, 77, 100, 0)");
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.ellipse(cw.x, cw.y, cw.rx * pulse, cw.ry * pulse, 0, 0, Math.PI * 2);
            ctx.fill();

            // Rising toxic bubbles
            ctx.fillStyle = "rgba(217, 249, 157, 0.55)";
            for (let b = 0; b < 4; b++) {
              const bx = cw.x - cw.rx * 0.45 + b * (cw.rx * 0.3);
              const by = cw.y + Math.sin(state.elapsed * 3 + b * 1.7) * 8;
              ctx.beginPath();
              ctx.arc(bx, by, 2.5 + (b % 2), 0, Math.PI * 2);
              ctx.fill();
            }

            if (cw.label) {
              ctx.fillStyle = "rgba(236, 252, 203, 0.72)";
              ctx.font = "600 10px Segoe UI, sans-serif";
              ctx.textAlign = "center";
              ctx.fillText(cw.label, cw.x, cw.y + 4);
            }
          }
        }

        // West wooden footbridge
        ctx.fillStyle = "#78350f";
        ctx.fillRect(235, zr.y - 6, 56, zr.h + 12);
        ctx.fillStyle = "#92400e";
        for (let py = zr.y; py < zr.y + zr.h; py += 14) {
          ctx.fillRect(239, py, 48, 9);
        }

        // East road bridge over river
        if (theme.roadV) {
          const rv = theme.roadV;
          ctx.fillStyle = "#334155";
          ctx.fillRect(rv.x - 4, zr.y - 6, rv.w + 8, zr.h + 12);
          ctx.fillStyle = "#64748b";
          ctx.fillRect(rv.x - 4, zr.y - 6, 5, zr.h + 12);
          ctx.fillRect(rv.x + rv.w - 1, zr.y - 6, 5, zr.h + 12);
          ctx.strokeStyle = "rgba(250, 204, 21, 0.6)";
          ctx.lineWidth = 3;
          ctx.setLineDash([14, 12]);
          ctx.beginPath();
          ctx.moveTo(rv.x + rv.w / 2, zr.y);
          ctx.lineTo(rv.x + rv.w / 2, zr.y + zr.h);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      } else if (theme.zoneType === "river") {
        // Wooden footbridges
        [240, 700].forEach((bx) => {
          ctx.fillStyle = "#78350f";
          ctx.fillRect(bx, zr.y - 6, 70, zr.h + 12);
          ctx.fillStyle = "#92400e";
          for (let py = zr.y; py < zr.y + zr.h; py += 14) {
            ctx.fillRect(bx + 4, py, 62, 9);
          }
        });
      }
    } else if (theme.zoneType === "road") {
      // Dashed yellow road divider
      ctx.strokeStyle = "rgba(250, 204, 21, 0.55)";
      ctx.lineWidth = 4;
      ctx.setLineDash([24, 18]);
      ctx.beginPath();
      ctx.moveTo(0, zr.y + zr.h / 2);
      ctx.lineTo(CANVAS_WIDTH, zr.y + zr.h / 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Contaminated Soil patches (for forest crisis zone)
    if (theme.contaminatedSoil) {
      for (const cs of theme.contaminatedSoil) {
        const grad = ctx.createRadialGradient(cs.x, cs.y, 10, cs.x, cs.y, cs.rx);
        grad.addColorStop(0, "rgba(88, 28, 135, 0.45)");
        grad.addColorStop(0.6, "rgba(101, 67, 33, 0.35)");
        grad.addColorStop(1, "rgba(34, 48, 32, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(cs.x, cs.y, cs.rx, cs.ry, 0, 0, Math.PI * 2);
        ctx.fill();

        if (cs.label) {
          ctx.fillStyle = "rgba(216, 180, 254, 0.58)";
          ctx.font = "600 10px Segoe UI, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(cs.label, cs.x, cs.y + cs.ry - 8);
        }
      }
    }

    // Pollution Trails (forensic flow lines linking sources to environmental impact)
    if (theme.pollutionTrails) {
      for (const trail of theme.pollutionTrails) {
        const linkedClue = state.clues.find((c) => c.id === trail.sourceClueId);
        const isContained = linkedClue && linkedClue.tagged;

        ctx.save();
        ctx.strokeStyle = isContained ? "rgba(74, 222, 128, 0.25)" : trail.color;
        ctx.lineWidth = isContained ? 3 : 5;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.setLineDash([10, 10]);
        ctx.lineDashOffset = isContained ? 0 : -state.elapsed * 22;

        ctx.beginPath();
        trail.points.forEach(([px, py], idx) => {
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    // Investigation Area (marked detective zone)
    if (theme.investigationArea) {
      const ia = theme.investigationArea;
      ctx.fillStyle = "rgba(245, 158, 11, 0.08)";
      ctx.fillRect(ia.x, ia.y, ia.w, ia.h);

      // Dashed caution perimeter
      ctx.strokeStyle = "rgba(245, 158, 11, 0.72)";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([12, 8]);
      ctx.strokeRect(ia.x, ia.y, ia.w, ia.h);
      ctx.setLineDash([]);

      // Corner markers
      ctx.fillStyle = "#f59e0b";
      [
        [ia.x, ia.y],
        [ia.x + ia.w - 8, ia.y],
        [ia.x, ia.y + ia.h - 8],
        [ia.x + ia.w - 8, ia.y + ia.h - 8]
      ].forEach(([cx, cy]) => {
        ctx.fillRect(cx, cy, 8, 8);
      });

      // Zone label pill
      ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
      ctx.fillRect(ia.x + 12, ia.y + 10, 148, 22);
      ctx.fillStyle = "#fbbf24";
      ctx.font = "700 10px Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(ia.label, ia.x + 20, ia.y + 25);
    }
  }

  function drawObstacles() {
    for (const obs of state.obstacles) {
      // Drop shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
      ctx.fillRect(obs.x + 5, obs.y + 6, obs.w, obs.h);

      if (obs.kind === "factory") {
        // Industrial factory complex with twin smokestacks & runoff pipe
        ctx.fillStyle = "#3f3f46";
        ctx.fillRect(obs.x, obs.y + 18, obs.w, obs.h - 18);

        // Sawtooth roof
        ctx.fillStyle = "#52525b";
        for (let sx = 0; sx < 3; sx++) {
          const rw = obs.w / 3;
          ctx.beginPath();
          ctx.moveTo(obs.x + sx * rw, obs.y + 18);
          ctx.lineTo(obs.x + sx * rw + rw * 0.5, obs.y + 4);
          ctx.lineTo(obs.x + (sx + 1) * rw, obs.y + 18);
          ctx.closePath();
          ctx.fill();
        }

        // Smokestacks + animated smoke puffs
        [obs.x + 32, obs.x + 68].forEach((stackX, idx) => {
          ctx.fillStyle = "#27272a";
          ctx.fillRect(stackX - 7, obs.y - 12, 14, 26);
          ctx.fillStyle = "#dc2626";
          ctx.fillRect(stackX - 8, obs.y - 12, 16, 5);

          for (let p = 0; p < 3; p++) {
            const age = (state.elapsed * 0.7 + p * 0.33 + idx * 0.2) % 1;
            const driftX = getCurrentLevel().theme.hasWind ? Math.cos(state.wind.angle) * age * 34 : age * 26;
            const driftY = getCurrentLevel().theme.hasWind ? Math.sin(state.wind.angle) * age * 18 - age * 20 : -age * 24;
            ctx.fillStyle = `rgba(148, 163, 184, ${(1 - age) * 0.48})`;
            ctx.beginPath();
            ctx.arc(stackX + driftX, obs.y - 16 + driftY, 6 + age * 9, 0, Math.PI * 2);
            ctx.fill();
          }
        });

        // Glowing factory windows
        ctx.fillStyle = "#fbbf24";
        for (let wx = obs.x + 18; wx < obs.x + obs.w - 24; wx += 32) {
          ctx.fillRect(wx, obs.y + 34, 16, 12);
        }

        // Pipe running south toward the river (on riverside factory)
        if (obs.x < 200) {
          ctx.fillStyle = "#64748b";
          ctx.fillRect(obs.x + 110, obs.y + obs.h, 12, 108);
        }
      } else if (obs.kind === "building") {
        ctx.fillStyle = "#334155";
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 3;
        ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);
      } else if (obs.kind === "damagedTrees") {
        // Withered, smog-damaged tree grove
        ctx.fillStyle = "#3f3a24";
        ctx.beginPath();
        ctx.roundRect(obs.x, obs.y, obs.w, obs.h, 16);
        ctx.fill();
        ctx.fillStyle = "#574c2c";
        ctx.beginPath();
        ctx.arc(obs.x + obs.w * 0.34, obs.y + obs.h * 0.45, 21, 0, Math.PI * 2);
        ctx.arc(obs.x + obs.w * 0.68, obs.y + obs.h * 0.55, 19, 0, Math.PI * 2);
        ctx.fill();
        // Exposed dead branches
        ctx.strokeStyle = "#78716c";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(obs.x + obs.w * 0.34, obs.y + obs.h * 0.5);
        ctx.lineTo(obs.x + obs.w * 0.22, obs.y + obs.h * 0.28);
        ctx.moveTo(obs.x + obs.w * 0.68, obs.y + obs.h * 0.55);
        ctx.lineTo(obs.x + obs.w * 0.8, obs.y + obs.h * 0.32);
        ctx.stroke();
      } else if (obs.kind === "trees") {
        ctx.fillStyle = "#14532d";
        ctx.beginPath();
        ctx.roundRect(obs.x, obs.y, obs.w, obs.h, 16);
        ctx.fill();
        ctx.fillStyle = "#166534";
        ctx.beginPath();
        ctx.arc(obs.x + obs.w * 0.35, obs.y + obs.h * 0.45, 22, 0, Math.PI * 2);
        ctx.arc(obs.x + obs.w * 0.68, obs.y + obs.h * 0.55, 20, 0, Math.PI * 2);
        ctx.fill();
      } else if (obs.kind === "crates") {
        ctx.fillStyle = "#92400e";
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
        ctx.strokeStyle = "#b45309";
        ctx.lineWidth = 2;
        ctx.strokeRect(obs.x + 3, obs.y + 3, obs.w - 6, obs.h - 6);
      } else {
        ctx.fillStyle = "#475569";
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
      }

      if (obs.label) {
        ctx.fillStyle = "rgba(248, 250, 252, 0.72)";
        ctx.font = "600 11px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(obs.label, obs.x + obs.w / 2, obs.y + obs.h / 2 + 4);
      }
    }
  }

  function drawClues() {
    for (const clue of state.clues) {
      if (clue.hidden && !clue.revealed && !clue.tagged) {
        // Subtle leaf-litter shimmer hinting to scan with SPACE
        ctx.save();
        ctx.fillStyle = "rgba(148, 163, 184, 0.25)";
        ctx.beginPath();
        ctx.arc(clue.x, clue.y, 8 + Math.sin(state.elapsed * 3 + clue.x) * 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }

      const pulse = 1 + Math.sin(state.elapsed * 4.5) * 0.12;
      const isHighlighted = !clue.tagged && clue.highlightTimer > 0;

      // Highlight glow & rotating target reticle when detected by scanner
      if (isHighlighted) {
        const hAlpha = Math.min(1, clue.highlightTimer / 0.8);
        ctx.save();
        ctx.globalAlpha = hAlpha;

        // Cyan detection aura
        const aura = ctx.createRadialGradient(clue.x, clue.y, 6, clue.x, clue.y, clue.radius + 20);
        aura.addColorStop(0, "rgba(56, 189, 248, 0.45)");
        aura.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(clue.x, clue.y, clue.radius + 20, 0, Math.PI * 2);
        ctx.fill();

        // Rotating 4-corner scanner brackets
        ctx.translate(clue.x, clue.y);
        ctx.rotate(state.elapsed * 1.8);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.5;
        const r = clue.radius + 8;
        const len = 8;
        [
          [-r, -r, 1, 1],
          [r, -r, -1, 1],
          [r, r, -1, -1],
          [-r, r, 1, -1]
        ].forEach(([cx, cy, sx, sy]) => {
          ctx.beginPath();
          ctx.moveTo(cx, cy + sy * len);
          ctx.lineTo(cx, cy);
          ctx.lineTo(cx + sx * len, cy);
          ctx.stroke();
        });
        ctx.restore();
      }

      // Outer indicator ring
      ctx.beginPath();
      ctx.arc(clue.x, clue.y, clue.radius * (clue.tagged ? 1 : pulse), 0, Math.PI * 2);
      ctx.fillStyle = clue.tagged
        ? "rgba(34, 197, 94, 0.18)"
        : isHighlighted
          ? "rgba(56, 189, 248, 0.28)"
          : "rgba(245, 158, 11, 0.22)";
      ctx.fill();
      ctx.lineWidth = isHighlighted ? 3 : 2.5;
      ctx.strokeStyle = clue.tagged ? "#22c55e" : isHighlighted ? "#38bdf8" : "#f59e0b";
      ctx.stroke();

      // Core icon by pollution type
      ctx.save();
      ctx.translate(clue.x, clue.y);
      if (clue.type === "barrel") {
        ctx.fillStyle = clue.tagged ? "#15803d" : "#b91c1c";
        ctx.fillRect(-10, -13, 20, 26);
        ctx.fillStyle = "#fbbf24";
        ctx.fillRect(-10, -3, 20, 6);
      } else if (clue.type === "pipe") {
        ctx.fillStyle = "#64748b";
        ctx.fillRect(-14, -8, 28, 16);
        ctx.fillStyle = clue.tagged ? "#22c55e" : "#a855f7";
        ctx.beginPath();
        ctx.arc(12, 6, 7, 0, Math.PI * 2);
        ctx.fill();
      } else if (clue.type === "smokestack" || clue.type === "exhaust") {
        ctx.fillStyle = "#475569";
        ctx.fillRect(-11, -12, 22, 24);
        ctx.fillStyle = clue.tagged ? "#86efac" : "#94a3b8";
        ctx.beginPath();
        ctx.arc(0, -16 - Math.sin(state.elapsed * 5) * 3, 7, 0, Math.PI * 2);
        ctx.fill();
      } else if (clue.type === "chemical") {
        ctx.fillStyle = clue.tagged ? "#22c55e" : "#eab308";
        ctx.beginPath();
        ctx.moveTo(0, -13);
        ctx.lineTo(13, 11);
        ctx.lineTo(-13, 11);
        ctx.closePath();
        ctx.fill();
      } else {
        // Trash / nets
        ctx.fillStyle = clue.tagged ? "#16a34a" : "#78716c";
        ctx.beginPath();
        ctx.arc(-5, 2, 8, 0, Math.PI * 2);
        ctx.arc(6, -2, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Checkmark or Scan Prompt
      if (clue.tagged) {
        ctx.fillStyle = "#4ade80";
        ctx.font = "bold 14px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("✓", clue.x, clue.y - clue.radius - 6);
      } else if (state.mode === "PLAYING") {
        const dist = Math.hypot(clue.x - state.player.x, clue.y - state.player.y);
        if (dist <= SCAN_RANGE + clue.radius * 0.45) {
          ctx.fillStyle = "#fef08a";
          ctx.font = "bold 12px Segoe UI, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("E: Collect Sample", clue.x, clue.y - clue.radius - 10);
        }
      }
    }
  }

  function drawMovingObstacles() {
    for (const m of state.movingObstacles) {
      ctx.save();
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.fillRect(m.x + 3, m.y + 4, m.w, m.h);

      if (m.kind === "truck") {
        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.roundRect(m.x, m.y, m.w, m.h, 5);
        ctx.fill();
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(m.x + (m.vx >= 0 ? m.w - 14 : 4), m.y + 5, 10, m.h - 10);
      } else {
        ctx.fillStyle = "#475569";
        ctx.beginPath();
        ctx.roundRect(m.x, m.y, m.w, m.h, 6);
        ctx.fill();
        ctx.fillStyle = "#f59e0b";
        ctx.fillRect(m.x + 8, m.y + 5, m.w - 16, m.h - 10);
      }

      if (m.label) {
        ctx.fillStyle = "#0f172a";
        ctx.font = "700 9px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(m.label, m.x + m.w / 2, m.y + m.h / 2 + 3);
      }
      ctx.restore();
    }
  }

  function drawHazards() {
    for (const h of state.hazards) {
      const wobble = Math.sin(state.elapsed * 5 + h.x) * 3;
      const grad = ctx.createRadialGradient(h.x, h.y, 4, h.x, h.y, h.radius + wobble);
      if (h.kind === "sludge") {
        grad.addColorStop(0, "rgba(163, 230, 53, 0.85)");
        grad.addColorStop(1, "rgba(77, 124, 15, 0.15)");
      } else {
        grad.addColorStop(0, "rgba(192, 132, 252, 0.8)");
        grad.addColorStop(1, "rgba(107, 33, 168, 0.12)");
      }

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.radius + wobble, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = h.kind === "sludge" ? "rgba(163, 230, 53, 0.5)" : "rgba(216, 180, 254, 0.5)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Subtle rising toxic bubbles inside sludge puddles
      if (h.kind === "sludge") {
        ctx.fillStyle = "rgba(236, 252, 203, 0.65)";
        const bx = h.x + Math.sin(state.elapsed * 2.6 + h.y) * (h.radius * 0.38);
        const by = h.y + Math.cos(state.elapsed * 3.1 + h.x) * (h.radius * 0.28);
        ctx.beginPath();
        ctx.arc(bx, by, 2.5 + ((Math.sin(state.elapsed * 6 + h.x) + 1) * 1.2), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawPlayer() {
    const p = state.player;
    // Blink during invulnerability frames
    if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 14) % 2 === 0) return;

    const stride = p.isMoving ? Math.sin(p.walkCycle) : 0;
    const bob = p.isMoving ? Math.abs(Math.sin(p.walkCycle)) * -2.5 : 0;
    const tilt = p.isMoving ? stride * 0.06 : 0;

    ctx.save();
    ctx.translate(p.x, p.y + bob);
    ctx.rotate(tilt);

    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.beginPath();
    ctx.ellipse(0, 15 - bob, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Animated walking boots
    const leftFootY = 11 + stride * 3.5;
    const rightFootY = 11 - stride * 3.5;
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.ellipse(-5, leftFootY, 4, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(5, rightFootY, 4, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Trench coat body
    ctx.fillStyle = "#d97706";
    ctx.beginPath();
    ctx.arc(0, 2, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#92400e";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Coat collar / directional face & air mask
    if (p.direction !== "up") {
      const lookX = p.direction === "left" ? -4 : p.direction === "right" ? 4 : 0;
      const lookY = p.direction === "down" ? 2 : 0;
      // Face & respirator mask
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.arc(lookX, -1 + lookY, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(lookX, 2 + lookY, 4, 0, Math.PI);
      ctx.fill();
      // Eyes
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(lookX - 2, -2 + lookY, 1.2, 0, Math.PI * 2);
      ctx.arc(lookX + 2, -2 + lookY, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Detective fedora hat (shifts slightly with facing direction)
    const hatOffsetX = p.facingX * 1.5;
    const hatOffsetY = p.facingY * 1.5;
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.ellipse(hatOffsetX, -6 + hatOffsetY, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.arc(hatOffsetX, -8 + hatOffsetY, 8, 0, Math.PI * 2);
    ctx.fill();
    // Hat band
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(hatOffsetX - 7, -6 + hatOffsetY);
    ctx.lineTo(hatOffsetX + 7, -6 + hatOffsetY);
    ctx.stroke();

    // Magnifying glass in facing direction with gentle stride swing
    const glassReach = 16 + Math.abs(stride) * 2;
    const gx = p.facingX * glassReach;
    const gy = p.facingY * glassReach;
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(p.facingX * 7, p.facingY * 7);
    ctx.lineTo(gx, gy);
    ctx.stroke();

    ctx.fillStyle = "rgba(56, 189, 248, 0.45)";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(gx + p.facingX * 4, gy + p.facingY * 4, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawScanPulse() {
    // Visible scanning radius field around the detective when SPACE scanner is activated
    if (state.scanPulse.fieldTimer > 0) {
      const fieldAlpha = Math.min(1, state.scanPulse.fieldTimer / 0.35);
      const px = state.player.x;
      const py = state.player.y;

      ctx.save();
      ctx.globalAlpha = fieldAlpha;

      // Translucent tag-range disc
      ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
      ctx.beginPath();
      ctx.arc(px, py, SCAN_RANGE, 0, Math.PI * 2);
      ctx.fill();

      // Dashed scanning radius boundary
      ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -state.elapsed * 24;
      ctx.beginPath();
      ctx.arc(px, py, SCAN_RANGE, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Rotating radar sweep wedge
      const sweepAngle = state.elapsed * 6;
      ctx.fillStyle = "rgba(56, 189, 248, 0.18)";
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.arc(px, py, SCAN_RANGE, sweepAngle, sweepAngle + 0.65);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

    // Expanding sonar detection wave
    if (!state.scanPulse.active) return;
    const alpha = Math.max(0, 1 - state.scanPulse.radius / state.scanPulse.maxRadius);
    ctx.strokeStyle = `rgba(56, 189, 248, ${alpha * 0.9})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(state.scanPulse.x, state.scanPulse.y, state.scanPulse.radius, 0, Math.PI * 2);
    ctx.stroke();

    if (state.scanPulse.radius > 28) {
      ctx.strokeStyle = `rgba(125, 211, 252, ${alpha * 0.45})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(state.scanPulse.x, state.scanPulse.y, state.scanPulse.radius - 20, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawParticlesAndText() {
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (const ft of state.floatingTexts) {
      ctx.globalAlpha = Math.min(1, ft.life);
      ctx.fillStyle = ft.color;
      ctx.font = "bold 14px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;
  }

  function drawTutorialBanner(level) {
    if (!level.isTutorial || state.mode !== "PLAYING") return;

    const pipeClue = state.clues.find((c) => c.id === "t-pipe");
    const factoryClue = state.clues.find((c) => c.id === "t-factory");
    let stepText = "Step 1/4: Press SPACE to scan for pollution clues.";

    if (pipeClue && !pipeClue.tagged) {
      if (state.tutorialHasScanned) {
        stepText = "Step 2/4: Move to the Runoff Pipe and press E to collect evidence.";
      }
    } else if (factoryClue && !factoryClue.tagged) {
      const dist = Math.hypot(factoryClue.x - state.player.x, factoryClue.y - state.player.y);
      stepText =
        dist <= SCAN_RANGE + factoryClue.radius * 0.45
          ? "Step 4/4: Press E to identify Old Mill Factory as the polluter!"
          : "Step 3/4: Follow the green pollution trail north to Old Mill Factory.";
    }

    ctx.save();
    ctx.font = "600 13px Segoe UI, sans-serif";
    const textW = ctx.measureText(stepText).width;
    const boxW = textW + 32;
    const boxX = (CANVAS_WIDTH - boxW) / 2;
    const boxY = 14;

    ctx.fillStyle = "rgba(9, 24, 21, 0.9)";
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, 34, 17);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#a7f3d0";
    ctx.textAlign = "center";
    ctx.fillText(stepText, CANVAS_WIDTH / 2, boxY + 22);
    ctx.restore();
  }

  function drawWindIndicator(level) {
    if (!level.theme.hasWind || state.mode !== "PLAYING") return;

    const cx = CANVAS_WIDTH - 58;
    const cy = 48;
    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Wind arrow
    ctx.save();
    ctx.translate(cx, cy - 2);
    ctx.rotate(state.wind.angle);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(14, 0);
    ctx.lineTo(7, -6);
    ctx.moveTo(14, 0);
    ctx.lineTo(7, 6);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 10px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`WIND ${state.wind.label}`, cx, cy + 20);
    ctx.restore();

    // Subtle drifting smog wisps along wind direction
    const wx = Math.cos(state.wind.angle);
    const wy = Math.sin(state.wind.angle);
    ctx.save();
    ctx.fillStyle = "rgba(148, 163, 184, 0.12)";
    for (let i = 0; i < 6; i++) {
      const baseX = (i * 173 + state.elapsed * 42 * wx + CANVAS_WIDTH * 10) % CANVAS_WIDTH;
      const baseY = (i * 127 + state.elapsed * 42 * wy + CANVAS_HEIGHT * 10) % CANVAS_HEIGHT;
      ctx.beginPath();
      ctx.ellipse(baseX, baseY, 44, 14, state.wind.angle, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawWarningVignette() {
    if (state.mode !== "PLAYING") return;
    const lowHealth = state.player.health <= 30;
    const lowTime = state.timeLeft <= 15 && state.timeLeft > 0;
    if (!lowHealth && !lowTime) return;

    const pulse = (Math.sin(state.elapsed * 6) + 1) * 0.5;
    const alpha = 0.14 + pulse * 0.18;
    ctx.save();
    ctx.strokeStyle = lowHealth
      ? `rgba(239, 68, 68, ${alpha})`
      : `rgba(245, 158, 11, ${alpha})`;
    ctx.lineWidth = 18;
    ctx.strokeRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.restore();
  }

  function render() {
    const level = getCurrentLevel();
    drawBackground(level);
    drawObstacles();
    drawMovingObstacles();
    drawHazards();
    drawClues();
    drawScanPulse();
    drawPlayer();
    drawParticlesAndText();
    drawWindIndicator(level);
    drawTutorialBanner(level);
    drawWarningVignette();
  }

  // Main Loop
  let lastTime = performance.now();
  function gameLoop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    update(dt);
    render();
    requestAnimationFrame(gameLoop);
  }

  // Event Listeners
  window.addEventListener("keydown", (e) => {
    state.keys.add(e.code);

    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
      if (state.mode === "PLAYING") e.preventDefault();
    }

    if (e.code === "Space" && !e.repeat) {
      triggerScan();
    }
    if (e.code === "KeyE" && !e.repeat) {
      investigateNearestClue();
    }
    if (e.code === "KeyB" && !e.repeat) {
      if (state.mode === "PLAYING" || state.mode === "BOARD") {
        toggleBoard();
      }
    }
    if ((e.code === "KeyP" || e.code === "Escape") && !e.repeat) {
      if (state.mode === "BOARD") {
        toggleBoard();
      } else if (state.mode === "PLAYING" || state.mode === "PAUSED") {
        togglePause();
      }
    }
  });

  window.addEventListener("keyup", (e) => {
    state.keys.delete(e.code);
  });

  window.addEventListener("blur", () => {
    state.keys.clear();
    state.player.vx = 0;
    state.player.vy = 0;
  });

  canvas.addEventListener("click", () => {
    triggerScan();
  });

  btnMute.addEventListener("click", () => {
    SoundFX.muted = !SoundFX.muted;
    if (SoundFX.muted) {
      SoundFX.stopMusic();
    } else if (state.mode === "PLAYING") {
      SoundFX.startMusic();
    }
    btnMute.textContent = SoundFX.muted ? "🔇 Muted" : "🔊 Sound";
  });

  if (btnBoard) btnBoard.addEventListener("click", toggleBoard);
  document.getElementById("btnCloseBoard").addEventListener("click", toggleBoard);
  btnPause.addEventListener("click", togglePause);

  document.getElementById("btnStartGame").addEventListener("click", () => {
    state.mode = "STORY";
    showOverlay(overlayStory);
  });

  document.getElementById("btnStoryContinue").addEventListener("click", () => {
    state.totalScore = 0;
    loadLevelBriefing(0);
  });

  document.getElementById("btnSelectLevel").addEventListener("click", () => {
    renderLevelSelect();
    showOverlay(overlayLevelSelect);
  });

  document.getElementById("btnHowToPlay").addEventListener("click", () => {
    showOverlay(overlayHowToPlay);
  });

  document.getElementById("btnEvidenceGuide").addEventListener("click", () => {
    showOverlay(overlayEvidenceGuide);
  });

  document.querySelectorAll(".btn-back-menu").forEach((btn) => {
    btn.addEventListener("click", returnToMenu);
  });

  document.getElementById("btnBeginCase").addEventListener("click", startPlaying);
  document.getElementById("btnResume").addEventListener("click", togglePause);

  document.getElementById("btnRestartLevel").addEventListener("click", () => {
    loadLevelBriefing(state.levelIndex);
  });

  function returnToMenu() {
    state.mode = "MENU";
    showOverlay(overlayMenu);
    updateHUD();
  }

  document.getElementById("btnQuitMenu").addEventListener("click", returnToMenu);
  document.getElementById("btnResultMenu").addEventListener("click", returnToMenu);

  btnNextAction.addEventListener("click", () => {
    if (state.mode === "LEVEL_COMPLETE") {
      loadLevelBriefing(state.levelIndex + 1);
    } else if (state.mode === "VICTORY") {
      state.totalScore = 0;
      loadLevelBriefing(0);
    } else {
      loadLevelBriefing(state.levelIndex);
    }
  });

  // Boot
  setupLevelEntities(getCurrentLevel());
  updateHUD();
  requestAnimationFrame(gameLoop);
})();
