(()=>{
const $=s=>document.querySelector(s), c=$('#pano'), v=$('#viewer'),spin=$('#spin'),tabs=[...document.querySelectorAll('.modes button')];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let mode=0,yaw=0,pitch=.28,fov=95,run=!reduce,drag=null,scene='cook',visible=true,dirty=true,tour=0;
const gl=c.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true});
let render,load;
if(gl){
 const prog=gl.createProgram();
 function shader(type,src){
   const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(prog,sh);
 }
 shader(gl.VERTEX_SHADER,'attribute vec2 p; varying vec2 q;void main(){q=p;gl_Position=vec4(p,0.,1.);}');
 shader(gl.FRAGMENT_SHADER,`precision highp float;
 varying vec2 q; uniform sampler2D tex;uniform vec4 state;
 const float pi=3.141592654;
 void main(){
 float y=state.x,t=state.y,m=state.z;
 vec2 uv;float k=1.;
 if(m>1.5){uv=vec2(.5+q.x*.5+y/(2.*pi),.5-q.y*.5);}
 else{
 float r=dot(q,q);
 vec3 p;
 if(m<.5){
 if(r>1.)discard;
 p=vec3(q,sqrt(1.-r));
 k=(.78+.27*max(0.,dot(p,normalize(vec3(-.55,.75,.85)))))*(1.-.42*pow(1.-p.z,2.));
 }else{p=normalize(vec3(vec2(q.x,q.y*.5)*state.w,1.));}
 vec3 a=vec3(p.x,p.y*cos(t)-p.z*sin(t),p.z*cos(t)+p.y*sin(t));
 uv=vec2(.5+(atan(a.x,a.z)+y)/(2.*pi),.5-asin(clamp(a.y,-1.,1.))/pi);
 }
 vec3 rgb=texture2D(tex,vec2(fract(uv.x),uv.y)).rgb;
 if(m<.5){
 float z=sqrt(max(0.,1.-dot(q,q)));
 vec3 light=mix(vec3(.27,.78,1.),vec3(.74,.41,1.),q.x*.5+.5);
 rgb=pow(rgb,vec3(.78));
 float l=dot(rgb,vec3(.299,.587,.114));
 rgb=mix(rgb,light*(l+.10),.35)+light*(.24*pow(1.-z,1.4));
 rgb+=light*(1.2*pow(1.-z,4.)+.35*pow(1.-z,1.8))*2.;
 rgb+=.065*light*step(.88,fract(uv.x*175.))*step(.75,fract(uv.y*88.));
 }
 gl_FragColor=vec4(rgb*k,1.);
 }`);
 gl.linkProgram(prog);gl.useProgram(prog);
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const p=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
 const loc=gl.getUniformLocation(prog,'state'),texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
 for(let key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 load=img=>{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);dirty=true};
 render=()=>{
 const w=Math.round(c.clientWidth*Math.min(devicePixelRatio,2)),h=mode?w/2:w;
 if(c.width!==w||c.height!==Math.floor(h)){c.width=w;c.height=h;gl.viewport(0,0,w,h)}
 gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform4f(loc,yaw,pitch,mode,Math.tan(fov*Math.PI/360));gl.drawArrays(gl.TRIANGLES,0,3);
 };
}else{
 // Canvas fallback for browsers with hardware acceleration disabled.
 const ctx=c.getContext('2d');let data;
 load=img=>{let a=document.createElement('canvas');a.width=1024;a.height=512;let b=a.getContext('2d');b.drawImage(img,0,0,1024,512);data=b.getImageData(0,0,1024,512).data;dirty=true};
 render=()=>{
 if(!data)return;
 const w=c.width=run||drag?340:740,h=c.height=mode?w/2:w,im=ctx.createImageData(w,h),d=im.data,s=Math.sin(pitch),co=Math.cos(pitch),r=Math.tan(fov*Math.PI/360);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 let x=2*i/w-1,y=1-2*j/h,z=1,k=1,u=x/2,b=-y/2;
 if(mode!==2){
 if(!mode){if(x*x+y*y>1)continue;z=Math.sqrt(1-x*x-y*y);k=.74+.26*z}
 else{x*=r;y*=r*.5}
 u=Math.atan2(x,z*co+y*s)/(2*Math.PI);b=-Math.asin((y*co-z*s)/Math.hypot(x,y,z))/Math.PI;
 }
 let ix=4*((Math.floor((u+.5+yaw/(2*Math.PI))*1024)&1023)+Math.min(511,Math.floor((b+.5)*512))*1024),di=(i+j*w)*4;
 for(let n=0;n<3;n++)d[di+n]=data[ix+n]*k;d[di+3]=255;
 }ctx.putImageData(im,0,0)
 };
}
function show(name){
 scene=name;let img=new Image();img.onload=()=>{if(scene===name){
 load(img);
 if(!reduce)c.animate([{opacity:.5,filter:'brightness(1.5)'},{opacity:1,filter:'brightness(1)'}],{duration:480});
 }};img.src='media/'+name+'.webp';
 document.querySelectorAll('.snap').forEach(b=>b.setAttribute('aria-pressed',b.dataset.scene===scene));
}
function auto(on){run=on;const orbit=$(".front");if(on)orbit.unpauseAnimations();else orbit.pauseAnimations();spin.textContent=on?'Ⅱ':'▶';spin.setAttribute('aria-label',on?'Pause rotation':'Start rotation');dirty=true}
function stop(){auto(false);tour=0}
function change(n){
 mode=n;tour=0;v.classList.toggle('flat',!!n);tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));dirty=true;
}
tabs.forEach((b,i)=>b.onclick=()=>change(i));
function home(name){yaw=0;pitch=.28;fov=95;show(name);change(0);auto(!reduce)}
document.querySelectorAll('.snap').forEach(b=>b.onclick=()=>home(b.dataset.scene));
$('#reset').onclick=()=>home(scene);
spin.onclick=()=>{tour=0;auto(!run)};
$('#expand').onclick=async()=>{
 if(document.fullscreenElement)return document.exitFullscreen();
 if(v.classList.contains('full'))return v.classList.remove('full');
 try{await v.requestFullscreen()}catch{v.classList.add('full')}
};
document.addEventListener('keydown',e=>{if(e.key==='Escape')v.classList.remove('full')});
$('#reveal').onclick=()=>{
 stop();show('cook');change(1);yaw=0;pitch=0;fov=110;tour=performance.now();
 if(innerWidth<951)v.scrollIntoView({block:'center'});
};
c.onpointerdown=e=>{stop();drag=e;c.setPointerCapture(e.pointerId)};
c.onpointermove=e=>{
 if(!drag)return;
 yaw-=(e.clientX-drag.clientX)*(mode===2?6.283:3)/c.clientWidth;
 if(mode!==2)pitch=Math.max(-1.45,Math.min(1.45,pitch+(e.clientY-drag.clientY)*2.6/c.clientWidth));
 drag=e;dirty=true;
};
c.onlostpointercapture=()=>{drag=null;dirty=true};
c.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();stop();yaw+=({ArrowRight:.12,ArrowLeft:-.12})[e.key]||0;pitch=Math.min(1.45,Math.max(-1.45,pitch+(({ArrowUp:-.1,ArrowDown:.1})[e.key]||0)))};
c.addEventListener('wheel',e=>{if(mode!==1)return;e.preventDefault();stop();fov=Math.min(125,Math.max(38,fov+e.deltaY*.09))},{passive:false});
new ResizeObserver(()=>dirty=true).observe(c);
new IntersectionObserver(([e])=>{visible=e.isIntersecting}).observe(v);
let last=0;
function frame(now){
 if(visible&&(dirty||tour||run)&&now-last>(gl?20:50)){
 if(tour){
 let u=reduce?1:Math.min(1,Math.max(0,(now-tour-850)/1650));u=u*u*(3-2*u);
 yaw=1.95372*u;pitch=.2913*u;fov=110-42*u;if(u===1)tour=0;
 }
 if(run)yaw+=.00013*Math.min(80,now-last);
 $('#bearing').textContent=mode===1?Math.round(fov)+'° field of view   ·   '+Math.abs(Math.round(Math.atan2(Math.sin(yaw),Math.cos(yaw))*180/Math.PI))+'° '+(Math.sin(yaw)<0?'left':'right'):'';
 const a=(yaw*180/Math.PI%360+360)%360;
 $('#dial').setAttribute('transform','rotate('+(-a)+')');
 $('#angle').textContent='Yaw '+a.toFixed(1)+'°  /  Pitch '+(mode===2?0:-pitch*180/Math.PI).toFixed(1)+'°';
 render();last=now;dirty=false;
 }
 requestAnimationFrame(frame)
}
home('cook');requestAnimationFrame(frame)
})();
