
const clock=document.querySelector('time'),fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'});
function tick(){clock.textContent=fmt.format(new Date())+' IST'}tick();setInterval(tick,10000);
const c=document.querySelector('canvas'),ctx=c.getContext('2d'),btn=document.querySelector('.motion');
let w,h,small,t=0,last=0,on=!matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true;
const doc=document.documentElement;
const opening=()=>doc.classList.contains('opening');
let start=performance.now();
function finish(){doc.classList.remove('opening');draw()}
if(document.querySelector('#skip')){
 document.querySelector('#skip').onclick=finish;
 document.addEventListener('keydown',e=>{if(opening()&&['Escape','Tab'].includes(e.key))finish()});
 document.querySelector('#replay').onclick=()=>{
  window.scrollTo({top:0,behavior:'instant'});
  start=performance.now();doc.classList.add('opening');
  if(!on){on=true;state();if(visible)requestAnimationFrame(loop)}
  draw()
 };
}
function size(){w=c.clientWidth;h=c.clientHeight;small=w<=760;let d=Math.min(2,devicePixelRatio);c.width=w*d;c.height=h*d;ctx.setTransform(d,0,0,d,0,0);draw()}
function draw(){
ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
const H=small?Math.min(390,h*.47):h,Y=small?h-1.01*H:0;
let seed=99;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
ctx.fillStyle='#79fbe7';
for(let i=0;i<w*1.4;i++){let x=rand()*w,y=rand()*h;ctx.globalAlpha=rand()*.52;let s=rand()*1.55;ctx.fillRect(x,y,s,s)}
if(shape!=='wave'){sculpt(H,Y);return}
let progress=opening()?Math.min(1,(performance.now()-start)/2130):1;
if(progress>=1)doc.classList.remove('opening');
let N=small?100:155;
for(let j=0;j<N;j++){
let z=j/N,phase=t*.55+z*4, k=Math.sin(z*10+t*.4),a=.22+.44*Math.pow(Math.cos(z*10),4);
ctx.fillStyle=j%5===0?'#bcfff4':z<.52?'#26e8cb':'#10aac6';ctx.globalAlpha=a;
ctx.beginPath();
for(let x=0;x<w+5;x+=small?4:5){
let u=x/w*(small?.78:1)+(small?.18:0),m=u-.79+.15*Math.sin(z*5+.4)+.035*Math.sin(t*.6);
let y=Y+H*(.65+.27*z-.47*Math.exp(-m*m*36)*(.84+.16*k)+.086*Math.sin(u*12+phase)+.045*Math.sin(u*18-z*6-t*.45));
if(progress<1){
 const phase=Math.max(0,Math.min(1,(progress-.21*z)/.77)),ease=phase*phase*(3-2*phase);
 const angle=u*6.283+z*3+progress*3.8,orbit=Math.min(w,h)*(.04+.23*z)*(.42+.58*Math.sin(progress*Math.PI));
 const depth=1/(1-.37*Math.cos(angle));
 const X=w*.5+orbit*Math.cos(angle)*depth,Y0=h*.5+orbit*Math.sin(angle)*depth*.48+orbit*Math.cos(angle)*.33;
 const px=X+(x-X)*ease,py=Y0+(y-Y0)*ease;
 ctx.fillRect(px,py,1.4*depth,1.4*depth);
 if(j%6===0)ctx.lineTo(px,py);
 continue;
}
let r=.64+z*.72+rand()*.74;
ctx.fillRect(x+mx*26*(z-.5),y+my*32*(z-.5),r,r);
if(j%6===0)ctx.lineTo(x+mx*26*(z-.5),y+my*32*(z-.5));
if(rand()<.09){let v=rand()*1.5;ctx.fillRect(x+rand()*4,y+(rand()-.5)*H*.17,v,v)}
}
if(j%6===0){ctx.strokeStyle='#23c6b4';ctx.lineWidth=.5;ctx.stroke()}
}
}
function loop(now){if(on&&visible&&now-last>43){t+=Math.min(.08,(now-last)/1000);last=now;draw()}if(on&&visible)requestAnimationFrame(loop)}
function state(){btn.classList.toggle('off',!on);btn.setAttribute('aria-label',on?'Pause animation':'Play animation')}
btn.onclick=()=>{if(opening())finish();on=!on;state();if(on&&visible)requestAnimationFrame(loop)};
visible=false;new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(on&&visible)requestAnimationFrame(loop)}).observe(c);
const shape=document.body.dataset.shape;
let mx=0,my=0;
window.addEventListener('pointermove',e=>{if(on){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}});
state();size();window.addEventListener('resize',size);
function sculpt(H,Y){
 const {sin,cos,PI}=Math,spin=t*.23+mx*.85+.4,tilt=.46+my*.9+.24*sin(t*.32),cs=cos(spin),ss=sin(spin),ct=cos(tilt),st=sin(tilt);
 const scale=small?Math.min(w*.33,119):Math.min(w*.181,H*.347),cx=small?w*.5:w*.767,cy=small?h-161:h*.53;
 const count=small?88:138,steps=small?125:200;
 for(let j=0;j<count;j++){
 const v=j/count*PI*2,cv=cos(v),sv=sin(v);
 ctx.fillStyle=j%9===0?'#cefff6':cv>.1?'#39e8c8':'#2997e6';
 for(let i=0;i<steps;i++){
 const u=i/steps*2*PI;
 let x,y,z;
 if(shape==='sphere'){
 const a=v/2,rad=1+.044*cos(10*u+3*t)*sin(a)**3;
 x=rad*sin(a)*cos(u);y=rad*cos(a);z=rad*sin(a)*sin(u);
 }else if(shape==='helix'){
 const a=u*1.85+(j%2)*PI,r=.52+.14*cv;
 x=r*cos(a);z=r*sin(a);y=(u/PI-1)*.97+.145*sv;
 }else if(shape==='ring'){
 const r=.77+.23*cv+.08*sin(5*u+t);
 x=r*cos(u);y=r*sin(u);z=.26*sv+.19*sin(3*u+t);
 }else{
 const a=2*u,b=3*u,r=.67+.29*cos(b)+.14*cv;
 x=r*cos(a);y=r*sin(a);z=.34*sin(b)+.15*sv;
 }
 const X=x*cs+z*ss,Z=z*cs-x*ss,D=Z*ct+y*st,F=3.8/(3.8-D);
 const px=cx+scale*X*F,py=cy+scale*(y*ct-Z*st)*F;
 ctx.globalAlpha=Math.max(.06,.31+D*.25+.11*cv);
 const size=(j%9===0?1.8:1.28)*F;
 ctx.fillRect(px,py,size,size);
 }
 }
}
const menu=document.querySelector('#menu');
function toggle(open){menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'Close':'Menu'}
menu.onclick=()=>toggle(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){toggle(false);menu.focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('header'))toggle(false)});
const choices=document.querySelectorAll('.choices button');
choices.forEach((b,i)=>b.onclick=()=>{
 choices.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)));
 document.querySelectorAll('.stories article').forEach((a,j)=>a.hidden=i!==j)
});
const cursor=document.querySelector('#cursor');
if(cursor){
 const prices=[10,11,12,12,10,9,10,11],notes=['The paper account starts with $1,000 in cash.','One more observation is needed for the three-sample average.','The price is above the average. A buy is queued for the next sample.','The strategy buys at $12. This is the highest price in the example.','The price falls below the average. The strategy has to wait one more sample to sell.','The strategy sells at $9. The price has fallen 25% since entry.','The price is above the average again. A second buy is queued.','The second buy fills at $11. The paper account still holds units when the replay ends.'];
 cursor.oninput=()=>{let i=+cursor.value;document.querySelector('#point').textContent='Sample '+(i+1)+' · $'+prices[i];document.querySelector('#note').textContent=notes[i];const dot=document.querySelector('#current');dot.setAttribute('cx',30+50*i);dot.setAttribute('cy',30+(12-prices[i])*40);cursor.setAttribute('aria-valuetext','Sample '+(i+1)+' of 8, $'+prices[i])};cursor.oninput();
}
