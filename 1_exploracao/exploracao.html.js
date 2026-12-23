/* HTML do separador. Está num ficheiro .js para a página abrir com duplo clique: o navegador não deixa juntar ficheiros .html soltos sem um servidor. */
document.getElementById('separadores').insertAdjacentHTML(
  'beforeend',
  `
<section class="view" id="v-exploracao"><div class="wrap">
<aside class="side"><h3><div><em class="vt">V1</em>Filtros</div><button class="sdx" id="sdX" title="Fechar">×</button></h3>
<div class="f"><div class="fr"><span>Posição</span></div><select id="fPos"><option value="">Escolher posição…</option><option value="DF">Defesa</option><option value="MF">Médio</option><option value="FW">Avançado</option><option value="GK">Guarda-redes</option></select></div>
<div class="f" id="fFuncB"><div class="fr"><span>Função</span></div><select id="fFunc"></select><small id="fFuncN"></small></div>
<div class="f"><div class="fr"><span>Minutos mínimos</span><em id="lMin"></em></div><input type="range" id="fMin" min="0" max="2500" step="50"></div>
<div class="f"><div class="fr"><span>Custo máximo</span><em id="lCost"></em></div><input type="range" id="fCost" min="0" max="100" step="1"><small>valor de mercado (Transfermarkt)</small></div>
<div class="f"><div class="fr"><span>Mostrar</span><span class="qk" id="qk"><button data-n="3">Top 3</button><button data-n="10">Top 10</button><button data-n="all">Todos</button></span></div>
<div class="stp"><button id="nMinus">−</button><input id="nVal" type="text" inputmode="numeric"><button id="nPlus">+</button></div></div>
<div class="f" id="eOrd"></div>
<h3 style="margin-top:18px">Métricas da posição <span id="nAct"></span></h3>
<div id="metList"></div>
<button class="addm" id="addM">+ Adicionar métrica</button><select class="addsel" id="addSel"></select><div class="rps"><button class="addm rp" id="limparM">Limpar métricas</button><button class="addm rp" id="limpar">Limpar critérios</button></div>
</aside>
<main class="main"><div class="fback" id="fBack"></div>
<div class="card empty ini"><p>Escolha a posição e as métricas para ver os jogadores.</p><button class="fbtn" id="fBtn0">Abrir filtros</button></div>
<div class="kpis" id="kpis"></div>
<div class="ctx" id="ctx"></div>
<div class="row2">
<div class="lcol"><section class="card" style="flex:1"><div class="ch"><h2><em>V3</em>Tabela de trabalho</h2><span class="s" id="tInfo"></span></div>
<div class="tscroll"><table id="tWork"></table></div>
<div class="warn" id="gkW" style="display:none">A ordem dos guarda-redes é pouco fiável: a maior parte do peso está em métricas pouco fiáveis numa só época. Leia os percentis de cada métrica.</div><div class="legend"><span>Percentil 0<span class="grad"></span>100</span><span>Célula: percentil (grande) e valor por 90 min</span></div>
<div class="btns"><button class="b1" id="goAna">Analisar 2 marcados</button><button class="b2" id="goList">Ver a lista curta →</button></div></section><section class="card" id="xCard" style="display:none"><div class="ch"><h2 style="font-size:14px">Marcados fora desta vista</h2><span class="s">desmarque na caixa para os tirar da lista</span></div><table id="tX"></table></section></div>
<section class="card" id="scCard"><div class="ch" style="align-items:flex-start"><div><h2><em>V2</em>Rendimento × custo</h2><div class="s" id="sInfo"></div></div><div id="selCard"></div></div>
<div id="scatter"></div>
<div class="sleg"><span><i style="background:var(--navy)"></i>Marcados</span><span><i style="background:#59636E"></i>Na tabela</span><span><i style="background:#C9D0D8"></i>Restantes filtrados</span><span><i style="border:2px solid var(--navy)"></i>Selecionado</span></div>
<div class="warn" id="noVal"></div></section>
</div>

</main></div></section>
`,
);
