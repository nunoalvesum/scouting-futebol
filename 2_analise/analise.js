/* Separador Análise: escolhe os jogadores e entrega-os às vistas V4, V5, V6 e V7 */
/* A Análise segue os marcados: sem nenhum marcado, ou com mais de dois e sem o par escolhido, mostra um pedido em vez dos jogadores */
function pedido() {
  if (!S.pos) return 'Escolha primeiro a posição, nos filtros da Exploração.';
  const n = [...S.marked].filter((i) => D[i].pos === S.pos).length;
  if (!n) return 'Ainda não há jogadores marcados. Na Exploração, marque um ou dois para analisar.';
  const [a] = S.ana;
  if (n > 2 && (a == null || D[a].pos !== S.pos)) return 'Escolha só dois jogadores para analisar. Na Exploração, deixe marcados um ou dois.';
  return '';
}
function renderAnalise() {
  ANIM.redesenha(desenhaAnalise);
}
function desenhaAnalise() {
  const falta = pedido();
  document.querySelector('.ini').textContent = falta;
  if (falta) document.body.classList.add('sempos');
  else if (!semPos()) renderVistas();
  chkScr();
}
function renderVistas() {
  const [a, b] = anaPair();
  if (a == null) {
    $('aCards').innerHTML = '<div class="empty card">Sem jogadores nesta posição.</div>';
    return;
  }
  for (const i of [a, b]) if (i != null && !fic(i).visto) setFic(i, { visto: true });
  const keys = radarKeys(a);
  const P = pool(S.pos);
  $('aTitle').textContent = `Análise · ${D[a].name}${b != null ? ' e ' + D[b].name : ''}`;
  document.querySelectorAll('#refSeg button').forEach((x) => x.classList.toggle('on', +x.dataset.r === S.ref));
  const va = keys.map((k) => pct(a, k)),
    vb = b != null ? keys.map((k) => pct(b, k)) : null,
    mean = keys.map((k) => meanPct(S.pos, k));
  renderV4({ a, b, P });
  renderV5({ a, b, keys, va, vb, mean });
  renderV6({ a, b, keys, va, vb });
  renderV7({ a });
  requestAnimationFrame(fitRadar);
}
function ligarAnalise() {
  ligarV4();
  ligarV5();
  ligarV7();
}
window.addEventListener('resize', () => requestAnimationFrame(fitRadar));
arrancar({
  moldes: ['V4_jogadores/V4_cartao.html', 'V4_jogadores/V4_sem_comparacao.html'],
  ligar: ligarAnalise,
  mostrar: () => {
    renderAnalise();
    ANIM.entram('.ini, .apg > .hd, .grid3 .card');
  },
});
