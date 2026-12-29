/* V1 · Filtros: posição, função, minutos, custo, métricas, pesos e ordenação */
/* Filtro opcional: não muda os percentis, que continuam a ser face à posição toda */
function renderFunc() {
  const f = $('fFuncB');
  const on = S.pos && S.pos !== 'GK';
  // no ecrã de entrada o cartão está sempre lá, para os outros não mudarem de sítio
  f.style.display = on || S.inicio ? '' : 'none';
  $('fFunc').disabled = !on;
  if (!on) {
    $('fFunc').innerHTML = `<option>${S.pos ? 'Só para jogadores de campo' : 'Depende da posição'}</option>`;
    return;
  }
  const P = pool(S.pos),
    c = {};
  for (const i of P.idx) {
    const x = D[i].func;
    if (x) c[x] = (c[x] || 0) + 1;
  }
  $('fFunc').innerHTML =
    '<option value="">Todas</option>' +
    Object.entries(c)
      .filter(([k, n]) => n >= 5 || k === S.func)
      .sort((a, b) => b[1] - a[1])
      .map(([k, n]) => `<option value="${k}" ${k === S.func ? 'selected' : ''}>${k} (${n})</option>`)
      .join('');
}
/* Ecrã de entrada: as posições em cartões e o botão que leva à tabela */
function renderInicio() {
  document.querySelectorAll('#pCards button').forEach((b) => {
    const p = b.dataset.p;
    b.classList.toggle('on', p === S.pos);
    b.setAttribute('aria-pressed', p === S.pos);
    b.querySelector('span').textContent = fint(pool(p).idx.length) + ' jogadores';
  });
  const n = S.pos ? filtered().length : 0;
  const falta = !S.pos ? 'Comece por escolher a posição.' : !S.mets[S.pos].length ? 'Falta escolher pelo menos uma métrica.' : !n ? 'Nenhum jogador passa estes filtros.' : '';
  $('inMsg').textContent = falta;
  $('inVer').disabled = !!falta;
  $('inVer').textContent = falta ? 'Ver jogadores' : `Ver ${fint(n)} ${n === 1 ? POSN[S.pos][0].toLowerCase() : POSN[S.pos][1]} →`;
}
function renderSide() {
  if (S.inicio) renderInicio();
  $('fPos').value = S.pos || '';
  renderFunc();
  $('fMin').value = S.minMin;
  $('lMin').textContent = '≥ ' + fint(S.minMin);
  $('fCost').value = S.cost;
  const cv = costV(S.cost);
  $('lCost').textContent = cv === Infinity ? 'sem limite' : '≤ ' + fmt(cv, cv < 10 ? 1 : 0) + ' M€';
  document.querySelectorAll('#qk button').forEach((b) => b.classList.toggle('on', String(S.top) === b.dataset.n));
  $('nVal').value = S.top === 'all' ? 'Todos' : S.top;
  if (!S.pos) {
    $('nAct').textContent = '';
    $('metList').innerHTML = '<div class="mvz">Escolha primeiro a posição.</div>';
    return;
  }
  const P = pool(S.pos);
  const mets = S.mets[S.pos];
  $('nAct').textContent = mets.length + (mets.length === 1 ? ' ativa' : ' ativas');
  $('limparM').disabled = !mets.length;
  $('metList').innerHTML = !mets.length
    ? '<div class="mvz">Ainda não escolheu métricas. Carregue em «+ Adicionar métrica» ou comece pelas sugeridas para esta posição.<button id="sug">Usar as métricas sugeridas</button></div>'
    : mets
        .map((m, j) => {
          const v = P.sorted[m.k] || [];
          const bins = new Array(12).fill(0);
          const lo = v.length ? v[Math.floor(v.length * 0.01)] : 0,
            hi = v.length ? v[Math.floor(v.length * 0.99) - 0] : 1;
          const w = (hi - lo) / 12 || 1;
          v.forEach((x) => {
            bins[Math.max(0, Math.min(11, Math.floor((x - lo) / w)))]++;
          });
          const mx = Math.max(1, ...bins);
          const thr = m.min > 0 && v.length ? v[Math.min(v.length - 1, Math.floor((v.length * m.min) / 100))] : -Infinity;
          const inv = MET[m.k].inv;
          return `<div class="f act" data-k="${m.k}"><div class="fr"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0" title="${MET[m.k].label}"><i class="dotm"></i>${MET[m.k].label}</span><span style="display:flex;gap:6px;align-items:center"><em>≥ ${m.min}</em><button class="x" data-rm="${j}" title="Retirar">×</button></span></div><small>percentil mínimo${MET[m.k].rate ? '' : ' · por 90 min'}</small>
  <div class="hw"><div class="hist">${bins
    .map((b, i) => {
      const c = lo + (i + 0.5) * w;
      const on = m.min === 0 || (inv ? c <= v[Math.max(0, v.length - 1 - Math.floor((v.length * m.min) / 100))] : c >= thr);
      return `<i style="height:${3 + (b / mx) * 23}px;background:${on ? '#3E9A68' : '#DDE3E8'}"></i>`;
    })
    .join('')}</div>
  <input type="range" min="0" max="95" step="5" value="${m.min}" data-mi="${j}" title="Arraste para definir o percentil mínimo"></div><div class="pw"><label>conta <span class="pn"><input type="text" inputmode="numeric" maxlength="3" data-pf="${j}" value="${fmt(quota(S.pos, m.k), 0)}" ${mets.length < 2 ? 'disabled' : ''} title="Clique para mudar o peso (0 a 95). As outras métricas ajustam-se para somar 100%" aria-label="Peso de ${MET[m.k].label}, em percentagem">%</span></label>${
            (m.f ?? 1) !== 1
              ? `<span class="pg">grupo ${fmt(quotaGrupo(S.pos, m.k), 0)}%<button data-rp="${j}" title="Voltar ao peso do grupo" aria-label="Voltar ao peso do grupo">↺</button></span>`
              : ''
          }</div></div>`;
        })
        .join('');
  const cat = CAT[S.pos].map((m) => [m.k, m.label, m.fam]);
  $('addSel').innerHTML =
    '<option value="">Escolher métrica…</option>' +
    cat
      .filter((m) => !mets.some((x) => x.k === m[0]))
      .map((m) => `<option value="${m[0]}">${m[1]} (${m[2]})</option>`)
      .join('');
}
function renderEOrd() {
  const e = $('eOrd');
  if (!e) return;
  const ks = [
    ['rend', 'Rendimento'],
    ['value', 'Valor'],
    ['age', 'Idade'],
    ['min', 'Minutos'],
    ...actK(S.pos).map((k) => [k, MET[k].label]),
  ];
  if (!ks.some((x) => x[0] === S.sort.k)) S.sort = { k: 'rend', d: -1 };
  if (S.sort2 && !ks.some((x) => x[0] === S.sort2.k)) S.sort2 = null;
  const sel = (n, o) =>
    `<div class="eo"><em>${n}</em><select data-eo="${n}k">${ks.map(([v, t]) => `<option value="${v}" ${v === o.k ? 'selected' : ''}>${t}</option>`).join('')}</select><select data-eo="${n}d"><option value="-1" ${o.d < 0 ? 'selected' : ''}>maior → menor</option><option value="1" ${o.d > 0 ? 'selected' : ''}>menor → maior</option></select>${n === 2 ? '<button class="eox" id="eo2x" title="Retirar">×</button>' : ''}</div>`;
  e.innerHTML = `<div class="fr"><span>Ordenar</span></div>${sel(1, S.sort)}${S.sort2 ? `<small class="eop">(opcional)</small>${sel(2, S.sort2)}` : `<button class="eoadd" id="eo2add">+ segundo critério</button>`}`;
}
function fitML() {
  const m = $('metList');
  if (!m) return;
  const c = [...m.children];
  if (S.inicio || c.length <= 4) {
    m.style.maxHeight = 'none';
    return;
  }
  const r0 = c[0].getBoundingClientRect(),
    r3 = c[3].getBoundingClientRect();
  m.style.maxHeight = (r3.bottom - r0.top) / (MOB() ? 1 : Z) + 2 + 'px';
}

