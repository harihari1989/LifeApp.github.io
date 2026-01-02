const mealIdeas = [
  {
    name: "Sunny hummus toast",
    energy: "low",
    time: 10,
    ingredients: ["bread", "hummus", "cucumber", "olive oil"],
    steps: ["Toast bread.", "Spread hummus.", "Top with sliced cucumber + oil."],
  },
  {
    name: "Warm lentil bowl",
    energy: "medium",
    time: 20,
    ingredients: ["canned lentils", "spinach", "garlic", "lemon"],
    steps: ["Warm lentils + garlic in a pan.", "Stir in spinach.", "Finish with lemon."],
  },
  {
    name: "Sheet-pan veggie wrap",
    energy: "high",
    time: 30,
    ingredients: ["mixed veggies", "olive oil", "tortillas", "yogurt"],
    steps: ["Roast veggies with oil + salt.", "Warm tortillas.", "Wrap with yogurt."],
  },
  {
    name: "Peanut noodles",
    energy: "medium",
    time: 20,
    ingredients: ["noodles", "peanut butter", "soy sauce", "lime"],
    steps: ["Boil noodles.", "Mix sauce ingredients.", "Toss together."],
  },
  {
    name: "Yogurt + fruit bowl",
    energy: "low",
    time: 10,
    ingredients: ["yogurt", "fruit", "nuts", "honey"],
    steps: ["Spoon yogurt into a bowl.", "Top with fruit + nuts."],
  },
  {
    name: "Chickpea scramble",
    energy: "high",
    time: 30,
    ingredients: ["chickpeas", "onion", "turmeric", "spinach"],
    steps: ["Saute onion.", "Mash chickpeas with turmeric.", "Stir in spinach."],
  },
];

const prompts = [
  "Ask for help: 'Can we make tonight super simple?'",
  "Share gratitude: 'Thanks for checking in, it really helps.'",
  "Boundary practice: 'I need a little quiet time to reset.'",
  "Request clarity: 'Can we decide one thing at a time?'",
  "Self-compassion: 'I'm doing my best with my energy today.'",
  "Connection: 'Want to share a quick 5-minute catch-up?'",
];

const gentlePrompts = [
  "Low-pressure ask: 'Can I get back to you after a short break?'",
  "Soft boundary: 'I want to help, but I need to keep this simple today.'",
  "Quiet check-in: 'Thinking of you. No need to reply.'",
  "Tiny update: 'I did one small step today. Next is one more.'",
  "Energy honest: 'I'm low on words, but I care about this.'",
];

const protocolSteps = [
  { label: "Water first", detail: "Drink a full glass.", seconds: 30 },
  {
    label: "Pick 1 no-cook fuel",
    detail: "Fruit + nuts, yogurt + granola, or peanut butter toast.",
    seconds: 30,
  },
  { label: "Make it ugly on purpose", detail: "Just assemble.", seconds: 60 },
  { label: "Eat 5 bites only", detail: "Stop after 5 if you want.", seconds: 30 },
  {
    label: "Win statement",
    detail: "\"I fed myself. That's the job.\"",
    seconds: 10,
  },
];

const DEFAULT_TODOS = [
  "Get Unstuck protocol (3 min) if blocked",
  "1-1-1 plate: protein + carb + color",
  "Restock one zero-friction food",
  "No-shame review",
  "1-minute communication rep",
];

const reviewFixes = {
  "Too many choices": "Fix: use the 1-1-1 plate and stop there.",
  "Kitchen felt messy": "Fix: clear one surface and assemble there.",
  "I waited too long (hangry/foggy)":
    "Fix: set a water + 5-bite alarm earlier.",
  "I expected a perfect meal": "Fix: ugly is allowed, done is the job.",
};

