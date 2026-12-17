(()=>{
const sky=document.getElementById('sky'),host=sky.parentElement,ctx=sky.getContext('2d'),tau=2*Math.PI;
const glints=[[7,30,11],[21,14,6],[55,18,8],[85,21,15],[95,41,7],[10,65,7],[88,68,10],[14,83,6],[69,87,5],[95,77,6]];
const headline=host.querySelector('h1');
function sparkle(parent,x,y,r,i){
 const s=document.createElement('i');
 s.className='spark';s.setAttribute('aria-hidden','true');
 s.style.cssText='left:'+x+'%;top:'+y+'%;width:'+r+'px;animation-delay:-'+i*.731+'s;animation-duration:'+(2.5+i%4*.7)+'s';
 parent.append(s)
}
glints.forEach(([x,y,r],i)=>sparkle(host,x,y,r,i));
[[10,26,14],[32,46,8],[59,9,13],[74,60,7],[90,13,17]].forEach(([x,y,r],i)=>sparkle(headline,x,y,r,i));
function paint(){
 const w=host.clientWidth,h=host.clientHeight;
 if(!w||!h)return;
 const ratio=Math.min(devicePixelRatio||1,2.5);
 sky.width=Math.round(w*ratio);sky.height=Math.round(h*ratio);
 ctx.scale(ratio,ratio);ctx.globalCompositeOperation='lighter';
 let rand=101;
 function r(){rand=(Math.imul(1664525,rand)+1013904223)>>>0;return rand/4294967296}
 function dot(x,y,size,col,opacity){
 ctx.globalAlpha=opacity;ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,size,0,tau);ctx.fill()
 }
 function halo(x,y,size,col,alpha){
 const g=ctx.createRadialGradient(x,y,0,x,y,size);
 g.addColorStop(0,col);g.addColorStop(.36,col+'46');g.addColorStop(1,col+'00');
 ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(x-size,y-size,2*size,2*size)
 }
 const colors=['#aaf5ff','#fcfbff','#a4baff','#ffcbf2','#cca3ff'];
 for(let i=0;i<Math.round(w*h/240);i++){
  let x=r()*w,y=r()*h,k=r()**5,co=colors[i%5];dot(x,y,.26+k*.84,co,.15+r()*.66);
  if(k>.84)halo(x,y,4+k*3,co,.19)
 }
 function boom(x,y,size,co,n,strength){
 halo(x,y,size,co,.085*strength);halo(x,y,16,co,.42*strength);
 dot(x,y,1.4,'#ffffff',strength);
 for(let a=0;a<n;a++){
 const theta=(a+r()*.8)*tau/n,dist=size*(.27+r()*.78),dx=Math.cos(theta)*dist,dy=Math.sin(theta)*dist,
 fall=dist*(.17+r()*.36),alpha=(.27+r()*.65)*strength;
 const tone=a%6?co:'#f6ffff', thick=.21+r()*.78;
 let step=.013+r()*.012;
 for(let t=.055+r()*.22;t<1;t+=step){
 let u=x+dx*t,v=y+dy*t+fall*t*t;
 let opacity=alpha*(.18+.82*Math.sin(t*2.9))*(.45+r()*.72);
 ctx.beginPath();ctx.lineWidth=thick*(1-t*.62);ctx.globalAlpha=opacity;
 ctx.strokeStyle=tone;ctx.moveTo(u,v);ctx.lineTo(u+dx*step*.91,v+(dy+2*fall*t)*step*.91);ctx.stroke();
 if(r()>.54)dot(u+(r()-.5)*t*4,v+(r()-.5)*t*4,thick*r(),tone,opacity*.96);
 if(t>1-step*1.4&&r()>.38){dot(u,v,thick*1.12,tone,alpha);halo(u,v,4,tone,.16)}
 }
 }
 }
 const s=Math.min(h*.71,w);
 boom(.12*w,.195*h,.34*s,'#91d5ff',89,.96);
 boom(.92*w,.23*h,.355*s,'#e2acff',97,.9);
 boom(.68*w,.118*h,.145*s,'#ffc8ed',57,.73);
 boom(.015*w,.76*h,.21*s,'#aaa6ff',71,.66);
 boom(.98*w,.81*h,.26*s,'#a7fff3',63,.85);
 for(let i=0;i<w*2.7;i++){
 const x=r()*w,y=h-Math.pow(r(),3)*h*.21-3*Math.sin(x/37),co=colors[i%5];
 dot(x,y,r()*.87,co,r()*.92)
 }
}
new ResizeObserver(paint).observe(host);
const clock=document.getElementById('clock'),tag=host.querySelector('.tag');
const deadline=Date.parse('2027-01-01T00:00:00-03:00');
const units=['Dias','Horas','Min','Seg'];
clock.innerHTML=units.map(x=>'<div><b>00</b><span>'+x+'</span></div>').join('');
const digits=clock.querySelectorAll('b');
function tick(){
 const sec=Math.floor((deadline-Date.now())/1000);
 if(sec<0){clock.hidden=true;tag.textContent='Feliz 2027!';return}
 const t=[Math.floor(sec/86400),Math.floor(sec/3600)%24,Math.floor(sec/60)%60,sec%60];
 digits.forEach((v,i)=>{const val=String(t[i]).padStart(2,'0');if(v.textContent!==val)v.textContent=val})
}
tick();setInterval(tick,1000);
})();
