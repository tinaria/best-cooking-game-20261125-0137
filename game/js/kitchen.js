// kitchen.js — the warung's floor plan: stations, counters and crates,
// collision, and what happens when the cook uses a station.

import { INGREDIENTS } from './recipes.js';
import { orderDishForPlate } from './orders.js';

// Every station: id, kind, label, rect, colour, and (for sources) the
// ingredient it hands out. The kitchen is one open room the cook walks
// through, so orders force a route: crates at the bottom, processors on
// the walls, plating on the right, the serve window top-right.
export const STATIONS = [
  // Sources (bottom wall): walk up, take a raw ingredient.
  { id: 'crate-nasi', kind: 'source', gives: 'nasi', label: 'Beras', x: 60, y: 636, w: 120, h: 56, color: '#8d6e63' },
  { id: 'crate-mie', kind: 'source', gives: 'mie', label: 'Mie', x: 200, y: 636, w: 120, h: 56, color: '#a1887f' },
  { id: 'crate-sayur', kind: 'source', gives: 'sayur', label: 'Sayur', x: 340, y: 636, w: 120, h: 56, color: '#66bb6a' },
  { id: 'fridge', kind: 'source', gives: 'ayam', label: 'Ayam', x: 480, y: 636, w: 110, h: 56, color: '#90a4ae' },
  { id: 'fridge-telur', kind: 'source', gives: 'telur', label: 'Telur', x: 610, y: 636, w: 110, h: 56, color: '#fff176' },
  { id: 'spice', kind: 'source', gives: 'bumbu', label: 'Bumbu', x: 740, y: 636, w: 110, h: 56, color: '#e57373' },
  { id: 'sauce', kind: 'source', gives: 'kecap', label: 'Kecap', x: 870, y: 636, w: 110, h: 56, color: '#795548' },
  // Processors (top and right walls).
  { id: 'rice', kind: 'process', label: 'Rice Cooker', x: 60, y: 108, w: 150, h: 56, color: '#5c6bc0' },
  { id: 'wok', kind: 'process', label: 'Wajan', x: 260, y: 108, w: 150, h: 56, color: '#ef6c00' },
  { id: 'grill', kind: 'process', label: 'Panggangan', x: 460, y: 108, w: 150, h: 56, color: '#8d6e63' },
  { id: 'chop', kind: 'process', label: 'Talenan', x: 1140, y: 260, w: 120, h: 90, color: '#a1887f' },
  // Plating (right wall) and the serve window (top-right).
  { id: 'plate', kind: 'plate', label: 'Piring Racik', x: 1140, y: 420, w: 120, h: 90, color: '#eceff1' },
  { id: 'serve', kind: 'serve', label: 'Jendela Saji', x: 1000, y: 108, w: 220, h: 56, color: '#43a047' },
];

export const FLOOR = { x: 30, y: 176, w: 1220, h: 448 };

export function stationById(id) {
  return STATIONS.find((s) => s.id === id) || null;
}

export function stationAt(x, y) {
  return STATIONS.find((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) || null;
}

// The nearest station whose edge is within reach of the cook.
export function nearestStation(px, py, reach) {
  let best = null;
  let bestD = Infinity;
  for (const s of STATIONS) {
    const cx = Math.max(s.x, Math.min(px, s.x + s.w));
    const cy = Math.max(s.y, Math.min(py, s.y + s.h));
    const d = Math.hypot(px - cx, py - cy);
    if (d < bestD) { bestD = d; best = s; }
  }
  return bestD <= reach ? best : null;
}

// Keep the cook inside the floor and out of the counters.
export function collide(px, py, r) {
  let x = Math.max(FLOOR.x + r, Math.min(FLOOR.x + FLOOR.w - r, px));
  let y = Math.max(FLOOR.y + r, Math.min(FLOOR.y + FLOOR.h - r, py));
  for (const s of STATIONS) {
    const nx = Math.max(s.x, Math.min(x, s.x + s.w));
    const ny = Math.max(s.y, Math.min(y, s.y + s.h));
    const dx = x - nx;
    const dy = y - ny;
    const d2 = dx * dx + dy * dy;
    if (d2 < r * r) {
      if (d2 === 0) { y = s.y - r; continue; }
      const d = Math.sqrt(d2);
      x = nx + (dx / d) * r;
      y = ny + (dy / d) * r;
    }
  }
  return { x, y };
}

// What the E key does at a station. Returns a message for the game log.
export function useStation(game, station) {
  const p = game.player;
  if (station.kind === 'source') {
    if (p.hands.length >= 2) return { ok: false, msg: 'Tangan penuh! (maks 2)' };
    p.hands.push({ id: station.gives, raw: true });
    return { ok: true, msg: 'Ambil ' + INGREDIENTS[station.gives].name, sfx: 'pickup' };
  }
  if (station.kind === 'process') {
    const idx = p.hands.findIndex((h) => h.raw && INGREDIENTS[h.id].station === station.id);
    if (idx === -1) {
      const anyRaw = p.hands.some((h) => h.raw);
      return { ok: false, msg: anyRaw ? 'Bahan ini bukan di sini' : 'Bawa bahan mentah dulu', sfx: 'fail' };
    }
    if (p.cooking) return { ok: false, msg: 'Masih memasak…' };
    const item = p.hands[idx];
    p.cooking = { item, seconds: INGREDIENTS[item.id].seconds, left: INGREDIENTS[item.id].seconds, station: station.id };
    return { ok: true, msg: 'Memasak ' + INGREDIENTS[item.id].name + '…', sfx: 'cook' };
  }
  if (station.kind === 'plate') {
    // A finished plate (matching an order on the board) is picked up here.
    const done = orderDishForPlate(game, p.plate);
    if (done && !p.plateCarry) {
      p.plateCarry = done.dish.id;
      p.plate = [];
      return { ok: true, msg: done.dish.name + ' siap disajikan!', sfx: 'done' };
    }
    if (p.plateCarry) return { ok: false, msg: 'Sudah bawa piring jadi' };
    const held = p.hands.findIndex((h) => !h.raw);
    if (held === -1) {
      if (p.plate.length > 0) return { ok: false, msg: 'Piring sudah ada isinya — X untuk buang' };
      return { ok: false, msg: 'Bawa bahan matang dulu' };
    }
    const item = p.hands.splice(held, 1)[0];
    p.plate.push(item.id);
    return { ok: true, msg: 'Taruh ' + INGREDIENTS[item.id].name + ' di piring', sfx: 'pickup' };
  }
  if (station.kind === 'serve') {
    if (!p.plateCarry) return { ok: false, msg: 'Bawa piring jadi ke sini' };
    return game.servePlate();
  }
  return { ok: false, msg: '' };
}
