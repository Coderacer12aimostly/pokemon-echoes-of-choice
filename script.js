const SAVE_SLOT_PREFIX = "pokemon-echoes-slot-v1";
const ACTIVE_SLOT_KEY = "pokemon-echoes-active-slot-v1";
const DEFAULT_PLAYER_NAME = "Dad";
const SAVE_SLOT_COUNT = 4;
const CUTSCENE_DURATION_MS = 1600;

const STARTERS = {
  bulbasaur: {
    id: "bulbasaur",
    name: "Bulbasaur",
    icon: "🌱",
    vibe: "Calm, grounded, steady growth."
  },
  charmander: {
    id: "charmander",
    name: "Charmander",
    icon: "🔥",
    vibe: "Energetic, intense, ambitious."
  },
  squirtle: {
    id: "squirtle",
    name: "Squirtle",
    icon: "💧",
    vibe: "Playful, adaptive, resilient."
  }
};

const elements = {
  seasonBadge: document.getElementById("seasonBadge"),
  chapterBadge: document.getElementById("chapterBadge"),
  routeBadge: document.getElementById("routeBadge"),
  homeBtn: document.getElementById("homeBtn"),
  restartBtn: document.getElementById("restartBtn"),
  startScreen: document.getElementById("startScreen"),
  gameScreen: document.getElementById("gameScreen"),
  setupForm: document.getElementById("setupForm"),
  playerName: document.getElementById("playerName"),
  startBtn: document.getElementById("startBtn"),
  resumeBtn: document.getElementById("resumeBtn"),
  resumePanel: document.getElementById("resumePanel"),
  resumeSummary: document.getElementById("resumeSummary"),
  slotGrid: document.getElementById("slotGrid"),
  sceneMeta: document.getElementById("sceneMeta"),
  sceneTitle: document.getElementById("sceneTitle"),
  sceneLead: document.getElementById("sceneLead"),
  reviewTag: document.getElementById("reviewTag"),
  reviewLead: document.getElementById("reviewLead"),
  reviewList: document.getElementById("reviewList"),
  dialogueList: document.getElementById("dialogueList"),
  keyPoint: document.getElementById("keyPoint"),
  optionsTag: document.getElementById("optionsTag"),
  optionsList: document.getElementById("optionsList"),
  routeSummary: document.getElementById("routeSummary"),
  choiceTrail: document.getElementById("choiceTrail"),
  partySummary: document.getElementById("partySummary"),
  partyList: document.getElementById("partyList"),
  threadSummary: document.getElementById("threadSummary"),
  endingCards: document.getElementById("endingCards"),
  saveSummary: document.getElementById("saveSummary"),
  sidebarHomeBtn: document.getElementById("sidebarHomeBtn"),
  sidebarRestartBtn: document.getElementById("sidebarRestartBtn"),
  cutsceneOverlay: document.getElementById("cutsceneOverlay"),
  cutsceneMeta: document.getElementById("cutsceneMeta"),
  cutsceneTitle: document.getElementById("cutsceneTitle"),
  cutsceneLead: document.getElementById("cutsceneLead")
};

function createInitialState() {
  return {
    playerName: DEFAULT_PLAYER_NAME,
    started: false,
    currentSceneId: "lab_intro",
    history: [],
    starter: null,
    lastUpdatedAt: null
  };
}

function loadSlot(slotId) {
  try {
    const raw = window.localStorage.getItem(`${SAVE_SLOT_PREFIX}-${slotId}`);
    if (!raw) {
      return createInitialState();
    }
    return normalizeState(JSON.parse(raw));
  } catch (error) {
    console.warn("Failed to load slot", slotId, error);
    return createInitialState();
  }
}

function saveSlot(slotId, data) {
  const payload = { ...data, lastUpdatedAt: Date.now() };
  window.localStorage.setItem(`${SAVE_SLOT_PREFIX}-${slotId}`, JSON.stringify(payload));
}

function clearSlot(slotId) {
  window.localStorage.removeItem(`${SAVE_SLOT_PREFIX}-${slotId}`);
}

