// Neutral utility stubs kept for modular import compatibility.
export const SECRET_RELICS = {};

export const RANKS = [{ min: 0, label: 'Reader' }];

export function getRank() {
  return { level: 1, label: 'Reader', nextMin: null };
}

export function spawnClickRipple() {
  // Disabled intentionally for a calm reading experience
}

export function spawnConfetti() {
  // Disabled intentionally for a calm reading experience
}

export function showSurpriseModal() {
  // Disabled intentionally for a calm reading experience
}

export function playCuriosityPop() {
  // Disabled intentionally
}
