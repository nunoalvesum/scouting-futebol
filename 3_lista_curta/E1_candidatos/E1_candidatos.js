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
const htmlE1 = (L) => molde('E1_candidatos/E1_candidatos.html', { numero: L.length, linhas: linhasE1(L) });
/* Todas as listas juntas, com um título por posição */
const htmlE1Todas = (grupos) =>
  molde('E1_candidatos/E1_candidatos.html', {
    numero: grupos.reduce((n, [, L]) => n + L.length, 0),
    linhas: grupos.map(([p, L]) => `<div class="lpos">${plural(p)}</div>${emPosicao(p, () => linhasE1(L))}`).join(''),
  });
const linhasE1 = (L) =>
  L.map((i) => {
      const r = D[i];
      const am = amostra(r.min);
      const fi = footImg(r.foot);
      const on = S.open.has(i);
      const rv = rend(i);
      return molde('E1_candidatos/E1_linha.html', {
        aberto: on ? 'on' : '',
        i,
        iniciais: ini(r.name),
        pe: fi ? `<img class="lft" src="${fi}" alt="Pé ${footTxt(r.foot)}" title="Pé ${footTxt(r.foot)}">` : '',
        nome: esc(r.name),
        aviso:
          r.min < LIM.ref
            ? '<span class="lwarn">abaixo de 900 min</span>'
            : r.min < LIM.razoavel
              ? '<span class="lwarn">amostra curta</span>'
              : '',
        clube: esc(r.club),
        idade: r.age,
        cor: rv != null && rv >= 50 ? '#1F7A4D' : '#B4442E',
        rendimento: rv ?? '—',
        valor: r.value == null ? '—' : fmt(r.value) + ' M€',
        nota: notaHTML(i),
      });
    }).join('');
