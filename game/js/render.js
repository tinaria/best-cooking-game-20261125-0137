// render.js — every pixel of Warung Kilat is drawn here, in code.
// No image files: the food, the kitchen and the cook are all shapes.

import { INGREDIENTS, dishById } from './recipes.js';
import { STATIONS, FLOOR } from './kitchen.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align, bold) {
  ctx.fillStyle = color;
  ctx.font = (bold ? 'bold ' : '') + size + 'px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

// One ingredient, drawn as a small plate of food. raw = dull, unprocessed.
export function drawIngredient(ctx, id, x, y, size, raw) {
  const ing = INGREDIENTS[id];
  const s = size / 2;
  ctx.save();
  ctx.translate(x, y);
  if (raw) ctx.globalAlpha = 0.55;
  // Little plate under the food.
  ctx.fillStyle = '#f5f5f5';
  ctx.beginPath(); ctx.ellipse(0, s * 0.35, s * 0.95, s * 0.45, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b0bec5'; ctx.lineWidth = 1; ctx.stroke();
  if (id === 'nasi') {
    ctx.fillStyle = ing.color;
    ctx.beginPath(); ctx.ellipse(0, -s * 0.1, s * 0.7, s * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d7ccc8';
    for (let i = 0; i < 5; i++) { ctx.fillRect(-s * 0.4 + i * s * 0.18, -s * 0.35 + (i % 2) * s * 0.2, 2, 2); }
  } else if (id === 'mie') {
    ctx.strokeStyle = '#f2c94c'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-s * 0.6, -s * 0.3 + i * s * 0.3);
      ctx.quadraticCurveTo(-s * 0.2, -s * 0.55 + i * s * 0.3, s * 0.2, -s * 0.3 + i * s * 0.3);
      ctx.quadraticCurveTo(s * 0.5, -s * 0.05 + i * s * 0.3, s * 0.6, -s * 0.3 + i * s * 0.3);
      ctx.stroke();
    }
  } else if (id === 'ayam') {
    ctx.fillStyle = '#d97b4f';
    ctx.beginPath(); ctx.arc(-s * 0.1, -s * 0.1, s * 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(s * 0.25, s * 0.2); ctx.lineTo(s * 0.6, s * 0.55); ctx.stroke();
    ctx.fillStyle = '#efebe9';
    ctx.beginPath(); ctx.arc(s * 0.65, s * 0.6, s * 0.16, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'telur') {
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.7, s * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd93d';
    ctx.beginPath(); ctx.arc(0, -s * 0.05, s * 0.35, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'sayur') {
    ctx.fillStyle = '#58b368';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.ellipse(-s * 0.4 + i * s * 0.4, -s * 0.1, s * 0.28, s * 0.45, (i - 1) * 0.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, s * 0.35); ctx.lineTo(0, s * 0.6); ctx.stroke();
  } else if (id === 'bumbu') {
    ctx.fillStyle = '#c0392b';
    ctx.beginPath(); ctx.moveTo(-s * 0.6, s * 0.3);
    ctx.quadraticCurveTo(-s * 0.2, -s * 0.7, s * 0.5, -s * 0.4);
    ctx.quadraticCurveTo(s * 0.2, -s * 0.1, -s * 0.1, s * 0.3);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(s * 0.5, -s * 0.4); ctx.quadraticCurveTo(s * 0.7, -s * 0.6, s * 0.75, -s * 0.4); ctx.stroke();
  } else if (id === 'kecap') {
    ctx.fillStyle = '#6b4226';
    rr(ctx, -s * 0.3, -s * 0.5, s * 0.6, s * 1.0, 3); ctx.fill();
    ctx.fillStyle = '#4e342e';
    ctx.fillRect(-s * 0.15, -s * 0.75, s * 0.3, s * 0.3);
    ctx.fillStyle = '#ffecb3';
    ctx.fillRect(-s * 0.3, -s * 0.15, s * 0.6, s * 0.35);
  }
  ctx.restore();
}

function drawStation(ctx, s, game) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  rr(ctx, s.x + 3, s.y + 4, s.w, s.h, 8); ctx.fill();
  ctx.fillStyle = s.color;
  rr(ctx, s.x, s.y, s.w, s.h, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3;
  rr(ctx, s.x + 1, s.y + 1, s.w - 2, s.h - 2, 7); ctx.stroke();
  // Dark outline keeps the label readable on light counters too.
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.strokeText(s.label, s.x + s.w / 2, s.y + s.h / 2);
  text(ctx, s.label, s.x + s.w / 2, s.y + s.h / 2, 15, '#fff', 'center', true);
  if (s.kind === 'source') {
    drawIngredient(ctx, s.gives, s.x + s.w / 2, s.y - 16, 26, true);
  }
  if (s.kind === 'plate') {
    // The plate on the counter, with whatever is on it.
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(s.x + s.w / 2, s.y + s.h - 16, 34, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#90a4ae'; ctx.stroke();
    game.player.plate.forEach((id, i) => {
      drawIngredient(ctx, id, s.x + 22 + i * 30, s.y + s.h - 22, 24, false);
    });
  }
  if (s.kind === 'serve') {
    ctx.fillStyle = '#ffd93d';
    ctx.beginPath(); ctx.arc(s.x + s.w - 22, s.y + 14, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(s.x + s.w - 24, s.y + 14, 4, 8);
  }
}

function drawOrders(ctx, game) {
  text(ctx, 'PESANAN', 34, 22, 13, '#ffcc80', 'left', true);
  game.orders.forEach((o, i) => {
    const dish = dishById(o.dish);
    const x = 30 + i * 232;
    const y = 30;
    const w = 220;
    const h = 62;
    ctx.fillStyle = '#fff8e7';
    rr(ctx, x, y, w, h, 8); ctx.fill();
    ctx.strokeStyle = '#d7ccc8'; ctx.lineWidth = 2;
    rr(ctx, x, y, w, h, 8); ctx.stroke();
    text(ctx, dish.name, x + 10, y + 15, 15, '#3e2723', 'left', true);
    dish.needs.forEach((id, j) => drawIngredient(ctx, id, x + 22 + j * 34, y + 40, 26, false));
    const frac = Math.max(0, o.patience / o.maxPatience);
    ctx.fillStyle = '#e0e0e0';
    ctx.fillRect(x + 118, y + 34, 92, 10);
    ctx.fillStyle = frac > 0.5 ? '#43a047' : frac > 0.25 ? '#fb8c00' : '#e53935';
    ctx.fillRect(x + 118, y + 34, 92 * frac, 10);
    text(ctx, Math.ceil(o.patience) + ' dtk', x + 118, y + 56, 11, '#5d4037', 'left');
  });
  if (game.orders.length === 0) {
    text(ctx, 'Belum ada pesanan…', 150, 60, 14, '#fff8e7', 'left');
  }
}

function drawHud(ctx, game) {
  text(ctx, 'KOIN  ' + game.coins, 1000, 22, 20, '#ffd93d', 'left', true);
  text(ctx, 'Kombo x' + (1 + Math.min(game.combo, 8) * 0.25).toFixed(2), 1000, 46, 14, game.combo > 1 ? '#ff8a65' : '#d8c3a5', 'left', true);
  text(ctx, 'Disajikan ' + game.served, 1000, 68, 14, '#d8c3a5', 'left');
  text(ctx, 'Shift ' + Math.ceil(game.shiftLeft) + ' dtk', 1000, 88, 14, game.shiftLeft < 30 ? '#ef5350' : '#ffcc80', 'left', true);
  // Strikes: three little chillies.
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < game.strikes ? '#e53935' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(1180 + i * 26, 24, 9, 0, Math.PI * 2); ctx.fill();
  }
  text(ctx, 'gagal', 1172, 46, 11, '#d8c3a5', 'left');
  // Shift timer: a thin bar across the very top of the screen.
  const frac = Math.max(0, game.shiftLeft / game.shiftTotal);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(0, 0, 1280, 6);
  ctx.fillStyle = frac > 0.3 ? '#66bb6a' : '#e53935';
  ctx.fillRect(0, 0, 1280 * frac, 6);
}

function drawPlayer(ctx, game) {
  const p = game.player;
  ctx.save();
  ctx.translate(p.x, p.y);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 16, 18, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Body (apron) and head.
  ctx.fillStyle = '#eceff1';
  rr(ctx, -13, -4, 26, 22, 8); ctx.fill();
  ctx.fillStyle = '#e53935';
  ctx.fillRect(-13, 6, 26, 6);
  ctx.fillStyle = '#ffcc9e';
  ctx.beginPath(); ctx.arc(0, -12, 11, 0, Math.PI * 2); ctx.fill();
  // Chef hat.
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(-7, -22, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -25, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(7, -22, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-11, -24, 22, 7);
  // Eyes look where the cook walks.
  ctx.fillStyle = '#3e2723';
  ctx.beginPath(); ctx.arc(-4 + p.faceX * 2, -12, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(4 + p.faceX * 2, -12, 1.8, 0, Math.PI * 2); ctx.fill();
  // Carried items bob above the hat.
  p.hands.forEach((h, i) => {
    const bob = Math.sin(game.time * 4 + i) * 2;
    drawIngredient(ctx, h.id, -16 + i * 32, -44 + bob, 26, h.raw);
  });
  // Finished plate carried overhead.
  if (p.plateCarry) {
    const dish = dishById(p.plateCarry);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(0, -48, 30, 10, 0, 0, Math.PI * 2); ctx.fill();
    dish.needs.forEach((id, i) => drawIngredient(ctx, id, -20 + i * 20, -52, 18, false));
  }
  // Cooking progress ring.
  if (p.cooking) {
    const frac = 1 - p.cooking.left / p.cooking.seconds;
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffd93d';
    ctx.beginPath(); ctx.arc(0, 0, 26, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2); ctx.stroke();
    text(ctx, INGREDIENTS[p.cooking.item.id].name, 0, -34, 12, '#fff', 'center', true);
  }
  ctx.restore();
}

function drawParticles(ctx, game) {
  for (const pt of game.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.max);
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of game.floats) {
    ctx.globalAlpha = Math.max(0, f.life / f.max);
    text(ctx, f.text, f.x, f.y, 18, f.color, 'center', true);
  }
  ctx.globalAlpha = 1;
}

function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(20,10,5,0.82)';
  ctx.fillRect(0, 0, 1280, 720);
  text(ctx, 'WARUNG KILAT', 640, 180, 72, '#ffd93d', 'center', true);
  text(ctx, 'Dapur Kilat — masak cepat, saji tepat waktu', 640, 240, 22, '#fff8e7', 'center');
  text(ctx, 'Pesanan datang di papan atas. Ambil bahan di bawah, olah di', 640, 320, 18, '#d8c3a5', 'center');
  text(ctx, 'stasiun yang tepat, racik di Piring Racik, sajikan di Jendela Saji.', 640, 348, 18, '#d8c3a5', 'center');
  text(ctx, 'WASD / panah bergerak  ·  E memasak & meracik  ·  klik stasiun untuk jalan ke sana', 640, 396, 17, '#ffcc80', 'center');
  text(ctx, 'Shift 3 menit — 3 pesanan hangus dan shift berakhir!', 640, 428, 17, '#ff8a65', 'center', true);
  const pulse = 0.6 + 0.4 * Math.sin(game.time * 4);
  ctx.globalAlpha = pulse;
  text(ctx, 'Tekan ENTER atau klik untuk mulai', 640, 500, 24, '#fff', 'center', true);
  ctx.globalAlpha = 1;
}

function drawOver(ctx, game) {
  ctx.fillStyle = 'rgba(20,10,5,0.85)';
  ctx.fillRect(0, 0, 1280, 720);
  const done = game.strikes >= 3;
  text(ctx, done ? 'SHIFT BERAKHIR!' : 'SHIFT SELESAI!', 640, 200, 56, done ? '#ef5350' : '#ffd93d', 'center', true);
  text(ctx, done ? 'Tiga pesanan hangus — dapur tutup lebih awal.' : 'Tiga menit berlalu — dapur tutup dengan bangga.', 640, 260, 20, '#fff8e7', 'center');
  text(ctx, 'Koin: ' + game.coins + '    Disajikan: ' + game.served + '    Hangus: ' + game.missed + '    Kombo terbaik: x' + (1 + Math.min(game.bestCombo, 8) * 0.25).toFixed(2), 640, 330, 22, '#fff', 'center', true);
  text(ctx, 'Tekan R untuk main lagi', 640, 410, 22, '#ffcc80', 'center', true);
}

export function draw(ctx, game) {
  // Floor: warm wood tiles.
  ctx.fillStyle = '#3e2723';
  ctx.fillRect(0, 0, 1280, 720);
  const tile = 64;
  for (let y = FLOOR.y; y < FLOOR.y + FLOOR.h; y += tile) {
    for (let x = FLOOR.x; x < FLOOR.x + FLOOR.w; x += tile) {
      const odd = ((x - FLOOR.x) / tile + (y - FLOOR.y) / tile) % 2 === 0;
      ctx.fillStyle = odd ? '#a1887f' : '#8d6e63';
      ctx.fillRect(x, y, tile, tile);
      ctx.strokeStyle = 'rgba(0,0,0,0.15)';
      ctx.strokeRect(x + 0.5, y + 0.5, tile, tile);
    }
  }
  // Top wall band and bottom wall band.
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(0, 0, 1280, 100);
  ctx.fillStyle = '#4e342e';
  ctx.fillRect(0, 100, 1280, 8);
  ctx.fillStyle = '#6d4c41';
  ctx.fillRect(0, 624, 1280, 96);

  for (const s of STATIONS) drawStation(ctx, s, game);
  drawPlayer(ctx, game);
  drawParticles(ctx, game);
  drawOrders(ctx, game);
  drawHud(ctx, game);

  // Context prompt + log line.
  if (game.prompt) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    rr(ctx, 390, 676, 500, 30, 15); ctx.fill();
    text(ctx, game.prompt, 640, 692, 16, '#fff', 'center', true);
  }
  if (game.log && game.time < game.log.until) {
    text(ctx, game.log.msg, 640, 648, 15, '#ffcc80', 'center', true);
  }
  if (game.state === 'title') drawTitle(ctx, game);
  if (game.state === 'over') drawOver(ctx, game);
  if (game.state === 'paused') {
    ctx.fillStyle = 'rgba(20,10,5,0.6)';
    ctx.fillRect(0, 0, 1280, 720);
    text(ctx, 'JEDA — tekan P untuk lanjut', 640, 360, 30, '#fff', 'center', true);
  }
}
