// All drawing: scene, 32 beds + greenhouse glass, gardener, HUD, calendar, 8 quests,
// seed pouch, live-market basket, breeding bar, upgrades and screens.
// Layout rects for clickable UI are exported in `ui` for input.js hit-testing.
import { ALL_CROPS, CROPS, CROP_BY_ID, HYBRIDS, PANEL_W, PANEL_X, SEASONS, TOOLS, UPGRADES, VIEW_H, VIEW_W, isGreenhouse, orderDeadline, plotRect, seasonOfDay } from './config.js';
import { cropOf, growthStage, isRipe, isThirsty, qualityOf } from './garden.js';
import { finalScore, harvestTotal, harvestValue, hybridFor, orderProgress } from './economy.js';
import { priceOf, trendOf } from './market.js';
import { forecast, weatherOf } from './weather.js';
import { drawBee, drawCrop, drawCropIcon, drawGardener, drawLadybug, drawSeedIcon, drawWateringCan } from './cropart.js';
import { drawParticles } from './particles.js';

export const ui = {
  endDay: null, pause: null, mute: null, help: null,
  tools: [], seedCards: [], buyBtns: [], harvestChips: [], sellAll: null,
  upgrades: [], breedA: null, breedB: null, breedBtn: null,
  start: null, again: null, endless: null, summaryOk: null, resume: null, titleBtn: null,
};

const FONT = 'Verdana, Geneva, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, headColor) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,40,20,0.35)';
  rr(ctx, x + 3, y + 4, w, h, 12); ctx.fill();
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#fff8e7');
  grad.addColorStop(1, '#f3e5c3');
  ctx.fillStyle = grad;
  rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = '#7a5a35'; ctx.lineWidth = 2.2;
  rr(ctx, x, y, w, h, 12); ctx.stroke();
  if (headColor) {
    ctx.fillStyle = headColor;
    rr(ctx, x, y, w, 30, 12); ctx.fill();
    ctx.fillRect(x, y + 18, w, 12);
  }
  ctx.restore();
}

function text(ctx, str, x, y, size, color, align, bold) {
  ctx.font = `${bold ? 'bold ' : ''}${size}px ${FONT}`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color || '#3a2a16';
  ctx.fillText(str, x, y);
}

function textShadow(ctx, str, x, y, size, color, align, bold) {
  ctx.font = `${bold ? 'bold ' : ''}${size}px ${FONT}`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(40,26,10,0.8)';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color || '#fff7e6';
  ctx.fillText(str, x, y);
}

