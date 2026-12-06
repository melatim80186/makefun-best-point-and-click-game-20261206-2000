// main.js — main loop and screen control for The Last Lighthouse.
// Wires the world, the painter, the input and the sounds together, and
// owns the dialogue bar and inventory strip as page elements so their
// text stays crisp at any size.

import { CANVAS_W, CANVAS_H, FLOOR_Y, WALK_SPEED, DIALOGUE, ITEMS } from './config.js';
import {
  createWorld,
  resetWorld,
  setDialogue,
  clickHotspot,
  useItemOn,
  stepsDone,
} from './world.js';
import { paintScene, paintOilCan } from './scene.js';
import { attachInput, hotspotAt } from './input.js';
import {
  ensureAudio,
  toggleMute,
  playClick,
  playPickup,
  playPour,
  playKeyTurn,
  playMeow,
  playLight,
  playWin,
  playStep,
} from './sound.js';
import { applyStagedScene } from './shots.js';

let world = createWorld();
let hoverId = null;
let lastStepSound = 0;

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const dialogueBar = document.getElementById('dialogue');
const speakerEl = document.getElementById('speaker');
const lineEl = document.getElementById('line');
const inventoryEl = document.getElementById('inventory');
const againBtn = document.getElementById('play-again');
const progressEl = document.getElementById('progress');

function itemLabel(id) {
  return ITEMS[id] ? ITEMS[id].label : id;
}

// ---- inventory strip ----

function drawItemIcon(iconCanvas, id) {
  const c = iconCanvas.getContext('2d');
  c.clearRect(0, 0, 56, 56);
  c.save();
  c.translate(28, 30);
  if (id === 'lantern') {
    c.fillStyle = '#8f6a24';
    c.fillRect(-7, -14, 14, 4);
    c.fillStyle = '#ffe9a8';
    c.beginPath();
    c.roundRect(-7, -10, 14, 20, 3);
    c.fill();
    c.strokeStyle = '#c9973f';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(-7, -10, 14, 20, 3);
    c.stroke();
    c.fillStyle = '#8f6a24';
    c.fillRect(-7, 10, 14, 3);
  } else if (id === 'fish') {
    c.fillStyle = '#c9973f';
    c.beginPath();
    c.ellipse(0, 0, 16, 7, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(14, 0);
    c.lineTo(24, -8);
    c.lineTo(24, 8);
    c.closePath();
    c.fill();
    c.fillStyle = '#1a1a1a';
    c.beginPath();
    c.arc(-10, -2, 2, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#8f6a24';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(4, -5);
    c.lineTo(4, 5);
    c.moveTo(8, -5);
    c.lineTo(8, 5);
    c.stroke();
  } else if (id === 'oilCan') {
    paintOilCan(c, 0, 0, 1.1);
  } else if (id === 'oilCanEmpty') {
    c.globalAlpha = 0.75;
    paintOilCan(c, 0, 0, 1.1);
    c.globalAlpha = 1;
    c.strokeStyle = '#c23b2e';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-18, -16);
    c.lineTo(18, 16);
    c.stroke();
  } else if (id === 'key') {
    c.fillStyle = '#e8c268';
    c.beginPath();
    c.arc(-8, 0, 8, 0, Math.PI * 2);
    c.fill();
    c.fillRect(0, -3, 24, 6);
    c.fillRect(18, -3, 5, 11);
    c.fillRect(24, -3, 5, 9);
  }
  c.restore();
}

function renderInventory() {
  inventoryEl.innerHTML = '';
  world.inventory.forEach((id, i) => {
    const slot = document.createElement('button');
    slot.className = 'slot';
    slot.type = 'button';
    slot.setAttribute('aria-label', itemLabel(id));
    if (world.selectedItem === id) slot.classList.add('selected');
    const icon = document.createElement('canvas');
    icon.width = 56;
    icon.height = 56;
    drawItemIcon(icon, id);
    const name = document.createElement('span');
    name.textContent = `${i + 1} · ${itemLabel(id)}`;
    slot.appendChild(icon);
    slot.appendChild(name);
    slot.addEventListener('click', () => selectItem(i));
    inventoryEl.appendChild(slot);
  });
  progressEl.textContent = `Steps ${stepsDone(world)} / 6`;
}

function renderDialogue() {
  speakerEl.textContent = world.speaker;
  lineEl.textContent = world.line;
  dialogueBar.classList.toggle('won', world.won);
  againBtn.hidden = !world.won;
}

// ---- actions ----

function selectItem(index) {
  const id = world.inventory[index];
  if (!id) return;
  ensureAudio();
  world.selectedItem = world.selectedItem === id ? null : id;
  playClick();
  renderInventory();
}

function cancelSelection() {
  if (!world.selectedItem) return;
  world.selectedItem = null;
  renderInventory();
}

function arriveAndAct(spot) {
  const before = stepsDone(world);
  if (world.selectedItem) {
    const item = world.selectedItem;
    world.selectedItem = null;
    renderInventory();
    const changed = useItemOn(world, item, spot.id);
    afterAction(spot.id, before, changed);
    return;
  }
  const changed = clickHotspot(world, spot.id);
  afterAction(spot.id, before, changed);
}

function afterAction(spotId, before, changed) {
  // One sound per outcome, chosen from what actually changed.
  if (world.lampLit && before < 6) {
    playLight();
    setTimeout(playWin, 500);
  } else if (world.doorUnlocked && before < 5) {
    playKeyTurn();
  } else if (world.hasKey && before < 4) {
    playPickup();
  } else if (world.catFed && before < 3) {
    playMeow();
  } else if (world.lampOiled && before < 2) {
    playPour();
  } else if (world.hasOilCan && before < 1) {
    playPickup();
  } else if (!changed) {
    playClick();
  }
  renderDialogue();
  renderInventory();
}

function walkTo(x, then) {
  world.walkTarget = Math.max(60, Math.min(CANVAS_W - 60, x));
  world.pendingAction = then;
}

function onHotspot(spot) {
  ensureAudio();
  playClick();
  const targetX = spot.id === 'door' ? spot.x - 90 : spot.x;
  walkTo(targetX, () => arriveAndAct(spot));
}

function onFloor(x) {
  ensureAudio();
  cancelSelection();
  walkTo(x, null);
}

function playAgain() {
  world = resetWorld(world);
  hoverId = null;
  renderDialogue();
  renderInventory();
}

// ---- main loop ----

let lastTime = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  world.time += dt;

  // Walk Nara toward her target, then run the queued action.
  if (world.walkTarget !== null) {
    const dx = world.walkTarget - world.naraX;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      world.naraX = world.walkTarget;
      world.walkTarget = null;
      world.walking = false;
      const action = world.pendingAction;
      world.pendingAction = null;
      if (action) action();
    } else {
      world.naraX += Math.sign(dx) * step;
      world.facing = Math.sign(dx);
      world.walking = true;
      if (now - lastStepSound > 320) {
        lastStepSound = now;
        playStep();
      }
    }
  }

  // Ease the animation values toward their targets.
  const targetHop = world.catFed ? 1 : 0;
  world.catHop += (targetHop - world.catHop) * Math.min(1, dt * 3);
  const targetSwing = world.doorUnlocked ? 1 : 0;
  world.doorSwing += (targetSwing - world.doorSwing) * Math.min(1, dt * 2.5);
  const targetFlame = world.lampLit ? 1 : 0;
  world.flame += (targetFlame - world.flame) * Math.min(1, dt * 2);
  const targetDawn = world.won ? 1 : 0;
  world.dawn += (targetDawn - world.dawn) * Math.min(1, dt * 1.2);

  paintScene(ctx, world, hoverId);
  requestAnimationFrame(frame);
}

