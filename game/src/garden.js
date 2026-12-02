// The beds simulation: planting, watering, pests, overnight growth, quality, harvest.
// Greenhouse beds (row 0) ignore frost/storm penalties and always count as in-season.
import { COLS, CROP_BY_ID, QUALITY, ROWS, SEASONS, isGreenhouse, seasonOfDay } from './config.js';
import { clamp, weatherOf } from './weather.js';

export function cropOf(plot) {
  return plot.crop ? CROP_BY_ID[plot.crop] : null;
}

// 0 seed mound, 1 sprout, 2 leafy, 3 budding, 4 ripe.
export function growthStage(plot) {
  const crop = cropOf(plot);
  if (!crop) return -1;
  if (plot.growth >= crop.growDays) return 4;
  const frac = plot.growth / crop.growDays;
  if (frac < 0.18) return 0;
  if (frac < 0.45) return 1;
  if (frac < 0.75) return 2;
  return 3;
}

export function isRipe(plot) {
  return growthStage(plot) === 4;
}

export function isThirsty(plot) {
  const crop = cropOf(plot);
  return !!crop && !isRipe(plot) && plot.moisture < crop.waterNeed;
}

export function plantSeed(state, plot, cropId) {
  if (!plot.unlocked || plot.crop || plot.weed) return false;
  if ((state.seeds[cropId] || 0) <= 0) return false;
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.growth = 0;
  plot.daysGrown = 0;
  plot.daysWatered = 0;
  plot.dryStreak = 0;
  plot.wilted = false;
  plot.pests = false;
  plot.plantedDay = state.day;
  plot.regrowLeft = 0;
  return true;
}

export function waterPlot(state, plot) {
  if (!plot.unlocked) return false;
  plot.moisture = clamp(plot.moisture + 55, 0, 100);
  if (plot.crop) plot.wilted = false;
  return true;
}

export function waterArea(state, centerIndex) {
  const watered = [];
  if (!state.upgrades.bigcan) {
    if (waterPlot(state, state.plots[centerIndex])) watered.push(centerIndex);
    return watered;
  }
  const col = centerIndex % COLS;
  const row = Math.floor(centerIndex / COLS);
  for (let r = row - 1; r <= row + 1; r++) {
    for (let c = col - 1; c <= col + 1; c++) {
      if (c < 0 || c >= COLS || r < 0 || r >= ROWS) continue;
      const idx = r * COLS + c;
      if (waterPlot(state, state.plots[idx])) watered.push(idx);
    }
  }
  return watered;
}

export function hoePlot(state, plot) {
  if (!plot.unlocked) return 'locked';
  if (plot.weed) { plot.weed = false; return 'weed'; }
  if (plot.crop) { plot.crop = null; plot.growth = 0; plot.pests = false; return 'crop'; }
  return 'none';
}

// Ladybug tool: release ladybugs onto a pest bed. Free, one bed per click.
export function clearPests(state, plot) {
  if (!plot.unlocked || !plot.pests) return false;
  plot.pests = false;
  return true;
}

// Quality from watering consistency + season match + bee pollination.
// Wilt or an active pest infestation caps quality at Normal.
export function qualityOf(state, plot) {
  const crop = cropOf(plot);
  if (!crop) return QUALITY.normal;
  const ratio = plot.daysGrown > 0 ? plot.daysWatered / plot.daysGrown : 1;
  const seasonMatch = isGreenhouse(plot.index) || crop.favSeason === 'all' || SEASONS[seasonOfDay(state.day)].id === crop.favSeason;
  let score = ratio + (seasonMatch ? 0.12 : 0);
  if (state.upgrades.beehive) score += 0.15; // bees pollinate the whole garden
  if (plot.wilted || plot.pests) score = Math.min(score, 0.4);
  if (score >= 0.92) return QUALITY.star;
  if (score >= 0.62) return QUALITY.fine;
  return QUALITY.normal;
}

export function harvestPlot(state, plot) {
  const crop = cropOf(plot);
  if (!crop || !isRipe(plot)) return null;
  const quality = qualityOf(state, plot);
  state.harvest[crop.id][quality.id] += 1;
  state.harvestCount += 1;
  if (quality.id === 'star') state.starCount += 1;
  if (crop.regrow > 0) {
    plot.growth = Math.max(0, crop.growDays - crop.regrow);
    plot.daysGrown = Math.max(1, Math.floor(plot.daysGrown / 2));
    plot.daysWatered = Math.floor(plot.daysWatered / 2);
    plot.wilted = false;
  } else {
    plot.crop = null;
    plot.growth = 0;
    plot.daysGrown = 0;
    plot.daysWatered = 0;
    plot.dryStreak = 0;
    plot.wilted = false;
    plot.pests = false;
  }
  return { crop, quality };
}

// One night of growth for every bed. Returns a report for the day-summary panel.
export function growOvernight(state) {
  const report = { grew: [], ripened: [], wilted: [], died: [] };
  const season = SEASONS[seasonOfDay(state.day)];
  const weather = weatherOf(state, state.day);
  for (const plot of state.plots) {
    const crop = cropOf(plot);
    if (!crop || !plot.unlocked) continue;
    const before = growthStage(plot);
    plot.daysGrown += 1;
    const watered = plot.moisture >= crop.waterNeed;
    if (watered) plot.daysWatered += 1;
    if (plot.moisture < 18) {
      plot.dryStreak += 1;
      if (plot.dryStreak >= 2 && !plot.wilted) { plot.wilted = true; report.wilted.push(plot.index); }
      if (plot.dryStreak >= 4) {
        report.died.push(plot.index);
        plot.crop = null; plot.growth = 0; plot.dryStreak = 0; plot.wilted = false; plot.pests = false;
        continue;
      }
    } else {
      plot.dryStreak = 0;
    }
    if (plot.weed) continue; // weeds choke growth until hoed
    let gain = watered ? 1 : 0.35;
    const glass = isGreenhouse(plot.index);
    if (glass || crop.favSeason === 'all' || season.id === crop.favSeason) gain *= 1.5;
    if (state.upgrades.compost) gain *= 1.25;
    gain *= glass ? Math.max(1.1, weather.growthMul) : weather.growthMul; // glass shrugs off frost + storm
    if (plot.wilted) gain *= 0.4;
    if (plot.pests) gain *= 0.45; // aphids drain the plant
    plot.growth = Math.min(crop.growDays, plot.growth + gain);
    const after = growthStage(plot);
    if (after > before) report.grew.push(plot.index);
    if (after === 4 && before < 4) report.ripened.push(plot.index);
  }
  return report;
}

export function sprinklerMorning(state) {
  if (!state.upgrades.sprinkler) return 0;
  let n = 0;
  for (const plot of state.plots) {
    if (plot.unlocked && plot.index < COLS * 2) { plot.moisture = clamp(plot.moisture + 60, 0, 100); n++; }
  }
  return n;
}

// Ladybug Colony upgrade: the colony sweeps every pest bed at dawn.
export function ladybugMorning(state) {
  if (!state.upgrades.ladybugs) return 0;
  let n = 0;
  for (const plot of state.plots) {
    if (plot.pests) { plot.pests = false; n++; }
  }
  return n;
}
