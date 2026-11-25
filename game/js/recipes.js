// recipes.js — every dish and ingredient of Warung Kilat, with the station
// that prepares each raw ingredient. Names are original to this game.

// A raw ingredient: id, display name, colour, the station that processes it
// (null = ready to plate as-is), and the seconds the processing takes.
export const INGREDIENTS = {
  nasi:   { id: 'nasi',   name: 'Nasi',      color: '#fff8e7', station: 'rice',   seconds: 3 },
  mie:    { id: 'mie',    name: 'Mie',       color: '#f2c94c', station: 'wok',    seconds: 3 },
  ayam:   { id: 'ayam',   name: 'Ayam',      color: '#d97b4f', station: 'grill',  seconds: 4 },
  telur:  { id: 'telur',  name: 'Telur',     color: '#ffd93d', station: 'wok',    seconds: 2 },
  sayur:  { id: 'sayur',  name: 'Sayur',     color: '#58b368', station: 'chop',   seconds: 2 },
  bumbu:  { id: 'bumbu',  name: 'Bumbu',     color: '#c0392b', station: null,     seconds: 0 },
  kecap:  { id: 'kecap',  name: 'Kecap',     color: '#6b4226', station: null,     seconds: 0 },
};

// A dish: id, display name, coins, and the processed ingredients it needs.
export const DISHES = [
  { id: 'nasgor', name: 'Nasi Goreng', coins: 12, needs: ['nasi', 'telur', 'kecap'] },
  { id: 'miegor', name: 'Mie Goreng',  coins: 12, needs: ['mie', 'telur', 'sayur'] },
  { id: 'soto',   name: 'Soto Ayam',   coins: 14, needs: ['ayam', 'nasi', 'sayur'] },
  { id: 'sate',   name: 'Sate Ayam',   coins: 16, needs: ['ayam', 'bumbu', 'kecap'] },
  { id: 'gado',   name: 'Gado-Gado',   coins: 14, needs: ['sayur', 'telur', 'bumbu'] },
];

export function dishById(id) {
  return DISHES.find((d) => d.id === id) || null;
}

// True when the plate's items are exactly one dish's recipe (any order).
export function matchingDish(plateItems) {
  if (!plateItems || plateItems.length === 0) return null;
  const sorted = [...plateItems].sort().join(',');
  return DISHES.find((d) => [...d.needs].sort().join(',') === sorted) || null;
}

export function pickDish(random) {
  return DISHES[Math.floor(random() * DISHES.length)];
}
