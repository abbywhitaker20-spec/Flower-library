const form = document.getElementById("add-form");
const nameInput = document.getElementById("flower-name");
const scientificInput = document.getElementById("scientific-name");
const message = document.getElementById("form-message");
const submitButton = document.getElementById("submit-button");
const cancelButton = document.getElementById("cancel-edit");
const list = document.getElementById("flower-list");
const searchInput = document.getElementById("search");
const noMatches = document.getElementById("no-matches");

// Every optional field: where its value is stored, which input it comes
// from, and the label shown on the card. Order here is the order on the card.
const detailFields = [
  { key: "color", inputId: "color", label: "Color" },
  { key: "found", inputId: "found", label: "Where it can be found" },
  { key: "languageMeanings", inputId: "language-meanings", label: "Language meanings" },
  { key: "medicinal", inputId: "medicinal", label: "Medicinal purposes" },
  { key: "lore", inputId: "lore", label: "Folk and lore meanings" },
];

const STORAGE_KEY = "flowerLibrary.flowers";

// A short unique code that identifies one flower, so edits and deletes
// always find the right one no matter how the cards are filtered.
function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// Read saved flowers from this browser. Returns an empty list if nothing
// is saved yet, or if the saved data can't be read.
function loadFlowers() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];

    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item) => item && typeof item.name === "string" && item.name !== ""
    );
  } catch (error) {
    return [];
  }
}

// Write the flowers to this browser. Returns false if saving failed.
function saveFlowers() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(flowers));
    return true;
  } catch (error) {
    return false;
  }
}

const flowers = loadFlowers();

// Flowers saved before IDs existed get one now, and are saved again.
let addedIds = false;
for (const flower of flowers) {
  if (!flower.id) {
    flower.id = makeId();
    addedIds = true;
  }
}
if (addedIds) saveFlowers();

// The ID of the flower being edited, or null when the form is adding a new one.
let editingId = null;

// The ID of the flower whose card is asking "Delete this flower?", or null.
let confirmingId = null;

// True if the typed word appears in the name or in any other field,
// ignoring capital letters. An empty search matches every flower.
function matchesSearch(flower, query) {
  if (query === "") return true;

  const searchable = [flower.name, flower.scientificName];
  for (const field of detailFields) {
    searchable.push(flower[field.key]);
  }

  return searchable.some((text) => text && text.toLowerCase().includes(query));
}

// Build one small button for a card. The action and ID are stored on the
// button so the single click listener below knows what to do.
function makeButton(text, label, action, id, className) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = text;
  button.setAttribute("aria-label", label);
  button.dataset.action = action;
  button.dataset.id = id;
  return button;
}

function renderFlowers() {
  list.innerHTML = "";

  const typed = searchInput.value.trim();
  const query = typed.toLowerCase();
  const visible = flowers.filter((flower) => matchesSearch(flower, query));

  if (flowers.length > 0 && visible.length === 0) {
    noMatches.textContent =
      `No flowers match "${typed}". Try another word, or clear the search to see everything.`;
    noMatches.hidden = false;
  } else {
    noMatches.hidden = true;
  }

  for (const flower of visible) {
    const card = document.createElement("li");
    const classes = ["card"];
    if (flower.id === editingId) classes.push("editing");
    if (flower.id === confirmingId) classes.push("confirming");
    card.className = classes.join(" ");

    const title = document.createElement("h2");
    title.textContent = flower.name;
    card.appendChild(title);

    if (flower.scientificName) {
      const scientific = document.createElement("p");
      scientific.className = "scientific";
      scientific.textContent = flower.scientificName;
      card.appendChild(scientific);
    }

    const details = document.createElement("dl");
    for (const field of detailFields) {
      const value = flower[field.key];
      if (!value) continue; // leave empty fields off the card

      const term = document.createElement("dt");
      term.textContent = field.label;

      const description = document.createElement("dd");
      description.textContent = value;

      details.appendChild(term);
      details.appendChild(description);
    }
    if (details.children.length > 0) {
      card.appendChild(details);
    }

    const actions = document.createElement("div");
    actions.className = "card-actions";

    if (flower.id === confirmingId) {
      // This card is waiting for the answer to "Delete this flower?"
      const question = document.createElement("p");
      question.className = "confirm-text";
      question.textContent = "Delete this flower?";
      actions.appendChild(question);
      actions.appendChild(
        makeButton("Yes, delete", `Yes, delete ${flower.name}`, "confirm-delete", flower.id, "danger")
      );
      actions.appendChild(
        makeButton("Cancel", `Cancel deleting ${flower.name}`, "cancel-delete", flower.id, "secondary")
      );
    } else {
      actions.appendChild(makeButton("Edit", `Edit ${flower.name}`, "edit", flower.id, "secondary"));
      actions.appendChild(makeButton("Delete", `Delete ${flower.name}`, "delete", flower.id, "secondary"));
    }
    card.appendChild(actions);

    list.appendChild(card);
  }
}