const mealButton = document.getElementById("meal-button");
const mealResult = document.getElementById("meal-result");
const energySelect = document.getElementById("energy");
const timeSelect = document.getElementById("time");
const promptText = document.getElementById("prompt-text");
const randomPromptButton = document.getElementById("random-prompt");
const buildScriptButton = document.getElementById("build-script");
const scriptOutput = document.getElementById("script-output");
const energySlider = document.getElementById("energy-slider");
const energyValue = document.getElementById("energy-value");
const saveCheckinButton = document.getElementById("save-checkin");
const checkinNote = document.getElementById("checkin-note");
const spark = document.getElementById("spark");
const sparkLabel = document.getElementById("spark-label");
const startResetButton = document.getElementById("start-reset");
const resetCount = document.getElementById("reset-count");
const microSteps = document.getElementById("micro-steps");
const todoInput = document.getElementById("todo-input");
const addTodoButton = document.getElementById("add-todo");
const todoList = document.getElementById("todo-list");
const todoProgress = document.getElementById("todo-progress");
const todoNext = document.getElementById("todo-next");
const clearCompletedButton = document.getElementById("clear-completed");
const resetTodosButton = document.getElementById("reset-todos");
const protocolTimer = document.getElementById("protocol-timer");
const protocolStatus = document.getElementById("protocol-status");
const protocolList = document.getElementById("protocol-list");
const protocolStartButton = document.getElementById("protocol-start");
const protocolResetButton = document.getElementById("protocol-reset");
const buildPlateButton = document.getElementById("build-plate");
const plateOutput = document.getElementById("plate-output");
const proteinSelect = document.getElementById("protein");
const carbSelect = document.getElementById("carb");
const colorSelect = document.getElementById("color");
const saveReviewButton = document.getElementById("save-review");
const reviewOutput = document.getElementById("review-output");
const hardReason = document.getElementById("hard-reason");
const gentlePromptText = document.getElementById("gentle-prompt");
const gentlePromptButton = document.getElementById("gentle-prompt-button");
const repChoice = document.getElementById("rep-choice");
const repButton = document.getElementById("mark-rep");
const repNote = document.getElementById("rep-note");
const tabButtons = document.querySelectorAll(".tab-button");
const tabPanels = document.querySelectorAll(".tab-panel");

const STORAGE_KEY = "lifeapp-checkins";
const STEPS_KEY = "lifeapp-steps";
const TODO_KEY = "lifeapp-todos";
const REVIEW_KEY = "lifeapp-review";
const REP_KEY = "lifeapp-rep";
let resetInterval = null;
let protocolInterval = null;
let protocolIndex = 0;
let protocolStepRemaining = protocolSteps[0].seconds;
let protocolTotalRemaining = 0;
let protocolListItems = [];

const getTodayKey = () => new Date().toISOString().slice(0, 10);

const formatTime = (totalSeconds) => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
};

const loadCheckins = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    return [];
  }
};

const saveCheckins = (checkins) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(checkins));
};

const renderSpark = () => {
  spark.innerHTML = "";
  const checkins = loadCheckins().slice(-7);
  if (checkins.length === 0) {
    sparkLabel.textContent = "No entries yet.";
    return;
  }
  sparkLabel.textContent = "Energy trend";
  checkins.forEach((entry) => {
    const bar = document.createElement("div");
    bar.className = "spark-bar";
    bar.style.height = `${entry.energy * 18}px`;
    bar.title = `${entry.date} · ${entry.mood}`;
    spark.appendChild(bar);
  });
};

const pickMealIdea = () => {
  const energy = energySelect.value;
  const time = Number(timeSelect.value);
  const ideas = mealIdeas.filter(
    (idea) => idea.energy === energy && idea.time <= time
  );
  const choices = ideas.length ? ideas : mealIdeas;
  const pick = choices[Math.floor(Math.random() * choices.length)];

  mealResult.innerHTML = `
    <h3>${pick.name}</h3>
    <p><strong>Ingredients:</strong> ${pick.ingredients.join(", ")}</p>
    <p><strong>Steps:</strong> ${pick.steps.join(" ")}</p>
  `;
};

