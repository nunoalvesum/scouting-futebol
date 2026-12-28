/* V7 · Jogadores semelhantes */
/* Alternativas que não custam mais do que o próprio jogador. Se ele não tiver valor de mercado, não há limite */
const acessivel = (i, a) => D[a].value == null || (D[i].value != null && D[i].value <= D[a].value);
/* Semelhantes (V7): distância entre os percentis de todas as métricas da posição, sem pesos nem volume, sempre face aos jogadores com 900 minutos ou mais */
function semelhantes(a, n, soAcessiveis) {
  const ks = CAT[D[a].pos].map((m) => m.k);
  const v0 = ks.map((k) => pctE(a, k, LIM.ref));
  return pool(D[a].pos, LIM.ref)
    .idx.filter((i) => i !== a && (!soAcessiveis || acessivel(i, a)))
    .map((i) => {
      let d = 0,
        c = 0;
      ks.forEach((k, j) => {
        const p = pctE(i, k, LIM.ref);
        if (p != null && v0[j] != null) {
          d += (p - v0[j]) ** 2;
          c++;
        }
      });
      return [i, c ? Math.sqrt(d / c) : 999];
    })
    .sort((x, y) => x[1] - y[1])
    .slice(0, n);
}
function renderV7({ a }) {
  const sims = semelhantes(a, 5, true);
  const v = D[a].value;
  $('simN').textContent =
    `semelhança de perfil, não de qualidade · ${v == null ? 'sem limite de valor' : 'até ' + fmt(v) + ' M€'} · clique para comparar`;
  $('simT').textContent = 'Semelhantes ao ' + D[a].name;
  $('sim').innerHTML = !sims.length
    ? '<div class="empty">Não há jogadores desta posição com um valor igual ou inferior.</div>'
    : sims
        .map(([i, d]) => {
          const s = Math.round(100 - d);
          return `<div class="sr" data-sim="${i}"><div class="av">${ini(D[i].name)}</div><div class="who"><div><b>${esc(D[i].name)}</b><span>${esc(D[i].club)} · ${D[i].age} anos</span></div></div><div class="sb"><div style="width:${s}%"></div></div><div style="font-size:12.5px;font-weight:700;color:#1F6B42">${s}%</div><div style="text-align:right;font-weight:700">${D[i].value == null ? '—' : fmt(D[i].value) + ' M€'}</div></div>`;
        })
        .join('');
}
function ligarV7() {
  $('sim').addEventListener('click', (e) => {
    const r = e.target.closest('[data-sim]');
    if (!r) return;
    S.ana[1] = +r.dataset.sim;
    renderAnalise();
  });
}
