import terms from '../data/terms.json';
const collator = new Intl.Collator('kk');
export const all = [...terms].sort((a, b) => collator.compare(a.kk, b.kk));
export const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
/** Анықтамасы бар терминнің өз беті бар, қалғаны тізімдегі жолға сілтейді */
export const termUrl = (t) => base + (t.def ? `sozdik/${t.slug}/` : `sozdik/#${t.slug}`);
export const findTerm = (kk) => all.find((t) => t.kk.toLocaleLowerCase('kk') === kk.toLocaleLowerCase('kk'));
