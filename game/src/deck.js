// Deck building and seeded shuffling so screenshot scenes are deterministic.
import { CARD_POOL, makeCardInstance } from "./cards.js";

export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export function buildDeck(seed, copies = 2) {
  const rand = seededRandom(seed);
  const cards = [];
  let uid = 1;
  for (let i = 0; i < copies; i++)
    for (const t of CARD_POOL) cards.push(makeCardInstance(t, seed * 1000 + uid++));
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}
export function drawCards(deck, hand, count, maxHand = 6) {
  for (let i = 0; i < count && deck.length && hand.length < maxHand; i++) hand.push(deck.pop());
  return hand;
}