function normalizeState(saved) {
  const fresh = createInitialState();
  if (!saved || typeof saved !== "object") {
    return fresh;
  }

  const history = Array.isArray(saved.history)
    ? saved.history
        .filter((entry) => entry && typeof entry === "object")
        .map((entry) => ({
          chapter: typeof entry.chapter === "string" ? entry.chapter : "Chapter 1",
          title: typeof entry.title === "string" ? entry.title : "Professor Alder's Lab",
          label: typeof entry.label === "string" ? entry.label : "",
          summary: typeof entry.summary === "string" ? entry.summary : ""
        }))
    : [];

  const starterId = typeof saved.starter?.id === "string" ? saved.starter.id : null;

  return {
    playerName:
      typeof saved.playerName === "string" && saved.playerName.trim()
        ? saved.playerName.trim().slice(0, 18)
        : DEFAULT_PLAYER_NAME,
    started: Boolean(saved.started),
    currentSceneId:
      typeof saved.currentSceneId === "string" ? saved.currentSceneId : fresh.currentSceneId,
    history,
    starter: starterId && STARTERS[starterId] ? STARTERS[starterId] : null,
    lastUpdatedAt: Number(saved.lastUpdatedAt) || null
  };
}

let activeSlot = Number(window.localStorage.getItem(ACTIVE_SLOT_KEY)) || 1;
let state = loadSlot(activeSlot);
let activeView = "start";
let lastSceneId = null;
let cutsceneTimer = null;

function setActiveSlot(slotId) {
  activeSlot = slotId;
  window.localStorage.setItem(ACTIVE_SLOT_KEY, String(slotId));
  state = loadSlot(slotId);
  lastSceneId = null;
}

function saveState() {
  saveSlot(activeSlot, state);
}

function formatText(text, snapshot = state) {
  const replacements = {
    player: snapshot.playerName || DEFAULT_PLAYER_NAME,
    starter: snapshot.starter ? snapshot.starter.name : "starter"
  };

  return String(text).replace(/\{(\w+)\}/g, (match, key) => {
    return Object.prototype.hasOwnProperty.call(replacements, key) ? replacements[key] : match;
  });
}

function getChoiceCount(snapshot = state) {
  return snapshot.history.length;
}

function getChoiceCountLabel(count) {
  return count === 1 ? "1 choice logged" : `${count} choices logged`;
}

function addHistory(scene, option) {
  state.history.push({
    chapter: scene.chapterLabel,
    title: scene.title,
    label: option.label,
    summary: formatText(option.summary || option.label)
  });
}

function getScene(snapshot = state) {
  return buildScene(snapshot.currentSceneId, snapshot);
}

function buildScene(sceneId, snapshot) {
  switch (sceneId) {
    case "lab_intro":
      return buildLabIntro(snapshot);
    case "lab_exit":
      return buildLabExit(snapshot);
    case "route1_encounter":
      return buildRouteEncounter(snapshot);
    case "route1_observe":
      return buildRouteObserve(snapshot);
    case "route1_callout":
      return buildRouteCallout(snapshot);
    case "route1_precise":
      return buildRoutePrecise(snapshot);
    case "route1_ask":
      return buildRouteAsk(snapshot);
    case "route1_fork":
      return buildRouteFork(snapshot);
    default:
      return buildLabIntro(snapshot);
  }
}

function buildLabIntro(snapshot) {
  return {
    id: "lab_intro",
    seasonLabel: "Season 1",
    chapterLabel: "Chapter 1",
    title: "Professor Alder's Lab",
    lead:
      "The Kalos-style lab is bright and calm, filled with glass cases, humming machines, and regional maps. Professor Alder turns and waits for your decision.",
    reviewLead:
      "This is the opening of your season. Your starter choice sets the tone for every future recap.",
    dialogue: [
      {
        speaker: "Professor Alder",
        text:
          "Most trainers rush. You do not strike me as one of them. Choose the partner that fits how you move through the world."
      },
      {
        speaker: "Narrator",
        text:
          "Three Pokeballs click open at once, each Pokemon watching you without fear."
      }
    ],
    keyPoint: "Your first partner shapes how the whole journey feels.",
    options: Object.values(STARTERS).map((starter) => ({
      label: `${starter.icon} ${starter.name}`,
      description: starter.vibe,
      summary: `You chose ${starter.name} as your first partner.`,
      next: "lab_exit",
      effect(currentState) {
        currentState.starter = starter;
        currentState.started = true;
      }
    }))
  };
}

