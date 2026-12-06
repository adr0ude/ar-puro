/*
 * Lâmpada de boteco pendurada na corda (física verlet), desenhada num canvas.
 * startLamp devolve a função que desliga tudo (usada no unmount do componente).
 */
import Snd from './sound.js';

export function startLamp(cv, scene, isBlocked) {
const cx=cv.getContext('2d');let raf=0;const offs=[];
const on_=(tg,ev,fn,opt)=>{tg.addEventListener(ev,fn,opt);offs.push(()=>tg.removeEventListener(ev,fn,opt))};
const N=16;let W=0,H=0,dpr=1,seg=10,len=200,ax=0,pts=[],on=true,drag=false,gx=0,gy=0,mx=-999,my=-999,pmx=-999,pmy=-999,moved=0,dx0=0,dy0=0,t=0,hint=1,touched=false;
function setup(){
  dpr=devicePixelRatio||1;W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;
  const mob=innerWidth<=700,r=scene.getBoundingClientRect();
  ax=mob?innerWidth*.86:r.left+scrollX+r.width*.06;
  len=mob?120:Math.min(280,Math.max(180,H*.28));seg=len/(N-1);
  pts=Array.from({length:N},(_,i)=>({x:ax,y:i*seg,px:ax-i*.22,py:i*seg})); // entra já balançando
}
const bulb=()=>{const B=pts[N-1],P=pts[N-2],dx=B.x-P.x,dy=B.y-P.y,d=Math.hypot(dx,dy)||1;return{B,ux:dx/d,uy:dy/d,rot:Math.atan2(-dx,dy)}};
function step(){
  for(let i=1;i<N;i++){const p=pts[i];let vx=(p.x-p.px)*.993,vy=(p.y-p.py)*.993;const sp=Math.hypot(vx,vy);if(sp>28){vx*=28/sp;vy*=28/sp}p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+.45}
  if(!drag&&pmx>-900){const vx=mx-pmx,vy=my-pmy;if(vx||vy)for(let i=2;i<N;i++){const p=pts[i];if(Math.hypot(p.x-mx,p.y-my)<26){p.x+=vx*.3;p.y+=vy*.15}}}
  let tx=mx-gx,ty=my-gy;
  if(drag){const dx=tx-ax,dy=ty,d=Math.hypot(dx,dy);if(d>len){tx=ax+dx*len/d;ty=dy*len/d}}
  for(let k=0;k<26;k++){
    pts[0].x=ax;pts[0].y=-6;if(drag){pts[N-1].x=tx;pts[N-1].y=ty}
    for(let i=0;i<N-1;i++){const a=pts[i],b=pts[i+1],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,f=(d-seg)/d;
      let wa=.5,wb=.5;if(i===0){wa=0;wb=1}else if(i===N-2){wa=drag?1:.75;wb=drag?0:.25} // lâmpada pesa mais
      a.x+=dx*f*wa;a.y+=dy*f*wa;b.x-=dx*f*wb;b.y-=dy*f*wb}
  }
  pmx=mx;pmy=my;
}
function rope(){
  cx.lineCap='round';cx.lineJoin='round';
  const path=()=>{cx.beginPath();cx.moveTo(pts[0].x,pts[0].y);for(let i=1;i<N-1;i++)cx.quadraticCurveTo(pts[i].x,pts[i].y,(pts[i].x+pts[i+1].x)/2,(pts[i].y+pts[i+1].y)/2);cx.lineTo(pts[N-1].x,pts[N-1].y)};
  path();cx.strokeStyle='#5c4524';cx.lineWidth=10;cx.stroke();
  path();cx.strokeStyle='#c8a468';cx.lineWidth=7.5;cx.stroke();
  // torção do sisal: riscos diagonais ao longo da corda
  cx.lineWidth=1.6;let acc=0;
  for(let i=0;i<N-1;i++){const a=pts[i],b=pts[i+1],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,nx=-uy,ny=ux;
    for(let s=(5-acc%5);s<d;s+=5){const x=a.x+ux*s,y=a.y+uy*s;
      cx.strokeStyle='#7d5f33';cx.beginPath();cx.moveTo(x+nx*3.4-ux*2.2,y+ny*3.4-uy*2.2);cx.lineTo(x-nx*3.4+ux*2.2,y-ny*3.4+uy*2.2);cx.stroke();
      cx.strokeStyle='rgba(240,214,160,.55)';cx.beginPath();cx.moveTo(x+nx*2.6-ux*.4,y+ny*2.6-uy*.4);cx.lineTo(x+nx*.4+ux*1.2,y+ny*.4+uy*1.2);cx.stroke()}
    acc+=d}
}
function lampBody(fl){
  const {B,rot}=bulb();
  cx.save();cx.translate(B.x,B.y);cx.rotate(rot);
  // nó
  cx.lineWidth=1.4;
  [[0,-14,7],[-7,-6,8],[7,-6,8],[-8,4,8],[8,4,8],[0,-2,9],[0,8,8]].forEach(([x,y,r])=>{
    cx.fillStyle='#c8a468';cx.strokeStyle='#5c4524';cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();cx.stroke();
    cx.strokeStyle='#7d5f33';cx.beginPath();cx.moveTo(x-r*.6,y-r*.3);cx.lineTo(x+r*.5,y+r*.5);cx.moveTo(x-r*.2,y-r*.7);cx.lineTo(x+r*.7,y);cx.stroke()});
  // bocal
  cx.fillStyle='#161616';cx.beginPath();cx.roundRect(-14,13,28,15,3);cx.fill();
  cx.fillStyle='#3a3a3a';cx.fillRect(-14,16,28,2);cx.fillRect(-14,22,28,1.5);
  // vidro
  const glass=new Path2D('M-9 28 C-10 37 -23 47 -23 68 C-23 87 -12 98 0 100 C12 98 23 87 23 68 C23 47 10 37 9 28 Z');
  const g=cx.createRadialGradient(0,66,2,0,66,36);
  if(on){g.addColorStop(0,`rgba(255,214,130,${.85*fl})`);g.addColorStop(.6,`rgba(214,128,40,${.55*fl})`);g.addColorStop(1,'rgba(110,60,20,.55)')}
  else{g.addColorStop(0,'rgba(120,100,70,.35)');g.addColorStop(1,'rgba(60,48,34,.55)')}
  cx.fillStyle=g;cx.fill(glass);cx.strokeStyle='rgba(255,232,190,.45)';cx.lineWidth=1.2;cx.stroke(glass);
  // filamento
  if(on){cx.shadowColor='#ffb347';cx.shadowBlur=16*fl}
  cx.strokeStyle=on?`rgba(255,${(205+45*fl)|0},140,${Math.min(1,fl+.05)})`:'#6a5640';cx.lineWidth=1.2;
  for(let k=-2;k<=2;k++){cx.beginPath();cx.moveTo(k*1.6,30);cx.lineTo(k*4.4,48);for(let j=1;j<=9;j++)cx.lineTo(k*4.4+(j%2?1.8:-1.8),48+j*4);cx.lineTo(k*1.4,92);cx.stroke()}
  cx.shadowBlur=0;
  // reflexo e ponta
  cx.strokeStyle='rgba(255,255,255,.4)';cx.lineWidth=2.4;cx.beginPath();cx.moveTo(-15,52);cx.quadraticCurveTo(-19,68,-13,84);cx.stroke();
  cx.fillStyle='rgba(255,230,180,.6)';cx.beginPath();cx.arc(0,101,1.8,0,7);cx.fill();
  cx.restore();
}
function draw(){
  cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);
  const fl=on?.9+.06*Math.sin(t*.11)+.04*Math.sin(t*.37)-(Math.random()<.006?.35:0):0;
  const {B,ux,uy}=bulb(),lx=B.x+ux*66,ly=B.y+uy*66;
  if(on){cx.globalCompositeOperation='lighter';
    const R=Math.min(560,Math.max(320,W*.45)),a=cx.createRadialGradient(lx,ly,0,lx,ly,R);
    a.addColorStop(0,`rgba(255,170,70,${.2*fl})`);a.addColorStop(.3,`rgba(255,140,50,${.07*fl})`);a.addColorStop(1,'rgba(255,130,40,0)');
    cx.fillStyle=a;cx.fillRect(0,0,W,H);cx.globalCompositeOperation='source-over'}
  rope();lampBody(fl);
  if(on){cx.globalCompositeOperation='lighter';const h=cx.createRadialGradient(lx,ly,0,lx,ly,80);
    h.addColorStop(0,`rgba(255,200,110,${.45*fl})`);h.addColorStop(1,'rgba(255,170,70,0)');cx.fillStyle=h;cx.beginPath();cx.arc(lx,ly,80,0,7);cx.fill();cx.globalCompositeOperation='source-over'}
  if(hint>0){cx.globalAlpha=hint;cx.fillStyle='#f1ece0';cx.font='22px "Caveat Brush",cursive';
    const mob=innerWidth<=700;cx.textAlign=mob?'right':'left';const sx=mob?Math.min(W-8,lx+30):lx+40,sy=mob?ly+66:ly+6;cx.fillText(innerWidth<=700?'arrasta a lâmpada':'arrasta ou clica',sx,sy);cx.globalAlpha=1;cx.textAlign='left';
    if(touched)hint=Math.max(0,hint-.03)}
}
const loop=()=>{t++;step();draw();raf=requestAnimationFrame(loop)};
const local=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const onBulb=(x,y)=>{const {B,ux,uy}=bulb();return Math.hypot(x-(B.x+ux*58),y-(B.y+uy*58))<46};
on_(window,'pointermove',e=>{[mx,my]=local(e);if(drag){moved=Math.max(moved,Math.hypot(mx-dx0,my-dy0));e.preventDefault()}
  else document.documentElement.style.cursor=onBulb(mx,my)&&!isBlocked()?'grab':''},{passive:false});
