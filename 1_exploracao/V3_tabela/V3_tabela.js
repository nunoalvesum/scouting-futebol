/* V3 · Tabela de trabalho: jogadores ordenados, marcação e botões para a Análise e a Lista curta */
/* Devolve os jogadores que ficaram na tabela, para a V2 os destacar */
function renderV3({ F, keys, R }) {
  let rows = [...F];
  const svk = (k) => (i) =>
    k === 'rend'
      ? R[i]
      : k === 'value'
        ? D[i].value
        : k === 'min'
          ? D[i].min
          : k === 'age'
            ? D[i].age
            : k === 'name'
              ? D[i].name
              : pct(i, k);
  const cmpk = (o) => {
    const f = svk(o.k);
    return (a, b) => {
      const x = f(a),
        y = f(b);
      if (x == null && y == null) return 0;
      if (x == null) return 1;
      if (y == null) return -1;
      return (x < y ? -1 : x > y ? 1 : 0) * o.d;
    };
  };
  const c1 = cmpk(S.sort),
    c2 = S.sort2 && S.sort2.k !== S.sort.k ? cmpk(S.sort2) : null;
  rows.sort((a, b) => c1(a, b) || (c2 ? c2(a, b) : 0));
  if (!keys.length && S.sort.k === 'rend') rows.sort((a, b) => D[b].min - D[a].min);
  renderEOrd();
  let shown = S.top === 'all' ? rows : rows.slice(0, +S.top);
  const extra = rows.filter((i) => S.marked.has(i) && !shown.includes(i));
  const extraM = [...S.marked].filter((i) => D[i].pos === S.pos && !F.includes(i));
  const arrow = (k) => (S.sort.k === k ? `<span class="so"> ${S.sort.d < 0 ? '▼' : '▲'}</span>` : '');
  const rowH = (i) => {
    const r = D[i];
    const mk = S.marked.has(i);
    return `<tr data-i="${i}" class="${S.sel === i ? 'sel' : ''}"><td><div class="tg ${mk ? 'on' : ''}" data-mk="${i}">${mk ? '✓' : ''}</div></td><td><div class="who"><div class="av ${mk ? 'm' : ''}">${ini(r.name)}</div><div><b>${esc(r.name)}${naLista(i) ? `<button class="nal" data-fora="${i}" title="Tirar da lista curta">✓ na lista <i>×</i></button>` : ''}</b><span>${esc(r.club)} · ${r.age ?? '—'} anos${r.value == null && S.onlyNV ? ' · ' + esc(r.motivo || '') : ''}</span></div></div></td><td class="r">${fint(r.min)}</td><td class="r" title="${r.value == null ? 'Sem valor: ' + esc(r.motivo || '') : 'Avaliação do Transfermarkt de ' + r.vdate}"><b>${r.value == null ? '—' : fmt(r.value) + ' M€'}</b></td>${keys.map((k) => cell(i, k)).join('')}<td><div class="pill rd" style="background:${(R[i] ?? rendX(i)) == null ? '#F4F6F8' : col(R[i] ?? rendX(i))}"><b>${rd(R[i] ?? rendX(i)) ?? '—'}</b>${entraram(i) ? `<span class="ent">${entraram(i)}</span>` : '<span class="alt">0</span>'}</div></td></tr>`;
  };
  // todas as caixas com a mesma largura: as colunas das métricas e a do rendimento repartem o espaço por igual
  const nc = keys.length + 1;
  const larg = `<colgroup><col><col><col><col>${`<col style="width:${Math.min(9, 60 / nc).toFixed(2)}%">`.repeat(nc)}</colgroup>`;
  $('tWork').innerHTML =
    larg +
    `<thead><tr><th></th><th class="sort" data-s="name"><div class="jh">Jogador${arrow('name')}</div><span class="rsz" title="Arraste para ajustar a largura"></span></th><th class="r sort" data-s="min">Min.${arrow('min')}</th><th class="r sort" data-s="value">Valor${arrow('value')}</th>${keys.map((k) => `<th class="c sort" data-s="${k}" title="${MET[k].label}">${short(k)}${arrow(k)}</th>`).join('')}<th class="c sort" data-s="rend">Rend.${arrow('rend')}</th></tr></thead><tbody>` +
    (shown.length
      ? shown.map(rowH).join('')
      : `<tr><td class="vz" colspan="${keys.length + 5}">Nenhum jogador passa estes filtros. Experimente alargar os minutos, o custo ou os percentis mínimos.</td></tr>`) +
    '</tbody>';
  const out = [...extra, ...extraM];
  $('xCard').style.display = out.length ? 'flex' : 'none';
  $('tX').innerHTML = larg + '<tbody>' + out.map(rowH).join('') + '</tbody>';
  avisoForaDaVista(extra, extraM);
  $('tInfo').textContent =
    'época 2024/25 · ' +
    (S.top === 'all' ? shown.length : 'top ' + shown.length + ' de ' + F.length) +
    ' · ordenada por ' +
    (!keys.length && S.sort.k === 'rend'
      ? 'minutos, por não haver métricas ativas'
      : [S.sort, ...(S.sort2 && S.sort2.k !== S.sort.k ? [S.sort2] : [])]
          .map((o) => {
            const k = o.k;
            return k === 'rend'
              ? 'rendimento'
              : k === 'value'
                ? 'valor'
                : k === 'min'
                  ? 'minutos'
                  : k === 'age'
                    ? 'idade'
                    : k === 'name'
                      ? 'nome'
                      : MET[k].label.toLowerCase();
          })
          .join(', depois '));
  $('gkW').style.display = S.pos === 'GK' ? 'block' : 'none';
  const nmk = [...S.marked].filter((i) => D[i].pos === S.pos);
  // a Análise só compara dois: com mais marcados, o botão pede para escolher dois
  $('goAna').disabled = !nmk.length || nmk.length > 2;
  $('goAna').textContent = !nmk.length
    ? 'Marque 1 ou 2 para analisar'
    : nmk.length > 2
      ? 'Escolha só dois jogadores para analisar'
      : nmk.length === 2
        ? 'Analisar 2 marcados'
        : 'Analisar o marcado';
  // se os marcados forem os que já lá estão, não há nada para enviar, a não ser que os filtros tenham mudado
  const novos = nmk.filter((i) => !naLista(i)).length; // o botão só conta quem ainda não está na lista
  // sem marcados, ainda se pode passar a lista para os filtros atuais
  const semNovos = !novos && (nmk.length > 0 || (S.env[S.pos]?.ids.length > 0 && !mesmosCriterios()));
  const tudoIgual = semNovos && mesmosCriterios();
  $('goList').textContent = tudoIgual
    ? nmk.length === 1
      ? 'O marcado já está na lista curta'
      : 'Os marcados já estão na lista curta'
    : semNovos
      ? 'Atualizar a lista curta'
      : novos < nmk.length
        ? `Enviar ${novos} ${novos === 1 ? 'novo' : 'novos'} para a lista curta`
        : novos === 1
          ? 'Enviar 1 marcado para a lista curta'
          : `Enviar ${novos} marcados para a lista curta`;
  $('goList').disabled = (!nmk.length && !semNovos) || !keys.length || tudoIgual;
  $('goList').title = keys.length ? '' : 'Escolha primeiro pelo menos uma métrica';
  return shown;
}
/* Quem está marcado mas não se vê na tabela aparece na linha dos filtros, para o Rui não analisar nem enviar ninguém sem dar por isso */
function avisoForaDaVista(foraTop, foraFiltros) {
  const nome = (i) => `<button data-mk="${i}" title="Desmarcar">${esc(D[i].name)} <i>×</i></button>`;
  const parte = (l, t) => (l.length ? `<span>${t}</span>${l.slice(0, 3).map(nome).join('')}${l.length > 3 ? `<span>e mais ${l.length - 3}</span>` : ''}` : '');
  if (!foraTop.length && !foraFiltros.length) return;
  $('ctx').insertAdjacentHTML(
    'beforeend',
    `<div class="fvista" id="fVista">${parte(foraFiltros, `${foraFiltros.length > 1 ? 'Marcados' : 'Marcado'} fora dos filtros:`)}${parte(foraTop, `${foraTop.length > 1 ? 'Marcados' : 'Marcado'} fora do top ${S.top}:`)}</div>`,
  );
}
function marcaDesmarca(i) {
  S.marked.has(i) ? S.marked.delete(i) : S.marked.add(i);
  S.ana = [null, null]; /* a Análise passa a seguir os novos marcados */
  S.open.delete(i);
}
function ligarV3() {
  $('ctx').addEventListener('click', (e) => {
    const b = e.target.closest('[data-mk]');
    if (!b) return;
    const i = +b.dataset.mk;
    marcaDesmarca(i);
    if (S.sel === i) S.sel = null;
    rerender();
  });
  $('tWork').addEventListener('click', (e) => {
    const th = e.target.closest('th.sort');
    if (th) {
      const k = th.dataset.s;
      S.sort = S.sort.k === k ? { k, d: -S.sort.d } : { k, d: k === 'name' ? 1 : -1 };
      rerender();
      return;
    }
    const fora = e.target.closest('[data-fora]');
    if (fora) {
      tirarDaLista(+fora.dataset.fora);
      rerender();
      return;
    }
    const mk = e.target.closest('[data-mk]');
    if (mk) {
      const i = +mk.dataset.mk;
      marcaDesmarca(i);
      rerender();
      return;
    }
    const tr = e.target.closest('tr[data-i]');
    if (tr) {
      const i = +tr.dataset.i;
      S.sel = S.sel === i ? null : i;
      renderExplore();
    }
  });
  $('tX').addEventListener('click', (e) => {
    const fora = e.target.closest('[data-fora]');
    if (fora) {
      tirarDaLista(+fora.dataset.fora);
      rerender();
      return;
    }
    const mk = e.target.closest('[data-mk]');
    if (mk) {
      const i = +mk.dataset.mk;
      S.marked.delete(i);
      S.ana = [null, null];
      S.open.delete(i);
      if (S.sel === i) S.sel = null;
      rerender();
      return;
    }
    const tr = e.target.closest('tr[data-i]');
    if (tr) {
      S.sel = +tr.dataset.i;
      renderExplore();
    }
  });
  $('goAna').onclick = () => {
    const m = [...S.marked].filter((i) => D[i].pos === S.pos);
    S.ana = [m[0], m[1] ?? null];
    location.href = '../2_analise/analise.html';
  };
  $('goList').onclick = () => {
    const ids = [...S.marked].filter((i) => D[i].pos === S.pos);
    const reavalia = !mesmosCriterios() && S.env[S.pos].ids.length > 0;
    const novos = ids.filter((i) => !naLista(i));
    juntar(ids);
    rerender();
    avisoEnvio(
      [
        novos.length === 1 ? `${D[novos[0]].name} está na lista curta.` : novos.length ? `${novos.length} jogadores novos na lista curta.` : '',
        reavalia ? 'A lista passou a usar os filtros atuais.' : '',
      ]
        .filter(Boolean)
        .join(' '),
    );
  };
}
