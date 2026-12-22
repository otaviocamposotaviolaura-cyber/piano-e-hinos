/* ===== gestos: arrastar para rolar (funciona com o app girado) ===== */
let swallow=false;addEventListener('click',e=>{if(swallow){e.stopPropagation();e.preventDefault();swallow=false}},true);
function dragScroll(el){el.style.touchAction='none';let id=null,s=null,moved=false;
 el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||e.target.closest('input,select,textarea'))return;id=e.pointerId;s={x:e.clientX,y:e.clientY,l:el.scrollLeft,t:el.scrollTop};moved=false});
 el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;if(!moved&&Math.hypot(dx,dy)<8)return;moved=true;const[a,b]=loc(dx,dy);el.scrollLeft=s.l-a;el.scrollTop=s.t-b});
 const end=e=>{if(e.pointerId!==id)return;id=null;if(moved){swallow=true;setTimeout(()=>swallow=false,60)}};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end)}
/* ===== telas e gaveta ===== */
const touch=matchMedia('(pointer:coarse)').matches;
function tryLock(){try{const o=screen.orientation;if(o&&o.lock)o.lock('landscape').catch(()=>{})}catch(e){}}
document.addEventListener('pointerdown',tryLock,{once:true});
function fit(){const app=$('#app'),w=innerWidth,h=innerHeight;ROT=touch&&h>w;
 if(ROT){app.style.width=h+'px';app.style.height=w+'px';app.style.transformOrigin='0 0';app.style.transform='translateX('+w+'px) rotate(90deg)'}
 else{app.style.width=w+'px';app.style.height=h+'px';app.style.transform='none'}
 $('#app').classList.toggle('compact',(ROT?w:h)<600||(ROT?h:w)<1000);sync();rerender()}
addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,250));
let kInit=false;
function go(s){navMark(s==='home'?'bHome':$('#play').classList.contains('score')?'bScore':'nPlay');$('#app').classList.toggle('focusing',s==='play'&&$('#play').classList.contains('focus'));$('#home').classList.toggle('show',s==='home');$('#play').classList.toggle('show',s==='play');
 if(s==='play')requestAnimationFrame(()=>{sync();if(!kInit){kbw.scrollLeft=14*WW;kInit=true}layoutScore()});else{closeDrawer();renderHome()}}
function openDrawer(t){$('#drawer').classList.add('open');$('#scrim').classList.add('open');tab(t||'inst')}
function closeDrawer(){$('#drawer').classList.remove('open');$('#scrim').classList.remove('open')}
function tab(t){document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));document.querySelectorAll('.pn').forEach(p=>p.classList.toggle('show',p.dataset.p===t));
 if(t==='fav')renderFavs();if(t==='hin')updHinTab();if(t==='org')updOrg()}
