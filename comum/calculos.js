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
/* Peso de uma métrica: o que o grupo definiu no CSV para a posição, vezes o fator que resulta da percentagem escrita pelo Rui (1 se não mexeu) */
function peso(pos, k) {
  const m = S.mets[pos].find((x) => x.k === k);
  return WB[pos][k] * (m ? (m.f ?? 1) : 1);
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
/* Quando falta alguma métrica a um jogador (por exemplo, % de remates à baliza sem remates), diz quantas entraram no rendimento. Se não faltar, fica vazio */
function entraram(i) {
  const pos = D[i].pos,
    ks = actK(pos).filter((k) => peso(pos, k) > 0),
    n = ks.filter((k) => pctE(i, k) != null).length;
  return n < ks.length ? `${n} de ${ks.length} métricas` : '';
}
const quota = (pos, k) => {
  const t = actK(pos).reduce((a, x) => a + peso(pos, x), 0);
  return t ? (peso(pos, k) / t) * 100 : 0;
};
/* Percentagem que a métrica teria com os pesos do grupo, entre as métricas ativas */
const quotaGrupo = (pos, k) => {
  const t = actK(pos).reduce((a, x) => a + WB[pos][x], 0);
  return t ? (WB[pos][k] / t) * 100 : 0;
};
/* O Rui escreve a percentagem de uma métrica; as outras repartem o resto na proporção que já tinham */
function mudaQuota(pos, k, q) {
  const soma = () => actK(pos).reduce((a, x) => (x === k ? a : a + peso(pos, x)), 0);
  // se as outras estiverem todas a 0%, voltam ao peso do grupo, para haver por onde repartir
  if (!soma()) S.mets[pos].forEach((m) => m.k !== k && (m.f = 1));
  const outras = soma();
  if (!outras) return;
  const t = Math.max(0, Math.min(95, q)) / 100;
  S.mets[pos].find((x) => x.k === k).f = (t * outras) / ((1 - t) * WB[pos][k]);
}
/* Depois de retirar uma métrica: a que fica sozinha, ou as que ficaram todas a 0%, voltam ao peso do grupo. Sem isto não haveria rendimento */
function acertaPesos(pos) {
  const ms = S.mets[pos];
  if (ms.length === 1 || !ms.some((m) => peso(pos, m.k) > 0)) ms.forEach((m) => (m.f = 1));
}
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
