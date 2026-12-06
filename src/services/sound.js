/* Serviço de som: efeitos + pagode sintetizado (original, gerado no navegador).
   A música passa por um passa-baixa e um reverb de sala: soa abafada, como vinda do salão ao lado. */
const Snd = (() => {
let ac=null,master,music,sfx,room,noiseBuf,scrubG,breathG,breathF,timer=null,enabled=true,started=false,step=0,nextT=0;
try{enabled=localStorage.getItem('arpuro-som')!=='off'}catch(e){}
const mtof=m=>440*Math.pow(2,(m-69)/12);
function init(){
  if(ac)return true;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
  ac=new AC();master=ac.createGain();master.gain.value=enabled?1:0;master.connect(ac.destination);
  noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  sfx=ac.createGain();sfx.gain.value=.5;sfx.connect(master);
  const rev=ac.createConvolver();rev.buffer=impulse(2);
  // música: abafada e baixinha
  music=ac.createGain();music.gain.value=0;
  const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1150;lp.Q.value=.6;
  const dry=ac.createGain(),wet=ac.createGain();dry.gain.value=.85;wet.gain.value=.22;
  const mbus=ac.createGain();mbus.gain.value=.16;
  music.connect(lp);lp.connect(dry);lp.connect(rev);rev.connect(wet);dry.connect(mbus);wet.connect(mbus);mbus.connect(master);
  // sala: burburinho e copos (sem o filtro da música)
  room=ac.createGain();room.gain.value=.12;room.connect(master);room.connect(rev);
  scrubG=loopNoise('bandpass',2400,1.1,sfx);
  breathG=loopNoise('bandpass',800,.8,sfx,f=>breathF=f);
  document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend();else if(enabled)ac.resume()});
  return true;
}
function impulse(sec){const n=ac.sampleRate*sec,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3)}return b}
function loopNoise(type,f,q,dest,cb){const s=ac.createBufferSource();s.buffer=noiseBuf;s.loop=true;const fl=ac.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=ac.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(dest);s.start();cb&&cb(fl);return g}
const T=()=>ac.currentTime;
function env(g,t,a,peak,dec){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+dec)}
function tone(dest,{f=440,f2=0,type='sine',t=T(),a=.002,peak=.5,dec=.2,lp=0}){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+a+dec);env(g,t,a,peak,dec);
  if(lp){const fl=ac.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(lp,t);fl.frequency.exponentialRampToValueAtTime(Math.max(200,lp*.25),t+a+dec);o.connect(fl);fl.connect(g)}else o.connect(g);
  g.connect(dest);o.start(t);o.stop(t+a+dec+.05)}
function noise(dest,{type='bandpass',f=1000,f2=0,q=1,t=T(),a=.002,peak=.5,dec=.1}){const s=ac.createBufferSource();s.buffer=noiseBuf;const fl=ac.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+a+dec);fl.Q.value=q;
  const g=ac.createGain();env(g,t,a,peak,dec);s.connect(fl);fl.connect(g);g.connect(dest);s.start(t,Math.random()*1.5);s.stop(t+a+dec+.05)}

/* ----- pagode de fundo de quintal (partido-alto): 2/4, 90 bpm, em Sol ----- */
const BPM=90,SP=60/BPM/4;
// cavaquinho: corda dedilhada (Karplus-Strong), pré-calculada por nota
const ksCache={};
function ks(m,bright=.5){const k=m+'|'+bright;if(ksCache[k])return ksCache[k];
  const sr=ac.sampleRate,f=mtof(m),N=Math.round(sr/f),len=Math.round(sr*.9),b=ac.createBuffer(1,len,sr),y=b.getChannelData(0);
  for(let i=0;i<N;i++)y[i]=(Math.random()*2-1)*(1-bright*.5)+(i<N/2?bright:-bright)*.4; // ataque de palheta
  const dec=.996-Math.max(0,(m-70))*.0006;
  y[N]=dec*y[0];for(let i=N+1;i<len;i++)y[i]=dec*.5*(y[i-N]+y[i-N-1]);
  for(let i=0;i<len;i++)y[i]*=.6;return ksCache[k]=b}
function pluck(m,t,vol,bright=.5){const s=ac.createBufferSource();s.buffer=ks(m,bright);const g=ac.createGain();g.gain.setValueAtTime(vol,t);g.gain.setTargetAtTime(0,t+.22,.08);s.connect(g);g.connect(music);s.start(t);s.stop(t+.9)}
// harmonia: um acorde por compasso [voicing do cavaco, baixo]
const PROG=[[[64,67,71,74],43],[[64,68,71,74],40],[[64,67,69,72],45],[[62,66,69,72],38],
            [[62,66,69,71],47],[[64,68,71,74],40],[[64,67,69,72],45],[[62,66,69,72],38]];
