/* Exportação da lista curta para um ficheiro HTML que se abre sozinho */
const expIcon = (c = '#fff') =>
  `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block"><path d="M12 15V3"/><path d="M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>`;
function exportHTML() {
  const L = listIdx();
  const P = pool(S.pos);
  const lp = S.lpts || 'filt';
  const allV = P.idx.filter((i) => D[i].value != null);
  const FSv = filtered().filter((i) => D[i].value != null);
  const mkV = L.filter((i) => D[i].value != null);
  const base = lp === 'all' ? allV : FSv;
  const withV = [...new Set([...base, ...mkV])];
  const R = {};
  [...allV, ...mkV].forEach((i) => (R[i] = rendX(i)));
  const mv = median(base.map((i) => D[i].value)),
    mr = median(base.map((i) => R[i]));
  const cv = costV(S.cost);
  const keys = null;
  const sc = scatterSVG(lp === 'cand' ? mkV : withV, R, mv, mr, {
    w: 1000,
    h: 460,
    labels: true,
    shown: new Set(),
    all: lp === 'cand' ? withV : null,
  })
    .replace(/ class="pt" data-i="\d+"/g, '')
    .replace(/ style="cursor:pointer"/g, '');
  const css = `body{font-family:Inter,Arial,sans-serif;color:#18212B;max-width:1100px;margin:0 auto;padding:24px;background:#fff}h1{font-size:26px;margin:6px 0}p{color:#4A5560;font-size:14px}.hd{background:#1F5D42;color:#fff;padding:12px 18px;border-radius:8px;display:flex;justify-content:space-between;font-size:13px}table{width:100%;border-collapse:collapse;font-size:14px;margin-top:10px}th{text-align:left;font-size:11px;text-transform:uppercase;color:#7A8591;border-bottom:2px solid #E3E8ED;padding:6px}td{padding:8px 6px;border-bottom:1px solid #EEF1F4}.c{text-align:center}.r{text-align:right}.cards{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:18px}.cd{border:1px solid #E3E8ED;border-top:4px solid #2547A8;border-radius:10px;padding:12px 14px;break-inside:avoid;overflow-wrap:anywhere}.mr{display:flex;justify-content:space-between;font-size:12px;margin-top:7px}.bw{position:relative;height:8px;background:#EEF1F4;border-radius:4px;margin-top:3px}.bf{height:8px;border-radius:4px}.mid{position:absolute;top:-3px;width:2px;height:14px;background:#93A0AC}.why{margin-top:10px;background:#EEF5F0;border-left:3px solid #1F5D42;padding:8px 10px;font-size:13px;text-align:justify}.why b{display:block;font-size:10.5px;text-transform:uppercase;letter-spacing:.07em;color:#1F5D42;margin-bottom:3px}.nr1{margin-bottom:2px}.pts{display:flex;flex-wrap:wrap;gap:2px 16px}.pt2{display:flex;gap:4px;align-items:baseline;white-space:nowrap}.pt2 b{font-size:inherit;letter-spacing:0;margin:0}.ob .pt2 i,.why .pt2 i{margin:0}.ob .forte i,.ob .forte b,.why .forte i,.why .forte b{color:#1F7A4D}.ob .fraco i,.ob .fraco b,.why .fraco i,.why .fraco b{color:#B4442E}.falta{font-style:normal;font-weight:700;color:#B4442E}.why i{font-style:normal;font-weight:700;color:#1F5D42;margin-right:4px}.ft{margin-top:18px;font-size:12px;color:#66727E;border-top:1px solid #E3E8ED;padding-top:10px}.sum{display:grid;grid-template-columns:repeat(auto-fill,minmax(480px,1fr));gap:12px;margin:16px 0 6px}.sc{border:1px solid #E3E8ED;border-radius:14px;padding:12px 14px;break-inside:avoid}.sc .t{display:flex;gap:10px;align-items:flex-start}.av{width:38px;height:38px;border-radius:50%;background:linear-gradient(145deg,#2E56C4,#1F3F9A);color:#fff;font-weight:800;font-size:13px;display:grid;place-items:center;flex:none}.nm{font-size:16px;font-weight:800;white-space:nowrap}.w{display:inline-block;margin-left:6px;font-size:10px;font-weight:700;color:#B4442E;background:#FCE8E3;border:1px solid #F6CFC5;border-radius:20px;padding:1px 7px;vertical-align:2px}.sub{font-size:12px;color:#66727E}.nums{margin-left:auto;display:flex;gap:14px;text-align:right}.nums b{display:block;font-size:19px;white-space:nowrap}.nums small{font-size:9.5px;letter-spacing:.06em;text-transform:uppercase;color:#8A949D}.ob{margin-top:9px;font-size:12.5px;background:#F6F8F7;border-left:3px solid #CFE3D7;border-radius:7px;padding:6px 9px;color:#3A4752}.ob i{font-style:normal;font-weight:700;color:#1F5D42;margin-right:4px}h2{font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:#66727E;margin:22px 0 6px}svg text[fill="#7A8591"]{paint-order:stroke;stroke:#fff;stroke-width:3.5px}`;
  const sumc = (i) => {
    const r = D[i];
    const am = amostra(r.min);
    const rv = rend(i);
    return `<div class="sc"><div class="t"><div class="av">${ini(r.name)}</div><div><div class="nm">${esc(r.name)}${r.min < LIM.ref ? '<span class="w">abaixo de 900 min</span>' : r.min < LIM.razoavel ? '<span class="w">amostra curta</span>' : ''}</div><div class="sub">${esc(r.club)} · ${r.age} anos · pé ${footTxt(r.foot)}</div></div><div class="nums"><div><b style="color:${rv != null && rv >= 50 ? '#1F7A4D' : '#B4442E'}">${rv ?? '—'}</b><small>rendimento</small></div><div><b>${r.value == null ? '—' : fmt(r.value) + ' M€'}</b><small>valor</small></div></div></div><div class="ob">${notaHTML(i)}</div></div>`;
  };
  const card = (i) => {
    const r = D[i];
    const am = amostra(r.min);
    return `<div class="cd"><b style="font-size:17px">${esc(r.name)}</b><div style="font-size:12.5px;color:#66727E">${esc(r.club)} · ${r.age} anos · ${posTxt(i)} · pé ${footTxt(r.foot)}${r.height ? ' · ' + fmt(r.height / 100, 2) + ' m' : ''}</div><div style="display:flex;gap:30px;margin:8px 0"><div><b style="font-size:20px">${r.value == null ? '—' : fmt(r.value) + ' M€'}</b><div style="font-size:11px;color:#66727E">valor de mercado</div></div><div><b style="font-size:20px;color:#1F6B42">${rend(i)}</b><div style="font-size:11px;color:#66727E">rendimento</div></div><div><b style="font-size:20px;color:${am[1]}">${am[0]}</b><div style="font-size:11px;color:#66727E">amostra · ${fint(r.min)} min</div></div></div>${fichaKeys(
      i,
    )
      .map((k) => {
        const p = pct(i, k);
        return `<div class="mr"><span>${MET[k].label}</span><b>${p == null ? '—' : 'melhor que ' + mq(p) + '% dos ' + POSN[r.pos][1]}</b></div>${bar(p, meanPct(r.pos, k))}`;
      })
      .join(
        '',
      )}<div style="font-size:12px;margin-top:8px;color:#3B4651">${fint(r.mp)} jogos (${fint(r.starts)} a titular) · ${fint(r.gls)} golos · ${fint(r.ast)} assistências${comCartoes(i) ? ` · ${fint(r.crdy)} amarelos · ${fint(r.crdr)} vermelhos` : ''}</div>${adicionais(i).length ? `<div style="font-size:12px;margin-top:6px;color:#3B4651"><b>Informações adicionais:</b> ${adicionais(i).map((k) => `${minuscula(MET[k].label)}, melhor que ${mq(pct(i, k))}% dos ${POSN[r.pos][1]}`).join('; ')}</div>` : ''}<div class="why"><b>Observações</b>${notaHTML(i)}</div></div>`;
  };
  return `<!DOCTYPE html><html lang="pt"><head><meta charset="utf-8"><title>Lista curta · ${POSN[S.pos][0]}</title><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet"><style>${css}</style></head><body>
 <div class="hd"><b>Scouting · Lista curta</b><span>Preparada por Rui (analista de recrutamento) para a reunião com Carlos (diretor desportivo) · época 2024/25</span></div>
 <h1>Lista curta · ${POSN[S.pos][0]}</h1><p>${L.length} candidato${L.length > 1 ? 's' : ''}${mkV.length ? ' · ' + (mkV.length > 1 ? fmt(Math.min(...mkV.map((i) => D[i].value))) + ' – ' + fmt(Math.max(...mkV.map((i) => D[i].value))) : fmt(D[mkV[0]].value)) + ' M€' : ''}. <b>Como se chegou aqui:</b> ${grupo()} com ≥ ${fint(S.minMin)} min${cv === Infinity ? '' : ' e ≤ ' + fmt(cv, cv < 10 ? 1 : 0) + ' M€'} · rendimento = ${rendDesc(S.pos)}${
   ' (' +
   actK(S.pos)
     .map((k) => MET[k].label.toLowerCase() + ' ' + fmt(quota(S.pos, k), 0) + '%')
     .join(', ') +
   ')'
 }. Filtros guardados em ${dataEnv()}.</p>${S.pos === 'GK' ? `<p><b>${AVGK}</b></p>` : ''}
 <div class="sum">${L.map(sumc).join('')}</div>
 <h2>Rendimento × custo</h2>${sc}
 <h2>Fichas dos candidatos</h2>
 <div class="cards">${L.map(card).join('')}</div>
 <div class="ft">O valor de mercado é uma estimativa da Transfermarkt e não inclui salários nem comissões. Estatísticas de uma só época (2024/25), FBref. «Melhor que X%» compara com os ${POSN[S.pos][1]} analisados; o traço cinzento marca a média da posição. A ordem da lista não indica preferência.</div></body></html>`;
}

async function doExport() {
  const html = comCopia(exportHTML);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  a.download = `lista_curta_${POSN[S.pos][1].replace(/[^a-zé]/gi, '_')}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  toast('Lista exportada.');
}
