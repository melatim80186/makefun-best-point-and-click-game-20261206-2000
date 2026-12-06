// input.js — input and cursor for The Last Lighthouse.
// Mouse: hover shows the verb near the pointer, click walks Nara to the
// hotspot and then acts. Keyboard: number keys pick inventory items,
// Escape cancels a selection.

import { CANVAS_W, CANVAS_H, HOTSPOTS } from './config.js';
import { verbFor } from './world.js';

export function hotspotAt(world, x, y) {
  if (world.won) return null;
  let best = null;
  let bestD = Infinity;
  for (const spot of HOTSPOTS) {
    if (spot.id === 'oilCan' && world.hasOilCan) continue;
    const dx = (x - spot.x) / spot.r;
    const dy = (y - spot.y) / (spot.r * 0.62);
    const d = dx * dx + dy * dy;
    if (d <= 1 && d < bestD) {
      best = spot;
      bestD = d;
    }
  }
  return best;
}

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_W,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_H,
  };
}

// Attach mouse + keyboard handling. `handlers` supplies the game actions:
// onHotspot(spot), onSelectItem(index), onCancel(), onPlayAgain().
export function attachInput(canvas, world, handlers) {
  const cursorLabel = document.getElementById('cursor-label');

  function moveCursorLabel(event) {
    if (!cursorLabel) return;
    cursorLabel.style.left = `${event.clientX + 16}px`;
    cursorLabel.style.top = `${event.clientY + 12}px`;
  }

  function showVerb(spot) {
    if (!cursorLabel) return;
    if (!spot) {
      cursorLabel.textContent = '';
      cursorLabel.classList.remove('visible');
      canvas.style.cursor = 'default';
      return;
    }
    const verb = world.selectedItem ? 'use' : verbFor(world, spot.id);
    const item = world.selectedItem ? ` ${world.selectedItem}` : '';
    cursorLabel.textContent = `${verb}${item} ${spot.label}`;
    cursorLabel.classList.add('visible');
    canvas.style.cursor = 'pointer';
  }

  canvas.addEventListener('mousemove', (event) => {
    moveCursorLabel(event);
    const point = canvasPoint(canvas, event);
    showVerb(hotspotAt(world, point.x, point.y));
  });

  canvas.addEventListener('mouseleave', () => {
    if (cursorLabel) cursorLabel.classList.remove('visible');
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('click', (event) => {
    const point = canvasPoint(canvas, event);
    const spot = hotspotAt(world, point.x, point.y);
    if (spot) handlers.onHotspot(spot);
    else handlers.onFloor(point.x);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      handlers.onCancel();
      return;
    }
    const n = Number.parseInt(event.key, 10);
    if (n >= 1 && n <= world.inventory.length) {
      handlers.onSelectItem(n - 1);
    }
  });

  return {
    refreshHover() {
      showVerb(null);
    },
  };
}
