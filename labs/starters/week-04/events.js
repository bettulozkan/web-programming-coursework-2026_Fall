const events = [
  { title: "Robotics night", category: "technology", capacity: 80, registered: 62, featured: true },
  { title: "Campus orchestra", category: "arts", capacity: 120, registered: 120, featured: false },
  { title: "Sustainable gardens", category: "community", capacity: 40, registered: 18, featured: true },
];

function seatsRemaining(event) {
  return Math.max(0, event.capacity - event.registered);
}

function eventStatus(event) {
  const remaining = seatsRemaining(event);
  if (remaining === 0) return "full";
  if (remaining <= Math.ceil(event.capacity * 0.1)) return "limited";
  return "open";
}

function filterEvents(allEvents, category) {
  if (!category || category === "all") return [...allEvents];
  return allEvents.filter((event) => event.category === category);
}

function summarizeEvents(allEvents) {
  return allEvents.reduce(
    (summary, event) => {
      summary.totalEvents += 1;
      summary.totalCapacity += event.capacity;
      summary.totalRegistered += event.registered;
      summary.totalRemaining += seatsRemaining(event);
      if (event.featured) summary.featuredCount += 1;
      return summary;
    },
    {
      totalEvents: 0,
      totalCapacity: 0,
      totalRegistered: 0,
      totalRemaining: 0,
      featuredCount: 0,
    }
  );
}

function groupEventsByCategory(allEvents) {
  const grouped = new Map();
  for (const event of allEvents) {
    const bucket = grouped.get(event.category) ?? [];
    bucket.push(event);
    grouped.set(event.category, bucket);
  }
  return grouped;
}

function createEventRegistry(initialEvents = []) {
  const registry = new Map();

  for (const event of initialEvents) {
    registry.set(event.title, { ...event });
  }

  return {
    add(event) {
      registry.set(event.title, { ...event });
    },
    get(title) {
      const item = registry.get(title);
      return item ? { ...item } : undefined;
    },
    list() {
      return Array.from(registry.values(), (item) => ({ ...item }));
    },
    has(title) {
      return registry.has(title);
    },
    size() {
      return registry.size;
    },
  };
}

console.table(events);

const registry = createEventRegistry(events);
const summary = summarizeEvents(events);
const groupedByCategory = groupEventsByCategory(events);

const outputEl = document.querySelector("#program-output");
if (outputEl) {
  const lines = registry.list().map(
    (event) => `${event.title} (${event.category}): ${seatsRemaining(event)} seats left [${eventStatus(event)}]`
  );
  lines.push(
    "",
    `Summary: ${summary.totalRegistered}/${summary.totalCapacity} registered, ${summary.totalRemaining} seats left, ${summary.featuredCount} featured`,
    `Categories: ${Array.from(groupedByCategory.keys()).join(", ")}`
  );
  outputEl.textContent = lines.join("\n");
}
