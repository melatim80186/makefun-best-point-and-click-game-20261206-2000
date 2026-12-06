// scene.js — scene painting for The Last Lighthouse.
// All art is drawn on the canvas with layered gradients and shapes in a
// painted style: no image files, no network, only this file's brushwork.

import { CANVAS_W, CANVAS_H, FLOOR_Y, HOTSPOTS, HOTSPOT_GLOW, PALETTE } from './config.js';
import { keyVisible } from './world.js';

function gradient(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

function radial(ctx, x, y, r0, r1, stops) {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ---- the room ----

function paintWalls(ctx, world) {
  ctx.fillStyle = gradient(ctx, 0, 0, 0, FLOOR_Y, [
    [0, PALETTE.wallStoneLight],
    [0.6, PALETTE.wallStone],
    [1, PALETTE.wallStoneDark],
  ]);
  ctx.fillRect(0, 0, CANVAS_W, FLOOR_Y);
  // Stone courses: soft horizontal seams and uneven blocks.
  ctx.strokeStyle = 'rgba(40, 28, 48, 0.35)';
  ctx.lineWidth = 2;
  for (let y = 34; y < FLOOR_Y; y += 34) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_W, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(40, 28, 48, 0.22)';
  for (let row = 0; row < 8; row++) {
    const offset = row % 2 === 0 ? 0 : 70;
    for (let x = offset; x < CANVAS_W; x += 140) {
      ctx.beginPath();
      ctx.moveTo(x, row * 34);
      ctx.lineTo(x, row * 34 + 34);
      ctx.stroke();
    }
  }
  // Warm wash from the lamp side.
  ctx.fillStyle = radial(ctx, 640, 200, 20, 420, [
    [0, 'rgba(255, 200, 110, 0.10)'],
    [1, 'rgba(255, 200, 110, 0)'],
  ]);
  ctx.fillRect(0, 0, CANVAS_W, FLOOR_Y);
}

function paintFloor(ctx) {
  ctx.fillStyle = gradient(ctx, 0, FLOOR_Y, 0, CANVAS_H, [
    [0, PALETTE.floorWoodLight],
    [1, PALETTE.floorWoodDark],
  ]);
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);
  ctx.strokeStyle = 'rgba(30, 18, 10, 0.5)';
  ctx.lineWidth = 2;
  for (let x = 46; x < CANVAS_W; x += 92) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y);
    ctx.lineTo(x - 14, CANVAS_H);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y + 22);
  ctx.lineTo(CANVAS_W, FLOOR_Y + 22);
  ctx.stroke();
  // A worn rug under the lamp.
  ctx.fillStyle = 'rgba(122, 58, 74, 0.55)';
  ellipse(ctx, 640, 316, 210, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232, 194, 104, 0.7)';
  ctx.lineWidth = 3;
  ellipse(ctx, 640, 316, 190, 13);
  ctx.stroke();
}

// ---- the window: purple sunset sea ----

function paintWindow(ctx, world) {
  const cx = 640;
  const cy = 92;
  const r = 78;
  const dawn = world.dawn;
  const skyTop = dawn > 0.5 ? '#e8a54a' : PALETTE.duskSky;
  const skyLow = dawn > 0.5 ? '#f7d98a' : PALETTE.duskSkyLow;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = gradient(ctx, cx, cy - r, cx, cy + r, [
    [0, skyTop],
    [0.55, skyLow],
    [0.62, '#e89a6a'],
    [1, dawn > 0.5 ? '#7a9ac9' : PALETTE.sea],
  ]);
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // Sun low over the water — or the rising dawn sun.
  const sunY = cy + 8 - dawn * 34;
  ctx.fillStyle = radial(ctx, cx + 18, sunY, 4, 46, [
    [0, 'rgba(255, 236, 170, 0.98)'],
    [0.4, 'rgba(255, 190, 110, 0.75)'],
    [1, 'rgba(255, 170, 90, 0)'],
  ]);
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.fillStyle = '#ffeec2';
  ctx.beginPath();
  ctx.arc(cx + 18, sunY, 15, 0, Math.PI * 2);
  ctx.fill();
  // Sea with a glittering path.
  ctx.fillStyle = dawn > 0.5 ? '#5a7ab0' : PALETTE.seaDark;
  ctx.fillRect(cx - r, cy + 34, r * 2, r - 34);
  ctx.strokeStyle = 'rgba(255, 220, 150, 0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const y = cy + 44 + i * 9;
    const w = 26 + i * 12;
    ctx.beginPath();
    ctx.moveTo(cx + 18 - w / 2, y);
    ctx.lineTo(cx + 18 + w / 2, y);
    ctx.stroke();
  }
  // A distant ship waiting for the light.
  ctx.fillStyle = '#241a30';
  ctx.beginPath();
  ctx.moveTo(cx - 58, cy + 30);
  ctx.lineTo(cx - 34, cy + 30);
  ctx.lineTo(cx - 38, cy + 38);
  ctx.lineTo(cx - 54, cy + 38);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(cx - 48, cy + 14, 3, 16);
  ctx.restore();
  // Brass ring and mullions.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
}

