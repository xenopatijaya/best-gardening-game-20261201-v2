// EMBERLOOM GARDEN 2 — tuning tables: 12 crops + 4 hybrids, 32 beds (top row is a
// season-proof greenhouse), 8 festival quests, pests, a live market, bee pollination.
// Every number the simulation reads lives here so balance is one edit away.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const COLS = 8;
export const ROWS = 4;
export const PLOT_COUNT = COLS * ROWS; // 32 beds
export const GREENHOUSE_ROW = 0; // beds 0..7 live under glass
export const START_UNLOCKED = 20;
export const DAYS_PER_SEASON = 7;
export const DAYS_PER_YEAR = 28;
export const START_COINS = 80;
export const BED_PRICE = 35;

export const SEASONS = [
  { id: 'spring', name: 'Spring', skyTop: '#7ec8ff', skyBot: '#e6f9e8', ground: '#6fc256', band: '#f7b7d3', accent: '#ff8fb8' },
  { id: 'summer', name: 'Summer', skyTop: '#3fa9f5', skyBot: '#fff3c4', ground: '#54b846', band: '#ffd94d', accent: '#ffb703' },
  { id: 'autumn', name: 'Autumn', skyTop: '#ffab5e', skyBot: '#ffe9c4', ground: '#9db354', band: '#f08c3c', accent: '#e4572e' },
  { id: 'winter', name: 'Winter', skyTop: '#9cc3ea', skyBot: '#f2f8ff', ground: '#e3eef6', band: '#a9cdea', accent: '#5b8dd9' },
];

// growth stages: 0 seed mound, 1 sprout, 2 leafy, 3 budding, 4 ripe.
// shape picks the hero-plant silhouette in cropart.js; every crop reads differently.
export const CROPS = [
  { id: 'sunberry', name: 'Sunberry', short: 'Sunberry', seedCost: 5, growDays: 3, waterNeed: 45, favSeason: 'spring', sell: 14, regrow: 2, shape: 'bush', leaf: '#2f9e44', fruit: '#e63950', flower: '#ffd6e0' },
  { id: 'wheat', name: 'Golden Wheat', short: 'Wheat', seedCost: 3, growDays: 2, waterNeed: 35, favSeason: 'summer', sell: 8, regrow: 0, shape: 'sheaf', leaf: '#7fae3f', fruit: '#f2c94c', flower: '#f7e08a' },
  { id: 'tomato', name: 'Ember Tomato', short: 'Tomato', seedCost: 6, growDays: 4, waterNeed: 50, favSeason: 'summer', sell: 20, regrow: 2, shape: 'round', leaf: '#2f9e44', fruit: '#e03131', flower: '#ffe066' },
  { id: 'carrot', name: 'Honey Carrot', short: 'Carrot', seedCost: 4, growDays: 3, waterNeed: 40, favSeason: 'spring', sell: 12, regrow: 0, shape: 'root', leaf: '#37b24d', fruit: '#f76707', flower: '#ffffff' },
  { id: 'emberpepper', name: 'Ember Pepper', short: 'Pepper', seedCost: 8, growDays: 5, waterNeed: 55, favSeason: 'summer', sell: 26, regrow: 3, shape: 'chili', leaf: '#2b8a3e', fruit: '#ff7b1c', flower: '#fff3b0' },
  { id: 'starherb', name: 'Star Herb', short: 'Star Herb', seedCost: 10, growDays: 5, waterNeed: 50, favSeason: 'spring', sell: 34, regrow: 0, shape: 'star', leaf: '#4a7d5a', fruit: '#9b5de5', flower: '#c77dff' },
  { id: 'blueberry', name: 'Blueberry', short: 'Blueberry', seedCost: 9, growDays: 5, waterNeed: 52, favSeason: 'summer', sell: 30, regrow: 3, shape: 'bush', leaf: '#2f7d5a', fruit: '#4361ee', flower: '#e0e7ff' },
  { id: 'sunflower', name: 'Sunspire', short: 'Sunspire', seedCost: 7, growDays: 4, waterNeed: 48, favSeason: 'summer', sell: 24, regrow: 0, shape: 'sun', leaf: '#3d9970', fruit: '#ffd43b', flower: '#fff3bf' },
  { id: 'pumpkin', name: 'Moon Pumpkin', short: 'Pumpkin', seedCost: 12, growDays: 6, waterNeed: 58, favSeason: 'autumn', sell: 44, regrow: 0, shape: 'pumpkin', leaf: '#35704a', fruit: '#f08c00', flower: '#ffe8a3' },
  { id: 'moonmelon', name: 'Moon Melon', short: 'Melon', seedCost: 14, growDays: 7, waterNeed: 60, favSeason: 'autumn', sell: 55, regrow: 0, shape: 'melon', leaf: '#35704a', fruit: '#d8e8a8', flower: '#fef9c3' },
  { id: 'grape', name: 'Velvet Grape', short: 'Grape', seedCost: 11, growDays: 6, waterNeed: 50, favSeason: 'autumn', sell: 40, regrow: 3, shape: 'cluster', leaf: '#3f9d4e', fruit: '#7048e8', flower: '#e5dbff' },
  { id: 'frostpea', name: 'Frost Pea', short: 'Frost Pea', seedCost: 6, growDays: 4, waterNeed: 40, favSeason: 'winter', sell: 18, regrow: 2, shape: 'vine', leaf: '#4d908e', fruit: '#6ec6e8', flower: '#dbeafe' },
];

