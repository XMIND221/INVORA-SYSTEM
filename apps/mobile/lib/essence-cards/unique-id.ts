/** Identifiant série déterministe — même logique que le ZIP essence. */
export function essenceCardSerial(seed: string): string {
  let h = 5381;
  for (let i = 0; i < seed.length; i++) {
    h = ((h << 5) + h + seed.charCodeAt(i)) >>> 0;
  }
  const hex = h.toString(16).toUpperCase().padStart(8, '0').slice(0, 8);
  return `IV·${hex.slice(0, 4)}·${hex.slice(4, 8)}`;
}
