/* ===== órgão: registros ===== */
const DBN=["16'","5⅓'","8'","4'","2⅔'","2'","1⅗'","1⅓'","1'"],DBC=['br','br','wh','wh','bk','wh','bk','bk','wh'];
$('#dbs').innerHTML=DBN.map((n,i)=>`<div class="vb ${DBC[i]}"><output id="dbo${i}">0</output><input type="range" min="0" max="8" step="1" data-d="${i}"><span>${n}</span></div>`).join('');
function updDb(){bars.forEach((v,i)=>{$('#dbs input[data-d="'+i+'"]').value=v;$('#dbo'+i).textContent=v});const s=bars.join('');$('#reg').textContent=s.slice(0,3)+' '+s.slice(3,6)+' '+s.slice(6);
 const k=bars.join(',');$('#dbp').value=[...$('#dbp').options].some(o=>o.value===k)?k:''}
function useSynth(){if(!orgSynth){orgSynth=true;ST.orgSynth=true;updOrg();toast('Usando o órgão sintetizado, para os registros valerem.')}}
function updOrg(){$('#orgSrc').value=orgSynth?'synth':'sample';$('#perc').value=perc;$('#les').value=ST.les;$('#orgHint').style.display=cur==='organ'?'none':'block';showSrc()}
$('#dbs').oninput=e=>{bars[+e.target.dataset.d]=+e.target.value;ST.bars=bars.slice();useSynth();updDb();persist()};
$('#dbp').onchange=e=>{if(!e.target.value)return;e.target.value.split(',').forEach((v,i)=>bars[i]=+v);ST.bars=bars.slice();useSynth();updDb();persist()};
$('#orgSrc').onchange=e=>{orgSynth=e.target.value==='synth';ST.orgSynth=orgSynth;showSrc();persist()};
$('#perc').onchange=e=>{perc=+e.target.value;ST.perc=perc;useSynth();persist()};
$('#les').onchange=e=>{setLes(e.target.value);useSynth();persist()};
$('#useOrg').onclick=()=>{audio();setInst('organ')};
/* ===== tom ===== */
const KEYN=['Dó (C)','Réb (Db)','Ré (D)','Mib (Eb)','Mi (E)','Fá (F)','Fá♯ (F#)','Sol (G)','Láb (Ab)','Lá (A)','Sib (Bb)','Si (B)'];
$('#wk').innerHTML=$('#sk').innerHTML=KEYN.map((n,i)=>`<option value="${i}">${n}</option>`).join('');
function setTrans(v){trans=Math.max(-12,Math.min(12,v));ST.trans=trans;if(curHymn&&$('#play').classList.contains('score')){if(trans)ST.hymTone[curHymn]=trans;else delete ST.hymTone[curHymn]}updTom();updChord();persist()}
function updTom(){const sk=pc(ST.wk+trans);$('#tname').textContent=CIF[sk];$('#tsub').textContent=trans?((trans>0?'+':'')+trans+' semitons'):'tom original';$('#wk').value=ST.wk;$('#sk').value=sk}
$('#tmM').onclick=()=>setTrans(trans-1);$('#tmP').onclick=()=>setTrans(trans+1);$('#tM2').onclick=()=>setTrans(trans-1);$('#tP2').onclick=()=>setTrans(trans+1);$('#tZ').onclick=()=>setTrans(0);
$('#wk').onchange=e=>{ST.wk=+e.target.value;updTom();persist()};
$('#sk').onchange=e=>{let d=(+e.target.value-ST.wk+12)%12;if(d>6)d-=12;setTrans(d)};
/* ===== metrônomo ===== */
const met={on:false,i:0,next:0,id:0,taps:[]},BEATS={'2/4':2,'3/4':3,'4/4':4,'6/8':2};
function click(t,l){const o=ctx.createOscillator(),g=ctx.createGain();o.type='square';o.frequency.value=l===2?1700:l===1?1100:800;g.gain.setValueAtTime((l===2?.5:l===1?.35:.16)*ST.met.vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+.05);o.connect(g);g.connect(metBus);o.start(t);o.stop(t+.06)}
function metSched(){const nb=BEATS[ST.met.sig],sub=ST.met.sub?(ST.met.sig==='6/8'?3:2):1,step=60/ST.met.bpm/sub;
 while(met.next<ctx.currentTime+.15){const k=met.i%(nb*sub),beat=Math.floor(k/sub),main=k%sub===0;click(met.next,main?(beat===0?2:1):0);if(main)setTimeout(()=>metDot(beat),Math.max(0,(met.next-ctx.currentTime)*1000));met.next+=step;met.i++}}
