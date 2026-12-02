// Seasons, daily weather, weeds and pest outbreaks; the 28-day forecast the calendar shows.
import { DAYS_PER_YEAR, SEASONS, WEATHERS, isGreenhouse, seasonOfDay } from './config.js';
import { rngChance } from './random.js';

// Weather table per season: [weatherId, weight]. Six weathers; storms soak and slow.
const SEASON_WEATHER = [
  [['sunny', 4], ['cloudy', 3], ['rain', 3]],
  [['sunny', 5], ['cloudy', 2], ['rain', 1], ['heatwave', 2], ['storm', 1]],
  [['sunny', 3], ['cloudy', 3], ['rain', 3], ['frost', 1], ['storm', 1]],
  [['cloudy', 3], ['frost', 4], ['sunny', 2], ['rain', 1]],
];

export function generateYearWeather(rng) {
  const days = [];
  for (let day = 1; day <= DAYS_PER_YEAR; day++) {
    const table = SEASON_WEATHER[seasonOfDay(day)];
    let total = 0;
    for (const [, w] of table) total += w;
    let roll = rng() * total;
    let picked = table[0][0];
    for (const [id, w] of table) {
      roll -= w;
      if (roll <= 0) { picked = id; break; }
    }
    days.push(picked);
  }
  return days;
}

export function weatherOf(state, day) {
  const idx = Math.max(1, Math.min(DAYS_PER_YEAR, day)) - 1;
  return WEATHERS[state.weather[idx]] || WEATHERS.sunny;
}

export function forecast(state, fromDay, count) {
  const out = [];
  for (let d = fromDay; d < fromDay + count && d <= DAYS_PER_YEAR; d++) {
    out.push({ day: d, weather: weatherOf(state, d), season: SEASONS[seasonOfDay(d)] });
  }
  return out;
}

// Dawn effects of the new day's weather on every bed's soil. Greenhouse soil dries half as fast.
export function applyDawnWeather(state) {
  const w = weatherOf(state, state.day);
  for (const plot of state.plots) {
    if (!plot.unlocked) continue;
    const dry = isGreenhouse(plot.index) ? w.dry * 0.5 : w.dry;
    plot.moisture = clamp(plot.moisture - dry, 0, 100);
  }
  return w;
}

export function maybeSpawnWeeds(state, rng) {
  let spawned = 0;
  for (const plot of state.plots) {
    if (!plot.unlocked || plot.weed) continue;
    if (rngChance(rng, plot.crop ? 0.05 : 0.1)) { plot.weed = true; spawned++; }
  }
  return spawned;
}

// Aphid outbreaks: likelier in Summer, never under glass. Pests halve growth and cap
// quality at Normal until the Ladybug tool (or the colony upgrade) clears them.
export function maybeSpawnPests(state, rng) {
  const season = SEASONS[seasonOfDay(state.day)].id;
  const base = season === 'summer' ? 0.09 : season === 'winter' ? 0.02 : 0.06;
  let spawned = 0;
  for (const plot of state.plots) {
    if (!plot.unlocked || !plot.crop || plot.pests || isGreenhouse(plot.index)) continue;
    if (rngChance(rng, base)) { plot.pests = true; spawned++; }
  }
  return spawned;
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}