on_(window,'pointerdown',e=>{if(isBlocked())return;const [x,y]=local(e);if(!onBulb(x,y))return;
  const B=pts[N-1];drag=true;moved=0;dx0=x;dy0=y;touched=true;mx=pmx=x;my=pmy=y;gx=x-B.x;gy=y-B.y;
  document.documentElement.style.cursor='grabbing';document.body.style.userSelect='none';e.preventDefault()});
const up=()=>{if(!drag)return;drag=false;if(moved<6){on=!on;Snd.lamp(on)}document.documentElement.style.cursor='';document.body.style.userSelect=''};
on_(window,'pointerup',up);on_(window,'pointercancel',up);
on_(window,'touchstart',e=>{const t0=e.touches[0];if(!t0)return;const [x,y]=local(t0);if(onBulb(x,y))e.preventDefault()},{passive:false});
on_(window,'touchmove',e=>{if(drag)e.preventDefault()},{passive:false});
on_(document.documentElement,'pointerleave',()=>{mx=my=pmx=pmy=-999});
let rw=innerWidth;on_(window,'resize',()=>{if(innerWidth!==rw){rw=innerWidth;setup()}else{H=cv.clientHeight;cv.height=H*dpr}});
setup();(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>{if(offs.length)setup()});loop();
return ()=>{cancelAnimationFrame(raf);offs.splice(0).forEach(f=>f());document.documentElement.style.cursor=''};
}
