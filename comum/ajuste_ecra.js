/* Ajuste ao tamanho do ecrã e ao telemóvel */
function chkScr() {
  const h = document.documentElement;
  h.classList.remove('noscr');
  if (MOB()) return;
  requestAnimationFrame(() => {
    if (h.scrollHeight - innerHeight <= 12) h.classList.add('noscr');
  });
}
let Z = 1;
const MOB = () => window.innerWidth < 820;
function fit() {
  const m = MOB();
  document.documentElement.classList.toggle('mob', m);
  Z = m ? 1 : Math.max(0.55, Math.min(1, window.innerWidth / 1640));
  document.documentElement.style.zoom = Z;
  document.documentElement.style.setProperty('--z', Z);
}
window.addEventListener('resize', () => {
  fit();
  chkScr();
  clearTimeout(fit.t);
  fit.t = setTimeout(() => {
    if ((location.hash || '#exploracao') === '#exploracao' && D.length) renderExplore();
  }, 150);
});
fit();
