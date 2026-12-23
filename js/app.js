const IMG={R:"img/pe_direito.png",L:"img/pe_esquerdo.png",B:"img/pes_ambos.png"};
/* As métricas, as famílias e os pesos vêm dos CSV da análise (ver scripts/preparar_dados.py) */
const MET={},CAT={};
const DEF={DF:['Tkl+Int','Won','PrgP','Cmp%','Clr'],MF:['PrgP','Recov','KP','PrgC','Won','Int'],FW:['Gls','xG','SoT','KP','Succ','PrgR'],GK:['gk_Save%','gk_PSxG+/-','gk_CS%','gk_Stp%','gk_#OPA/90','gk_Cmp%_stats_keeper_adv']};
const POSN={DF:['Defesa','defesas'],MF:['Médio','médios'],FW:['Avançado','avançados'],GK:['Guarda-redes','guarda-redes']};
let D=[];const LIM={boa:1800,razoavel:1350,ref:900};
const LS={get(k,d){try{const v=localStorage.getItem('scouting2_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('scouting2_'+k,JSON.stringify(v))}catch(e){}}};
window.SC={get rendX(){return rendX},get pctE(){return pctE},get S(){return S},get D(){return D},get sem(){return semelhantes},get CAT(){return CAT},get quota(){return quota}}; // para os testes
const S={onlyNV:false,pos:null,func:'',minMin:900,cost:100,top:10,mets:{DF:[],MF:[],FW:[],GK:[]},marked:new Set(),
 env:LS.get('env',{}),fic:LS.get('fic',{}),sel:null,sort:{k:'rend',d:-1},sort2:null,ana:[null,null],ref:1,open:new Set(),detail:null,o1:['rend',-1],o2:['value',1],o2on:true};
/* Cada entrada começa sem escolhas. Só ficam guardadas as listas enviadas e as fichas dos jogadores. */
const save=()=>{LS.set('env',S.env);LS.set('fic',S.fic)};
const $=id=>document.getElementById(id);
const fmt=(x,d=1)=>x==null||isNaN(x)?'—':x.toLocaleString('pt-PT',{minimumFractionDigits:d,maximumFractionDigits:d});
const fint=x=>x==null?'—':Math.round(x).toLocaleString('pt-PT');
const costV=t=>t>=100?Infinity:Math.round(Math.pow(10,-0.7+t/100*3)*10)/10; // 0.2 .. 200
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function col(p){const a=[242,140,140],m=[255,255,255],b=[122,194,143];const t=p<50?p/50:(p-50)/50;const c=p<50?a.map((v,i)=>v+(m[i]-v)*t):m.map((v,i)=>v+(b[i]-v)*t);return '#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('')}
function bcol(p){let a,b,t;if(p>=50){a=[176,220,188];b=[60,160,95];t=(p-50)/50}else{a=[238,120,120];b=[245,175,170];t=p/50}return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')}
const ini=n=>n.split(' ').filter(Boolean).map(w=>w[0]).slice(0,2).join('').toUpperCase();
const amostra=m=>m>=LIM.boa?['Boa','#2C7A57']:m>=LIM.razoavel?['Razoável','#B7791F']:m>=LIM.ref?['Curta','#C0392B']:['Muito curta','#C0392B'];
const footImg=f=>f==='direito'?IMG.R:f==='esquerdo'?IMG.L:f==='ambos'?IMG.B:null;
const footTxt=f=>f||'—';
function toast(t){const e=$('toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',2600)}

/* ---------- pools e percentis ---------- */
const cache={};
function pool(pos,mm){mm=mm??S.minMin;const key=pos+'|'+mm;if(cache[key])return cache[key];
 const idx=D.map((r,i)=>i).filter(i=>D[i].pos===pos&&D[i].min>=mm);const sorted={},mean={};
 for(const{k}of CAT[pos]){const v=idx.map(i=>D[i][k]).filter(x=>x!=null&&!isNaN(x)).sort((a,b)=>a-b);sorted[k]=v;mean[k]=v.length?v.reduce((a,b)=>a+b,0)/v.length:null}
 const P={idx,sorted,mean,pct:{}};cache[key]=P;return P}
/* Percentil = % dos jogadores de referência que o jogador iguala ou supera (com a métrica virada quando menos é melhor). Sem arredondar. */
function pctX(P,k,x){if(x==null||isNaN(x))return null;const v=P.sorted[k];if(!v||!v.length)return null;const E=1e-6,inv=MET[k].inv,t=inv?x-E:x+E;let lo=0,hi=v.length;while(lo<hi){const m=(lo+hi)>>1;if(v[m]<=t)lo=m+1;else hi=m}
 return (inv?v.length-lo:lo)/v.length*100}
function pctE(i,k,mm){const r=D[i],P=pool(r.pos,mm);P.pct[k]=P.pct[k]||{};if(!(i in P.pct[k]))P.pct[k][i]=pctX(P,k,r[k]);return P.pct[k][i]}
const rd=x=>x==null?null:Math.round(x);
const pct=(i,k)=>rd(pctE(i,k));
const mq=p=>Math.min(99,p); // nas frases «melhor que X%», o primeiro da posição não pode ser melhor do que 100%
const meanPct=(pos,k)=>{const P=pool(pos);return rd(pctX(P,k,P.mean[k]))};
const actK=pos=>S.mets[pos].map(m=>m.k);
/* Rendimento = média ponderada dos percentis. As métricas sem valor ficam de fora e o peso delas reparte-se pelas outras. */
const WB={};const FNOME={0:'não conta',0.5:'metade',1:'normal',1.5:'1,5 vezes',2:'dobro',3:'triplo'};const FORD=[0,0.5,1,1.5,2,3];
/* Peso de uma métrica: o peso da família na posição (o do grupo) reparte-se pelas métricas ativas dessa família, na proporção dos pesos do grupo,
   e só depois se aplica a importância escolhida pelo Rui. Assim, ter mais métricas ativas numa família não aumenta o peso dela. */
const FB={};
function peso(pos,k){const at=S.mets[pos],m=at.find(x=>x.k===k),f=m?m.f??1:1;if(!f)return 0;const fam=MET[k].fam;let t=0;
 for(const x of at)if((x.f??1)>0&&MET[x.k].fam===fam)t+=WB[pos][x.k];
 return t?FB[pos][fam]*WB[pos][k]/t*f:0}
function rendX(i){const pos=D[i].pos;let a=0,b=0;for(const k of actK(pos)){const p=pctE(i,k);if(p==null)continue;const w=peso(pos,k);a+=w*p;b+=w}return b>0?a/b:null}
const rend=i=>rd(rendX(i));
const quota=(pos,k)=>{const t=actK(pos).reduce((a,x)=>a+peso(pos,x),0);return t?peso(pos,k)/t*100:0};
const rendDesc=pos=>`média ponderada dos percentis em ${actK(pos).length} métricas da posição`+(S.mets[pos].some(m=>(m.f??1)!==1)?' (pesos alterados pelo Rui)':'');
function median(a){a=a.filter(x=>x!=null).sort((x,y)=>x-y);if(!a.length)return null;const m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2}

/* ---------- exploração ---------- */
const FPL={'Central':'centrais','Lateral':'laterais','Médio defensivo':'médios defensivos','Médio centro':'médios centro','Médio ofensivo':'médios ofensivos','Médio ala':'médios ala','Extremo':'extremos','Segundo avançado':'segundos avançados','Ponta de lança':'pontas de lança'};
const posTxt=i=>D[i].pos==='GK'||!D[i].func?POSN[D[i].pos][0]:D[i].func;
const grupo=()=>POSN[S.pos][1]+(S.func?` (só ${FPL[S.func]})`:'');
/* Filtro opcional: não muda os percentis, que continuam a ser face à posição toda */
function renderFunc(){const f=$('fFuncB');const on=S.pos&&S.pos!=='GK';f.style.display=on?'':'none';if(!on)return;const P=pool(S.pos),c={};let s=0;for(const i of P.idx){const x=D[i].func;if(x)c[x]=(c[x]||0)+1;else s++}
 $('fFunc').innerHTML='<option value="">Todas</option>'+Object.entries(c).filter(([k,n])=>n>=5||k===S.func).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<option value="${k}" ${k===S.func?'selected':''}>${k} (${n})</option>`).join('');
 $('fFuncN').textContent=S.func?`função atual no Transfermarkt · ${s} sem função atribuída ficam de fora`:'opcional · função atual no Transfermarkt'}
function filtered(){const P=pool(S.pos);const cmax=costV(S.cost);const mets=S.mets[S.pos];
 return P.idx.filter(i=>{if(S.func&&D[i].func!==S.func)return false;const r=D[i];if(S.onlyNV&&r.value!=null)return false;if(r.value!=null&&r.value>cmax)return false;for(const m of mets){if(m.min>0){const p=pctE(i,m.k);if(p==null||p<m.min)return false}}return true})}
function renderSide(){$('fPos').value=S.pos||'';renderFunc();$('fMin').value=S.minMin;$('lMin').textContent='≥ '+fint(S.minMin);$('fCost').value=S.cost;const cv=costV(S.cost);$('lCost').textContent=cv===Infinity?'sem limite':'≤ '+fmt(cv,cv<10?1:0)+' M€';
 document.querySelectorAll('#qk button').forEach(b=>b.classList.toggle('on',String(S.top)===b.dataset.n));$('nVal').value=S.top==='all'?'Todos':S.top;
 if(!S.pos){$('nAct').textContent='';$('metList').innerHTML='<div class="mvz">Escolha primeiro a posição.</div>';return}
 const P=pool(S.pos);const mets=S.mets[S.pos];$('nAct').textContent=mets.length+' ativas';$('limparM').disabled=!mets.length;
 $('metList').innerHTML=!mets.length?'<div class="mvz">Ainda não escolheu métricas. Carregue em «+ Adicionar métrica» ou comece pelas sugeridas para esta posição.<button id="sug">Usar as métricas sugeridas</button></div>':mets.map((m,j)=>{const v=P.sorted[m.k]||[];const bins=new Array(12).fill(0);
  const lo=v.length?v[Math.floor(v.length*0.01)]:0,hi=v.length?v[Math.floor(v.length*0.99)-0]:1;const w=(hi-lo)/12||1;v.forEach(x=>{bins[Math.max(0,Math.min(11,Math.floor((x-lo)/w)))]++});const mx=Math.max(1,...bins);
  const thr=m.min>0&&v.length?v[Math.min(v.length-1,Math.floor(v.length*m.min/100))]:-Infinity;const inv=MET[m.k].inv;
  return `<div class="f act"><div class="fr"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0" title="${MET[m.k].label}"><i class="dotm"></i>${MET[m.k].label}</span><span style="display:flex;gap:6px;align-items:center"><em>≥ ${m.min}</em><button class="x" data-rm="${j}" title="Retirar">×</button></span></div><small>percentil mínimo${MET[m.k].rate?'':' · por 90 min'}</small>
  <div class="hw"><div class="hist">${bins.map((b,i)=>{const c=lo+(i+0.5)*w;const on=m.min===0||(inv?c<=v[Math.max(0,v.length-1-Math.floor(v.length*m.min/100))]:c>=thr);return `<i style="height:${3+b/mx*23}px;background:${on?'#3E9A68':'#DDE3E8'}"></i>`}).join('')}</div>
  <input type="range" min="0" max="95" step="5" value="${m.min}" data-mi="${j}" title="Arraste para definir o percentil mínimo"></div><div class="pw"><span>conta <b>${fmt(quota(S.pos,m.k),0)}%</b></span><label>Importância <select data-pf="${j}" title="Normal é o peso definido pelo grupo">${FORD.map(f=>[f,FNOME[f]]).map(([f,n])=>`<option value="${f}" ${+f===(m.f??1)?'selected':''}>${n}</option>`).join('')}</select></label></div></div>`}).join('');
 const cat=CAT[S.pos].map(m=>[m.k,m.label,m.fam]);$('addSel').innerHTML='<option value="">Escolher métrica…</option>'+cat.filter(m=>!mets.some(x=>x.k===m[0])).map(m=>`<option value="${m[0]}">${m[1]} (${m[2]})</option>`).join('')}
const semPos=()=>{document.body.classList.toggle('sempos',!S.pos);return !S.pos};
function renderExplore(){renderSide();if(semPos())return;if((S.sel==null||D[S.sel].pos!==S.pos)){const m=[...S.marked].filter(i=>D[i].pos===S.pos);if(m.length)S.sel=m[0]}const P=pool(S.pos);const F=filtered();const keys=actK(S.pos);
 const R={};F.forEach(i=>R[i]=rendX(i));
 const withV=F.filter(i=>D[i].value!=null);const mv=median(withV.map(i=>D[i].value)),mr=median(withV.map(i=>R[i]));
 const meanV=withV.length?withV.reduce((a,i)=>a+D[i].value,0)/withV.length:null;const nq=withV.filter(i=>D[i].value<mv&&R[i]>mr).length;
 const nm=[...S.marked].filter(i=>D[i]&&D[i].pos===S.pos).length;
 $('kpis').innerHTML=`<div class="k"><span>${POSN[S.pos][1][0].toUpperCase()+POSN[S.pos][1].slice(1)} que passam os filtros${S.onlyNV?' (só sem valor)':''}</span><b>${F.length} <small>de ${P.idx.length} com ≥ ${fint(S.minMin)} min</small></b></div>
 <div class="k nv"><span>Marcados para a lista curta</span><b>${nm}</b></div><div class="k"><span>Valor de mercado médio</span><b>${fmt(meanV)} <small>M€ nos filtrados</small></b></div>
 <div class="k gq"><span>Rendimento alto · custo baixo</span><b>${keys.length?nq:'—'} <small>no quadrante verde</small></b></div>`;
 const cv=costV(S.cost);$('ctx').innerHTML='<button class="fbtn" id="fBtn"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg>Filtros e ordenação</button>'+[POSN[S.pos][0],...(S.func?[S.func]:[]),'≥ '+fint(S.minMin)+' min',cv===Infinity?'sem limite de custo':'≤ '+fmt(cv,cv<10?1:0)+' M€',...S.mets[S.pos].filter(m=>m.min>0).map(m=>MET[m.k].label+' ≥ '+m.min)].map(t=>`<span class="chip">${t}</span>`).join('')+`<span style="margin-left:auto">Percentis face aos ${POSN[S.pos][1]} com ≥ ${fint(S.minMin)} min · época 2024/25</span>`;
 // tabela
 let rows=[...F];const svk=k=>i=>k==='rend'?R[i]:k==='value'?D[i].value:k==='min'?D[i].min:k==='age'?D[i].age:k==='name'?D[i].name:pct(i,k);const cmpk=(o)=>{const f=svk(o.k);return (a,b)=>{const x=f(a),y=f(b);if(x==null&&y==null)return 0;if(x==null)return 1;if(y==null)return -1;return (x<y?-1:x>y?1:0)*o.d}};
 const c1=cmpk(S.sort),c2=S.sort2&&S.sort2.k!==S.sort.k?cmpk(S.sort2):null;rows.sort((a,b)=>c1(a,b)||(c2?c2(a,b):0));if(!keys.length&&S.sort.k==='rend')rows.sort((a,b)=>D[b].min-D[a].min);renderEOrd();
 let shown=S.top==='all'?rows:rows.slice(0,+S.top);const extra=rows.filter(i=>S.marked.has(i)&&!shown.includes(i));const extraM=[...S.marked].filter(i=>D[i].pos===S.pos&&!F.includes(i));
 const arrow=k=>S.sort.k===k?`<span class="so"> ${S.sort.d<0?'▼':'▲'}</span>`:'';
 const rowH=i=>{const r=D[i];const mk=S.marked.has(i);return `<tr data-i="${i}" class="${S.sel===i?'sel':''}"><td><div class="tg ${mk?'on':''}" data-mk="${i}">${mk?'✓':''}</div></td><td><div class="who"><div class="av ${mk?'m':''}">${ini(r.name)}</div><div><b>${esc(r.name)}</b><span>${esc(r.club)} · ${r.age??'—'} anos${r.value==null&&S.onlyNV?' · '+esc(r.motivo||''):''}</span></div></div></td><td class="r">${fint(r.min)}</td><td class="r" title="${r.value==null?'Sem valor: '+esc(r.motivo||''):'Avaliação do Transfermarkt de '+r.vdate}"><b>${r.value==null?'—':fmt(r.value)+' M€'}</b></td>${keys.map(k=>cell(i,k)).join('')}<td><div class="pill" style="background:${(R[i]??rendX(i))==null?'#F4F6F8':col(R[i]??rendX(i))}"><b>${rd(R[i]??rendX(i))??'—'}</b></div></td></tr>`};
 $('tWork').innerHTML=`<thead><tr><th></th><th class="sort" data-s="name"><div class="jh">Jogador${arrow('name')}</div><span class="rsz" title="Arraste para ajustar a largura"></span></th><th class="r sort" data-s="min">Min.${arrow('min')}</th><th class="r sort" data-s="value">Valor${arrow('value')}</th>${keys.map(k=>`<th class="c sort" data-s="${k}" title="${MET[k].label}">${short(k)}${arrow(k)}</th>`).join('')}<th class="c sort" data-s="rend">Rend.${arrow('rend')}</th></tr></thead><tbody>`+shown.map(rowH).join('')+'</tbody>';const out=[...extra,...extraM];$('xCard').style.display=out.length?'flex':'none';$('tX').innerHTML='<tbody>'+out.map(rowH).join('')+'</tbody>';
 $('tInfo').textContent=(S.top==='all'?shown.length:('top '+shown.length+' de '+F.length))+' · ordenada por '+(!keys.length&&S.sort.k==='rend'?'minutos, por não haver métricas ativas':[S.sort,...(S.sort2&&S.sort2.k!==S.sort.k?[S.sort2]:[])].map(o=>{const k=o.k;return k==='rend'?'rendimento':k==='value'?'valor':k==='min'?'minutos':k==='age'?'idade':k==='name'?'nome':MET[k].label.toLowerCase()}).join(', depois '));
 $('gkW').style.display=S.pos==='GK'?'block':'none';const nmk=[...S.marked].filter(i=>D[i].pos===S.pos);$('goAna').disabled=!nmk.length;$('goAna').textContent=nmk.length>=2?'Analisar 2 marcados':nmk.length?'Analisar o marcado':'Marque 1 ou 2 para analisar';$('goList').textContent=nmk.length===1?'Enviar 1 marcado para a lista curta →':`Enviar ${nmk.length} marcados para a lista curta →`;$('goList').disabled=!nmk.length||!keys.length;$('goList').title=keys.length?'':'Escolha primeiro pelo menos uma métrica';
 fitExp();
 // dispersão
 $('sInfo').textContent=withV.length+' '+POSN[S.pos][1]+' com valor';
 const sct=$('scatter').getBoundingClientRect().top/Z+window.scrollY/Z;const tH=document.querySelector('.lcol>.card').getBoundingClientRect().height/Z;const sh=Math.round(Math.max(280,Math.min(460,window.innerHeight/Z-sct-(nvCount(F,withV)?92:52),tH-(sct-document.querySelector('.row2').getBoundingClientRect().top/Z-window.scrollY/Z)-(nvCount(F,withV)?92:52))));$('scatter').innerHTML=!keys.length?'<div class="empty">Sem métricas ativas não há rendimento.<br>Abra os filtros e escolha pelo menos uma métrica.</div>':scatterSVG(withV,R,mv,mr,{w:MOB()?380:540,h:MOB()?340:sh,shown:new Set(shown),interactive:true});
 const nv=F.length-withV.length;$('noVal').style.display=nv?'block':'none';$('noVal').innerHTML=`${nv} ${POSN[S.pos][1]} sem valor de mercado não aparecem no gráfico · <a href="#" id="nvL" style="color:#2547A8;font-weight:700;text-decoration:none">${S.onlyNV?'Ver todos':'Ver lista'}</a>`;
 requestAnimationFrame(()=>{const tc=document.querySelector('.lcol>.card');if(tc)$('scCard').style.minHeight=MOB()?'0':tc.offsetHeight+'px'});
 $('selCard').innerHTML=S.sel!=null&&D[S.sel].pos===S.pos?`<div class="pc2"><div class="av m" style="width:26px;height:26px;font-size:10px">${ini(D[S.sel].name)}</div><div><b>${esc(D[S.sel].name)}</b><span>${esc(D[S.sel].club)} · ${D[S.sel].age} anos</span></div><div class="st"><div><i>${fint(D[S.sel].min)}</i>min</div><div><i>${D[S.sel].value==null?'—':fmt(D[S.sel].value)+' M€'}</i>valor</div><div><i style="color:#14532D">${rend(S.sel)??'—'}</i>rend.</div></div></div>`:'';
}
const nvCount=(F,W)=>F.length-W.length;
function fitExp(){const m=document.querySelector('#v-exploracao .main');if(!m)return;const L=['h1','h2','h3','v1','v2','v3'];L.forEach(c=>m.classList.remove(c));if(MOB())return;
 const ts=document.querySelector('#v-exploracao .tscroll');for(const c of ['h1','h2','h3']){if(ts.scrollWidth<=ts.clientWidth+1)break;m.classList.add(c)}
 const tc=document.querySelector('.lcol>.card');const over=()=>(tc.getBoundingClientRect().bottom+scrollY)/Z>innerHeight/Z-14;for(const c of ['v1','v2','v3']){if(!over())break;m.classList.add(c)}}
function renderEOrd(){const e=$('eOrd');if(!e)return;const ks=[['rend','Rendimento'],['value','Valor'],['age','Idade'],['min','Minutos'],...actK(S.pos).map(k=>[k,MET[k].label])];
 if(!ks.some(x=>x[0]===S.sort.k))S.sort={k:'rend',d:-1};if(S.sort2&&!ks.some(x=>x[0]===S.sort2.k))S.sort2=null;
 const sel=(n,o)=>`<div class="eo"><em>${n}</em><select data-eo="${n}k">${ks.map(([v,t])=>`<option value="${v}" ${v===o.k?'selected':''}>${t}</option>`).join('')}</select><select data-eo="${n}d"><option value="-1" ${o.d<0?'selected':''}>maior → menor</option><option value="1" ${o.d>0?'selected':''}>menor → maior</option></select>${n===2?'<button class="eox" id="eo2x" title="Retirar">×</button>':''}</div>`;
 e.innerHTML=`<div class="fr"><span>Ordenar</span></div>${sel(1,S.sort)}${S.sort2?`<small class="eop">(opcional)</small>${sel(2,S.sort2)}`:`<button class="eoadd" id="eo2add">+ segundo critério</button>`}`}
function short(k){const s={Gls:'Golos',PK:'Penáltis',xG:'xG',npxG:'npxG',Sh:'Remates',SoT:'Rem. bal.','SoT%':'% Rem. bal.','G/Sh':'Gol/rem.','Att Pen':'Toques área',Ast:'Assist.','G+A':'G+A',xAG:'xAG',KP:'Passes rem.',PPA:'Passes área',CrsPA:'Cruz. área',TB:'Profund.',SCA90:'Aç. remate',GCA90:'Aç. golo',PKwon:'Pen. ganhos',PrgP:'Passes prog.','1/3':'Últ. terço',PrgC:'Cond. prog.',CPA:'Cond. área',PrgR:'Rec. prog.','Cmp%':'% Passe',Succ:'Dribles','Succ%':'% Dribles','Mis+Dis':'Perdas','Tkl+Int':'Des.+int.',TklW:'Desarmes',Int:'Interc.','Tkl%':'% Desarme',Recov:'Recup.',Blocks:'Bloq.',Clr:'Alívios',Won:'Aéreos','Won%':'% Aéreos',CrdY:'Amarelos',CrdR:'Vermelhos',gk_GA90:'Sofridos',gk_Saves:'Defesas','gk_Save%':'% Def.','gk_CS%':'% s/ sofrer',gk_PKsv:'Pen. def.',gk_PSxG:'PSxG','gk_PSxG+/-':'Evitados','gk_Cmp%_stats_keeper_adv':'% Longos','gk_Stp%':'% Cruz.','gk_#OPA/90':'Fora área'};return s[k]||k}
function cell(i,k){const p=pct(i,k);const v=D[i][k];if(p==null)return `<td><div class="pill na"><b>—</b></div></td>`;return `<td><div class="pill" style="background:${col(p)}"><b>${p}</b><span>${fmt(v,MET[k].rate?1:2)}</span></div></td>`}
function scatterSVG(pts,R,mv,mr,o){const W=o.w,H=o.h,L=52,Rr=14,T=10,B=48;const vals=(o.all||pts).map(i=>D[i].value);const vmin=Math.max(0.05,Math.min(...vals,1)),vmax=Math.max(...vals,2);
 const x0=Math.log10(vmin*0.8),x1=Math.log10(vmax*1.25);const X=v=>L+(Math.log10(v)-x0)/(x1-x0)*(W-L-Rr);const Y=r=>T+(1-r/100)*(H-T-B);
 let s=`<svg width="100%" viewBox="0 0 ${W} ${H}" style="max-width:${W}px">`;if(!pts.length)return s+`<text x="${W/2}" y="${H/2}" text-anchor="middle" fill="#7A8591" font-size="13">Nenhum jogador com valor nestes filtros</text></svg>`;
 s+=`<rect x="${L}" y="${T}" width="${X(mv)-L}" height="${Y(mr)-T}" fill="#E8F4EC" rx="6"/>`;
 [0.1,0.2,0.5,1,2,5,10,20,50,100,200].filter(t=>t>=vmin*0.8&&t<=vmax*1.25).forEach(t=>{s+=`<line x1="${X(t)}" x2="${X(t)}" y1="${T}" y2="${H-B}" stroke="#EEF1F4"/><text x="${X(t)}" y="${H-B+16}" text-anchor="middle" font-size="10.5" fill="#7A8591">${fmt(t,t<1?1:0)} M€</text>`});
 [20,40,60,80].forEach(t=>{s+=`<line x1="${L}" x2="${W-Rr}" y1="${Y(t)}" y2="${Y(t)}" stroke="#EEF1F4"/><text x="${L-7}" y="${Y(t)+4}" text-anchor="end" font-size="10.5" fill="#7A8591">${t}</text>`});
 s+=`<line x1="${X(mv)}" x2="${X(mv)}" y1="${T}" y2="${H-B}" stroke="#93A0AC" stroke-dasharray="4 4"/><line x1="${L}" x2="${W-Rr}" y1="${Y(mr)}" y2="${Y(mr)}" stroke="#93A0AC" stroke-dasharray="4 4"/>`;
  s+=`<text x="${L+6}" y="${Y(mr)+14}" font-size="10" fill="#7A8591">mediana do rendimento</text><text x="${X(mv)+5}" y="${H-B-6}" font-size="10" fill="#7A8591">mediana do custo</text>`;s+=`<text x="${(L+W-Rr)/2}" y="${H-8}" text-anchor="middle" font-size="12" font-weight="700" fill="#3B4651">Valor de mercado · escala logarítmica →</text><text transform="translate(14 ${(T+H-B)/2}) rotate(-90)" text-anchor="middle" font-size="12" font-weight="700" fill="#3B4651">Rendimento · média ponderada dos percentis →</text>`;
 s+=`<text x="${L+8}" y="${T+17}" font-size="11.5" font-weight="700" fill="#24734A">★ Rendimento alto · custo baixo</text>`;const order=[...pts].sort((a,b)=>(S.marked.has(a)?1:0)-(S.marked.has(b)?1:0));
 for(const i of order){const x=X(D[i].value),y=Y(R[i]??0),mk=S.marked.has(i);const hl=o.hl&&o.hl.has(i);const inT=o.shown?o.shown.has(i):true;
  if(hl)s+=`<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="#F5C518" stroke-width="3.5"/>`;
  if(o.interactive&&S.sel===i)s+=`<circle cx="${x}" cy="${y}" r="13" fill="#2547A8" fill-opacity=".12" stroke="#2547A8" stroke-width="2"/>`;
  s+=`<circle class="pt" data-i="${i}" cx="${x}" cy="${y}" r="${mk?7:5}" fill="${mk?'#2547A8':inT?'#59636E':'#C9D0D8'}" stroke="#fff" stroke-width="${mk?2:1.2}" style="cursor:pointer"/>`;
  }
 if(o.labels!==false){const P=pts.map(i=>({i,x:X(D[i].value),y:Y(R[i]??0),mk:S.marked.has(i)}));const M=P.filter(p=>p.mk).sort((a,b)=>a.y-b.y);const placed=[];const h=19;
  const ov=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;
  for(const p of M){const n=D[p.i].name.split(' ').slice(-1)[0];const w=n.length*6.4+16;
   const C=[[-w/2,-33],[-w/2,15],[13,-h/2],[-w-13,-h/2],[9,-31],[-w-9,-31],[9,13],[-w-9,13],[-w/2,-56],[-w/2,38],[16,-48],[-w-16,-48]];
   let best=null,bs=1e9;C.forEach(([dx,dy],k)=>{const r={x:p.x+dx,y:p.y+dy,w,h};let sc=k*2;
    if(r.x<L||r.x+w>W-Rr||r.y<T||r.y+h>H-B)sc+=5000;
    placed.forEach(q=>{if(ov({x:r.x-3,y:r.y-3,w:w+6,h:h+6},q))sc+=2000});
    P.forEach(q=>{const R2=q.mk?(q===p?14:12):6;if(q.x>r.x-R2&&q.x<r.x+w+R2&&q.y>r.y-R2&&q.y<r.y+h+R2)sc+=q.mk?900:25});
    if(sc<bs){bs=sc;best=r}});
   placed.push(best);const cx=Math.max(best.x,Math.min(p.x,best.x+w)),cy=Math.max(best.y,Math.min(p.y,best.y+h));const d=Math.hypot(cx-p.x,cy-p.y);
   if(d>16)s+=`<line x1="${p.x}" y1="${p.y}" x2="${cx}" y2="${cy}" stroke="#2547A8" stroke-width="1.2" opacity=".55"/>`;
   s+=`<g class="lbl"><rect x="${best.x}" y="${best.y}" width="${w}" height="${h}" rx="9.5" fill="#2547A8" stroke="#fff" stroke-width="1.5"/><text x="${best.x+w/2}" y="${best.y+13}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">${esc(n)}</text></g>`}}
 return s+'</svg>'}

/* ---------- análise ---------- */
function anaPair(){const m=[...S.marked].filter(i=>D[i].pos===S.pos);let [a,b]=S.ana;
 if(a!=null&&D[a].pos!==S.pos){a=null;b=null}if(b!=null&&(D[b].pos!==S.pos||b===a))b=null;
 if(a==null){a=m[0]??null;b=m[1]??null}
 if(a==null){const F=filtered();F.sort((x,y)=>(rendX(y)??0)-(rendX(x)??0));a=F[0]??null}S.ana=[a,b];return [a,b]}
/* Ficha de cada jogador: métricas escolhidas na análise e razão escrita pelo Rui */
const fic=i=>S.fic[D[i].id]||{};
const setFic=(i,o)=>{S.fic[D[i].id]={...fic(i),...o};save()};
function radarKeys(i){const pos=D[i].pos;const g=fic(i).k;if(g&&g.length)return g.slice(0,10);let k=[...new Set(actK(pos))];if(k.length<6)for(const d of [...DEF[pos],...CAT[pos].map(m=>m.k)])if(!k.includes(d)&&k.length<6)k.push(d);return k.slice(0,10)}
function radarSVG(keys,series,mean,W=600,H=500){const cx=W/2,cy=H/2,nar=W<560,R=Math.max(40,Math.min(W/2-(nar?72:150),(H/2-20)/1.16)),n=keys.length;const ang=keys.map((_,i)=>-Math.PI/2+i*2*Math.PI/n);
 const pt=(i,v)=>[cx+R*v/100*Math.cos(ang[i]),cy+R*v/100*Math.sin(ang[i])];const poly=vals=>vals.map((v,i)=>pt(i,v??0).map(x=>x.toFixed(1)).join(',')).join(' ');
 let s=`<svg width="100%" viewBox="0 0 ${W} ${H}" style="max-width:${W}px;margin:0 auto;display:block">`;for(const g of[25,50,75,100])s+=`<polygon points="${poly(keys.map(()=>g))}" fill="none" stroke="#E3E8ED"/>`;
 keys.forEach((_,i)=>{const[x,y]=pt(i,100);s+=`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#E3E8ED"/>`});[25,50,75,100].forEach(g=>{const[x,y]=pt(0,g);s+=`<text x="${x+5}" y="${y+4}" font-size="10" fill="#9AA5B1">${g}</text>`});
 if(mean)s+=`<polygon points="${poly(mean)}" fill="#F3B562" fill-opacity=".18" stroke="#F3B562" stroke-width="1.6" stroke-dasharray="6 4"/>`;
 for(const[vals,c]of series){s+=`<polygon points="${poly(vals)}" fill="${c}" fill-opacity=".15" stroke="${c}" stroke-width="2.5"/>`;vals.forEach((v,i)=>{if(v==null)return;const[x,y]=pt(i,v);s+=`<circle cx="${x}" cy="${y}" r="4.5" fill="${c}" stroke="#fff" stroke-width="1.5"/>`})}
 keys.forEach((k,i)=>{const[x,y]=pt(i,116);const c=Math.cos(ang[i]);const a=Math.abs(c)<.2?'middle':c>0?'start':'end';const ty=Math.abs(c)<.2?(Math.sin(ang[i])<0?-6:10):0;const L0=nar?short(k):MET[k].label;let ls=[L0];if(L0.length>20){const ws=L0.split(' ');let c='';ls=[];for(const w of ws){if(c&&(c+' '+w).length>18&&ls.length<2){ls.push(c);c=w}else c=c?c+' '+w:w}ls.push(c)}const xx=x.toFixed(1);const lab=ls.map((t,j)=>`<tspan x="${xx}" dy="${j?14:ty-(ls.length-1)*7}">${esc(t)}</tspan>`).join('');
  s+=`<text x="${x}" y="${y+4}" text-anchor="${a}" font-size="12.5" font-weight="600" fill="#3B4651">${lab}</text>`});return s+'</svg>'}
function fitRadar(){const el=$('radar');if(!el||!S._radar)return;const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;const[k,se,m]=S._radar;el.innerHTML=radarSVG(k,se,m,w,h)}
try{new ResizeObserver(()=>{if(location.hash==='#analise')fitRadar()}).observe(document.getElementById('radar'))}catch(e){}
window.addEventListener('resize',()=>{if(location.hash==='#lista')requestAnimationFrame(fitDR);if(location.hash==='#analise'){requestAnimationFrame(()=>{fitRadar()})}});
/* Semelhantes (V7): distância entre os percentis de todas as métricas da posição, sem pesos nem volume, sempre face aos jogadores com 900 minutos ou mais */
function semelhantes(a,n){const ks=CAT[D[a].pos].map(m=>m.k);const v0=ks.map(k=>pctE(a,k,LIM.ref));
 return pool(D[a].pos,LIM.ref).idx.filter(i=>i!==a).map(i=>{let d=0,c=0;ks.forEach((k,j)=>{const p=pctE(i,k,LIM.ref);if(p!=null&&v0[j]!=null){d+=(p-v0[j])**2;c++}});return[i,c?Math.sqrt(d/c):999]}).sort((x,y)=>x[1]-y[1]).slice(0,n)}
function renderAnalise(){if(semPos())return;const[a,b]=anaPair();if(a==null){$('aCards').innerHTML='<div class="empty card">Sem jogadores nesta posição.</div>';return}
 const keys=radarKeys(a);const P=pool(S.pos);$('aTitle').textContent=`Análise · ${D[a].name}${b!=null?' e '+D[b].name:''}`;$('aSub').textContent=`Percentis face aos ${POSN[S.pos][1]} com ≥ ${fint(S.minMin)} min · época 2024/25`;
 document.querySelectorAll('#refSeg button').forEach(x=>x.classList.toggle('on',+x.dataset.r===S.ref));
 const names=P.idx.map(i=>`<option value="${esc(D[i].name)} · ${esc(D[i].club)}">`).join('');
 const pc=(i,c,slot)=>i==null?'':`<div class="pcard" style="border-top:3px solid ${c}"><div class="bigav" style="background:${c}">${ini(D[i].name)}</div><div class="nm"><b><em class="vt">V4</em>${esc(D[i].name)}</b><span>${esc(D[i].club)} · ${D[i].age} anos · ${posTxt(i)}</span></div>
 <div class="stt"><div><i>${fint(D[i].min)}</i>min</div><div><i>${D[i].value==null?'—':fmt(D[i].value)+' M€'}</i>valor</div><div><i style="color:#1F6B42">${rend(i)??'—'}</i>rend.</div></div>
 <textarea class="rz" data-obs="${i}" placeholder="Razão da escolha (aparece na lista curta)…">${esc(fic(i).obs||'')}</textarea><div class="pick">${S.marked.has(i)?'<span class="tag" style="background:#2547A8;color:#fff">✓ Marcado</span>':`<button class="tag" data-mark="${i}" style="border:1px solid #2547A8;color:#2547A8;background:#fff">Marcar</button>`}<button class="swb" data-sw="${slot}">Trocar ▾</button>${slot?'<button class="swb" data-tira="1" title="Ficar só com o primeiro">Retirar</button>':''}<input list="dl" placeholder="Escreva o nome…" data-slot="${slot}" style="display:none"></div></div>`;
 $('aCards').innerHTML=pc(a,'#2547A8',0)+(b!=null?pc(b,'#8E3FB0',1):`<div class="pcard pvz"><span>Análise de um só jogador.</span><div class="pick"><button class="swb" data-sw="1">+ Comparar com outro jogador</button><input list="dl" placeholder="Escreva o nome…" data-slot="1" style="display:none"></div></div>`)+`<datalist id="dl">${names}</datalist>`;
 const va=keys.map(k=>pct(a,k)),vb=b!=null?keys.map(k=>pct(b,k)):null,mean=keys.map(k=>meanPct(S.pos,k));
 const ser=[[va,'#2547A8'],...(vb?[[vb,'#8E3FB0']]:[])],rm=S.ref?mean:null;$('radar').innerHTML=radarSVG(keys,ser,rm,600,260);S._radar=[keys,ser,rm];
 $('rlg').innerHTML=`<span><i style="background:#2547A8"></i>${esc(D[a].name)}</span>${b!=null?`<span><i style="background:#8E3FB0"></i>${esc(D[b].name)}</span>`:''}${S.ref?'<span><i style="background:#F3B562;opacity:.6"></i>Média da posição</span>':''}`;
 $('aMets').innerHTML='Na ficha: '+keys.map(k=>`<span title="Retirar ${MET[k].label}" data-tm="${k}"><i>${short(k)}</i> ×</span>`).join('');
 const cat=CAT[S.pos].map(m=>[m.k,m.label,m.fam]);$('aAddSel').innerHTML='<option value="">Escolher métrica…</option>'+cat.filter(m=>!keys.includes(m[0])).map(m=>`<option value="${m[0]}">${m[1]}</option>`).join('');
 let wa=0,wb=0,sa=0,sb=0;const rows=keys.map((k,j)=>{const p1=va[j],p2=vb?vb[j]:null;if(p1!=null&&p2!=null){if(p1>p2)wa++;else if(p2>p1)wb++;sa+=p1;sb+=p2}
  const d=p1!=null&&p2!=null?(p1===p2?'=':(p1>p2?`<span style="color:#2547A8">A +${p1-p2}</span>`:`<span style="color:#8E3FB0">B +${p2-p1}</span>`)):'—';
  return `<tr><td style="font-weight:600">${MET[k].label}</td>${cell(a,k)}${b!=null?cell(b,k)+`<td class="df">${d}</td>`:''}</tr>`}).join('');
 const n=keys.length;$('aTab').innerHTML=`<thead><tr><th>Métrica</th><th class="c"><span style="color:#2547A8">●</span> A</th>${b!=null?'<th class="c"><span style="color:#8E3FB0">●</span> B</th><th class="c">Diferença</th>':''}</tr></thead><tbody>${rows}${b==null?'':`
 <tr class="sum"><td style="font-weight:600">Métricas em que é melhor</td><td class="c"><b style="color:#2547A8">${wa}</b>/${n}</td><td class="c"><b style="color:#8E3FB0">${wb}</b>/${n}</td><td class="df">${wa===wb?'empate':wa>wb?'A':'B'}</td></tr>
 <tr class="sum"><td style="font-weight:600">Soma dos percentis</td><td class="c"><b style="color:#2547A8">${sa}</b></td><td class="c"><b style="color:#8E3FB0">${sb}</b></td><td class="df">${sa===sb?'=':sa>sb?'A +'+(sa-sb):'B +'+(sb-sa)}</td></tr>`}</tbody>`;
 // semelhantes
 const sims=semelhantes(a,5);
 $('simT').textContent='Semelhantes ao '+D[a].name;requestAnimationFrame(fitRadar);$('sim').innerHTML=sims.map(([i,d])=>{const s=Math.round(100-d);return `<div class="sr" data-sim="${i}"><div class="av">${ini(D[i].name)}</div><div class="who"><div><b>${esc(D[i].name)}</b><span>${esc(D[i].club)} · ${D[i].age} anos</span></div></div><div class="sb"><div style="width:${s}%"></div></div><div style="font-size:12.5px;font-weight:700;color:#1F6B42">${s}%</div><div style="text-align:right;font-weight:700">${D[i].value==null?'—':fmt(D[i].value)+' M€'}</div></div>`}).join('')}

/* ---------- lista curta ---------- */
/* Ao enviar, guarda-se uma cópia dos filtros e dos pesos. Tudo na lista curta é calculado com essa cópia, mesmo que o Rui continue a explorar. */
function enviar(){const ids=[...S.marked].filter(i=>D[i].pos===S.pos);S.env[S.pos]={minMin:S.minMin,cost:S.cost,func:S.func,mets:JSON.parse(JSON.stringify(S.mets[S.pos])),ids:ids.map(i=>D[i].id),data:new Date().toISOString()};S.open.clear();S.detail=null;save()}
function comCopia(fn){const e=S.env[S.pos];const g={func:S.func,minMin:S.minMin,cost:S.cost,mets:S.mets[S.pos],marked:S.marked,onlyNV:S.onlyNV};
 if(e){S.func=e.func||'';S.minMin=e.minMin;S.cost=e.cost;S.mets[S.pos]=e.mets;}S.marked=new Set(e?e.ids.map(x=>IDX[x]).filter(i=>i!=null):[]);S.onlyNV=false;
 try{return fn()}finally{S.func=g.func;S.minMin=g.minMin;S.cost=g.cost;S.mets[S.pos]=g.mets;S.marked=g.marked;S.onlyNV=g.onlyNV}}
const IDX={};
function listIdx(){const m=[...S.marked].filter(i=>D[i]&&D[i].pos===S.pos);const k=([key,dir])=>i=>key==='rend'?rendX(i):key==='value'?D[i].value:key==='age'?D[i].age:D[i].min;
 const f1=k(S.o1),f2=k(S.o2);return m.sort((a,b)=>{const c=(x,y,d)=>x==null?1:y==null?-1:(x<y?-1:x>y?1:0)*d;return c(f1(a),f1(b),S.o1[1])||(S.o2on?c(f2(a),f2(b),S.o2[1]):0)})}
function bar(p,m){if(p==null)return `<div class="bw"></div>`;return `<div class="bw"><div class="bf" style="width:${p}%;background:${bcol(p)}"></div>${m!=null?`<div class="mid" style="left:${m}%"></div>`:''}</div>`}
function obsDefault(i){const k=radarKeys(i);const ps=k.map(x=>[x,pct(i,x)]).filter(x=>x[1]!=null).sort((a,b)=>b[1]-a[1]);if(!ps.length)return '';const t=ps[0],w=ps[ps.length-1];const a=amostra(D[i].min)[0];
 return `Destaca-se em ${MET[t[0]].label.toLowerCase()} (melhor que ${mq(t[1])}% dos ${POSN[D[i].pos][1]})${ps[1]?` e ${MET[ps[1][0]].label.toLowerCase()} (${ps[1][1]}%)`:''}. O ponto menos forte é ${MET[w[0]].label.toLowerCase()} (${w[1]}%). Amostra ${a.toLowerCase()}, com ${fint(D[i].min)} minutos.`}
function obsShort(i){const k=radarKeys(i);const ps=k.map(x=>[x,pct(i,x)]).filter(x=>x[1]!=null).sort((a,b)=>b[1]-a[1]);if(!ps.length)return '';const sh=x=>MET[x].label.toLowerCase();const t=ps.slice(0,2).filter(x=>x[1]>=50),w=ps[ps.length-1];return (t.length?'Forte em '+t.map(x=>sh(x[0])+' ('+x[1]+'%)').join(' e '):'Sem pontos acima da média')+' · mais fraco em '+sh(w[0])+' ('+w[1]+'%).'}
const getObs=i=>(fic(i).obs||'').trim();
const notaHTML=i=>{const o=getObs(i);return o?`<i>Rui:</i>${esc(o)}`:`<i class="auto">Resumo automático:</i>${esc(obsShort(i))} <em class="falta">Razão por escrever</em>`};
function cardHTML(i){const r=D[i];const k=radarKeys(i);const am=amostra(r.min);
 return `<div class="cd"><div class="tl"><button class="vd" data-det="${i}">⤢ Ver em detalhe</button><button class="xx" data-close="${i}" title="Fechar">×</button></div>
 <div class="chd"><div class="av m" style="width:52px;height:52px;font-size:17px">${ini(r.name)}</div><div><b>${esc(r.name)}</b><span>${esc(r.club)} · ${r.age} anos · ${posTxt(i)}</span></div></div>
 <div class="kv"><div><i>${r.value==null?'—':fmt(r.value)+' M€'}</i>valor de mercado</div><div><i style="color:#1F6B42">${rend(i)??'—'}</i>rendimento <small style="display:block">(médio da posição: ${Math.round(median(pool(r.pos).idx.map(j=>rend(j)))??0)})</small></div></div>
 ${k.map(x=>{const p=pct(i,x);return `<div class="mt"><div class="mr"><span>${MET[x].label}</span><b>${p==null?'—':'melhor que '+mq(p)+'% dos '+POSN[r.pos][1]}</b></div>${bar(p,meanPct(r.pos,x))}</div>`}).join('')}
 <div class="un"><span class="dot" style="background:${am[1]}"></span>Amostra <b style="color:${am[1]}">${am[0]}</b> · ${fint(r.min)} min.</div>
 <div class="why"><em>Observações <span class="edp">✎ Editar</span></em><textarea data-obs="${i}" placeholder="Razão por escrever. Resumo automático: ${esc(obsDefault(i))}">${esc(getObs(i))}</textarea></div></div>`}
const AVGK='Guarda-redes: a ordem por rendimento é pouco fiável, porque a maior parte do peso está em métricas pouco fiáveis numa só época. Leia os percentis de cada métrica.';
const dataEnv=()=>{const e=S.env[S.pos];return e?new Date(e.data).toLocaleString('pt-PT',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'—'};
function renderLista(){const pg=$('listPage');if(!S.pos){pg.innerHTML='<div class="card empty">Ainda não há nenhuma lista curta. Comece na Exploração: escolha a posição e as métricas e marque os candidatos.</div>';return}if(S.detail!=null&&D[S.detail]){pg.classList.add('dmode');pg.innerHTML=detailHTML(S.detail);fitTA();requestAnimationFrame(fitDR);return}pg.classList.remove('dmode');
 const L=listIdx();const P=pool(S.pos);const vals=L.map(i=>D[i].value).filter(x=>x!=null);
 const lp=S.lpts||'filt';const allV=P.idx.filter(i=>D[i].value!=null);const FSv=filtered().filter(i=>D[i].value!=null);const mkV=[...S.marked].filter(i=>D[i]&&D[i].pos===S.pos&&D[i].value!=null);const base=lp==='all'?allV:FSv;const withV=[...new Set([...base,...mkV])];const R={};[...allV,...mkV].forEach(i=>R[i]=rendX(i));const mv=median(base.map(i=>D[i].value)),mr=median(base.map(i=>R[i]));
 const meanV=withV.reduce((a,i)=>a+D[i].value,0)/Math.max(1,withV.length);const o=(id,[k,d])=>`<select data-o="${id}k">${[['rend','Rendimento'],['value','Valor'],['age','Idade'],['min','Minutos']].map(([v,t])=>`<option value="${v}" ${v===k?'selected':''}>${t}</option>`).join('')}</select><select data-o="${id}d"><option value="-1" ${d<0?'selected':''}>maior → menor</option><option value="1" ${d>0?'selected':''}>menor → maior</option></select>`;
 const ord=`<div class="ord"><span>Ordenar</span><div class="oc"><em>1</em>${o(1,S.o1)}</div>${S.o2on?`<div class="opw"><small>(opcional)</small><div class="oc"><em>2</em>${o(2,S.o2)}</div></div><button class="xx" id="o2x" title="Retirar">×</button>`:`<button class="tag" id="o2add" style="border:1px dashed #9AA5B1;background:#fff">+ segundo critério</button>`}</div>`;
 if(!L.length){pg.innerHTML=`<div class="hd"><div><h1>Lista curta · ${POSN[S.pos][0]}</h1><p>Lista a apresentar ao Carlos, diretor desportivo · época 2024/25</p></div></div><div class="card empty">Ainda não enviou ${POSN[S.pos][1]} para a lista curta. Na Exploração, marque os candidatos na tabela de trabalho e carregue em «Enviar».</div>`;return}
 const hl=new Set([...S.open]);const cv=costV(S.cost);const ptsL=lp==='cand'?mkV:withV;S._lsc=[ptsL,R,mv,mr,hl,lp==='cand'?withV:null];
 const rng=vals.length?(vals.length>1?fmt(Math.min(...vals))+' – '+fmt(Math.max(...vals)):fmt(vals[0]))+' M€':'sem valor';const ftc=[...S.mets[S.pos].filter(m=>m.min>0).map(m=>MET[m.k].label.toLowerCase()+' ≥ '+m.min)];
 pg.innerHTML=`<div class="hd"><div><h1>Lista curta · ${POSN[S.pos][0]}</h1><p>${L.length} candidato${L.length>1?'s':''} · ${rng} · para a reunião com o Carlos, diretor desportivo</p></div><button class="exb exh exo" id="exp">${expIcon('#1F5D42')} Exportar lista</button><div class="ordw"><button class="ordb ${S.ordOpen?'on':''}" id="ordB"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/></svg>Ordenar: <b>${({rend:'Rendimento',value:'Valor',age:'Idade',min:'Minutos'})[S.o1[0]]}${S.o2on?' + '+({rend:'Rendimento',value:'Valor',age:'Idade',min:'Minutos'})[S.o2[0]].toLowerCase():''}</b> ▾</button>${S.ordOpen?`<div class="ordp">${ord}</div>`:''}</div></div>
 <div class="ctx2"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#8A949D" stroke-width="2.2" stroke-linecap="round" style="vertical-align:-2px;margin-right:5px"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg><b>Como se chegou aqui:</b> ${grupo()} com ≥ ${fint(S.minMin)} min${cv===Infinity?'':' e ≤ '+fmt(cv,cv<10?1:0)+' M€'}${ftc.length?' · '+ftc.join(', '):''} · rendimento = ${rendDesc(S.pos)} · cópia feita no envio, em ${dataEnv()}</div>${S.pos==='GK'?`<div class="warn gk">${AVGK}</div>`:''}
 <div class="lrow"><section class="card lcards"><div class="bt btc"><em class="vt">E1</em>Candidatos <span class="cnt">${L.length}</span></div><div class="lcl">
 ${L.map(i=>{const r=D[i];const am=amostra(r.min);const fi=footImg(r.foot);const on=S.open.has(i);const rv=rend(i);return `<div class="lc ${on?'on':''}" data-open="${i}"><div class="lcl1"><div class="av m">${ini(r.name)}</div>${fi?`<img class="lft" src="${fi}" alt="Pé ${footTxt(r.foot)}" title="Pé ${footTxt(r.foot)}">`:''}</div>
 <div class="lcb"><div class="lct"><div class="lct1"><div class="lnm"><span class="lnn">${esc(r.name)}</span>${r.min<LIM.ref?'<span class="lwarn">abaixo de 900 min</span>':r.min<LIM.razoavel?'<span class="lwarn">amostra curta</span>':''}</div><div class="lcb2">${esc(r.club)} · ${r.age} anos</div></div>
 <div class="lnums"><div><b style="color:${rv!=null&&rv>=50?'#1F7A4D':'#B4442E'}">${rv??'—'}</b><small>rendimento</small></div><div><b>${r.value==null?'—':fmt(r.value)+' M€'}</b><small>valor</small></div></div></div>
 <div class="lobs"><span>${notaHTML(i)}</span></div></div>
 <div class="lic"><button class="ib lde" data-det="${i}" title="Ver em detalhe"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg></button><button class="ib x2" data-unmark="${i}" title="Tirar da lista">×</button></div></div>`}).join('')}
 </div></section>
 <section class="card"><div class="bt btf"><span><em class="vt">E2</em>Rendimento × custo</span><span class="lpt">Pontos:${[['all','Todos'],['filt','Dentro dos filtros'],['cand','Só candidatos']].map(([v,t])=>`<button data-lp="${v}" class="${lp===v?'on':''}">${t}</button>`).join('')}</span></div><div id="lsc">${scatterSVG(ptsL,R,mv,mr,{w:600,h:430,hl,labels:true,shown:new Set(),all:lp==='cand'?withV:null})}</div>
 <div class="sleg"><span><i style="background:#2547A8"></i>Candidatos</span><span><i style="background:#C9D0D8"></i>${lp==='all'?'Outros '+POSN[S.pos][1]:'Restantes filtrados'}</span><span><i style="border:3px solid #F5C518"></i>Em visualização</span><span>tracejado: medianas ${lp==='all'?'da posição':'dos filtrados'}</span></div></section></div>
 ${S.open.size?`<div class="cards" style="grid-template-columns:repeat(${Math.min(4,Math.max(2,S.open.size))},minmax(0,1fr))">${L.filter(i=>S.open.has(i)).map(cardHTML).join('')}</div>`:''}
 `;fitTA()}
const fitTA=()=>requestAnimationFrame(()=>document.querySelectorAll('.why textarea').forEach(t=>{t.style.height='auto';t.style.height=(t.scrollHeight+4)+'px'}));
const expIcon=(c='#fff')=>`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block"><path d="M12 15V3"/><path d="M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>`;
function detailHTML(i){const r=D[i];const keys=radarKeys(i);const vals=keys.map(k=>pct(i,k)),mean=keys.map(k=>meanPct(r.pos,k));const am=amostra(r.min);const fi=footImg(r.foot);
 S._dr=[keys,[[vals,'#2547A8']],mean];
 return `<div class="dpg"><div class="card dcard"><button class="back" id="back">← Voltar à lista curta</button>
 <div class="hero"><div class="bigav">${ini(r.name)}</div><div><h2><em class="vt">E3</em>${esc(r.name)}</h2><p>${esc(r.club)} · ${r.age} anos · ${posTxt(i)}${r.height?' · '+fmt(r.height/100,2)+' m':''}</p></div>${fi?`<img src="${fi}" alt="Pé ${footTxt(r.foot)}" title="Pé preferido: ${footTxt(r.foot)}" style="height:44px;margin-left:20px">`:''}
 <div class="hk"><div><b>${r.value==null?'—':fmt(r.value)+' M€'}</b>valor de mercado</div><div><b style="color:#1F6B42">${rend(i)??'—'}</b>rendimento (médio: ${Math.round(median(pool(r.pos).idx.map(j=>rend(j)))??0)})</div><div><b style="color:${am[1]};font-size:18px">● ${am[0]}</b>amostra · ${fint(r.min)} min</div></div></div>
 ${r.pos==='GK'?`<div class="warn gk">${AVGK}</div>`:''}${r.value==null?`<div class="warn gk">Sem valor de mercado: ${esc(r.motivo||'')}.</div>`:''}${r.min<LIM.razoavel?`<div class="warn gk">Poucos minutos (${fint(r.min)}): os números podem mudar bastante com mais jogos.</div>`:''}<div class="sts">${[[r.mp,'jogos'],[r.starts,'como titular'],[r.min,'minutos'],[r.gls,'golos'],[r.ast,'assistências']].map(([v,t])=>`<div class="st"><b>${fint(v)}</b><span>${t}</span></div>`).join('')}</div>
 <div class="two"><div class="box" style="display:flex;flex-direction:column;min-height:0"><div class="bt"><em class="vt">E4</em>Perfil face à média da posição</div><div id="dRadar"></div><div class="rlg"><span><i style="background:#2547A8"></i>${esc(r.name)}</span><span><i style="background:#F3B562;opacity:.6"></i>Média da posição</span></div></div>
 <div class="dright"><div class="box"><div class="bt"><em class="vt">E5</em>Comparação com os ${POSN[r.pos][1]} analisados</div>${keys.map((k,j)=>`<div class="mt"><div class="mr"><span>${MET[k].label}</span><b>${vals[j]==null?'—':'melhor que '+mq(vals[j])+'% dos '+POSN[r.pos][1]} <small>· ${fmt(r[k],MET[k].rate?1:2)}${MET[k].rate?'':' por 90 min'}</small></b></div>${bar(vals[j],mean[j])}</div>`).join('')}</div>
 <div class="why"><em><span><b class="vt">E6</b>Observações</span> <span class="edp">✎ Editar</span></em><textarea data-obs="${i}" placeholder="Razão por escrever. Resumo automático: ${esc(obsDefault(i))}">${esc(getObs(i))}</textarea></div>
 <div class="box"><div class="bt"><em class="vt">E7</em>Informações adicionais</div><div class="ia"><div><i class="cd2" style="background:#E0B000"></i><b>${fint(r.crdy)}</b><span>cartões amarelos</span></div><div><i class="cd2" style="background:#C0392B"></i><b>${fint(r.crdr)}</b><span>cartões vermelhos</span></div></div></div></div></div></div>
 <div class="foot2" style="margin-top:8px"><span></span><button class="exb" id="exp">${expIcon()} Exportar lista</button></div></div>`}
function fitDR(){const el=$('dRadar');if(!el||!S._dr)return;const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;const[k,se,m]=S._dr;el.innerHTML=radarSVG(k,se,m,w,h)}

/* ---------- exportação ---------- */
function exportHTML(){const L=listIdx();const P=pool(S.pos);const lp=S.lpts||'filt';const allV=P.idx.filter(i=>D[i].value!=null);const FSv=filtered().filter(i=>D[i].value!=null);const mkV=L.filter(i=>D[i].value!=null);const base=lp==='all'?allV:FSv;const withV=[...new Set([...base,...mkV])];const R={};[...allV,...mkV].forEach(i=>R[i]=rendX(i));const mv=median(base.map(i=>D[i].value)),mr=median(base.map(i=>R[i]));const cv=costV(S.cost);
 const keys=null;const sc=scatterSVG(lp==='cand'?mkV:withV,R,mv,mr,{w:1000,h:460,labels:true,shown:new Set(),all:lp==='cand'?withV:null}).replace(/ class="pt" data-i="\d+"/g,'').replace(/ style="cursor:pointer"/g,'');
 const css=`body{font-family:Inter,Arial,sans-serif;color:#18212B;max-width:1100px;margin:0 auto;padding:24px;background:#fff}h1{font-size:26px;margin:6px 0}p{color:#4A5560;font-size:14px}.hd{background:#1F5D42;color:#fff;padding:12px 18px;border-radius:8px;display:flex;justify-content:space-between;font-size:13px}table{width:100%;border-collapse:collapse;font-size:14px;margin-top:10px}th{text-align:left;font-size:11px;text-transform:uppercase;color:#7A8591;border-bottom:2px solid #E3E8ED;padding:6px}td{padding:8px 6px;border-bottom:1px solid #EEF1F4}.c{text-align:center}.r{text-align:right}.cards{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:18px}.cd{border:1px solid #E3E8ED;border-top:4px solid #2547A8;border-radius:10px;padding:12px 14px;break-inside:avoid}.mr{display:flex;justify-content:space-between;font-size:12px;margin-top:7px}.bw{position:relative;height:8px;background:#EEF1F4;border-radius:4px;margin-top:3px}.bf{height:8px;border-radius:4px}.mid{position:absolute;top:-3px;width:2px;height:14px;background:#93A0AC}.why{margin-top:10px;background:#EEF5F0;border-left:3px solid #1F5D42;padding:8px 10px;font-size:13px;text-align:justify}.why b{display:block;font-size:10.5px;text-transform:uppercase;letter-spacing:.07em;color:#1F5D42;margin-bottom:3px}.ft{margin-top:18px;font-size:12px;color:#66727E;border-top:1px solid #E3E8ED;padding-top:10px}.sum{display:grid;grid-template-columns:repeat(auto-fill,minmax(480px,1fr));gap:12px;margin:16px 0 6px}.sc{border:1px solid #E3E8ED;border-radius:14px;padding:12px 14px;break-inside:avoid}.sc .t{display:flex;gap:10px;align-items:flex-start}.av{width:38px;height:38px;border-radius:50%;background:linear-gradient(145deg,#2E56C4,#1F3F9A);color:#fff;font-weight:800;font-size:13px;display:grid;place-items:center;flex:none}.nm{font-size:16px;font-weight:800;white-space:nowrap}.w{display:inline-block;margin-left:6px;font-size:10px;font-weight:700;color:#B4442E;background:#FCE8E3;border:1px solid #F6CFC5;border-radius:20px;padding:1px 7px;vertical-align:2px}.sub{font-size:12px;color:#66727E}.nums{margin-left:auto;display:flex;gap:14px;text-align:right}.nums b{display:block;font-size:19px;white-space:nowrap}.nums small{font-size:9.5px;letter-spacing:.06em;text-transform:uppercase;color:#8A949D}.ob{margin-top:9px;font-size:12.5px;background:#F6F8F7;border-left:3px solid #CFE3D7;border-radius:7px;padding:6px 9px;color:#3A4752}.ob i{font-style:normal;font-weight:700;color:#1F5D42;margin-right:4px}h2{font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:#66727E;margin:22px 0 6px}svg text[fill="#7A8591"]{paint-order:stroke;stroke:#fff;stroke-width:3.5px}`;
 const sumc=i=>{const r=D[i];const am=amostra(r.min);const rv=rend(i);return `<div class="sc"><div class="t"><div class="av">${ini(r.name)}</div><div><div class="nm">${esc(r.name)}${r.min<LIM.ref?'<span class="w">abaixo de 900 min</span>':r.min<LIM.razoavel?'<span class="w">amostra curta</span>':''}</div><div class="sub">${esc(r.club)} · ${r.age} anos · pé ${footTxt(r.foot)}</div></div><div class="nums"><div><b style="color:${rv!=null&&rv>=50?'#1F7A4D':'#B4442E'}">${rv??'—'}</b><small>rendimento</small></div><div><b>${r.value==null?'—':fmt(r.value)+' M€'}</b><small>valor</small></div></div></div><div class="ob">${notaHTML(i)}</div></div>`};
 const card=i=>{const r=D[i];const am=amostra(r.min);return `<div class="cd"><b style="font-size:17px">${esc(r.name)}</b><div style="font-size:12.5px;color:#66727E">${esc(r.club)} · ${r.age} anos · ${posTxt(i)} · pé ${footTxt(r.foot)}${r.height?' · '+fmt(r.height/100,2)+' m':''}</div><div style="display:flex;gap:30px;margin:8px 0"><div><b style="font-size:20px">${r.value==null?'—':fmt(r.value)+' M€'}</b><div style="font-size:11px;color:#66727E">valor de mercado</div></div><div><b style="font-size:20px;color:#1F6B42">${rend(i)}</b><div style="font-size:11px;color:#66727E">rendimento</div></div><div><b style="font-size:20px;color:${am[1]}">${am[0]}</b><div style="font-size:11px;color:#66727E">amostra · ${fint(r.min)} min</div></div></div>${radarKeys(i).map(k=>{const p=pct(i,k);return `<div class="mr"><span>${MET[k].label}</span><b>${p==null?'—':'melhor que '+mq(p)+'% dos '+POSN[r.pos][1]}</b></div>${bar(p,meanPct(r.pos,k))}`}).join('')}<div style="font-size:12px;margin-top:8px;color:#3B4651">${fint(r.mp)} jogos (${fint(r.starts)} a titular) · ${fint(r.gls)} golos · ${fint(r.ast)} assistências · ${fint(r.crdy)} amarelos · ${fint(r.crdr)} vermelhos</div><div class="why"><b>Observações</b>${notaHTML(i)}</div></div>`};
 return `<!DOCTYPE html><html lang="pt"><head><meta charset="utf-8"><title>Lista curta · ${POSN[S.pos][0]}</title><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet"><style>${css}</style></head><body>
 <div class="hd"><b>Scouting · Lista curta</b><span>Preparada por Rui (analista de recrutamento) para a reunião com Carlos (diretor desportivo) · época 2024/25</span></div>
 <h1>Lista curta · ${POSN[S.pos][0]}</h1><p>${L.length} candidato${L.length>1?'s':''}${mkV.length?' · '+(mkV.length>1?fmt(Math.min(...mkV.map(i=>D[i].value)))+' – '+fmt(Math.max(...mkV.map(i=>D[i].value))):fmt(D[mkV[0]].value))+' M€':''}. <b>Como se chegou aqui:</b> ${grupo()} com ≥ ${fint(S.minMin)} min${cv===Infinity?'':' e ≤ '+fmt(cv,cv<10?1:0)+' M€'} · rendimento = ${rendDesc(S.pos)}${' ('+actK(S.pos).map(k=>MET[k].label.toLowerCase()+' '+fmt(quota(S.pos,k),0)+'%').join(', ')+')'}. Filtros guardados em ${dataEnv()}.</p>${S.pos==='GK'?`<p><b>${AVGK}</b></p>`:''}
 <div class="sum">${L.map(sumc).join('')}</div>
 <h2>Rendimento × custo</h2>${sc}
 <h2>Fichas dos candidatos</h2>
 <div class="cards">${L.map(card).join('')}</div>
 <div class="ft">O valor de mercado é uma estimativa da Transfermarkt e não inclui salários nem comissões. Estatísticas de uma só época (2024/25), FBref. «Melhor que X%» compara com os ${POSN[S.pos][1]} analisados; o traço cinzento marca a média da posição. A ordem da lista não indica preferência.</div></body></html>`}

async function doExport(){const html=comCopia(exportHTML);const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));a.download=`lista_curta_${POSN[S.pos][1].replace(/[^a-zé]/gi,'_')}.html`;document.body.appendChild(a);a.click();a.remove();toast('Lista exportada.')}

/* ---------- eventos ---------- */
function route(){const v=(location.hash||'#exploracao').slice(1);const ok=['exploracao','analise','lista'].includes(v)?v:'exploracao';
 document.querySelectorAll('.tabs a').forEach(a=>a.classList.toggle('on',a.dataset.v===ok));document.querySelectorAll('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+ok));
 if(ok==='exploracao')renderExplore();else if(ok==='analise')renderAnalise();else{if(!S.pos){const u=Object.entries(S.env).sort((a,b)=>a[1].data<b[1].data?1:-1)[0];if(u)S.pos=u[0]}renderLista()}}
function chkScr(){const h=document.documentElement;h.classList.remove('noscr');if(MOB())return;requestAnimationFrame(()=>{if(h.scrollHeight-innerHeight<=12)h.classList.add('noscr')})}
function rerender(){save();route()}
const guardaMets=k=>{for(const i of S.ana)if(i!=null)setFic(i,{k});renderAnalise()};
function bind(){$('eOrd').addEventListener('change',e=>{const t=e.target.dataset.eo;if(!t)return;const n=t[0],w=t[1];const o=n==='1'?S.sort:S.sort2;if(w==='k')o.k=e.target.value;else o.d=+e.target.value;rerender()});$('eOrd').addEventListener('click',e=>{if(e.target.closest('#eo2add')){S.sort2={k:'value',d:1};rerender()}else if(e.target.closest('#eo2x')){S.sort2=null;rerender()}});const sdT=o=>{document.querySelector('.side').classList.toggle('open',o);$('fBack').classList.toggle('on',o)};document.addEventListener('click',e=>{if(e.target.closest('.fbtn'))sdT(true);else if(e.target.closest('#sdX'))sdT(false)});window.abrirFiltros=sdT;$('fBack').onclick=()=>sdT(false);document.addEventListener('keydown',e=>{if(e.key==='Escape')sdT(false)});
 window.addEventListener('hashchange',()=>{route();window.scrollTo(0,0)});
 $('fPos').onchange=e=>{S.pos=e.target.value||null;S.func='';S.sel=null;S.sort={k:'rend',d:-1};S.open.clear();S.detail=null;rerender()};
 $('fFunc').onchange=e=>{S.func=e.target.value;rerender()};
 $('fMin').oninput=e=>{S.minMin=+e.target.value;$('lMin').textContent='≥ '+fint(S.minMin)};$('fMin').onchange=()=>rerender();
 $('fCost').oninput=e=>{S.cost=+e.target.value;const cv=costV(S.cost);$('lCost').textContent=cv===Infinity?'sem limite':'≤ '+fmt(cv,cv<10?1:0)+' M€'};$('fCost').onchange=()=>rerender();
 $('qk').onclick=e=>{const n=e.target.dataset.n;if(!n)return;S.top=n==='all'?'all':+n;rerender()};
 $('nMinus').onclick=()=>{const v=S.top==='all'?filtered().length:S.top;S.top=Math.max(1,v-1);rerender()};$('nPlus').onclick=()=>{const v=S.top==='all'?0:S.top;S.top=v+1;rerender()};
 $('nVal').onchange=e=>{const n=parseInt(e.target.value);S.top=isNaN(n)||n<1?'all':n;rerender()};
 $('metList').addEventListener('input',e=>{const j=e.target.dataset.mi;if(j==null)return;S.mets[S.pos][j].min=+e.target.value;e.target.closest('.f').querySelector('em').textContent='≥ '+e.target.value});
 $('metList').addEventListener('change',e=>{const pf=e.target.dataset.pf;if(pf!=null){S.mets[S.pos][pf].f=+e.target.value;rerender();return}if(e.target.dataset.mi!=null)rerender()});
 $('limparM').onclick=()=>{S.mets[S.pos]=[];S.sort={k:'rend',d:-1};S.sort2=null;rerender()};
 $('limpar').onclick=()=>{S.pos=null;S.func='';S.mets={DF:[],MF:[],FW:[],GK:[]};S.minMin=900;S.cost=100;S.top=10;S.onlyNV=false;S.marked.clear();S.ana=[null,null];S.sel=null;S.sort={k:'rend',d:-1};S.sort2=null;rerender()};
 $('metList').addEventListener('click',e=>{if(e.target.id==='sug'){S.mets[S.pos]=DEF[S.pos].map(k=>({k,min:0,f:1}));rerender()}});
 $('metList').addEventListener('click',e=>{const j=e.target.dataset.rm;if(j==null)return;S.mets[S.pos].splice(+j,1);if(S.sort.k!=='rend'&&!actK(S.pos).includes(S.sort.k))S.sort={k:'rend',d:-1};rerender()});
 $('addM').onclick=()=>{const s=$('addSel');s.style.display=s.style.display==='block'?'none':'block'};
 $('addSel').onchange=e=>{if(!e.target.value)return;S.mets[S.pos].push({k:e.target.value,min:0,f:1});e.target.style.display='none';rerender()};
 $('tWork').addEventListener('click',e=>{const th=e.target.closest('th.sort');if(th){const k=th.dataset.s;S.sort=S.sort.k===k?{k,d:-S.sort.d}:{k,d:k==='name'?1:-1};rerender();return}
  const mk=e.target.closest('[data-mk]');if(mk){const i=+mk.dataset.mk;S.marked.has(i)?S.marked.delete(i):S.marked.add(i);S.open.delete(i);rerender();return}
  const tr=e.target.closest('tr[data-i]');if(tr){const i=+tr.dataset.i;S.sel=S.sel===i?null:i;renderExplore()}});
 $('tX').addEventListener('click',e=>{const mk=e.target.closest('[data-mk]');if(mk){const i=+mk.dataset.mk;S.marked.delete(i);S.open.delete(i);if(S.sel===i)S.sel=null;rerender();return}const tr=e.target.closest('tr[data-i]');if(tr){S.sel=+tr.dataset.i;renderExplore()}});
 const tip=$('tip');document.addEventListener('mousemove',e=>{const p=e.target.closest&&e.target.closest('.pt');if(!p){tip.style.display='none';return}const i=+p.dataset.i,r=D[i];
  tip.innerHTML=`<b>${esc(r.name)}</b> · ${esc(r.club)}<br>${r.age} anos · ${fint(r.min)} min · ${r.value==null?'—':fmt(r.value)+' M€'}<br>Rendimento ${rend(i)??'—'}${S.marked.has(i)?' · marcado':''}`;tip.style.display='block';tip.style.left=(e.clientX/Z+14)+'px';tip.style.top=(e.clientY/Z+14)+'px'});
 $('scatter').addEventListener('click',e=>{const p=e.target.closest('.pt');if(!p)return;const i=+p.dataset.i;S.sel=S.sel===i?null:i;renderExplore()});
 $('noVal').addEventListener('click',e=>{if(e.target.id!=='nvL')return;e.preventDefault();S.onlyNV=!S.onlyNV;renderExplore()});
 $('goAna').onclick=()=>{const m=[...S.marked].filter(i=>D[i].pos===S.pos);S.ana=[m[0],m[1]??null];location.hash='#analise'};
 $('goList').onclick=()=>{enviar();location.hash='#lista'};
 $('refSeg').onclick=e=>{const r=e.target.dataset.r;if(r==null)return;S.ref=+r;renderAnalise()};
 $('aCards').addEventListener('change',e=>{const s=e.target.dataset.slot;if(s==null)return;const v=e.target.value;const i=pool(S.pos).idx.find(j=>`${D[j].name} · ${D[j].club}`===v);if(i==null){toast('Jogador não encontrado nesta posição.');return}S.ana[+s]=i;renderAnalise()});
 $('aCards').addEventListener('input',e=>{const i=e.target.dataset.obs;if(i!=null)setFic(+i,{obs:e.target.value})});
 $('aMets').addEventListener('click',e=>{const t=e.target.closest('[data-tm]');if(!t)return;const [a,b]=S.ana;const k=radarKeys(a).filter(x=>x!==t.dataset.tm);if(k.length<3){toast('O radar precisa de pelo menos três métricas.');return}guardaMets(k)});
 $('aCards').addEventListener('click',e=>{if(e.target.dataset.tira){S.ana[1]=null;renderAnalise();return}const sw=e.target.dataset.sw;if(sw!=null){const inp=e.target.parentNode.querySelector('input');inp.style.display='block';e.target.style.display='none';inp.focus();return}const m=e.target.dataset.mark;if(m==null)return;S.marked.add(+m);save();renderAnalise()});
 $('sim').addEventListener('click',e=>{const r=e.target.closest('[data-sim]');if(!r)return;S.ana[1]=+r.dataset.sim;renderAnalise()});
 $('aAdd').onclick=()=>{const s=$('aAddSel');s.style.display=s.style.display==='block'?'none':'block'};
 $('aAddSel').onchange=e=>{if(!e.target.value)return;const k=radarKeys(S.ana[0]);if(k.length>=10){toast('No máximo dez métricas na ficha.');return}e.target.style.display='none';guardaMets([...k,e.target.value])};
 const lp=$('listPage');
 lp.addEventListener('click',e=>{const t=e.target;
  if(t.closest('#exp')){doExport();return}if(t.closest('#back')){S.detail=null;route();return}
  if(t.closest('#ordB')){S.ordOpen=!S.ordOpen;renderLista();return}if(t.closest('#o2x')){S.o2on=false;renderLista();return}if(t.closest('#o2add')){S.o2on=true;renderLista();return}
  const um=t.closest('[data-unmark]');if(um){const i=+um.dataset.unmark;S.marked.delete(i);S.open.delete(i);const ev=S.env[S.pos];ev.ids=ev.ids.filter(x=>x!==D[i].id);save();renderLista();toast(D[i].name+' saiu da lista curta.');return}
  const det=t.closest('[data-det]');if(det){S.detail=+det.dataset.det;route();window.scrollTo(0,0);return}
  const cl=t.closest('[data-close]');if(cl){S.open.delete(+cl.dataset.close);renderLista();return}
  const pt=t.closest('.pt');const tr=t.closest('[data-open]');const i=pt?+pt.dataset.i:tr?+tr.dataset.open:null;
  if(i!=null&&S.env[S.pos]&&S.env[S.pos].ids.includes(D[i].id)){if(pt){S.detail=i;route();window.scrollTo(0,0)}else{S.open.has(i)?S.open.delete(i):S.open.add(i);renderLista()}}
  const lpb=t.closest('[data-lp]');if(lpb){S.lpts=lpb.dataset.lp;renderLista()}});
 lp.addEventListener('change',e=>{const o=e.target.dataset.o;if(!o)return;const n=+o[0],f=o[1];const tgt=n===1?S.o1:S.o2;if(f==='k')tgt[0]=e.target.value;else tgt[1]=+e.target.value;renderLista()});
 lp.addEventListener('input',e=>{const i=e.target.dataset.obs;if(i==null)return;e.target.style.height='auto';e.target.style.height=(e.target.scrollHeight+4)+'px';setFic(+i,{obs:e.target.value})});
}
function init(){const j=window.DADOS;if(!j){document.body.insertAdjacentHTML('beforeend','<div class="toast" style="display:block">Não foi possível carregar os dados (js/dados.js).</div>');return}
 D=j.rows.map(r=>{const o={};j.cols.forEach((c,k)=>o[c]=r[k]);return o});D.forEach((r,i)=>IDX[r.id]=i);
 for(const p in j.metricas){CAT[p]=j.metricas[p];WB[p]={};FB[p]={};for(const m of CAT[p]){MET[m.k]=m;WB[p][m.k]=m.w;FB[p][m.fam]=(FB[p][m.fam]||0)+m.w}}
 bind();route();if((location.hash||'#exploracao')==='#exploracao')window.abrirFiltros(true);}
let Z=1;const MOB=()=>window.innerWidth<820;function fit(){const m=MOB();document.documentElement.classList.toggle('mob',m);Z=m?1:Math.max(0.55,Math.min(1,window.innerWidth/1640));document.documentElement.style.zoom=Z;document.documentElement.style.setProperty('--z',Z)}
window.addEventListener('resize',()=>{fit();chkScr();clearTimeout(fit.t);fit.t=setTimeout(()=>{if((location.hash||'#exploracao')==='#exploracao'&&D.length)renderExplore()},150)});fit();

['renderExplore','renderAnalise','renderLista'].forEach(n=>{const f=window[n];window[n]=function(){const r=f.apply(this,arguments);chkScr();return r}});
(function(){const v=LS.get('nmw',null);if(v)document.documentElement.style.setProperty('--nmw',v+'px');let st=null;
 document.addEventListener('pointerdown',e=>{const h=e.target.closest('.rsz');if(!h||e.pointerType==='touch')return;e.preventDefault();e.stopPropagation();h.classList.add('on');try{h.setPointerCapture(e.pointerId)}catch(_){}
  st={x:e.clientX,w:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nmw'))||96,h}},true);
 document.addEventListener('pointermove',e=>{if(!st)return;e.preventDefault();const w=Math.max(16,Math.min(220,st.w+e.clientX-st.x));document.documentElement.style.setProperty('--nmw',w+'px');st.cur=w},{passive:false});
 const end=()=>{if(!st)return;st.h.classList.remove('on');if(st.cur)LS.set('nmw',Math.round(st.cur));st=null;window._rszT=Date.now()};document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);
 document.addEventListener('click',e=>{if(e.target.closest('.rsz')||Date.now()-(window._rszT||0)<300){e.stopPropagation();e.preventDefault()}},true)})();
(function(){let t=null;const cur=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nmw'))||96;
 document.addEventListener('touchstart',e=>{const h=e.target.closest&&e.target.closest('.rsz');if(!h)return;e.preventDefault();h.classList.add('on');t={x:e.touches[0].clientX,w:cur(),h}},{passive:false,capture:true});
 document.addEventListener('touchmove',e=>{if(!t)return;e.preventDefault();const w=Math.max(16,Math.min(220,t.w+e.touches[0].clientX-t.x));document.documentElement.style.setProperty('--nmw',w+'px');t.cur=w},{passive:false,capture:true});
 const end=()=>{if(!t)return;t.h.classList.remove('on');if(t.cur)LS.set('nmw',Math.round(t.cur));t=null;window._rszT=Date.now()};document.addEventListener('touchend',end,true);document.addEventListener('touchcancel',end,true)})();
function fitML(){const m=$('metList');if(!m)return;const c=[...m.children];if(c.length<=4){m.style.maxHeight='none';return}const r0=c[0].getBoundingClientRect(),r3=c[3].getBoundingClientRect();m.style.maxHeight=((r3.bottom-r0.top)/(MOB()?1:Z)+2)+'px'}
{const f=window.renderExplore;window.renderExplore=function(){const r=f.apply(this,arguments);fitML();return r}}
document.addEventListener('click',e=>{if(e.target.closest('.fbtn'))requestAnimationFrame(fitML)});
function fitLSC(){const row=document.querySelector('#listPage .lrow'),l=$('lsc');if(!row||!l||!S._lsc)return;if(MOB()){row.style.height='';return}
 const top=(row.getBoundingClientRect().top+scrollY)/Z;const H=Math.max(380,innerHeight/Z-top-16);row.style.height=H+'px';
 const card=l.parentNode;const leg=card.querySelector('.sleg');const cs=getComputedStyle(card);const avail=card.clientHeight-(l.offsetTop-card.offsetTop)-(leg?leg.offsetHeight+10:0)-parseFloat(cs.paddingBottom);
 const w=l.clientWidth;const [a,b,c,d,hl,all]=S._lsc;l.innerHTML=scatterSVG(a,b,c,d,{w,h:Math.max(260,avail-4),hl,labels:true,shown:new Set(),all})}
{const f=window.renderLista;window.renderLista=function(){const r=comCopia(()=>f.apply(this,arguments));requestAnimationFrame(()=>{comCopia(fitLSC);chkScr()});return r}}
window.addEventListener('resize',()=>{if(location.hash==='#lista')requestAnimationFrame(()=>comCopia(fitLSC))});
document.addEventListener('click',e=>{if(S.ordOpen&&!e.target.closest('.ordw')&&location.hash==='#lista'){S.ordOpen=false;renderLista()}});
init();