const PART=[1,0,1,1,0,1,0,1, 0,1,0,1,1,0,1,0]; // batida de partido-alto (2 compassos)
const SCALE=[67,69,71,74,76,79,81,83,86];       // pentatônica de Sol para o cavaco solista
let seedV=1;const rnd=()=>{seedV=(seedV*16807)%2147483647;return seedV/2147483647};
const RHY=[[1,0,1,1,0,1,0,0, 1,0,1,0,0,0,0,0],[0,0,1,0,1,1,0,1, 0,1,0,0,1,0,0,0],[1,1,0,1,0,1,1,0, 1,0,0,0,0,0,0,0],[0,0,0,0,1,0,1,1, 0,1,1,0,1,0,0,0]];
let phrase=[];
function makePhrase(block){seedV=1+block*7919;const rhy=RHY[Math.floor(rnd()*RHY.length)];let idx=2+Math.floor(rnd()*4);phrase=rhy.map((on,i)=>{
  if(!on)return 0;idx=Math.max(0,Math.min(SCALE.length-1,idx+[-2,-1,-1,1,1,2][Math.floor(rnd()*6)]));return SCALE[idx]})}
// cuíca: oscilador com glissando + formante, o "uí-uã"
function cuica(t,hi,len=.14,vol=.32){const o=ac.createOscillator(),o2=ac.createOscillator(),bp=ac.createBiquadFilter(),g=ac.createGain();
  o.type='triangle';o2.type='sine';const f0=hi?520:300,f1=hi?820:430;
  o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f1,t+len*.45);o.frequency.linearRampToValueAtTime(f1*.88,t+len);
  o2.frequency.setValueAtTime(f0*2.01,t);o2.frequency.linearRampToValueAtTime(f1*2.01,t+len*.45);
  bp.type='bandpass';bp.frequency.setValueAtTime(hi?1100:700,t);bp.Q.value=2.2;
  const g2=ac.createGain();g2.gain.value=.25;o.connect(bp);o2.connect(g2);g2.connect(bp);bp.connect(g);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.025);g.gain.setValueAtTime(vol,t+len*.7);g.gain.exponentialRampToValueAtTime(.0001,t+len);
  g.connect(music);o.start(t);o2.start(t);o.stop(t+len+.05);o2.stop(t+len+.05)}
const CUICA=[[0,0,.12],[2,1,.1],[3,1,.08],[6,0,.16], [8,0,.1],[10,1,.1],[11,1,.08],[12,0,.1],[14,1,.18]]; // [passo, agudo?, duração]
function play(s,t){
  const bar=Math.floor(s/8)%PROG.length,i=s%8,i16=s%16,[ch,root]=PROG[bar],m=music;
  if(i16===0)makePhrase(Math.floor(s/16)%4+4*(Math.floor(s/64)%2));
  // surdo: marcação no 1 (abafado) e no 2 (aberto); resposta no compasso par
  if(i===0)tone(m,{f:66,f2:54,t,peak:.4,dec:.16});
  if(i===4)tone(m,{f:60,f2:47,t,peak:.95,dec:.6});
  // tantã / rebolo
  if(i===2||i===7||(i===5&&bar%2))tone(m,{f:155,f2:110,t,peak:.35,dec:.15,type:'triangle'});
  // pandeiro discreto: grave e tapa, platinela bem baixinha
  if(i===0||i===4)tone(m,{f:200,f2:150,t,peak:.18,dec:.08});
  if(i===3||i===7)noise(m,{f:2400,q:2.5,t,peak:.07,dec:.03});
  // baixo
  if(i===0)tone(m,{f:mtof(root),t,peak:.5,dec:.32,type:'triangle'});
  if(i===4)tone(m,{f:mtof(root+7),t,peak:.38,dec:.25,type:'triangle'});
  if(i===6)tone(m,{f:mtof(root+(bar%2?5:12)),t,peak:.25,dec:.16,type:'triangle'});
  // cavaquinho base: batida de partido-alto, desce e sobe
  if(PART[i16]){const up=i16%2===1,notes=up?[...ch].slice(1).reverse():ch,acc=(i16===0||i16===3||i16===12)?1:.7;
    notes.forEach((n,k)=>pluck(n,t+k*.011,.33*acc,up?.35:.6))}
  // cavaco solista: frases curtas por cima, só em metade dos blocos
  if(phrase[i16]&&Math.floor(s/16)%2===1)pluck(phrase[i16],t,.42,.7);
  // cuíca chorando
  for(const [st,hi,len] of CUICA)if(st===i16&&(bar>>1)%2===0)cuica(t,hi,len);
  if((bar>>1)%2===1&&(i16===4||i16===12))cuica(t,i16===4,.22,.26);
}
function schedule(){
  if(nextT<T()-.25)nextT=T()+.05; // voltou de segundo plano: não despeja notas atrasadas
  while(nextT<T()+.15){play(step,nextT);nextT+=SP*(step%2?.95:1.05);step=(step+1)%(8*PROG.length*2)}
  if(Math.random()<.0025)clinkAt(room,T()+Math.random()*.3,.04);
}
let lastBreath=null;
function clinkAt(dest,t,v=.12){[[2637,1],[3951,.55],[5274,.3]].forEach(([f,k])=>tone(dest,{f,t,peak:v*k,dec:.9}));}

