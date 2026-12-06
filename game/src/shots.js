// shots.js — staged screenshot scenes for The Last Lighthouse.
// Each scene advances the REAL puzzle rules to a point in the story, so a
// screenshot is a true render of the game, never a faked picture.
// Chosen with ?shot=start|play|use|end.

import { DIALOGUE } from './config.js';
import {
  setDialogue,
  takeOilCan,
  pourOil,
  feedCat,
  takeKey,
  unlockDoor,
  lightLamp,
} from './world.js';

export function applyStagedScene(world, shot) {
  switch (shot) {
    case 'start': {
      // The opening scene, exactly as a new player sees it.
      world.naraX = 470;
      setDialogue(world, DIALOGUE.intro);
      break;
    }
    case 'play': {
      // Mid-puzzle: the lamp is oiled, the cat is awake and the brass key
      // glints where the cushion was.
      takeOilCan(world);
      pourOil(world);
      feedCat(world);
      // Stand clear of the cat, who has hopped left off the cushion.
      world.naraX = 840;
      world.selectedItem = null;
      setDialogue(world, DIALOGUE.fishToCat);
      break;
    }
    case 'use': {
      // The moment the lens-room door swings open.
      takeOilCan(world);
      pourOil(world);
      feedCat(world);
      takeKey(world);
      unlockDoor(world);
      // Stand just right of the cushion, facing the open door.
      world.naraX = 1120;
      setDialogue(world, DIALOGUE.doorUnlocked);
      break;
    }
    case 'end': {
      // The dawn ending: lamp lit, beams over the sea.
      takeOilCan(world);
      pourOil(world);
      feedCat(world);
      takeKey(world);
      unlockDoor(world);
      lightLamp(world);
      world.naraX = 640;
      setDialogue(world, DIALOGUE.lampLit);
      break;
    }
    default: {
      world.naraX = 470;
      setDialogue(world, DIALOGUE.intro);
      break;
    }
  }
}
