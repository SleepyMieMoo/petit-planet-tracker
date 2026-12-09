const storageKey = "petit-planet-dish-tracker-v1";
const get = id => document.getElementById(id);
const results = get("results");
const filters = ["query", "stage", "grade", "buff"];
const stages = ["Early · Lv. 1–4", "Mid · Lv. 5–7", "Late · Lv. 8+", "Secret unlock"];
let progress = {};
try {
  progress = JSON.parse(localStorage.getItem(storageKey)) ?? {};
} catch {
  get("storage").textContent = "Browser storage is unavailable.";
}

function stageFor(recipe) {
  if (recipe.category === "Secret") return stages[3];
  const level = Number(recipe.access.match(/\d+/)?.[0]);
  if (level <= 4) return stages[0];
  if (level <= 7) return stages[1];
  return stages[2];
}

function addOptions(select, placeholder, values) {
  select.add(new Option(placeholder, ""));
  for (const value of values) select.add(new Option(value, value));
}

function make(tag, content, className) {
  const node = document.createElement(tag);
  node.textContent = content;
  if (className) node.className = className;
  return node;
}

function save(recipe, field, value) {
  progress[recipe.name] ??= {};
  progress[recipe.name][field] = value;
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    get("storage").textContent = "Progress could not be saved in this browser.";
  }
}

function recipeCard(recipe) {
  const card = make("article", "", "dish");
  const buff = recipe.buff === "None" ? "No buff" : recipe.buff;
  card.append(
    make("p", recipe.category + " · " + recipe.access, "category"),
    make("h2", recipe.name),
    make("p", "+" + recipe.strength + " Strength · " + buff, "effect"),
    make("p", recipe.grade + " · " + recipe.recipe, "ingredients")
  );

  const fields = make("div", "", "progress");
  const tier = make("select", "");
  addOptions(tier, "Unrecorded", ["1", "2", "3", "4"]);
  tier.value = progress[recipe.name]?.tier ?? "";
  tier.addEventListener("change", () => save(recipe, "tier", tier.value));

  const price = make("input", "");
  price.type = "number";
  price.min = "0";
  price.step = "1";
  price.value = progress[recipe.name]?.price ?? "";
  price.addEventListener("input", () => {
    if (price.validity.valid) save(recipe, "price", price.value);
  });

  for (const [label, control] of [["My proficiency", tier], ["Dough each", price]]) {
    const field = make("label", label);
    field.append(control);
    fields.append(field);
  }
  card.append(fields);
  return card;
}

function render() {
  const query = get("query").value.trim().toLowerCase();
  const stage = get("stage").value;
  const grade = get("grade").value;
  const buff = get("buff").value;
  const matches = recipes.filter(recipe =>
    (!stage || stageFor(recipe) === stage) &&
    (!grade || recipe.grade === grade) &&
    (!buff || recipe.buff === buff) &&
    (recipe.name + " " + recipe.recipe).toLowerCase().includes(query)
  );
  get("count").textContent = matches.length + " of " + recipes.length + " dishes";
  results.replaceChildren(...matches.map(recipeCard));
  if (!matches.length) results.append(make("p", "No dishes match these filters."));
}

addOptions(get("stage"), "All stages", stages);
addOptions(get("grade"), "All grades", [...new Set(recipes.map(recipe => recipe.grade))].sort());
addOptions(get("buff"), "All buffs", [...new Set(recipes.map(recipe => recipe.buff))].sort());
for (const id of filters) get(id).addEventListener("input", render);
render();
