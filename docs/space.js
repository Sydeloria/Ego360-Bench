(()=>{
const c=document.querySelector('#stars'),ctx=c.getContext('2d');
function draw(){
 const w=c.offsetWidth,h=c.offsetHeight,scale=Math.min(2,devicePixelRatio);
 c.width=w*scale;c.height=h*scale;ctx.scale(scale,scale);
 let seed=1365;const rand=()=> (seed=seed*16807%2147483647)/2147483647;
 for(let i=0;i<w*h/460;i++){
 const x=rand()*w,y=rand()*h,r=.28+rand()**7*1.4;
 ctx.fillStyle='rgba(195,219,255,'+(.14+rand()*.74)+')';
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
 if(r>1.4){ctx.fillRect(x-5,y-.3,10,.6);ctx.fillRect(x-.3,y-5,.6,10)}
 }
 const g=ctx.createLinearGradient(0,0,w,0);
 g.addColorStop(0,'#518cff');g.addColorStop(.45,'#67cfff');g.addColorStop(.78,'#8673fe');g.addColorStop(1,'#cf91ff');
 ctx.fillStyle=ctx.strokeStyle=g;
 for(let j=0;j<68;j++){
 const t=j/68;
 ctx.beginPath();
 for(let x=0;x<=w+4;x+=3){
 const u=x/w,y=h*(.87-.1*Math.sin(u*6+t*3.7)*(.5+t)-.09*Math.cos(u*8-t*1.5)-.24*u**6+.045*t);
 ctx.globalAlpha=.13+.48*Math.pow(t,3);ctx.fillRect(x,y,1.1,1.1);ctx.lineTo(x,y)
 }
 ctx.globalAlpha=.032;ctx.stroke()
 }
}
new ResizeObserver(draw).observe(c.parentNode);
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
c.parentNode.onpointermove=e=>{if(e.pointerType==='mouse')c.style.transform='translate('+((.5-e.clientX/innerWidth)*18)+'px,'+((.5-e.clientY/innerHeight)*12)+'px)'};
})();