// ---- boot ----

canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

attachInput(canvas, world, {
  onHotspot,
  onFloor,
  onSelectItem: selectItem,
  onCancel: cancelSelection,
});

againBtn.addEventListener('click', () => {
  ensureAudio();
  playClick();
  playAgain();
});

document.getElementById('mute').addEventListener('click', (event) => {
  const isMuted = toggleMute();
  event.currentTarget.textContent = isMuted ? 'Sound: off' : 'Sound: on';
});

// Hover tracking for the hotspot glow.
canvas.addEventListener('mousemove', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * CANVAS_W;
  const y = ((event.clientY - rect.top) / rect.height) * CANVAS_H;
  const spot = hotspotAt(world, x, y);
  hoverId = spot ? spot.id : null;
});

// Staged screenshot mode: ?shot=start|play|use|end
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  applyStagedScene(world, shot);
  // Settle the eased animations at once so a screenshot is deterministic.
  world.catHop = world.catFed ? 1 : 0;
  world.doorSwing = world.doorUnlocked ? 1 : 0;
  world.flame = world.lampLit ? 1 : 0;
  world.dawn = world.won ? 1 : 0;
  world.time = 2.4;
}

renderDialogue();
renderInventory();
requestAnimationFrame(frame);

// Test hooks: the play-test drives the game through these.
window.__lighthouse = {
  get world() {
    return world;
  },
  clickHotspotById(id) {
    const spot = { id, x: 640, y: 200 };
    arriveAndAct(spot);
  },
  useItem(itemId, hotspotId) {
    useItemOn(world, itemId, hotspotId);
    renderDialogue();
    renderInventory();
  },
  playAgain,
};
