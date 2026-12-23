/* V5 · Perfil em percentis: radar, legenda e métricas da ficha */
function fitRadar() {
  const el = $('radar');
  if (!el || !S._radar) return;
  const w = el.clientWidth,
    h = el.clientHeight;
  if (!w || !h) return;
  const [k, se, m] = S._radar;
  el.innerHTML = radarSVG(k, se, m, w, h);
}
/* Os cartões entram na ficha como informação adicional (E7), com o número da época, e não como eixo do radar */
const CARTOES = 'cartoes';
const DISCIPLINA = ['CrdY', 'CrdR'];
const guardaCartoes = (sim) => {
  for (const i of S.ana) if (i != null) setFic(i, { cartoes: sim });
  renderAnalise();
};
function renderV5({ a, b, keys, va, vb, mean }) {
  const ser = [[va, '#2547A8'], ...(vb ? [[vb, '#8E3FB0']] : [])],
    rm = S.ref ? mean : null;
  $('radar').innerHTML = radarSVG(keys, ser, rm, 600, 260);
  S._radar = [keys, ser, rm];
  $('rlg').innerHTML =
    `<span><i style="background:#2547A8"></i>${esc(D[a].name)}</span>${b != null ? `<span><i style="background:#8E3FB0"></i>${esc(D[b].name)}</span>` : ''}${S.ref ? '<span><i style="background:#F3B562;opacity:.6"></i>Média da posição</span>' : ''}`;
  const etiqueta = (k, nome, curto) => `<span title="Retirar ${nome}" data-tm="${k}"><i>${curto}</i> ×</span>`;
  $('aMets').innerHTML =
    'Na ficha: ' +
    keys.map((k) => etiqueta(k, MET[k].label, short(k))).join('') +
    (comCartoes(a) ? etiqueta(CARTOES, 'cartões', 'Cartões') : '');
  const livres = CAT[S.pos].filter((m) => !keys.includes(m.k) && !DISCIPLINA.includes(m.k)),
    opcao = (k, nome) => `<button data-am="${k}">${nome}</button>`,
    grupo = (nome, opcoes) => `<div><b>${nome}</b>${opcoes}</div>`;
  $('aAddLista').innerHTML =
    [...new Set(livres.map((m) => m.fam))]
      .map((f) =>
        grupo(
          f,
          livres
            .filter((m) => m.fam === f)
            .map((m) => opcao(m.k, m.label))
            .join(''),
        ),
      )
      .join('') + (comCartoes(a) ? '' : grupo('Disciplina', opcao(CARTOES, 'Cartões amarelos e vermelhos')));
}
const guardaMets = (k) => {
  for (const i of S.ana) if (i != null) setFic(i, { k });
  renderAnalise();
};
function ligarV5() {
  $('refSeg').onclick = (e) => {
    const r = e.target.dataset.r;
    if (r == null) return;
    S.ref = +r;
    renderAnalise();
  };
  $('aMets').addEventListener('click', (e) => {
    const t = e.target.closest('[data-tm]');
    if (!t) return;
    if (t.dataset.tm === CARTOES) {
      guardaCartoes(false);
      return;
    }
    const [a] = S.ana;
    const k = radarKeys(a).filter((x) => x !== t.dataset.tm);
    if (k.length < 3) {
      toast('O radar precisa de pelo menos três métricas.');
      return;
    }
    guardaMets(k);
  });
  const abrir = (sim) => {
    $('aAddMenu').hidden = !sim;
    $('aAdd').setAttribute('aria-expanded', sim);
  };
  $('aAdd').onclick = () => abrir($('aAddMenu').hidden);
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.addw')) abrir(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') abrir(false);
  });
  $('aAddMenu').onclick = (e) => {
    const m = e.target.dataset.am;
    if (!m) return;
    abrir(false);
    if (m === CARTOES) {
      guardaCartoes(true);
      return;
    }
    const k = radarKeys(S.ana[0]);
    if (k.length >= 10) {
      toast('No máximo dez métricas na ficha.');
      return;
    }
    guardaMets([...k, m]);
  };
  try {
    new ResizeObserver(fitRadar).observe(document.getElementById('radar'));
  } catch (e) {}
}