/* ----- API ----- */
const api={
  unlock(){if(!init())return;if(ac.state==='suspended'&&enabled)ac.resume();
    if(!started&&enabled){started=true;PROG.forEach(([c])=>c.forEach(n=>{ks(n,.6);ks(n,.35)}));SCALE.forEach(n=>ks(n,.7));nextT=T()+.1;timer=setInterval(schedule,25);music.gain.setValueAtTime(0,T());music.gain.linearRampToValueAtTime(1,T()+4)}},
  get on(){return enabled},get started(){return started},
  toggle(){enabled=!enabled;try{localStorage.setItem('arpuro-som',enabled?'on':'off')}catch(e){}
    if(enabled){api.unlock();if(ac){ac.resume();master.gain.setTargetAtTime(1,T(),.1)}}else if(ac){master.gain.setTargetAtTime(0,T(),.05)}},
  ok:()=>ac&&enabled&&ac.state==='running',
  click(){if(!api.ok())return;noise(sfx,{type:'highpass',f:2500,peak:.12,dec:.025});tone(sfx,{f:1400,f2:900,peak:.05,dec:.03,type:'square'})},
  lamp(on){if(!api.ok())return;const t=T();noise(sfx,{f:2600,q:2,t,peak:.45,dec:.015});noise(sfx,{f:1800,q:2,t:t+.045,peak:.3,dec:.015});
    if(on)tone(sfx,{f:100,t:t+.05,a:.02,peak:.05,dec:.35,type:'sawtooth',lp:900})},
  splash(hit){if(!api.ok())return;const t=T();noise(sfx,{f:1500,f2:450,q:.9,t,peak:hit?.6:.35,dec:hit?.28:.18});
    for(let k=0;k<(hit?5:3);k++){const f=900+Math.random()*900;tone(sfx,{f,f2:f*.5,t:t+.03+Math.random()*.15,peak:.12,dec:.06})}
    if(hit)noise(sfx,{type:'highpass',f:3800,t:t+.05,a:.04,peak:.22,dec:.7})},
  burn(){if(!api.ok())return;noise(sfx,{type:'lowpass',f:700,f2:250,peak:.35,dec:.4});tone(sfx,{f:220,f2:110,peak:.1,dec:.3,type:'triangle'})},
  score(streak){if(!api.ok())return;tone(sfx,{f:660*Math.pow(2,Math.min(streak,12)/12),peak:.16,dec:.1,type:'triangle'})},
  level(){if(!api.ok())return;const t=T();tone(sfx,{f:880,t,peak:.18,dec:.18,type:'triangle'});tone(sfx,{f:1320,t:t+.11,peak:.18,dec:.35,type:'triangle'})},
  clink(){if(!api.ok())return;const t=T();clinkAt(sfx,t,.16);clinkAt(sfx,t+.13,.13)},
  win(){if(!api.ok())return;api.clink();noise(room,{f:1100,q:.4,a:.25,peak:.6,dec:1.4})},
  thud(){if(!api.ok())return;tone(sfx,{f:95,f2:48,peak:.6,dec:.35})},
  scrub(amount){if(!api.ok())return;scrubG.gain.cancelScheduledValues(T());scrubG.gain.setTargetAtTime(Math.min(.3,amount*.012),T(),.015);scrubG.gain.setTargetAtTime(0,T()+.06,.06)},
  breath(state){if(!ac||state===lastBreath)return;lastBreath=state;const t=T();if(state==='in'){breathF.frequency.setTargetAtTime(1300,t,.3);breathG.gain.setTargetAtTime(enabled?.09:0,t,.2)}
    else if(state==='out'){breathF.frequency.setTargetAtTime(550,t,.4);breathG.gain.setTargetAtTime(enabled?.06:0,t,.3)}else breathG.gain.setTargetAtTime(0,t,.15)}
};
return api;
})();

export default Snd;
