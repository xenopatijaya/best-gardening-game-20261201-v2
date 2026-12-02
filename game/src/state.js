// Game state: one year of gardening across 32 beds, plus best-score persistence.
import { ALL_CROPS, ORDER_TEMPLATES, PLOT_COUNT, START_COINS, START_UNLOCKED } from './config.js';
import { generateYearWeather } from './weather.js';
import { makeMarket } from './market.js';

export function makePlot(index) {
  return {
    index,
    unlocked: index < START_UNLOCKED,
    crop: null, // crop id or null
    growth: 0, // float days of growth toward crop.growDays
    moisture: 55,
    weed: false,
    pests: false,
    daysGrown: 0,
    daysWatered: 0,
    dryStreak: 0,
    wilted: false,
    plantedDay: 0,
    regrowLeft: 0,
  };
}

export function emptyHarvest() {
  const h = {};
  for (const c of ALL_CROPS) h[c.id] = { normal: 0, fine: 0, star: 0 };
  return h;
}

export function makeOrders(year) {
  return ORDER_TEMPLATES.map((t) => ({
    id: t.id,
    title: t.title,
    season: t.season,
    deadlineDay: t.deadlineDay,
    items: t.items.map((it) => ({ crop: it.crop, n: it.n + (year - 1) * 2 })),
    coins: t.coins + (year - 1) * 20,
    score: t.score,
    done: false,
    missed: false,
    deliveredDay: 0,
  }));
}

const START_SEEDS = {
  sunberry: 4, wheat: 4, tomato: 3, carrot: 3, emberpepper: 2, starherb: 2,
  blueberry: 2, sunflower: 2, pumpkin: 1, moonmelon: 1, grape: 2, frostpea: 2,
  sunfire: 0, moonstar: 0, frostwheat: 0, berryvine: 0,
};

export function createState(rng) {
  const state = {
    screen: 'title', // title | play | summary | win | yearend
    paused: false,
    helpOpen: false,
    year: 1,
    day: 1,
    coins: START_COINS,
    displayCoins: START_COINS,
    score: 0,
    orderScore: 0,
    coinsEarned: 0,
    harvestCount: 0,
    starCount: 0,
    hybridCount: 0,
    tool: 'water',
    seedIndex: 0,
    breedA: 'sunberry',
    breedB: 'emberpepper',
    cursorPlot: 9,
    hoverPlot: -1,
    gardenerPlot: 9,
    waterAnim: null, // {plot, t} while the can pours
    ladybugAnim: null, // {plot, t} while ladybugs swarm a pest bed
    plots: Array.from({ length: PLOT_COUNT }, (_, i) => makePlot(i)),
    seeds: { ...START_SEEDS },
    harvest: emptyHarvest(),
    orders: makeOrders(1),
    upgrades: { bigcan: false, sprinkler: false, compost: false, beehive: false, ladybugs: false },
    weather: generateYearWeather(rng),
    market: makeMarket(rng),
    message: 'Welcome to Emberloom Garden 2!',
    messageT: 0,
    banner: null, // {text, sub, t}
    summary: null, // last overnight report
    time: 0,
    muted: false,
    best: loadBest(),
    shotMode: false,
  };
  return state;
}

export function startNewYear(state, rng, keepProgress) {
  const coins = keepProgress ? state.coins : START_COINS;
  const upgrades = keepProgress ? state.upgrades : { bigcan: false, sprinkler: false, compost: false, beehive: false, ladybugs: false };
  const unlocked = state.plots.map((p) => p.unlocked);
  state.day = 1;
  state.coins = coins;
  state.displayCoins = coins;
  state.score = 0;
  state.orderScore = 0;
  state.coinsEarned = 0;
  state.harvestCount = 0;
  state.starCount = 0;
  state.hybridCount = 0;
  state.plots = Array.from({ length: PLOT_COUNT }, (_, i) => {
    const p = makePlot(i);
    if (keepProgress) p.unlocked = unlocked[i];
    return p;
  });
  state.seeds = { ...START_SEEDS };
  state.harvest = emptyHarvest();
  state.orders = makeOrders(state.year);
  state.upgrades = upgrades;
  state.weather = generateYearWeather(rng);
  state.market = makeMarket(rng);
  state.summary = null;
  state.banner = null;
  state.screen = 'play';
  state.message = `Year ${state.year} begins. Spring is here!`;
  state.messageT = 0;
}

export function loadBest() {
  try {
    const raw = localStorage.getItem('emberloom2-best');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveBest(state, finalScore) {
  const prev = state.best;
  if (!prev || finalScore > prev.score) {
    state.best = { score: finalScore, year: state.year, orders: state.orders.filter((o) => o.done).length };
    try { localStorage.setItem('emberloom2-best', JSON.stringify(state.best)); } catch { /* private mode */ }
    return true;
  }
  return false;
}
