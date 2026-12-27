(()=>{
const $=s=>document.querySelector(s), c=$('#pano'), v=$('#viewer'),spin=$('#spin'),tabs=[...document.querySelectorAll('.modes button')];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let mode=0,yaw=0,pitch=.28,fov=95,run=!reduce,drag=null,scene='cook',visible=true,dirty=true,tour=0;
const opts={alpha:true,antialias:false,depth:false};
const modern=c.getContext('webgl2',opts);
const gl=modern||c.getContext('webgl',opts);
let render,load,planet=0,aim=null,hero=0;
const round=()=>mode===0||mode===3;
if(gl){
 const prog=gl.createProgram();
 function shader(type,src){
   if(modern){
    const vertex=type===gl.VERTEX_SHADER;
    src='#version 300 es\n'+src.replace('attribute ','in ').replace('varying ',vertex?'out ':'in ')
     .replace('precision highp float;', 'precision highp float; out vec4 color;')
     .replace('gl_FragColor','color').replace('texture2D(','texture(');
   }
   const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(prog,sh);
 }
 shader(gl.VERTEX_SHADER,'attribute vec2 p; varying vec2 q;void main(){q=p;gl_Position=vec4(p,0.,1.);}');
 shader(gl.FRAGMENT_SHADER,`precision highp float;
 varying vec2 q; uniform sampler2D tex;uniform vec4 state;uniform float bend;uniform bool fast;uniform float quickLod;uniform vec2 pixel;
 const float pi=3.141592654;
 // Differentiate unwrapped longitudes to avoid a soft vertical seam.
 vec3 samplePano(vec2 uv){
 #if __VERSION__ >= 300
 if(fast)return textureLod(tex,uv,quickLod).rgb;
 vec2 dx=dFdx(uv),dy=dFdy(uv);
 dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
 return textureGrad(tex,uv,dx*.88,dy*.88).rgb;
 #else
 return texture2D(tex,vec2(fract(uv.x),uv.y)).rgb;
 #endif
 }
 void main(){
 float y=state.x,t=state.y,m=state.z;
 vec2 uv;
 if(m>1.5){uv=vec2(.5+q.x*.5+y/(2.*pi),.5-q.y*.5);}
 else{
 float r=dot(q,q);
 vec3 p;
 if(m<.5){
 r=min(1.,r);
 float angle=mix(asin(sqrt(r)),2.*atan(sqrt(r)*1.45),bend);
 p=vec3(q*(sin(angle)/max(.00001,sqrt(r))),cos(angle));
 t=mix(t,pi*.5,bend);
 }else{p=normalize(vec3(vec2(q.x,q.y*.5)*state.w,1.));}
 vec3 a=vec3(p.x,p.y*cos(t)-p.z*sin(t),p.z*cos(t)+p.y*sin(t));
 uv=vec2(.5+(atan(a.x,a.z)+y)/(2.*pi),.5-asin(clamp(a.y,-1.,1.))/pi);
 }
 vec3 rgb=samplePano(uv);
 if(m<.5){
 float r=dot(q,q);
 if(r>=1.)discard;
 vec3 n=vec3(q,sqrt(1.-r));
 if(!fast){
 vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
 vec3 avg=.25*(samplePano(uv+dx)+samplePano(uv-dx)+samplePano(uv+dy)+samplePano(uv-dy));
 rgb+=clamp(.55*(rgb-avg),-.04,.04);
 }
 // View-space key, cool fill and a narrow atmospheric rim.
 vec3 L=normalize(vec3(-.73,.78,.60));
 float key=smoothstep(-.34,1.,dot(n,L));
 float edge=1.-n.z;
 float volume=(.54+.78*key)*(1.-.63*pow(edge,1.65));
 vec3 base=pow(max(rgb,vec3(0.)),vec3(1.91));
 vec3 lit=base*volume;
 lit+=vec3(.006,.015,.042)*pow(max(0.,dot(n,normalize(vec3(.85,-.65,-.1)))),3.);
 vec3 rim=mix(vec3(.19,.65,1.),vec3(.56,.32,1.),smoothstep(-.3,.95,q.x));
 lit+=rim*(.43+.74*key)*pow(edge,6.8);
 lit+=vec3(.026,.043,.067)*pow(max(0.,dot(n,normalize(vec3(-.55,.54,.67)))),26.);
 vec3 result=mix(lit,base,bend);
 rgb=pow(result,vec3(1./2.2));
 }
 gl_FragColor=vec4(rgb,1.);
 }`);
 gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const p=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
 const loc=gl.getUniformLocation(prog,'state'),texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
 for(let key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 if(modern){
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 }
 const ext=modern&&gl.getExtension('EXT_texture_filter_anisotropic');
 const maxAniso=ext?gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT):1;
 const quickLod=gl.getUniformLocation(prog,"quickLod");
 let size=0;
 const fast=gl.getUniformLocation(prog,'fast');
 let lastFast,slowCount=0,lightweight=false,warmup=8;
 const limit=Math.min(4096,gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
 const bend=gl.getUniformLocation(prog,'bend'),pixel=gl.getUniformLocation(prog,'pixel');
 load=img=>{size=img.width;gl.uniform2f(pixel,1.5/img.width,1.5/img.height);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);if(modern)gl.generateMipmap(gl.TEXTURE_2D);dirty=true};
 render=(moving,elapsed)=>{
 // Keep the full texture. Only reduce sampling on sustained slow motion frames.
 if(moving&&!lightweight){
  slowCount=elapsed>53?slowCount+1:Math.max(0,slowCount-1);
  if(slowCount>=3)lightweight=true;
 }
 const low=moving&&(lightweight||warmup-- > 0);
 if(low!==lastFast){
  gl.uniform1i(fast,low?1:0);
  if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,low?1:maxAniso);
  lastFast=low;
 }
 const scale=low?Math.min(1.5,devicePixelRatio):Math.min(3,Math.max(2,devicePixelRatio));
 const w=Math.min(limit,Math.round(c.clientWidth*scale)),h=Math.round(w*c.clientHeight/c.clientWidth);
 if(c.width!==w||c.height!==Math.floor(h)){c.width=w;c.height=h;gl.viewport(0,0,w,h)}
 if(low)gl.uniform1f(quickLod,Math.max(0,Math.round(Math.log2(Math.max(1,size)/w*(mode===2?1:mode===1?fov/360:.32)))));
 gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(bend,planet);gl.uniform4f(loc,yaw,pitch,round()?0:mode,Math.tan(fov*Math.PI/360));gl.drawArrays(gl.TRIANGLES,0,3);
 };
}else{
 // Canvas fallback for browsers with hardware acceleration disabled.
 const ctx=c.getContext('2d');let data,tw,th;
 load=img=>{let a=document.createElement('canvas');tw=a.width=img.width;th=a.height=img.height;let b=a.getContext('2d');b.drawImage(img,0,0,tw,th);data=b.getImageData(0,0,tw,th).data;dirty=true};
 render=()=>{
 if(!data)return;
 const w=c.width=Math.min(run||drag?740:1440,Math.round(c.clientWidth*devicePixelRatio)),h=c.height=round()?w:Math.round(w/2),im=ctx.createImageData(w,h),d=im.data,theta=pitch*(1-planet)+Math.PI/2*planet,s=Math.sin(theta),co=Math.cos(theta),r=Math.tan(fov*Math.PI/360);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 let x=2*i/w-1,y=1-2*j/h,z=1,k=1,u=x/2,b=-y/2;
 if(mode!==2){
 if(round()){
 const rad=Math.hypot(x,y);if(rad>1)continue;
 const a=(1-planet)*Math.asin(rad)+planet*2*Math.atan(rad*1.45),scale=Math.sin(a)/(rad||1);
 x*=scale;y*=scale;z=Math.cos(a);k=1+(1-planet)*(.13*Math.max(0,-x+y+z)-.32*(1-z)-.08);
 }
 else{x*=r;y*=r*.5}
 u=Math.atan2(x,z*co+y*s)/(2*Math.PI);b=-Math.asin((y*co-z*s)/Math.hypot(x,y,z))/Math.PI;
 }
 let ix=4*(((Math.floor((u+.5+yaw/(2*Math.PI))*tw)%tw+tw)%tw)+Math.min(th-1,Math.floor((b+.5)*th))*tw),di=(i+j*w)*4;
 for(let n=0;n<3;n++)d[di+n]=data[ix+n]*k;d[di+3]=255;
 }ctx.putImageData(im,0,0)
 };
}
function show(name){
 scene=name;
 const request=++hero;
 let sharp=false;
 for(const hd of [false,true]){
 const img=new Image();
 img.onload=()=>{
 if(request!==hero||sharp)return;
 if(hd&&gl&&gl.getParameter(gl.MAX_TEXTURE_SIZE)<img.width)return;
 sharp=hd;load(img);
 };
 if(hd)img.onerror=()=>{img.onerror=null;if(request===hero)img.src='media/'+name+'-hd.webp'};
 img.src='media/'+name+(hd?'-4k':'')+'.webp';
 }
 document.querySelectorAll('.snap').forEach(b=>b.setAttribute('aria-pressed',b.dataset.scene===scene));
}
function auto(on){run=on;const orbit=$(".front");if(on)orbit.unpauseAnimations();else orbit.pauseAnimations();spin.textContent=on?'Ⅱ':'▶';spin.setAttribute('aria-label',on?'Pause rotation':'Start rotation');dirty=true}
function stop(){auto(false);tour=0;aim=null}
function change(n){
 aim=null;mode=n;tour=0;v.classList.toggle('flat',!round());if(!round())planet=0;tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));dirty=true;
}
tabs.forEach((b,i)=>b.onclick=()=>change(i));
function home(name){yaw=0;pitch=.46;fov=95;show(name);change(0);auto(!reduce)}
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
function dive(cx,cy){
 if(mode===1){change(0);return}
 const box=c.getBoundingClientRect(),x=2*(cx-box.left)/box.width-1,y=1-2*(cy-box.top)/box.height;
 let dyaw=x*Math.PI,tilt=-y*Math.PI/2;
 if(round()){
 const rad=Math.min(1,Math.hypot(x,y)),angle=(1-planet)*Math.asin(rad)+planet*2*Math.atan(rad*1.45);
 const f=Math.sin(angle)/(rad||1),t=pitch*(1-planet)+Math.PI/2*planet;
 dyaw=Math.atan2(x*f,Math.cos(angle)*Math.cos(t)+y*f*Math.sin(t));
 tilt=Math.asin(Math.max(-1,Math.min(1,Math.cos(angle)*Math.sin(t)-y*f*Math.cos(t))));
 }
 stop();change(1);aim={start:performance.now(),yaw,pitch,dyaw,tilt};fov=110;
}
let tap=null;
c.onpointerup=e=>{
 if(!drag||Math.hypot(e.clientX-origin.x,e.clientY-origin.y)>6){tap=null;return}
 if(tap&&e.timeStamp-tap.timeStamp<370&&Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)<30){dive(e.clientX,e.clientY);tap=null}
 else tap=e;
};
let origin;
c.onpointerdown=e=>{stop();origin={x:e.clientX,y:e.clientY};drag=e;c.setPointerCapture(e.pointerId)};
c.onpointermove=e=>{
 if(!drag)return;
 yaw-=(e.clientX-drag.clientX)*(mode===2?6.283:3)/c.clientWidth;
 if(mode!==2&&mode!==3)pitch=Math.max(-1.45,Math.min(1.45,pitch+(e.clientY-drag.clientY)*2.6/c.clientWidth));
 drag=e;dirty=true;
};
c.onlostpointercapture=()=>{drag=null;dirty=true};
c.onkeydown=e=>{if(e.key==='Enter'){const b=c.getBoundingClientRect();dive(b.left+b.width/2,b.top+b.height/2);return}if(!e.key.startsWith('Arrow'))return;e.preventDefault();stop();yaw+=({ArrowRight:.12,ArrowLeft:-.12})[e.key]||0;pitch=Math.min(1.45,Math.max(-1.45,pitch+(({ArrowUp:-.1,ArrowDown:.1})[e.key]||0)))};
c.addEventListener('wheel',e=>{if(mode!==1)return;e.preventDefault();stop();fov=Math.min(125,Math.max(38,fov+e.deltaY*.09))},{passive:false});
new ResizeObserver(()=>dirty=true).observe(c);
new IntersectionObserver(([e])=>{visible=e.isIntersecting}).observe(v);
let last=0,ringAngle;
function tiltOrbit(){
 const angle=(-24+13*Math.sin(pitch-.46)*(1-planet)).toFixed(2);
 if(angle===ringAngle)return;
 ringAngle=angle;
 $('#farRing').setAttribute('transform','rotate('+angle+')');
 $('#nearRing').setAttribute('transform','translate(320 260) rotate('+angle+')');
}
function frame(now){
 if(visible&&(dirty||tour||run||aim||planet!==Number(mode===3))&&now-last>(gl?14:50)){
 const delta=Number(mode===3)-planet;
 planet+=reduce||Math.abs(delta)<.002?delta:delta*(1-Math.exp(-Math.min(60,now-last)/170));
 if(aim){
 let u=reduce?1:Math.min(1,(now-aim.start)/700);u=u*u*(3-2*u);
 yaw=aim.yaw+aim.dyaw*u;pitch=aim.pitch+(aim.tilt-aim.pitch)*u;fov=110-45*u;
 if(u===1)aim=null;
 }
 if(tour){
 let u=reduce?1:Math.min(1,Math.max(0,(now-tour-850)/1650));u=u*u*(3-2*u);
 yaw=1.95372*u;pitch=.2913*u;fov=110-42*u;if(u===1)tour=0;
 }
 if(run)yaw+=.00013*Math.min(80,now-last);
 $('#bearing').textContent=mode===1?Math.round(fov)+'° field of view   ·   '+Math.abs(Math.round(Math.atan2(Math.sin(yaw),Math.cos(yaw))*180/Math.PI))+'° '+(Math.sin(yaw)<0?'left':'right'):'';
 const a=(yaw*180/Math.PI%360+360)%360;
 $('#dial').setAttribute('transform','rotate('+(-a)+')');
 $('#angle').textContent='Yaw '+a.toFixed(1)+'°  /  Pitch '+(mode===2?0:mode===3?-90:-pitch*180/Math.PI).toFixed(1)+'°';
 tiltOrbit();render(!!(run||drag||tour||aim||planet!==Number(mode===3)),now-last);last=now;dirty=false;
 }
 requestAnimationFrame(frame)
}
home('cook');requestAnimationFrame(frame)
})();