function buildLabExit(snapshot) {
  return {
    id: "lab_exit",
    seasonLabel: "Season 1",
    chapterLabel: "Chapter 1",
    title: "You Exited the Lab",
    lead:
      "You step outside with {starter} at your side. The breeze is light, the road is quiet, and the first route opens ahead.",
    reviewLead:
      "Your recap now remembers your starter choice. The next steps will build on how you responded to the first mystery.",
    dialogue: [
      {
        speaker: "Narrator",
        text:
          "The path feels like the Kalos routes you have seen in the anime: open, bright, and just a little too calm."
      },
      {
        speaker: "Ash",
        text:
          "Hey! That starter looks ready. I am Ash. If something weird is happening out here, I want in."
      },
      {
        speaker: "Serena",
        text:
          "You are leaving already? Good. We should keep moving while the route is still quiet."
      },
      {
        speaker: "Narrator",
        text:
          "Serena watches {player} a beat longer than she needs to, then quickly looks away."
      }
    ],
    keyPoint: "The first route is calm, but the signals ahead are not.",
    options: [
      {
        label: "Head toward Route 1",
        description: "Investigate the first unusual energy reading outside the lab.",
        summary: "You left the lab and moved toward Route 1.",
        next: "route1_encounter"
      },
      {
        label: "Ask Professor Alder about the signal",
        description: "Get context before stepping into the route.",
        summary: "You asked Alder for more context about the unusual signal.",
        next: "route1_encounter",
        effect(currentState) {
          currentState.history.push({
            chapter: "Chapter 1",
            title: "Lab Notes",
            label: "Asked Alder",
            summary:
              "Professor Alder warned that wild Pokemon had been behaving strangely near Route 1."
          });
        }
      }
    ]
  };
}

function buildRouteEncounter() {
  return {
    id: "route1_encounter",
    seasonLabel: "Season 1",
    chapterLabel: "Chapter 1",
    title: "Route 1 Pulse",
    lead:
      "A Rattata jumps out, eyes faintly glowing. It feels aggressive in a way that does not match the route.",
    reviewLead:
      "You stepped into Route 1 and found the first sign that something external is pushing Pokemon.",
    dialogue: [
      {
        speaker: "Professor Alder",
        text:
          "That is new. We have had reports, but seeing it is different. Stay sharp."
      }
    ],
    keyPoint: "This is not a normal wild battle.",
    options: [
      {
        label: "Observe first",
        description: "Scan the behavior before attacking.",
        summary: "You chose to observe the altered Rattata before acting.",
        next: "route1_observe"
      },
      {
        label: "Direct attack",
        description: "Hit fast and end the threat.",
        summary: "You moved to end the battle quickly.",
        next: "route1_precise",
        effect(currentState) {
          currentState.history.push({
            chapter: "Chapter 1",
            title: "Route 1",
            label: "Attacked quickly",
            summary: "You did not wait for the Rattata to escalate."
          });
        }
      }
    ]
  };
}

function buildRouteObserve() {
  return {
    id: "route1_observe",
    seasonLabel: "Season 1",
    chapterLabel: "Chapter 1",
    title: "Observation",
    lead:
      "Your device confirms an external interference signature. The Rattata reacts to a signal you cannot see.",
    reviewLead:
      "You chose patience and discovered that the Rattata is being pushed, not choosing to attack.",
    dialogue: [
      {
        speaker: "Professor Alder",
        text:
          "Good. That Pokemon is being pushed. If you can break the interference, the whole route changes."
      }
    ],
    keyPoint: "You might disrupt the source instead of fighting the Pokemon.",
    options: [
      {
        label: "Call out calmly",
        description: "Try to break the effect without attacking.",
        summary: "You tried to reach the Rattata without fighting it.",
        next: "route1_callout"
      },
      {
        label: "Precise Vine Whip",
        description: "Strike near the signal source instead of the Pokemon.",
        summary: "You aimed {starter}'s attack at the interference rather than the Pokemon.",
        next: "route1_precise"
      }
    ]
  };
}

function buildRouteCallout() {
  return {
    id: "route1_callout",
    seasonLabel: "Season 1",
    chapterLabel: "Chapter 1",
    title: "Call Out",
    lead:
      "The Rattata flinches. The interference spikes. Words are not enough on their own.",
    reviewLead:
      "You tried to calm the Rattata, but the signal pushed back.",
    dialogue: [
      {
        speaker: "Professor Alder",
        text:
          "There it is. Something is amplifying it. You will have to disrupt the source."
      }
    ],
    keyPoint: "You need a precise strike to break the signal.",
    options: [
      {
        label: "Precise Vine Whip",
        description: "Cut the interference without hurting the Pokemon.",
        summary: "You committed to a precise strike on the interference.",
        next: "route1_precise"
      }
    ]
  };
}

