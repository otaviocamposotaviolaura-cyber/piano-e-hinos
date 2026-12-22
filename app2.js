/* ===== estado salvo automaticamente ===== */
const SK='piano_hinos_v2';
const ST={theme:null,view:null,inst:'organ',vol:.6,trans:0,wk:0,rev:50,room:2.6,eq:[0,0,0,0,0],bars:[8,8,8,0,0,0,0,0,0],orgSynth:false,perc:0,les:'fast',labels:'do',met:{bpm:80,sig:'4/4',vol:.6,sub:false},zoom:1,fit:'width',split:.5,page:1,favH:[],favI:[],anchors:[],pdfId:'',inv:false,hymTone:{},lastHymn:null,scoreOpen:false};
const DEF=JSON.parse(JSON.stringify(ST));
try{const o=JSON.parse(localStorage.getItem(SK)||'{}');for(const k in o)ST[k]=(o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k])&&ST[k]&&typeof ST[k]==='object'&&!Array.isArray(ST[k]))?Object.assign(ST[k],o[k]):o[k]}catch(e){}
let _pt;function persist(){clearTimeout(_pt);_pt=setTimeout(save,250)}
function save(){try{localStorage.setItem(SK,JSON.stringify(ST))}catch(e){}}
addEventListener('pagehide',save);
cur=ST.inst in INST?ST.inst:'organ';trans=ST.trans|0;vol=+ST.vol;ST.bars.forEach((v,i)=>{bars[i]=v});
orgSynth=!!ST.orgSynth;perc=+ST.perc;eqv=ST.eq.slice();revSize=+ST.room;revLvl=ST.rev/50;
const LES={off:[0,0],slow:[1,.1],fast:[6.1,.12]};
function setLes(v){ST.les=v;[lesR,lesD]=LES[v]||LES.fast}setLes(ST.les);
let tt;function toast(m){const e=$('#toast');e.textContent=m;e.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('show'),2800)}
/* ===== teclado C2..C7 ===== */
const LO=36,HI=96,keysEl=$('#kb'),kbw=$('#kbwrap'),pos=$('#pos');
let WW=50,BW=31,ROT=false;
const loc=(dx,dy)=>ROT?[dy,-dx]:[dx,dy];          // gesto na tela -> eixos do app (girado 90°)
const locY=e=>ROT?-e.clientX:e.clientY;
const isB=m=>[1,3,6,8,10].includes(m%12);
const KM={'\\':60,z:62,x:64,c:65,v:67,b:69,n:71,m:72,',':74,'.':76,';':77,'/':79,'ç':81,a:61,s:63,f:66,g:68,h:70,j:73,k:75,q:72,w:74,e:76,r:77,t:79,y:81,u:83,i:84,o:86,p:88,'´':89,'2':73,'3':75,'5':78,'6':80,'7':82,'9':85,'0':87};
const CODE={Backslash:60,IntlBackslash:60,BracketLeft:89,Quote:81,Semicolon:81};
const rev={};for(const[k,m]of Object.entries(KM))(rev[m]=rev[m]||[]).push(k.toUpperCase());
function build(){keysEl.innerHTML='';let x=0;const p={};
 for(let m=LO;m<=HI;m++){if(!isB(m)){p[m]=x;x+=WW}}
 keysEl.style.width=x+'px';
 for(let m=LO;m<=HI;m++){const b=isB(m),e=document.createElement('div');e.id='k'+m;e.dataset.m=m;e.className='k '+(b?'b':'w');
  e.style.left=(b?p[m-1]+WW-BW/2:p[m])+'px';e.style.width=(b?BW:WW)+'px';keysEl.appendChild(e)}
 labels();sync()}
function labels(){const mode=ST.labels;document.querySelectorAll('.k').forEach(e=>{const m=+e.dataset.m,n=m%12,o=Math.floor(m/12)-1;
 e.textContent=mode==='no'?'':mode==='do'?DO[n]+(n==0?o:''):mode==='c'?NN[n]+o:(rev[m]||[]).join(' / ')})}
