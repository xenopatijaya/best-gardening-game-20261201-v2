// Live market: every crop's sell price drifts daily (random walk, clamped).
// The ticker and basket read today's multiplier; yesterday's drives the arrows.
import { ALL_CROPS } from './config.js';
import { clamp } from './weather.js';

export function makeMarket(rng) {
  const mul = {};
  const prev = {};
  for (const c of ALL_CROPS) {
    mul[c.id] = 0.85 + rng() * 0.4;
    prev[c.id] = mul[c.id];
  }
  return { mul, prev, hotCrop: null };
}

export function advanceMarket(state, rng) {
  const m = state.market;
  let hot = null;
  let hotGain = 0;
  for (const c of ALL_CROPS) {
    m.prev[c.id] = m.mul[c.id];
    const drift = (rng() - 0.48) * 0.34;
    m.mul[c.id] = clamp(m.mul[c.id] + drift, 0.6, 1.8);
    const gain = m.mul[c.id] - m.prev[c.id];
    if (gain > hotGain) { hotGain = gain; hot = c.id; }
  }
  m.hotCrop = hotGain > 0.12 ? hot : null;
  return m.hotCrop;
}

export function priceOf(state, crop) {
  return Math.max(1, Math.round(crop.sell * state.market.mul[crop.id]));
}

export function trendOf(state, cropId) {
  const d = state.market.mul[cropId] - state.market.prev[cropId];
  if (d > 0.03) return 'up';
  if (d < -0.03) return 'down';
  return 'flat';
}