// Put the form back to "add a new flower" mode.
function stopEditing() {
  editingId = null;
  form.reset();
  submitButton.textContent = "Add flower";
  cancelButton.hidden = true;
}

// Fill the form with one flower's details so they can be changed.
function startEditing(id) {
  const flower = flowers.find((item) => item.id === id);
  if (!flower) return;

  editingId = id;
  confirmingId = null;
  message.textContent = "";

  nameInput.value = flower.name;
  scientificInput.value = flower.scientificName || "";
  for (const field of detailFields) {
    document.getElementById(field.inputId).value = flower[field.key] || "";
  }

  submitButton.textContent = "Save changes";
  cancelButton.hidden = false;
  renderFlowers();

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  form.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  nameInput.focus({ preventScroll: true });
}

// Put keyboard focus back on a card button after the cards are redrawn.
function focusCardButton(action, id) {
  const button = list.querySelector(`button[data-action="${action}"][data-id="${id}"]`);
  if (button) button.focus();
}

// First click on Delete: make that card ask for confirmation.
// Only one card can ask at a time, because there is only one confirmingId.
function startConfirming(id) {
  confirmingId = id;
  renderFlowers();
  focusCardButton("cancel-delete", id);
}

function cancelConfirming(id) {
  confirmingId = null;
  renderFlowers();
  focusCardButton("delete", id);
}

// "Yes, delete": remove the flower, save, and redraw.
function deleteFlower(id) {
  const index = flowers.findIndex((item) => item.id === id);
  if (index === -1) return;

  flowers.splice(index, 1);
  confirmingId = null;

  // If that flower was open in the form, go back to adding a new one.
  if (editingId === id) {
    stopEditing();
    message.textContent = "";
  }

  renderFlowers();

  if (!saveFlowers()) {
    message.textContent =
      "Deleted, but this browser wouldn't save the change. The flower will come back after a refresh.";
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();

  if (name === "") {
    message.textContent = "Enter a flower name to add it.";
    nameInput.focus();
    return;
  }

  message.textContent = "";
  confirmingId = null;

  const values = {
    name,
    scientificName: scientificInput.value.trim(),
  };
  for (const field of detailFields) {
    values[field.key] = document.getElementById(field.inputId).value.trim();
  }

  const existing = editingId ? flowers.find((item) => item.id === editingId) : null;
  const wasEditing = existing !== null && existing !== undefined;

  if (wasEditing) {
    Object.assign(existing, values);
  } else {
    flowers.push({ id: makeId(), ...values });
    searchInput.value = ""; // so the new card is always visible
  }

  stopEditing();
  renderFlowers();

  if (!saveFlowers()) {
    message.textContent = wasEditing
      ? "Changes made, but this browser wouldn't save them. They will be gone after a refresh."
      : "Added, but this browser wouldn't save it. It will be gone after a refresh.";
  }

  nameInput.focus();
});

cancelButton.addEventListener("click", () => {
  stopEditing();
  message.textContent = "";
  renderFlowers();
  nameInput.focus();
});

// One listener for every card's buttons, since the cards are redrawn often.
list.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const action = button.dataset.action;
  const id = button.dataset.id;

  if (action === "edit") startEditing(id);
  if (action === "delete") startConfirming(id);
  if (action === "cancel-delete") cancelConfirming(id);
  if (action === "confirm-delete") deleteFlower(id);
});

searchInput.addEventListener("input", () => {
  confirmingId = null;
  renderFlowers();
});

// Show any flowers saved from earlier visits.
renderFlowers();
