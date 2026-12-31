// Calls your Flask API and returns { ok, status, data }. It never throws, so one place handles every error.
async function api(method, url, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  try {
    const res = await fetch(url, options);
    const data = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, data: { error: "Cannot reach the server. Is it running?" } };
  }
}

// Picks a readable message from an error reply such as {"error": "..."} or {"errors": {"name": "..."}}.
function errorText(data) {
  if (data && typeof data.error === "string") return data.error;
  if (data && data.errors && typeof data.errors === "object") return Object.values(data.errors).join(" ");
  return "Something went wrong. Please try again.";
}

// Coffee Rating page.
const COFFEE_META = {
  "Filter Kaapi": {
    description: "South Indian coffee with chicory, brewed in a steel filter and mixed with hot milk.",
    icon: "/static/icons/filter-kaapi.svg",
  },
  Espresso: {
    description: "A small, strong shot made by pushing hot water through finely ground coffee.",
    icon: "/static/icons/espresso.svg",
  },
  Cappuccino: {
    description: "Espresso with steamed milk and a thick layer of milk foam.",
    icon: "/static/icons/cappuccino.svg",
  },
  "Cold Brew": {
    description: "Coffee steeped in cold water for many hours: smooth and less bitter.",
    icon: "/static/icons/cold-brew.svg",
  },
  "Cafe Mocha": {
    description: "Espresso, chocolate and steamed milk.",
    icon: "/static/icons/cafe-mocha.svg",
  },
  "Iced Latte": {
    description: "Espresso and cold milk over ice.",
    icon: "/static/icons/iced-latte.svg",
  },
};

const list = document.getElementById("items");
const message = document.getElementById("message");
let items = [];

function showStatus(text, kind = "") {
  message.textContent = text;
  message.className = kind;
}

function render() {
  const sorted = [...items].sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name));
  list.replaceChildren();

  sorted.forEach((item, index) => {
    const li = document.createElement("li");
    const isLeader = index === 0 && item.votes > 0;
    if (isLeader) {
      li.classList.add("leader");
    }

    const meta = COFFEE_META[item.name];
    if (meta && meta.icon) {
      const img = document.createElement("img");
      img.src = meta.icon;
      img.alt = "";
      li.append(img);
    }

    const details = document.createElement("div");
    details.className = "details";

    const titleRow = document.createElement("div");
    titleRow.className = "title-row";

    const nameEl = document.createElement("span");
    nameEl.className = "name";
    nameEl.textContent = item.name;
    titleRow.append(nameEl);

    if (isLeader) {
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = "Leader";
      titleRow.append(badge);
    }

    details.append(titleRow);

    if (meta && meta.description) {
      const desc = document.createElement("small");
      desc.className = "description";
      desc.textContent = meta.description;
      details.append(desc);
    }

    const votesWrap = document.createElement("div");
    votesWrap.className = "votes-wrap";

    const votesEl = document.createElement("span");
    votesEl.className = "votes";
    votesEl.textContent = String(item.votes);

    const voteLabel = document.createElement("span");
    voteLabel.className = "vote-label";
    voteLabel.textContent = item.votes === 1 ? "vote" : "votes";

    votesWrap.append(votesEl, voteLabel);

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Vote";
    button.setAttribute("aria-label", `Vote for ${item.name}`);
    button.addEventListener("click", () => vote(item.id));

    li.append(details, votesWrap, button);
    list.append(li);
  });
}

async function loadItems() {
  const result = await api("GET", "/items");
  if (result.ok && Array.isArray(result.data)) {
    items = result.data;
    showStatus("");
    render();
  } else {
    showStatus(errorText(result.data), "error");
  }
}

async function vote(id) {
  const result = await api("POST", `/items/${encodeURIComponent(id)}/vote`);
  if (result.ok && result.data && typeof result.data.id === "number") {
    const idx = items.findIndex((item) => item.id === result.data.id);
    if (idx !== -1) {
      // Always use the server's saved count; avoid overwriting with an older out-of-order reply.
      if (result.data.votes >= items[idx].votes) {
        items[idx] = result.data;
      }
    } else {
      items.push(result.data);
    }
    showStatus(`Voted for ${result.data.name} (${result.data.votes} saved).`, "ok");
    render();
  } else {
    showStatus(errorText(result.data), "error");
  }
}

loadItems();
