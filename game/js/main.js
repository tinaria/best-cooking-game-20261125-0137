// main.js — Warung Kilat: boot, game loop, movement, and the shift.
// A 3-minute rush shift in a small warung kitchen.

import { createInput } from './input.js';
import { nearestStation, collide, useStation, stationById } from './kitchen.js';
import { spawnOrder, updateOrders, servePlate, MAX_STRIKES } from './orders.js';
import { dishById } from './recipes.js';
import { orderDishForPlate } from './orders.js';
import { draw } from './render.js';
import * as audio from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const input = createInput(canvas);
window.__input = input; // playtest hook: read the last click target from DevTools

function makePlayer() {
  return { x: 640, y: 420, r: 18, faceX: 0, hands: [], cooking: null, plate: [], plateCarry: null };
}

function newGame() {
  return {
    state: 'title',
    time: 0,
    random: Math.random,
    player: makePlayer(),
    orders: [],
    nextOrderId: 1,
    spawnTimer: 2,
    coins: 0,
    combo: 0,
    bestCombo: 0,
    served: 0,
    missed: 0,
    strikes: 0,
    shiftTotal: 180,
    shiftLeft: 180,
    log: null,
    prompt: '',
    particles: [],
    floats: [],
  };
}

const game = newGame();

// Helpers the other modules call back into.
game.sfxOrder = () => audio.sfxOrder();
game.sfxFail = () => audio.sfxFail();
game.servePlate = () => servePlate(game);
game.burst = (x, y, color) => {
  for (let i = 0; i < 14; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 40 + Math.random() * 90;
    game.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.7, max: 0.7, color });
  }
};
game.floatText = (x, y, text, color) => {
  game.floats.push({ x, y, text, color, life: 1.2, max: 1.2 });
};

function startShift() {
  const fresh = newGame();
  Object.assign(game, fresh, { state: 'playing' });
  game.player = makePlayer();
  spawnOrder(game);
  game.spawnTimer = 10;
  audio.ensureAudio();
  audio.startMusic();
  audio.sfxOrder();
}

// Demo states, reached only through the real game code, so a screenshot
// is a genuine render of the game mid-shift. ?demo=rush | serve | end.
function applyDemo() {
  const demo = params.get('demo');
  if (!demo) return;
  startShift();
  if (demo === 'rush') {
    game.orders = [
      { id: 1, dish: 'nasgor', patience: 38, maxPatience: 45 },
      { id: 2, dish: 'miegor', patience: 28, maxPatience: 45 },
      { id: 3, dish: 'soto', patience: 18, maxPatience: 45 },
    ];
    game.nextOrderId = 4;
    game.player.plate = ['nasi', 'telur'];
    game.player.hands = [{ id: 'kecap', raw: false }];
    game.player.x = 1100;
    game.player.y = 470;
    game.shiftLeft = 122;
    game.coins = 36;
    game.combo = 2;
    game.served = 3;
  } else if (demo === 'serve') {
    game.orders = [
      { id: 1, dish: 'nasgor', patience: 30, maxPatience: 45 },
      { id: 2, dish: 'sate', patience: 40, maxPatience: 45 },
    ];
    game.nextOrderId = 3;
    game.player.plateCarry = 'nasgor';
    game.player.x = 1060;
    game.player.y = 200;
    game.shiftLeft = 96;
    game.coins = 58;
    game.combo = 3;
    game.served = 5;
  } else if (demo === 'end') {
    game.state = 'over';
    game.coins = 124;
    game.served = 9;
    game.missed = 2;
    game.bestCombo = 4;
    game.shiftLeft = 0;
  }
}

function promptFor(station) {
  if (!station) return '';
  const p = game.player;
  if (station.kind === 'source') {
    return p.hands.length >= 2 ? 'Tangan penuh (maks 2)' : 'E: Ambil bahan';
  }
  if (station.kind === 'process') {
    if (p.cooking) return 'Memasak…';
    return p.hands.some((h) => h.raw) ? 'E: Masak bahan' : 'Bawa bahan mentah ke sini';
  }
  if (station.kind === 'plate') {
    const done = orderDishForPlate(game, p.plate);
    if (done) return 'E: Angkat ' + done.dish.name;
    return p.hands.some((h) => !h.raw) ? 'E: Taruh bahan di piring' : 'Bawa bahan matang ke sini';
  }
  if (station.kind === 'serve') {
    return p.plateCarry ? 'E: Sajikan ' + dishById(p.plateCarry).name : 'Bawa piring jadi ke sini';
  }
  return '';
}

function doInteract() {
  const station = nearestStation(game.player.x, game.player.y, 72);
  if (!station) return;
  const res = useStation(game, station);
  if (res.msg) game.log = { msg: res.msg, until: game.time + 2 };
  if (res.sfx === 'pickup') audio.sfxPickup();
  else if (res.sfx === 'cook') audio.sfxCook();
  else if (res.sfx === 'done') audio.sfxDone();
  else if (res.sfx === 'serve') audio.sfxServe();
  else if (res.sfx === 'fail') audio.sfxFail();
}

