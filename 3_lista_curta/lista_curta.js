/* Separador Lista curta: guarda a cópia dos filtros no envio e junta as vistas E1 e E2 ou, no detalhe, E3 a E7 */
function comCopia(fn) {
  const e = S.env[S.pos];
  const g = { func: S.func, minMin: S.minMin, cost: S.cost, mets: S.mets[S.pos], marked: S.marked, onlyNV: S.onlyNV };
  if (e) {
    S.func = e.func || '';
    S.minMin = e.minMin;
    S.cost = e.cost;
    S.mets[S.pos] = e.mets;
  }
  S.marked = new Set(e ? e.ids.map((x) => IDX[x]).filter((i) => i != null) : []);
  S.onlyNV = false;
  try {
    return fn();
  } finally {
    S.func = g.func;
    S.minMin = g.minMin;
    S.cost = g.cost;
    S.mets[S.pos] = g.mets;
    S.marked = g.marked;
    S.onlyNV = g.onlyNV;
  }
}
/* Uma frase, para o Carlos, com os critérios da lista. Vai também no fundo de cada folha do PDF */
function comoSeChegou() {
  const cv = costV(S.cost);
  const n = actK(S.pos).length;
  const min = S.mets[S.pos].filter((m) => m.min > 0).map((m) => `melhores que ${m.min}% em ${MET[m.k].label.toLowerCase()}`);
  const pesos = S.mets[S.pos].some((m) => (m.f ?? 1) !== 1) ? ', com os pesos alterados pelo Rui' : '';
  return (
    `<b>Como se chegou aqui:</b> ${S.func ? FPL[S.func] : POSN[S.pos][1]} com pelo menos ${fint(S.minMin)} minutos` +
    (cv === Infinity ? '' : `, até ${fmt(cv, cv < 10 ? 1 : 0)} M€`) +
    (min.length ? ', ' + min.join(' e ') : '') +
    (n ? `, avaliados em ${n} ${n === 1 ? 'métrica' : 'métricas'}${pesos}` : '') +
    `. Lista enviada a ${dataEnv()}.`
  );
}
const dataEnv = () => {
  const e = S.env[S.pos];
  return e
    ? new Date(e.data).toLocaleString('pt-PT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
    : '—';
};
/* O separador abre com todas as listas juntas e depois escolhe-se a posição. Escolher aqui não mexe na posição da Exploração */
let todas = false,
  posExploracao = null;
const comListas = () => Object.keys(POSN).filter((p) => S.env[p]?.ids.length);
const plural = (p) => POSN[p][1][0].toUpperCase() + POSN[p][1].slice(1);
function emPosicao(p, fn) {
  const antes = S.pos;
  S.pos = p;
  try {
    return comCopia(fn);
  } finally {
    S.pos = antes;
  }
}
const vejoTodas = () => todas && S.detail == null;
/* Desenha com os candidatos do que está à vista: uma lista ou todas */
function comVista(fn) {
  if (!vejoTodas()) return comCopia(fn);
  const m = S.marked;
  S.marked = new Set(comListas().flatMap((p) => S.env[p].ids.map((x) => IDX[x])).filter((i) => i != null));
  try {
    return fn();
  } finally {
    S.marked = m;
  }
}
function mostrarLista() {
  posExploracao = S.pos;
  todas = comListas().length > 1;
  if (S.detail != null && D[S.detail]) S.pos = D[S.detail].pos;
  renderLista();
  ANIM.entram('#listPage .hd, .ctx2, .lrow > .card, .cd, .dcard, #listPage .empty');
}
/* Tudo na lista curta é desenhado com a cópia dos filtros feita no envio */
/* O argumento é o jogador que se acabou de abrir, para a lista rolar até ele ficar todo à vista */
function renderLista(aberto = null) {
  ANIM.redesenha(() => listaDeNovo(aberto));
}
function listaDeNovo(aberto) {
  const y = document.querySelector('.lcl')?.scrollTop ?? 0;
  const com = comListas();
  if (com.length < 2) todas = false;
  if (com.length === 1 && S.detail == null) S.pos = com[0];
  comVista(vejoTodas() ? desenhaTodas : desenhaLista);
  ajustaLista(y, aberto);
  requestAnimationFrame(() => comVista(fitLSC));
}
/* Alturas da lista e do gráfico e posição da lista */
function ajustaLista(y, aberto) {
  comVista(fitLSC);
  chkScr();
  const l = document.querySelector('.lcl');
  if (!l) return;
  l.scrollTop = y;
  if (aberto != null && !MOB()) l.querySelector(`[data-open="${aberto}"]`)?.scrollIntoView({ block: 'nearest' });
}
/* Abrir, trocar e fechar a ficha com uma transição: a lista e o gráfico mudam de tamanho enquanto a ficha sobe ou desce */
function abreFecha(i) {
  const abre = !S.open.has(i);
  S.open.clear(); // só uma ficha aberta de cada vez
  if (abre) S.open.add(i);
  const fim = () => {
    // no telemóvel não cabe tudo no ecrã, por isso a página vai até à ficha
    if (abre && MOB())
      document.querySelector(`.cd [data-det="${i}"]`)?.closest('.cd').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  if (!document.startViewTransition || MOB() || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    renderLista(i);
    fim();
  } else document.startViewTransition(() => renderLista(i)).ready.catch(() => {}); // cliques seguidos saltam a transição anterior
}
/* Botões para ver só uma posição. Carregar outra vez na que está escolhida volta a mostrar todas. Com uma só lista não aparecem */
function botoesListas() {
  const com = comListas();
  if (!com.some((p) => p !== S.pos)) return '';
  return `<div class="lps">${com
    .map((p) => {
      const on = !todas && p === S.pos;
      return `<button data-lista="${p}" class="${on ? 'on' : ''}" title="${on ? 'Voltar a ver todas as posições' : 'Ver só os ' + POSN[p][1]}">${plural(p)} <span>${S.env[p].ids.length}</span></button>`;
    })
    .join('')}</div>`;
}
function trocaLista(p) {
  todas = !todas && p === S.pos && comListas().length > 1;
  if (!todas) S.pos = p;
  S.open.clear();
  S.detail = null;
  ANIM.transita('troca', renderLista);
}
/* Intervalo de valores de mercado dos candidatos, para o topo */
function intervalo(vals) {
  if (!vals.length) return ', sem valor de mercado';
  const a = Math.min(...vals),
    b = Math.max(...vals);
  return a !== b ? `, entre ${fmt(a)} e ${fmt(b)} M€` : `, ${fmt(a)} M€`;
}
const INFO =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#8A949D" stroke-width="2.2" stroke-linecap="round" style="vertical-align:-2px;margin-right:5px"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>';
/* Botões de exportar e de ordenar */
function ferramentas() {
  const o = (id, [k, d]) =>
    `<select data-o="${id}k">${[
      ['rend', 'Rendimento'],
      ['value', 'Valor'],
      ['age', 'Idade'],
      ['min', 'Minutos'],
    ]
      .map(([v, t]) => `<option value="${v}" ${v === k ? 'selected' : ''}>${t}</option>`)
      .join(
        '',
      )}</select><select data-o="${id}d"><option value="-1" ${d < 0 ? 'selected' : ''}>maior → menor</option><option value="1" ${d > 0 ? 'selected' : ''}>menor → maior</option></select>`;
  const ord = `<div class="ord"><span>Ordenar</span><div class="oc"><em>1</em>${o(1, S.o1)}</div>${S.o2on ? `<div class="opw"><small>(opcional)</small><div class="oc"><em>2</em>${o(2, S.o2)}</div></div><button class="xx" id="o2x" title="Retirar">×</button>` : `<button class="tag" id="o2add" style="border:1px dashed #9AA5B1;background:#fff">+ segundo critério</button>`}</div>`;
  return `<button class="exb exh exo" id="exp">${expIcon('#1F5D42')} Exportar lista em PDF</button><div class="ordw"><button class="ordb ${S.ordOpen ? 'on' : ''}" id="ordB"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/></svg>Ordenar: <b>${{ rend: 'Rendimento', value: 'Valor', age: 'Idade', min: 'Minutos' }[S.o1[0]]}${S.o2on ? ' + ' + { rend: 'Rendimento', value: 'Valor', age: 'Idade', min: 'Minutos' }[S.o2[0]].toLowerCase() : ''}</b> ▾</button>${S.ordOpen ? `<div class="ordp">${ord}</div>` : ''}</div>`;
}
/* Todas as listas juntas: os cartões vão por posição e o gráfico tem só os candidatos */
function desenhaTodas() {
  const pg = $('listPage');
  pg.classList.remove('dmode');
  const grupos = comListas().map((p) => [p, emPosicao(p, listIdx)]);
  const L = grupos.flatMap(([, l]) => l);
  const lp = S.lpts || 'filt';
  const R = {};
  // cada jogador é avaliado com os critérios da lista da sua posição
  const fundo = grupos.flatMap(([p, l]) =>
    emPosicao(p, () => {
      const f = (lp === 'all' ? pool(p).idx : filtered()).filter((i) => D[i].value != null);
      [...f, ...l].forEach((i) => (R[i] = rendX(i)));
      return f;
    }),
  );
  const cand = L.filter((i) => D[i].value != null);
  const todos = [...new Set([...fundo, ...cand])];
  const pts = lp === 'cand' ? cand : todos;
  const hl = new Set(S.open);
  S._lsc = [pts, R, null, null, hl, lp === 'cand' ? todos : null, EIXO_TODAS];
  const i = L.find((x) => S.open.has(x));
  pg.innerHTML = `<div class="hd"><div><h1>Lista curta</h1><p>${L.length} candidatos${intervalo(cand.map((x) => D[x].value))}</p></div>${botoesListas()}${ferramentas()}</div>
 <div class="ctx2">${INFO}O rendimento compara cada jogador com os da sua posição. Escolha uma posição para ver como se chegou a essa lista.</div>${S.env.GK?.ids.length ? `<div class="warn gk">${AVGK}</div>` : ''}
 <div class="lrow">${htmlE1Todas(grupos)}
 ${htmlE2({ lp, ptsL: pts, R, mv: null, mr: null, hl, withV: todos, eixo: EIXO_TODAS })}</div>
 ${i == null ? '' : emPosicao(D[i].pos, () => fichaAberta([i]))}
 `;
}
function desenhaLista() {
  const pg = $('listPage');
  if (!S.pos) {
    pg.innerHTML =
      '<div class="card empty">Ainda não há nenhuma lista curta. Comece na Exploração: escolha a posição e as métricas e marque os candidatos.</div>';
    return;
  }
  if (S.detail != null && D[S.detail]) {
    pg.classList.add('dmode');
    pg.innerHTML = detailHTML(S.detail);
    requestAnimationFrame(fitDR);
    return;
  }
  pg.classList.remove('dmode');
  const L = listIdx();
  const P = pool(S.pos);
  const vals = L.map((i) => D[i].value).filter((x) => x != null);
  const lp = S.lpts || 'filt';
  const allV = P.idx.filter((i) => D[i].value != null);
  const FSv = filtered().filter((i) => D[i].value != null);
  const mkV = [...S.marked].filter((i) => D[i] && D[i].pos === S.pos && D[i].value != null);
  const base = lp === 'all' ? allV : FSv;
  const withV = [...new Set([...base, ...mkV])];
  const R = {};
  [...allV, ...mkV].forEach((i) => (R[i] = rendX(i)));
  const mv = median(base.map((i) => D[i].value)),
    mr = median(base.map((i) => R[i]));
  const meanV = withV.reduce((a, i) => a + D[i].value, 0) / Math.max(1, withV.length);
  if (!L.length) {
    pg.innerHTML = `<div class="hd"><div><h1>Lista curta · ${POSN[S.pos][0]}</h1><p>Lista a apresentar ao Carlos, diretor desportivo · época 2024/25</p></div>${botoesListas()}</div><div class="card empty">Ainda não enviou ${POSN[S.pos][1]} para a lista curta. Na Exploração, marque os candidatos na tabela de trabalho e carregue em «Enviar».</div>`;
    return;
  }
  const hl = new Set([...S.open]);
  const cv = costV(S.cost);
  const ptsL = lp === 'cand' ? mkV : withV;
  S._lsc = [ptsL, R, mv, mr, hl, lp === 'cand' ? withV : null];
  pg.innerHTML = `<div class="hd"><div><h1>Lista curta · ${POSN[S.pos][0]}</h1><p>${L.length} candidato${L.length > 1 ? 's' : ''}${intervalo(vals)}</p></div>${botoesListas()}${ferramentas()}</div>
 <div class="ctx2">${INFO}${comoSeChegou()}</div>${S.pos === 'GK' ? `<div class="warn gk">${AVGK}</div>` : ''}
 <div class="lrow">${htmlE1(L)}
 ${htmlE2({ lp, ptsL, R, mv, mr, hl, withV })}</div>
 ${fichaAberta(L)}
 `;
}
/* Jogador em detalhe (E3 a E7) */
function detailHTML(i) {
  const r = D[i];
  const keys = fichaKeys(i);
  const vals = keys.map((k) => pct(i, k)),
    mean = keys.map((k) => meanPct(r.pos, k));
  const am = amostra(r.min);
  const fi = footImg(r.foot);
  S._dr = [keys, [[vals, '#2547A8']], mean];
  return `<div class="dpg"><div class="card dcard"><button class="back" id="back">← Voltar à lista curta</button>
 ${htmlE3(i, r, am, fi)}
 <div class="two">${htmlE4(i, r)}
 <div class="dright">${htmlE5(r, keys, vals, mean)}
 ${htmlE6(i)}
 ${htmlE7(i, r)}</div></div></div>
 <div class="foot2" style="margin-top:8px"><span></span><button class="exb" id="pdf">${expIcon()} Exportar ficha em PDF</button></div></div>`;
}
function abreDetalhe(i) {
  S.detail = i;
  S.pos = D[i].pos;
  ANIM.esqueceRadar('dRadar');
  ANIM.transita('detalhe', () => {
    renderLista();
    window.scrollTo(0, 0);
    ANIM.entram('.dcard .two > *, .dright > *', 200);
  });
}
function ligarLista() {
  // antes de sair, repõe a posição que estava na Exploração
  window.addEventListener('pagehide', () => (S.pos = posExploracao));
  const lp = $('listPage');
  lp.addEventListener('click', (e) => {
    const t = e.target;
    const li = t.closest('[data-lista]');
    if (li) {
      trocaLista(li.dataset.lista);
      return;
    }
    if (t.closest('#exp')) {
      exportarLista();
      return;
    }
    if (t.closest('#pdf')) {
      exportarFicha(S.detail);
      return;
    }
    if (t.closest('#back')) {
      S.detail = null;
      ANIM.transita('detalhe', renderLista);
      return;
    }
    if (t.closest('#ordB')) {
      S.ordOpen = !S.ordOpen;
      renderLista();
      return;
    }
    if (t.closest('#o2x')) {
      S.o2on = false;
      renderLista();
      return;
    }
    if (t.closest('#o2add')) {
      S.o2on = true;
      renderLista();
      return;
    }
    const um = t.closest('[data-unmark]');
    if (um) {
      const i = +um.dataset.unmark;
      tirarDaLista(i);
      renderLista();
      return;
    }
    const det = t.closest('[data-det]');
    if (det) {
      abreDetalhe(+det.dataset.det);
      window.scrollTo(0, 0);
      return;
    }
    const cl = t.closest('[data-close]');
    if (cl) {
      abreFecha(+cl.dataset.close);
      return;
    }
    const pt = t.closest('.pt');
    const tr = t.closest('[data-open]');
    const i = pt ? +pt.dataset.i : tr ? +tr.dataset.open : null;
    if (i != null && naLista(i)) {
      if (pt) {
        abreDetalhe(i);
        window.scrollTo(0, 0);
      } else {
        abreFecha(i);
      }
    }
    const lpb = t.closest('[data-lp]');
    if (lpb) {
      S.lpts = lpb.dataset.lp;
      renderLista();
    }
  });
  lp.addEventListener('change', (e) => {
    const o = e.target.dataset.o;
    if (!o) return;
    const n = +o[0],
      f = o[1];
    const tgt = n === 1 ? S.o1 : S.o2;
    if (f === 'k') tgt[0] = e.target.value;
    else tgt[1] = +e.target.value;
    renderLista();
  });
  document.addEventListener('click', (e) => {
    if (S.ordOpen && !e.target.closest('.ordw')) {
      S.ordOpen = false;
      renderLista();
    }
  });
}
window.addEventListener('resize', () => {
  requestAnimationFrame(fitDR);
  requestAnimationFrame(() => comVista(fitLSC));
});
arrancar({
  moldes: [
    'E1_candidatos/E1_candidatos.html',
    'E1_candidatos/E1_linha.html',
    'E2_dispersao/E2_dispersao.html',
    'E3_jogador/E3_jogador.html',
    'E4_perfil/E4_perfil.html',
    'E5_comparacao/E5_comparacao.html',
    'E6_observacoes/E6_observacoes.html',
    'E7_informacoes/E7_informacoes.html',
  ],
  ligar: ligarLista,
  mostrar: mostrarLista,
});
