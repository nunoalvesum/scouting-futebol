/* HTML do separador. Está num ficheiro .js para a página abrir com duplo clique: o navegador não deixa juntar ficheiros .html soltos sem um servidor. */
document.getElementById('separadores').insertAdjacentHTML(
  'beforeend',
  `
<section class="view" id="v-analise"><div class="page apg"><div class="card empty ini">Escolha primeiro a posição, nos filtros da Exploração.</div>
<div class="hd"><div><h1 id="aTitle">Análise</h1><p id="aSub"></p></div><div class="ord"><span>Referência</span><div class="seg" id="refSeg"><button data-r="1" class="on">Média da posição</button><button data-r="0">Nenhuma</button></div></div></div>
<div class="pcs" id="aCards"></div>
<div class="grid3">
<section class="card"><div class="ch"><h2><em>V5</em>Perfil em percentis</h2><span class="s">ordem dos eixos fixa · escala 0–100</span></div>
<div id="radar"></div><div class="rlg" id="rlg"></div>

<div class="mets" id="aMets"></div><button class="addb" id="aAdd">+ Adicionar métrica</button><select class="addsel" id="aAddSel" style="display:none;border:1px solid #D9DFE5;max-width:320px"></select></section>
<div class="rcol">
<section class="card" style="flex:none"><div class="ch"><h2><em>V6</em>Valores e percentis</h2><span class="s">percentil (grande) · valor por 90 min · a soma dá o mesmo peso a todas</span></div><table id="aTab"></table>
</section>
<section class="card" style="flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column"><div class="ch"><h2><em>V7</em><span id="simT">Semelhantes</span></h2><span class="s">perfil em todas as métricas, face a ≥ 900 min · clique para comparar</span></div><div id="sim" style="flex:1;min-height:0;overflow-y:auto"></div></section>
</div></div></div></section>
`,
);
