"use strict";

// The Wolmart store builder. It runs entirely in the browser: the layout is saved in this
// browser only, and the simulator in sim.js scores it with the 3,000 opening-day customers.
(() => {
  const data = window.WOLMART;
  const { store, products, groups, benchmarks } = data;
  const simulator = window.WolmartSimulator.makeSimulator(data);
  const byName = new Map(products.map((p) => [p.name, p]));
  const spaces = new Map(store.spaces.map((s) => [s.key, s]));
  const SVG = "http://www.w3.org/2000/svg";
  const DRAG_THRESHOLD = 6;
  const STORAGE_KEY = "wolmart-layout";
  const EMPTY_LABEL = { cold: "Refrigerated", endcap: "Endcap" };
  const money = (v) => `$${Math.round(v).toLocaleString("en-US")}`;

  const $ = (id) => document.getElementById(id);
  const state = { layout: {}, selection: null };

  const placeOf = (product) => Object.keys(state.layout).find((key) => state.layout[key] === product) ?? null;
  const fits = (product, key) => byName.get(product).refrigerated === (spaces.get(key).type === "cold");
  const placed = () => Object.keys(state.layout).length;

  // The layout is a per-browser convenience, so the page works the same when storage is blocked
  function loadLayout() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
      const valid = Object.entries(saved).filter(([key, name]) => spaces.has(key) && byName.has(name) && fits(name, key));
      const names = valid.map(([, name]) => name);
      if (new Set(names).size === names.length) return Object.fromEntries(valid);
    } catch { /* Nothing saved or storage blocked: start empty. */ }
    return {};
  }

  function saveLayout() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.layout)); } catch { /* Storage blocked. */ }
  }

  // Drawing the plan

  function node(name, attributes = {}, parent = null) {
    const element = document.createElementNS(SVG, name);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    if (parent) parent.appendChild(element);
    return element;
  }

  const Y = (y) => store.depth - y;

  function text(parent, cls, x, y, content, extra = {}) {
    const element = node("text", { class: cls, x, y, ...extra }, parent);
    element.textContent = content;
    return element;
  }

  function drawPlan() {
    const plan = $("plano");
    plan.setAttribute("viewBox", "-0.2 -0.42 12.4 10.12");
    const { width, depth, x_aisles: xs, y_front, y_back } = store;

    const defs = node("defs", {}, plan);
    const hatch = node("pattern", { id: "trama", width: ".22", height: ".22", patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
    node("rect", { width: ".22", height: ".22", fill: "var(--cabecera)" }, hatch);
    node("line", { x1: "0", y1: "0", x2: "0", y2: ".22", stroke: "var(--cabecera-patron)", "stroke-width": ".05" }, hatch);

    node("rect", { class: "piso", width, height: depth, rx: ".14" }, plan);
    for (let x = 1; x < width; x += 1) node("line", { class: "linea-reticula", x1: x, x2: x, y1: 0, y2: depth }, plan);
    for (let y = 1; y < depth; y += 1) node("line", { class: "linea-reticula", x1: 0, x2: width, y1: y, y2: y }, plan);

    text(plan, "pasillo", width / 2, Y(y_front) + .05, "Front aisle");
    text(plan, "pasillo", width / 2, Y(y_back) + .05, "Back aisle");
    xs.forEach((x, i) => text(plan, "pasillo", x, Y(4), `Aisle ${i + 1}`, { transform: `rotate(-90 ${x} ${Y(4)})` }));

    for (const space of store.spaces) drawSpace(plan, space);

    node("rect", { class: "muro", width, height: depth, rx: ".14" }, plan);
    const entrance = xs[0];
    node("line", { class: "hueco", x1: entrance - .5, x2: entrance + .5, y1: depth, y2: depth }, plan);
    for (const x of [entrance - .5, entrance + .5]) node("line", { class: "jamba", x1: x, x2: x, y1: depth - .1, y2: depth + .1 }, plan);
    node("path", { class: "flecha", d: `M${entrance} ${depth + .12}V${depth - .55}m-.16 .2l.16 -.2l.16 .2` }, plan);
    text(plan, "rotulo", entrance, depth + .46, "Entrance");

    const checkout = xs[xs.length - 1];
    for (const x of [checkout - .58, checkout + .06]) {
      node("rect", { class: "caja", x, y: depth - .47, width: .52, height: .36, rx: ".05" }, plan);
      node("line", { class: "banda", x1: x + .1, x2: x + .42, y1: depth - .29, y2: depth - .29 }, plan);
    }
    text(plan, "rotulo", checkout, depth + .46, "Checkout");
    text(plan, "rotulo-fria", width / 2, -.14, "Cold wall");
  }

  function drawSpace(plan, space) {
    const [x0, y0, x1, y1] = space.rect;
    const pad = .035;
    const x = x0 + pad;
    const y = Y(y1) + pad;
    const w = x1 - x0 - 2 * pad;
    const h = y1 - y0 - 2 * pad;
    const typeClass = { cold: "fria", shelf: "gondola", endcap: "cabecera" }[space.type];
    const group = node("g", { class: `espacio tipo-${typeClass}`, "data-espacio": space.key, tabindex: "0", role: "button" }, plan);
    node("rect", { class: "sombra", x: x + .04, y: y + .05, width: w, height: h, rx: ".06" }, group);
    node("rect", { class: "cuerpo", x, y, width: w, height: h, rx: ".06" }, group);
    if (space.type === "cold") {
      for (const part of [1 / 3, 2 / 3]) {
        const xp = x + w * part;
        node("line", { class: "puerta", x1: xp, x2: xp, y1: y + .08, y2: y + h - .08 }, group);
      }
    }
    node("g", { class: "lugar" }, group);
  }

  function splitName(name) {
    const words = name.split(" ");
    if (words.length === 1) return [name];
    if (words.length === 2) return words;
    return [words[0], words.slice(1).join(" ")];
  }

  function paintSpace(key, fresh = false) {
    const space = spaces.get(key);
    const group = document.querySelector(`[data-espacio="${key}"]`);
    const spot = group.querySelector(".lugar");
    spot.replaceChildren();
    group.classList.toggle("recien", fresh);
    const [x0, y0, x1, y1] = space.rect;
    const name = state.layout[key];
    const cx = (x0 + x1) / 2;
    const cy = Y((y0 + y1) / 2);
    group.setAttribute("aria-label", `Space ${key}, ${name ?? "empty"}`);
    if (!name) {
      const label = EMPTY_LABEL[space.type];
      text(spot, label ? "clave especial" : "clave", cx, cy, label ?? key);
      if (label) text(spot, "clave-chica", x1 - .08, Y(y1) + .17, key, { "text-anchor": "end" });
      return;
    }
    const content = node("g", { class: "contenido", "data-producto": name }, spot);
    node("rect", { class: "fondo-contenido", x: x0, y: Y(y1), width: x1 - x0, height: y1 - y0 }, content);
    const side = .62;
    const start = space.type === "cold" ? cx - .9 : x0 + .14;
    node("use", { href: `#i-${byName.get(name).icon}`, x: start, y: cy - side / 2, width: side, height: side }, content);
    const lines = splitName(name);
    lines.forEach((line, i) => text(content, "nombre", start + side + .08, cy + .065 + (i - (lines.length - 1) / 2) * .21, line));
    text(content, "clave-chica", x1 - .08, Y(y1) + .17, key, { "text-anchor": "end" });
  }

  function drawTray() {
    for (const product of products) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = product.refrigerated ? "tarjeta fria" : "tarjeta";
      card.dataset.producto = product.name;
      const icon = node("svg", { "aria-hidden": "true" }, card);
      node("use", { href: `#i-${product.icon}` }, icon);
      const label = document.createElement("span");
      label.textContent = product.name;
      card.appendChild(label);
      $(product.refrigerated ? "grupo-fria" : "grupo-resto").appendChild(card);
    }
  }

  function paintAll() {
    for (const key of spaces.keys()) paintSpace(key);
    paintTray();
    paintStatus();
  }

  function paintTray() {
    $("acomodados").textContent = `${placed()} of ${products.length}`;
    $("medidor").style.width = `${(100 * placed()) / products.length}%`;
    for (const card of document.querySelectorAll(".tarjeta")) {
      const isPlaced = placeOf(card.dataset.producto) !== null;
      card.classList.toggle("colocada", isPlaced);
      card.classList.toggle("seleccionada", state.selection === card.dataset.producto);
      card.setAttribute("aria-label", `${card.dataset.producto}${isPlaced ? ", placed" : ""}`);
    }
  }

  function say(message, warning = false) {
    const box = $("mensaje");
    box.textContent = message;
    box.classList.toggle("aviso", warning);
  }

  function paintStatus() {
    const missing = products.length - placed();
    $("open").disabled = missing > 0;
    if (missing === 1) say("1 product left to place.");
    else if (missing > 1) say(`${missing} products left to place.`);
    else say("All products are placed. Open the store to see how it sells.");
  }

  function rejection(product) {
    const item = byName.get(product);
    const name = item.lower[0].toUpperCase() + item.lower.slice(1);
    if (item.refrigerated) return `${name} must stay cold. It goes on the cold wall at the back.`;
    return `${name} does not need refrigeration. It goes on a shelf or an endcap.`;
  }

  // Placing products

  function place(product, target) {
    const origin = placeOf(product);
    if (origin === target) return;
    if (!fits(product, target)) {
      say(rejection(product), true);
      return;
    }
    const occupant = state.layout[target];
    if (occupant && origin && !fits(occupant, origin)) {
      say(rejection(occupant), true);
      return;
    }
    if (origin) delete state.layout[origin];
    state.layout[target] = product;
    if (occupant && origin) state.layout[origin] = occupant;
    if (origin) paintSpace(origin);
    paintSpace(target, true);
    changed();
  }

  function giveBack(product) {
    const origin = placeOf(product);
    if (!origin) return;
    delete state.layout[origin];
    paintSpace(origin);
    changed();
  }

  function changed() {
    paintTray();
    paintStatus();
    saveLayout();
  }

  // Click, tap and drag share the same pointer events

  function markTargets(product) {
    document.querySelector(".mesa").classList.add("eligiendo");
    for (const group of document.querySelectorAll("[data-espacio]")) {
      const allowed = fits(product, group.dataset.espacio);
      group.classList.toggle("permitido", allowed);
      group.classList.toggle("vedado", !allowed);
    }
  }

  function clearTargets() {
    document.querySelector(".mesa").classList.remove("eligiendo");
    for (const group of document.querySelectorAll("[data-espacio]")) group.classList.remove("permitido", "vedado", "sobre");
    $("bandeja").classList.remove("sobre");
  }

  function select(product) {
    state.selection = product;
    markTargets(product);
    const spot = placeOf(product);
    if (spot) document.querySelector(`[data-espacio="${spot}"]`).classList.add("seleccionado");
    paintTray();
    say(`${product}: now choose its space on the plan.`);
  }

  function deselect() {
    state.selection = null;
    clearTargets();
    for (const group of document.querySelectorAll(".seleccionado")) group.classList.remove("seleccionado");
    paintTray();
  }

  function dropAt(x, y) {
    const under = document.elementFromPoint(x, y);
    return {
      space: under?.closest?.("[data-espacio]")?.dataset.espacio ?? null,
      tray: Boolean(under?.closest?.("#bandeja"))
    };
  }

  let gesture = null;

  function startGesture(event) {
    if (event.button > 0 || document.querySelector("dialog[open]")) return;
    const origin = event.target.closest?.("[data-producto]");
    const space = event.target.closest?.("[data-espacio]");
    const inTray = event.target.closest?.("#bandeja");
    if (origin?.classList.contains("colocada")) return;
    if (!origin && !space && !inTray) return;
    gesture = { product: origin?.dataset.producto ?? null, space: space?.dataset.espacio ?? null, inTray: Boolean(inTray),
                x: event.clientX, y: event.clientY, ghost: null, id: event.pointerId };
    if (origin) event.preventDefault();
  }

  function moveGesture(event) {
    if (!gesture || event.pointerId !== gesture.id || !gesture.product) return;
    const far = Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > DRAG_THRESHOLD;
    if (!gesture.ghost && far) {
      deselect();
      gesture.ghost = makeGhost(gesture.product);
      document.body.classList.add("arrastrando");
      markTargets(gesture.product);
    }
    if (!gesture.ghost) return;
    gesture.ghost.style.transform = `translate(${event.clientX + 10}px, ${event.clientY - 22}px)`;
    const { space, tray } = dropAt(event.clientX, event.clientY);
    for (const group of document.querySelectorAll(".espacio.sobre")) group.classList.remove("sobre");
    if (space && fits(gesture.product, space)) document.querySelector(`[data-espacio="${space}"]`).classList.add("sobre");
    $("bandeja").classList.toggle("sobre", tray && placeOf(gesture.product) !== null);
  }

  function makeGhost(product) {
    const ghost = document.createElement("div");
    ghost.className = "fantasma";
    const icon = node("svg", {}, ghost);
    node("use", { href: `#i-${byName.get(product).icon}` }, icon);
    ghost.append(product);
    document.body.appendChild(ghost);
    return ghost;
  }

  function endGesture(event) {
    if (!gesture || event.pointerId !== gesture.id) return;
    const current = gesture;
    gesture = null;
    if (current.ghost) {
      current.ghost.remove();
      document.body.classList.remove("arrastrando");
      clearTargets();
      const { space, tray } = dropAt(event.clientX, event.clientY);
      if (space) place(current.product, space);
      else if (tray) giveBack(current.product);
      return;
    }
    touch(current);
  }

  function touch({ product, space, inTray }) {
    if (state.selection) {
      const chosen = state.selection;
      if (chosen === product) {
        deselect();
        paintStatus();
      } else if (space) {
        deselect();
        paintStatus();
        place(chosen, space);
      } else if (inTray) {
        deselect();
        paintStatus();
        giveBack(chosen);
      }
      return;
    }
    if (product) select(product);
  }

  function cancelGesture() {
    if (gesture?.ghost) gesture.ghost.remove();
    gesture = null;
    document.body.classList.remove("arrastrando");
    clearTargets();
  }

  function keyboard(event) {
    if (event.key === "Escape" && state.selection) {
      deselect();
      paintStatus();
      return;
    }
    if (event.key !== "Enter" && event.key !== " ") return;
    const space = event.target.closest?.("[data-espacio]")?.dataset.espacio;
    const card = event.target.closest?.(".tarjeta");
    if (!space && !card) return;
    event.preventDefault();
    const product = card && !card.classList.contains("colocada") ? card.dataset.producto : space ? state.layout[space] ?? null : null;
    touch({ product, space: space ?? null, inTray: Boolean(card) });
  }

  // Results

  function bars(mine) {
    const rows = [
      ["Your store", mine, true],
      ["Best layout found", benchmarks.best],
      ["Built from lift, clean data", benchmarks.lift],
      ["Built from confidence, clean data", benchmarks.confidence],
      ["Winning team in my class", benchmarks.class_teams[0]],
      ["Average random layout", benchmarks.random.mean],
      ["Built from confidence, raw data", benchmarks.naive]
    ].sort((a, b) => b[1] - a[1]);
    const low = 140000;
    const high = Math.max(...rows.map((r) => r[1]));
    const container = $("barras");
    container.replaceChildren();
    for (const [label, value, yours] of rows) {
      const row = document.createElement("div");
      row.className = yours ? "fila tuya" : "fila";
      const name = document.createElement("span");
      name.textContent = label;
      const track = document.createElement("div");
      track.className = "pista";
      const fill = document.createElement("div");
      fill.className = "relleno-barra";
      fill.style.width = `${Math.max(2, (100 * (value - low)) / (high - low))}%`;
      track.appendChild(fill);
      const amount = document.createElement("span");
      amount.className = "valor";
      amount.textContent = money(value);
      row.append(name, track, amount);
      container.appendChild(row);
    }
  }

  function showResults() {
    const result = simulator.evaluate(state.layout);
    const beaten = benchmarks.random.values.filter((v) => v < result.total).length;
    const share = Math.round((100 * beaten) / benchmarks.random.values.length);
    $("cifra").textContent = money(result.total);
    const gap = result.total - benchmarks.best;
    $("lectura").textContent = gap >= 0
      ? `Margin from 3,000 customers. Your store beats ${share}% of 500 random layouts and matches or beats the best layout found.`
      : `Margin from 3,000 customers. Your store beats ${share}% of 500 random layouts and is ${money(-gap)} below the best layout found.`;
    bars(result.total);

    const groupsBox = $("grupos");
    groupsBox.replaceChildren();
    groups.forEach((g, k) => {
      const row = document.createElement("div");
      row.className = "grupo-res";
      const swatch = document.createElement("i");
      swatch.style.background = g.color;
      const name = document.createElement("span");
      name.textContent = g.name;
      name.title = g.description;
      const amount = document.createElement("span");
      amount.textContent = money(result.byGroup[k]);
      row.append(swatch, name, amount);
      groupsBox.appendChild(row);
    });

    const pairsBox = $("parejas");
    pairsBox.replaceChildren();
    const top = [...result.pairs.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
    for (const [key, count] of top) {
      const [bought, trigger] = key.split("|").map(Number);
      const item = document.createElement("li");
      item.textContent = `${products[bought].name}, bought by customers carrying ${products[trigger].lower}: ${count} times`;
      pairsBox.appendChild(item);
    }
    if (!top.length) pairsBox.textContent = "No impulse purchases came from a related product.";
    const dialog = $("resultados");
    dialog.showModal();
    requestAnimationFrame(() => { dialog.scrollTop = 0; });
  }

  function start() {
    drawPlan();
    drawTray();
    state.layout = loadLayout();
    paintAll();
    document.addEventListener("pointerdown", startGesture);
    window.addEventListener("pointermove", moveGesture);
    window.addEventListener("pointerup", endGesture);
    window.addEventListener("pointercancel", cancelGesture);
    document.addEventListener("keydown", keyboard);
    $("open").addEventListener("click", showResults);
    $("seguir").addEventListener("click", () => $("resultados").close());
    $("clear").addEventListener("click", () => {
      state.layout = {};
      deselect();
      paintAll();
      saveLayout();
    });
    $("show-best").addEventListener("click", () => $("confirmar-mejor").showModal());
    $("cancelar-mejor").addEventListener("click", () => $("confirmar-mejor").close());
    $("aceptar-mejor").addEventListener("click", () => {
      $("confirmar-mejor").close();
      state.layout = { ...benchmarks.best_layout };
      deselect();
      paintAll();
      saveLayout();
      say("This is the best layout found. Open the store to see its results, or change it.");
    });
  }

  start();
})();
