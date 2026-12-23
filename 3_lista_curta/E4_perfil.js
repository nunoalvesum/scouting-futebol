/* E4 · Perfil face à média da posição (radar) */
const htmlE4 = (r) =>
  `<div class="box" style="display:flex;flex-direction:column;min-height:0"><div class="bt"><em class="vt">E4</em>Perfil face à média da posição</div><div id="dRadar"></div><div class="rlg"><span><i style="background:#2547A8"></i>${esc(r.name)}</span><span><i style="background:#F3B562;opacity:.6"></i>Média da posição</span></div></div>`;
function fitDR() {
  const el = $('dRadar');
  if (!el || !S._dr) return;
  const w = el.clientWidth,
    h = el.clientHeight;
  if (!w || !h) return;
  const [k, se, m] = S._dr;
  el.innerHTML = radarSVG(k, se, m, w, h);
}
