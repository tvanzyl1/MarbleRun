const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const ui = {
  scoreValue: document.getElementById("scoreValue"),
  costValue: document.getElementById("costValue"),
  selectedValue: document.getElementById("selectedValue"),
  timerValue: document.getElementById("timerValue"),
  hintText: document.getElementById("hintText"),
  bestScoreValue: document.getElementById("bestScoreValue"),
  statusValue: document.getElementById("statusValue"),
  hazardToggle: document.getElementById("hazardToggle"),
  timedToggle: document.getElementById("timedToggle"),
  playButton: document.getElementById("playButton"),
  startButton: document.getElementById("startButton"),
  clearButton: document.getElementById("clearButton"),
  resetButton: document.getElementById("resetButton"),
  rotateLeftButton: document.getElementById("rotateLeftButton"),
  rotateRightButton: document.getElementById("rotateRightButton"),
  shapeTray: document.getElementById("shapeTray"),
  overlay: document.getElementById("overlay"),
  overlayEyebrow: document.getElementById("overlayEyebrow"),
  overlayTitle: document.getElementById("overlayTitle"),
  overlayBody: document.getElementById("overlayBody"),
  overlayPrimary: document.getElementById("overlayPrimary"),
  overlaySecondary: document.getElementById("overlaySecondary")
};

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const GRID = 24;
const FLOOR_Y = HEIGHT - 22;
const STORAGE_KEY = "neon-marble-drop-save";

const shapeCatalog = [
  { type: "ramp", name: "Ramp", cost: 35, color: "#5ce7ff" },
  { type: "curve", name: "Curve", cost: 55, color: "#8bff9f" },
  { type: "bumper", name: "Bumper", cost: 65, color: "#ffd66b" },
  { type: "funnel", name: "Funnel", cost: 80, color: "#ff5ebc" },
  { type: "platform", name: "Platform", cost: 25, color: "#7ab8ff" },
  { type: "spring", name: "Spring Pad", cost: 95, color: "#ff9c54" },
  { type: "erase", name: "Erase", cost: 0, color: "#ff7b61" }
];

const pieceDimensions = {
  ramp: { width: 144, height: 30 },
  curve: { width: 110, height: 110 },
  bumper: { width: 74, height: 74 },
  funnel: { width: 154, height: 110 },
  platform: { width: 144, height: 24 },
  spring: { width: 100, height: 28 }
};

function createMarble() {
  return { x: 0, y: 92, vx: 0, vy: 0, r: 14, active: false, trail: [], spin: 0 };
}

function createBucket() {
  return { x: 0, y: HEIGHT - 112, width: 74, height: 72, wobble: 0, glow: 0 };
}

const state = {
  mode: "menu",
  scoreBase: 1000,
  score: 1000,
  selectedShape: "ramp",
  rotationIndex: 0,
  dragPointer: { x: WIDTH * 0.3, y: HEIGHT * 0.35, inside: false },
  pieces: [],
  particles: [],
  floaters: [],
  pulses: [],
  hazards: [],
  buildTimer: 15,
  bestScore: 0,
  config: { hazards: false, timed: false },
  marble: createMarble(),
  bucket: createBucket(),
  stillTime: 0,
  lastTime: 0,
  screenShake: 0
};

function createHazards() {
  if (!state.config.hazards) return [];
  return [
    { kind: "blackHole", x: WIDTH * 0.62, y: HEIGHT * 0.38, radius: 28, influence: 150, phase: Math.random() * Math.PI * 2 },
    { kind: "fireRing", x: WIDTH * 0.3, y: HEIGHT * 0.67, radius: 42, phase: Math.random() * Math.PI * 2 }
  ];
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function setupRunLayout() {
  const marbleX = snap(randomBetween(160, WIDTH * 0.38));
  let bucketX = snap(randomBetween(WIDTH * 0.58, WIDTH - 120));
  let attempts = 0;

  while (Math.abs(bucketX - marbleX) < 280 && attempts < 10) {
    bucketX = snap(randomBetween(WIDTH * 0.52, WIDTH - 120));
    attempts += 1;
  }

  state.marble = createMarble();
  state.bucket = createBucket();
  state.marble.x = marbleX;
  state.bucket.x = bucketX;
}

function loadSave() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    state.bestScore = Number.isFinite(parsed.bestScore) ? parsed.bestScore : 0;
    state.config.hazards = Boolean(parsed.hazards);
    state.config.timed = Boolean(parsed.timed);
  } catch {
    state.bestScore = 0;
  }
}

function savePrefs() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    bestScore: state.bestScore,
    hazards: state.config.hazards,
    timed: state.config.timed
  }));
}

function getShapeCost(type) {
  return shapeCatalog.find((shape) => shape.type === type)?.cost ?? 0;
}

function getShapeName(type) {
  return shapeCatalog.find((shape) => shape.type === type)?.name ?? "Unknown";
}

function getPieceSize(type, rotation) {
  const size = pieceDimensions[type] ?? { width: 80, height: 80 };
  if ((rotation % 2) === 1 && ["ramp", "platform", "spring", "funnel"].includes(type)) {
    return { width: size.height, height: size.width };
  }
  return size;
}

