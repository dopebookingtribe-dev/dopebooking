/*
 * The numbers behind the mandala, shared by the server-drawn figure
 * (mandala.tsx) and Home's playable canvas (kaleidoscope.tsx), so both draw
 * exactly the same picture. Lengths are % of the radius.
 */

export const MANDALA = {
  /** Short side of the picture; more than 2 × disc, so any turn is covered. */
  cover: 236,
  disc: 92,
  ring: 99.2,
} as const;

/** Where a wedge sits: every second one is mirrored and meets its neighbour. */
export function wedgeAngle(index: number, step: number) {
  return index % 2
    ? { rotate: (index + 1) * step, mirror: true }
    : { rotate: index * step, mirror: false };
}

export function wedgePath(step: number) {
  // A hair wider than the wedge hides the seams between neighbours.
  const end = ((step + 0.6) * Math.PI) / 180;
  const r = MANDALA.disc;
  const x = (Math.cos(end) * r).toFixed(3);
  const y = (Math.sin(end) * r).toFixed(3);
  return `M0 0L${r} 0A${r} ${r} 0 0 1 ${x} ${y}Z`;
}
