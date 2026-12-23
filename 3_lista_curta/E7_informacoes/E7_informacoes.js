/* E7 · Informações adicionais (cartões) */
const htmlE7 = (r) =>
  molde('E7_informacoes/E7_informacoes.html', {
    amarelos: fint(r.crdy),
    vermelhos: fint(r.crdr),
  });
