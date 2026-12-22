// Match the dial and wheel's original curves. Native linear() samples
// keep transforms on the compositor and independent of the refresh rate.
function curve(value: (t: number) => number, fallback: string) {
  return globalThis.CSS?.supports?.('animation-timing-function', 'linear(0,1)')
    ? 'linear(' + Array.from({ length: 65 }, (_, i) => +value(i / 64).toFixed(5)).join() + ')'
    : 'cubic-bezier(' + fallback + ')';
}

const symmetric = (easeIn: (t: number) => number) => (t: number) =>
  t < 0.5 ? easeIn(2 * t) / 2 : 1 - easeIn(2 - 2 * t) / 2;

const exponential = (t: number) => t * 2 ** (10 * (t - 1)) + t ** 6 * (1 - t);
export const expoOut = curve(t => 1 - exponential(1 - t), '.16,1,.3,1');
export const expoInOut = curve(symmetric(exponential), '.87,0,.13,1');
export const cubicOut = curve(t => 1 - (1 - t) ** 3, '.33,1,.67,1');
export const cubicInOut = curve(symmetric(t => t ** 3), '.65,0,.35,1');
export const quartOut = curve(t => 1 - (1 - t) ** 4, '.25,1,.5,1');
export const quartInOut = curve(symmetric(t => t ** 4), '.76,0,.24,1');
export const sineOut = curve(t => Math.sin(t * Math.PI / 2), '.61,1,.88,1');
