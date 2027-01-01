// Кеплер қозғалысының есептері. Күнді айналатын дене үшін:
// қашықтық а.б.-пен, уақыт жылмен, жылдамдық км/с-пен.
export const AU_KM = 149597870.7;
export const YEAR_S = 365.25 * 86400;
export const V_EARTH = (2 * Math.PI * AU_KM) / YEAR_S; // ≈ 29,79 км/с

/** Кеплердің үшінші заңы: T² = a³ */
export const period = (a) => Math.sqrt(a ** 3);
export const perihelion = (a, e) => a * (1 - e);
export const aphelion = (a, e) => a * (1 + e);

/** E − e·sin E = M теңдеуін шешеді (Ньютон әдісі + жартылай бөлу) */
export function solveKepler(M, e) {
  const turn = Math.floor((M + Math.PI) / (2 * Math.PI));
  const m = M - turn * 2 * Math.PI; // [−π, π)
  let lo = -Math.PI, hi = Math.PI, E = e < 0.8 ? m : Math.PI * Math.sign(m || 1);
  for (let i = 0; i < 100; i++) {
    const f = E - e * Math.sin(E) - m;
    if (Math.abs(f) < 1e-13) break;
    if (f > 0) hi = E; else lo = E;
    const next = E - f / (1 - e * Math.cos(E));
    E = next > lo && next < hi ? next : (lo + hi) / 2;
  }
  return E + turn * 2 * Math.PI;
}

/** Күн координаталар басында, перигелий +x жағында */
export function position(a, e, M) {
  const E = solveKepler(M, e);
  return {
    x: a * (Math.cos(E) - e),
    y: a * Math.sqrt(1 - e * e) * Math.sin(E),
    r: a * (1 - e * Math.cos(E)),
  };
}

/** Орбитадағы жылдамдық: v² = GM(2/r − 1/a) */
export const speed = (a, r) => V_EARTH * Math.sqrt(2 / r - 1 / a);

/** Қазақша сан пішімі: үтір, мыңдықтар арасында бос орын */
export function fmt(x, digits = 2) {
  const [i, f] = x.toFixed(digits).split('.');
  return i.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + (f ? ',' + f : '');
}
/** Мәнді цифр саны бойынша */
export const sig = (x, n = 3) => fmt(x, Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(x)))));
