/* Gráfico de radar, usado na V5 e na E4 */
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
    s += `<polygon points="${poly(mean)}" fill="#F3B562" fill-opacity=".18" stroke="#F3B562" stroke-width="1.6" stroke-dasharray="6 4"/>`;
  for (const [vals, c] of series) {
    s += `<polygon points="${poly(vals)}" fill="${c}" fill-opacity=".15" stroke="${c}" stroke-width="2.5"/>`;
    vals.forEach((v, i) => {
      if (v == null) return;
      const [x, y] = pt(i, v);
      s += `<circle cx="${x}" cy="${y}" r="4.5" fill="${c}" stroke="#fff" stroke-width="1.5"/>`;
    });
  }
  keys.forEach((k, i) => {
    const [x, y] = pt(i, 116);
    const c = Math.cos(ang[i]);
    const a = Math.abs(c) < 0.2 ? 'middle' : c > 0 ? 'start' : 'end';
    const ty = Math.abs(c) < 0.2 ? (Math.sin(ang[i]) < 0 ? -6 : 10) : 0;
    const L0 = nar ? short(k) : MET[k].label;
    let ls = [L0];
    if (L0.length > 20) {
      const ws = L0.split(' ');
      let c = '';
      ls = [];
      for (const w of ws) {
        if (c && (c + ' ' + w).length > 18 && ls.length < 2) {
          ls.push(c);
          c = w;
        } else c = c ? c + ' ' + w : w;
      }
      ls.push(c);
    }
    const xx = x.toFixed(1);
    const lab = ls.map((t, j) => `<tspan x="${xx}" dy="${j ? 14 : ty - (ls.length - 1) * 7}">${esc(t)}</tspan>`).join('');
    s += `<text x="${x}" y="${y + 4}" text-anchor="${a}" font-size="12.5" font-weight="600" fill="#3B4651">${lab}</text>`;
  });
  return s + '</svg>';
}
