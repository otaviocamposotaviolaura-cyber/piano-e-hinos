const $=s=>document.querySelector(s);
const INST={
organ:{n:'Órgão eletrônico',i:'🎹',d:'Timbre com registros ajustáveis'},
pipe:{n:'Órgão de tubos',i:'⛪',d:'Som de catedral, cheio e sustentado'},
piano:{n:'Piano',i:'🎼',d:'Ataque percussivo e decaimento natural'},
harp:{n:'Harpa',i:'🪕',d:'Notas dedilhadas e brilhantes'},
strings:{n:'Cordas',i:'🎻',d:'Violinos em conjunto, ataque lento'},
flute:{n:'Flauta',i:'🎶',d:'Sopro suave e puro'},
choir:{n:'Coral',i:'🧑‍🤝‍🧑',d:'Vozes "aah" sustentadas'},
bells:{n:'Sinos',i:'🔔',d:'Timbre metálico e brilhante'}};
let cur='organ',trans=0,sus=false,vol=.6;
const bars=[8,8,8,0,0,0,0,0,0];const ratios=[.5,1.5,1,2,3,4,5,6,8];
let ctx,master,dry,reverb,noiseBuf,revOut,metBus,eq=[];
let orgSynth=false,perc=0,lesR=6.1,lesD=.12,eqv=[0,0,0,0,0],revSize=2.6,revLvl=1;
const EQF=[[100,'lowshelf'],[300,'peaking'],[1000,'peaking'],[3200,'peaking'],[8000,'highshelf']];
function makeIR(sec){const L=Math.floor(ctx.sampleRate*sec),ir=ctx.createBuffer(2,L,ctx.sampleRate);
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,2.6)}reverb.buffer=ir}
function audio(){if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=vol;
 const comp=ctx.createDynamicsCompressor();
 eq=EQF.map(([f,t],i)=>{const b=ctx.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=1;b.gain.value=eqv[i]||0;return b});
 master.connect(eq[0]);eq.forEach((b,i)=>{if(i)eq[i-1].connect(b)});eq[eq.length-1].connect(comp);comp.connect(ctx.destination);
 reverb=ctx.createConvolver();revOut=ctx.createGain();revOut.gain.value=revLvl;reverb.connect(revOut);revOut.connect(master);makeIR(revSize);
 metBus=ctx.createGain();metBus.connect(ctx.destination);
 noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const n=noiseBuf.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1}
 if(ctx.state!=='running')ctx.resume();loadInst(cur)}
