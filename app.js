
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
    $$(".tab").forEach(tab =>
      tab.classList.toggle("active", tab === button)
    );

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

function addBubble(message, who) {
  const bubble = document.createElement("div");

  bubble.className = "bubble " + who;
  bubble.textContent = message;

  $("#chatlog").appendChild(bubble);
  $("#chatlog").scrollTop = $("#chatlog").scrollHeight;

  return bubble;
}

/* Connexion à l'intelligence artificielle */

async function send(message) {
  message = message.trim();

  if (!message) return;

  addBubble(message, "user");
  $("#chatInput").value = "";

  const botBubble = addBubble("Bouloche réfléchit...", "bot");

  try {
    const response = await fetch(
      "https://bouloche-ia.debonnetlivia.workers.dev",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message:
            "Tu es Bouloche, un petit compagnon numérique gentil, drôle et encourageant. Tu réponds toujours en français, avec des phrases simples et adaptées à ton utilisateur. Son nom est " +
            settings.name +
            ". Voici son message : " +
            message
        })
      }
    );

    const data = await response.json();

    if (!response.ok || !data.reply) {
      throw new Error("Erreur de connexion avec Gemini");
    }

    botBubble.textContent = data.reply;

  } catch (error) {
    botBubble.textContent =
      "Oups ! Je n'arrive pas à me connecter. Réessaie dans un instant.";

    console.error(error);
  }

  $("#chatlog").scrollTop = $("#chatlog").scrollHeight;
}

/* Envoyer un message */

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
