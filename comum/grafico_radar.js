/* Gráfico de radar, usado na V5 e na E4 */
/* Parte um nome em linhas com, no máximo, este número de letras (sem partir palavras) */
function emLinhas(texto, max) {
  const ls = [];
  for (const w of texto.split(' ')) {
    const u = ls.length - 1;
    if (u >= 0 && (ls[u] + ' ' + w).length <= max) ls[u] += ' ' + w;
    else ls.push(w);
  }
  return ls;
}
function radarSVG(keys, series, mean, W = 600, H = 500) {
  const cx = W / 2,
    cy = H / 2,
    nar = W < 560,
    R = Math.max(40, Math.min(W / 2 - (nar ? 72 : 150), (H / 2 - 20) / 1.16)),
    n = keys.length;
  const ang = keys.map((_, i) => -Math.PI / 2 + (i * 2 * Math.PI) / n);
  const pt = (i, v) => [cx + ((R * v) / 100) * Math.cos(ang[i]), cy + ((R * v) / 100) * Math.sin(ang[i])];
  const poly = (vals) =>
    vals
      .map((v, i) =>
        pt(i, v ?? 0)
          .map((x) => x.toFixed(1))
          .join(','),
      )
      .join(' ');
  let s = `<svg width="100%" viewBox="0 0 ${W} ${H}" style="max-width:${W}px;margin:0 auto;display:block">`;
  for (const g of [25, 50, 75, 100]) s += `<polygon points="${poly(keys.map(() => g))}" fill="none" stroke="#E3E8ED"/>`;
  keys.forEach((_, i) => {
    const [x, y] = pt(i, 100);
    s += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#E3E8ED"/>`;
  });
  [25, 50, 75, 100].forEach((g) => {
    const [x, y] = pt(0, g);
    s += `<text x="${x + 5}" y="${y + 4}" font-size="10" fill="#9AA5B1">${g}</text>`;
  });
  if (mean)
    s += `<polygon points="${poly(mean)}" fill="#6B7680" fill-opacity=".18" stroke="#6B7680" stroke-width="1.6" stroke-dasharray="6 4"/>`;
  // além da cor, o primeiro jogador tem pontos redondos e o segundo quadrados, para quem não distingue as cores
  series.forEach(([vals, c], j) => {
    s += `<polygon points="${poly(vals)}" fill="${c}" fill-opacity=".15" stroke="${c}" stroke-width="2.5"/>`;
    vals.forEach((v, i) => {
      if (v == null) return;
      const [x, y] = pt(i, v);
      s += j
        ? `<rect x="${x - 4.5}" y="${y - 4.5}" width="9" height="9" fill="${c}" stroke="#fff" stroke-width="1.5"/>`
        : `<circle cx="${x}" cy="${y}" r="4.5" fill="${c}" stroke="#fff" stroke-width="1.5"/>`;
    });
  });
  keys.forEach((k, i) => {
    const [x, y] = pt(i, 116);
    const c = Math.cos(ang[i]);
    const a = Math.abs(c) < 0.2 ? 'middle' : c > 0 ? 'start' : 'end';
    const ty = Math.abs(c) < 0.2 ? (Math.sin(ang[i]) < 0 ? -6 : 10) : 0;
    const L0 = nar ? short(k) : MET[k].label;
    // o nome tem de caber entre o eixo e a margem: 7,3 é a largura aproximada de uma letra
    const espaco = a === 'middle' ? 2 * Math.min(x, W - x) : a === 'start' ? W - x : x;
    const cabem = Math.floor((espaco - 4) / 7.3);
    const ls = L0.length > 20 || L0.length > cabem ? emLinhas(L0, Math.min(a === 'middle' ? 26 : 18, cabem)) : [L0];
    // se ainda assim passar da margem, empurra-se para dentro
    const larg = Math.max(...ls.map((t) => t.length)) * 7.3;
    const px = a === 'start' ? Math.min(x, W - larg) : a === 'end' ? Math.max(x, larg) : x;
    const alto = y + 4 + ty - (ls.length - 1) * 7;
    const py = Math.max(12, Math.min(alto, H - 5 - (ls.length - 1) * 14));
    const lab = ls.map((t, j) => `<tspan x="${px.toFixed(1)}" dy="${j ? 14 : 0}">${esc(t)}</tspan>`).join('');
    s += `<text x="${px}" y="${py}" text-anchor="${a}" font-size="12.5" font-weight="600" fill="#3B4651">${lab}</text>`;
  });
  return s + '</svg>';
}
