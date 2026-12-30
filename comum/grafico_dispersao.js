/* Gráfico de dispersão rendimento × custo, usado na V2 e na E2. Na V2 os eixos também podem ser métricas (o.exX e o.exY) */
function scatterSVG(pts, R, mv, mr, o) {
  const W = o.w,
    H = o.h,
    L = 52,
    Rr = 14,
    T = 10,
    B = 48;
  // o que explica o eixo vai em pequeno, a seguir ao nome
  const nota = (x) => `<tspan font-size="10.5" font-weight="400" fill="#7A8591">(${x})</tspan>`;
  const vx = (i) => (o.exX ? D[i][o.exX] : D[i].value),
    vy = (i) => (o.exY ? D[i][o.exY] : (R[i] ?? 0));
  const lin = (f) => {
    const v = (o.all || pts).map(f),
      a = Math.min(...v),
      b = Math.max(...v),
      m = (b - a || 1) * 0.07;
    return [a >= 0 ? Math.max(0, a - m) : a - m, b + m];
  };
  const passos = ([a, b]) => {
    const r = (b - a) / 5,
      p = 10 ** Math.floor(Math.log10(r)),
      q = [1, 2, 5, 10].map((n) => n * p).find((n) => n >= r - 1e-9),
      t = [];
    for (let k = Math.ceil(a / q); k * q <= b + 1e-9; k++) t.push(k * q);
    return [t, Math.max(0, -Math.floor(Math.log10(q) + 1e-9))];
  };
  const ax = o.exX && pts.length ? lin(vx) : null,
    ay = o.exY && pts.length ? lin(vy) : null;
  const vals = (o.all || pts).map((i) => D[i].value ?? 1);
  const vmin = Math.max(0.05, Math.min(...vals, 1)),
    vmax = Math.max(...vals, 2);
  const x0 = Math.log10(vmin * 0.8),
    x1 = Math.log10(vmax * 1.25);
  const X = (v) => ax ? L + ((v - ax[0]) / (ax[1] - ax[0])) * (W - L - Rr) : L + ((Math.log10(v) - x0) / (x1 - x0)) * (W - L - Rr);
  const Y = (r) => ay ? T + (1 - (r - ay[0]) / (ay[1] - ay[0])) * (H - T - B) : T + (1 - r / 100) * (H - T - B);
  let s = `<svg width="100%" viewBox="0 0 ${W} ${H}" style="max-width:${W}px">`;
  if (!pts.length)
    return (
      s +
      `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="#7A8591" font-size="13">Nenhum jogador com valor nestes filtros</text></svg>`
    );
  const med = mv != null; // com jogadores de várias posições não há medianas nem zona verde
  const base = !o.exX && !o.exY; // a zona verde só faz sentido em rendimento × custo
  if (med && base) s += `<rect class="zona" x="${L}" y="${T}" width="${X(mv) - L}" height="${Y(mr) - T}" fill="#E8F4EC" rx="6"/>`;
  if (ax) {
    const [t, c] = passos(ax);
    t.forEach((v) => (s += `<line x1="${X(v)}" x2="${X(v)}" y1="${T}" y2="${H - B}" stroke="#EEF1F4"/><text x="${X(v)}" y="${H - B + 16}" text-anchor="middle" font-size="10.5" fill="#7A8591">${fmt(v, c)}</text>`));
  } else [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200]
    .filter((t) => t >= vmin * 0.8 && t <= vmax * 1.25)
    .forEach((t) => {
      s += `<line x1="${X(t)}" x2="${X(t)}" y1="${T}" y2="${H - B}" stroke="#EEF1F4"/><text x="${Math.min(X(t), W - 20)}" y="${H - B + 16}" text-anchor="middle" font-size="10.5" fill="#7A8591">${fmt(t, t < 1 ? 1 : 0)} M€</text>`;
    });
  const [ty, cy0] = ay ? passos(ay) : [[20, 40, 60, 80], 0];
  ty.forEach((t) => {
    s += `<line x1="${L}" x2="${W - Rr}" y1="${Y(t)}" y2="${Y(t)}" stroke="#EEF1F4"/><text x="${L - 7}" y="${Y(t) + 4}" text-anchor="end" font-size="10.5" fill="#7A8591">${fmt(t, cy0)}</text>`;
  });
  if (med) s += `<line class="medx" x1="${X(mv)}" x2="${X(mv)}" y1="${T}" y2="${H - B}" stroke="#93A0AC" stroke-dasharray="4 4"/><line class="medy" x1="${L}" x2="${W - Rr}" y1="${Y(mr)}" y2="${Y(mr)}" stroke="#93A0AC" stroke-dasharray="4 4"/>`;
  if (med) s += `<text class="medy" x="${L + 6}" y="${Y(mr) + 14}" font-size="10" fill="#7A8591">${o.exY ? 'mediana' : 'mediana do rendimento'}</text><text class="medx" x="${X(mv) + 5}" y="${H - B - 6}" font-size="10" fill="#7A8591">${o.exX ? 'mediana' : 'mediana do custo'}</text>`;
  s += `<text x="${(L + W - Rr) / 2}" y="${H - 8}" text-anchor="middle" font-size="12" font-weight="700" fill="#3B4651">${o.exX ? esc(MET[o.exX].label) + ' ' + nota(MET[o.exX].rate ? '%' : 'por 90 min') : 'Valor de mercado ' + nota('escala logarítmica')}</text><text transform="translate(14 ${(T + H - B) / 2}) rotate(-90)" text-anchor="middle" font-size="12" font-weight="700" fill="#3B4651">${o.exY ? esc(MET[o.exY].label) + ' ' + nota(MET[o.exY].rate ? '%' : 'por 90 min') : 'Rendimento ' + nota(o.eixo || (o.curto ? '0 a 100' : 'média ponderada dos percentis'))}</text>`;
  if (med && base) s += `<text x="${L + 8}" y="${T + 17}" font-size="11.5" font-weight="700" fill="#24734A">★ Rendimento alto · custo baixo</text>`;
  const order = [...pts].sort((a, b) => (S.marked.has(a) ? 1 : 0) - (S.marked.has(b) ? 1 : 0));
  for (const i of order) {
    const x = X(vx(i)),
      y = Y(vy(i)),
      mk = S.marked.has(i);
    const hl = o.hl && o.hl.has(i);
    const inT = o.shown ? o.shown.has(i) : true;
    if (hl) s += `<circle class="anel" data-i="${i}" cx="${x}" cy="${y}" r="13" fill="none" stroke="#F5C518" stroke-width="3.5"/>`;
    if (o.interactive && S.sel === i)
      s += `<circle class="anel" data-i="${i}" cx="${x}" cy="${y}" r="13" fill="#2547A8" fill-opacity=".12" stroke="#2547A8" stroke-width="2"/>`;
    s += `<circle class="pt" data-i="${i}" cx="${x}" cy="${y}" r="${mk ? 7 : 5}" fill="${mk ? '#2547A8' : inT ? '#59636E' : '#C9D0D8'}" stroke="#fff" stroke-width="${mk ? 2 : 1.2}" style="cursor:pointer"/>`;
  }
  if (o.labels !== false) {
    const P = pts.map((i) => ({ i, x: X(vx(i)), y: Y(vy(i)), mk: S.marked.has(i) }));
    const M = P.filter((p) => p.mk).sort((a, b) => a.y - b.y);
    const placed = [];
    const h = 19;
    const ov = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    for (const p of M) {
      const n = D[p.i].name.split(' ').slice(-1)[0];
      const w = n.length * 6.4 + 16;
      const C = [
        [-w / 2, -33],
        [-w / 2, 15],
        [13, -h / 2],
        [-w - 13, -h / 2],
        [9, -31],
        [-w - 9, -31],
        [9, 13],
        [-w - 9, 13],
        [-w / 2, -56],
        [-w / 2, 38],
        [16, -48],
        [-w - 16, -48],
      ];
      let best = null,
        bs = 1e9;
      const tenta = ([dx, dy], k) => {
        const r = { x: p.x + dx, y: p.y + dy, w, h };
        let sc = k * 2;
        if (r.x < L || r.x + w > W - Rr || r.y < T || r.y + h > H - B) sc += 5000;
        placed.forEach((q) => {
          if (ov({ x: r.x - 3, y: r.y - 3, w: w + 6, h: h + 6 }, q)) sc += 2000;
        });
        P.forEach((q) => {
          const R2 = q.mk ? (q === p ? 14 : 12) : 6;
          if (q.x > r.x - R2 && q.x < r.x + w + R2 && q.y > r.y - R2 && q.y < r.y + h + R2) sc += q.mk ? 900 : 25;
        });
        if (sc < bs) {
          bs = sc;
          best = r;
        }
      };
      C.forEach(tenta);
      // com muitos candidatos quase no mesmo ponto, procura mais longe para os nomes não se taparem
      if (bs >= 2000)
        [0, 24, -24, 48, -48, 72, -72].flatMap((d) => [[44, d - h / 2], [-w - 44, d - h / 2]]).forEach((c, k) => tenta(c, 12 + k));
      placed.push(best);
      const cx = Math.max(best.x, Math.min(p.x, best.x + w)),
        cy = Math.max(best.y, Math.min(p.y, best.y + h));
      const d = Math.hypot(cx - p.x, cy - p.y);
      if (d > 16) s += `<line x1="${p.x}" y1="${p.y}" x2="${cx}" y2="${cy}" stroke="#2547A8" stroke-width="1.2" opacity=".55"/>`;
      s += `<g class="lbl"><rect x="${best.x}" y="${best.y}" width="${w}" height="${h}" rx="9.5" fill="#2547A8" stroke="#fff" stroke-width="1.5"/><text x="${best.x + w / 2}" y="${best.y + 13}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">${esc(n)}</text></g>`;
    }
  }
  return s + '</svg>';
}
