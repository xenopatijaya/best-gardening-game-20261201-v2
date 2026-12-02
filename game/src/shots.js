// Deterministic screenshot staging via ?shot=cover|title|season|festival.
// Every frame is the real game rendering a staged, playable state — never a mockup.
// The cover stages the peak: all growth stages, mid-pour watering, a pest bed with
// ladybugs at work, bees on ripe crops, the live-market ticker and quest progress.
import { CROP_BY_ID } from './config.js';
import { spawnConfetti, spawnDroplets, spawnSparkles } from './particles.js';
import { gardenerAnchor } from './render.js';

const STAGE_FRAC = [0.08, 0.3, 0.6, 0.85, 1];

function setPlot(state, index, cropId, stage, moisture, opts) {
  const o = opts || {};
  const plot = state.plots[index];
  plot.unlocked = true;
  plot.moisture = moisture;
  plot.weed = !!o.weed;
  plot.wilted = !!o.wilted;
  plot.pests = !!o.pests;
  if (!cropId) { plot.crop = null; plot.growth = 0; return; }
  const crop = CROP_BY_ID[cropId];
  plot.crop = cropId;
  plot.growth = crop.growDays * STAGE_FRAC[stage];
  plot.daysGrown = Math.max(1, Math.round(crop.growDays * STAGE_FRAC[stage]));
  plot.daysWatered = o.thirsty ? Math.floor(plot.daysGrown * 0.4) : plot.daysGrown;
  plot.plantedDay = Math.max(1, state.day - plot.daysGrown);
}

// 32 beds, every stage and system on show. Row 0 = greenhouse (glass), rows 1-3 open.
function lushGarden(state) {
  setPlot(state, 0, 'starherb', 4, 74);
  setPlot(state, 1, 'moonmelon', 3, 70);
  setPlot(state, 2, 'sunfire', 4, 80);
  setPlot(state, 3, 'frostpea', 2, 66);
  setPlot(state, 4, 'grape', 4, 76);
  setPlot(state, 5, 'pumpkin', 2, 68);
  setPlot(state, 6, 'moonstar', 3, 72);
  setPlot(state, 7, 'sunberry', 1, 64);
  setPlot(state, 8, 'sunflower', 4, 78);
  setPlot(state, 9, 'tomato', 4, 82);
  setPlot(state, 10, 'carrot', 3, 60);
  setPlot(state, 11, 'blueberry', 4, 74);
  setPlot(state, 12, 'wheat', 4, 66);
  setPlot(state, 13, 'emberpepper', 2, 58);
  setPlot(state, 14, 'tomato', 1, 24, { thirsty: true });
  setPlot(state, 15, 'sunflower', 3, 70);
  setPlot(state, 16, 'sunberry', 4, 72);
  setPlot(state, 17, 'tomato', 2, 84);
  setPlot(state, 18, 'pumpkin', 4, 76);
  setPlot(state, 19, 'carrot', 4, 62, { pests: true });
  setPlot(state, 20, 'blueberry', 3, 68);
  setPlot(state, 21, 'wheat', 0, 70);
  setPlot(state, 22, 'grape', 2, 64);
  setPlot(state, 23, 'emberpepper', 4, 80);
  setPlot(state, 24, 'frostwheat', 4, 74);
  setPlot(state, 25, 'moonmelon', 4, 78);
  setPlot(state, 26, 'sunberry', 3, 66);
  setPlot(state, 27, 'tomato', 0, 68);
  setPlot(state, 28, 'berryvine', 4, 76);
  setPlot(state, 29, 'wheat', 2, 60, { weed: true });
  setPlot(state, 30, 'sunflower', 2, 70);
  setPlot(state, 31, 'carrot', 1, 62);
}

function stockInventories(state) {
  state.seeds = {
    sunberry: 5, wheat: 7, tomato: 4, carrot: 5, emberpepper: 3, starherb: 3,
    blueberry: 3, sunflower: 4, pumpkin: 2, moonmelon: 2, grape: 3, frostpea: 4,
    sunfire: 2, moonstar: 1, frostwheat: 2, berryvine: 1,
  };
  state.harvest = {
    sunberry: { normal: 3, fine: 1, star: 1 },
    wheat: { normal: 6, fine: 1, star: 0 },
    tomato: { normal: 4, fine: 2, star: 1 },
    carrot: { normal: 3, fine: 1, star: 0 },
    emberpepper: { normal: 2, fine: 1, star: 1 },
    starherb: { normal: 2, fine: 0, star: 1 },
    blueberry: { normal: 3, fine: 1, star: 0 },
    sunflower: { normal: 2, fine: 1, star: 1 },
    pumpkin: { normal: 2, fine: 0, star: 0 },
    moonmelon: { normal: 1, fine: 1, star: 0 },
    grape: { normal: 2, fine: 1, star: 0 },
    frostpea: { normal: 3, fine: 1, star: 0 },
    sunfire: { normal: 1, fine: 1, star: 0 },
    moonstar: { normal: 0, fine: 0, star: 0 },
    frostwheat: { normal: 2, fine: 0, star: 0 },
    berryvine: { normal: 1, fine: 0, star: 0 },
  };
  // market with clear movers for the ticker
  state.market.mul.tomato = 1.55; state.market.prev.tomato = 1.2;
  state.market.mul.sunfire = 1.7; state.market.prev.sunfire = 1.35;
  state.market.mul.wheat = 0.72; state.market.prev.wheat = 0.95;
  state.market.mul.pumpkin = 1.4; state.market.prev.pumpkin = 1.1;
  state.market.hotCrop = 'tomato';
}