function metDot(b){document.querySelectorAll('#mDots i').forEach((d,i)=>d.classList.toggle('a',i===b));const m=$('#metB');m.classList.add('flash');setTimeout(()=>m.classList.remove('flash'),90)}
function metUI(){$('#mGo').textContent=met.on?'■ Parar':'▶ Iniciar';$('#mGo').classList.toggle('on',met.on);$('#metB').classList.toggle('on',met.on);if(!met.on)document.querySelectorAll('#mDots i').forEach(d=>d.classList.remove('a'))}
function metToggle(){if(met.on){met.on=false;clearInterval(met.id)}else{audio();met.i=0;met.next=ctx.currentTime+.06;met.on=true;metSched();met.id=setInterval(metSched,25)}metUI()}
function setBpm(v){ST.met.bpm=Math.max(30,Math.min(240,Math.round(v)));$('#mBpm').textContent=$('#metN').textContent=ST.met.bpm;$('#mSl').value=ST.met.bpm;persist()}
function dots(){$('#mDots').innerHTML='<i class="m"></i>'+'<i></i>'.repeat(BEATS[ST.met.sig]-1)}
$('#metB').onclick=metToggle;$('#mGo').onclick=metToggle;$('#mM').onclick=()=>setBpm(ST.met.bpm-1);$('#mP').onclick=()=>setBpm(ST.met.bpm+1);$('#mSl').oninput=e=>setBpm(+e.target.value);
$('#mTap').onclick=()=>{const n=performance.now();if(met.taps.length&&n-met.taps[met.taps.length-1]>2000)met.taps=[];met.taps.push(n);met.taps=met.taps.slice(-6);if(met.taps.length>1)setBpm(60000/((met.taps[met.taps.length-1]-met.taps[0])/(met.taps.length-1)))};
$('#mSig').onchange=e=>{ST.met.sig=e.target.value;dots();persist()};$('#mSub').onchange=e=>{ST.met.sub=e.target.checked;persist()};$('#mVol').oninput=e=>{ST.met.vol=+e.target.value;persist()};
/* ===== partitura (PDF) ===== */
let pdf=null,pageNo=1,total=0,curHymn=null,rtask=null,rid=0,pdfTried=false,detRun=false;
const sv=$('#sview'),box=$('#pbox'),cv=$('#pcv'),cx=cv.getContext('2d');
function loadScript(u){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(new Error(u));document.head.appendChild(s)})}
let jsP=null;
function needPdfJs(){if(window.pdfjsLib)return Promise.resolve();if(jsP)return jsP;
 const L=['pdfjs/pdf.min.js','https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/legacy/build/pdf.min.js','https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'];
 jsP=(async()=>{for(const u of L){try{await loadScript(u);if(window.pdfjsLib){pdfjsLib.GlobalWorkerOptions.workerSrc=u.replace('pdf.min.js','pdf.worker.min.js');return}}catch(e){}}throw new Error('pdfjs')})().catch(e=>{jsP=null;throw e});return jsP}
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open('ph',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function kv(mode,k,v){const d=await idb();return new Promise((ok,no)=>{const s=d.transaction('kv',mode==='r'?'readonly':'readwrite').objectStore('kv'),q=mode==='r'?s.get(k):s.put(v,k);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})}
function empty(t,m,show){$('#seT').textContent=t;$('#seM').textContent=m;$('#sempty').style.display=show?'flex':'none';box.style.display=show?'none':'block'}
async function openPdf(buf,name,store){empty('Carregando…','Abrindo a partitura.',true);
 try{await needPdfJs()}catch(e){empty('Leitor de PDF indisponível','Na primeira vez o app precisa de internet para baixar o leitor (pdf.js). Também dá para colocar os arquivos pdf.min.js e pdf.worker.min.js numa pasta "pdfjs" ao lado do index.html.',true);return false}
 try{const id=name+'|'+buf.byteLength;if(store)try{await kv('w','pdf',{buf,name,id})}catch(e){}
  pdf=await pdfjsLib.getDocument({data:new Uint8Array(buf.slice(0))}).promise;total=pdf.numPages;
  if(ST.pdfId!==id){ST.anchors=[];ST.pdfId=id;persist()}
  $('#pdfName').textContent=name+' · '+total+' páginas';empty('','',false);
  pageNo=Math.min(Math.max(1,ST.page),total);return true}
 catch(e){pdf=null;empty('Não consegui abrir esse PDF','Confira se o arquivo está íntegro e tente escolher de novo.',true);return false}}
async function ensurePdf(){if(pdf||pdfTried)return;pdfTried=true;
 empty('Hinário 5','Procurando o PDF…',true);
 try{const s=await kv('r','pdf');if(s&&s.buf){if(await openPdf(s.buf,s.name,false)){showPage(pageNo);return}}}catch(e){}
 for(const u of ['hinario5.pdf','hinario-5.pdf','Hinario5.pdf','hinario.pdf']){
  try{const r=await fetch(u,{cache:'no-store'});if(r.ok){const b=await r.arrayBuffer();if(await openPdf(b,u,true)){showPage(pageNo);return}}}catch(e){} }
 if(!pdf)empty('Hinário 5','Nenhum PDF encontrado. Coloque o arquivo hinario5.pdf na mesma pasta do index.html (na raiz do repositório) e recarregue a página. Também dá para escolher o PDF aqui.',true)}
$('#pdfIn').onchange=async e=>{const f=e.target.files[0];if(!f)return;pdfTried=true;openScore(true);const b=await f.arrayBuffer();pdf=null;if(await openPdf(b,f.name,true)){showPage(1);toast('PDF carregado: '+total+' páginas.');updHinTab()}e.target.value=''};
function clampZ(z){return Math.max(.5,Math.min(5,z))}
async function renderPage(){if(!pdf)return;const my=++rid;
 try{const pg=await pdf.getPage(pageNo);if(my!==rid)return;const v0=pg.getViewport({scale:1}),aw=Math.max(80,sv.clientWidth-16),ah=Math.max(60,sv.clientHeight-16);
  const base=ST.fit==='page'?Math.min(aw/v0.width,ah/v0.height):aw/v0.width,css=base*ST.zoom;let dpr=Math.min(devicePixelRatio||1,3);
  while(v0.width*v0.height*css*css*dpr*dpr>16e6&&dpr>1)dpr-=.5;
  const vp=pg.getViewport({scale:css*dpr}),cw=Math.floor(vp.width),ch=Math.floor(vp.height),rx=(sv.scrollLeft+sv.clientWidth/2)/Math.max(1,sv.scrollWidth),ry=(sv.scrollTop+sv.clientHeight/2)/Math.max(1,sv.scrollHeight);
  const tmp=document.createElement('canvas');tmp.width=cw;tmp.height=ch;if(rtask)try{rtask.cancel()}catch(e){}
  rtask=pg.render({canvasContext:tmp.getContext('2d'),viewport:vp});await rtask.promise;if(my!==rid)return;
  cv.width=cw;cv.height=ch;cv.style.width=cw/dpr+'px';cv.style.height=ch/dpr+'px';cx.drawImage(tmp,0,0);
  if(renderPage.keep){sv.scrollLeft=rx*sv.scrollWidth-sv.clientWidth/2;sv.scrollTop=ry*sv.scrollHeight-sv.clientHeight/2}renderPage.keep=false}
 catch(e){}}
let rt;function rerender(){clearTimeout(rt);rt=setTimeout(()=>{renderPage.keep=true;renderPage()},150)}
function hymnToPage(n){const A=ST.anchors;if(!A.length)return n;let lo=null,hi=null;for(const a of A){if(a.n<=n)lo=a;else{hi=a;break}}
 if(lo&&hi&&hi.p>lo.p)return Math.round(lo.p+(n-lo.n)*(hi.p-lo.p)/(hi.n-lo.n));return lo?lo.p+(n-lo.n):hi.p+(n-hi.n)}
function pageToHymn(p){const A=ST.anchors;if(!A.length)return p;let lo=null,hi=null;for(const a of A){if(a.p<=p)lo=a;else{hi=a;break}}
 if(lo&&hi&&hi.n>lo.n)return Math.max(1,Math.round(lo.n+(p-lo.p)*(hi.n-lo.n)/(hi.p-lo.p)));return Math.max(1,lo?lo.n+(p-lo.p):hi.n+(p-hi.p))}
function showPage(p,hymn){if(!pdf)return;p=Math.max(1,Math.min(total,p|0||1));const prev=curHymn;pageNo=p;ST.page=p;curHymn=hymn||pageToHymn(p);ST.lastHymn=curHymn;
 $('#pInfo').textContent=p+' / '+total;$('#hNum').value=curHymn;$('#pgIn').value=p;updFav();
 if(curHymn!==prev){const t=ST.hymTone[curHymn]||0;if(t!==trans){trans=t;ST.trans=t;updTom();updChord()}}
 sv.scrollTop=0;sv.scrollLeft=0;renderPage();persist()}
const nextPage=d=>showPage(pageNo+d);
function goHymn(n){if(!pdf||!(n>0))return;showPage(Math.max(1,Math.min(total,hymnToPage(n))),n)}
async function openHymn(n){go('play');openScore(true);closeDrawer();await ensurePdf();goHymn(n)}
function updFav(){const f=ST.favH.includes(curHymn);$('#favBtn').textContent=f?'★ Nos Favoritos':'☆ Adicionar aos Favoritos';$('#favBtn').classList.toggle('on',f)}
$('#favBtn').onclick=()=>{if(!curHymn)return;const i=ST.favH.indexOf(curHymn);i<0?ST.favH.push(curHymn):ST.favH.splice(i,1);updFav();persist();renderFavs();toast(i<0?'Hino '+curHymn+' nos favoritos.':'Removido dos favoritos.')};
const doGo=()=>{const n=parseInt($('#hNum').value,10);if(n>0)goHymn(n);document.activeElement.blur()};
$('#hGo').onclick=doGo;$('#hNum').onkeydown=e=>{if(e.key==='Enter')doGo()};$('#hNum').onfocus=e=>e.target.select();
$('#pPrev').onclick=()=>nextPage(-1);$('#pNext').onclick=()=>nextPage(1);
function setZoom(z){ST.zoom=clampZ(z);$('#zInfo').textContent=Math.round(ST.zoom*100)+'%';renderPage.keep=true;renderPage();persist()}
$('#zIn').onclick=()=>setZoom(ST.zoom*1.2);$('#zOut').onclick=()=>setZoom(ST.zoom/1.2);
$('#zFit').onclick=()=>{ST.fit=ST.fit==='page'?'width':'page';ST.zoom=1;$('#zInfo').textContent='100%';toast(ST.fit==='page'?'Página inteira':'Ajustada à largura');renderPage();persist()};
sv.addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();setZoom(ST.zoom*(e.deltaY<0?1.1:1/1.1))}else{sv.scrollTop+=e.deltaY;sv.scrollLeft+=e.deltaX;e.preventDefault()}},{passive:false});
(function(){const pts=new Map();let pinch=null,pan=null;
 sv.addEventListener('pointerdown',e=>{pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size===2){const[a,b]=[...pts.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)||1,z:ST.zoom,k:1};pan=null}
  else if(pts.size===1)pan={x:e.clientX,y:e.clientY,l:sv.scrollLeft,t:sv.scrollTop}});
 sv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;
  if(pinch&&pts.size===2){const[a,b]=[...pts.values()];pinch.k=Math.max(.4,Math.min(4,Math.hypot(a.x-b.x,a.y-b.y)/pinch.d));box.style.transform='scale('+pinch.k+')'}
  else if(pan&&pts.size===1){const[l,t]=loc(e.clientX-pan.x,e.clientY-pan.y);sv.scrollLeft=pan.l-l;sv.scrollTop=pan.t-t}});
 const end=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);
  if(pinch&&pts.size<2){const z=pinch.z*pinch.k;pinch=null;box.style.transform='';setZoom(z)}
  pan=null;if(pts.size===1){const p=[...pts.values()][0];pan={x:p.x,y:p.y,l:sv.scrollLeft,t:sv.scrollTop}}};
 sv.addEventListener('pointerup',end);sv.addEventListener('pointercancel',end)})();
