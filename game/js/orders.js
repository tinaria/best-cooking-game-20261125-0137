// orders.js — the order board: what customers want, how long they wait,
// and what a served plate earns. Pressure grows as the shift goes on.

import { DISHES, dishById, matchingDish, pickDish } from './recipes.js';

export const MAX_ORDERS = 4;
export const MAX_STRIKES = 3;

function spawnInterval(game) {
  // Orders arrive faster as the shift goes on: 14s down to 8s.
  const done = 1 - game.shiftLeft / game.shiftTotal;
  return 14 - 6 * done;
}

function patienceFor(game) {
  // New orders get less patience late in the shift: 45s down to 30s.
  const done = 1 - game.shiftLeft / game.shiftTotal;
  return 45 - 15 * done;
}

export function spawnOrder(game) {
  if (game.orders.length >= MAX_ORDERS) return;
  const dish = pickDish(game.random);
  const patience = patienceFor(game);
  game.orders.push({ id: game.nextOrderId++, dish: dish.id, patience, maxPatience: patience });
}

export function updateOrders(game, dt) {
  game.spawnTimer -= dt;
  if (game.spawnTimer <= 0) {
    spawnOrder(game);
    game.spawnTimer = spawnInterval(game);
    if (game.orders.length > 0) game.sfxOrder();
  }
  for (let i = game.orders.length - 1; i >= 0; i--) {
    const o = game.orders[i];
    o.patience -= dt;
    if (o.patience <= 0) {
      game.orders.splice(i, 1);
      game.missed += 1;
      game.strikes += 1;
      game.combo = 0;
      game.log = { msg: 'Pesanan hangus! ' + dishById(o.dish).name + ' terlambat', until: game.time + 2 };
      game.sfxFail();
    }
  }
}

// The active order a plate's items complete, if any.
export function orderDishForPlate(game, plateItems) {
  const dish = matchingDish(plateItems);
  if (!dish) return null;
  const order = game.orders.find((o) => o.dish === dish.id);
  return order ? { order, dish } : null;
}

export function servePlate(game) {
  const p = game.player;
  if (!p.plateCarry) return { ok: false, msg: 'Bawa piring jadi ke sini' };
  const dish = dishById(p.plateCarry);
  const order = game.orders.find((o) => o.dish === dish.id);
  if (!order) {
    p.plateCarry = null;
    game.combo = 0;
    game.strikes += 1;
    game.missed += 1;
    return { ok: false, msg: 'Tidak ada yang pesan ' + dish.name + '!', sfx: 'fail' };
  }
  game.orders = game.orders.filter((o) => o !== order);
  const timeBonus = Math.round(10 * (order.patience / order.maxPatience));
  const mult = 1 + Math.min(game.combo, 8) * 0.25;
  const earned = Math.round((dish.coins + timeBonus) * mult);
  game.coins += earned;
  game.served += 1;
  game.combo += 1;
  game.bestCombo = Math.max(game.bestCombo, game.combo);
  p.plateCarry = null;
  game.burst(1110, 136, '#ffd93d');
  game.floatText(1110, 120, '+' + earned + ' koin', '#ffd93d');
  return { ok: true, msg: dish.name + ' disajikan! +' + earned + ' koin' + (game.combo > 1 ? '  (kombo x' + mult.toFixed(2) + ')' : ''), sfx: 'serve' };
}

export { DISHES };