function shotCover(state) {
  state.screen = 'play';
  state.day = 12;
  state.weather[11] = 'sunny';
  state.weather[12] = 'rain';
  state.weather[13] = 'cloudy';
  state.coins = 342;
  state.displayCoins = 342;
  state.orderScore = 480;
  state.coinsEarned = 610;
  state.harvestCount = 57;
  state.starCount = 8;
  state.hybridCount = 3;
  state.upgrades = { bigcan: true, sprinkler: true, compost: true, beehive: true, ladybugs: false };
  lushGarden(state);
  stockInventories(state);
  state.orders[0].done = true; state.orders[0].deliveredDay = 5;
  state.orders[1].done = true; state.orders[1].deliveredDay = 7;
  state.orders[2].done = true; state.orders[2].deliveredDay = 11;
  state.tool = 'water';
  state.seedIndex = 2;
  state.breedA = 'sunberry';
  state.breedB = 'emberpepper';
  state.gardenerPlot = 17;
  state.cursorPlot = 17;
  state.hoverPlot = -1;
  state.waterAnim = { plot: 17, t: 0.45 };
  state.ladybugAnim = { plot: 19, t: 0.3 };
  state.message = 'Summer, Day 12 — watering Tomatoes; ladybugs clear the Carrot pests; Tomato prices are HOT!';
  state.time = 2.3;
  const anchor = gardenerAnchor(state);
  spawnDroplets(anchor.spoutX, anchor.spoutY, 34);
  spawnSparkles(anchor.spoutX + 40, anchor.spoutY + 40, 6, '#5ec8ff');
}

function shotTitle(state) {
  state.screen = 'title';
  state.day = 4;
  state.weather[3] = 'sunny';
  state.coins = 120;
  state.displayCoins = 120;
  lushGarden(state);
  stockInventories(state);
  state.tool = 'water';
  state.gardenerPlot = 10;
  state.best = { score: 2640, year: 1, orders: 8 };
  state.time = 1.6;
}

function shotSeason(state) {
  state.screen = 'play';
  state.day = 25;
  state.weather[24] = 'frost';
  state.weather[25] = 'cloudy';
  state.weather[26] = 'sunny';
  state.coins = 286;
  state.displayCoins = 286;
  state.orderScore = 1560;
  state.coinsEarned = 1420;
  state.harvestCount = 96;
  state.starCount = 14;
  state.hybridCount = 5;
  state.upgrades = { bigcan: true, sprinkler: true, compost: true, beehive: true, ladybugs: true };
  lushGarden(state);
  setPlot(state, 9, 'frostpea', 4, 72);
  setPlot(state, 17, 'frostwheat', 4, 78);
  setPlot(state, 25, 'frostpea', 3, 66);
  setPlot(state, 19, 'carrot', 4, 62);
  stockInventories(state);
  state.harvest.frostpea = { normal: 4, fine: 1, star: 0 };
  for (let i = 0; i < 6; i++) { state.orders[i].done = true; state.orders[i].deliveredDay = 10 + i; }
  state.tool = 'harvest';
  state.seedIndex = 11;
  state.gardenerPlot = 17;
  state.cursorPlot = 17;
  state.hoverPlot = -1;
  state.message = 'Winter, Day 25 — frost outside, but the greenhouse Frost Peas are ripe!';
  state.time = 3.1;
}

function shotFestival(state) {
  state.screen = 'win';
  state.day = 28;
  state.coins = 418;
  state.displayCoins = 418;
  state.orderScore = 2360;
  state.coinsEarned = 1980;
  state.harvestCount = 121;
  state.starCount = 19;
  state.hybridCount = 6;
  state.upgrades = { bigcan: true, sprinkler: true, compost: true, beehive: true, ladybugs: true };
  lushGarden(state);
  stockInventories(state);
  for (const order of state.orders) { order.done = true; order.deliveredDay = 24; }
  state.best = { score: 3542, year: 1, orders: 8 };
  state.tool = 'harvest';
  state.gardenerPlot = 17;
  state.time = 2.8;
  spawnConfetti(640, 240, 80);
}

export function applyShot(state, name) {
  if (name === 'cover') shotCover(state);
  else if (name === 'title') shotTitle(state);
  else if (name === 'season') shotSeason(state);
  else if (name === 'festival') shotFestival(state);
  else shotCover(state);
}