function buildRoutePrecise() {
  return {
    id: "route1_precise",
    seasonLabel: "Season 1",
    chapterLabel: "Chapter 1",
    title: "Interference Break",
    lead:
      "The glow shatters and the Rattata steadies. The route breathes again, but the mystery deepens.",
    reviewLead:
      "You disrupted the interference and proved the problem is external.",
    dialogue: [
      {
        speaker: "Professor Alder",
        text:
          "You did not just win. You understood. That confirms it: something is affecting wild Pokemon."
      }
    ],
    keyPoint: "A larger network is behind this.",
    options: [
      {
        label: "Ask Alder what this means",
        description: "Learn more before moving on.",
        summary: "You asked Alder what the interference meant.",
        next: "route1_ask"
      },
      {
        label: "Track the signal deeper",
        description: "Follow the faint residual signal off the path.",
        summary: "You followed the fading signal into the trees.",
        next: "route1_fork"
      }
    ]
  };
}

function buildRouteAsk() {
  return {
    id: "route1_ask",
    seasonLabel: "Season 1",
    chapterLabel: "Chapter 1",
    title: "Prototype Signal Tracker",
    lead:
      "Alder confirms the pattern and hands you a prototype tracker. The route splits ahead.",
    reviewLead:
      "You learned the signal is part of a larger system. The tracker can follow it.",
    dialogue: [
      {
        speaker: "Professor Alder",
        text:
          "This is not a one-off. Use the tracker, and do not ignore what it shows."
      }
    ],
    keyPoint: "The next direction decides how fast you confront the source.",
    options: [
      {
        label: "Forest path",
        description: "Stronger signal, fewer trainers.",
        summary: "You chose the forest path to chase the stronger signal.",
        next: "route1_fork"
      },
      {
        label: "Open road",
        description: "Safer route, weaker signal.",
        summary: "You chose the open road to prepare before going deeper.",
        next: "route1_fork"
      }
    ]
  };
}

function buildRouteFork() {
  return {
    id: "route1_fork",
    seasonLabel: "Season 1",
    chapterLabel: "Chapter 1",
    title: "Route 1 Split",
    lead:
      "The tracker pulses toward the trees. The road stays bright. Ash is ready either way, Serena watches {player} more than the map.",
    reviewLead:
      "The route opened, and the team started to form.",
    dialogue: [
      {
        speaker: "Ash",
        text:
          "If we are going to do this, we should move fast."
      },
      {
        speaker: "Serena",
        text:
          "We should not rush, but we should not wait too long either."
      },
      {
        speaker: "Narrator",
        text:
          "When {player} speaks, Serena listens first, then smiles like she meant to hide it."
      }
    ],
    keyPoint: "Chapter 1 is almost complete. The next choice pushes the story into Chapter 2.",
    options: [
      {
        label: "Follow the forest signal",
        description: "Trigger the next chapter arc.",
        summary: "You chose to follow the forest signal and push into the mystery.",
        next: "route1_fork",
        effect(currentState) {
          currentState.history.push({
            chapter: "Chapter 2",
            title: "The Hidden Network",
            label: "Chapter queued",
            summary: "Chapter 2 will open after the next scene update."
          });
        }
      },
      {
        label: "Pause and regroup",
        description: "Check in with Ash and Serena before moving on.",
        summary: "You regrouped before stepping into the next chapter.",
        next: "route1_fork"
      }
    ]
  };
}

function render() {
  if (activeView === "game" && !state.started) {
    activeView = "start";
  }

  renderStartScreen();
  renderGlobalButtons();

  if (activeView === "game" && state.started) {
    elements.startScreen.classList.add("hidden");
    elements.gameScreen.classList.remove("hidden");
    renderScene();
  } else {
    elements.startScreen.classList.remove("hidden");
    elements.gameScreen.classList.add("hidden");
  }
}

function renderGlobalButtons() {
  const hasSave = state.started;
  elements.homeBtn.disabled = !hasSave;
  elements.restartBtn.disabled = !hasSave;
}

