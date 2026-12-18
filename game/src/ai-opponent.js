// Madame Meringue, the rival baker: her hand is face-up and her exact plan
// (which card she plays, which monster strikes which target) is announced
// before your turn, and she follows that plan — so you can counter it.
import { effectiveAtk } from "./cards.js";
import { hasKeyword, opponentCardCost, zoneBonusFor, zoneNameFor } from "./keywords-zones-relics.js";

export const OPPONENT_NAME = "Madame Meringue";

// Attack value of a card on a simulated board: base + suit combo + zone.
function simulatedAtk(card, board, slot) {
  const suitMates = board.filter((c) => c.suit === card.suit).length;
  return card.atk + (suitMates >= 2 ? 2 : 0) + zoneBonusFor(card, slot);
}

export function chooseOpponentPlays(state) {
  // Greedy by value, aware of zones, keywords and the Sugar Bell discount:
  // a card landing in its suit's zone, a Guard wall, a Surge attacker and a
  // Mend heal when she is hurt all score extra. First card costs 1 less.
  const plays = [];
  let mana = state.enemyMana;
  const hand = [...state.enemyHand];
  while (state.enemyBoard.length + plays.length < 3) {
    const slot = state.enemyBoard.length + plays.length;
    const scored = hand
      .map((card) => {
        const cost = opponentCardCost(card, plays.length === 0);
        let score = card.atk + card.hp + zoneBonusFor(card, slot) * 3;
        if (hasKeyword(card, "guard")) score += 2;
        if (hasKeyword(card, "surge")) score += 2;
        if (hasKeyword(card, "pierce")) score += 1.5;
        if (hasKeyword(card, "mend")) score += state.enemyLife <= 12 ? 4 : 1;
        return { card, cost, score };
      })
      .filter((p) => p.cost <= mana)
      .sort((a, b) => b.score - a.score);
    if (!scored.length) break;
    const pick = scored[0];
    plays.push(pick.card);
    mana -= pick.cost;
    hand.splice(hand.indexOf(pick.card), 1);
  }
  return plays;
}

export function chooseOpponentTarget(state, attacker) {
  // Guard monsters must be attacked first; then trade into the most
  // dangerous monster she can kill (Pierce loves a small target: the
  // excess spills onto your hero); otherwise soften the weakest wall.
  const guards = state.playerBoard.filter((c) => hasKeyword(c, "guard"));
  const pool = guards.length ? guards : state.playerBoard;
  if (!pool.length) return null; // null means attack the player hero
  const killable = pool
    .filter((c) => c.hpNow <= effectiveAtk(attacker))
    .sort((a, b) => effectiveAtk(b) - effectiveAtk(a));
  if (killable.length) return killable[0];
  return [...pool].sort((a, b) => a.hpNow - b.hpNow)[0];
}

// Simulate her whole next turn on copies, so the banner can name the exact
// card she will play and the exact first target she will strike.
export function planOpponentIntent(state) {
  const plays = chooseOpponentPlays(state);
  const boardSim = [...state.enemyBoard, ...plays];
  const attackers = boardSim
    .map((card, slot) => ({ card, slot, atk: simulatedAtk(card, boardSim, slot) }))
    .filter(({ card }) => card.ready || (plays.includes(card) && hasKeyword(card, "surge")))
    .sort((a, b) => b.atk - a.atk);
  const targets = state.playerBoard.map((c) => ({ card: c, hp: c.hpNow }));
  const attacks = [];
  let heroDamage = 0;
  for (const { card, atk } of attackers) {
    const alive = targets.filter((t) => t.hp > 0);
    const guards = alive.filter((t) => hasKeyword(t.card, "guard"));
    const pool = guards.length ? guards : alive;
    if (!pool.length) {
      attacks.push({ attackerUid: card.uid, attackerName: card.name, targetUid: "hero", targetName: "YOU", power: atk });
      heroDamage += atk;
      continue;
    }
    const killable = pool.filter((t) => t.hp <= atk)
      .sort((a, b) => effectiveAtk(b.card) - effectiveAtk(a.card));
    const target = killable[0] || [...pool].sort((a, b) => a.hp - b.hp)[0];
    attacks.push({ attackerUid: card.uid, attackerName: card.name,
                   targetUid: target.card.uid, targetName: target.card.name, power: atk });
    if (hasKeyword(card, "pierce") && atk > target.hp) heroDamage += atk - target.hp;
    target.hp -= atk;
  }
  const playUids = plays.map((c) => c.uid);
  const firstPlay = plays[0];
  const firstStrike = attacks[0];
  let text;
  if (firstPlay && firstStrike)
    text = `Madame will play ${firstPlay.name}, then ${firstStrike.attackerName} strikes ${firstStrike.targetName}`;
  else if (firstPlay)
    text = `Madame will play ${firstPlay.name} into the ${zoneNameFor(state.enemyBoard.length)}`;
  else if (firstStrike)
    text = `Madame will strike ${firstStrike.targetName} with ${firstStrike.attackerName}`;
  else
    text = `${OPPONENT_NAME} tastes the batter and waits`;
  if (heroDamage >= state.playerLife && attacks.length) text = `LETHAL! ${text}`;
  return { kind: attacks.length ? "attack" : firstPlay ? "summon" : "wait",
           text, power: attacks.reduce((s, a) => s + a.power, 0), playUids, attacks };
}
