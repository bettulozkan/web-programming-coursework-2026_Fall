import { createInitialState, deriveVisibleEvents, events, seatsRemaining, toggleSaved } from "./model.js";

const filterForm = document.querySelector("#event-filter");
const eventList = document.querySelector("#event-list");
const cardTemplate = document.querySelector("#event-card-template");
const filterStatus = document.querySelector("#filter-status");
const savedCount = document.querySelector("#saved-count");
let state = createInitialState();

function createEventCard(event) {
  const fragment = cardTemplate.content.cloneNode(true);
  const card = fragment.firstElementChild;
  const isSaved = state.savedIds.has(event.id);
  const remaining = seatsRemaining(event);

  const categoryEl = fragment.querySelector(".event-card__category");
  const titleEl = fragment.querySelector(".event-card__title");
  const availabilityEl = fragment.querySelector(".event-card__availability");
  const buttonEl = fragment.querySelector(".event-card__save");

  if (categoryEl) {
    categoryEl.textContent = event.category.charAt(0).toUpperCase() + event.category.slice(1);
  }
  if (titleEl) {
    titleEl.textContent = event.title;
  }
  if (availabilityEl) {
    availabilityEl.textContent = remaining === 0 ? "Full" : `${remaining} seats remaining`;
  }
  if (buttonEl) {
    buttonEl.dataset.eventId = event.id;
    buttonEl.setAttribute("aria-pressed", String(isSaved));
    buttonEl.textContent = isSaved ? "Saved" : "Save";
  }

  return card ?? fragment;
}

function render() {
  const visibleEvents = deriveVisibleEvents(events, state);
  const cards = visibleEvents.map((event) => createEventCard(event));
  eventList.replaceChildren(...cards);

  if (filterStatus) {
    filterStatus.textContent = `Showing ${visibleEvents.length} of ${events.length} events.`;
  }

  if (savedCount) {
    savedCount.textContent = String(state.savedIds.size);
  }
}

function syncFilterFromForm() {
  if (!filterForm) return;

  const queryInput = filterForm.querySelector("#event-query");
  const categorySelect = filterForm.querySelector("#event-category");
  const availableCheckbox = filterForm.querySelector("#available-only");

  state = {
    ...state,
    query: queryInput ? queryInput.value : "",
    category: categorySelect ? categorySelect.value : "all",
    availableOnly: availableCheckbox ? availableCheckbox.checked : false,
  };

  render();
}

filterForm?.addEventListener("input", syncFilterFromForm);
filterForm?.addEventListener("change", syncFilterFromForm);
filterForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  syncFilterFromForm();
});

eventList?.addEventListener("click", (event) => {
  const button = event.target.closest("button.event-card__save[data-event-id]");
  if (!button || !eventList.contains(button)) return;

  const eventId = button.dataset.eventId;
  state = {
    ...state,
    savedIds: toggleSaved(state.savedIds, eventId),
  };
  render();
});

render();
