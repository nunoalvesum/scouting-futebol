/* Contas: percentis, pesos, rendimento e jogadores que passam os filtros */
const cache = {};
function pool(pos, mm) {
  mm = mm ?? S.minMin;
  const key = pos + '|' + mm;
  if (cache[key]) return cache[key];
  const idx = D.map((r, i) => i).filter((i) => D[i].pos === pos && D[i].min >= mm);
  const sorted = {},
    mean = {};
  for (const { k } of CAT[pos]) {
    const v = idx
      .map((i) => D[i][k])
      .filter((x) => x != null && !isNaN(x))
      .sort((a, b) => a - b);
    sorted[k] = v;
    mean[k] = v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  }
  const P = { idx, sorted, mean, pct: {} };
  cache[key] = P;
  return P;
}
/* Percentil = % dos jogadores de referência que o jogador iguala ou supera (com a métrica virada quando menos é melhor). Sem arredondar. */
function pctX(P, k, x) {
  if (x == null || isNaN(x)) return null;
  const v = P.sorted[k];
  if (!v || !v.length) return null;
  const E = 1e-6,
    inv = MET[k].inv,
    t = inv ? x - E : x + E;
  let lo = 0,
    hi = v.length;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (v[m] <= t) lo = m + 1;
    else hi = m;
  }
  return ((inv ? v.length - lo : lo) / v.length) * 100;
}
function pctE(i, k, mm) {
  const r = D[i],
    P = pool(r.pos, mm);
  P.pct[k] = P.pct[k] || {};
  if (!(i in P.pct[k])) P.pct[k][i] = pctX(P, k, r[k]);
  return P.pct[k][i];
}
const rd = (x) => (x == null ? null : Math.round(x));
const pct = (i, k) => rd(pctE(i, k));
const mq = (p) => Math.min(99, p); // nas frases «melhor que X%», o primeiro da posição não pode ser melhor do que 100%
const meanPct = (pos, k) => {
  const P = pool(pos);
  return rd(pctX(P, k, P.mean[k]));
};
const actK = (pos) => S.mets[pos].map((m) => m.k);
/* Rendimento = média ponderada dos percentis. As métricas sem valor ficam de fora e o peso delas reparte-se pelas outras. */
const WB = {};
const FNOME = { 0: 'não conta', 0.5: 'metade', 1: 'normal', 1.5: '1,5 vezes', 2: 'dobro', 3: 'triplo' };
const FORD = [0, 0.5, 1, 1.5, 2, 3];
/* Peso de uma métrica: o peso da família na posição (o do grupo) reparte-se pelas métricas ativas dessa família, na proporção dos pesos do grupo,
   e só depois se aplica a importância escolhida pelo Rui. Assim, ter mais métricas ativas numa família não aumenta o peso dela. */
const FB = {};
function peso(pos, k) {
  const at = S.mets[pos],
    m = at.find((x) => x.k === k),
    f = m ? (m.f ?? 1) : 1;
  if (!f) return 0;
  const fam = MET[k].fam;
  let t = 0;
  for (const x of at) if ((x.f ?? 1) > 0 && MET[x.k].fam === fam) t += WB[pos][x.k];
  return t ? ((FB[pos][fam] * WB[pos][k]) / t) * f : 0;
}
function rendX(i) {
  const pos = D[i].pos;
  let a = 0,
    b = 0;
  for (const k of actK(pos)) {
    const p = pctE(i, k);
    if (p == null) continue;
    const w = peso(pos, k);
    a += w * p;
    b += w;
  }
  return b > 0 ? a / b : null;
}
const rend = (i) => rd(rendX(i));
const quota = (pos, k) => {
  const t = actK(pos).reduce((a, x) => a + peso(pos, x), 0);
  return t ? (peso(pos, k) / t) * 100 : 0;
};
const rendDesc = (pos) =>
  `média ponderada dos percentis em ${actK(pos).length} métricas da posição` +
  (S.mets[pos].some((m) => (m.f ?? 1) !== 1) ? ' (pesos alterados pelo Rui)' : '');
function median(a) {
  a = a.filter((x) => x != null).sort((x, y) => x - y);
  if (!a.length) return null;
  const m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}

function filtered() {
  const P = pool(S.pos);
  const cmax = costV(S.cost);
  const mets = S.mets[S.pos];
  return P.idx.filter((i) => {
    if (S.func && D[i].func !== S.func) return false;
    const r = D[i];
    if (S.onlyNV && r.value != null) return false;
    if (r.value != null && r.value > cmax) return false;
    for (const m of mets) {
      if (m.min > 0) {
        const p = pctE(i, m.k);
        if (p == null || p < m.min) return false;
      }
    }
    return true;
  });
}