const pickPrompt = () => {
  const pick = prompts[Math.floor(Math.random() * prompts.length)];
  promptText.textContent = pick;
};

const pickGentlePrompt = () => {
  const pick = gentlePrompts[Math.floor(Math.random() * gentlePrompts.length)];
  gentlePromptText.textContent = pick;
};

const buildScript = () => {
  const feel = document.getElementById("feel").value.trim();
  const when = document.getElementById("when").value.trim();
  const need = document.getElementById("need").value.trim();

  if (!feel || !when || !need) {
    scriptOutput.textContent = "Fill all three fields to build a sentence.";
    return;
  }

  scriptOutput.textContent = `I feel ${feel} when ${when}. I need ${need}.`;
};

const updateEnergyValue = () => {
  energyValue.textContent = energySlider.value;
};

const saveCheckin = () => {
  const checkins = loadCheckins();
  const today = getTodayKey();
  const mood = document.getElementById("mood").value;
  const entry = {
    date: today,
    energy: Number(energySlider.value),
    mood,
  };

  const existingIndex = checkins.findIndex((item) => item.date === today);
  if (existingIndex >= 0) {
    checkins[existingIndex] = entry;
  } else {
    checkins.push(entry);
  }

  saveCheckins(checkins);
  renderSpark();
  checkinNote.textContent = "Saved. Proud of you for checking in.";
};

const startReset = () => {
  if (resetInterval) {
    return;
  }

  let timeLeft = 60;
  resetCount.textContent = timeLeft;
  startResetButton.disabled = true;

  resetInterval = setInterval(() => {
    timeLeft -= 1;
    resetCount.textContent = timeLeft;
    if (timeLeft <= 0) {
      clearInterval(resetInterval);
      resetInterval = null;
      resetCount.textContent = "0";
      startResetButton.disabled = false;
    }
  }, 1000);
};

const totalProtocolSeconds = () =>
  protocolSteps.reduce((total, step) => total + step.seconds, 0);

const updateProtocolUI = () => {
  const step = protocolSteps[protocolIndex];
  protocolTimer.textContent = formatTime(protocolTotalRemaining);
  protocolStatus.textContent = `Step ${protocolIndex + 1} of ${
    protocolSteps.length
  }: ${step.label}. ${step.detail}`;
  protocolListItems.forEach((item, index) => {
    item.classList.toggle("active", index === protocolIndex);
  });
};

const resetProtocol = () => {
  if (protocolInterval) {
    clearInterval(protocolInterval);
    protocolInterval = null;
  }
  protocolIndex = 0;
  protocolStepRemaining = protocolSteps[0].seconds;
  protocolTotalRemaining = totalProtocolSeconds();
  protocolStartButton.disabled = false;
  updateProtocolUI();
};

const finishProtocol = () => {
  if (protocolInterval) {
    clearInterval(protocolInterval);
    protocolInterval = null;
  }
  protocolTimer.textContent = "0:00";
  protocolStatus.textContent =
    'Protocol complete. Win statement: "I fed myself. That\'s the job."';
  protocolStartButton.disabled = false;
  protocolListItems.forEach((item) => item.classList.remove("active"));
};

const startProtocol = () => {
  if (protocolInterval) {
    return;
  }
  if (protocolIndex >= protocolSteps.length || protocolTotalRemaining <= 0) {
    resetProtocol();
  }
  protocolStartButton.disabled = true;
  updateProtocolUI();

  protocolInterval = setInterval(() => {
    protocolStepRemaining -= 1;
    protocolTotalRemaining -= 1;

    if (protocolStepRemaining <= 0) {
      protocolIndex += 1;
      if (protocolIndex >= protocolSteps.length) {
        finishProtocol();
        return;
      }
      protocolStepRemaining = protocolSteps[protocolIndex].seconds;
    }

    updateProtocolUI();
  }, 1000);
};

