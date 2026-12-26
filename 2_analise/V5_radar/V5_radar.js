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
/* Menu de adicionar métrica: à esquerda as famílias, à direita as métricas da família escolhida */
let famAberta = null;
const verFamilia = (f) => {
  famAberta = f;
  for (const b of $('aAddFam').children) b.classList.toggle('on', b.dataset.fam === f);
  for (const l of $('aAddLista').children) l.hidden = l.dataset.de !== f;
};
function renderV5({ a, b, keys, va, vb, mean }) {
  const ser = [[va, '#2547A8'], ...(vb ? [[vb, '#C2500A']] : [])],
    rm = S.ref ? mean : null;
  $('radar').innerHTML = radarSVG(keys, ser, rm, 600, 260);
  S._radar = [keys, ser, rm];
  $('rlg').innerHTML =
    `<span><i style="background:#2547A8;width:11px;height:11px;border-radius:50%"></i>${esc(D[a].name)}</span>${b != null ? `<span><i style="background:#C2500A;width:11px;height:11px;border-radius:0"></i>${esc(D[b].name)}</span>` : ''}${S.ref ? '<span><i style="background:#6B7680;opacity:.6"></i>Média da posição</span>' : ''}`;
  const etiqueta = (k, nome, curto, mais) =>
    `<span${mais ? ' class="mais"' : ''} title="${mais ? 'Aparece nas informações adicionais da ficha. ' : ''}Retirar ${nome}" data-tm="${k}"><i>${curto}</i> ×</span>`;
  // a azul ficam as que aparecem nas informações adicionais da ficha
  const extra = adicionais(a);
  const aParte = extra.map((k) => etiqueta(k, MET[k].label, short(k), true)).join('') + (comCartoes(a) ? etiqueta(CARTOES, 'cartões', 'Cartões', true) : '');
  $('aMets').innerHTML =
    'Na ficha: ' +
    fichaKeys(a)
      .map((k) => etiqueta(k, MET[k].label, short(k)))
      .join('') +
    aParte;
  const grupos = {};
  for (const m of CAT[S.pos]) if (!keys.includes(m.k) && !DISCIPLINA.includes(m.k)) (grupos[m.fam] ??= []).push([m.k, m.label]);
  if (!comCartoes(a)) grupos.Disciplina = [[CARTOES, 'Cartões amarelos e vermelhos']];
  const familias = Object.keys(grupos);
  $('aAddFam').innerHTML = familias.map((f) => `<button data-fam="${f}">${f}</button>`).join('');
  $('aAddLista').innerHTML = familias
    .map((f) => `<div data-de="${f}">${grupos[f].map(([k, nome]) => `<button data-am="${k}">${nome}</button>`).join('')}</div>`)
    .join('');
  verFamilia(familias.includes(famAberta) ? famAberta : familias[0]);
}
const guardaMets = (k, nova) => {
  // só fica à parte a métrica que não era uma das iniciais
  const iniciais = actK(S.pos).length >= 6 ? actK(S.pos) : DEF[S.pos].concat(actK(S.pos));
  for (const i of S.ana) {
    if (i == null) continue;
    const mais = (fic(i).mais || []).filter((x) => k.includes(x));
    setFic(i, { k, mais: nova && !iniciais.includes(nova) ? [...mais, nova] : mais });
  }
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
    const f = e.target.dataset.fam;
    if (f) {
      verFamilia(f);
      return;
    }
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
    guardaMets([...k, m], m);
  };
  try {
    new ResizeObserver(fitRadar).observe(document.getElementById('radar'));
  } catch (e) {}
}
