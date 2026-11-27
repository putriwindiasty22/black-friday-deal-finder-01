// FridayFinds front end — one job: render the deals from deals.js and
// make search, filters and sorting work. No network requests: the data
// is local, and the store links are plain <a> links, not loads.
//
// Deep links: the page reads its own query string on load, so a link
// like ?q=dyson&category=Home&store=Amazon&sort=discount opens with
// that search, filter and sort already applied.

import { deals, categories, stores, discountPct, moneySaved, dealScore } from "./deals.js";

const grid = document.getElementById("deal-grid");
const emptyNote = document.getElementById("empty");
const resultCount = document.getElementById("result-count");
const statsBox = document.getElementById("stats");
const searchInput = document.getElementById("search");
const categorySelect = document.getElementById("category");
const storeSelect = document.getElementById("store");
const minDiscountSelect = document.getElementById("min-discount");
const sortSelect = document.getElementById("sort");

const VERDICT_LABEL = {
  "new low": "New low",
  "strong price": "Strong price",
  "routine sale": "Routine sale",
  inflated: "Inflated sale",
};

const VERDICT_CLASS = {
  "new low": "verdict-new-low",
  "strong price": "verdict-strong",
  "routine sale": "verdict-routine",
  inflated: "verdict-routine",
};

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function moneyWhole(value) {
  return money.format(value);
}

// Read the check time as a short, human date and time in UTC,
// taken from each deal's own `checked` value.
function checkedLabel(iso) {
  const date = new Date(iso);
  const day = date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const time = date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  });
  return `${day}, ${time} UTC`;
}

function fillSelect(select, items, allLabel) {
  const all = document.createElement("option");
  all.value = "";
  all.textContent = allLabel;
  select.append(all);
  for (const item of items) {
    const option = document.createElement("option");
    option.value = item;
    option.textContent = item;
    select.append(option);
  }
}

fillSelect(categorySelect, categories, "All categories");
fillSelect(storeSelect, stores, "All stores");

function dealCard(deal) {
  const pct = discountPct(deal);
  const card = document.createElement("article");
  card.className = "deal-card";
  card.id = `deal-${deal.id}`;

  const top = document.createElement("div");
  top.className = "deal-top";
  const store = document.createElement("span");
  store.className = "store";
  store.textContent = deal.store;
  const category = document.createElement("span");
  category.className = "category";
  category.textContent = deal.category;
  top.append(store, category);

  const title = document.createElement("h2");
  title.textContent = deal.title;

  const prices = document.createElement("p");
  prices.className = "prices";
  const sale = document.createElement("span");
  sale.className = "sale";
  sale.textContent = moneyWhole(deal.price);
  const was = document.createElement("span");
  was.className = "was";
  was.textContent = `was ${moneyWhole(deal.was)}`;
  const off = document.createElement("span");
  off.className = "off";
  off.textContent = `${pct}% off · save ${moneyWhole(moneySaved(deal))}`;
  prices.append(sale, was, off);

  const verdict = document.createElement("p");
  verdict.className = `verdict ${VERDICT_CLASS[deal.signal] ?? "verdict-routine"}`;
  const verdictLabel = document.createElement("b");
  verdictLabel.textContent = VERDICT_LABEL[deal.signal] ?? deal.signal;
  verdict.append(verdictLabel, document.createTextNode(deal.signalNote));

  const checked = document.createElement("p");
  checked.className = "checked";
  checked.textContent = `Price checked ${checkedLabel(deal.checked)}`;

  const source = document.createElement("p");
  source.className = "source";
  source.textContent = `Source: ${deal.source}`;

  const link = document.createElement("a");
  link.className = "shop-link";
  link.href = deal.url;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = `View at ${deal.store} →`;

  card.append(top, title, prices, verdict, checked, source, link);
  return card;
}

const SORTERS = {
  score: (a, b) => dealScore(b) - dealScore(a),
  discount: (a, b) => discountPct(b) - discountPct(a),
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  saved: (a, b) => moneySaved(b) - moneySaved(a),
};

function currentFilters() {
  return {
    query: searchInput.value.trim().toLowerCase(),
    category: categorySelect.value,
    store: storeSelect.value,
    minDiscount: Number(minDiscountSelect.value),
    sort: sortSelect.value,
  };
}

