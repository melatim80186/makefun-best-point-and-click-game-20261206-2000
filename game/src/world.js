// world.js — world state and puzzle rules for The Last Lighthouse.
// The state is plain data; every rule is a small function that takes the
// state and answers one question, so the scene painter, the input handler
// and the staged screenshot mode all share the same truth.

import { DIALOGUE, ITEMS } from './config.js';

export function createWorld() {
  return {
    // Nara's position on the floor (canvas pixels) and where she walks to.
    naraX: 640,
    walkTarget: null,
    facing: 1,
    walking: false,
    // Puzzle flags, in story order.
    hasOilCan: false,
    lampOiled: false,
    catFed: false,
    hasKey: false,
    doorUnlocked: false,
    lampLit: false,
    won: false,
    // Inventory holds item ids in display order.
    inventory: ['lantern', 'fish'],
    selectedItem: null,
    // The dialogue bar's current line.
    speaker: DIALOGUE.intro.speaker,
    line: DIALOGUE.intro.text,
    // Pending action queued behind a walk.
    pendingAction: null,
    // Small animation clock, seconds since load.
    time: 0,
    // Cat hop animation progress (0 = asleep on cushion, 1 = hopped off).
    catHop: 0,
    // Door swing progress (0 = shut, 1 = fully open).
    doorSwing: 0,
    // Lamp flame brightness (0 = dark, 1 = burning).
    flame: 0,
    // Dawn blend for the ending (0 = dusk, 1 = full dawn).
    dawn: 0,
  };
}

export function resetWorld(world) {
  const fresh = createWorld();
  fresh.speaker = DIALOGUE.playAgain.speaker;
  fresh.line = DIALOGUE.playAgain.text;
  return fresh;
}

export function setDialogue(world, entry) {
  world.speaker = entry.speaker;
  world.line = entry.text;
}

// The brass key only shows once Marmalade has hopped off the cushion.
export function keyVisible(world) {
  return world.catFed && !world.hasKey;
}

// How many puzzle steps are done, 0..6.
export function stepsDone(world) {
  let n = 0;
  if (world.hasOilCan) n++;
  if (world.lampOiled) n++;
  if (world.catFed) n++;
  if (world.hasKey) n++;
  if (world.doorUnlocked) n++;
  if (world.lampLit) n++;
  return n;
}

// Which logbook entry matches the current progress.
export function logbookEntry(world) {
  if (world.lampLit) return DIALOGUE.logbookDone;
  if (world.doorUnlocked) return DIALOGUE.logbookDoor;
  if (world.hasKey) return DIALOGUE.logbookKey;
  if (world.lampOiled) return DIALOGUE.logbookOiled;
  return DIALOGUE.logbookStart;
}

// What Marmalade says depends on what he remembers — the cat is the
// game's memory: a different line at each stage of the puzzle.
export function catDialogue(world) {
  if (world.lampLit) return DIALOGUE.catAfterLit;
  if (world.doorUnlocked) return DIALOGUE.catAfterDoor;
  if (world.catFed) return DIALOGUE.fishToCat;
  if (world.lampOiled) return DIALOGUE.catAfterOil;
  return DIALOGUE.catAsleep;
}

// The verb the cursor shows for a hotspot, given the selected item.
export function verbFor(world, hotspotId) {
  if (world.selectedItem) return 'use';
  if (hotspotId === 'oilCan') return world.hasOilCan ? 'look' : 'take';
  if (hotspotId === 'lamp') return world.lampOiled ? 'light' : 'pour';
  if (hotspotId === 'cat') return 'talk';
  if (hotspotId === 'door') return world.doorUnlocked ? 'look' : 'open';
  if (hotspotId === 'logbook') return 'look';
  if (hotspotId === 'window') return 'look';
  return 'look';
}

// ---- puzzle actions: each returns true when it changed the world ----

export function takeOilCan(world) {
  if (world.hasOilCan) return false;
  world.hasOilCan = true;
  world.inventory.push('oilCan');
  setDialogue(world, DIALOGUE.takeOil);
  return true;
}