function update(dt) {
  game.time += dt;
  // Particles and floating text always animate.
  for (let i = game.particles.length - 1; i >= 0; i--) {
    const pt = game.particles[i];
    pt.life -= dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    if (pt.life <= 0) game.particles.splice(i, 1);
  }
  for (let i = game.floats.length - 1; i >= 0; i--) {
    const f = game.floats[i];
    f.life -= dt;
    f.y -= 24 * dt;
    if (f.life <= 0) game.floats.splice(i, 1);
  }
  if (game.state === 'title') {
    if (input.startPressed || input.moveTarget) { input.startPressed = false; input.moveTarget = null; startShift(); }
    return;
  }
  if (game.state === 'over') {
    if (input.restartPressed) { input.restartPressed = false; startShift(); }
    return;
  }
  if (input.pausePressed) {
    input.pausePressed = false;
    game.state = game.state === 'paused' ? 'playing' : 'paused';
    return;
  }
  if (input.musicPressed) {
    input.musicPressed = false;
    const on = audio.toggleMusic();
    game.log = { msg: 'Musik: ' + (on ? 'nyala' : 'mati'), until: game.time + 2 };
  }
  if (game.state === 'paused') return;

  // Movement: keys first, mouse walk-to second.
  const p = game.player;
  const speed = 235;
  let mx = 0;
  let my = 0;
  if (input.keys.has('up')) my -= 1;
  if (input.keys.has('down')) my += 1;
  if (input.keys.has('left')) mx -= 1;
  if (input.keys.has('right')) mx += 1;
  if (mx !== 0 || my !== 0) {
    const len = Math.hypot(mx, my);
    p.x += (mx / len) * speed * dt;
    p.y += (my / len) * speed * dt;
    p.faceX = mx / len;
    input.moveTarget = null;
  } else if (input.moveTarget) {
    const t = input.moveTarget;
    // Arrival: for a station, within interaction reach of its counter
    // (collision keeps the cook outside the counter, so the raw target
    // point inside it is never reached); for a plain point, on top of it.
    let arrived = false;
    if (t.stationId) {
      const s = stationById(t.stationId);
      if (s) {
        const nx = Math.max(s.x, Math.min(p.x, s.x + s.w));
        const ny = Math.max(s.y, Math.min(p.y, s.y + s.h));
        // 40 px: the cook can always get within 18-30 px of a counter's
        // edge, and 40 is tight enough that a neighbouring counter (20 px
        // away) cannot steal the arrival.
        arrived = Math.hypot(p.x - nx, p.y - ny) <= 40;
      }
    } else {
      arrived = Math.hypot(t.x - p.x, t.y - p.y) < 10;
    }
    if (arrived) {
      input.moveTarget = null;
      // Use the station that was clicked, not the nearest one: on a
      // crowded counter row the nearest station may be the neighbour.
      if (t.stationId) {
        const s = stationById(t.stationId);
        if (s) {
          const res = useStation(game, s);
          if (res.msg) game.log = { msg: res.msg, until: game.time + 2 };
          if (res.sfx === 'pickup') audio.sfxPickup();
          else if (res.sfx === 'cook') audio.sfxCook();
          else if (res.sfx === 'done') audio.sfxDone();
          else if (res.sfx === 'serve') audio.sfxServe();
          else if (res.sfx === 'fail') audio.sfxFail();
        }
      }
    } else {
      const dx = t.x - p.x;
      const dy = t.y - p.y;
      const d = Math.hypot(dx, dy);
      p.x += (dx / d) * speed * dt;
      p.y += (dy / d) * speed * dt;
      p.faceX = dx / d;
    }
  }
  const pos = collide(p.x, p.y, p.r);
  p.x = pos.x;
  p.y = pos.y;

  // Mouse click on a station: walk there, then use it.
  if (input.moveTarget && !input.moveTarget.stationId) {
    const s = nearestStation(input.moveTarget.x, input.moveTarget.y, 60);
    if (s) input.moveTarget.stationId = s.id;
  }

  if (input.interactPressed) { input.interactPressed = false; doInteract(); }
  if (input.dumpPressed) {
    input.dumpPressed = false;
    if (p.plate.length > 0) {
      p.plate = [];
      game.log = { msg: 'Isi piring dibuang', until: game.time + 2 };
      audio.sfxFail();
    }
  }

  // Cooking in hand finishes on its own timer.
  if (p.cooking) {
    p.cooking.left -= dt;
    if (p.cooking.station === 'chop' && Math.random() < dt * 3) audio.sfxChop();
    if (p.cooking.left <= 0) {
      const item = p.cooking.item;
      item.raw = false;
      p.cooking = null;
      game.log = { msg: item.id === 'nasi' ? 'Nasi matang!' : item.id === 'mie' ? 'Mie matang!' : item.id === 'ayam' ? 'Ayam matang!' : item.id === 'telur' ? 'Telur matang!' : 'Sayur terpotong!', until: game.time + 2 };
      audio.sfxDone();
    }
  }

  game.prompt = promptFor(nearestStation(p.x, p.y, 72));
  updateOrders(game, dt);
  game.shiftLeft -= dt;
  if (game.shiftLeft <= 0) {
    game.shiftLeft = 0;
    game.state = 'over';
    audio.sfxServe();
  }
  if (game.strikes >= MAX_STRIKES) {
    game.state = 'over';
  }
}

let last = performance.now();
let debugTick = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw(ctx, game);
  if (params.get('debug') === '1') {
    debugTick += dt;
    if (debugTick > 1) {
      debugTick = 0;
      console.log('[WARUNG] state=' + game.state + ' orders=' + game.orders.length + ' coins=' + game.coins + ' served=' + game.served + ' strikes=' + game.strikes + ' shiftLeft=' + Math.round(game.shiftLeft));
    }
  }
  requestAnimationFrame(frame);
}

applyDemo();
window.__warung = game; // playtest hook: read live state from DevTools
requestAnimationFrame(frame);