const NN=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],DO=['Dó','Dó♯','Ré','Ré♯','Mi','Fá','Fá♯','Sol','Sol♯','Lá','Lá♯','Si'];
const freq=m=>440*Math.pow(2,(m-69)/12);
const active={},held={};
function mk(m){if(samp[cur]&&samp[cur].ok&&!(cur==='organ'&&orgSynth))return mkSample(m);const mm=m+trans,f=freq(mm),t=ctx.currentTime,g=ctx.createGain(),o=[];
 const O=(type,fr,dest,a,det)=>{const x=ctx.createOscillator();x.type=type;x.frequency.value=fr;if(det)x.detune.value=det;let out=x;if(a!=null){out=ctx.createGain();out.gain.value=a;x.connect(out)}out.connect(dest);x.start(t);o.push(x);return{x,out}};
 const N=(dest,type,fq,q,a,dur)=>{const s=ctx.createBufferSource();s.buffer=noiseBuf;s.loop=true;const fl=ctx.createBiquadFilter();fl.type=type;fl.frequency.value=fq;fl.Q.value=q;const ga=ctx.createGain();ga.gain.setValueAtTime(a,t);if(dur)ga.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(fl);fl.connect(ga);ga.connect(dest);s.start(t);o.push(s)};
 const LFO=(rate,depth,param)=>{const l=ctx.createOscillator();l.frequency.value=rate;const d=ctx.createGain();d.gain.value=depth;l.connect(d);d.connect(param);l.start(t);o.push(l)};
 const LP=(fq,dest)=>{const fl=ctx.createBiquadFilter();fl.type='lowpass';fl.frequency.value=fq;fl.connect(dest);return fl};
 const decayFall=(gn,T)=>{gn.gain.setValueAtTime(gn.gain.value,t);gn.gain.exponentialRampToValueAtTime(.0001,t+T)};
 let atk=.01,rel=.15,peak=.3,wet=.2;
 if(cur==='organ'){const tg=ctx.createGain();tg.gain.value=.88;if(lesR)LFO(lesR,lesD,tg.gain);const lp=LP(6000,g);tg.connect(lp);
  const s=bars.reduce((a,b)=>a+b,0)||1;bars.forEach((b,i)=>b&&O('sine',f*ratios[i],tg,Math.pow(b/8,1.4)*b/s*2.2,(Math.random()-.5)*3));
  if(perc){const pv=O('sine',f*(perc===3?3:2),g,.5);decayFall(pv.out,.22)}
  N(g,'highpass',3500,.7,.07,.025);atk=.008;rel=.07;peak=.5;wet=.16}
 else if(cur==='pipe'){const lp=LP(f*4+900,g);O('sawtooth',f,lp,.3,-4);O('sawtooth',f,lp,.3,4);O('sawtooth',f*2,lp,.15);O('sine',f*.5,g,.3);
  N(g,'bandpass',f*2,2,.12,.09);atk=.07;rel=.4;peak=.24;wet=.5}
 else if(cur==='piano'){const base=Math.max(1.3,7-(mm-36)*.07),B=.0004,lp=LP(Math.min(11000,f*7+1200),g);
  for(let n=1;n<=9;n++){const fr=f*n*Math.sqrt(1+B*n*n),a=.5/Math.pow(n,1.05),T=base/(1+.55*(n-1));[-2.2,2.2].forEach(d=>{const v=O('sine',fr,lp,a,d);decayFall(v.out,T)})}
  N(g,'lowpass',1800,.5,.18,.035);atk=.003;rel=.28;peak=.55;wet=.2}
 else if(cur==='harp'){const base=Math.max(1.2,4.2-(mm-48)*.04),lp=LP(Math.min(9000,f*6+1500),g);
  for(let n=1;n<=6;n++){const v=O('sine',f*n,lp,.55/Math.pow(n,1.4));decayFall(v.out,base/(1+.7*(n-1)))}
  N(g,'bandpass',3200,1.2,.12,.02);atk=.003;rel=.35;peak=.6;wet=.32}
 else if(cur==='strings'){const lp=LP(2600,g);[-9,0,9].forEach(d=>{const v=O('sawtooth',f,lp,.14,d);LFO(5.3,f*.004,v.x.frequency)});O('sawtooth',f*.5,lp,.08);
  N(g,'bandpass',f*3,.8,.015);atk=.35;rel=.55;peak=.32;wet=.32}
 else if(cur==='flute'){const a=O('sine',f,g,.7);O('sine',f*2,g,.12);O('sine',f*3,g,.04);LFO(5,f*.003,a.x.frequency);
  N(g,'bandpass',Math.min(f*2.5,9000),1.2,.04);atk=.07;rel=.18;peak=.5;wet=.26}
 else if(cur==='choir'){const bus=ctx.createGain();[-10,0,10].forEach(d=>{const v=O('sawtooth',f,bus,.18,d);LFO(5,f*.004,v.x.frequency)});
  [[800,6,1],[1150,8,.6],[2900,10,.3],[3500,10,.15]].forEach(([fq,q,gn])=>{const b=ctx.createBiquadFilter();b.type='bandpass';b.frequency.value=fq;b.Q.value=q;const gg=ctx.createGain();gg.gain.value=gn*2.5;bus.connect(b);b.connect(gg);gg.connect(g)});
  atk=.3;rel=.55;peak=.5;wet=.4}
 else{const P=[[1,.5,5],[2.01,.3,4],[2.76,.25,3],[4.07,.15,2],[5.43,.1,1.4]];P.forEach(([r,a,T])=>{const v=O('sine',f*r,g,a);decayFall(v.out,T)});
  N(g,'highpass',4000,.7,.1,.012);atk=.002;rel=.7;peak=.5;wet=.38}
 const sg=ctx.createGain();sg.gain.value=wet;g.connect(master);g.connect(sg);sg.connect(reverb);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+atk);
 return{g,o,rel,sg}}
function stopV(v){const t=ctx.currentTime;v.g.gain.cancelScheduledValues(t);v.g.gain.setValueAtTime(Math.max(v.g.gain.value,.0001),t);v.g.gain.exponentialRampToValueAtTime(.0001,t+v.rel);v.o.forEach(x=>{try{x.stop(t+v.rel+.05)}catch(e){}});setTimeout(()=>{try{v.g.disconnect();v.sg.disconnect()}catch(e){}},(v.rel+.3)*1000)}
// ===== AMOSTRAS: primeiro a pasta sons/, depois a internet =====
const SONS_BASE='sons/';   // pasta local: sons/<instrumento>/C4.mp3 (veja o LEIA-ME)
const SF_BASE='https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/';
const GM={organ:'drawbar_organ',      // órgão eletrônico
          pipe:'church_organ',        // órgão de tubos
          piano:'acoustic_grand_piano',
          harp:'orchestral_harp',
          strings:'string_ensemble_1',
          flute:'flute',
          choir:'choir_aahs',
          bells:'tubular_bells'};
