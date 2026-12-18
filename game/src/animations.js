// Animation helpers: dealing, attack lunges, damage shake, win flourish.
export function animateDealtHand(root) {
  root.querySelectorAll(".player-hand .card, .enemy-hand .card").forEach((el, i) => {
    el.style.animationDelay = `${i * 90}ms`;
    el.classList.add("deal-in");
  });
}
export function animateAttackLunge(root, uid) {
  const el = root.querySelector(`[data-uid="${uid}"]`);
  if (!el) return;
  el.classList.remove("lunge"); void el.offsetWidth; el.classList.add("lunge");
}
export function animateDamageShake(root, uid) {
  const el = root.querySelector(`[data-uid="${uid}"]`);
  if (!el) return;
  el.classList.remove("hit"); void el.offsetWidth; el.classList.add("hit");
}
export function celebrateVictory(root) {
  root.querySelectorAll(".confetti").forEach((el) => el.classList.add("sway"));
}
