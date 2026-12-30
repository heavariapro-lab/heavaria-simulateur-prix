// HEAVARIA — habillage 3D : la logique d’origine n’est pas modifiée
(()=>{
const body=document.body,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const make=t=>document.createElement(t);body.classList.add('x3d');
// Ciel d’étoiles en profondeur
const cv=make('canvas');cv.id='x3dSky';body.prepend(cv);const g=cv.getContext('2d');let W,H,mx=0,my=0;
const size=()=>{W=cv.width=innerWidth;H=cv.height=innerHeight};size();addEventListener('resize',()=>{size();draw()});
const dots=Array.from({length:110},()=>({x:Math.random()-.5,y:Math.random()-.5,z:Math.random()}));
addEventListener('pointermove',e=>{mx=e.clientX/W-.5;my=e.clientY/H-.5});
function draw(){g.clearRect(0,0,W,H);for(const d of dots){if(!calm){d.z-=.0009;if(d.z<=.05)d.z=1}const k=.6/(d.z+.25),x=W/2+d.x*W*k-mx*40*k,y=H/2+d.y*H*k-my*40*k;g.fillStyle='rgba('+(d.x>0?'242,154,184':'140,150,255')+','+(1-d.z)*.8+')';g.beginPath();g.arc(x,y,k*1.3,0,7);g.fill()}}
(function loop(){if(!document.hidden)draw();if(!calm)requestAnimationFrame(loop)})();

document.addEventListener('pointermove',e=>{const c=e.target.closest?.('.statcard,.stat,.reservation');if(!c||calm||e.pointerType!=='mouse')return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;c.style.setProperty('--mx',x*r.width+'px');c.style.setProperty('--my',y*r.height+'px');c.style.transform='perspective(800px) rotateX('+(.5-y)*10+'deg) rotateY('+(x-.5)*12+'deg) translateY(-4px)';c.onpointerleave=()=>c.style.transform=''});
})();