function layoutScore(){$('#mid').style.flexBasis=Math.round(ST.split*100)+'%';rerender()}
(function(){const g=$('#grip');let s=null;
 g.addEventListener('pointerdown',e=>{g.setPointerCapture(e.pointerId);s={y:locY(e),sp:ST.split,h:$('#stage').clientHeight}});
 g.addEventListener('pointermove',e=>{if(!s)return;ST.split=Math.max(.2,Math.min(.7,s.sp+(locY(e)-s.y)/s.h));$('#mid').style.flexBasis=Math.round(ST.split*100)+'%';rerender();persist()});
 const end=()=>{s=null};g.addEventListener('pointerup',end);g.addEventListener('pointercancel',end)})();
let wl=null;async function wake(){try{if(navigator.wakeLock&&$('#play').classList.contains('score')&&!document.hidden)wl=await navigator.wakeLock.request('screen')}catch(e){}}
document.addEventListener('visibilitychange',wake);
function openScore(o){$('#play').classList.toggle('score',o);ST.scoreOpen=o;if(!o){$('#app').classList.remove('focusing');$('#focusBtn').textContent='⤢ Foco';$('#focusBtn').classList.remove('on')}navMark(o?'bScore':'nPlay');if(!o)$('#play').classList.remove('focus');persist();if(o){ensurePdf();layoutScore();wake()}else{rerender();try{wl&&wl.release()}catch(e){}}requestAnimationFrame(sync)}
$('#scClose').onclick=()=>openScore(false);
$('#focusBtn').onclick=()=>{const f=$('#play').classList.toggle('focus');$('#app').classList.toggle('focusing',f);$('#focusBtn').textContent=f?'⤡ Sair':'⤢ Foco';$('#focusBtn').classList.toggle('on',f);setTimeout(()=>{sync();rerender()},60)};
$('#bHome').onclick=()=>go('home');