export function pourOil(world) {
  if (world.lampOiled) {
    setDialogue(world, DIALOGUE.lampAlreadyOiled);
    return false;
  }
  if (!world.hasOilCan) {
    setDialogue(world, DIALOGUE.noOilYet);
    return false;
  }
  world.lampOiled = true;
  const slot = world.inventory.indexOf('oilCan');
  if (slot >= 0) world.inventory[slot] = 'oilCanEmpty';
  setDialogue(world, DIALOGUE.poured);
  return true;
}

export function feedCat(world) {
  if (world.catFed) {
    setDialogue(world, catDialogue(world));
    return false;
  }
  world.catFed = true;
  const slot = world.inventory.indexOf('fish');
  if (slot >= 0) world.inventory.splice(slot, 1);
  setDialogue(world, DIALOGUE.fishToCat);
  return true;
}

export function takeKey(world) {
  if (!world.catFed || world.hasKey) return false;
  world.hasKey = true;
  world.inventory.push('key');
  setDialogue(world, DIALOGUE.takeKey);
  return true;
}

export function unlockDoor(world) {
  if (world.doorUnlocked) {
    setDialogue(world, DIALOGUE.doorAlreadyOpen);
    return false;
  }
  if (!world.hasKey) {
    setDialogue(world, DIALOGUE.needKeyFirst);
    return false;
  }
  world.doorUnlocked = true;
  setDialogue(world, DIALOGUE.doorUnlocked);
  return true;
}

export function lightLamp(world) {
  if (world.lampLit) return false;
  if (!world.lampOiled) {
    setDialogue(world, DIALOGUE.lightTooSoon);
    return false;
  }
  if (!world.doorUnlocked) {
    setDialogue(world, DIALOGUE.lightDoorClosed);
    return false;
  }
  world.lampLit = true;
  world.won = true;
  setDialogue(world, DIALOGUE.lampLit);
  return true;
}

// Using an inventory item on a hotspot: the story decides what fits.
export function useItemOn(world, itemId, hotspotId) {
  if (itemId === 'fish' && hotspotId === 'cat') return feedCat(world);
  if (itemId === 'fish' && hotspotId === 'lamp') {
    setDialogue(world, DIALOGUE.fishToLamp);
    return false;
  }
  if (itemId === 'oilCan' && hotspotId === 'lamp') return pourOil(world);
  if (itemId === 'lantern' && hotspotId === 'lamp') return lightLamp(world);
  if (itemId === 'key' && hotspotId === 'door') return unlockDoor(world);
  setDialogue(world, DIALOGUE.wrongCombo);
  return false;
}

// Plain clicking a hotspot with nothing selected.
export function clickHotspot(world, hotspotId) {
  switch (hotspotId) {
    case 'oilCan':
      if (world.hasOilCan) {
        setDialogue(world, {
          speaker: 'Nara',
          text: 'The shelf is empty now — the oil can is in my pack.',
        });
      } else {
        takeOilCan(world);
      }
      return true;
    case 'lamp':
      if (world.lampLit) {
        setDialogue(world, DIALOGUE.lampLit);
      } else if (world.hasOilCan && !world.lampOiled) {
        pourOil(world);
      } else if (world.lampOiled) {
        lightLamp(world);
      } else {
        setDialogue(world, DIALOGUE.noOilYet);
      }
      return true;
    case 'cat':
      if (!world.catFed) {
        setDialogue(world, catDialogue(world));
      } else if (!world.hasKey) {
        takeKey(world);
      } else {
        setDialogue(world, catDialogue(world));
      }
      return true;
    case 'door':
      if (!world.doorUnlocked) unlockDoor(world);
      else setDialogue(world, DIALOGUE.doorAlreadyOpen);
      return true;
    case 'logbook':
      setDialogue(world, logbookEntry(world));
      return true;
    case 'window':
      setDialogue(world, world.lampLit ? DIALOGUE.windowDawn : DIALOGUE.windowLook);
      return true;
    default:
      return false;
  }
}

export { ITEMS };