// Hybrids: seed-line breeding crosses two parents' harvest into hybrid seed.
// Hybrids grow fast in every season (favSeason 'all') and sell high.
export const HYBRIDS = [
  { id: 'sunfire', name: 'Sunfire Chili', short: 'Sunfire', seedCost: 0, growDays: 4, waterNeed: 52, favSeason: 'all', sell: 64, regrow: 3, shape: 'chili', leaf: '#2b8a3e', fruit: '#ff2e63', flower: '#ffe066', parents: ['sunberry', 'emberpepper'] },
  { id: 'moonstar', name: 'Moonstar Herb', short: 'Moonstar', seedCost: 0, growDays: 5, waterNeed: 55, favSeason: 'all', sell: 88, regrow: 0, shape: 'star', leaf: '#5a7d4a', fruit: '#f783ac', flower: '#e5dbff', parents: ['moonmelon', 'starherb'] },
  { id: 'frostwheat', name: 'Frost Wheat', short: 'Frostwht', seedCost: 0, growDays: 3, waterNeed: 38, favSeason: 'all', sell: 36, regrow: 0, shape: 'sheaf', leaf: '#74c69d', fruit: '#caf0f8', flower: '#ffffff', parents: ['frostpea', 'wheat'] },
  { id: 'berryvine', name: 'Berryvine', short: 'Berryvine', seedCost: 0, growDays: 5, waterNeed: 54, favSeason: 'all', sell: 72, regrow: 3, shape: 'cluster', leaf: '#2f7d5a', fruit: '#4cc9f0', flower: '#e0e7ff', parents: ['blueberry', 'grape'] },
];
export const ALL_CROPS = [...CROPS, ...HYBRIDS];
export const CROP_BY_ID = Object.fromEntries(ALL_CROPS.map((c) => [c.id, c]));
export const HYBRID_BY_PAIR = {};
for (const h of HYBRIDS) {
  HYBRID_BY_PAIR[[...h.parents].sort().join('+')] = h;
}

export const WEATHERS = {
  sunny: { id: 'sunny', name: 'Sunny', dry: 26, growthMul: 1.1 },
  cloudy: { id: 'cloudy', name: 'Cloudy', dry: 14, growthMul: 1 },
  rain: { id: 'rain', name: 'Rain', dry: -55, growthMul: 1 },
  heatwave: { id: 'heatwave', name: 'Heatwave', dry: 48, growthMul: 1 },
  frost: { id: 'frost', name: 'Frost', dry: 8, growthMul: 0.5 },
  storm: { id: 'storm', name: 'Storm', dry: -30, growthMul: 0.85 },
};