function renderStartScreen() {
  const slots = Array.from({ length: SAVE_SLOT_COUNT }, (_, index) => {
    const slotId = index + 1;
    return { id: slotId, data: loadSlot(slotId) };
  });

  elements.slotGrid.innerHTML = slots
    .map((slot) => renderSlotCard(slot))
    .join("");

  elements.slotGrid.querySelectorAll(".slot-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const slotId = Number(button.dataset.slotId);
      setActiveSlot(slotId);
      render();
    });
  });

  const hasSave = state.started;
  const scene = hasSave ? getScene(state) : buildLabIntro(state);
  const canStart = Boolean(activeSlot);

  elements.startBtn.disabled = !canStart;
  elements.resumeBtn.disabled = !hasSave;
  elements.resumeBtn.classList.toggle("hidden", !hasSave);
  elements.resumePanel.classList.toggle("hidden", !hasSave);
  elements.resumeSummary.textContent = hasSave ? getResumeSummary(scene) : "";
  elements.playerName.value = hasSave ? state.playerName : elements.playerName.value;

  elements.seasonBadge.textContent = "Season 1";
  elements.chapterBadge.textContent = hasSave ? scene.chapterLabel : "Chapter 1";
  elements.routeBadge.textContent = getChoiceCountLabel(getChoiceCount(state));
}

function renderSlotCard(slot) {
  const isSelected = slot.id === activeSlot;
  const isOccupied = slot.data.started;
  const label = `Slot ${slot.id}`;
  const stateLabel = isOccupied ? "In Progress" : "Empty";
  const summary = isOccupied
    ? getResumeSummary(getScene(slot.data))
    : "Ready for a new journey in the lab.";

  return `
    <button class="slot-btn ${isSelected ? "selected" : ""} ${isOccupied ? "occupied" : "empty"}" type="button" data-slot-id="${slot.id}">
      <span class="slot-label">${label}</span>
      <span class="slot-state">${stateLabel}</span>
      <span class="slot-summary">${summary}</span>
    </button>
  `;
}

function renderScene() {
  const scene = getScene(state);
  const choiceCount = getChoiceCount(state);

  elements.seasonBadge.textContent = scene.seasonLabel;
  elements.chapterBadge.textContent = scene.chapterLabel;
  elements.routeBadge.textContent = getChoiceCountLabel(choiceCount);
  elements.sceneMeta.textContent = `${scene.seasonLabel} · ${scene.chapterLabel}`;
  elements.sceneTitle.textContent = scene.title;
  elements.sceneLead.textContent = formatText(scene.lead);
  elements.reviewTag.textContent = choiceCount === 0 ? "Fresh Start" : `${choiceCount} Choices Recorded`;
  elements.reviewLead.textContent = formatText(scene.reviewLead);
  elements.keyPoint.textContent = formatText(scene.keyPoint);
  elements.optionsTag.textContent = "Choose 1";

  renderReviewList(scene);
  renderDialogueList(scene);
  renderOptions(scene);
  renderSidebar(scene);
  playCutsceneIfNeeded(scene);
}

function renderReviewList(scene) {
  const fragments = [];

  if (state.history.length === 0) {
    fragments.push({
      step: "Chapter 1",
      text: "No choices logged yet. The lab scene is waiting."
    });
  } else {
    state.history.forEach((entry, index) => {
      fragments.push({
        step: `${entry.chapter} · Step ${index + 1}`,
        text: entry.summary
      });
    });
  }

  elements.reviewList.innerHTML = fragments
    .map(
      (entry) => `
        <li>
          <span class="review-step">${entry.step}</span>
          <span>${entry.text}</span>
        </li>
      `
    )
    .join("");
}

function renderDialogueList(scene) {
  elements.dialogueList.innerHTML = scene.dialogue
    .map(
      (line) => `
        <article class="dialogue-item">
          <p class="dialogue-speaker">${line.speaker}</p>
          <p>${formatText(line.text)}</p>
        </article>
      `
    )
    .join("");
}

function renderOptions(scene) {
  elements.optionsList.innerHTML = "";

  scene.options.forEach((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option-btn";

    const title = document.createElement("span");
    title.className = "option-title";
    title.textContent = formatText(option.label);

    const description = document.createElement("span");
    description.className = "option-note";
    description.textContent = formatText(option.description || "");

    button.append(title, description);
    button.addEventListener("click", () => handleOptionSelection(scene, option));
    elements.optionsList.appendChild(button);
  });
}