function buildTray() {
  ui.shapeTray.innerHTML = "";
  shapeCatalog.forEach((shape) => {
    const button = document.createElement("button");
    button.className = "shape-button";
    button.type = "button";
    button.dataset.shape = shape.type;
    button.innerHTML = `<strong>${shape.name}</strong><span>${shape.cost === 0 ? "Tool" : `-${shape.cost} pts`}</span>`;
    button.addEventListener("click", () => selectShape(shape.type));
    ui.shapeTray.appendChild(button);
  });
}

function selectShape(type) {
  state.selectedShape = type;
  syncUI();
}

function syncUI() {
  ui.scoreValue.textContent = Math.round(state.score);
  ui.costValue.textContent = getShapeCost(state.selectedShape) === 0 ? "Free" : getShapeCost(state.selectedShape);
  ui.selectedValue.textContent = getShapeName(state.selectedShape);
  ui.bestScoreValue.textContent = Math.round(state.bestScore);
  ui.statusValue.textContent = state.mode[0].toUpperCase() + state.mode.slice(1);
  ui.timerValue.textContent = state.config.timed && (state.mode === "build" || state.mode === "countdown")
    ? `${Math.max(0, state.buildTimer).toFixed(1)}s`
    : state.mode === "running" ? "Live" : "Ready";
  ui.startButton.disabled = !(state.mode === "build" || state.mode === "countdown");
  ui.clearButton.disabled = !(state.mode === "build" || state.mode === "countdown");
  ui.rotateLeftButton.disabled = !(state.mode === "build" || state.mode === "countdown");
  ui.rotateRightButton.disabled = !(state.mode === "build" || state.mode === "countdown");
  ui.playButton.disabled = !(state.mode === "menu" || state.mode === "won" || state.mode === "lost");
  ui.hazardToggle.checked = state.config.hazards;
  ui.timedToggle.checked = state.config.timed;
  ui.hintText.textContent = ({
    menu: "Pick a mode and hit Play to open the machine.",
    build: "Drag over the field to preview. Click or tap to place. Use Erase to refund a piece.",
    countdown: "Time crunch is live. Keep building or press Start before the auto-drop.",
    running: "The marble is in motion. Ride the bounce and watch the bucket.",
    won: "Bucket secured. Spend less, score more.",
    lost: "The marble has left the chat. Reset and try a cleaner route."
  })[state.mode];
  [...ui.shapeTray.children].forEach((button) => button.classList.toggle("active", button.dataset.shape === state.selectedShape));
}

function pulseAt(x, y, color, radius) {
  state.pulses.push({ x, y, color, radius, life: 0.55 });
}

function addFloater(text, x, y, color, size) {
  state.floaters.push({ text, x, y, vy: -24, life: 1, color, size });
}

function spawnBurst(x, y, count, palette) {
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const speed = 50 + Math.random() * 130;
    state.particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0.8 + Math.random() * 0.5, radius: 2 + Math.random() * 4, color: palette[i % palette.length] });
  }
}

function updateOverlay(reason = "") {
  if (state.mode === "menu") {
    ui.overlay.classList.add("visible");
    ui.overlayEyebrow.textContent = "Toy Machine Online";
    ui.overlayTitle.textContent = "Plot the perfect bounce.";
    ui.overlayBody.textContent = "Build a glowing route with pricey toy-track pieces, then launch the marble and see if the bucket approves your spending.";
    ui.overlayPrimary.textContent = "Play";
    ui.overlaySecondary.textContent = "Toggle Modes";
    return;
  }
  if (state.mode === "won") {
    ui.overlay.classList.add("visible");
    ui.overlayEyebrow.textContent = "Clear";
    ui.overlayTitle.textContent = "Bucket secured!";
    ui.overlayBody.textContent = `Final score: ${Math.round(state.score)}. ${state.config.hazards ? "Hazards were live." : "Clean board."} ${state.config.timed ? "Time crunch cleared." : "No timer pressure."}`;
    ui.overlayPrimary.textContent = "Play Again";
    ui.overlaySecondary.textContent = "Mode Select";
    return;
  }
  if (state.mode === "lost") {
    ui.overlay.classList.add("visible");
    ui.overlayEyebrow.textContent = "Run Failed";
    ui.overlayTitle.textContent = "The route needed one more bounce.";
    ui.overlayBody.textContent = `${reason || "The marble slipped away."} Final score: ${Math.round(state.score)}. Reset fast and rebuild smarter.`;
    ui.overlayPrimary.textContent = "Retry";
    ui.overlaySecondary.textContent = "Mode Select";
    return;
  }
  ui.overlay.classList.remove("visible");
}

function resetGame(mode = "build") {
  state.mode = mode;
  state.score = state.scoreBase;
  state.pieces = [];
  state.particles = [];
  state.floaters = [];
  state.pulses = [];
  setupRunLayout();
  state.hazards = createHazards();
  state.buildTimer = 15;
  state.stillTime = 0;
  state.screenShake = 0;
  syncUI();
  updateOverlay();
}

function beginBuild() {
  resetGame("build");
}

