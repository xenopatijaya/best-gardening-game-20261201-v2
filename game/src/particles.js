// Juice: water droplets, growth sparkles, harvest popups, ambient season motes, confetti.

export const particles = [];
export const popups = [];

export function spawnDroplets(x, y, count) {
  for (let i = 0; i < count; i++) {
    particles.push({
      kind: 'drop', x: x + (Math.random() - 0.5) * 18, y: y + (Math.random() - 0.5) * 8,
      vx: 120 + Math.random() * 110, vy: -70 - Math.random() * 70,
      life: Math.random() * 0.28, maxLife: 0.65 + Math.random() * 0.3, size: 3 + Math.random() * 2.6,
    });
  }
}

export function spawnSparkles(x, y, count, color) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 20 + Math.random() * 55;
    particles.push({
      kind: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
      life: 0, maxLife: 0.6 + Math.random() * 0.5, size: 2 + Math.random() * 3, color: color || '#ffe066',
    });
  }
}

export function spawnConfetti(x, y, count) {
  const colors = ['#ff8fb8', '#ffd94d', '#7bd88f', '#6ec6e8', '#c77dff', '#ff7b1c'];
  for (let i = 0; i < count; i++) {
    particles.push({
      kind: 'confetti', x: x + (Math.random() - 0.5) * 300, y: y - Math.random() * 40,
      vx: (Math.random() - 0.5) * 160, vy: -120 - Math.random() * 160,
      life: 0, maxLife: 1.4 + Math.random(), size: 4 + Math.random() * 5,
      color: colors[i % colors.length], rot: Math.random() * Math.PI,
    });
  }
}

export function spawnAmbient(seasonId, w) {
  const kinds = { spring: 'petal', summer: 'mote', autumn: 'leaf', winter: 'snow' };
  particles.push({
    kind: kinds[seasonId] || 'mote',
    x: Math.random() * w, y: -12,
    vx: -14 + Math.random() * 28, vy: 16 + Math.random() * 26,
    life: 0, maxLife: 9 + Math.random() * 6, size: 3 + Math.random() * 4,
    rot: Math.random() * Math.PI * 2,
  });
}

export function addPopup(x, y, text, color) {
  popups.push({ x, y, text, color: color || '#ffffff', life: 0, maxLife: 1.5 });
}

export function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life += dt;
    if (p.life >= p.maxLife) { particles.splice(i, 1); continue; }
    if (p.kind === 'drop') p.vy += 520 * dt;
    if (p.kind === 'confetti') { p.vy += 300 * dt; p.rot += dt * 6; }
    if (p.kind === 'petal' || p.kind === 'leaf' || p.kind === 'snow') { p.x += Math.sin(p.life * 2 + p.rot) * 18 * dt; p.rot += dt; }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  for (let i = popups.length - 1; i >= 0; i--) {
    popups[i].life += dt;
    popups[i].y -= 26 * dt;
    if (popups[i].life >= popups[i].maxLife) popups.splice(i, 1);
  }
}

export function drawParticles(ctx) {
  for (const p of particles) {
    const fade = 1 - p.life / p.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, fade * 1.6));
    if (p.kind === 'drop') {
      ctx.fillStyle = '#5ec8ff';
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.size * 0.7, p.size * 1.3, 0, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'spark') {
      ctx.fillStyle = p.color;
      ctx.translate(p.x, p.y); ctx.rotate(p.life * 4);
      ctx.fillRect(-p.size, -p.size * 0.3, p.size * 2, p.size * 0.6);
      ctx.fillRect(-p.size * 0.3, -p.size, p.size * 0.6, p.size * 2);
    } else if (p.kind === 'confetti') {
      ctx.fillStyle = p.color;
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    } else if (p.kind === 'petal') {
      ctx.fillStyle = '#ffc2d9';
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'leaf') {
      ctx.fillStyle = '#e8873a';
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'snow') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.6, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#fff7ae';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  for (const p of popups) {
    const fade = 1 - p.life / p.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, fade * 2));
    ctx.font = 'bold 20px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(40,26,10,0.85)';
    ctx.strokeText(p.text, p.x, p.y);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
    ctx.restore();
  }
}

export function clearParticles() {
  particles.length = 0;
  popups.length = 0;
}
