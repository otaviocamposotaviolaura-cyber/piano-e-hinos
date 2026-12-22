/* ===== aba Hinário ===== */
function updHinTab(){$('#anIn').value=curHymn||'';$('#pgIn').value=pageNo;$('#inv').checked=ST.inv;$('#sview').classList.toggle('inv',ST.inv);
 $('#detSt').textContent=ST.anchors.length?ST.anchors.length+' hinos marcados.':'Sem marcações: o app supõe que o hino N está na página N.'}
$('#inv').onchange=e=>{ST.inv=e.target.checked;updHinTab();persist()};
$('#pgGo').onclick=()=>{const p=parseInt($('#pgIn').value,10);if(p>0){showPage(p);closeDrawer()}};
$('#anBtn').onclick=()=>{const n=parseInt($('#anIn').value,10);if(!pdf||!(n>0))return;ST.anchors=ST.anchors.filter(a=>a.n!==n&&a.p!==pageNo);ST.anchors.push({n,p:pageNo});ST.anchors.sort((a,b)=>a.n-b.n);curHymn=n;ST.lastHymn=n;$('#hNum').value=n;updFav();persist();updHinTab();toast('Página '+pageNo+' = hino '+n)};
$('#anClr').onclick=()=>{ST.anchors=[];persist();updHinTab();toast('Marcações apagadas.')};
$('#pin').onclick=()=>{openDrawer('hin')};
$('#detBtn').onclick=async()=>{if(detRun){detRun=false;return}if(!pdf){toast('Carregue o PDF primeiro.');return}
 detRun=true;$('#detBtn').textContent='Parar';const A=[];
 try{for(let p=1;p<=total&&detRun;p++){const pg=await pdf.getPage(p),vp=pg.getViewport({scale:1}),tc=await pg.getTextContent();
  const top=tc.items.filter(i=>i.str.trim()&&(vp.height-i.transform[5])<vp.height*.3).sort((a,b)=>b.transform[5]-a.transform[5]||a.transform[4]-b.transform[4]).map(i=>i.str.trim()).join(' ');
  const m=top.match(/^\D{0,3}(\d{1,3})\b/);if(m)A.push({n:+m[1],p});if(p%10===0)$('#detSt').textContent='Lendo página '+p+' de '+total+'…'}}catch(e){}
 const ok=[];A.forEach(a=>{const l=ok[ok.length-1];if(!l||(a.n>l.n&&a.p>l.p))ok.push(a)});
 if(detRun&&ok.length>=5){ST.anchors=ok;persist();toast(ok.length+' hinos encontrados.')}else if(detRun)toast('Não achei números no texto do PDF. Use a marcação manual.');
 detRun=false;$('#detBtn').textContent='Detectar números sozinho';updHinTab()};
/* ===== início ===== */
$('#tPlay').onclick=()=>go('play');$('#tHin').onclick=()=>{go('play');openScore(true)};
$('#tSet').onclick=()=>{go('play');openDrawer('fx')};$('#tMet').onclick=()=>{go('play');openDrawer('tools')};
$('#cont').onclick=()=>openHymn(ST.lastHymn);
$('#reset').onclick=()=>{if(!$('#reset').dataset.s){$('#reset').dataset.s=1;$('#reset').textContent='Toque de novo para confirmar';setTimeout(()=>{$('#reset').dataset.s='';$('#reset').textContent='Restaurar ajustes de fábrica'},3000);return}
 const keep={favH:ST.favH,favI:ST.favI};try{localStorage.setItem(SK,JSON.stringify(Object.assign({},DEF,keep)))}catch(e){}location.reload()};
/* ===== partida ===== */
function syncUI(){$('#vol').value=vol;$('#rev').value=ST.rev;$('#revV').textContent=ST.rev+'%';$('#room').value=ST.room;$('#lab').value=ST.labels;
 $('#mSig').value=ST.met.sig;$('#mSub').checked=ST.met.sub;$('#mVol').value=ST.met.vol;dots();setBpm(ST.met.bpm);updEq();updDb();updOrg();updTom();renderInst();
 $('#zInfo').textContent=Math.round(ST.zoom*100)+'%'}
theme(ST.theme||'dark');
syncUI();view(ST.view||(touch||innerWidth<760?'phone':'pc'));renderHome();$('#sview').classList.toggle('inv',ST.inv);
if(touch)dragScroll($('#sview'))&&0;
/* ===== painel: menu lateral e controles espelhados ===== */
function navMark(id){['bHome','nPlay','bScore'].forEach(i=>$('#'+i).classList.toggle('on',i===id))}
function dash(){$('#vol2').value=vol;$('#vol').value=vol;$('#rev2').value=ST.rev;$('#rev').value=ST.rev;$('#trV').textContent=(trans>0?'+':'')+trans;$('#sig2').value=ST.met.sig;
 [['#percSw',perc>0],['#lesSw',ST.les!=='off']].forEach(([s,v])=>{$(s).classList.toggle('on',v);$(s).setAttribute('aria-checked',v)})}
const fire=(id,v,ev)=>{const e=$(id);e.value=v;e['on'+ev]({target:e})};
$('#vol2').oninput=e=>fire('#vol',e.target.value,'input');$('#rev2').oninput=e=>fire('#rev',e.target.value,'input');
$('#trM').onclick=()=>setTrans(trans-1);$('#trP').onclick=()=>setTrans(trans+1);
$('#sig2').onchange=e=>fire('#mSig',e.target.value,'change');
let lastPerc=perc||2,lastLes=ST.les!=='off'?ST.les:'fast';
$('#percSw').onclick=()=>{if(perc)lastPerc=perc;fire('#perc',perc?0:lastPerc,'change')};
$('#lesSw').onclick=()=>{if(ST.les!=='off')lastLes=ST.les;fire('#les',ST.les!=='off'?'off':lastLes,'change')};
['click','input','change','keydown'].forEach(t=>document.addEventListener(t,()=>setTimeout(dash,0)));
$('#nPlay').onclick=()=>{go('play');closeDrawer();openScore(false)};
$('#bScore').onclick=()=>{go('play');closeDrawer();openScore(true)};
$('#nFav').onclick=()=>{go('play');openDrawer('fav')};
$('#nCfg').onclick=()=>{go('play');openDrawer('fx')};
$('#bMetCfg').onclick=()=>openDrawer('tools');
$('#nAbout').onclick=()=>$('#about').classList.add('open');$('#aboutX').onclick=()=>$('#about').classList.remove('open');
/* no modo PC as 36 teclas brancas (C2 a C7) ocupam toda a largura */
new ResizeObserver(()=>{if(!kbw.clientWidth)return;const ph=document.body.classList.contains('phone'),w=ph?50:Math.max(26,kbw.clientWidth/36);
 if(Math.abs(w-WW)>.5){const r=kbw.scrollLeft/WW;WW=w;BW=Math.round(w*.62);build();kbw.scrollLeft=r*w;Object.keys(held).forEach(m=>{if(held[m].size)$('#k'+m).classList.add('p')})}else sync()}).observe(kbw);
dash();go('play');openScore(true);