// Eight festival quests: two per season, deadlines mid-season and season-end.
export const ORDER_TEMPLATES = [
  { id: 'q1', title: 'Blossom Brunch', season: 0, deadlineDay: 5, items: [{ crop: 'sunberry', n: 4 }], coins: 40, score: 120 },
  { id: 'q2', title: 'Spring Greens', season: 0, deadlineDay: 7, items: [{ crop: 'carrot', n: 4 }, { crop: 'starherb', n: 2 }], coins: 55, score: 160 },
  { id: 'q3', title: 'Solstice Feast', season: 1, deadlineDay: 12, items: [{ crop: 'tomato', n: 5 }], coins: 70, score: 200 },
  { id: 'q4', title: 'Sunspire Fair', season: 1, deadlineDay: 14, items: [{ crop: 'sunflower', n: 3 }, { crop: 'blueberry', n: 3 }], coins: 85, score: 240 },
  { id: 'q5', title: 'Harvest Table', season: 2, deadlineDay: 19, items: [{ crop: 'pumpkin', n: 3 }, { crop: 'wheat', n: 4 }], coins: 100, score: 300 },
  { id: 'q6', title: 'Vineyard Night', season: 2, deadlineDay: 21, items: [{ crop: 'grape', n: 3 }, { crop: 'moonmelon', n: 2 }], coins: 115, score: 340 },
  { id: 'q7', title: 'Frost Market', season: 3, deadlineDay: 26, items: [{ crop: 'frostpea', n: 5 }], coins: 130, score: 400 },
  { id: 'q8', title: 'Emberloom Festival', season: 3, deadlineDay: 28, items: [{ crop: 'starherb', n: 4 }, { crop: 'emberpepper', n: 4 }], coins: 180, score: 600 },
];

export const UPGRADES = [
  { id: 'bed', name: 'Extra Bed', cost: BED_PRICE, blurb: 'Unlock one more bed' },
  { id: 'bigcan', name: 'Big Can', cost: 60, blurb: 'Water 3x3 beds at once' },
  { id: 'sprinkler', name: 'Sprinkler', cost: 90, blurb: 'Top 2 rows watered each dawn' },
  { id: 'compost', name: 'Compost', cost: 70, blurb: 'All crops grow 25% faster' },
  { id: 'beehive', name: 'Beehive', cost: 80, blurb: 'Bees lift harvest quality' },
  { id: 'ladybugs', name: 'Ladybug Colony', cost: 75, blurb: 'Pests cleared every dawn' },
];

export const QUALITY = {
  normal: { id: 'normal', name: 'Normal', mul: 1, stars: 1 },
  fine: { id: 'fine', name: 'Fine', mul: 1.5, stars: 2 },
  star: { id: 'star', name: 'Star', mul: 2.5, stars: 3 },
};

export const TOOLS = [
  { id: 'plant', name: 'Plant', key: '1' },
  { id: 'water', name: 'Water', key: '2' },
  { id: 'harvest', name: 'Harvest', key: '3' },
  { id: 'hoe', name: 'Hoe', key: '4' },
  { id: 'ladybug', name: 'Ladybug', key: '5' },
];

// Garden geometry (canvas pixels). 32 beds, each one hero plant big enough to read
// on a contact sheet; the top row sits under the greenhouse glass.
export const GARDEN = { x: 14, y: 76, plotW: 96, plotH: 100, gapX: 6, gapY: 6 };
export const PANEL_X = 836;
export const PANEL_W = 430;

export function plotRect(index) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  return {
    x: GARDEN.x + col * (GARDEN.plotW + GARDEN.gapX),
    y: GARDEN.y + row * (GARDEN.plotH + GARDEN.gapY),
    w: GARDEN.plotW,
    h: GARDEN.plotH,
    col,
    row,
  };
}
export function isGreenhouse(index) {
  return Math.floor(index / COLS) === GREENHOUSE_ROW;
}
export function seasonOfDay(day) {
  return Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON));
}
export function orderDeadline(order) {
  return order.deadlineDay;
}
