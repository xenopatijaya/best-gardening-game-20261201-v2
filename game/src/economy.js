// Coins, the seed shop, live-market selling, festival quests, upgrades and seed-line breeding.
import { BED_PRICE, CROP_BY_ID, HYBRID_BY_PAIR, QUALITY, UPGRADES, orderDeadline } from './config.js';
import { priceOf } from './market.js';

export function harvestTotal(state, cropId) {
  const h = state.harvest[cropId];
  return h.normal + h.fine + h.star;
}

// Basket value at TODAY's market prices, quality multipliers applied.
export function harvestValue(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  const h = state.harvest[cropId];
  const units = h.normal * QUALITY.normal.mul + h.fine * QUALITY.fine.mul + h.star * QUALITY.star.mul;
  return Math.round(priceOf(state, crop) * units);
}

export function buySeed(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (!crop || crop.seedCost <= 0) return false; // hybrid seed comes from breeding, not the shop
  if (state.coins < crop.seedCost) return false;
  state.coins -= crop.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  return true;
}

export function sellCrop(state, cropId) {
  const n = harvestTotal(state, cropId);
  if (n <= 0) return 0;
  const value = harvestValue(state, cropId);
  state.harvest[cropId] = { normal: 0, fine: 0, star: 0 };
  state.coins += value;
  state.coinsEarned += value;
  return value;
}

export function sellAll(state) {
  let total = 0;
  for (const id of Object.keys(state.harvest)) total += sellCrop(state, id);
  return total;
}

export function orderProgress(state, order) {
  return order.items.map((it) => ({ crop: it.crop, need: it.n, have: Math.min(it.n, harvestTotal(state, it.crop)) }));
}

export function orderReady(state, order) {
  return !order.done && !order.missed && order.items.every((it) => harvestTotal(state, it.crop) >= it.n);
}

// Deliveries are automatic: when the basket holds a quest, it ships at once.
// Consumes Normal first, then Fine, then Star, so stars stay sellable longest.
export function deliverReadyOrders(state) {
  const delivered = [];
  for (const order of state.orders) {
    if (!orderReady(state, order)) continue;
    for (const it of order.items) {
      let left = it.n;
      const h = state.harvest[it.crop];
      for (const q of ['normal', 'fine', 'star']) {
        const take = Math.min(left, h[q]);
        h[q] -= take;
        left -= take;
        if (left <= 0) break;
      }
    }
    order.done = true;
    order.deliveredDay = state.day;
    state.coins += order.coins;
    state.coinsEarned += order.coins;
    state.orderScore += order.score;
    delivered.push(order);
  }
  return delivered;
}

export function markMissedOrders(state) {
  const missed = [];
  for (const order of state.orders) {
    if (!order.done && !order.missed && state.day > orderDeadline(order)) {
      order.missed = true;
      missed.push(order);
    }
  }
  return missed;
}

export function unlockBed(state, index) {
  const plot = state.plots[index];
  if (!plot || plot.unlocked || state.coins < BED_PRICE) return false;
  state.coins -= BED_PRICE;
  plot.unlocked = true;
  plot.moisture = 55;
  return true;
}

export function buyUpgrade(state, upgradeId) {
  const up = UPGRADES.find((u) => u.id === upgradeId);
  if (!up) return false;
  if (upgradeId === 'bed') {
    const locked = state.plots.find((p) => !p.unlocked);
    if (!locked) return false;
    return unlockBed(state, locked.index);
  }
  if (state.upgrades[upgradeId] || state.coins < up.cost) return false;
  state.coins -= up.cost;
  state.upgrades[upgradeId] = true;
  return true;
}

// Seed-line breeding: cross one harvest of each parent into two hybrid seeds.
// Returns the hybrid crop, or null when the pair has no hybrid / parents are missing.
export function hybridFor(a, b) {
  if (a === b) return null;
  return HYBRID_BY_PAIR[[a, b].sort().join('+')] || null;
}

export function breedSeeds(state, a, b) {
  const hybrid = hybridFor(a, b);
  if (!hybrid) return null;
  if (harvestTotal(state, a) < 1 || harvestTotal(state, b) < 1) return null;
  for (const parent of [a, b]) {
    const h = state.harvest[parent];
    for (const q of ['normal', 'fine', 'star']) {
      if (h[q] > 0) { h[q] -= 1; break; }
    }
  }
  state.seeds[hybrid.id] = (state.seeds[hybrid.id] || 0) + 2;
  state.hybridCount += 1;
  return hybrid;
}

export function finalScore(state) {
  return state.coins + state.orderScore + state.starCount * 25 + state.harvestCount * 2 + state.hybridCount * 50;
}

export function allOrdersDone(state) {
  return state.orders.every((o) => o.done);
}