// ---- furniture and props ----

function paintShelfAndOilCan(ctx, world) {
  // Shelf on the left wall.
  ctx.fillStyle = PALETTE.doorWood;
  ctx.fillRect(58, 178, 128, 12);
  ctx.fillStyle = PALETTE.floorWoodDark;
  ctx.fillRect(58, 190, 10, 18);
  ctx.fillRect(176, 190, 10, 18);
  // Small books and a jar on the shelf.
  ctx.fillStyle = '#7a3a4a';
  ctx.fillRect(150, 152, 12, 26);
  ctx.fillStyle = '#3a5a6e';
  ctx.fillRect(164, 148, 12, 30);
  ctx.fillStyle = '#4a6e3a';
  ctx.fillRect(136, 156, 12, 22);
  if (!world.hasOilCan) paintOilCan(ctx, 112, 150, 1);
}

export function paintOilCan(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = PALETTE.brassLight;
  roundedRect(ctx, -16, -12, 34, 30, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  roundedRect(ctx, -16, -12, 34, 30, 8);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Spout and handle.
  ctx.beginPath();
  ctx.moveTo(16, -4);
  ctx.lineTo(30, -14);
  ctx.lineTo(32, -8);
  ctx.lineTo(18, 2);
  ctx.closePath();
  ctx.fillStyle = PALETTE.brass;
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(-20, 2, 9, Math.PI * 0.5, Math.PI * 1.6);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(2, -14, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintLamp(ctx, world) {
  const cx = 640;
  const baseY = 296;
  // Stand.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 34, baseY - 8, 68, 10);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 6, 190, 12, baseY - 198);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(cx, 196, 12, 0, Math.PI * 2);
  ctx.fill();
  // The great lamp: a brass cage with a glowing heart.
  const flame = world.flame;
  if (flame > 0.05) {
    ctx.fillStyle = radial(ctx, cx, 152, 6, 150 + flame * 90, [
      [0, `rgba(255, 220, 130, ${0.55 * flame})`],
      [1, 'rgba(255, 200, 100, 0)'],
    ]);
    ctx.fillRect(cx - 260, 0, 520, 330);
  }
  ctx.fillStyle = 'rgba(20, 24, 40, 0.55)';
  ellipse(ctx, cx, 152, 34, 46);
  ctx.fill();
  ctx.fillStyle = flame > 0.05 ? '#ffe9a8' : '#3a3a4a';
  ellipse(ctx, cx, 152, 24, 36);
  ctx.fill();
  if (flame > 0.05) {
    ctx.fillStyle = '#fff6d8';
    ellipse(ctx, cx, 156, 12, 22);
    ctx.fill();
  }
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ellipse(ctx, cx, 152, 34, 46);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 34, 122);
  ctx.lineTo(cx + 34, 122);
  ctx.moveTo(cx - 34, 182);
  ctx.lineTo(cx + 34, 182);
  ctx.stroke();
  // Cap and finial.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.moveTo(cx - 26, 106);
  ctx.lineTo(cx + 26, 106);
  ctx.lineTo(cx + 12, 88);
  ctx.lineTo(cx - 12, 88);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath();
  ctx.arc(cx, 84, 6, 0, Math.PI * 2);
  ctx.fill();
  // Rotating beams once lit.
  if (flame > 0.3) {
    const a = world.time * 0.7;
    ctx.save();
    ctx.globalAlpha = 0.28 * flame;
    ctx.fillStyle = '#ffe9a8';
    for (const dir of [a, a + Math.PI]) {
      ctx.save();
      ctx.translate(cx, 152);
      ctx.rotate(dir);
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(420, -64);
      ctx.lineTo(420, 64);
      ctx.lineTo(0, 14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
}

function paintDoor(ctx, world) {
  const x = 1128;
  const y = 96;
  const w = 104;
  const h = 196;
  const swing = world.doorSwing;
  ctx.fillStyle = '#3a2415';
  ctx.fillRect(x - 6, y - 8, w + 12, h + 16);
  if (swing > 0.02) {
    // Open doorway: warm light from the lens room spills out.
    ctx.fillStyle = gradient(ctx, x, y, x + w, y, [
      [0, '#ffe9a8'],
      [1, '#c98a3a'],
    ]);
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(255, 240, 190, 0.8)';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 70, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  // The door leaf, swung open by `swing`.
  const leafW = w * (1 - swing * 0.85);
  const leafX = x + swing * 8;
  ctx.fillStyle = PALETTE.doorWood;
  ctx.fillRect(leafX, y, leafW, h);
  ctx.strokeStyle = 'rgba(30, 16, 8, 0.6)';
  ctx.lineWidth = 2;
  ctx.strokeRect(leafX + 8, y + 12, Math.max(leafW - 16, 4), 78);
  ctx.strokeRect(leafX + 8, y + 106, Math.max(leafW - 16, 4), 78);
  // Brass knob and keyhole.
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath();
  ctx.arc(leafX + leafW - 16, y + 100, 7, 0, Math.PI * 2);
  ctx.fill();
  if (!world.doorUnlocked) {
    ctx.fillStyle = '#1a120a';
    ctx.beginPath();
    ctx.arc(leafX + leafW - 16, y + 122, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(leafX + leafW - 18, y + 124, 4, 8);
  }
}

function paintTableAndLogbook(ctx, world) {
  // Small table.
  ctx.fillStyle = PALETTE.doorWood;
  ctx.fillRect(288, 216, 96, 10);
  ctx.fillStyle = PALETTE.floorWoodDark;
  ctx.fillRect(296, 226, 8, 56);
  ctx.fillRect(368, 226, 8, 56);
  // Open logbook: two cream pages.
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(306, 200);
  ctx.lineTo(336, 196);
  ctx.lineTo(336, 216);
  ctx.lineTo(306, 216);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(336, 196);
  ctx.lineTo(366, 200);
  ctx.lineTo(366, 216);
  ctx.lineTo(336, 216);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60, 40, 20, 0.7)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(310, 202 + i * 4);
    ctx.lineTo(332, 200 + i * 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(340, 200 + i * 4);
    ctx.lineTo(362, 202 + i * 4);
    ctx.stroke();
  }
  // Inkwell and quill.
  ctx.fillStyle = '#2a2a3a';
  ctx.beginPath();
  ctx.arc(372, 210, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.moveTo(376, 204);
  ctx.quadraticCurveTo(388, 192, 396, 196);
  ctx.stroke();
}

function paintCushionAndCat(ctx, world) {
  const cx = 1010;
  const cy = 292;
  // Purple cushion.
  ctx.fillStyle = PALETTE.cushion;
  ellipse(ctx, cx, cy, 74, 20);
  ctx.fill();
  ctx.fillStyle = '#8d5cb0';
  ellipse(ctx, cx, cy - 4, 62, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40, 20, 60, 0.5)';
  ctx.lineWidth = 2;
  ellipse(ctx, cx, cy, 74, 20);
  ctx.stroke();
  // The brass key, hidden under the cushion until the cat hops off.
  if (keyVisible(world)) {
    const bob = Math.sin(world.time * 3) * 2;
    ctx.save();
    ctx.translate(cx + 8, cy - 26 + bob);
    ctx.rotate(-0.4);
    ctx.fillStyle = PALETTE.brassLight;
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(4, -3, 22, 6);
    ctx.fillRect(20, -3, 5, 10);
    ctx.fillRect(26, -3, 5, 8);
    ctx.restore();
  }
  paintCat(ctx, world, cx, cy);
}

function paintCat(ctx, world, cx, cy) {
  const hop = world.catHop;
  const asleep = !world.catFed;
  const catX = cx - hop * 96;
  const catY = cy - 22 - hop * 26 - (asleep ? 0 : Math.sin(world.time * 2) * 1.5);
  ctx.save();
  ctx.translate(catX, catY);
  if (asleep) {
    // Curled up asleep: a round orange loaf with ears and a tail.
    ctx.fillStyle = PALETTE.catOrange;
    ellipse(ctx, 0, 0, 34, 18);
    ctx.fill();
    ctx.fillStyle = PALETTE.catOrangeDark;
    ctx.beginPath();
    ctx.arc(-22, -12, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.catOrange;
    ctx.beginPath();
    ctx.moveTo(-30, -18);
    ctx.lineTo(-26, -30);
    ctx.lineTo(-18, -20);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-16, -20);
    ctx.lineTo(-12, -31);
    ctx.lineTo(-6, -19);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.catOrangeDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-22, -12, 6, Math.PI, Math.PI * 2);
    ctx.stroke();
    // Tail curled around.
    ctx.strokeStyle = PALETTE.catOrange;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(26, 4, 12, -Math.PI * 0.4, Math.PI * 0.9);
    ctx.stroke();
    // Sleep marks.
    ctx.fillStyle = 'rgba(90, 60, 160, 0.85)';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('z', 34, -22 - Math.sin(world.time * 1.4) * 3);
    ctx.fillText('z', 44, -34 - Math.sin(world.time * 1.4 + 1) * 3);
  } else {
    // Awake and sitting up, tail up, watching Nara.
    ctx.fillStyle = PALETTE.catOrange;
    ellipse(ctx, 0, 2, 20, 18);
    ctx.fill();
    ellipse(ctx, 0, -22, 13, 16);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-10, -34);
    ctx.lineTo(-8, -46);
    ctx.lineTo(0, -36);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(2, -36);
    ctx.lineTo(6, -47);
    ctx.lineTo(12, -34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.catOrange;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(18, 10);
    ctx.quadraticCurveTo(34, -6, 28, -26);
    ctx.stroke();
    // Eyes and nose.
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(-5, -24, 2.5, 0, Math.PI * 2);
    ctx.arc(5, -24, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c23b5e';
    ctx.beginPath();
    ctx.moveTo(-2, -18);
    ctx.lineTo(2, -18);
    ctx.lineTo(0, -15);
    ctx.closePath();
    ctx.fill();
    // Stripes.
    ctx.strokeStyle = PALETTE.catOrangeDark;
    ctx.lineWidth = 2;
    for (const sx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(sx - 3, -12);
      ctx.lineTo(sx + 3, -4);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// ---- Nara, the lighthouse keeper ----

function paintNara(ctx, world) {
  const x = world.naraX;
  const y = FLOOR_Y + 34;
  const bob = world.walking ? Math.abs(Math.sin(world.time * 9)) * 4 : Math.sin(world.time * 1.6) * 1.5;
  const dir = world.facing;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(dir, 1);
  // Cloak: a dark teal bell that reads by silhouette.
  ctx.fillStyle = PALETTE.cloakDark;
  ctx.beginPath();
  ctx.moveTo(0, -58);
  ctx.quadraticCurveTo(-26, -30, -30, 0);
  ctx.lineTo(30, 0);
  ctx.quadraticCurveTo(26, -30, 0, -58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cloak;
  ctx.beginPath();
  ctx.moveTo(0, -58);
  ctx.quadraticCurveTo(-20, -30, -23, 0);
  ctx.lineTo(23, 0);
  ctx.quadraticCurveTo(20, -30, 0, -58);
  ctx.closePath();
  ctx.fill();
  // Hood and face in shadow, one warm cheek of light.
  ctx.fillStyle = PALETTE.cloakDark;
  ctx.beginPath();
  ctx.arc(0, -62, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(3, -61, 8, -Math.PI * 0.4, Math.PI * 0.9);
  ctx.fill();
  // Red scarf, fluttering.
  ctx.fillStyle = PALETTE.scarf;
  ctx.beginPath();
  ctx.moveTo(-10, -50);
  ctx.lineTo(10, -50);
  ctx.lineTo(8, -42);
  ctx.lineTo(-8, -42);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-4, -44);
  ctx.quadraticCurveTo(-22 - Math.sin(world.time * 3) * 3, -38, -26, -30);
  ctx.lineTo(-20, -28);
  ctx.quadraticCurveTo(-10, -36, -2, -40);
  ctx.closePath();
  ctx.fill();
  // Arm holding the small hand lantern forward.
  ctx.strokeStyle = PALETTE.cloakDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(6, -44);
  ctx.lineTo(22, -30);
  ctx.stroke();
  // Hand lantern: brass cage with a warm glow.
  ctx.fillStyle = radial(ctx, 28, -28, 2, 26, [
    [0, 'rgba(255, 220, 130, 0.9)'],
    [1, 'rgba(255, 200, 100, 0)'],
  ]);
  ctx.fillRect(0, -56, 56, 56);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(22, -40, 12, 4);
  ctx.fillStyle = '#ffe9a8';
  roundedRect(ctx, 22, -36, 12, 16, 3);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  roundedRect(ctx, 22, -36, 12, 16, 3);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(22, -20, 12, 3);
  ctx.restore();
}

// ---- hotspots: glowing dashed outlines with name labels ----

export function paintHotspots(ctx, world, hoverId) {
  for (const spot of HOTSPOTS) {
    if (spot.id === 'oilCan' && world.hasOilCan) continue;
    const hovered = hoverId === spot.id;
    ctx.save();
    ctx.strokeStyle = hovered ? '#ffe9a8' : HOTSPOT_GLOW;
    ctx.lineWidth = hovered ? 3.5 : 2.5;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -world.time * 14;
    ctx.beginPath();
    ctx.ellipse(spot.x, spot.y, spot.r, spot.r * 0.62, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // Name label under the outline.
    const label = spot.label;
    ctx.font = 'bold 13px Georgia, serif';
    const w = ctx.measureText(label).width + 16;
    const lx = Math.max(4, Math.min(CANVAS_W - w - 4, spot.x - w / 2));
    const ly = spot.y + spot.r * 0.62 + 6;
    ctx.fillStyle = 'rgba(20, 16, 34, 0.82)';
    roundedRect(ctx, lx, ly, w, 20, 10);
    ctx.fill();
    ctx.fillStyle = hovered ? '#ffe9a8' : '#f2e6c8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx + w / 2, ly + 11);
    ctx.restore();
  }
}

// ---- the ending overlay ----

function paintEnding(ctx, world) {
  const dawn = world.dawn;
  if (dawn <= 0) return;
  ctx.save();
  ctx.fillStyle = `rgba(247, 214, 138, ${0.3 * dawn})`;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = `rgba(20, 16, 34, ${0.34 * dawn})`;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('The light is back', CANVAS_W / 2, 130);
  ctx.fillStyle = '#f2e6c8';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Dawn breaks over the sea — every ship can find its way home.', CANVAS_W / 2, 168);
  ctx.restore();
}

// ---- the whole scene, in paint order ----

export function paintScene(ctx, world, hoverId) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  // Walls first, then the floor, then everything standing on it.
  paintWalls(ctx, world);
  paintWindow(ctx, world);
  paintFloor(ctx);
  paintShelfAndOilCan(ctx, world);
  paintLamp(ctx, world);
  paintDoor(ctx, world);
  paintTableAndLogbook(ctx, world);
  paintCushionAndCat(ctx, world);
  paintNara(ctx, world);
  if (!world.won) paintHotspots(ctx, world, hoverId);
  paintEnding(ctx, world);
}
