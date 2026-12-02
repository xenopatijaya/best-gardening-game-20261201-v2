// EMBERLOOM GARDEN 2 — entry point: game loop, player actions and the day cycle.
import { ALL_CROPS, COLS, CROPS, CROP_BY_ID, ROWS, SEASONS, TOOLS, VIEW_H, VIEW_W, plotRect, seasonOfDay } from './config.js';
import { makeRng } from './random.js';
import { createState, saveBest, startNewYear } from './state.js';
import { clearPests, cropOf, growOvernight, harvestPlot, hoePlot, isRipe, ladybugMorning, plantSeed, sprinklerMorning, waterArea } from './garden.js';
import { allOrdersDone, breedSeeds, buySeed, buyUpgrade, deliverReadyOrders, finalScore, harvestTotal, hybridFor, markMissedOrders, sellAll, sellCrop, unlockBed } from './economy.js';
import { advanceMarket, priceOf } from './market.js';
import { applyDawnWeather, maybeSpawnPests, maybeSpawnWeeds } from './weather.js';
import { ensureAudio, sfx, updateMusic } from './audio.js';
import { addPopup, spawnAmbient, spawnConfetti, spawnDroplets, spawnSparkles, updateParticles } from './particles.js';
import { gardenerAnchor, render } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const rng = makeRng(seed);
const state = createState(rng);

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function say(msg) {
  state.message = msg;
  state.messageT = 0;
}

function banner(text, sub) {
  state.banner = { text, sub: sub || '', t: 0 };
}