function startRun() {
  if (!(state.mode === "build" || state.mode === "countdown")) return;
  state.mode = "running";
  state.marble.active = true;
  state.marble.vx = 0.4;
  state.marble.vy = 2.2;
  state.stillTime = 0;
  state.bucket.glow = 1;
  pulseAt(state.marble.x, state.marble.y, "#5ce7ff", 48);
  addFloater("DROP!", state.marble.x, state.marble.y - 28, "#5ce7ff", 26);
  syncUI();
  updateOverlay();
}

function finishRun(won, reason) {
  state.mode = won ? "won" : "lost";
  state.marble.active = false;
  if (won) {
    state.bucket.wobble = 1.8;
    state.bucket.glow = 2;
    pulseAt(state.bucket.x, state.bucket.y, "#8bff9f", 90);
    addFloater("Bucket secured!", state.bucket.x, state.bucket.y - 30, "#8bff9f", 30);
    spawnBurst(state.bucket.x, state.bucket.y, 24, ["#8bff9f", "#5ce7ff", "#ffd66b", "#ff5ebc"]);
    if (state.score > state.bestScore) {
      state.bestScore = state.score;
      savePrefs();
    }
  } else {
    state.screenShake = 12;
    pulseAt(state.marble.x, Math.min(state.marble.y, HEIGHT - 30), "#ff7b61", 76);
    addFloater(reason, state.marble.x, Math.min(state.marble.y, HEIGHT - 50), "#ff7b61", 24);
    spawnBurst(state.marble.x, Math.min(state.marble.y, HEIGHT - 20), 16, ["#ff7b61", "#ffd66b", "#ffffff"]);
  }
  syncUI();
  updateOverlay(reason);
}

function snap(value) {
  return Math.round(value / GRID) * GRID;
}

function rectIntersect(ax, ay, aw, ah, bx, by, bw, bh) {
  return Math.abs(ax - bx) * 2 < aw + bw && Math.abs(ay - by) * 2 < ah + bh;
}

function getPointerPosition(event) {
  const rect = canvas.getBoundingClientRect();
  const clientX = event.clientX ?? event.touches?.[0]?.clientX ?? event.changedTouches?.[0]?.clientX ?? 0;
  const clientY = event.clientY ?? event.touches?.[0]?.clientY ?? event.changedTouches?.[0]?.clientY ?? 0;
  return { x: ((clientX - rect.left) / rect.width) * WIDTH, y: ((clientY - rect.top) / rect.height) * HEIGHT };
}

function updatePointer(event) {
  const pos = getPointerPosition(event);
  state.dragPointer.x = pos.x;
  state.dragPointer.y = pos.y;
  state.dragPointer.inside = pos.x >= 0 && pos.y >= 0 && pos.x <= WIDTH && pos.y <= HEIGHT;
}

function intersectsCriticalZones(x, y, dims) {
  const marbleZone = { x: state.marble.x, y: state.marble.y, width: 110, height: 90 };
  const bucketZone = { x: state.bucket.x, y: state.bucket.y, width: state.bucket.width + 46, height: state.bucket.height + 32 };
  if (rectIntersect(x, y, dims.width, dims.height, marbleZone.x, marbleZone.y, marbleZone.width, marbleZone.height)) return true;
  if (rectIntersect(x, y, dims.width, dims.height, bucketZone.x, bucketZone.y, bucketZone.width, bucketZone.height)) return true;
  return state.pieces.some((piece) => {
    const other = getPieceSize(piece.type, piece.rotation);
    return rectIntersect(x, y, dims.width + 12, dims.height + 12, piece.x, piece.y, other.width + 12, other.height + 12);
  });
}

function getPlacementPreview() {
  const type = state.selectedShape;
  const x = snap(state.dragPointer.x);
  const y = snap(state.dragPointer.y);
  const dims = getPieceSize(type, state.rotationIndex);
  let valid = state.dragPointer.inside;
  if (type !== "erase") {
    valid = valid && x - dims.width / 2 > 14 && x + dims.width / 2 < WIDTH - 14 && y - dims.height / 2 > 40 && y + dims.height / 2 < FLOOR_Y - 10 && !intersectsCriticalZones(x, y, dims);
  }
  return { x, y, valid, type };
}

function removePieceAt(x, y) {
  for (let i = state.pieces.length - 1; i >= 0; i -= 1) {
    const piece = state.pieces[i];
    const dims = getPieceSize(piece.type, piece.rotation);
    if (Math.abs(x - piece.x) <= dims.width / 2 && Math.abs(y - piece.y) <= dims.height / 2) {
      state.pieces.splice(i, 1);
      return piece;
    }
  }
  return null;
}

