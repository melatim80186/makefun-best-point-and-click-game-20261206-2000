// config.js — configuration and dialogue text for The Last Lighthouse.
// Every tuneable number and every line of spoken text lives here so the
// rest of the game only ever reads values, never invents them.

export const CANVAS_W = 1280;
export const CANVAS_H = 340;

export const FLOOR_Y = 268;

export const WALK_SPEED = 260;

export const HOTSPOT_GLOW = 'rgba(255, 214, 120, 0.95)';

export const PALETTE = {
  wallStone: '#6b5a6e',
  wallStoneDark: '#54455a',
  wallStoneLight: '#7d6b80',
  floorWood: '#5a3d28',
  floorWoodDark: '#4a301f',
  floorWoodLight: '#6d4a32',
  duskSky: '#7a4a8a',
  duskSkyLow: '#c96a5e',
  sea: '#3d4a7a',
  seaDark: '#2c3760',
  brass: '#c9973f',
  brassDark: '#8f6a24',
  brassLight: '#e8c268',
  doorWood: '#6e4526',
  cushion: '#7a4a9e',
  catOrange: '#e08a3c',
  catOrangeDark: '#b96a28',
  cloak: '#14505a',
  cloakDark: '#0d3840',
  scarf: '#c23b2e',
  lanternGlow: '#ffd97a',
};

export const ITEMS = {
  lantern: { id: 'lantern', name: 'Hand Lantern', label: 'Lantern' },
  fish: { id: 'fish', name: 'Dried Fish', label: 'Dried Fish' },
  oilCan: { id: 'oilCan', name: 'Brass Oil Can', label: 'Oil Can' },
  oilCanEmpty: { id: 'oilCanEmpty', name: 'Empty Oil Can', label: 'Oil Can (empty)' },
  key: { id: 'key', name: 'Brass Key', label: 'Brass Key' },
};

// Hotspot layout. x/y are canvas pixels, r is the click radius.
// verb is the word the cursor label shows when hovering.
export const HOTSPOTS = [
  { id: 'oilCan', label: 'Oil Can', verb: 'take', x: 118, y: 150, r: 52 },
  { id: 'lamp', label: 'Great Lamp', verb: 'pour', x: 640, y: 165, r: 78 },
  { id: 'cat', label: 'Marmalade the Cat', verb: 'talk', x: 1010, y: 268, r: 62 },
  { id: 'door', label: 'Lens Room Door', verb: 'open', x: 1180, y: 190, r: 66 },
  { id: 'logbook', label: 'Logbook', verb: 'look', x: 330, y: 208, r: 52 },
  { id: 'window', label: 'Round Window', verb: 'look', x: 640, y: 92, r: 88 },
];

export const DIALOGUE = {
  intro: {
    speaker: 'Nara',
    text: 'Dusk already. The great lamp is dry, the lens room is locked, and Marmalade is asleep on his cushion again.',
  },
  takeOil: {
    speaker: 'Nara',
    text: 'Got it — the brass oil can. Heavy. This should be enough for the great lamp, if I can get it lit.',
  },
  noOilYet: {
    speaker: 'Nara',
    text: 'The great lamp is bone dry. It needs oil before it will burn at all.',
  },
  poured: {
    speaker: 'Nara',
    text: 'There — the lamp is full of oil now. All it needs is a flame. My hand lantern can give it one.',
  },
  lampAlreadyOiled: {
    speaker: 'Nara',
    text: 'The lamp is already full of oil. It only needs a flame now.',
  },
  fishToLamp: {
    speaker: 'Nara',
    text: 'A dried fish will not light a lamp. Marmalade would eat it first — and probably should.',
  },
  fishToCat: {
    speaker: 'Marmalade',
    text: 'Mrrp! *crunch crunch* ...Oh. Oh, that was a good fish. Very well, keeper — the cushion is yours.',
  },
  catAsleep: {
    speaker: 'Marmalade',
    text: 'Zzz... mrr... (Marmalade is fast asleep on the cushion. Something glints underneath it.)',
  },
  catAfterOil: {
    speaker: 'Marmalade',
    text: 'Mrrp? I smell oil. You are actually going to light the lamp tonight? About time, keeper.',
  },
  catAfterDoor: {
    speaker: 'Marmalade',
    text: 'The lens room is open! I could chase moths in there all night. Go on — light the lamp.',
  },
  catAfterLit: {
    speaker: 'Marmalade',
    text: 'Purrr... The light is back. You did it, keeper. I shall allow you to feed me again tomorrow.',
  },
  takeKey: {
    speaker: 'Nara',
    text: 'A brass key, hidden under the cushion! Marmalade has been sitting on it all along. This must open the lens room.',
  },
  doorLocked: {
    speaker: 'Nara',
    text: 'Locked tight. The key must be somewhere in this room — Marmalade looks suspiciously comfortable.',
  },
  doorUnlocked: {
    speaker: 'Nara',
    text: 'The key turns! The lens room door swings open — the great lamp can finally shine out to sea.',
  },
  doorAlreadyOpen: {
    speaker: 'Nara',
    text: 'The lens room stands open. The lamp can shine out to sea now.',
  },
  lampLit: {
    speaker: 'Nara',
    text: 'The light is back! Dawn is breaking over the sea, and every ship out there can find its way home.',
  },
  lightTooSoon: {
    speaker: 'Nara',
    text: 'The wick will not catch — the lamp is still dry. Oil first, then flame.',
  },
  lightDoorClosed: {
    speaker: 'Nara',
    text: 'No — lighting it now would be pointless. The lens room door is shut; the light would never reach the sea.',
  },
  logbookStart: {
    speaker: 'Logbook',
    text: 'Day 214: Lamp dry. Lens room locked. Key missing. Cat asleep. — Nara',
  },
  logbookOiled: {
    speaker: 'Logbook',
    text: 'Day 214, later: Lamp filled with oil. Still need the key, and a flame. — Nara',
  },
  logbookKey: {
    speaker: 'Logbook',
    text: 'Day 214, later still: Found the brass key under Marmalade’s cushion. The cat knew all along. — Nara',
  },
  logbookDoor: {
    speaker: 'Logbook',
    text: 'Day 214, nearly dawn: Lens room open. One flame left to light. — Nara',
  },
  logbookDone: {
    speaker: 'Logbook',
    text: 'Day 215: The light is back. Dawn over the sea. — Nara',
  },
  windowLook: {
    speaker: 'Nara',
    text: 'Purple dusk over a dark sea. Somewhere out there a ship is waiting for this light.',
  },
  windowDawn: {
    speaker: 'Nara',
    text: 'Dawn! Gold on the water. The sea looks kind again.',
  },
  wrongCombo: {
    speaker: 'Nara',
    text: 'That does not belong there. Let me think about what this room actually needs.',
  },
  needKeyFirst: {
    speaker: 'Nara',
    text: 'I have nothing that fits this lock. The key must be hidden somewhere in here.',
  },
  playAgain: {
    speaker: 'Nara',
    text: 'Another night, another light. Shall we do it all again?',
  },
};

export const ENDING_LINE = 'The light is back';
export const ENDING_SUB = 'Dawn breaks over the sea — every ship can find its way home.';

// The six puzzle steps, in story order. The logbook and the cat both read
// this list to know how far Nara has come.
export const PUZZLE_STEPS = [
  'take the oil can',
  'pour the oil into the great lamp',
  'feed the dried fish to Marmalade',
  'take the brass key',
  'unlock the lens room door',
  'light the great lamp',
];
