/* HTML do separador. Está num ficheiro .js para a página abrir com duplo clique: o navegador não deixa juntar ficheiros .html soltos sem um servidor. */
document.getElementById('separadores').insertAdjacentHTML(
  'beforeend',
  `
<section class="view" id="v-lista"><div class="page" id="listPage"></div></section>
`,
);