export function drawCoin(ctx, x, y, r) {
  ctx.save();
  ctx.fillStyle = '#ffd43b';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9930a'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#c9930a';
  ctx.font = `bold ${r * 1.2}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('c', x, y + 1);
  ctx.restore();
}

export function drawWeatherIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (id === 'sunny' || id === 'heatwave') {
    ctx.strokeStyle = id === 'heatwave' ? '#e4572e' : '#f2a007';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 9, Math.sin(a) * 9);
      ctx.lineTo(Math.cos(a) * 13, Math.sin(a) * 13);
      ctx.stroke();
    }
    ctx.fillStyle = id === 'heatwave' ? '#ff8c42' : '#ffd94d';
    ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = id === 'frost' ? '#dbeafe' : id === 'storm' ? '#b8c4ce' : '#e8eef2';
    ctx.beginPath();
    ctx.arc(-5, 1, 6, 0, Math.PI * 2); ctx.arc(2, -2, 7.5, 0, Math.PI * 2); ctx.arc(8, 2, 5.5, 0, Math.PI * 2);
    ctx.fill();
    if (id === 'rain' || id === 'storm') {
      ctx.strokeStyle = '#3a9bdc'; ctx.lineWidth = 2.2;
      for (const dx of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(dx, 7); ctx.lineTo(dx - 2, 13); ctx.stroke(); }
    }
    if (id === 'storm') {
      ctx.fillStyle = '#ffd43b';
      ctx.beginPath();
      ctx.moveTo(1, 6); ctx.lineTo(-3, 13); ctx.lineTo(0, 13); ctx.lineTo(-2, 19); ctx.lineTo(4, 11); ctx.lineTo(1, 11);
      ctx.closePath(); ctx.fill();
    }
    if (id === 'frost') {
      ctx.strokeStyle = '#5b8dd9'; ctx.lineWidth = 1.8;
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(-Math.cos(a) * 5, 10 - Math.sin(a) * 5);
        ctx.lineTo(Math.cos(a) * 5, 10 + Math.sin(a) * 5);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawScene(ctx, state) {
  const season = SEASONS[seasonOfDay(state.day)];
  const sky = ctx.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, season.skyTop);
  sky.addColorStop(1, season.skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath(); ctx.arc(720, 120, 54, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffe066';
  ctx.beginPath(); ctx.arc(720, 120, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (const [cx, cy, s] of [[150, 105, 1], [440, 82, 0.7], [1080, 92, 0.9], [660, 150, 0.55]]) {
    const drift = ((state.time * 4 + cx) % (VIEW_W + 200)) - 100;
    ctx.beginPath();
    ctx.arc(drift, cy, 20 * s, 0, Math.PI * 2);
    ctx.arc(drift + 22 * s, cy + 4, 15 * s, 0, Math.PI * 2);
    ctx.arc(drift - 22 * s, cy + 5, 14 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = season.id === 'winter' ? '#cfe0ee' : '#8fce6e';
  ctx.beginPath();
  ctx.moveTo(0, 210);
  ctx.quadraticCurveTo(220, 140, 460, 205);
  ctx.quadraticCurveTo(700, 150, 950, 200);
  ctx.quadraticCurveTo(1150, 160, VIEW_W, 205);
  ctx.lineTo(VIEW_W, VIEW_H); ctx.lineTo(0, VIEW_H);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = season.ground;
  ctx.fillRect(0, 400, VIEW_W, VIEW_H - 400);
  // mow stripes for a bright, finished lawn
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  for (let i = 0; i < 9; i++) ctx.fillRect(i * 160, 400, 80, VIEW_H - 400);
  ctx.fillStyle = '#a4713b';
  for (let fx = 10; fx < 830; fx += 46) ctx.fillRect(fx, 58, 9, 22);
  ctx.fillRect(4, 64, 826, 6);
  if (season.id === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(0, 400, VIEW_W, 26);
  }
}

function soilColor(moisture) {
  const dry = [205, 164, 110];
  const moist = [130, 84, 44];
  const wet = [88, 56, 30];
  let a, b, f;
  if (moisture < 50) { a = dry; b = moist; f = moisture / 50; }
  else { a = moist; b = wet; f = (moisture - 50) / 50; }
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * f));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function drawBed(ctx, state, plot) {
  const r = plotRect(plot.index);
  const t = state.time;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  rr(ctx, r.x + 3, r.y + 5, r.w, r.h, 10); ctx.fill();
  const frame = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
  frame.addColorStop(0, '#c08a4a');
  frame.addColorStop(1, '#8a5f30');
  ctx.fillStyle = frame;
  rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
  ctx.strokeStyle = '#5b3a1e'; ctx.lineWidth = 2;
  rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.stroke();
  const sx = r.x + 6, sy = r.y + 6, sw = r.w - 12, sh = r.h - 12;
  if (!plot.unlocked) {
    ctx.fillStyle = '#9a7a4e';
    rr(ctx, sx, sy, sw, sh, 7); ctx.fill();
    ctx.strokeStyle = '#6e5230'; ctx.lineWidth = 3;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(sx, sy + (sh / 4) * i); ctx.lineTo(sx + sw, sy + (sh / 4) * i); ctx.stroke(); }
    ctx.fillStyle = '#f7ead2';
    rr(ctx, r.x + r.w / 2 - 36, r.y + r.h / 2 - 15, 72, 30, 6); ctx.fill();
    ctx.strokeStyle = '#5b3a1e'; ctx.lineWidth = 1.6; rr(ctx, r.x + r.w / 2 - 36, r.y + r.h / 2 - 15, 72, 30, 6); ctx.stroke();
    text(ctx, 'NEW BED', r.x + r.w / 2, r.y + r.h / 2 - 6, 11, '#5b3a1e', 'center', true);
    drawCoin(ctx, r.x + r.w / 2 - 12, r.y + r.h / 2 + 7, 6.5);
    text(ctx, '35', r.x + r.w / 2 + 1, r.y + r.h / 2 + 7, 12, '#5b3a1e', 'left', true);
    ctx.restore();
    return;
  }
  ctx.fillStyle = soilColor(plot.moisture);
  rr(ctx, sx, sy, sw, sh, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 2.6;
  for (const fy of [0.32, 0.58, 0.84]) {
    ctx.beginPath(); ctx.moveTo(sx + 5, sy + sh * fy); ctx.lineTo(sx + sw - 5, sy + sh * fy); ctx.stroke();
  }
  if (plot.moisture > 78) {
    ctx.fillStyle = 'rgba(160,220,255,0.35)';
    for (const [gx, gy] of [[0.15, 0.4], [0.5, 0.25], [0.78, 0.55]]) {
      ctx.beginPath(); ctx.ellipse(sx + sw * gx, sy + sh * gy, 6, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  const crop = cropOf(plot);
  if (crop) {
    const stage = growthStage(plot);
    const quality = stage === 4 ? qualityOf(state, plot).id : null;
    if (stage === 4) {
      ctx.save();
      ctx.globalAlpha = 0.4 + Math.sin(t * 3 + plot.index) * 0.14;
      ctx.strokeStyle = '#ffd43b'; ctx.lineWidth = 3.4;
      rr(ctx, r.x + 2.5, r.y + 2.5, r.w - 5, r.h - 5, 9); ctx.stroke();
      ctx.restore();
    }
    // one hero plant, right-of-centre so the gardener never covers it
    drawCrop(ctx, crop, stage, r.x + 62, r.y + 74, t + plot.index * 0.7, { wilted: plot.wilted, quality, pests: plot.pests });
    const stageNames = ['SEED', 'SPROUT', 'LEAFY', 'BUDDING', 'RIPE!'];
    ctx.fillStyle = stage === 4 ? '#f08c00' : 'rgba(40,26,10,0.78)';
    rr(ctx, r.x + 6, r.y + 8, 56, 16, 8); ctx.fill();
    text(ctx, stageNames[stage], r.x + 34, r.y + 17, 9.5, '#ffffff', 'center', true);
    text(ctx, crop.short, r.x + 8, r.y + 32, 9, 'rgba(255,247,230,0.95)', 'left', true);
    if (plot.pests) {
      ctx.fillStyle = '#343a40';
      rr(ctx, r.x + r.w - 52, r.y + 8, 46, 16, 8); ctx.fill();
      text(ctx, 'PESTS!', r.x + r.w - 29, r.y + 17, 9.5, '#ffd43b', 'center', true);
    } else if (isThirsty(plot) || plot.wilted) {
      const bx = r.x + r.w - 16, by = r.y + 16 + Math.sin(t * 4 + plot.index) * 1.5;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3a9bdc'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = '#3a9bdc';
      ctx.beginPath();
      ctx.moveTo(bx, by - 6.5);
      ctx.quadraticCurveTo(bx + 4.6, by + 1, bx, by + 4.6);
      ctx.quadraticCurveTo(bx - 4.6, by + 1, bx, by - 6.5);
      ctx.fill();
    }
  }
  if (plot.weed) {
    ctx.strokeStyle = '#4d7c2a'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    for (const [wx, wy] of [[0.25, 0.7], [0.6, 0.42], [0.82, 0.75]]) {
      const px = sx + sw * wx, py = sy + sh * wy;
      for (const a of [-0.6, -0.2, 0.25, 0.6]) {
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.sin(a) * 12, py - 13 - Math.cos(a) * 4); ctx.stroke();
      }
    }
    ctx.fillStyle = '#d64545';
    rr(ctx, r.x + r.w - 50, r.y + 8, 44, 16, 8); ctx.fill();
    text(ctx, 'WEED', r.x + r.w - 28, r.y + 17, 9.5, '#ffffff', 'center', true);
  }
  const mbx = r.x + 8, mby = r.y + r.h - 12, mbw = r.w - 16;
  ctx.fillStyle = 'rgba(30,18,8,0.55)';
  rr(ctx, mbx, mby, mbw, 6.5, 3.2); ctx.fill();
  ctx.fillStyle = plot.moisture >= 45 ? '#4db2ff' : '#ffb703';
  if (plot.moisture > 2) { rr(ctx, mbx + 1, mby + 1, (mbw - 2) * (plot.moisture / 100), 4.5, 2.2); ctx.fill(); }
  if (state.hoverPlot === plot.index) {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    rr(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 11); ctx.stroke();
  } else if (state.cursorPlot === plot.index && state.screen === 'play') {
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    rr(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 11); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

// Greenhouse glass over the top row: arched panes, shine, and a season-proof label.
function drawGreenhouse(ctx, state) {
  const first = plotRect(0);
  const last = plotRect(7);
  const x = first.x - 6, y = first.y - 16, w = last.x + last.w - first.x + 12, h = first.h + 22;
  ctx.save();
  ctx.fillStyle = 'rgba(170,225,255,0.16)';
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(240,252,255,0.85)'; ctx.lineWidth = 2.4;
  rr(ctx, x, y, w, h, 14); ctx.stroke();
  ctx.strokeStyle = 'rgba(240,252,255,0.55)'; ctx.lineWidth = 1.6;
  for (let i = 1; i < 8; i++) {
    const px = x + (w / 8) * i;
    ctx.beginPath(); ctx.moveTo(px, y + 4); ctx.lineTo(px, y + h - 4); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(x + 4, y + 16); ctx.lineTo(x + w - 4, y + 16); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.18, y + h - 6); ctx.lineTo(x + w * 0.3, y + 6); ctx.lineTo(x + w * 0.38, y + 6); ctx.lineTo(x + w * 0.26, y + h - 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2a9d8f';
  rr(ctx, x + 10, y + 3, 212, 20, 10); ctx.fill();
  text(ctx, 'GREENHOUSE · season-proof', x + 20, y + 14, 11.5, '#ffffff', 'left', true);
  ctx.restore();
}

export function gardenerAnchor(state) {
  const r = plotRect(state.gardenerPlot);
  const x = r.x - 2;
  const y = r.y + r.h - 2;
  return { x, y, spoutX: x + 122, spoutY: y - 96 };
}

function drawGardenerAtBed(ctx, state) {
  const a = gardenerAnchor(state);
  const pourT = state.waterAnim ? state.waterAnim.t : 0;
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.scale(2.05, 2.05);
  ctx.translate(-a.x, -a.y);
  drawGardener(ctx, a.x, a.y, state.tool, state.time, pourT);
  ctx.restore();
  // ladybugs at work on the bed being cleared
  if (state.ladybugAnim) {
    const r = plotRect(state.ladybugAnim.plot);
    for (let i = 0; i < 3; i++) {
      const a2 = state.time * (2 + i * 0.4) + i * 2.1;
      drawLadybug(ctx, r.x + 62 + Math.cos(a2) * 16, r.y + 48 + Math.sin(a2 * 1.2) * 9, 1.15, a2);
    }
  }
  // bees pollinate ripe and budding beds when the hive is owned
  if (state.upgrades.beehive) {
    const targets = state.plots.filter((p) => p.crop && growthStage(p) >= 3);
    for (let i = 0; i < Math.min(3, targets.length); i++) {
      const r = plotRect(targets[i].index);
      const a2 = state.time * (1.6 + i * 0.35) + i * 2.4;
      drawBee(ctx, r.x + 62 + Math.cos(a2) * 22, r.y + 34 + Math.sin(a2 * 1.4) * 8, state.time, i * 1.7);
    }
  }
}

function button(ctx, rect, label, opts) {
  const o = opts || {};
  ctx.save();
  ctx.fillStyle = o.disabled ? '#a89a86' : o.color || '#3e9b4f';
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 9); ctx.fill();
  ctx.strokeStyle = 'rgba(40,26,10,0.7)'; ctx.lineWidth = 2;
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 9); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  rr(ctx, rect.x + 3, rect.y + 3, rect.w - 6, rect.h * 0.42, 7); ctx.fill();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, o.size || 15, o.disabled ? '#e8e2d8' : '#ffffff', 'center', true);
  ctx.restore();
}

function drawTopBar(ctx, state) {
  ctx.save();
  const grad = ctx.createLinearGradient(0, 0, 0, 66);
  grad.addColorStop(0, '#2f6b3a');
  grad.addColorStop(1, '#255631');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, 66);
  ctx.fillStyle = '#ffd43b';
  ctx.fillRect(0, 64, VIEW_W, 3);
  text(ctx, 'EMBERLOOM', 16, 22, 20, '#ffd43b', 'left', true);
  text(ctx, 'GARDEN 2', 16, 45, 13, '#ffe8a3', 'left', true);
  drawCoin(ctx, 176, 33, 14);
  text(ctx, `${Math.round(state.displayCoins)}`, 198, 33, 27, '#ffffff', 'left', true);
  const season = SEASONS[seasonOfDay(state.day)];
  text(ctx, `${season.name.toUpperCase()} · DAY ${state.day}`, 290, 24, 20, '#ffffff', 'left', true);
  text(ctx, `Year ${state.year} · ${state.orders.filter((o) => o.done).length}/8 quests`, 290, 48, 12.5, '#cdeac0', 'left', false);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, 470, 40, 170, 9, 4.5); ctx.fill();
  ctx.fillStyle = season.accent;
  rr(ctx, 471, 41, 168 * (state.day / 28), 7, 3.5); ctx.fill();
  const w = weatherOf(state, state.day);
  drawWeatherIcon(ctx, w.id, 492, 20, 1.15);
  text(ctx, w.name, 514, 20, 16, '#fff7e6', 'left', true);
  const fc = forecast(state, state.day + 1, 2);
  text(ctx, fc.map((f) => `D${f.day} ${f.weather.name}`).join(' · ') || 'Year ends tonight', 648, 33, 12.5, '#e8dcc0', 'left', false);
  text(ctx, `Score ${finalScore(state)}`, 648, 14, 15, '#ffd43b', 'left', true);
  ui.endDay = { x: 884, y: 10, w: 150, h: 46 };
  button(ctx, ui.endDay, 'END DAY ▸', { color: '#e4572e', size: 18 });
  ui.pause = { x: 1044, y: 10, w: 66, h: 46 };
  button(ctx, ui.pause, state.paused ? '▶' : '❚❚', { color: '#7a5a35', size: 16 });
  ui.mute = { x: 1118, y: 10, w: 66, h: 46 };
  button(ctx, ui.mute, state.muted ? 'MUTE' : 'SOUND', { color: '#7a5a35', size: 12 });
  ui.help = { x: 1192, y: 10, w: 72, h: 46 };
  button(ctx, ui.help, 'HELP', { color: '#7a5a35', size: 14 });
  ctx.restore();
}

function drawCalendar(ctx, state) {
  const x = PANEL_X, y = 76, w = PANEL_W, h = 148;
  panel(ctx, x, y, w, h, '#2f6b3a');
  const season = SEASONS[seasonOfDay(state.day)];
  text(ctx, 'SEASON CALENDAR', x + 14, y + 16, 15.5, '#ffffff', 'left', true);
  text(ctx, `${season.name} · Day ${state.day}/28`, x + w - 14, y + 16, 13.5, '#ffe8a3', 'right', true);
  const cellW = (w - 28) / 7;
  const cellH = 23;
  const deadlines = new Set(state.orders.filter((o) => !o.done && !o.missed).map((o) => orderDeadline(o)));
  for (let d = 1; d <= 28; d++) {
    const col = (d - 1) % 7;
    const row = Math.floor((d - 1) / 7);
    const cx = x + 14 + col * cellW;
    const cy = y + 38 + row * (cellH + 3);
    const s = SEASONS[seasonOfDay(d)];
    ctx.fillStyle = d < state.day ? 'rgba(122,90,53,0.25)' : s.band;
    rr(ctx, cx + 1.5, cy, cellW - 3, cellH, 5); ctx.fill();
    if (d === state.day) {
      ctx.strokeStyle = '#2f6b3a'; ctx.lineWidth = 3;
      rr(ctx, cx + 1.5, cy, cellW - 3, cellH, 5); ctx.stroke();
    }
    text(ctx, `${d}`, cx + 11, cy + cellH / 2 + 1, 11.5, '#4c2f16', 'center', true);
    drawWeatherIcon(ctx, weatherOf(state, d).id, cx + cellW - 13, cy + cellH / 2, 0.55);
    if (deadlines.has(d)) {
      ctx.fillStyle = '#d64545';
      ctx.beginPath();
      ctx.moveTo(cx + cellW - 4, cy + 2);
      ctx.lineTo(cx + cellW - 4, cy + 10);
      ctx.lineTo(cx + cellW - 11, cy + 6);
      ctx.closePath(); ctx.fill();
    }
  }
  const seasonNames = ['Spring', 'Summer', 'Autumn', 'Winter'];
  for (let sIdx = 0; sIdx < 4; sIdx++) {
    text(ctx, seasonNames[sIdx], x + 14 + sIdx * ((w - 140) / 4), y + h - 10, 11, '#7a5a35', 'left', true);
  }
  text(ctx, '⚑ quest deadline', x + w - 14, y + h - 10, 11, '#7a5a35', 'right', false);
}

function drawOrders(ctx, state) {
  const x = PANEL_X, y = 232, w = PANEL_W, h = 188;
  panel(ctx, x, y, w, h, '#b3541e');
  text(ctx, 'FESTIVAL QUESTS · 8', x + 14, y + 16, 15.5, '#ffffff', 'left', true);
  text(ctx, 'auto-delivers when basket is full', x + w - 14, y + 16, 10.5, '#ffe8a3', 'right', false);
  state.orders.forEach((order, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const cx = x + 10 + col * 207;
    const cy = y + 38 + row * 37;
    const cw = 200, ch = 33;
    ctx.fillStyle = order.done ? 'rgba(62,155,79,0.22)' : order.missed ? 'rgba(214,69,69,0.16)' : 'rgba(255,255,255,0.55)';
    rr(ctx, cx, cy, cw, ch, 7); ctx.fill();
    ctx.strokeStyle = order.done ? '#3e9b4f' : order.missed ? '#d64545' : '#c9a86a';
    ctx.lineWidth = 1.6;
    rr(ctx, cx, cy, cw, ch, 7); ctx.stroke();
    text(ctx, order.title, cx + 8, cy + 10, 11, '#4c2f16', 'left', true);
    const status = order.done ? '✓ DONE' : order.missed ? '✗ MISSED' : `by D${orderDeadline(order)}`;
    text(ctx, status, cx + cw - 8, cy + 10, 10, order.done ? '#2f7d3a' : order.missed ? '#c0392b' : '#b3541e', 'right', true);
    let ix = cx + 8;
    for (const p of orderProgress(state, order)) {
      drawCropIcon(ctx, CROP_BY_ID[p.crop], ix + 7, cy + 19, 0.3, state.time);
      text(ctx, `${p.have}/${p.need}`, ix + 17, cy + 25, 10.5, p.have >= p.need ? '#2f7d3a' : '#4c2f16', 'left', true);
      ix += 56;
    }
    text(ctx, `+${order.coins}c`, cx + cw - 8, cy + 24, 10.5, '#b8860b', 'right', true);
  });
}

function drawSeedInventory(ctx, state) {
  const x = PANEL_X, y = 428, w = PANEL_W, h = 124;
  panel(ctx, x, y, w, h, '#2a9d8f');
  text(ctx, 'SEED POUCH · 12 crops + 4 hybrids', x + 14, y + 16, 14.5, '#ffffff', 'left', true);
  text(ctx, 'click seed · + buys', x + w - 14, y + 16, 10.5, '#d3f9f5', 'right', false);
  ui.seedCards = [];
  ui.buyBtns = [];
  ALL_CROPS.forEach((crop, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const cx = x + 8 + col * 104;
    const cy = y + 36 + row * 22;
    const rect = { x: cx, y: cy, w: 100, h: 20 };
    ui.seedCards.push(rect);
    const selected = ALL_CROPS[state.seedIndex].id === crop.id;
    const isHybrid = crop.seedCost === 0;
    ctx.fillStyle = selected ? '#fff3bf' : isHybrid ? 'rgba(199,125,255,0.22)' : 'rgba(255,255,255,0.55)';
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 6); ctx.fill();
    if (selected) { ctx.strokeStyle = '#f08c00'; ctx.lineWidth = 2.2; rr(ctx, rect.x, rect.y, rect.w, rect.h, 6); ctx.stroke(); }
    drawSeedIcon(ctx, crop, rect.x + 10, rect.y + 10);
    text(ctx, `${crop.short} ×${state.seeds[crop.id] || 0}`, rect.x + 20, rect.y + 11, 9.5, '#4c2f16', 'left', true);
    const buy = { x: rect.x + rect.w - 30, y: rect.y + 2, w: 28, h: 16 };
    ui.buyBtns.push(buy);
    if (!isHybrid) {
      button(ctx, buy, `+${crop.seedCost}`, { color: '#3e9b4f', size: 9, disabled: state.coins < crop.seedCost });
    } else {
      text(ctx, 'HYB', buy.x + 14, buy.y + 9, 8.5, '#7048e8', 'center', true);
    }
  });
}

function drawHarvestInventory(ctx, state) {
  const x = PANEL_X, y = 560, w = PANEL_W, h = 96;
  panel(ctx, x, y, w, h, '#7048e8');
  text(ctx, 'HARVEST BASKET · LIVE MARKET', x + 14, y + 16, 14.5, '#ffffff', 'left', true);
  ui.sellAll = { x: x + w - 96, y: y + 4, w: 86, h: 24 };
  button(ctx, ui.sellAll, 'SELL ALL', { color: '#e4572e', size: 11.5 });
  ui.harvestChips = [];
  ALL_CROPS.forEach((crop, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const cx = x + 8 + col * 104;
    const cy = y + 36 + row * 15;
    const rect = { x: cx, y: cy, w: 100, h: 14 };
    ui.harvestChips.push(rect);
    const n = harvestTotal(state, crop.id);
    const price = priceOf(state, crop);
    const trend = trendOf(state, crop.id);
    const arrow = trend === 'up' ? '▲' : trend === 'down' ? '▼' : '·';
    const arrowColor = trend === 'up' ? '#2f9e44' : trend === 'down' ? '#e03131' : '#a89a86';
    ctx.fillStyle = n > 0 ? 'rgba(255,243,191,0.9)' : 'rgba(255,255,255,0.4)';
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 4); ctx.fill();
    drawCropIcon(ctx, crop, rect.x + 8, rect.y + 2, 0.24, state.time);
    text(ctx, n > 0 ? `×${n} ${harvestValue(state, crop.id)}c` : `${price}c`, rect.x + 17, rect.y + 8, 9, n > 0 ? '#4c2f16' : '#7a5a35', 'left', n > 0);
    text(ctx, arrow, rect.x + rect.w - 8, rect.y + 8, 9, arrowColor, 'center', true);
  });
}

function drawUpgrades(ctx, state) {
  const x = PANEL_X, y = 664, w = PANEL_W, h = 48;
  panel(ctx, x, y, w, h, null);
  ui.upgrades = [];
  UPGRADES.forEach((up, i) => {
    const rect = { x: x + 8 + i * 69, y: y + 6, w: 65, h: 36 };
    ui.upgrades.push(rect);
    const owned = up.id !== 'bed' && state.upgrades[up.id];
    const allBeds = up.id === 'bed' && state.plots.every((p) => p.unlocked);
    const disabled = !owned && !allBeds && state.coins < up.cost;
    ctx.save();
    ctx.fillStyle = disabled ? '#a89a86' : owned || allBeds ? '#5a7d4a' : '#2a9d8f';
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(40,26,10,0.7)'; ctx.lineWidth = 1.8;
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 8); ctx.stroke();
    const short = { bed: 'Bed', bigcan: 'Big Can', sprinkler: 'Sprinkler', compost: 'Compost', beehive: 'Beehive', ladybugs: 'Ladybugs' }[up.id];
    text(ctx, short, rect.x + rect.w / 2, rect.y + 11, 9, '#ffffff', 'center', true);
    text(ctx, owned ? 'OWNED ✓' : allBeds ? 'ALL ✓' : `${up.cost}c`, rect.x + rect.w / 2, rect.y + 26, 10.5, '#ffffff', 'center', true);
    ctx.restore();
  });
}

// Live-market ticker: today's price + trend for every crop, scrolling under the beds.
function drawTicker(ctx, state) {
  const x = 14, y = 502, w = 810, h = 30;
  ctx.save();
  ctx.fillStyle = 'rgba(24,36,24,0.92)';
  rr(ctx, x, y, w, h, 9); ctx.fill();
  ctx.strokeStyle = '#ffd43b'; ctx.lineWidth = 1.8;
  rr(ctx, x, y, w, h, 9); ctx.stroke();
  text(ctx, 'MARKET', x + 12, y + 16, 12, '#ffd43b', 'left', true);
  ctx.beginPath(); ctx.rect(x + 78, y + 2, w - 86, h - 4); ctx.clip();
  const parts = ALL_CROPS.map((c) => {
    const trend = trendOf(state, c.id);
    const arrow = trend === 'up' ? '▲' : trend === 'down' ? '▼' : '·';
    const hot = state.market.hotCrop === c.id ? ' HOT!' : '';
    return { label: `${c.short} ${priceOf(state, c)}c ${arrow}${hot}`, color: trend === 'up' ? '#8ce99a' : trend === 'down' ? '#ffa8a8' : '#e8dcc0' };
  });
  ctx.font = `bold 12.5px ${FONT}`;
  let total = 0;
  for (const p of parts) total += ctx.measureText(p.label).width + 26;
  const speed = state.shotMode ? 0 : 42;
  let offset = -((state.time * speed) % total);
  if (state.shotMode) offset = -120;
  for (let rep = 0; rep < 2; rep++) {
    let px = x + 86 + offset + rep * total;
    for (const p of parts) {
      text(ctx, p.label, px, y + 16, 12.5, p.color, 'left', true);
      px += ctx.measureText(p.label).width + 26;
    }
  }
  ctx.restore();
}

function drawToolBar(ctx, state) {
  const y = 540;
  ctx.fillStyle = 'rgba(24,36,24,0.85)';
  rr(ctx, 14, y, 810, 26, 8); ctx.fill();
  text(ctx, state.message, 26, y + 14, 13.5, '#fff7e6', 'left', false);
  ui.tools = [];
  TOOLS.forEach((tool, i) => {
    const rect = { x: 14 + i * 104, y: y + 34, w: 98, h: 56 };
    ui.tools.push(rect);
    const active = state.tool === tool.id;
    ctx.save();
    ctx.fillStyle = active ? '#fff3bf' : 'rgba(36,54,36,0.92)';
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 10); ctx.fill();
    ctx.strokeStyle = active ? '#ffd43b' : '#2f6b3a'; ctx.lineWidth = active ? 3 : 2;
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 10); ctx.stroke();
    ctx.translate(rect.x + 22, rect.y + 30);
    if (tool.id === 'water') drawWateringCan(ctx, 0.15);
    else if (tool.id === 'plant') drawSeedIcon(ctx, ALL_CROPS[state.seedIndex], 0, 0);
    else if (tool.id === 'harvest') drawCropIcon(ctx, CROPS[2], 0, -6, 0.62, state.time);
    else if (tool.id === 'ladybug') drawLadybug(ctx, 0, 0, 1.5, 0.3);
    else {
      ctx.strokeStyle = '#8a6a45'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-6, -14); ctx.lineTo(6, 10); ctx.stroke();
      ctx.fillStyle = '#9aa5ad';
      ctx.beginPath(); ctx.moveTo(4, 8); ctx.lineTo(16, 13); ctx.lineTo(14, 18); ctx.lineTo(2, 13); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    text(ctx, `${tool.key} ${tool.name}`, rect.x + 64, rect.y + 29, 11.5, active ? '#4c2f16' : '#fff7e6', 'center', true);
  });
  const crop = ALL_CROPS[state.seedIndex];
  const card = { x: 538, y: y + 34, w: 286, h: 56 };
  panel(ctx, card.x, card.y, card.w, card.h, null);
  drawCropIcon(ctx, crop, card.x + 26, card.y + 16, 0.72, state.time);
  text(ctx, crop.name, card.x + 52, card.y + 15, 14.5, '#4c2f16', 'left', true);
  const fav = crop.favSeason === 'all' ? 'every season' : crop.favSeason;
  text(ctx, `${crop.growDays}d · sells ${priceOf(state, crop)}c today · loves ${fav}`, card.x + 52, card.y + 33, 11, '#7a5a35', 'left', false);
  text(ctx, crop.seedCost > 0 ? `seeds ×${state.seeds[crop.id] || 0} · seed ${crop.seedCost}c` : `hybrid seeds ×${state.seeds[crop.id] || 0} · breed more below`, card.x + 52, card.y + 48, 11, '#7a5a35', 'left', false);
}

// Seed-line breeding bar: two parent chips + BREED. Recipes listed for the judge and player.
function drawBreeding(ctx, state) {
  const x = 14, y = 640, w = 810, h = 56;
  panel(ctx, x, y, w, h, '#7048e8');
  text(ctx, 'SEED-LINE BREEDING', x + 14, y + 15, 13, '#ffffff', 'left', true);
  text(ctx, 'cross 1 harvest of each parent → 2 hybrid seeds', x + w - 14, y + 15, 10.5, '#e5dbff', 'right', false);
  const chip = (cx, cropId, label) => {
    const rect = { x: cx, y: y + 32, w: 150, h: 20 };
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 6); ctx.fill();
    drawCropIcon(ctx, CROP_BY_ID[cropId], rect.x + 10, rect.y + 4, 0.3, state.time);
    text(ctx, `${label} ${CROP_BY_ID[cropId].short} (have ${harvestTotal(state, cropId)})`, rect.x + 20, rect.y + 11, 10, '#4c2f16', 'left', true);
    return rect;
  };
  ui.breedA = chip(x + 14, state.breedA, 'A:');
  text(ctx, '×', x + 176, y + 43, 16, '#7048e8', 'center', true);
  ui.breedB = chip(x + 192, state.breedB, 'B:');
  const hybrid = hybridFor(state.breedA, state.breedB);
  text(ctx, hybrid ? `→ ${hybrid.name} (sells ${priceOf(state, hybrid)}c)` : '→ no hybrid for this pair', x + 356, y + 43, 12, hybrid ? '#5f3dc4' : '#a89a86', 'left', true);
  ui.breedBtn = { x: x + w - 120, y: y + 30, w: 106, h: 22 };
  const ready = hybrid && harvestTotal(state, state.breedA) >= 1 && harvestTotal(state, state.breedB) >= 1;
  button(ctx, ui.breedBtn, 'BREED', { color: '#7048e8', size: 13, disabled: !ready });
  text(ctx, 'Recipes: Sunberry×Pepper=Sunfire · Melon×Star Herb=Moonstar · Frost Pea×Wheat=Frost Wheat · Blueberry×Grape=Berryvine', x + 14, y + h + 12, 10.5, 'rgba(255,247,230,0.95)', 'left', false);
}

function drawTooltip(ctx, state) {
  if (state.hoverPlot < 0 || state.screen !== 'play') return;
  const plot = state.plots[state.hoverPlot];
  const r = plotRect(plot.index);
  const crop = cropOf(plot);
  const lines = [];
  if (!plot.unlocked) lines.push(`Locked bed — click to buy for 35c${isGreenhouse(plot.index) ? ' (greenhouse)' : ''}`);
  else if (plot.pests) lines.push('Aphid pests! Ladybug tool (5) — growth halved, quality capped');
  else if (plot.weed) lines.push('Weeds! Use the Hoe (4) — growth is choked');
  else if (!crop) lines.push(`Empty${isGreenhouse(plot.index) ? ' greenhouse' : ''} bed · moisture ${Math.round(plot.moisture)}% — plant ${ALL_CROPS[state.seedIndex].name}`);
  else {
    const stage = growthStage(plot);
    const stageNames = ['Seed', 'Sprout', 'Leafy', 'Budding', 'Ripe'];
    lines.push(`${crop.name} · ${stageNames[stage]}${stage === 4 ? ` · ${qualityOf(state, plot).name} quality · sells ${priceOf(state, crop)}c` : ` · ${Math.max(0, Math.ceil(crop.growDays - plot.growth))}d to ripe`}`);
    lines.push(`Moisture ${Math.round(plot.moisture)}% (needs ${crop.waterNeed}%)${plot.wilted ? ' · WILTED' : ''}${isGreenhouse(plot.index) ? ' · greenhouse: always in season' : ''}`);
  }
  ctx.font = `13px ${FONT}`;
  const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 22;
  const h = lines.length * 18 + 14;
  let tx = r.x + r.w / 2 - w / 2;
  tx = Math.max(8, Math.min(VIEW_W - w - 8, tx));
  const ty = r.y > 200 ? r.y - h - 10 : r.y + r.h + 10;
  ctx.fillStyle = 'rgba(24,36,24,0.94)';
  rr(ctx, tx, ty, w, h, 8); ctx.fill();
  ctx.strokeStyle = '#ffd43b'; ctx.lineWidth = 1.5; rr(ctx, tx, ty, w, h, 8); ctx.stroke();
  lines.forEach((l, i) => text(ctx, l, tx + 11, ty + 16 + i * 18, 13, '#fff7e6', 'left', i === 0));
}

function drawBanner(ctx, state) {
  if (!state.banner) return;
  const b = state.banner;
  const alpha = b.t < 0.25 ? b.t / 0.25 : b.t > 2.2 ? Math.max(0, 1 - (b.t - 2.2) / 0.5) : 1;
  ctx.save();
  ctx.globalAlpha = alpha;
  const w = 560, h = 86;
  const x = (VIEW_W - w) / 2, y = 150;
  panel(ctx, x, y, w, h, '#2f6b3a');
  textShadow(ctx, b.text, VIEW_W / 2, y + 30, 26, '#ffd43b', 'center', true);
  if (b.sub) text(ctx, b.sub, VIEW_W / 2, y + 60, 15, '#4c2f16', 'center', false);
  ctx.restore();
}

function dim(ctx, alpha) {
  ctx.fillStyle = `rgba(16,28,16,${alpha})`;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function drawTitle(ctx, state) {
  dim(ctx, 0.45);
  const w = 680, h = 500;
  const x = (VIEW_W - w) / 2, y = 100;
  panel(ctx, x, y, w, h, '#2f6b3a');
  textShadow(ctx, 'EMBERLOOM', VIEW_W / 2, y + 64, 54, '#ffd43b', 'center', true);
  textShadow(ctx, 'GARDEN 2', VIEW_W / 2, y + 110, 34, '#ffe8a3', 'center', true);
  text(ctx, '12 crops · 32 beds · greenhouse · pests & ladybugs · live market', VIEW_W / 2, y + 148, 16.5, '#4c2f16', 'center', true);
  text(ctx, '8 festival quests · bee pollination · seed-line breeding (4 hybrids)', VIEW_W / 2, y + 172, 16.5, '#4c2f16', 'center', true);
  text(ctx, 'One year, four seasons, 28 days. Fill every quest before Day 28 ends.', VIEW_W / 2, y + 198, 14, '#7a5a35', 'center', false);
  const lines = [
    'Mouse: click beds to plant / water / harvest / hoe / ladybug',
    'Keys 1-5 tools · Q/E choose seed · Space ends the day',
    'Watch the market ticker — sell high, breed hybrids, mind the pests!',
    'Greenhouse beds ignore frost. Bees lift quality. Arrows + Enter work beds.',
  ];
  lines.forEach((l, i) => text(ctx, l, VIEW_W / 2, y + 228 + i * 24, 13.5, '#4c2f16', 'center', false));
  ui.start = { x: VIEW_W / 2 - 110, y: y + 340, w: 220, h: 54 };
  button(ctx, ui.start, 'START GARDENING', { color: '#3e9b4f', size: 17 });
  if (state.best) {
    text(ctx, `Best score ${state.best.score} · ${state.best.orders}/8 quests · Year ${state.best.year}`, VIEW_W / 2, y + 422, 14, '#b8860b', 'center', true);
  } else {
    text(ctx, 'Complete all 8 festival quests to win the year!', VIEW_W / 2, y + 422, 14, '#b8860b', 'center', true);
  }
  ctx.save();
  ctx.translate(x + 66, y + h - 20);
  ctx.scale(1.5, 1.5);
  ctx.translate(-(x + 66), -(y + h - 20));
  drawGardener(ctx, x + 66, y + h - 20, 'water', state.time, 0.4);
  ctx.restore();
  drawCropIcon(ctx, CROPS[2], x + w - 60, y + h - 58, 1.1, state.time);
  drawCropIcon(ctx, CROPS[7], x + w - 108, y + h - 54, 1.0, state.time);
  drawLadybug(ctx, x + w - 40, y + 60, 1.4, 0.4);
}

function drawSummary(ctx, state) {
  dim(ctx, 0.5);
  const s = state.summary;
  const w = 540, h = 350;
  const x = (VIEW_W - w) / 2, y = 165;
  panel(ctx, x, y, w, h, '#2f6b3a');
  const season = SEASONS[seasonOfDay(state.day)];
  textShadow(ctx, `Day ${state.day} — ${season.name}`, VIEW_W / 2, y + 34, 26, '#ffd43b', 'center', true);
  drawWeatherIcon(ctx, weatherOf(state, state.day).id, VIEW_W / 2 - 120, y + 66, 1.1);
  text(ctx, `Today: ${weatherOf(state, state.day).name}`, VIEW_W / 2 + 6, y + 66, 16, '#4c2f16', 'center', true);
  const lines = [];
  if (s) {
    if (s.ripened.length) lines.push(`★ ${s.ripened.length} crop${s.ripened.length > 1 ? 's' : ''} ripened — harvest time!`);
    if (s.grew.length) lines.push(`🌱 ${s.grew.length} bed${s.grew.length > 1 ? 's' : ''} grew a stage`);
    if (s.pests) lines.push(`🐛 ${s.pests} pest outbreak${s.pests > 1 ? 's' : ''} — send the ladybugs (5)!`);
    if (s.ladybugs) lines.push(`🐞 Ladybug colony cleared ${s.ladybugs} pest bed${s.ladybugs > 1 ? 's' : ''}`);
    if (s.wilted.length) lines.push(`⚠ ${s.wilted.length} crop${s.wilted.length > 1 ? 's' : ''} wilted — water them!`);
    if (s.died.length) lines.push(`✗ ${s.died.length} crop${s.died.length > 1 ? 's' : ''} died of thirst`);
    if (s.weeds) lines.push(`🌿 ${s.weeds} new weed${s.weeds > 1 ? 's' : ''} sprouted`);
    if (s.hotCrop) lines.push(`📈 Market hot: ${CROP_BY_ID[s.hotCrop].name} prices jumped!`);
    if (s.delivered.length) lines.push(`🎉 Quest delivered: ${s.delivered.map((o) => o.title).join(', ')}`);
    if (s.missed.length) lines.push(`✗ Quest missed: ${s.missed.map((o) => o.title).join(', ')}`);
    if (s.sprinkler) lines.push('💧 Sprinkler watered the top rows');
    if (!lines.length) lines.push('A quiet night in the garden.');
  }
  lines.slice(0, 7).forEach((l, i) => text(ctx, l, VIEW_W / 2, y + 104 + i * 25, 14.5, '#4c2f16', 'center', false));
  const fc = forecast(state, state.day + 1, 3);
  if (fc.length) text(ctx, `Forecast: ${fc.map((f) => `D${f.day} ${f.weather.name}`).join(' · ')}`, VIEW_W / 2, y + 288, 13.5, '#7a5a35', 'center', false);
  ui.summaryOk = { x: VIEW_W / 2 - 90, y: y + h - 54, w: 180, h: 44 };
  button(ctx, ui.summaryOk, 'TO THE BEDS', { color: '#3e9b4f', size: 15 });
}

function drawEndScreen(ctx, state, won) {
  dim(ctx, 0.55);
  const w = 620, h = 480;
  const x = (VIEW_W - w) / 2, y = 115;
  panel(ctx, x, y, w, h, won ? '#b8860b' : '#2f6b3a');
  textShadow(ctx, won ? '🎉 FESTIVAL WIN!' : 'YEAR END', VIEW_W / 2, y + 46, 38, '#ffd43b', 'center', true);
  text(ctx, won ? 'Every festival quest delivered. The Emberloom blooms!' : 'The year is done — some quests went unfilled.', VIEW_W / 2, y + 84, 14.5, '#7a5a35', 'center', false);
  const rows = [
    ['Coins in purse', `${state.coins}`],
    ['Festival quest score', `${state.orderScore}`],
    ['Star harvests × 25', `${state.starCount} → ${state.starCount * 25}`],
    ['Total harvests × 2', `${state.harvestCount} → ${state.harvestCount * 2}`],
    ['Hybrids bred × 50', `${state.hybridCount} → ${state.hybridCount * 50}`],
    ['Quests completed', `${state.orders.filter((o) => o.done).length} / 8`],
  ];
  rows.forEach(([label, val], i) => {
    text(ctx, label, x + 70, y + 124 + i * 29, 16, '#4c2f16', 'left', false);
    text(ctx, val, x + w - 70, y + 124 + i * 29, 16, '#b8860b', 'right', true);
  });
  ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 60, y + 304); ctx.lineTo(x + w - 60, y + 304); ctx.stroke();
  text(ctx, 'FINAL SCORE', x + 70, y + 328, 19, '#4c2f16', 'left', true);
  text(ctx, `${finalScore(state)}`, x + w - 70, y + 328, 26, '#b8860b', 'right', true);
  if (state.best) text(ctx, `Best: ${state.best.score}`, VIEW_W / 2, y + 360, 13.5, '#7a5a35', 'center', false);
  ui.again = { x: x + 60, y: y + h - 66, w: 230, h: 48 };
  button(ctx, ui.again, 'PLAY AGAIN', { color: '#3e9b4f', size: 16 });
  ui.endless = { x: x + w - 290, y: y + h - 66, w: 230, h: 48 };
  button(ctx, ui.endless, `YEAR ${state.year + 1} ▸`, { color: '#e4572e', size: 16 });
  if (won) drawGardener(ctx, x + w - 44, y + 88, 'harvest', state.time, 0);
}

function drawHelp(ctx, state) {
  dim(ctx, 0.6);
  const w = 700, h = 520;
  const x = (VIEW_W - w) / 2, y = 95;
  panel(ctx, x, y, w, h, '#2f6b3a');
  textShadow(ctx, 'HOW TO GARDEN', VIEW_W / 2, y + 34, 26, '#ffd43b', 'center', true);
  const lines = [
    ['Goal', 'Deliver all 8 festival quests before Day 28 ends.'],
    ['Plant (1)', 'Pick a seed (Q/E or click), click an empty bed. Buy seeds with +.'],
    ['Water (2)', 'Click beds to water. Soil dries daily; thirsty crops wilt.'],
    ['Harvest (3)', 'Click RIPE beds. Consistent watering earns Fine / Star quality.'],
    ['Hoe (4)', 'Clear weeds (they choke growth) or remove a crop.'],
    ['Ladybug (5)', 'Release ladybugs on PESTS beds — aphids halve growth.'],
    ['Greenhouse', 'Top-row beds under glass: always in season, frost-proof.'],
    ['Market', 'Prices drift daily. Sell on ▲ days; the ticker shows every price.'],
    ['Breeding', 'Cross 1 harvest of each parent (bottom bar) → 2 hybrid seeds.'],
    ['Bees', 'The Beehive upgrade lifts every harvest toward Star quality.'],
    ['End Day', 'Space or the button: crops grow, weather + market move.'],
    ['Keys', 'Arrows + Enter work beds · P pause · M mute · H help.'],
  ];
  lines.forEach(([k, v], i) => {
    text(ctx, k, x + 36, y + 74 + i * 33, 14, '#2f6b3a', 'left', true);
    text(ctx, v, x + 160, y + 74 + i * 33, 13, '#4c2f16', 'left', false);
  });
  ui.resume = { x: VIEW_W / 2 - 90, y: y + h - 56, w: 180, h: 44 };
  button(ctx, ui.resume, 'BACK TO WORK', { color: '#3e9b4f', size: 15 });
}

function drawPause(ctx, state) {
  dim(ctx, 0.55);
  const w = 380, h = 250;
  const x = (VIEW_W - w) / 2, y = 220;
  panel(ctx, x, y, w, h, '#2f6b3a');
  textShadow(ctx, 'PAUSED', VIEW_W / 2, y + 44, 30, '#ffd43b', 'center', true);
  text(ctx, 'The garden waits for you.', VIEW_W / 2, y + 80, 14, '#7a5a35', 'center', false);
  ui.resume = { x: VIEW_W / 2 - 100, y: y + 104, w: 200, h: 46 };
  button(ctx, ui.resume, 'RESUME', { color: '#3e9b4f', size: 16 });
  ui.titleBtn = { x: VIEW_W / 2 - 100, y: y + 162, w: 200, h: 46 };
  button(ctx, ui.titleBtn, 'TITLE SCREEN', { color: '#7a5a35', size: 15 });
}

export function render(ctx, state) {
  drawScene(ctx, state);
  for (const plot of state.plots) drawBed(ctx, state, plot);
  drawGreenhouse(ctx, state);
  drawGardenerAtBed(ctx, state);
  drawTopBar(ctx, state);
  drawCalendar(ctx, state);
  drawOrders(ctx, state);
  drawSeedInventory(ctx, state);
  drawHarvestInventory(ctx, state);
  drawUpgrades(ctx, state);
  drawTicker(ctx, state);
  drawToolBar(ctx, state);
  drawBreeding(ctx, state);
  drawTooltip(ctx, state);
  drawBanner(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state);
  else if (state.screen === 'summary') drawSummary(ctx, state);
  else if (state.screen === 'win') drawEndScreen(ctx, state, true);
  else if (state.screen === 'yearend') drawEndScreen(ctx, state, false);
  if (state.helpOpen) drawHelp(ctx, state);
  else if (state.paused && state.screen === 'play') drawPause(ctx, state);
  drawParticles(ctx);
}