const loadTodos = () => {
  try {
    return JSON.parse(localStorage.getItem(TODO_KEY)) || {};
  } catch (error) {
    return {};
  }
};

const saveTodos = (todos) => {
  localStorage.setItem(TODO_KEY, JSON.stringify(todos));
};

const ensureTodayTodos = () => {
  const todos = loadTodos();
  const today = getTodayKey();
  if (!todos[today]) {
    todos[today] = DEFAULT_TODOS.map((text, index) => ({
      id: `${today}-${index}`,
      text,
      done: false,
    }));
    saveTodos(todos);
  }
  return { todos, today, list: todos[today] };
};

const renderTodos = () => {
  const { list } = ensureTodayTodos();
  todoList.innerHTML = "";

  if (!list.length) {
    todoProgress.textContent = "0 of 0 done";
    todoNext.textContent = "Add a tiny task to start.";
    return;
  }

  const nextIndex = list.findIndex((item) => !item.done);
  list.forEach((item, index) => {
    const li = document.createElement("li");
    li.className = "todo-item";
    if (item.done) {
      li.classList.add("done");
    }
    if (index === nextIndex && !item.done) {
      li.classList.add("next");
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = item.done;
    checkbox.dataset.id = item.id;

    const label = document.createElement("span");
    label.textContent = item.text;

    li.appendChild(checkbox);
    li.appendChild(label);
    todoList.appendChild(li);
  });

  const doneCount = list.filter((item) => item.done).length;
  todoProgress.textContent = `${doneCount} of ${list.length} done`;
  if (nextIndex === -1) {
    todoNext.textContent = "All done. Rest counts too.";
  } else {
    todoNext.textContent = `Next tiny step: ${list[nextIndex].text}`;
  }
};

const addTodo = () => {
  const text = todoInput.value.trim();
  if (!text) {
    return;
  }
  const { todos, today, list } = ensureTodayTodos();
  list.push({
    id: `${today}-${Date.now()}`,
    text,
    done: false,
  });
  todos[today] = list;
  saveTodos(todos);
  todoInput.value = "";
  renderTodos();
};

const toggleTodo = (event) => {
  if (event.target.tagName !== "INPUT") {
    return;
  }
  const { todos, today, list } = ensureTodayTodos();
  const item = list.find((entry) => entry.id === event.target.dataset.id);
  if (item) {
    item.done = event.target.checked;
    todos[today] = list;
    saveTodos(todos);
    renderTodos();
  }
};

const clearCompleted = () => {
  const { todos, today, list } = ensureTodayTodos();
  const remaining = list.filter((item) => !item.done);
  todos[today] = remaining;
  saveTodos(todos);
  renderTodos();
};

const resetTodos = () => {
  const todos = loadTodos();
  const today = getTodayKey();
  todos[today] = DEFAULT_TODOS.map((text, index) => ({
    id: `${today}-${index}`,
    text,
    done: false,
  }));
  saveTodos(todos);
  renderTodos();
};

const buildPlate = () => {
  const protein = proteinSelect.value;
  const carb = carbSelect.value;
  const color = colorSelect.value;
  plateOutput.textContent = `Plate: ${protein} + ${carb} + ${color}. Warm or cold is fine.`;
};

const saveReview = () => {
  const reason = hardReason.value;
  const fix = reviewFixes[reason] || "Fix: keep it tiny and forgiving.";
  const entry = {
    date: getTodayKey(),
    reason,
    fix,
  };
  localStorage.setItem(REVIEW_KEY, JSON.stringify(entry));
  reviewOutput.textContent = `Saved. ${fix}`;
};

const syncReview = () => {
  try {
    const entry = JSON.parse(localStorage.getItem(REVIEW_KEY));
    if (entry && entry.date === getTodayKey()) {
      reviewOutput.textContent = `Saved earlier. ${entry.fix}`;
    }
  } catch (error) {
    reviewOutput.textContent = "";
  }
};

const loadRep = () => {
  try {
    return JSON.parse(localStorage.getItem(REP_KEY)) || {};
  } catch (error) {
    return {};
  }
};

const updateRepNote = () => {
  const reps = loadRep();
  const today = getTodayKey();
  if (reps[today]) {
    repNote.textContent = `Logged. Gentle win: ${reps[today].choice}.`;
  } else {
    repNote.textContent = "Not logged today yet.";
  }
};

const markRep = () => {
  const reps = loadRep();
  const today = getTodayKey();
  reps[today] = {
    choice: repChoice.value,
    time: new Date().toISOString(),
  };
  localStorage.setItem(REP_KEY, JSON.stringify(reps));
  updateRepNote();
};

const handleTabClick = (event) => {
  const button = event.currentTarget;
  const tabName = button.dataset.tab;
  tabButtons.forEach((tab) => {
    const isActive = tab === button;
    tab.classList.toggle("active", isActive);
    tab.setAttribute("aria-selected", isActive.toString());
  });
  tabPanels.forEach((panel) => {
    panel.classList.toggle("active", panel.id === `tab-${tabName}`);
  });
};

const loadSteps = () => {
  try {
    return JSON.parse(localStorage.getItem(STEPS_KEY)) || {};
  } catch (error) {
    return {};
  }
};

const saveSteps = (steps) => {
  localStorage.setItem(STEPS_KEY, JSON.stringify(steps));
};

const syncSteps = () => {
  const steps = loadSteps();
  const today = getTodayKey();
  const todaySteps = steps[today] || [];

  [...microSteps.querySelectorAll("input")].forEach((input) => {
    input.checked = todaySteps.includes(input.value);
  });
};

const updateSteps = (event) => {
  if (event.target.tagName !== "INPUT") {
    return;
  }

  const steps = loadSteps();
  const today = getTodayKey();
  const todaySteps = new Set(steps[today] || []);

  if (event.target.checked) {
    todaySteps.add(event.target.value);
  } else {
    todaySteps.delete(event.target.value);
  }

  steps[today] = [...todaySteps];
  saveSteps(steps);
};

const revealElements = () => {
  const elements = document.querySelectorAll("[data-reveal]");
  elements.forEach((el) => el.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  elements.forEach((el) => observer.observe(el));
};

mealButton.addEventListener("click", pickMealIdea);
randomPromptButton.addEventListener("click", pickPrompt);
buildScriptButton.addEventListener("click", buildScript);
energySlider.addEventListener("input", updateEnergyValue);
saveCheckinButton.addEventListener("click", saveCheckin);
startResetButton.addEventListener("click", startReset);
microSteps.addEventListener("change", updateSteps);
addTodoButton.addEventListener("click", addTodo);
todoInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    addTodo();
  }
});
todoList.addEventListener("change", toggleTodo);
clearCompletedButton.addEventListener("click", clearCompleted);
resetTodosButton.addEventListener("click", resetTodos);
protocolStartButton.addEventListener("click", startProtocol);
protocolResetButton.addEventListener("click", resetProtocol);
buildPlateButton.addEventListener("click", buildPlate);
saveReviewButton.addEventListener("click", saveReview);
gentlePromptButton.addEventListener("click", pickGentlePrompt);
repButton.addEventListener("click", markRep);
tabButtons.forEach((tab) => tab.addEventListener("click", handleTabClick));

updateEnergyValue();
renderSpark();
syncSteps();
revealElements();
protocolListItems = [...protocolList.querySelectorAll("li")];
protocolTotalRemaining = totalProtocolSeconds();
resetProtocol();
renderTodos();
syncReview();
updateRepNote();
pickGentlePrompt();

// Seed first prompt so the space feels alive.
pickPrompt();