function pointerPlace(event) {
  updatePointer(event);
  if (!(state.mode === "build" || state.mode === "countdown")) return;
  const placement = getPlacementPreview();
  if (!placement.valid) {
    pulseAt(state.dragPointer.x, state.dragPointer.y, "#ff7b61", 34);
    addFloater("Nope", state.dragPointer.x, state.dragPointer.y - 12, "#ff7b61", 16);
    return;
  }
  if (state.selectedShape === "erase") {
    const removed = removePieceAt(placement.x, placement.y);
    if (removed) {
      state.score += removed.cost;
      addFloater(`+${removed.cost}`, placement.x, placement.y - 12, "#8bff9f", 16);
      pulseAt(placement.x, placement.y, "#8bff9f", 30);
      syncUI();
    }
    return;
  }
  const shape = shapeCatalog.find((entry) => entry.type === state.selectedShape);
  const piece = { id: `${Date.now()}-${Math.random()}`, type: state.selectedShape, x: placement.x, y: placement.y, rotation: state.rotationIndex, cost: shape.cost, color: shape.color };
  state.pieces.push(piece);
  state.score -= piece.cost;
  addFloater(`-${piece.cost}`, piece.x, piece.y - 14, piece.color, 18);
  pulseAt(piece.x, piece.y, piece.color, 36);
  spawnBurst(piece.x, piece.y, 7, [piece.color, "#ffffff"]);
  syncUI();
}

function rotateSelected(direction) {
  if (!(state.mode === "build" || state.mode === "countdown")) return;
  const step = direction === "left" ? -1 : 1;
  const max = state.selectedShape === "ramp" ? 2 : 4;
  state.rotationIndex = (state.rotationIndex + step + max) % max;
  syncUI();
}

function impact(x, y, color, strength) {
  if (strength < 80) return;
  pulseAt(x, y, color, Math.min(70, 18 + strength * 0.08));
  spawnBurst(x, y, 5, [color, "#ffffff"]);
  state.screenShake = Math.min(16, state.screenShake + strength * 0.015);
}

function collideSegment(marble, x1, y1, x2, y2, bounce, color) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSq = dx * dx + dy * dy;
  const t = Math.max(0, Math.min(1, ((marble.x - x1) * dx + (marble.y - y1) * dy) / lengthSq));
  const px = x1 + dx * t;
  const py = y1 + dy * t;
  const ox = marble.x - px;
  const oy = marble.y - py;
  const dist = Math.hypot(ox, oy);
  if (dist <= marble.r + 7) {
    const nx = ox / (dist || 1);
    const ny = oy / (dist || 1);
    marble.x = px + nx * (marble.r + 7);
    marble.y = py + ny * (marble.r + 7);
    const dot = marble.vx * nx + marble.vy * ny;
    if (dot < 0) {
      marble.vx -= (1 + bounce) * dot * nx;
      marble.vy -= (1 + bounce) * dot * ny;
      marble.vx += dx / Math.sqrt(lengthSq) * 6;
      impact(px, py, color, Math.abs(dot) * 1.4);
    }
  }
}

function collideCircle(marble, cx, cy, radius, bounce, color) {
  const dx = marble.x - cx;
  const dy = marble.y - cy;
  const dist = Math.hypot(dx, dy);
  const minDist = radius + marble.r;
  if (dist < minDist && dist > 0.0001) {
    const nx = dx / dist;
    const ny = dy / dist;
    marble.x = cx + nx * minDist;
    marble.y = cy + ny * minDist;
    const dot = marble.vx * nx + marble.vy * ny;
    if (dot < 0) {
      marble.vx -= (1 + bounce) * dot * nx;
      marble.vy -= (1 + bounce) * dot * ny;
      marble.vx += nx * 24;
      marble.vy += ny * 24;
      impact(marble.x, marble.y, color, Math.abs(dot) * 2);
    }
  }
}

function collidePlatform(marble, piece, spring) {
  const dims = getPieceSize(piece.type, piece.rotation);
  const vertical = piece.rotation % 2 === 1;
  if (!vertical) {
    collideSegment(marble, piece.x - dims.width / 2, piece.y, piece.x + dims.width / 2, piece.y, spring ? 1.25 : 0.62, spring ? "#ff9c54" : piece.color);
    if (spring && Math.abs(marble.x - piece.x) < dims.width / 2 && Math.abs(marble.y - piece.y) < 30) {
      marble.vy = -Math.max(440, Math.abs(marble.vy) + 280);
      marble.vx *= 0.92;
      pulseAt(piece.x, piece.y, "#ff9c54", 44);
    }
  } else {
    collideSegment(marble, piece.x, piece.y - dims.width / 2, piece.x, piece.y + dims.width / 2, spring ? 1.1 : 0.58, spring ? "#ff9c54" : piece.color);
  }
}

function collideRamp(marble, piece) {
  const half = 72;
  if (piece.rotation % 2 === 0) collideSegment(marble, piece.x - half, piece.y + 14, piece.x + half, piece.y - 14, 0.72, piece.color);
  else collideSegment(marble, piece.x - half, piece.y - 14, piece.x + half, piece.y + 14, 0.72, piece.color);
}