function applyFilters() {
  const { query, category, store, minDiscount, sort } = currentFilters();
  const shown = deals
    .filter((deal) => {
      if (category && deal.category !== category) return false;
      if (store && deal.store !== store) return false;
      if (discountPct(deal) < minDiscount) return false;
      if (query) {
        const haystack = `${deal.title} ${deal.store} ${deal.category} ${deal.signal}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    })
    .sort(SORTERS[sort] ?? SORTERS.score);

  grid.replaceChildren(...shown.map(dealCard));
  emptyNote.hidden = shown.length > 0;
  resultCount.textContent =
    shown.length === deals.length
      ? `Showing all ${deals.length} deals`
      : `Showing ${shown.length} of ${deals.length} deals`;
  clearFiltersButton.hidden = shown.length === deals.length;
}

// Reset every control to its default and show the full list again.
function clearFilters() {
  searchInput.value = "";
  categorySelect.value = "";
  storeSelect.value = "";
  minDiscountSelect.value = "0";
  sortSelect.value = "score";
  applyFilters();
  syncUrl();
  searchInput.focus();
}

const clearFiltersButton = document.getElementById("clear-filters");
clearFiltersButton.addEventListener("click", clearFilters);

// Pressing "/" anywhere on the page jumps to the search box.
document.addEventListener("keydown", (event) => {
  if (event.key === "/" && document.activeElement !== searchInput) {
    event.preventDefault();
    searchInput.focus();
  }
});

function renderStats() {
  const totalSaved = deals.reduce((sum, deal) => sum + moneySaved(deal), 0);
  const avgDiscount = Math.round(
    deals.reduce((sum, deal) => sum + discountPct(deal), 0) / deals.length,
  );
  const best = [...deals].sort(SORTERS.score)[0];
  const newLows = deals.filter((deal) => deal.signal === "new low").length;
  const stats = [
    [`${deals.length}`, "deals checked today"],
    [`${avgDiscount}%`, "average discount"],
    [`${moneyWhole(totalSaved)}`, "total savings if you bought one of each"],
    [`${newLows}`, "new all-time lows"],
    [`${discountPct(best)}% off`, `best deal: ${best.title}`],
  ];
  statsBox.replaceChildren(
    ...stats.map(([value, label]) => {
      const box = document.createElement("div");
      box.className = "stat";
      const big = document.createElement("b");
      big.textContent = value;
      const small = document.createElement("span");
      small.textContent = label;
      box.append(big, small);
      return box;
    }),
  );
}

// Keep the address bar in step with the controls, so a filtered view
// can be shared as a link.
function syncUrl() {
  const params = new URLSearchParams();
  if (searchInput.value.trim()) params.set("q", searchInput.value.trim());
  if (categorySelect.value) params.set("category", categorySelect.value);
  if (storeSelect.value) params.set("store", storeSelect.value);
  if (minDiscountSelect.value !== "0") params.set("min", minDiscountSelect.value);
  if (sortSelect.value !== "score") params.set("sort", sortSelect.value);
  const query = params.toString();
  history.replaceState(null, "", query ? `?${query}` : location.pathname);
}

function readUrlIntoControls() {
  const params = new URLSearchParams(location.search);
  if (params.get("q")) searchInput.value = params.get("q");
  if (params.get("category") && categories.includes(params.get("category"))) {
    categorySelect.value = params.get("category");
  }
  if (params.get("store") && stores.includes(params.get("store"))) {
    storeSelect.value = params.get("store");
  }
  if (params.get("min") && ["20", "30", "40", "50"].includes(params.get("min"))) {
    minDiscountSelect.value = params.get("min");
  }
  if (params.get("sort") && params.get("sort") in SORTERS) {
    sortSelect.value = params.get("sort");
  }
}

for (const control of [searchInput, categorySelect, storeSelect, minDiscountSelect, sortSelect]) {
  control.addEventListener("input", () => {
    applyFilters();
    syncUrl();
  });
  control.addEventListener("change", () => {
    applyFilters();
    syncUrl();
  });
}

readUrlIntoControls();
renderStats();
applyFilters();