function renderSidebar(scene) {
  const starter = state.starter;

  elements.routeSummary.textContent =
    state.history.length === 0
      ? "Choose your starter in the lab to begin the running recap."
      : `${state.playerName}'s journey is building in Season 1: ${scene.chapterLabel}.`;

  elements.choiceTrail.innerHTML =
    state.history.length === 0
      ? `
          <li>
            <span class="review-step">Waiting</span>
            <span>The lab decision will appear here after your first choice.</span>
          </li>
        `
      : state.history
          .map(
            (entry) => `
              <li>
                <span class="review-step">${entry.chapter}</span>
                <span>${entry.label}</span>
              </li>
            `
          )
          .join("");

  elements.partySummary.textContent = starter
    ? `Current partner: ${starter.name}.`
    : "Starter not chosen yet.";
  elements.partyList.innerHTML = starter
    ? `
        <li>
          <span class="companion-name">${starter.icon} ${starter.name}</span>
          <span class="companion-status">${starter.vibe}</span>
        </li>
      `
    : "";

  elements.threadSummary.textContent = "Chapter 1 is active. Chapter 2 will unlock after the route split.";
  elements.endingCards.innerHTML = "";

  elements.saveSummary.textContent = `Active slot: ${activeSlot}. Resume will reopen ${scene.chapterLabel}: ${scene.title}.`;
}

function playCutsceneIfNeeded(scene) {
  if (lastSceneId === scene.id) {
    return;
  }

  lastSceneId = scene.id;
  if (cutsceneTimer) {
    window.clearTimeout(cutsceneTimer);
  }

  elements.cutsceneMeta.textContent = `${scene.seasonLabel} · ${scene.chapterLabel}`;
  elements.cutsceneTitle.textContent = scene.title;
  elements.cutsceneLead.textContent = formatText(scene.lead);
  elements.cutsceneOverlay.classList.add("visible");
  elements.cutsceneOverlay.setAttribute("aria-hidden", "false");

  cutsceneTimer = window.setTimeout(() => {
    elements.cutsceneOverlay.classList.remove("visible");
    elements.cutsceneOverlay.setAttribute("aria-hidden", "true");
  }, CUTSCENE_DURATION_MS);
}

function getResumeSummary(scene) {
  const latestBeat = state.history[state.history.length - 1]?.summary;

  if (!latestBeat) {
    return `${state.playerName} · ${scene.chapterLabel}: ${scene.title}. The first decision is ready.`;
  }

  return `${state.playerName} · ${scene.chapterLabel}: ${scene.title}. Last review: ${latestBeat}`;
}

function handleOptionSelection(scene, option) {
  if (typeof option.effect === "function") {
    option.effect(state);
  }

  addHistory(scene, option);
  state.started = true;
  state.currentSceneId = option.next;
  saveState();
  activeView = "game";
  render();
}

function startJourney(event) {
  event.preventDefault();

  if (!activeSlot) {
    return;
  }

  if (state.started && !window.confirm("Start a new journey and overwrite this slot?")) {
    return;
  }

  const nextState = createInitialState();
  const name = elements.playerName.value.trim();

  nextState.playerName = name ? name.slice(0, 18) : DEFAULT_PLAYER_NAME;
  nextState.started = true;
  nextState.currentSceneId = "lab_intro";

  state = nextState;
  saveState();
  activeView = "game";
  render();
}

function resumeJourney() {
  if (!state.started) {
    return;
  }

  activeView = "game";
  render();
}

function goHome() {
  if (!state.started) {
    return;
  }

  activeView = "start";
  render();
}

function restartJourney() {
  if (!state.started) {
    return;
  }

  if (!window.confirm("Clear this slot and return to the start screen?")) {
    return;
  }

  clearSlot(activeSlot);
  state = createInitialState();
  activeView = "start";
  render();
}

elements.setupForm.addEventListener("submit", startJourney);
elements.resumeBtn.addEventListener("click", resumeJourney);
elements.homeBtn.addEventListener("click", goHome);
elements.restartBtn.addEventListener("click", restartJourney);
elements.sidebarHomeBtn.addEventListener("click", goHome);
elements.sidebarRestartBtn.addEventListener("click", restartJourney);

render();