function collideCurve(marble, piece) {
  const radius = 52;
  const anchors = [
    { x: piece.x - 18, y: piece.y - 18, sx: 1, sy: 1 },
    { x: piece.x + 18, y: piece.y - 18, sx: -1, sy: 1 },
    { x: piece.x + 18, y: piece.y + 18, sx: -1, sy: -1 },
    { x: piece.x - 18, y: piece.y + 18, sx: 1, sy: -1 }
  ];
  const anchor = anchors[piece.rotation % 4];
  const dx = marble.x - anchor.x;
  const dy = marble.y - anchor.y;
  if (Math.sign(dx || anchor.sx) !== anchor.sx || Math.sign(dy || anchor.sy) !== anchor.sy) return;
  const dist = Math.hypot(dx, dy);
  const surface = radius - marble.r;
  if (dist > surface - 10 && dist < surface + 20) {
    const nx = dx / (dist || 1);
    const ny = dy / (dist || 1);
    const tx = -ny;
    const ty = nx;
    marble.x = anchor.x + nx * surface;
    marble.y = anchor.y + ny * surface;
    const dot = marble.vx * nx + marble.vy * ny;
    const tangentSpeed = marble.vx * tx + marble.vy * ty;
    if (dot < 0) {
      marble.vx -= dot * nx * 1.72;
      marble.vy -= dot * ny * 1.72;
      impact(marble.x, marble.y, piece.color, Math.abs(dot) * 1.5);
    }

    const gravityAlongTangent = 140 * (ty >= 0 ? 1 : -1);
    const carriedSpeed = Math.abs(tangentSpeed) < 120
      ? tangentSpeed + gravityAlongTangent
      : tangentSpeed * 1.01;
    const normalCarry = Math.max(0, marble.vx * nx + marble.vy * ny) * 0.08;
    marble.vx = tx * carriedSpeed + nx * normalCarry;
    marble.vy = ty * carriedSpeed + ny * normalCarry;
  }
}

function collideFunnel(marble, piece) {
  const w = 140;
  const h = 84;
  const rotation = piece.rotation % 4;
  if (rotation === 0) {
    collideSegment(marble, piece.x - w / 2, piece.y - h / 2, piece.x - 18, piece.y + h / 2, 0.68, piece.color);
    collideSegment(marble, piece.x + w / 2, piece.y - h / 2, piece.x + 18, piece.y + h / 2, 0.68, piece.color);
  } else if (rotation === 2) {
    collideSegment(marble, piece.x - 18, piece.y - h / 2, piece.x - w / 2, piece.y + h / 2, 0.68, piece.color);
    collideSegment(marble, piece.x + 18, piece.y - h / 2, piece.x + w / 2, piece.y + h / 2, 0.68, piece.color);
  } else if (rotation === 1) {
    collideSegment(marble, piece.x - h / 2, piece.y - w / 2, piece.x + h / 2, piece.y - 18, 0.68, piece.color);
    collideSegment(marble, piece.x - h / 2, piece.y + w / 2, piece.x + h / 2, piece.y + 18, 0.68, piece.color);
  } else {
    collideSegment(marble, piece.x - h / 2, piece.y - 18, piece.x + h / 2, piece.y - w / 2, 0.68, piece.color);
    collideSegment(marble, piece.x - h / 2, piece.y + 18, piece.x + h / 2, piece.y + w / 2, 0.68, piece.color);
  }
}

function collideWithPiece(marble, piece) {
  if (piece.type === "ramp") collideRamp(marble, piece);
  else if (piece.type === "platform") collidePlatform(marble, piece, false);
  else if (piece.type === "spring") collidePlatform(marble, piece, true);
  else if (piece.type === "bumper") collideCircle(marble, piece.x, piece.y, 28, 1.1, piece.color);
  else if (piece.type === "curve") collideCurve(marble, piece);
  else if (piece.type === "funnel") collideFunnel(marble, piece);
}

function updateHazards(dt) {
  state.hazards.forEach((hazard) => {
    hazard.phase += dt * (hazard.kind === "blackHole" ? 1.4 : 3.1);
    if (hazard.kind === "blackHole") {
      const dx = hazard.x - state.marble.x;
      const dy = hazard.y - state.marble.y;
      const dist = Math.hypot(dx, dy) || 0.001;
      if (dist < hazard.influence) {
        const pull = (1 - dist / hazard.influence) * 480;
        state.marble.vx += (dx / dist) * pull * dt;
        state.marble.vy += (dy / dist) * pull * dt;
      }
      if (dist < hazard.radius * 0.72) finishRun(false, "The black hole ate the marble.");
    }
    if (hazard.kind === "fireRing") {
      const dx = state.marble.x - hazard.x;
      const dy = state.marble.y - hazard.y;
      const dist = Math.hypot(dx, dy);
      const band = Math.abs(dist - hazard.radius);
      if (band < state.marble.r + 5) {
        state.marble.vy = -Math.abs(state.marble.vy) * 0.35;
        state.marble.vx += Math.sign(dx || 1) * 40;
        pulseAt(hazard.x, hazard.y, "#ff7b61", hazard.radius + 20);
        finishRun(false, "The fire ring scorched the marble.");
      }
    }
  });
}

function updateMarble(dt) {
  const marble = state.marble;
  marble.vy += 700 * dt;
  marble.vx *= 0.9995;
  marble.x += marble.vx * dt;
  marble.y += marble.vy * dt;
  marble.spin += marble.vx * dt * 0.08;
  marble.trail.push({ x: marble.x, y: marble.y, life: 0.45 });
  if (marble.trail.length > 24) marble.trail.shift();
  if (marble.y + marble.r > FLOOR_Y) {
    marble.y = FLOOR_Y - marble.r;
    marble.vy *= -0.45;
    marble.vx *= 0.985;
    impact(marble.x, FLOOR_Y, "#7ab8ff", Math.abs(marble.vy));
  }
  state.pieces.forEach((piece) => collideWithPiece(marble, piece));

  const speed = Math.hypot(marble.vx, marble.vy);
  if (speed < 28 && marble.y + marble.r >= FLOOR_Y - 3) {
    state.stillTime += dt;
  } else {
    state.stillTime = 0;
  }
}

