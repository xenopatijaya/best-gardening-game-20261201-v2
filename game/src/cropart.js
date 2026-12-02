// Hero-plant art: ONE big character plant per bed, solid-bodied and face-first at
// budding/ripe, so every bed reads at contact-sheet scale. Sixteen crops share nine
// silhouettes (bush, sheaf, round, root, chili, star, sun, pumpkin, melon, cluster,
// vine) in distinct colours. Plus the gardener (big can in hand), ladybugs and bees.

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.36, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.32, 0, 0);
  ctx.fill();
  ctx.restore();
}

function blob(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

function face(ctx, x, y, s, happy) {
  ctx.fillStyle = '#2b2118';
  ctx.beginPath(); ctx.arc(x - 6 * s, y, 2.1 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 6 * s, y, 2.1 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath(); ctx.arc(x - 6.7 * s, y - 0.8 * s, 0.8 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 5.3 * s, y - 0.8 * s, 0.8 * s, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 1.8 * s; ctx.lineCap = 'round';
  ctx.beginPath();
  if (happy) ctx.arc(x, y + 2.4 * s, 4.6 * s, 0.12 * Math.PI, 0.88 * Math.PI);
  else ctx.arc(x, y + 4.4 * s, 3.2 * s, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,120,140,0.55)';
  ctx.beginPath(); ctx.arc(x - 11 * s, y + 3.4 * s, 2.8 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 11 * s, y + 3.4 * s, 2.8 * s, 0, Math.PI * 2); ctx.fill();
}

function star5(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function shadow(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.22, 0, 0, Math.PI * 2); ctx.fill();
}

// Shared early stages for every crop: seed mound, then a sprout with eyes.
function drawEarly(ctx, x, y, stage, t, crop) {
  if (stage === 0) {
    shadow(ctx, x, y - 1, 16);
    ctx.fillStyle = '#8a5a33';
    ctx.beginPath(); ctx.ellipse(x, y - 3, 15, 7, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.ellipse(x, y - 8, 5.5, 4, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath(); ctx.arc(x - 1.6, y - 9.4, 1.6, 0, Math.PI * 2); ctx.fill();
    return;
  }
  const sway = Math.sin(t * 2 + x * 0.05) * 1.6;
  shadow(ctx, x, y - 1, 13);
  ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sway * 0.5, y - 12, x + sway, y - 20); ctx.stroke();
  leaf(ctx, x + sway, y - 19, 17, -0.55, crop.leaf);
  leaf(ctx, x + sway, y - 21, 17, Math.PI + 0.55, crop.leaf);
  face(ctx, x + sway, y - 13, 0.62, false);
}

// Leafy stage: a round leafy body with a small face; budding adds the crop's flower.
function drawLeafy(ctx, x, y, stage, t, crop) {
  const bob = Math.sin(t * 2.2 + x * 0.07) * 1.2;
  shadow(ctx, x, y - 1, 22);
  const cy = y - 24 + bob;
  blob(ctx, x - 13, cy + 5, 13, crop.leaf);
  blob(ctx, x + 13, cy + 5, 13, crop.leaf);
  blob(ctx, x, cy - 4, 17, crop.leaf);
  blob(ctx, x - 5, cy - 9, 9, 'rgba(255,255,255,0.16)');
  leaf(ctx, x, cy - 18, 13, -1.2, crop.leaf);
  leaf(ctx, x, cy - 18, 13, Math.PI + 1.2, crop.leaf);
  face(ctx, x, cy + 2, 0.85, stage === 3);
  if (stage === 3) {
    for (const [dx, dy] of [[-14, -12], [0, -20], [14, -12]]) {
      blob(ctx, x + dx, cy + dy, 4.6, crop.flower);
      blob(ctx, x + dx, cy + dy, 2, '#ffd43b');
    }
  }
}

// Ripe stage: the crop's full character body. (x, y) = ground centre of the bed.
function drawRipe(ctx, x, y, t, crop) {
  const bob = Math.sin(t * 2.6 + x * 0.09) * 1.4;
  shadow(ctx, x, y - 1, 24);
  const cy = y - 26 + bob;
  const s = crop.shape;
  if (s === 'bush') {
    blob(ctx, x - 15, cy + 7, 14, crop.leaf);
    blob(ctx, x + 15, cy + 7, 14, crop.leaf);
    blob(ctx, x, cy - 3, 19, crop.leaf);
    blob(ctx, x - 6, cy - 10, 10, 'rgba(255,255,255,0.16)');
    for (const [dx, dy] of [[-16, -4], [-7, -14], [6, -15], [16, -5], [-11, 6], [12, 7]]) {
      blob(ctx, x + dx, cy + dy, 5, crop.fruit);
      blob(ctx, x + dx - 1.6, cy + dy - 1.6, 1.7, 'rgba(255,255,255,0.65)');
    }
    face(ctx, x, cy + 3, 0.95, true);
  } else if (s === 'round') {
    blob(ctx, x, cy, 19, crop.fruit);
    blob(ctx, x - 6, cy - 7, 7, 'rgba(255,255,255,0.3)');
    leaf(ctx, x, cy - 17, 12, -1.1, crop.leaf);
    leaf(ctx, x, cy - 17, 12, Math.PI + 1.1, crop.leaf);
    leaf(ctx, x, cy - 19, 10, -1.57, crop.leaf);
    face(ctx, x, cy + 1, 1, true);
  } else if (s === 'root') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(x - 15, cy - 6);
    ctx.quadraticCurveTo(x, cy + 30, x + 15, cy - 6);
    ctx.quadraticCurveTo(x, cy - 14, x - 15, cy - 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,50,0,0.35)'; ctx.lineWidth = 2;
    for (const dy of [2, 9]) { ctx.beginPath(); ctx.moveTo(x - 9, cy + dy); ctx.lineTo(x + 9, cy + dy); ctx.stroke(); }
    leaf(ctx, x, cy - 10, 18, -1.2, crop.leaf);
    leaf(ctx, x, cy - 10, 18, Math.PI + 1.2, crop.leaf);
    leaf(ctx, x, cy - 12, 15, -1.57, crop.leaf);
    face(ctx, x, cy - 1, 0.95, true);
  } else if (s === 'chili') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(x - 11, cy - 12);
    ctx.quadraticCurveTo(x - 16, cy + 12, x - 2, cy + 22);
    ctx.quadraticCurveTo(x + 12, cy + 14, x + 10, cy - 12);
    ctx.quadraticCurveTo(x, cy - 19, x - 11, cy - 12);
    ctx.fill();
    ctx.fillStyle = crop.leaf;
    ctx.fillRect(x - 8, cy - 20, 16, 7);
    leaf(ctx, x - 2, cy - 18, 11, -1.3, crop.leaf);
    blob(ctx, x - 5, cy - 4, 4, 'rgba(255,255,255,0.3)');
    face(ctx, x, cy + 2, 0.95, true);
  } else if (s === 'sheaf') {
    const sway = Math.sin(t * 1.8 + x * 0.1) * 2.4;
    for (const dx of [-13, -5, 4, 12]) {
      ctx.strokeStyle = '#d9a93b'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + dx, y - 2); ctx.quadraticCurveTo(x + dx + sway * 0.4, cy, x + dx + sway, cy - 20); ctx.stroke();
      ctx.fillStyle = crop.fruit;
      for (let g = 0; g < 4; g++) {
        ctx.beginPath();
        ctx.ellipse(x + dx + sway + (g % 2 ? 3.6 : -3.6), cy - 20 + g * 6, 3.8, 5.6, g % 2 ? 0.5 : -0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    face(ctx, x + sway * 0.6, cy - 2, 0.8, true);
  } else if (s === 'star') {
    blob(ctx, x - 12, cy + 8, 11, crop.leaf);
    blob(ctx, x + 12, cy + 8, 11, crop.leaf);
    blob(ctx, x, cy + 2, 13, crop.leaf);
    for (const [dx, dy] of [[-13, -12], [0, -19], [13, -12]]) {
      star5(ctx, x + dx, cy + dy + Math.sin(t * 3 + dx) * 1.2, 8.5, crop.fruit);
      blob(ctx, x + dx, cy + dy, 2.4, '#ffe066');
    }
    face(ctx, x, cy + 4, 0.85, true);
  } else if (s === 'sun') {
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y - 2); ctx.quadraticCurveTo(x + 3, cy + 8, x, cy - 2); ctx.stroke();
    leaf(ctx, x, cy + 8, 15, -0.5, crop.leaf);
    leaf(ctx, x, cy + 12, 15, Math.PI + 0.5, crop.leaf);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6 + Math.sin(t * 1.5) * 0.05;
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * 15, cy - 6 + Math.sin(a) * 15, 7, 4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    blob(ctx, x, cy - 6, 12.5, '#8a5a33');
    face(ctx, x, cy - 6, 0.8, true);
  } else if (s === 'pumpkin') {
    blob(ctx, x, cy + 2, 19, crop.fruit);
    ctx.strokeStyle = 'rgba(140,70,0,0.4)'; ctx.lineWidth = 2.2;
    for (const off of [-11, 0, 11]) {
      ctx.beginPath(); ctx.ellipse(x + off * 0.55, cy + 2, 7, 17, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = crop.leaf;
    ctx.fillRect(x - 3, cy - 22, 6, 7);
    leaf(ctx, x, cy - 18, 12, -0.8, crop.leaf);
    face(ctx, x, cy + 3, 1, true);
  } else if (s === 'melon') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.ellipse(x, cy + 4, 21, 15.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#9db354'; ctx.lineWidth = 2.4;
    for (const off of [-11, 0, 11]) {
      ctx.beginPath(); ctx.ellipse(x + off * 0.55, cy + 4, 6.5, 14.5, 0, 0, Math.PI * 2); ctx.stroke();
    }
    leaf(ctx, x - 8, cy - 12, 14, -0.7, crop.leaf);
    leaf(ctx, x + 8, cy - 12, 14, Math.PI + 0.7, crop.leaf);
    face(ctx, x, cy + 5, 0.95, true);
  } else if (s === 'cluster') {
    ctx.strokeStyle = '#8a6a45'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(x - 16, y - 2); ctx.lineTo(x - 16, cy - 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 16, y - 2); ctx.lineTo(x + 16, cy - 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 18, cy - 15); ctx.lineTo(x + 18, cy - 15); ctx.stroke();
    leaf(ctx, x - 8, cy - 16, 15, -0.6, crop.leaf);
    leaf(ctx, x + 8, cy - 16, 15, Math.PI + 0.6, crop.leaf);
    const rows = [[-9, 0, 9], [-5, 5], [0]];
    rows.forEach((row, ri) => {
      for (const dx of row) {
        blob(ctx, x + dx, cy - 4 + ri * 10, 6.2, crop.fruit);
        blob(ctx, x + dx - 2, cy - 6 + ri * 10, 2, 'rgba(255,255,255,0.5)');
      }
    });
    face(ctx, x, cy - 1, 0.7, true);
  } else if (s === 'vine') {
    ctx.strokeStyle = '#8a6a45'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(x - 15, y - 2); ctx.lineTo(x - 15, cy - 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 15, y - 2); ctx.lineTo(x + 15, cy - 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 17, cy - 19); ctx.lineTo(x + 17, cy - 19); ctx.stroke();
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - 8, y - 2); ctx.quadraticCurveTo(x + 10, cy - 6, x - 4, cy - 18); ctx.stroke();
    leaf(ctx, x - 3, cy - 10, 13, -0.5, crop.leaf);
    leaf(ctx, x + 3, cy - 16, 13, Math.PI + 0.5, crop.leaf);
    for (const [dx, dy] of [[-10, -12], [2, -16], [11, -8]]) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.ellipse(x + dx, cy + dy, 4.4, 9.5, 0.25, 0, Math.PI * 2); ctx.fill();
      blob(ctx, x + dx - 1.4, cy + dy - 3, 1.8, 'rgba(255,255,255,0.65)');
    }
    face(ctx, x, cy + 4, 0.75, true);
  }
}

// Draws one crop centred at (x, groundY) across all five growth stages.
export function drawCrop(ctx, crop, stage, x, groundY, t, opts) {
  const o = opts || {};
  ctx.save();
  if (o.wilted) { ctx.globalAlpha = 0.72; ctx.translate(x, groundY); ctx.rotate(0.09); ctx.translate(-x, -groundY); }
  if (stage <= 1) drawEarly(ctx, x, groundY, stage, t, crop);
  else if (stage <= 3) drawLeafy(ctx, x, groundY, stage, t, crop);
  else drawRipe(ctx, x, groundY, t, crop);
  ctx.restore();
  if (stage === 4 && o.quality === 'star') {
    const tw = 0.6 + Math.sin(t * 5 + x) * 0.4;
    ctx.save();
    ctx.globalAlpha = tw;
    star5(ctx, x + 17, groundY - 42, 5.5, '#ffe066');
    star5(ctx, x - 18, groundY - 32, 4, '#fff3b0');
    ctx.restore();
  }
  if (o.pests) drawAphids(ctx, x, groundY, t);
}

// Aphid cluster: dark dots crawling the leaves — the pest tell.
export function drawAphids(ctx, x, groundY, t) {
  ctx.save();
  for (let i = 0; i < 7; i++) {
    const a = t * (1.2 + i * 0.17) + i * 2.4;
    const px = x + Math.cos(a) * (8 + (i % 3) * 5);
    const py = groundY - 26 + Math.sin(a * 1.3) * 8;
    ctx.fillStyle = '#343a40';
    ctx.beginPath(); ctx.ellipse(px, py, 2.6, 2, a, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#343a40'; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(px - 2.4, py + 1.6); ctx.lineTo(px - 3.4, py + 3.4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px + 2.4, py + 1.6); ctx.lineTo(px + 3.4, py + 3.4); ctx.stroke();
  }
  ctx.restore();
}

// Small crop icon for inventories and tooltips: the ripe form, mini.
export function drawCropIcon(ctx, crop, x, y, scale, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  drawRipe(ctx, 0, 16, t || 0, crop);
  ctx.restore();
}

export function drawSeedIcon(ctx, crop, x, y) {
  ctx.save();
  ctx.fillStyle = '#a4713b';
  ctx.beginPath(); ctx.ellipse(x, y + 3, 7, 5.5, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = crop.fruit;
  ctx.beginPath(); ctx.arc(x - 2, y + 1, 2.4, 0, Math.PI * 2); ctx.fill();
  leaf(ctx, x + 1, y - 2, 8, -0.9, crop.leaf);
  ctx.restore();
}

// A ladybug: red shell, black spots, tiny legs. Used by the tool, colony and toolbar.
export function drawLadybug(ctx, x, y, s, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle || 0);
  ctx.scale(s, s);
  ctx.strokeStyle = '#212529'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
  for (const dy of [-4, 0, 4]) {
    ctx.beginPath(); ctx.moveTo(-6, dy); ctx.lineTo(-10, dy + 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, dy); ctx.lineTo(10, dy + 2); ctx.stroke();
  }
  ctx.fillStyle = '#e03131';
  ctx.beginPath(); ctx.ellipse(0, 0, 7.5, 8.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#212529'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(0, -8.5); ctx.lineTo(0, 8.5); ctx.stroke();
  ctx.fillStyle = '#212529';
  for (const [dx, dy] of [[-3.6, -3.6], [3.6, -3.6], [-4, 1.6], [4, 1.6], [0, 4.6]]) {
    ctx.beginPath(); ctx.arc(dx, dy, 1.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(0, -8.8, 3.2, Math.PI, 0); ctx.fill();
  ctx.restore();
}

// A pollinating bee: striped body, flapping wings.
export function drawBee(ctx, x, y, t, phase) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 6 + phase) * 2);
  const flap = Math.abs(Math.sin(t * 28 + phase));
  ctx.fillStyle = 'rgba(220,240,255,0.85)';
  ctx.beginPath(); ctx.ellipse(-3, -5 - flap * 2, 5.5, 2.6, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(3, -5 - flap * 2, 5.5, 2.6, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd43b';
  ctx.beginPath(); ctx.ellipse(0, 0, 7, 5.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#343a40';
  ctx.fillRect(-4.4, -5.2, 2.6, 10.4);
  ctx.fillRect(0.6, -5.4, 2.6, 10.8);
  ctx.beginPath(); ctx.arc(6.6, -1, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// The gardener. (x, y) is the feet position; tool decides what the hands hold.
// pourT 0..1 tilts the watering can while droplets fly. Drawn big on purpose:
// the can in hand is a required element and must read at thumbnail size.
export function drawGardener(ctx, x, y, tool, t, pourT) {
  const bob = Math.sin(t * 2.2) * 1.4;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(0, 2, 20, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(-13, -6, 9, 6); ctx.fillRect(4, -6, 9, 6);
  ctx.fillStyle = '#3f6fb5';
  ctx.fillRect(-12, -30, 9, 25); ctx.fillRect(3, -30, 9, 25);
  ctx.fillRect(-12, -42, 24, 14);
  ctx.fillStyle = '#e4572e';
  ctx.fillRect(-14, -58, 28, 18);
  ctx.fillStyle = '#3f6fb5';
  ctx.fillRect(-11, -58, 5, 16); ctx.fillRect(6, -58, 5, 16);
  ctx.fillStyle = '#f2c294';
  ctx.beginPath(); ctx.arc(0, -66, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#33241a';
  ctx.beginPath(); ctx.arc(-4, -67, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -67, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#33241a'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(0, -63, 4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.fillStyle = 'rgba(255,120,120,0.5)';
  ctx.beginPath(); ctx.arc(-8, -62, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(8, -62, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath(); ctx.ellipse(0, -74, 19, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -75, 10, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.fillRect(-10, -76, 20, 3);
  ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-13, -54); ctx.lineTo(-20, -38); ctx.stroke();
  ctx.fillStyle = '#f2c294';
  ctx.beginPath(); ctx.arc(-20, -36, 3.6, 0, Math.PI * 2); ctx.fill();
  const tilt = pourT > 0 ? Math.sin(Math.min(1, pourT) * Math.PI) * 0.55 : 0;
  ctx.strokeStyle = '#e4572e';
  ctx.beginPath(); ctx.moveTo(13, -54); ctx.lineTo(24, -44 + tilt * 6); ctx.stroke();
  ctx.save();
  ctx.translate(26, -42 + tilt * 7);
  if (tool === 'water') drawWateringCan(ctx, tilt);
  else if (tool === 'plant') drawSeedPouch(ctx);
  else if (tool === 'harvest') drawBasket(ctx);
  else if (tool === 'ladybug') drawLadybugJar(ctx);
  else drawHoe(ctx);
  ctx.restore();
  ctx.fillStyle = '#f2c294';
  ctx.beginPath(); ctx.arc(24, -44 + tilt * 6, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawWateringCan(ctx, tilt) {
  ctx.save();
  ctx.rotate(tilt);
  ctx.fillStyle = '#12b5a5';
  ctx.beginPath();
  ctx.moveTo(-14, -5); ctx.lineTo(12, -5); ctx.lineTo(14, 13); ctx.lineTo(-12, 13); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0e9488';
  ctx.fillRect(-14, 7, 27, 3.4);
  ctx.strokeStyle = '#0e9488'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.arc(-1, -7, 8.5, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#0b7a70';
  ctx.beginPath(); ctx.ellipse(-1, -5, 7.5, 2.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#12b5a5'; ctx.lineWidth = 5.5;
  ctx.beginPath(); ctx.moveTo(12, 7); ctx.lineTo(27, -5); ctx.stroke();
  ctx.fillStyle = '#0b7a70';
  ctx.beginPath(); ctx.ellipse(29, -6, 5.6, 3.8, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#0e9488'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.arc(-15, 4, 6.5, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.fillRect(-10, -3, 4.4, 14);
  ctx.restore();
}

function drawSeedPouch(ctx) {
  ctx.fillStyle = '#a4713b';
  ctx.beginPath();
  ctx.moveTo(-9, -6); ctx.lineTo(9, -6); ctx.lineTo(11, 10); ctx.quadraticCurveTo(0, 15, -11, 10); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7d5527';
  ctx.fillRect(-9, -8, 18, 4);
  ctx.fillStyle = '#e8dcc0';
  for (const dx of [-4, 0, 4]) { ctx.beginPath(); ctx.arc(dx, -8, 2, 0, Math.PI * 2); ctx.fill(); }
}

function drawBasket(ctx) {
  ctx.fillStyle = '#b07a3f';
  ctx.beginPath();
  ctx.moveTo(-13, -2); ctx.lineTo(13, -2); ctx.lineTo(10, 12); ctx.lineTo(-10, 12); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7d5527'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-12, 4); ctx.lineTo(12, 4); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -3, 11, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#e63950';
  ctx.beginPath(); ctx.arc(-5, -5, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff7b1c';
  ctx.beginPath(); ctx.arc(4, -6, 4, 0, Math.PI * 2); ctx.fill();
}

function drawLadybugJar(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(200,235,255,0.55)';
  ctx.beginPath();
  ctx.moveTo(-10, -8); ctx.lineTo(10, -8); ctx.lineTo(11, 11); ctx.quadraticCurveTo(0, 15, -11, 11); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#74c0d8'; ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#e4572e';
  ctx.fillRect(-11, -12, 22, 5);
  drawLadybug(ctx, -3, 4, 0.62, 0.4);
  drawLadybug(ctx, 4.5, 8, 0.5, -0.7);
  ctx.restore();
}

function drawHoe(ctx) {
  ctx.save();
  ctx.rotate(0.5);
  ctx.strokeStyle = '#8a6a45'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, 14); ctx.stroke();
  ctx.fillStyle = '#9aa5ad';
  ctx.beginPath();
  ctx.moveTo(0, 12); ctx.lineTo(13, 16); ctx.lineTo(12, 21); ctx.lineTo(-1, 17); ctx.closePath();
  ctx.fill();
  ctx.restore();
}
