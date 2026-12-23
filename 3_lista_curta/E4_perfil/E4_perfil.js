/* E4 · Perfil face à média da posição (radar) */
const htmlE4 = (i, r) =>
  molde('E4_perfil/E4_perfil.html', {
    nome: esc(r.name),
    aviso: analisado(i)
      ? ''
      : '<div class="warn e4a">Métricas por escolher: o jogador não passou pela Análise, por isso aparecem as dos filtros.</div>',
  });
function fitDR() {
  const el = $('dRadar');
  if (!el || !S._dr) return;
  const w = el.clientWidth,
    h = el.clientHeight;
  if (!w || !h) return;
  const [k, se, m] = S._dr;
  el.innerHTML = radarSVG(k, se, m, w, h);
}
