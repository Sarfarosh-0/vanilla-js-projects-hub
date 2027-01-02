
const STORAGE_KEY = "countdown-timer:events";

// Get HTML elements
const eventForm = document.getElementById("eventForm");
const eventNameInput = document.getElementById("eventName");
const eventDateInput = document.getElementById("eventDate");
const eventTimeInput = document.getElementById("eventTime");
const formMessage = document.getElementById("formMessage");
const eventCount = document.getElementById("eventCount");
const emptyState = document.getElementById("emptyState");
const eventsContainer = document.getElementById("eventsContainer");

// Load saved events safely
function loadEvents() {
  try {
    const savedEvents = localStorage.getItem(STORAGE_KEY);

    if (!savedEvents) {
      return [];
    }

    const parsedEvents = JSON.parse(savedEvents);

    if (!Array.isArray(parsedEvents)) {
      return [];
    }

    return parsedEvents.filter((event) => {
      return (
        event &&
        typeof event.id === "string" &&
        typeof event.name === "string" &&
        typeof event.targetDateTime === "string" &&
        !Number.isNaN(new Date(event.targetDateTime).getTime())
      );
    });
  } catch (error) {
    console.error("Unable to load saved events:", error);
    return [];
  }
}

let events = loadEvents();

// Save events to localStorage
function saveEvents() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    return true;
  } catch (error) {
    console.error("Unable to save events:", error);
    formMessage.textContent = "Unable to save events in this browser.";
    return false;
  }
}

// Generate a unique event ID
function generateId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// Format event date and time
function formatDate(date) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(date);
}

// Update the event count
function updateEventCount() {
  const count = events.length;
  eventCount.textContent = `${count} ${count === 1 ? "Event" : "Events"}`;
}

// Create an event card
function createEventCard(event) {
  const card = document.createElement("article");
  card.className = "event-card";
  card.dataset.id = event.id;
  card.dataset.target = new Date(event.targetDateTime).getTime();

  const heading = document.createElement("h3");
  heading.textContent = event.name;

  const dateText = document.createElement("p");
  dateText.className = "event-date";
  dateText.textContent = formatDate(new Date(event.targetDateTime));

  const countdown = document.createElement("div");
  countdown.className = "countdown";

  const units = ["Days", "Hours", "Minutes", "Seconds"];

  units.forEach((unit) => {
    const timeUnit = document.createElement("div");
    timeUnit.className = "time-unit";

    const value = document.createElement("strong");
    value.textContent = "00";
    value.dataset.unit = unit.toLowerCase();

    const label = document.createElement("span");
    label.textContent = unit;

    timeUnit.append(value, label);
    countdown.appendChild(timeUnit);
  });

  const footer = document.createElement("div");
  footer.className = "event-footer";

  const status = document.createElement("span");
  status.className = "event-status";
  status.textContent = "Upcoming";

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "btn btn-delete";
  deleteButton.textContent = "Delete";
  deleteButton.setAttribute("aria-label", `Delete ${event.name}`);

  footer.append(status, deleteButton);
  card.append(heading, dateText, countdown, footer);

  return card;
}

// Render all event cards
function renderEvents() {
  eventsContainer.replaceChildren();

  emptyState.hidden = events.length > 0;

  events.forEach((event) => {
    eventsContainer.appendChild(createEventCard(event));
  });

  updateEventCount();
  updateCountdowns();
}

// Update every countdown
function updateCountdowns() {
  const cards = eventsContainer.querySelectorAll(".event-card");

  cards.forEach((card) => {
    const targetTime = Number(card.dataset.target);
    const remainingTime = targetTime - Date.now();

    const status = card.querySelector(".event-status");
    const timeUnits = card.querySelectorAll("[data-unit]");

    if (remainingTime <= 0) {
      card.classList.add("completed");
      status.textContent = "Event completed!";

      timeUnits.forEach((unit) => {
        unit.textContent = "00";
      });

      return;
    }

    card.classList.remove("completed");
    status.textContent = "Upcoming";

    const days = Math.floor(remainingTime / (1000 * 60 * 60 * 24));
    const hours = Math.floor((remainingTime / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((remainingTime / (1000 * 60)) % 60);
    const seconds = Math.floor((remainingTime / 1000) % 60);

    const values = {
      days,
      hours,
      minutes,
      seconds
    };

    timeUnits.forEach((unit) => {
      const key = unit.dataset.unit;
      unit.textContent = String(values[key]).padStart(2, "0");
    });
  });
}

// Add a new event
eventForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = eventNameInput.value.trim();
  const date = eventDateInput.value;
  const time = eventTimeInput.value;

  if (!name || !date || !time) {
    formMessage.textContent = "Please fill in all fields.";
    return;
  }

  // Create a local date from the selected date and time
  const [year, month, day] = date.split("-").map(Number);
  const [hours, minutes] = time.split(":").map(Number);

  const targetDate = new Date(year, month - 1, day, hours, minutes);

  if (Number.isNaN(targetDate.getTime())) {
    formMessage.textContent = "Please enter a valid date and time.";
    return;
  }

  if (targetDate.getTime() <= Date.now()) {
    formMessage.textContent = "Please select a future date and time.";
    return;
  }

  const newEvent = {
    id: generateId(),
    name,
    targetDateTime: targetDate.toISOString()
  };

  events.push(newEvent);

  if (!saveEvents()) {
    events.pop();
    return;
  }

  formMessage.textContent = "Event added successfully!";
  eventForm.reset();

  renderEvents();
});

// Delete an event using event delegation
eventsContainer.addEventListener("click", (event) => {
  const deleteButton = event.target.closest(".btn-delete");

  if (!deleteButton) {
    return;
  }

  const card = deleteButton.closest(".event-card");

  if (!card) {
    return;
  }

  const eventId = card.dataset.id;
  const previousEvents = events;

  events = events.filter((event) => event.id !== eventId);

  if (!saveEvents()) {
    events = previousEvents;
    return;
  }

  formMessage.textContent = "Event deleted successfully!";
  renderEvents();
});

// Set the minimum selectable date to today
function setMinimumDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  eventDateInput.min = `${year}-${month}-${day}`;
}

// Initialize the application
setMinimumDate();
renderEvents();

// Update countdowns every second
setInterval(updateCountdowns, 1000);
