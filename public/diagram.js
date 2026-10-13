const instances = new WeakMap();
let nextInstance = 0;

const palette = {
  wire: "#c4c7df",
  grid: "#555874",
  ink: "#f4f2ff",
  muted: "#c0c4df",
  accent: "#dfd7ff",
  mint: "#a6ead2",
  amber: "#f5bd72",
  card: "#1a1b2d",
  resistor: "#282a41",
  darkInk: "#171725"
};

function finiteNumber(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function safeText(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatCurrent(current) {
  if (current === 0) return "0.00 A";
  return `${current.toFixed(current < 0.01 ? 3 : 2)} A`;
}

/** Calculate loop current in amperes from volts and series resistances. */
export function calculateCurrent(circuit = {}) {
  const mode = ["series", "transfer", "switch"].includes(circuit.mode) ? circuit.mode : "series";
  const voltage = Math.max(0, finiteNumber(circuit.voltage, mode === "transfer" ? 9 : 6));
  const first = Math.max(0, finiteNumber(circuit.first, mode === "transfer" ? 30 : 10));
  const second = Math.max(0, finiteNumber(circuit.second, mode === "transfer" ? 15 : 20));
  const openSwitch = mode === "switch" && (typeof circuit.switchOpen === "boolean" ? circuit.switchOpen : true);
  const resistance = first + second;
  return openSwitch || resistance <= 0 ? 0 : voltage / resistance;
}

function roundedRect(x, y, width, height, radius, attrs = "") {
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" ${attrs}/>`;
}

function anchorGroup(name, x, y, contents, viewWidth, viewHeight, extra = "") {
  const anchorX = (x / viewWidth).toFixed(4);
  const anchorY = (y / viewHeight).toFixed(4);
  return `<g data-part="${name}" data-anchor-x="${anchorX}" data-anchor-y="${anchorY}" ${extra}>${contents}</g>`;
}

function resistor({ x, y, width, value, selected, anchorName, viewWidth, viewHeight }) {
  const centerX = x + width / 2;
  const border = selected ? palette.amber : palette.wire;
  const fill = selected ? palette.amber : palette.resistor;
  const labelColor = selected ? palette.amber : palette.ink;
  const label = `<text x="${centerX}" y="${y - 14}" class="resistor-label" fill="${labelColor}" text-anchor="middle">${safeText(value)} Ω</text>`;
  const body = roundedRect(x, y - 13, width, 26, 7, `fill="${fill}" stroke="${border}" stroke-width="1.7"`);
  return anchorGroup(anchorName, centerX, y, `${label}${body}`, viewWidth, viewHeight, `aria-label="${safeText(value)} ohm resistor"`);
}

function probe(name, x, y, active, label, viewWidth, viewHeight, selected) {
  const radius = 17;
  const fill = active ? palette.mint : palette.accent;
  const ring = selected ? `<circle cx="${x}" cy="${y}" r="${radius + 5}" fill="none" stroke="${palette.amber}" stroke-width="2"/>` : '';
  const content = `${ring}<circle cx="${x}" cy="${y}" r="${radius}" fill="${fill}" stroke="${palette.darkInk}" stroke-width="1.5"/><text x="${x}" y="${y + 5}" fill="${palette.darkInk}" text-anchor="middle" class="probe-label">${label}</text>`;
  return anchorGroup(name, x, y, content, viewWidth, viewHeight, `aria-label="Probe ${label}"`);
}

function currentArrow(x1, y1, x2, y2, markerId) {
  return `<path d="M ${x1} ${y1} L ${x2} ${y2}" class="current-arrow" marker-end="url(#${markerId})"/>`;
}

function switchSymbol(cx, cy, open, selected, viewWidth, viewHeight) {
  const color = selected ? palette.amber : palette.wire;
  const left = cx - 13;
  const right = cx + 13;
  const terminalY = cy;
  const leverY = open ? cy - 15 : cy;
  const line = open
    ? `<path d="M ${left} ${terminalY} L ${right - 2} ${leverY}"/>`
    : `<path d="M ${left} ${terminalY} L ${right} ${terminalY}"/>`;
  const inner = `<circle cx="${left}" cy="${terminalY}" r="3.3"/><circle cx="${right}" cy="${terminalY}" r="3.3"/>${line ? `<g fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round">${line}</g>` : ""}`;
  return anchorGroup("switch", cx, cy - 1, inner, viewWidth, viewHeight, `aria-label="${open ? "Open" : "Closed"} switch"`);
}

function draw(container, config, root) {
  const width = Math.max(280, Math.round(container.clientWidth || 640));
  const mode = ["series", "transfer", "switch"].includes(config.mode) ? config.mode : "series";
  const voltage = Math.max(0, finiteNumber(config.voltage, mode === "transfer" ? 9 : 6));
  const first = Math.max(0, finiteNumber(config.first, mode === "transfer" ? 30 : 10));
  const second = Math.max(0, finiteNumber(config.second, mode === "transfer" ? 15 : 20));
  const showMeters = Boolean(config.showMeters);
  const openSwitch = mode === "switch" && (typeof config.switchOpen === "boolean" ? config.switchOpen : true);
  const highlight = config.highlight;
  const selectedFirst = highlight === "first" || highlight === 1;
  const selectedSecond = highlight === "second" || highlight === 2 || highlight === true;
  const selectedSwitch = highlight === "switch";
  const current = calculateCurrent({ mode, voltage, first, second, switchOpen: openSwitch });
  const currentText = formatCurrent(current);
  const mobile = width < 500;
  const height = showMeters && mobile ? 340 : 270;
  const leftX = width * 0.11;
  const rightX = width * 0.89;
  const topY = mobile ? 75 : 82;
  const bottomY = mobile ? 207 : 215;
  const resistorWidth = Math.min(136, width * (mobile ? 0.17 : 0.16));
  const firstX = width * 0.25;
  const secondX = width * 0.60;
  const resistorEnd1 = firstX + resistorWidth;
  const resistorEnd2 = secondX + resistorWidth;
  const switchX = (resistorEnd1 + secondX) / 2;
  const beforeProbeX = leftX + 16;
  const afterProbeX = Math.min(rightX - 16, resistorEnd2 + (rightX - resistorEnd2) * 0.50);

  let pointA = { x: (resistorEnd1 + secondX) / 2, y: topY };
  let pointB = { x: rightX, y: topY + (bottomY - topY) * 0.56 };
  if (mode === "transfer") {
    pointA = { x: rightX, y: topY + (bottomY - topY) * 0.56 };
    pointB = { x: leftX, y: topY + (bottomY - topY) * 0.56 };
  } else if (mode === "switch") {
    pointA = { x: (resistorEnd1 + switchX - 13) / 2, y: topY };
    if (config.probeB === "before") pointB = { x: beforeProbeX, y: topY };
  } else if (config.probeB === "before") {
    pointB = { x: beforeProbeX, y: topY };
  } else if (config.probeB === "after") {
    pointB = { x: afterProbeX, y: topY };
  }

  const currentVisible = showMeters;
  const loopTopSegments = mode === "switch"
    ? `<path d="M ${leftX} ${topY} H ${firstX}"/><path d="M ${resistorEnd1} ${topY} H ${switchX - 13}"/><path d="M ${switchX + 13} ${topY} H ${secondX}"/><path d="M ${resistorEnd2} ${topY} H ${rightX}"/>`
    : `<path d="M ${leftX} ${topY} H ${firstX}"/><path d="M ${resistorEnd1} ${topY} H ${secondX}"/><path d="M ${resistorEnd2} ${topY} H ${rightX}"/>`;

  const grid = [];
  for (let x = 22; x < width; x += 24) {
    for (let y = 16; y < height - (showMeters ? 72 : 10); y += 24) {
      grid.push(`<circle cx="${x}" cy="${y}" r="1" fill="${palette.grid}" opacity=".5"/>`);
    }
  }

  const wireParts = `<g class="circuit-wires" fill="none" stroke="${palette.wire}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${loopTopSegments}<path d="M ${leftX} ${topY} V ${bottomY}"/><path d="M ${rightX} ${topY} V ${bottomY}"/><path d="M ${leftX} ${bottomY} H ${width / 2 - 11}"/><path d="M ${width / 2 + 11} ${bottomY} H ${rightX}"/></g>`;

  const battery = `<g class="battery" stroke="${palette.wire}" stroke-width="3" stroke-linecap="round"><path d="M ${width / 2 - 11} ${bottomY - 15} V ${bottomY + 15}"/><path d="M ${width / 2 + 11} ${bottomY - 9} V ${bottomY + 9}"/><text x="${width / 2 - 22}" y="${bottomY - 19}" fill="${palette.ink}" stroke="none" class="battery-sign">+</text><text x="${width / 2}" y="${bottomY + 31}" fill="${palette.ink}" stroke="none" text-anchor="middle" class="voltage-label">${safeText(voltage)} V</text></g>`;

  const firstResistor = resistor({ x: firstX, y: topY, width: resistorWidth, value: first, selected: selectedFirst, anchorName: "first", viewWidth: width, viewHeight: height });
  const secondResistor = resistor({ x: secondX, y: topY, width: resistorWidth, value: second, selected: selectedSecond, anchorName: "second", viewWidth: width, viewHeight: height });
  const switchSvg = mode === "switch" ? switchSymbol(switchX, topY, openSwitch, selectedSwitch, width, height) : "";

  let arrows = "";
  if (currentVisible && !openSwitch) {
    arrows = [
      currentArrow(leftX + 21, topY, leftX + 47, topY, root.markerId),
      currentArrow(rightX, topY + 24, rightX, topY + 48, root.markerId),
      currentArrow(rightX - 28, bottomY, rightX - 53, bottomY, root.markerId),
      currentArrow(leftX, bottomY - 26, leftX, bottomY - 50, root.markerId)
    ].join("");
  }

  const meterY = mobile ? 267 : 124;
  const meterW = Math.min(155, width * 0.34);
  const meterH = 58;
  const meterA = `<g class="meter"><rect x="${width * 0.14}" y="${meterY}" width="${meterW}" height="${meterH}" rx="10" fill="${palette.card}" stroke="#4b4d69" stroke-width="1.2"/><text x="${width * 0.14 + 13}" y="${meterY + 19}" class="meter-label" fill="${palette.muted}">METER A</text><text x="${width * 0.14 + 13}" y="${meterY + 45}" class="meter-value" fill="${palette.mint}">${safeText(currentText)}</text></g>`;
  const meterB = `<g class="meter"><rect x="${width * 0.52}" y="${meterY}" width="${meterW}" height="${meterH}" rx="10" fill="${palette.card}" stroke="#4b4d69" stroke-width="1.2"/><text x="${width * 0.52 + 13}" y="${meterY + 19}" class="meter-label" fill="${palette.muted}">METER B</text><text x="${width * 0.52 + 13}" y="${meterY + 45}" class="meter-value" fill="${palette.mint}">${safeText(currentText)}</text></g>`;
  const meters = showMeters ? `${meterA}${meterB}` : "";

  const a = probe("a", pointA.x, pointA.y, showMeters, "A", width, height, highlight === 'a');
  const b = probe("b", pointB.x, pointB.y, showMeters, "B", width, height, highlight === 'b');
  const probeColor = showMeters ? palette.mint : palette.accent;

  const descriptions = [];
  if (mode === "switch") descriptions.push(`a ${openSwitch ? "open" : "closed"} switch`);
  descriptions.push(`${voltage} volt source`, `${first} ohm resistor`, `${second} ohm resistor`);
  if (mode === "transfer") descriptions.push("probe B at the left side of the loop and probe A at the right side");
  else descriptions.push(`probe A before the second resistor and probe B ${config.probeB === "before" ? "also before" : "after"} the second resistor`);
  if (showMeters) descriptions.push(`meters A and B each read ${currentText}`);
  const label = `Series circuit: ${descriptions.join(", ")}.`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="${safeText(label)}" class="circuit-svg" data-mode="${mode}">
    <title>${safeText(label)}</title>
    <desc>Two resistors and a battery are arranged in a single path.</desc>
    <defs><marker id="${root.markerId}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="${palette.mint}"/></marker></defs>
    <g aria-hidden="true">${grid.join("")}</g>
    ${wireParts}
    ${firstResistor}
    ${secondResistor}
    ${switchSvg}
    ${battery}
    <g class="current-arrows" fill="none" stroke="${palette.mint}" stroke-width="2.6" stroke-linecap="round">${arrows}</g>
    <g aria-label="Measurement points" fill="none" stroke="${probeColor}">${a}${b}</g>
    ${meters}
  </svg>`;

  root.svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  root.svg.setAttribute("height", String(height));
  root.svg.setAttribute("aria-label", label);
  root.svg.dataset.mode = mode;
  root.svg.innerHTML = svg.slice(svg.indexOf(">") + 1, svg.lastIndexOf("</svg>"));
  root.svg.querySelector("marker")?.setAttribute("id", root.markerId);
  root.svg.style.display = "block";
  root.svg.style.width = "100%";
  root.svg.style.height = `${height}px`;
  root.svg.style.overflow = "visible";
  root.svg.classList.add("circuit-svg");
  root.svg.setAttribute("role", "img");
  root.svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  root.svg.setAttribute("data-mode", mode);

  // Canvas-like SVG typography stays readable on small screens without raster scaling.
  if (!root.style) {
    root.style = container.ownerDocument.createElement("style");
    root.style.textContent = `
      .circuit-svg text { font-family: Inter, system-ui, sans-serif; }
      .circuit-svg .resistor-label { font-size: 16px; font-weight: 700; }
      .circuit-svg .probe-label { font-size: 15px; font-weight: 750; }
      .circuit-svg .battery-sign { font-size: 17px; font-weight: 700; }
      .circuit-svg .voltage-label { font-size: 16px; font-weight: 650; }
      .circuit-svg .meter-label { font-size: 11px; font-weight: 700; letter-spacing: .03em; }
      .circuit-svg .meter-value { font-size: 20px; font-weight: 750; }
      .circuit-svg .current-arrow { stroke-width: 2.6px; }
    `;
    container.ownerDocument.head.append(root.style);
  }

  return current;
}

/**
 * Draw the Circuit Lab's series-circuit model.
 *
 * The values are in volts and ohms. The numeric return value is the loop
 * current in amperes, independent of the SVG presentation.
 */
export function renderDiagram(container, options = {}) {
  if (!container || !container.ownerDocument) {
    throw new TypeError("renderDiagram requires a DOM container element");
  }

  let root = instances.get(container);
  if (!root) {
    const document = container.ownerDocument;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const markerId = `circuit-arrow-${++nextInstance}`;
    svg.classList.add("circuit-svg");
    container.replaceChildren(svg);
    root = { svg, markerId, style: null, config: options, observer: null };
    instances.set(container, root);
    if (typeof ResizeObserver === "function") {
      root.observer = new ResizeObserver(() => draw(container, root.config, root));
      root.observer.observe(container);
    } else {
      root.onResize = () => draw(container, root.config, root);
      container.ownerDocument.defaultView?.addEventListener("resize", root.onResize);
    }
  } else if (root.svg.parentNode !== container) {
    container.replaceChildren(root.svg);
  }

  root.config = { ...options };
  return draw(container, root.config, root);
}
