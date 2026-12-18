// Card catalogue: four bakery suits, each told apart by colour AND shape.
export const SUITS = {
  flame: { name: "Flame", color: "#e63946", dark: "#8f1d2c", shape: "triangle", symbol: "▲" },
  frost: { name: "Frost", color: "#1d9bf0", dark: "#0b4f7c", shape: "diamond", symbol: "◆" },
  leaf:  { name: "Leaf",  color: "#2a9d4a", dark: "#145c2a", shape: "circle",  symbol: "●" },
  star:  { name: "Star",  color: "#8b3fd9", dark: "#4c1d7a", shape: "star",    symbol: "★" },
};

// kind drives the big character artwork; keyword is the big pill on the card
// (guard / pierce / surge / mend — rules in keywords-zones-relics.js).
export const CARD_POOL = [
  { id: "ember", keyword: "surge",   name: "Ember Drake",    suit: "flame", cost: 1, atk: 2, hp: 3, kind: "dragon",  hue: "#ff7b54" },
  { id: "scone", keyword: "guard",   name: "Scone Knight",   suit: "flame", cost: 2, atk: 3, hp: 4, kind: "knight",  hue: "#ffb703" },
  { id: "furnace", keyword: "pierce", name: "Furnace Maw",    suit: "flame", cost: 4, atk: 6, hp: 6, kind: "oven",    hue: "#e63946" },
  { id: "chili", keyword: "surge",   name: "Chili Imp",      suit: "flame", cost: 2, atk: 4, hp: 2, kind: "imp",     hue: "#ff4d6d" },
  { id: "glacier", keyword: "guard", name: "Glacier Wyrm",   suit: "frost", cost: 3, atk: 4, hp: 6, kind: "dragon",  hue: "#7fd8ff" },
  { id: "sorbet", keyword: "surge",  name: "Sorbet Sprite",  suit: "frost", cost: 1, atk: 2, hp: 2, kind: "imp",     hue: "#a0e7ff" },
  { id: "teapot", keyword: "mend",  name: "Frost Teapot",   suit: "frost", cost: 2, atk: 2, hp: 6, kind: "teapot",  hue: "#4cc9f0" },
  { id: "mint", keyword: "guard",    name: "Mint Guardian",  suit: "leaf",  cost: 2, atk: 3, hp: 5, kind: "knight",  hue: "#80ed99" },
  { id: "sprout", keyword: "mend",  name: "Sprout Dragon",  suit: "leaf",  cost: 1, atk: 1, hp: 4, kind: "dragon",  hue: "#57cc99" },
  { id: "muffin", keyword: "guard",  name: "Muffin Golem",   suit: "leaf",  cost: 3, atk: 5, hp: 5, kind: "cupcake", hue: "#c8b273" },
  { id: "comet", keyword: "pierce",   name: "Comet Baker",    suit: "star",  cost: 3, atk: 5, hp: 4, kind: "imp",     hue: "#c77dff" },
  { id: "nova", keyword: "surge",    name: "Nova Cupcake",   suit: "star",  cost: 2, atk: 3, hp: 3, kind: "cupcake", hue: "#ff8fab" },
  { id: "astro", keyword: "pierce",   name: "Astro Dragon",   suit: "star",  cost: 5, atk: 7, hp: 7, kind: "dragon",  hue: "#9d4edd" },
  { id: "baguette", keyword: "mend",name: "Baguette Bard",  suit: "leaf",  cost: 2, atk: 2, hp: 4, kind: "teapot",  hue: "#e9c46a" },
  { id: "pepper", keyword: "pierce",  name: "Pepper Phoenix", suit: "flame", cost: 3, atk: 5, hp: 3, kind: "dragon",  hue: "#fb8500" },
  { id: "vanilla", keyword: "mend", name: "Vanilla Wisp",   suit: "frost", cost: 2, atk: 3, hp: 3, kind: "cupcake", hue: "#caf0f8" },
];

export function makeCardInstance(template, uid) {
  return { ...template, uid, hpNow: template.hp, ready: false, bonusAtk: 0 };
}
export function effectiveAtk(card) { return card.atk + (card.bonusAtk || 0); }
export function cardById(id) { return CARD_POOL.find((c) => c.id === id); }