function sync(){pos.max=Math.max(0,keysEl.offsetWidth-kbw.clientWidth);pos.value=kbw.scrollLeft}
kbw.addEventListener('scroll',()=>{pos.value=kbw.scrollLeft});pos.oninput=()=>{kbw.scrollLeft=+pos.value};
$('#octL').onclick=()=>kbw.scrollBy({left:-7*WW,behavior:'smooth'});$('#octR').onclick=()=>kbw.scrollBy({left:7*WW,behavior:'smooth'});
const ptr={};
const at=(x,y)=>{const e=document.elementFromPoint(x,y);return e&&e.classList&&e.classList.contains('k')?+e.dataset.m:null};
keysEl.addEventListener('pointerdown',e=>{e.preventDefault();const m=at(e.clientX,e.clientY);if(m==null)return;ptr[e.pointerId]=m;on(m,'p'+e.pointerId)});
keysEl.addEventListener('pointermove',e=>{if(!(e.pointerId in ptr))return;const m=at(e.clientX,e.clientY);if(m==null||m===ptr[e.pointerId])return;off(ptr[e.pointerId],'p'+e.pointerId);ptr[e.pointerId]=m;on(m,'p'+e.pointerId)});
const up=e=>{if(ctx&&ctx.state!=='running')ctx.resume();if(e.pointerId in ptr){off(ptr[e.pointerId],'p'+e.pointerId);delete ptr[e.pointerId]}};
addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('contextmenu',e=>e.preventDefault());
const typing=()=>{const a=document.activeElement;return a&&((a.tagName==='INPUT'&&a.type!=='range'&&a.type!=='checkbox')||a.tagName==='SELECT'||a.tagName==='TEXTAREA')};
const down={};
addEventListener('keydown',e=>{if(typing())return;
 if(e.code==='ArrowRight'&&$('#play').classList.contains('score')){nextPage(1);return}
 if(e.code==='ArrowLeft'&&$('#play').classList.contains('score')){nextPage(-1);return}
 if(e.code==='Space'){e.preventDefault();document.activeElement&&document.activeElement.blur&&document.activeElement.blur();audio();setSus(true);return}
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;let m=KM[(e.key||'').toLowerCase()];if(m==null)m=CODE[e.code];if(m==null)return;
 e.preventDefault();down[e.code]=m;on(m,'k'+e.code)});
addEventListener('keyup',e=>{if(e.code==='Space'){setSus(false);return}const m=down[e.code];if(m!=null){delete down[e.code];off(m,'k'+e.code)}});
function allOff(){Object.keys(down).forEach(c=>{off(down[c],'k'+c);delete down[c]});Object.keys(ptr).forEach(id=>{off(ptr[id],'p'+id);delete ptr[id]});setSus(false)}
addEventListener('blur',allOff);document.addEventListener('visibilitychange',()=>{if(document.hidden)allOff()});
$('#sus').onpointerdown=()=>{audio();setSus(!sus)};
/* ===== acordes ===== */
const CIF=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'],PTN=['Dó','Réb','Ré','Mib','Mi','Fá','Fá♯','Sol','Láb','Lá','Sib','Si'];
const TPL=[['',[0,4,7],'maior'],['m',[0,3,7],'menor'],['dim',[0,3,6],'diminuto'],['aug',[0,4,8],'aumentado'],['sus2',[0,2,7],'sus2'],['sus4',[0,5,7],'sus4'],['7',[0,4,7,10],'com 7ª'],['maj7',[0,4,7,11],'com 7ª maior'],['m7',[0,3,7,10],'menor com 7ª'],['m7(b5)',[0,3,6,10],'meio-diminuto'],['dim7',[0,3,6,9],'diminuto com 7ª'],['6',[0,4,7,9],'com 6ª'],['m6',[0,3,7,9],'menor com 6ª'],['add9',[0,2,4,7],'add9'],['m(add9)',[0,2,3,7],'menor add9'],['9',[0,2,4,7,10],'com 9ª'],['m9',[0,2,3,7,10],'menor com 9ª'],['maj9',[0,2,4,7,11],'com 7ª maior e 9ª'],['7sus4',[0,5,7,10],'7sus4'],['5',[0,7],'só 1ª e 5ª']];
const pc=n=>((n%12)+12)%12;
function chordOf(notes){const pcs=[...new Set(notes.map(pc))],bass=pc(notes[0]);if(pcs.length<2)return{one:bass};let best=null;
 for(const r of pcs){const iv=pcs.map(p=>pc(p-r)).sort((a,b)=>a-b);TPL.forEach((t,ti)=>{if(t[1].length===iv.length&&t[1].every((x,i)=>x===iv[i])){const sc=(r===bass?0:10)+ti*.01;if(!best||sc<best.sc)best={sc,r,t}}})}
 return best?{r:best.r,t:best.t,bass}:{unk:pcs.sort((a,b)=>a-b)}}
function nameChord(c,s){if(c.one!=null)return[CIF[pc(c.one+s)],'nota '+PTN[pc(c.one+s)]];
 if(c.unk)return[c.unk.map(p=>CIF[pc(p+s)]).join(' '),'notas soltas'];
 const sl=c.bass!==c.r;return[CIF[pc(c.r+s)]+c.t[0]+(sl?'/'+CIF[pc(c.bass+s)]:''),PTN[pc(c.r+s)]+' '+c.t[2]+(sl?' · baixo '+PTN[pc(c.bass+s)]:'')]}
function updChord(){const n=Object.keys(held).filter(m=>held[m]&&held[m].size).map(Number).sort((a,b)=>a-b);
 if(!n.length){$('#chBig').textContent='–';$('#chSm').textContent='toque um acorde';return}
 const c=chordOf(n),[a,b]=nameChord(c,0);$('#chBig').textContent=a;let s=b;
 if(trans%12)s+=' · soa '+nameChord(c,trans)[0];$('#chSm').textContent=s}