$('#tabs').onclick=e=>{if(e.target.dataset.t)tab(e.target.dataset.t)};
$('#dClose').onclick=$('#scrim').onclick=closeDrawer;
document.querySelectorAll('.pn').forEach(p=>{if(touch)dragScroll(p)});
if(touch){dragScroll($('.left'));dragScroll($('.favbox'))}
function theme(t){ST.theme=t;document.documentElement.dataset.theme=t;$('#theme').textContent=t==='dark'?'Modo claro':'Modo escuro';persist()}
const flipTheme=()=>theme(document.documentElement.dataset.theme==='dark'?'light':'dark');$('#theme').onclick=$('#bTheme').onclick=flipTheme;
function view(v){ST.view=v;const ph=v==='phone';document.body.classList.toggle('phone',ph);document.querySelectorAll('#view button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
 const r=kbw.scrollLeft/WW;WW=ph?50:58;BW=Math.round(WW*.62);build();kbw.scrollLeft=r?r*WW:14*WW;fit();persist()}
$('#view').onclick=e=>{if(e.target.dataset.v)view(e.target.dataset.v)};
function fs(){const d=document,el=d.documentElement,isF=d.fullscreenElement||d.webkitFullscreenElement;
 try{if(isF){(d.exitFullscreen||d.webkitExitFullscreen).call(d)}else{const f=el.requestFullscreen||el.webkitRequestFullscreen;if(!f){toast('Tela cheia indisponível aqui. Use o botão Foco da partitura.');return}Promise.resolve(f.call(el)).catch(()=>toast('Tela cheia indisponível aqui. Use o botão Foco da partitura.'))}}catch(e){toast('Tela cheia indisponível aqui.')}}
$('#bFs').onclick=fs;
/* ===== instrumentos e favoritos ===== */
function setInst(k,quiet){cur=k;ST.inst=k;renderInst();if(ctx)loadInst(k);showSrc();updOrg();persist()}
function renderInst(){$('#inst').innerHTML=Object.entries(INST).map(([k,v])=>`<div class="listrow"><button class="it ${k===cur?'on':''}" data-k="${k}"><span>${v.i}</span><span>${v.n}</span></button><button class="st" data-si="${k}" aria-label="Favoritar">${ST.favI.includes(k)?'★':'☆'}</button></div>`).join('');
 const v=INST[cur];$('#iIc').textContent=v.i;$('#iName').textContent=v.n}
$('#inst').onclick=e=>{const s=e.target.closest('[data-si]');if(s){const k=s.dataset.si,i=ST.favI.indexOf(k);i<0?ST.favI.push(k):ST.favI.splice(i,1);persist();renderInst();return}
 const b=e.target.closest('[data-k]');if(b){audio();setInst(b.dataset.k)}};
$('#bInst').onclick=()=>openDrawer('inst');$('#bSet').onclick=()=>openDrawer('fx');
$('#lab').onchange=e=>{ST.labels=e.target.value;labels();persist()};
function favHTML(){const h=ST.favH.length?ST.favH.slice().sort((a,b)=>a-b).map(n=>`<span class="chipf"><button data-h="${n}">Hino ${n}</button><button class="x" data-xh="${n}" aria-label="Remover">✕</button></span>`).join(''):'<p class="hint">Nenhum hino favorito. Toque em ☆ na partitura.</p>';
 const i=ST.favI.length?ST.favI.map(k=>`<span class="chipf"><button data-i="${k}">${INST[k].i} ${INST[k].n}</button><button class="x" data-xi="${k}" aria-label="Remover">✕</button></span>`).join(''):'<p class="hint">Nenhum instrumento favorito. Toque em ☆ na lista de sons.</p>';
 return'<h3>Hinos</h3>'+h+'<h3 style="margin-top:12px">Instrumentos</h3>'+i}
function renderFavs(){$('#favPanel').innerHTML=favHTML();$('#homeFav').innerHTML=favHTML()}
function renderHome(){renderFavs();const c=$('#cont');if(ST.lastHymn){c.style.display='';c.innerHTML='<span class="big">▶</span>Continuar: Hino '+ST.lastHymn+'<small>Volta para a partitura de onde parou</small>'}else c.style.display='none'}
document.addEventListener('click',e=>{const t=e.target.closest('[data-h],[data-xh],[data-i],[data-xi]');if(!t)return;
 if(t.dataset.h)openHymn(+t.dataset.h);
 else if(t.dataset.xh){ST.favH=ST.favH.filter(n=>n!==+t.dataset.xh);persist();renderFavs();updFav()}
 else if(t.dataset.i){go('play');audio();setInst(t.dataset.i);closeDrawer()}
 else if(t.dataset.xi){ST.favI=ST.favI.filter(k=>k!==t.dataset.xi);persist();renderFavs();renderInst()}});
/* ===== som: volume, reverb, equalizador ===== */
$('#vol').oninput=e=>{vol=+e.target.value;ST.vol=vol;if(master)master.gain.value=vol;persist()};
$('#rev').oninput=e=>{const v=+e.target.value;ST.rev=v;revLvl=v/50;$('#revV').textContent=v+'%';if(revOut)revOut.gain.value=revLvl;persist()};
$('#room').onchange=e=>{revSize=+e.target.value;ST.room=revSize;if(ctx)makeIR(revSize);persist()};
const EQN=['Graves','Médio-gr.','Médios','Médio-ag.','Agudos'];
$('#eqb').innerHTML=EQN.map((n,i)=>`<div class="vb"><output id="eqo${i}">0</output><input type="range" min="-12" max="12" step="1" data-q="${i}"><span>${n}</span></div>`).join('');
function updEq(){eqv.forEach((v,i)=>{$('#eqb input[data-q="'+i+'"]').value=v;$('#eqo'+i).textContent=(v>0?'+':'')+v});const s=eqv.join(',');$('#eqp').value=[...$('#eqp').options].some(o=>o.value===s)?s:''}
$('#eqb').oninput=e=>{const i=+e.target.dataset.q;eqv[i]=+e.target.value;ST.eq=eqv.slice();if(eq[i])eq[i].gain.value=eqv[i];updEq();persist()};
$('#eqp').onchange=e=>{if(!e.target.value)return;eqv=e.target.value.split(',').map(Number);applyEq()};
$('#eqz').onclick=()=>{eqv=[0,0,0,0,0];applyEq()};
function applyEq(){ST.eq=eqv.slice();eq.forEach((b,i)=>b.gain.value=eqv[i]);updEq();persist()}