/* Abre e fecha o painel dos filtros */
const sdT = (o) => {
  document.querySelector('.side').classList.toggle('open', o);
  $('fBack').classList.toggle('on', o);
};
function ligarV1() {
  $('eOrd').addEventListener('change', (e) => {
    const t = e.target.dataset.eo;
    if (!t) return;
    const n = t[0],
      w = t[1];
    const o = n === '1' ? S.sort : S.sort2;
    if (w === 'k') o.k = e.target.value;
    else o.d = +e.target.value;
    rerender();
  });
  $('eOrd').addEventListener('click', (e) => {
    if (e.target.closest('#eo2add')) {
      S.sort2 = { k: 'value', d: 1 };
      rerender();
    } else if (e.target.closest('#eo2x')) {
      S.sort2 = null;
      rerender();
    }
  });
  document.addEventListener('click', (e) => {
    if (e.target.closest('.fbtn')) sdT(true);
    else if (e.target.closest('#sdX')) sdT(false);
  });
  $('fBack').onclick = () => sdT(false);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') sdT(false);
  });
  $('pCards').onclick = (e) => {
    const b = e.target.closest('[data-p]');
    if (!b || b.dataset.p === S.pos) return;
    $('fPos').value = b.dataset.p;
    $('fPos').onchange({ target: $('fPos') });
  };
  $('inVer').onclick = () => {
    ANIM.transita('recolhe', () => {
      S.inicio = false;
      sdT(false);
      renderExplore();
      scrollTo(0, 0);
      ANIM.entram(QUADROS, 320);
    });
  };
  $('fPos').onchange = (e) => {
    S.pos = e.target.value || null;
    S.func = '';
    S.sel = null;
    S.sort = { k: 'rend', d: -1 };
    S.open.clear();
    S.detail = null;
    rerender();
  };
  $('fFunc').onchange = (e) => {
    S.func = e.target.value;
    rerender();
  };
  $('fMin').oninput = (e) => {
    S.minMin = +e.target.value;
    $('lMin').textContent = '≥ ' + fint(S.minMin);
  };
  $('fMin').onchange = () => rerender();
  $('fCost').oninput = (e) => {
    S.cost = +e.target.value;
    const cv = costV(S.cost);
    $('lCost').textContent = cv === Infinity ? 'sem limite' : '≤ ' + fmt(cv, cv < 10 ? 1 : 0) + ' M€';
  };
  $('fCost').onchange = () => rerender();
  $('qk').onclick = (e) => {
    const n = e.target.dataset.n;
    if (!n) return;
    S.top = n === 'all' ? 'all' : +n;
    rerender();
  };
  $('nMinus').onclick = () => {
    const v = S.top === 'all' ? filtered().length : S.top;
    S.top = Math.max(1, v - 1);
    rerender();
  };
  $('nPlus').onclick = () => {
    const v = S.top === 'all' ? 0 : S.top;
    S.top = v + 1;
    rerender();
  };
  $('nVal').onchange = (e) => {
    const n = parseInt(e.target.value);
    S.top = isNaN(n) || n < 1 ? 'all' : n;
    rerender();
  };
  $('metList').addEventListener('input', (e) => {
    const j = e.target.dataset.mi;
    if (j == null) return;
    S.mets[S.pos][j].min = +e.target.value;
    e.target.closest('.f').querySelector('em').textContent = '≥ ' + e.target.value;
  });
  $('metList').addEventListener('change', (e) => {
    const pf = e.target.dataset.pf;
    if (pf != null) {
      const q = parseInt(e.target.value);
      const k = S.mets[S.pos][pf].k;
      // se não for um número ou for o mesmo, fica como estava
      if (!isNaN(q) && q !== Math.round(quota(S.pos, k))) mudaQuota(S.pos, k, q);
      // espera pelo clique que tirou o cursor da caixa e, se foi noutra percentagem, deixa o cursor lá
      setTimeout(() => {
        const n = document.activeElement?.dataset?.pf;
        rerender();
        if (n != null) $('metList').querySelector(`[data-pf="${n}"]`)?.focus();
      }, 150);
      return;
    }
    if (e.target.dataset.mi != null) rerender();
  });
  $('limparM').onclick = () => {
    S.mets[S.pos] = [];
    S.sort = { k: 'rend', d: -1 };
    S.sort2 = null;
    rerender();
  };
  $('limpar').onclick = () => ANIM.transita('abre', () => {
    S.inicio = true;
    sdT(false);
    S.pos = null;
    S.func = '';
    S.mets = { DF: [], MF: [], FW: [], GK: [] };
    S.minMin = 900;
    S.cost = 100;
    S.top = 10;
    S.onlyNV = false;
    S.marked.clear();
    S.ana = [null, null];
    S.sel = null;
    S.sort = { k: 'rend', d: -1 };
    S.sort2 = null;
    rerender();
  });
  $('metList').addEventListener('click', (e) => {
    if (e.target.id === 'sug') {
      S.mets[S.pos] = DEF[S.pos].map((k) => ({ k, min: 0, f: 1 }));
      rerender();
    }
  });
  $('metList').addEventListener('focusin', (e) => {
    if (e.target.dataset.pf != null) e.target.select();
  });
  $('metList').addEventListener('keydown', (e) => {
    if (e.target.dataset.pf != null && e.key === 'Enter') e.target.blur();
  });
  $('metList').addEventListener('click', (e) => {
    const j = e.target.dataset.rp;
    if (j == null) return;
    S.mets[S.pos][j].f = 1;
    rerender();
  });
  $('metList').addEventListener('click', (e) => {
    const j = e.target.dataset.rm;
    if (j == null) return;
    S.mets[S.pos].splice(+j, 1);
    acertaPesos(S.pos);
    if (S.sort.k !== 'rend' && !actK(S.pos).includes(S.sort.k)) S.sort = { k: 'rend', d: -1 };
    rerender();
  });
  $('addM').onclick = () => {
    const s = $('addSel');
    s.style.display = s.style.display === 'block' ? 'none' : 'block';
  };
  $('addSel').onchange = (e) => {
    if (!e.target.value) return;
    S.mets[S.pos].push({ k: e.target.value, min: 0, f: 1 });
    e.target.style.display = 'none';
    rerender();
  };
  document.addEventListener('click', (e) => {
    if (e.target.closest('.fbtn')) requestAnimationFrame(fitML);
  });
}
