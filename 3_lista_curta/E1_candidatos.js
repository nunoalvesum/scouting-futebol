/* E1 · Candidatos: a lista enviada pelo Rui e a respetiva ordenação */
function listIdx() {
  const m = [...S.marked].filter((i) => D[i] && D[i].pos === S.pos);
  const k =
    ([key, dir]) =>
    (i) =>
      key === 'rend' ? rendX(i) : key === 'value' ? D[i].value : key === 'age' ? D[i].age : D[i].min;
  const f1 = k(S.o1),
    f2 = k(S.o2);
  return m.sort((a, b) => {
    const c = (x, y, d) => (x == null ? 1 : y == null ? -1 : (x < y ? -1 : x > y ? 1 : 0) * d);
    return c(f1(a), f1(b), S.o1[1]) || (S.o2on ? c(f2(a), f2(b), S.o2[1]) : 0);
  });
}
const htmlE1 = (
  L,
) => `<section class="card lcards"><div class="bt btc"><em class="vt">E1</em>Candidatos <span class="cnt">${L.length}</span></div><div class="lcl">
 ${L.map((i) => {
   const r = D[i];
   const am = amostra(r.min);
   const fi = footImg(r.foot);
   const on = S.open.has(i);
   const rv = rend(i);
   return `<div class="lc ${on ? 'on' : ''}" data-open="${i}"><div class="lcl1"><div class="av m">${ini(r.name)}</div>${fi ? `<img class="lft" src="${fi}" alt="Pé ${footTxt(r.foot)}" title="Pé ${footTxt(r.foot)}">` : ''}</div>
 <div class="lcb"><div class="lct"><div class="lct1"><div class="lnm"><span class="lnn">${esc(r.name)}</span>${r.min < LIM.ref ? '<span class="lwarn">abaixo de 900 min</span>' : r.min < LIM.razoavel ? '<span class="lwarn">amostra curta</span>' : ''}</div><div class="lcb2">${esc(r.club)} · ${r.age} anos</div></div>
 <div class="lnums"><div><b style="color:${rv != null && rv >= 50 ? '#1F7A4D' : '#B4442E'}">${rv ?? '—'}</b><small>rendimento</small></div><div><b>${r.value == null ? '—' : fmt(r.value) + ' M€'}</b><small>valor</small></div></div></div>
 <div class="lobs"><span>${notaHTML(i)}</span></div></div>
 <div class="lic"><button class="ib lde" data-det="${i}" title="Ver em detalhe"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg></button><button class="ib x2" data-unmark="${i}" title="Tirar da lista">×</button></div></div>`;
 }).join('')}
 </div></section>`;
