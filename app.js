
const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);

const load = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

const save = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

let tasks = load("bouloche_tasks", []);
let notes = load("bouloche_notes", []);

let settings = load("bouloche_settings", {
  name: "Bouloche",
  fur: "#b99be9",
  eye: "#49365f",
  shape: "round",
  eyeCount: "2",
  furStyle: "soft",
  hornStyle: "small",
  accessory: "none"
});

/* Apparence du monstre */

function apply() {
  const monster = $("#monster");

  document.documentElement.style.setProperty("--fur", settings.fur);
  document.documentElement.style.setProperty("--eye", settings.eye);

  monster.classList.remove(
    "shape-tall",
    "shape-fluffy",
    "fur-fluffy",
    "fur-curly",
    "horns-big",
    "horns-none",
    "accessory-glasses",
    "accessory-bow",
    "accessory-hat",
    "accessory-flower"
  );

  if (settings.shape !== "round") {
    monster.classList.add("shape-" + settings.shape);
  }

  if (settings.furStyle !== "soft") {
    monster.classList.add("fur-" + settings.furStyle);
  }

  if (settings.hornStyle !== "small") {
    monster.classList.add("horns-" + settings.hornStyle);
  }

  if (settings.accessory !== "none") {
    monster.classList.add("accessory-" + settings.accessory);
  }

  /* Nombre d'yeux */

  const eyes = $("#monsterEyes");
  eyes.innerHTML = "";

  const count = Number(settings.eyeCount) || 2;

  for (let i = 0; i < count; i++) {
    eyes.appendChild(document.createElement("i"));
  }

  /* Nom */

  $("#brandName").textContent = settings.name;
  $("#petName").value = settings.name;
  $("#helloName").textContent = settings.name;

  /* Contrôles de l'atelier */

  $("#fur").value = settings.fur;
  $("#eye").value = settings.eye;
  $("#monsterShape").value = settings.shape;
  $("#eyeCount").value = settings.eyeCount;
  $("#furStyle").value = settings.furStyle;
  $("#hornStyle").value = settings.hornStyle;
  $("#accessory").value = settings.accessory;
}

/* Enregistrer l'apparence */

$("#saveLook").addEventListener("click", () => {
  settings = {
    name: $("#petName").value.trim() || "Bouloche",
    fur: $("#fur").value,
    eye: $("#eye").value,
    shape: $("#monsterShape").value,
    eyeCount: $("#eyeCount").value,
    furStyle: $("#furStyle").value,
    hornStyle: $("#hornStyle").value,
    accessory: $("#accessory").value
  };

  save("bouloche_settings", settings);
  apply();

  $("#moodLine").textContent = "J'adore mon nouveau look !";
});

/* Navigation */

$$(".tab").forEach(button => {
  button.addEventListener("click", () => {
    $$(".tab").forEach(tab => tab.classList.toggle("active", tab === button));

    $$(".panel").forEach(panel => {
      panel.classList.toggle("active", panel.id === button.dataset.tab);
    });
  });
});

$("#settingsBtn").addEventListener("click", () => {
  document.querySelector('[data-tab="look"]').click();
});

/* Tâches et notes */

function render(list, element, key) {
  element.innerHTML = "";

  list.forEach((value, index) => {
    const item = document.createElement("li");
    const span = document.createElement("span");
    const button = document.createElement("button");

    span.textContent = value;
    button.textContent = "Supprimer";

    button.addEventListener("click", () => {
      list.splice(index, 1);
      save(key, list);
      renderAll();
    });

    item.append(span, button);
    element.appendChild(item);
  });
}

function renderAll() {
  render(tasks, $("#taskList"), "bouloche_tasks");
  render(notes, $("#noteList"), "bouloche_notes");
}

$("#taskForm").addEventListener("submit", event => {
  event.preventDefault();

  const value = $("#taskInput").value.trim();

  if (value) {
    tasks.push(value);
    save("bouloche_tasks", tasks);
    renderAll();
    event.target.reset();
  }
});

$("#noteForm").addEventListener("submit", event => {
  event.preventDefault();

  const value = $("#noteInput").value.trim();

  if (value) {
    notes.push(value);
    save("bouloche_notes", notes);
    renderAll();
    event.target.reset();
  }
});

/* Discussion avec Bouloche */

function answer(message) {
  const text = message.toLowerCase();

  if (/bonjour|salut|coucou|hello/.test(text)) {
    return "Coucou ! Ça me fait plaisir de discuter avec toi. Qu'est-ce qu'on prépare aujourd'hui ?";
  }

  if (/journée|organis|planning|tâche/.test(text)) {
    return tasks.length
      ? "Voici ce que tu as noté : " + tasks.join(", ") + ". On peut choisir par quoi commencer !"
      : "On peut commencer par noter tes activités dans l'onglet « Mes tâches ».";
  }

  if (/idée|ennui|amus/.test(text)) {
    return "Et si tu choisissais une mini activité créative, un jeu de culture générale ou une petite balade avec quelqu'un de ta famille ?";
  }

  if (/école|devoir|révis/.test(text)) {
    return "Je peux t'aider à organiser tes révisions. Écris la matière et ce que tu dois étudier !";
  }

  if (/triathlon|vélo|course|natation|nage/.test(text)) {
    return "Tu peux noter tes entraînements et ton matériel dans tes tâches. Pense aussi à garder du temps pour récupérer !";
  }

  if (/merci/.test(text)) {
    return "Avec plaisir !";
  }

  if (/qui es-tu|ton nom/.test(text)) {
    return "Je suis " + settings.name + ", ton petit compagnon numérique !";
  }

  return "J'ai bien reçu ton message ! Pour le moment, je fonctionne avec des réponses programmées. Je ne suis pas encore relié à une vraie IA, mais je peux déjà t'aider avec tes notes, tes tâches et ton organisation.";
}

function addBubble(message, who) {
  const bubble = document.createElement("div");

  bubble.className = "bubble " + who;
  bubble.textContent = message;

  $("#chatlog").appendChild(bubble);
  $("#chatlog").scrollTop = $("#chatlog").scrollHeight;
}

function send(message) {
  message = message.trim();

  if (!message) return;

  addBubble(message, "user");
  $("#chatInput").value = "";

  setTimeout(() => {
    addBubble(answer(message), "bot");
  }, 250);
}

$("#chatForm").addEventListener("submit", event => {
  event.preventDefault();
  send($("#chatInput").value);
});

$$(".quick button").forEach(button => {
  button.addEventListener("click", () => {
    send(button.dataset.prompt);
  });
});

/* Démarrage */

apply();
renderAll();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