const SUST={organ:1,pipe:1,strings:1,flute:1,choir:1};
const WETS={organ:.12,pipe:.4,piano:.15,harp:.25,strings:.3,flute:.22,choir:.35,bells:.3};
const samp={};
const FLAT=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'],SHARP=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],CS=['C','Cs','D','Ds','E','F','Fs','G','Gs','A','As','B'];
let lastErr='';
const octv=m=>Math.floor(m/12)-1;
async function getBuf(url){try{const r=await fetch(url);if(!r.ok){lastErr='HTTP '+r.status;return null}
 return await ctx.decodeAudioData(await r.arrayBuffer())}catch(e){lastErr=String(e&&e.message||e);return null}}
async function fetchNote(S,m){for(const u of S.make(m)){const b=await getBuf(u);if(b)return b}return null}
async function loadInst(inst){if(!ctx||!GM[inst])return;
 const old=samp[inst];if(old&&(old.ok||old.loading))return;if(old&&Date.now()-old.t<8000)return;
 const S=samp[inst]={ok:false,buf:{},loading:true,t:Date.now(),src:''};lastErr='';showSrc();
 let first=null;
 for(const ext of ['mp3','ogg','wav']){first=await getBuf(SONS_BASE+inst+'/C4.'+ext);
  if(first){S.src='pasta sons';S.make=m=>[...new Set([FLAT,SHARP,CS].map(N=>SONS_BASE+inst+'/'+encodeURIComponent(N[m%12]+octv(m))+'.'+ext))];break}}
 if(!first){first=await getBuf(SF_BASE+GM[inst]+'-mp3/C4.mp3');
  if(first){S.src='internet';S.make=m=>[SF_BASE+GM[inst]+'-mp3/'+FLAT[m%12]+octv(m)+'.mp3']}}
 if(!first){S.loading=false;showSrc();return}
 S.buf[60]=first;S.ok=true;showSrc();
 const todo=[];for(let m=LO;m<=HI;m+=2)if(m!==60)todo.push(m); // uma nota a cada 2 semitons; o resto é afinado por aproximação
 let i=0;const worker=async()=>{while(i<todo.length){const m=todo[i++];const x=await fetchNote(S,m);if(x){S.buf[m]=x;showSrc()}}};
 await Promise.all([worker(),worker(),worker(),worker()]);S.loading=false;showSrc()}
function showSrc(){const S=samp[cur],e=$('#src');if(!e)return;let t;
 if(!S)t='Som: sintetizado';
 else if(S.ok)t='Som: amostras ('+S.src+', '+Object.keys(S.buf).length+' notas'+(S.loading?', baixando…':'')+')';
 else if(S.loading)t='Som: sintetizado (procurando amostras…)';
 else t='Som: sintetizado (amostras não encontradas'+(/^https?:$/.test(location.protocol)?'':' — abra o site por http/https, não direto do arquivo')+')';
 e.textContent=t;
 const dn=$('#dbnote');if(dn)dn.textContent=cur==='organ'&&S&&S.ok&&!orgSynth?'Registros só valem no som sintetizado (aba Órgão).':''}
function nearest(S,m){let best=null,d=1e9;for(const k in S.buf){const x=Math.abs(k-m);if(x<d){d=x;best=+k}}return best}
function mkSample(m){const S=samp[cur],mm=m+trans,t=ctx.currentTime,k=nearest(S,m);
 const src=ctx.createBufferSource(),g=ctx.createGain(),sg=ctx.createGain();src.buffer=S.buf[k];
 src.playbackRate.value=Math.pow(2,(mm-k)/12);
 if(SUST[cur]&&src.buffer.duration>1.2){src.loop=true;src.loopStart=src.buffer.duration*.3;src.loopEnd=src.buffer.duration*.9}
 src.connect(g);g.connect(master);sg.gain.value=WETS[cur]||.2;g.connect(sg);sg.connect(reverb);
 const a=SUST[cur]?.02:.002;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.9,t+a);src.start(t);
 return{g,o:[src],rel:SUST[cur]?.15:.35,sg}}
function on(m,src){audio();if(held[m]&&held[m].size){held[m].add(src);return}held[m]=new Set([src]);$('#lastN').textContent=NN[m%12]+(Math.floor(m/12)-1);if(active[m]){stopV(active[m]);delete active[m]}active[m]=mk(m);paint(m,1)}
function off(m,src){if(!held[m])return;held[m].delete(src);if(held[m].size)return;paint(m,0);if(!sus)rel(m)}
function rel(m){if(active[m]&&!(held[m]&&held[m].size)){stopV(active[m]);delete active[m]}}
function setSus(v){sus=v;$('#sus').classList.toggle('on',v);$('#sus').textContent=v?'Pedal ligado':'Pedal';if(!v)Object.keys(active).forEach(rel)}
const paint=(m,s)=>{const e=document.getElementById('k'+m);e&&e.classList.toggle('p',!!s);updChord()};