function checkEndConditions() {
  const marble = state.marble;
  if (marble.x < -60 || marble.x > WIDTH + 60 || marble.y > HEIGHT + 60 || marble.y < -80) {
    finishRun(false, "The marble slipped off the playfield.");
    return;
  }
  const bucket = state.bucket;
  const topOpeningY = bucket.y - bucket.height / 2;
  const insideBucket = marble.x > bucket.x - bucket.width * 0.22 &&
    marble.x < bucket.x + bucket.width * 0.22 &&
    marble.y + marble.r > topOpeningY - 2 &&
    marble.y < topOpeningY + 12 &&
    marble.vy > 45;
  if (insideBucket) finishRun(true, "");

  if (state.stillTime > 1.15) {
    finishRun(false, "The marble stalled before reaching the bucket.");
  }
}

function updateEffects(dt) {
  state.screenShake *= Math.max(0, 1 - dt * 8);
  state.bucket.wobble *= Math.max(0, 1 - dt * 5);
  state.bucket.glow *= Math.max(0, 1 - dt * 2.5);
  state.particles = state.particles.filter((particle) => {
    particle.life -= dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 30 * dt;
    return particle.life > 0;
  });
  state.floaters = state.floaters.filter((floater) => {
    floater.life -= dt;
    floater.y += floater.vy * dt;
    return floater.life > 0;
  });
  state.pulses = state.pulses.filter((pulse) => {
    pulse.life -= dt;
    pulse.radius += 90 * dt;
    return pulse.life > 0;
  });
  state.marble.trail.forEach((entry) => { entry.life -= dt; });
  state.marble.trail = state.marble.trail.filter((entry) => entry.life > 0);
}

function update(dt) {
  if (state.config.timed && (state.mode === "build" || state.mode === "countdown")) {
    state.mode = state.buildTimer < 15 ? "countdown" : state.mode;
    state.buildTimer -= dt;
    if (state.buildTimer <= 0) {
      state.buildTimer = 0;
      startRun();
    }
  }
  if (state.mode === "running") {
    updateMarble(dt);
    updateHazards(dt);
    checkEndConditions();
  } else {
    state.bucket.wobble *= Math.max(0, 1 - dt * 7);
  }
  updateEffects(dt);
  syncUI();
}

function roundRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + radius);
  context.lineTo(x + width, y + height - radius);
  context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  context.lineTo(x + radius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
  context.closePath();
}

function rotateCardinal(rotation) {
  ctx.rotate((Math.PI / 2) * (rotation % 4));
}

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, "#122342");
  gradient.addColorStop(1, "#08101d");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.globalAlpha = 0.14;
  for (let y = 0; y < HEIGHT; y += 32) {
    ctx.fillStyle = y % 64 === 0 ? "#7ab8ff" : "#5ce7ff";
    ctx.fillRect(0, y, WIDTH, 1);
  }
  for (let x = 0; x < WIDTH; x += 48) ctx.fillRect(x, 0, 1, HEIGHT);
  ctx.globalAlpha = 1;
  const now = performance.now() * 0.001;
  for (let i = 0; i < 18; i += 1) {
    const px = ((i * 73) + now * 28) % (WIDTH + 120) - 60;
    const py = 44 + (i * 31) % (HEIGHT - 120);
    const radius = 2 + (i % 3);
    ctx.fillStyle = i % 2 === 0 ? "rgba(255, 255, 255, 0.22)" : "rgba(92, 231, 255, 0.25)";
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawField() {
  ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
  ctx.fillRect(18, 18, WIDTH - 36, HEIGHT - 58);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, WIDTH - 36, HEIGHT - 58);
  ctx.fillStyle = "rgba(122, 184, 255, 0.18)";
  ctx.fillRect(0, FLOOR_Y, WIDTH, HEIGHT - FLOOR_Y);
  ctx.fillStyle = "rgba(92, 231, 255, 0.16)";
  ctx.fillRect(state.marble.x - 42, state.marble.y - 32, 84, 52);
  ctx.fillStyle = "#9fd7ff";
  ctx.font = "12px Trebuchet MS";
  ctx.fillText("Launch Gate", state.marble.x - 32, state.marble.y - 42);
}

function drawBanner() {
  const label = state.config.hazards && state.config.timed ? "Hazards + Time Crunch" :
    state.config.hazards ? "Hazards Online" : state.config.timed ? "Time Crunch" : "Normal Run";
  ctx.save();
  ctx.translate(WIDTH - 18, 18);
  const w = 192;
  ctx.fillStyle = "rgba(8, 16, 31, 0.74)";
  roundRect(ctx, -w, 0, w, 34, 16);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.1)";
  ctx.stroke();
  ctx.fillStyle = "#ffd66b";
  ctx.font = "bold 14px Trebuchet MS";
  ctx.textAlign = "center";
  ctx.fillText(label, -w / 2, 22);
  ctx.restore();
}