function plotCenter(index) {
  const r = plotRect(index);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

function checkDeliveries() {
  const delivered = deliverReadyOrders(state);
  for (const order of delivered) {
    banner(`Quest delivered: ${order.title}!`, `+${order.coins} coins · +${order.score} score`);
    sfx.order();
    spawnConfetti(VIEW_W / 2, 260, 46);
    say(`The ${order.title} quest is delivered. +${order.coins} coins!`);
  }
  return delivered;
}

const actions = {
  userGesture() { ensureAudio(); },

  startGame() {
    ensureAudio();
    state.year = 1;
    startNewYear(state, rng, false);
    sfx.day();
    banner('Spring — Day 1', 'Plant Sunberries for the Blossom Brunch quest!');
  },

  playAgain() {
    state.year = 1;
    startNewYear(state, rng, false);
    sfx.day();
    banner('A new year begins', 'Spring — Day 1');
  },

  continueEndless() {
    state.year += 1;
    startNewYear(state, rng, true);
    sfx.season();
    banner(`Year ${state.year}`, 'Bigger quests, same garden. Spring — Day 1');
  },

  toTitle() {
    state.paused = false;
    state.screen = 'title';
  },

  closeSummary() {
    state.screen = 'play';
    sfx.click();
  },

  togglePause() {
    if (state.screen !== 'play') return;
    state.paused = !state.paused;
    sfx.click();
  },

  toggleHelp() {
    state.helpOpen = !state.helpOpen;
    sfx.click();
  },

  toggleMute() {
    state.muted = !state.muted;
    if (!state.muted) sfx.click();
    say(state.muted ? 'Sound off.' : 'Sound on.');
  },

  setTool(id) {
    state.tool = id;
    sfx.click();
    const names = {
      plant: 'Plant: click an empty bed to sow the selected seed.',
      water: 'Water: click beds to soak the soil.',
      harvest: 'Harvest: click RIPE beds to gather crops.',
      hoe: 'Hoe: click weeds to clear them.',
      ladybug: 'Ladybug: click a PESTS bed to release ladybugs.',
    };
    say(names[id]);
  },

  cycleTool() {
    const i = TOOLS.findIndex((t) => t.id === state.tool);
    actions.setTool(TOOLS[(i + 1) % TOOLS.length].id);
  },

  selectSeed(i) {
    state.seedIndex = i;
    state.tool = 'plant';
    sfx.click();
    say(`${ALL_CROPS[i].name} selected — click an empty bed to plant.`);
  },

  cycleSeed(dir) {
    state.seedIndex = (state.seedIndex + dir + ALL_CROPS.length) % ALL_CROPS.length;
    sfx.click();
    say(`${ALL_CROPS[state.seedIndex].name} seeds ×${state.seeds[ALL_CROPS[state.seedIndex].id] || 0} selected.`);
  },

  cycleBreedParent(which) {
    const key = which === 'A' ? 'breedA' : 'breedB';
    const i = CROPS.findIndex((c) => c.id === state[key]);
    state[key] = CROPS[(i + 1) % CROPS.length].id;
    sfx.click();
    const hybrid = hybridFor(state.breedA, state.breedB);
    say(hybrid ? `Breeding pair set: ${CROP_BY_ID[state.breedA].name} × ${CROP_BY_ID[state.breedB].name} = ${hybrid.name}.` : 'That pair has no hybrid — check the recipes.');
  },

  breed() {
    const hybrid = breedSeeds(state, state.breedA, state.breedB);
    if (hybrid) {
      sfx.breed();
      banner(`Bred ${hybrid.name}!`, '+2 hybrid seeds — plant them anywhere, every season loves them.');
      spawnSparkles(420, 650, 22, '#c77dff');
      say(`Seed-line breeding worked: 2 ${hybrid.name} seeds added to the pouch!`);
    } else {
      sfx.error();
      const pair = hybridFor(state.breedA, state.breedB);
      say(pair ? `Breeding needs 1 harvest of each parent (have ${harvestTotal(state, state.breedA)} + ${harvestTotal(state, state.breedB)}).` : 'That pair has no hybrid — try a recipe pair.');
    }
  },

  moveCursor(dx, dy) {
    const col = Math.max(0, Math.min(COLS - 1, (state.cursorPlot % COLS) + dx));
    const row = Math.max(0, Math.min(ROWS - 1, Math.floor(state.cursorPlot / COLS) + dy));
    state.cursorPlot = row * COLS + col;
    state.gardenerPlot = state.cursorPlot;
    sfx.click();
  },

  buySeed(cropId) {
    if (buySeed(state, cropId)) {
      sfx.coin();
      say(`Bought a ${CROP_BY_ID[cropId].name} seed.`);
    } else {
      sfx.error();
      say(CROP_BY_ID[cropId].seedCost <= 0 ? 'Hybrid seeds come from breeding, not the shop.' : 'Not enough coins for that seed.');
    }
  },

  sellCrop(cropId) {
    const value = sellCrop(state, cropId);
    if (value > 0) {
      sfx.coin();
      say(`Sold ${CROP_BY_ID[cropId].name} harvest for ${value} coins at today's market.`);
      addPopup(1050, 545, `+${value}c`, '#ffd43b');
    } else {
      sfx.error();
      say(`No ${CROP_BY_ID[cropId].name} in the basket yet.`);
    }
  },

  sellAll() {
    const value = sellAll(state);
    if (value > 0) {
      sfx.coin();
      say(`Sold the whole basket for ${value} coins!`);
      addPopup(1050, 545, `+${value}c`, '#ffd43b');
    } else {
      sfx.error();
      say('The basket is empty — harvest something ripe first.');
    }
  },

  buyUpgrade(id) {
    if (buyUpgrade(state, id)) {
      sfx.coin();
      const msgs = {
        bed: 'A new bed is dug and ready!',
        bigcan: 'Big Can! Water now soaks 3×3 beds.',
        sprinkler: 'Sprinkler installed — top rows watered at dawn.',
        compost: 'Compost mixed in — crops grow 25% faster.',
        beehive: 'Beehive placed — bees now lift harvest quality!',
        ladybugs: 'Ladybug Colony settled — pests cleared every dawn!',
      };
      say(msgs[id]);
      banner(msgs[id], '');
    } else {
      sfx.error();
      say('Cannot buy that yet — check your coins.');
    }
  },

  applyToolAt(index) {
    if (state.screen !== 'play' || state.paused || state.helpOpen) return;
    const plot = state.plots[index];
    state.gardenerPlot = index;
    const center = plotCenter(index);
    if (!plot.unlocked) {
      if (unlockBed(state, index)) {
        sfx.coin();
        say('New bed unlocked! Plant something lovely.');
        spawnSparkles(center.x, center.y, 14, '#7bd88f');
      } else {
        sfx.error();
        say('That bed costs 35 coins to unlock.');
      }
      return;
    }
    if (state.tool === 'plant') {
      const crop = ALL_CROPS[state.seedIndex];
      if (plot.weed) { sfx.error(); say('Weeds first! Hoe them away (4).'); return; }
      if (plot.crop) {
        if (isRipe(plot)) { actions.toolHarvest(plot); return; }
        sfx.error(); say('That bed is already growing.'); return;
      }
      if (plantSeed(state, plot, crop.id)) {
        sfx.plant();
        spawnSparkles(center.x, center.y + 10, 8, '#a8e063');
        say(`Planted ${crop.name}. Water it to help it grow!`);
      } else {
        sfx.error();
        say(`No ${crop.name} seeds left — buy more with +${crop.seedCost > 0 ? '' : ' or breed them'}.`);
      }
    } else if (state.tool === 'water') {
      const watered = waterArea(state, index);
      state.waterAnim = { plot: index, t: 0 };
      sfx.water();
      const anchor = gardenerAnchor(state);
      spawnDroplets(anchor.spoutX, anchor.spoutY, state.upgrades.bigcan ? 46 : 30);
      for (const wi of watered) {
        const c = plotCenter(wi);
        spawnSparkles(c.x, c.y + 14, 3, '#5ec8ff');
      }
      say(state.upgrades.bigcan ? 'Soaked a 3×3 patch. Happy soil!' : 'Watered. The soil drinks it in.');
    } else if (state.tool === 'harvest') {
      actions.toolHarvest(plot);
    } else if (state.tool === 'hoe') {
      const result = hoePlot(state, plot);
      if (result === 'weed') {
        sfx.hoe();
        spawnSparkles(center.x, center.y, 8, '#7bd88f');
        say('Weeds cleared. The bed can grow again.');
      } else if (result === 'crop') {
        sfx.hoe();
        say('Crop dug up. The bed is empty.');
      } else {
        sfx.error();
        say('Nothing to hoe here.');
      }
    } else if (state.tool === 'ladybug') {
      if (clearPests(state, plot)) {
        state.ladybugAnim = { plot: index, t: 0 };
        sfx.ladybug();
        spawnSparkles(center.x, center.y - 6, 12, '#ff8fa3');
        say('Ladybugs released — the aphids are lunch!');
      } else {
        sfx.error();
        say(plot.crop ? 'No pests on this bed. The ladybugs wait.' : 'Nothing growing here for pests to eat.');
      }
    }
  },

  toolHarvest(plot) {
    const center = plotCenter(plot.index);
    const crop = cropOf(plot);
    if (!crop) { sfx.error(); say('Nothing planted here.'); return; }
    if (!isRipe(plot)) { sfx.error(); say(`${crop.name} is still growing — give it time and water.`); return; }
    const got = harvestPlot(state, plot);
    sfx.harvest();
    spawnSparkles(center.x, center.y - 8, 16, got.quality.id === 'star' ? '#ffe066' : '#a8e063');
    addPopup(center.x, center.y - 34, `+1 ${got.crop.name}${got.quality.id === 'star' ? ' ★' : ''}`, got.quality.id === 'star' ? '#ffe066' : '#ffffff');
    say(`Harvested ${got.quality.name} ${got.crop.name} (sells ${priceOf(state, got.crop)}c today)!${got.crop.regrow ? ' It will regrow.' : ''}`);
    checkDeliveries();
  },

  endDay() {
    if (state.screen !== 'play' || state.paused || state.helpOpen) return;
    const report = growOvernight(state);
    state.day += 1;
    if (state.day > 28) {
      finishYear();
      return;
    }
    const weather = applyDawnWeather(state);
    const sprinkled = sprinklerMorning(state);
    const cleared = ladybugMorning(state);
    const weeds = maybeSpawnWeeds(state, rng);
    const pests = maybeSpawnPests(state, rng);
    const hotCrop = advanceMarket(state, rng);
    const missed = markMissedOrders(state);
    const delivered = checkDeliveries();
    const season = SEASONS[seasonOfDay(state.day)];
    const newSeason = (state.day - 1) % 7 === 0 && state.day > 1;
    if (newSeason) {
      banner(`${season.name} arrives`, `Day ${state.day} — new crops come into their own.`);
      sfx.season();
    } else {
      sfx.day();
    }
    for (const idx of report.ripened) {
      const c = plotCenter(idx);
      spawnSparkles(c.x, c.y - 10, 10, '#ffe066');
    }
    state.summary = {
      grew: report.grew, ripened: report.ripened, wilted: report.wilted, died: report.died,
      weeds, pests, ladybugs: cleared, hotCrop, delivered, missed, sprinkler: sprinkled > 0, weather: weather.id,
    };
    state.screen = 'summary';
    say(`Day ${state.day} dawns — ${weather.name.toLowerCase()} skies over ${season.name}.`);
  },
};

function finishYear() {
  state.day = 28;
  const won = allOrdersDone(state);
  const score = finalScore(state);
  const isBest = saveBest(state, score);
  state.screen = won ? 'win' : 'yearend';
  if (won) {
    sfx.win();
    spawnConfetti(VIEW_W / 2, 200, 90);
    banner('The Emberloom Festival blooms!', isBest ? 'New best score!' : '');
  } else {
    sfx.lose();
  }
  say(won ? 'Festival complete — every quest delivered!' : 'The year ends. Check your score and garden again!');
}

attachInput(canvas, state, actions);

const shotName = params.get('shot');
if (shotName) {
  state.shotMode = true;
  applyShot(state, shotName, rng, actions);
}

// Small handle for automated playtests; harmless in production.
window.__game = { state, actions, finalScore, CROP_BY_ID };

let last = performance.now();
let ambientTimer = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - last) / 1000;
  last = now;
  if (dt > 0.1) dt = 0.1;
  if (!state.paused) {
    state.time += dt;
    state.messageT += dt;
    if (state.banner) {
      state.banner.t += dt;
      if (state.banner.t > 2.8) state.banner = null;
    }
    if (state.waterAnim) {
      state.waterAnim.t += dt * 1.8;
      if (state.waterAnim.t >= 1) {
        if (state.shotMode) {
          state.waterAnim.t = 0.3;
          const anchor = gardenerAnchor(state);
          spawnDroplets(anchor.spoutX, anchor.spoutY, 38);
        } else {
          state.waterAnim = null;
        }
      }
    }
    if (state.ladybugAnim) {
      state.ladybugAnim.t += dt;
      if (state.ladybugAnim.t >= 2.4 && !state.shotMode) state.ladybugAnim = null;
    }
    const diff = state.coins - state.displayCoins;
    if (Math.abs(diff) > 0.5) state.displayCoins += diff * Math.min(1, dt * 7);
    else state.displayCoins = state.coins;
    updateParticles(dt);
    ambientTimer -= dt;
    if (ambientTimer <= 0) {
      ambientTimer = 0.5;
      const seasonId = SEASONS[seasonOfDay(state.day)].id;
      spawnAmbient(seasonId, VIEW_W);
      if (state.shotMode) { spawnAmbient(seasonId, VIEW_W); spawnAmbient(seasonId, VIEW_W); }
    }
    if (!state.muted) updateMusic(state, dt);
  }
  render(ctx, state);
}
requestAnimationFrame(frame);