function drawHazards() {
  state.hazards.forEach((hazard) => {
    if (hazard.kind === "blackHole") {
      const ring = hazard.radius + Math.sin(hazard.phase * 2) * 4;
      const glow = ctx.createRadialGradient(hazard.x, hazard.y, 0, hazard.x, hazard.y, hazard.influence);
      glow.addColorStop(0, "rgba(189, 112, 255, 0.24)");
      glow.addColorStop(1, "rgba(189, 112, 255, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(hazard.x, hazard.y, hazard.influence, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(189, 112, 255, 0.7)";
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.arc(hazard.x, hazard.y, ring + i * 9, hazard.phase + i, hazard.phase + i + Math.PI * 1.4);
        ctx.stroke();
      }
      ctx.fillStyle = "#040109";
      ctx.beginPath();
      ctx.arc(hazard.x, hazard.y, hazard.radius, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.save();
      ctx.translate(hazard.x, hazard.y);
      ctx.rotate(hazard.phase * 0.2);
      ctx.strokeStyle = "rgba(255, 123, 97, 0.85)";
      ctx.lineWidth = 8;
      ctx.shadowBlur = 18;
      ctx.shadowColor = "#ff7b61";
      ctx.beginPath();
      ctx.arc(0, 0, hazard.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
      for (let i = 0; i < 8; i += 1) {
        const angle = (Math.PI * 2 * i) / 8;
        ctx.strokeStyle = i % 2 === 0 ? "#ffd66b" : "#ff7b61";
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * (hazard.radius - 6), Math.sin(angle) * (hazard.radius - 6));
        ctx.lineTo(Math.cos(angle) * (hazard.radius + 12), Math.sin(angle) * (hazard.radius + 12));
        ctx.stroke();
      }
      ctx.restore();
    }
  });
}

function drawPiece(piece) {
  drawShapeGeometry(piece, piece.color, `${piece.color}22`, 18);
}

function drawShapeGeometry(piece, strokeColor, fillColor, shadowBlur = 0) {
  ctx.save();
  ctx.translate(piece.x, piece.y);
  ctx.shadowBlur = shadowBlur;
  ctx.shadowColor = strokeColor;
  ctx.strokeStyle = strokeColor;
  ctx.fillStyle = fillColor;
  ctx.lineWidth = 6;
  if (piece.type === "ramp") {
    ctx.beginPath();
    if (piece.rotation % 2 === 0) { ctx.moveTo(-72, 14); ctx.lineTo(72, -14); }
    else { ctx.moveTo(-72, -14); ctx.lineTo(72, 14); }
    ctx.stroke();
  } else if (piece.type === "platform") {
    rotateCardinal(piece.rotation);
    ctx.beginPath();
    ctx.moveTo(-72, 0);
    ctx.lineTo(72, 0);
    ctx.stroke();
  } else if (piece.type === "spring") {
    rotateCardinal(piece.rotation);
    ctx.beginPath();
    ctx.moveTo(-42, 0);
    ctx.lineTo(42, 0);
    ctx.stroke();
    for (let i = -30; i <= 18; i += 12) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 8, -10);
      ctx.lineTo(i + 16, 0);
      ctx.stroke();
    }
  } else if (piece.type === "bumper") {
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (piece.type === "curve") {
    rotateCardinal(piece.rotation);
    ctx.beginPath();
    ctx.arc(-18, -18, 52, 0, Math.PI / 2);
    ctx.stroke();
  } else if (piece.type === "funnel") {
    rotateCardinal(piece.rotation);
    ctx.beginPath();
    ctx.moveTo(-70, -42);
    ctx.lineTo(-18, 42);
    ctx.lineTo(18, 42);
    ctx.lineTo(70, -42);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPreview() {
  const preview = getPlacementPreview();
  ctx.save();
  const dims = getPieceSize(preview.type, state.rotationIndex);
  ctx.globalAlpha = 0.2;
  ctx.translate(preview.x, preview.y);
  ctx.fillStyle = preview.valid ? "rgba(139,255,159,0.14)" : "rgba(255,123,97,0.14)";
  ctx.strokeStyle = preview.valid ? "rgba(139,255,159,0.55)" : "rgba(255,123,97,0.55)";
  ctx.lineWidth = 3;
  roundRect(ctx, -dims.width / 2, -dims.height / 2, dims.width, dims.height, 16);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  if (preview.type !== "erase") {
    ctx.save();
    ctx.globalAlpha = 0.9;
    drawShapeGeometry(
      { type: preview.type, x: preview.x, y: preview.y, rotation: state.rotationIndex },
      preview.valid ? "#8bff9f" : "#ff7b61",
      "rgba(0,0,0,0)",
      10
    );
    ctx.restore();
  }
}

function drawBucket() {
  const bucket = state.bucket;
  ctx.save();
  ctx.translate(bucket.x, bucket.y + Math.sin(performance.now() * 0.004) * bucket.wobble * 6);
  const bodyGlow = ctx.createRadialGradient(0, -18, 10, 0, 0, 64 + bucket.glow * 10);
  bodyGlow.addColorStop(0, "rgba(139, 255, 159, 0.3)");
  bodyGlow.addColorStop(1, "rgba(139, 255, 159, 0)");
  ctx.fillStyle = bodyGlow;
  ctx.beginPath();
  ctx.arc(0, 0, 68, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#192536";
  ctx.beginPath();
  ctx.moveTo(-bucket.width / 2, -bucket.height / 2 + 10);
  ctx.lineTo(-bucket.width / 2 + 14, bucket.height / 2);
  ctx.lineTo(bucket.width / 2 - 14, bucket.height / 2);
  ctx.lineTo(bucket.width / 2, -bucket.height / 2 + 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#8bff9f";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-bucket.width / 2 + 4, -bucket.height / 2);
  ctx.lineTo(bucket.width / 2 - 4, -bucket.height / 2);
  ctx.strokeStyle = "#dfffe6";
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.fillStyle = "#dfffe6";
  ctx.font = "bold 14px Trebuchet MS";
  ctx.textAlign = "center";
  ctx.fillText("BUCKET", 0, -bucket.height / 2 - 16);
  ctx.restore();
}

function drawMarble() {
  const marble = state.marble;
  marble.trail.forEach((entry, index) => {
    ctx.globalAlpha = entry.life * 0.35;
    ctx.fillStyle = index % 2 === 0 ? "#5ce7ff" : "#ffffff";
    ctx.beginPath();
    ctx.arc(entry.x, entry.y, marble.r * entry.life, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  const gradient = ctx.createRadialGradient(marble.x - 4, marble.y - 5, 2, marble.x, marble.y, marble.r + 4);
  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(0.4, "#5ce7ff");
  gradient.addColorStop(1, "#0076e8");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(marble.x, marble.y, marble.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.6)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(marble.x, marble.y, marble.r * 0.62, marble.spin, marble.spin + Math.PI * 1.1);
  ctx.stroke();
}

function drawEffects() {
  state.pulses.forEach((pulse) => {
    ctx.globalAlpha = pulse.life;
    ctx.strokeStyle = pulse.color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(pulse.x, pulse.y, pulse.radius, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.globalAlpha = 1;
  state.particles.forEach((particle) => {
    ctx.globalAlpha = particle.life;
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.textAlign = "center";
  state.floaters.forEach((floater) => {
    ctx.globalAlpha = floater.life;
    ctx.fillStyle = floater.color;
    ctx.font = `bold ${floater.size}px Trebuchet MS`;
    ctx.fillText(floater.text, floater.x, floater.y);
  });
  ctx.globalAlpha = 1;
}

function draw() {
  ctx.save();
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.translate((Math.random() - 0.5) * state.screenShake, (Math.random() - 0.5) * state.screenShake);
  drawBackground();
  drawField();
  drawHazards();
  state.pieces.forEach(drawPiece);
  if (state.mode === "build" || state.mode === "countdown") drawPreview();
  drawBucket();
  drawMarble();
  drawEffects();
  drawBanner();
  ctx.restore();
}

function frame(time) {
  const dt = Math.min(0.033, (time - state.lastTime) / 1000 || 0.016);
  state.lastTime = time;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

function hookEvents() {
  canvas.addEventListener("pointermove", updatePointer);
  canvas.addEventListener("pointerenter", updatePointer);
  canvas.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" || event.button === 0) pointerPlace(event);
  });
  canvas.addEventListener("touchstart", pointerPlace, { passive: true });
  window.addEventListener("keydown", (event) => { if (event.key.toLowerCase() === "r") rotateSelected("right"); });
  ui.playButton.addEventListener("click", beginBuild);
  ui.startButton.addEventListener("click", startRun);
  ui.clearButton.addEventListener("click", () => {
    if (state.mode === "build" || state.mode === "countdown") {
      state.pieces = [];
      state.score = state.scoreBase;
      addFloater("Board cleared", WIDTH * 0.5, 66, "#ffd66b", 22);
      syncUI();
    }
  });
  ui.resetButton.addEventListener("click", () => resetGame(state.mode === "menu" ? "menu" : "build"));
  ui.rotateLeftButton.addEventListener("click", () => rotateSelected("left"));
  ui.rotateRightButton.addEventListener("click", () => rotateSelected("right"));
  ui.hazardToggle.addEventListener("change", () => {
    state.config.hazards = ui.hazardToggle.checked;
    savePrefs();
    if (state.mode !== "running") resetGame(state.mode === "menu" ? "menu" : "build");
  });
  ui.timedToggle.addEventListener("change", () => {
    state.config.timed = ui.timedToggle.checked;
    savePrefs();
    if (state.mode !== "running") resetGame(state.mode === "menu" ? "menu" : "build");
  });
  ui.overlayPrimary.addEventListener("click", () => {
    if (state.mode === "menu") beginBuild();
    else resetGame("build");
  });
  ui.overlaySecondary.addEventListener("click", () => {
    state.mode = "menu";
    updateOverlay();
    syncUI();
  });
}

function init() {
  loadSave();
  buildTray();
  hookEvents();
  selectShape("ramp");
  resetGame("menu");
  requestAnimationFrame(frame);
}

init();
