const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
let w,h,horizon,focal,px=0,pz=-12,yaw=-.32,last=0,clock=0;
let seed=17521;
function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const islands=[[-26,40,18,'松影湾'],[55,98,27,'白石洲'],[-88,-72,25,'西岸松林'],[81,-51,20,'浅苇汀'],[4,180,30,'远山水口']].map(([x,z,r,name])=>({x,z,r,name,trees:Array.from({length:65},()=>({x:(random()-.5)*r*1.65,z:(random()-.5)*r*.55,height:3+random()*7,shade:random()}))}));
const glints=Array.from({length:760},()=>({x:random()*440-220,z:random()*440-220,l:.15+random()*.85,phase:random()*6.28}));
const cloudTexture=document.createElement('canvas');cloudTexture.width=1024;cloudTexture.height=160;
const cloudCtx=cloudTexture.getContext('2d'),cloudMap=cloudCtx.createImageData(1024,160);
function hash(a,b){const t=Math.sin(a*37.11+b*91.7)*43758.54;return t-Math.floor(t)}
function noise(x,y,period){const ix=Math.floor(x),iy=Math.floor(y);let fx=x-ix,fy=y-iy;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);const left=hash(ix%period,iy)*(1-fy)+hash(ix%period,iy+1)*fy,right=hash((ix+1)%period,iy)*(1-fy)+hash((ix+1)%period,iy+1)*fy;return left*(1-fx)+right*fx}
for(let y=0;y<160;y++)for(let x=0;x<1024;x++){let v=0;for(let i=0;i<5;i++){const f=8<<i;v+=noise(x*f/1024,y*f/380,f)*(.53/2**i)}const o=(y*1024+x)*4;cloudMap.data.set([253,246,225,Math.max(0,(v-.35)*370)*Math.sin(Math.PI*y/160)],o)}
cloudCtx.putImageData(cloudMap,0,0);
const pads=Array.from({length:65},()=>({x:-4+random()*7,z:-3+random()*5,r:.075+random()*.11,angle:random()*6.28}));
const brush=Array.from({length:115},()=>({x:3+random()*3,z:-4+random()*4,h:.3+random()*.85,lean:random()*.24}));
const waterSurface=document.createElement('canvas'),gl=waterSurface.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false,preserveDrawingBuffer:true});
let waterProgram;
if(gl){
 const frag=`precision highp float;
 uniform vec2 size;uniform vec2 eye;uniform float altitude;uniform float heading,time,lens,level;uniform vec3 wake[16];
 float sea(vec2 p){
  return sin(p.x*.86+p.y*1.45+time*1.7+.6*sin(p.y*.67))*.48+
   sin(p.x*2.1-p.y*2.9+time*1.15+.7*sin(p.x*.8))*.28+
   sin(p.y*5.8+p.x*.9+time*2.4)*.14+sin(p.y*10.1+p.x*2.5-time*3.)*.07;
 }
 float grain(vec2 p){
  return fract(sin(dot(mod(p,1024.),vec2(41.31,289.17)))*4375.545);
 }
 float field(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(grain(i),grain(i+vec2(1.,0.)),f.x),mix(grain(i+vec2(0.,1.)),grain(i+1.),f.x),f.y);
 }
 float detail(vec2 p){
  return .55*field(p)+.27*field(p*2.13)+.13*field(p*4.7)+.05*field(p*11.);
 }
 float caustic(vec2 p){
  vec2 q=p;
  for(int j=0;j<3;j++){
   q=mat2(.8,.6,-.6,.8)*q*1.32+sin(q.yx*1.45+time*.51);
  }
  return pow(max(0.,1.-abs(sin(q.x)+cos(q.y))*.85),7.);
 }
 vec3 reef(vec2 uv){
  float y=uv.y-.57;
  float x=(uv.x-.5)*size.x/size.y;
  vec2 ray=mat2(cos(heading),-sin(heading),sin(heading),cos(heading))*vec2(x/lens,1.);
  float dist=(y>0.?-altitude:14.+altitude)*lens/max(.035,abs(y));
  vec2 point=eye+ray*dist;
  float t=time*.13;
  float shaft=x+y*.47+heading*.7;
  float rays=detail(vec2(shaft*14.,t))*.75+field(vec2(shaft*108.,t))*.25;
  vec3 fog=mix(vec3(.018,.135,.185),vec3(.055,.48,.54),smoothstep(-.56,.42,y));
  float light=exp(-4.*length(vec2(x-.14,y-.46)));
  fog+=vec3(.43,.62,.51)*light+vec3(.15,.32,.28)*rays*rays*uv.y;
  float foam=detail(point*1.4+vec2(t,-t));
  if(y>0.){
   float shimmer=detail(point*vec2(1.8,3.8)+foam*2.-t);
   return fog+vec3(.68,.87,.78)*(shimmer*.54+smoothstep(.56,.8,shimmer))*smoothstep(.12,.5,y)*(.48+light);
  }
  float sand=detail(point*.53);
  float ripple=.5+.5*sin(point.y*9.+point.x*3.+sand*15.);
  float sparkle=caustic(point*.85+foam*.55);
  vec3 bottom=mix(vec3(.035,.18,.18),vec3(.51,.64,.49),sand*sand+.15*foam+.09*ripple);
  bottom+=vec3(.27,.39,.28)*sparkle*(.24+sand);
  return mix(fog,bottom,exp(-.056*dist));
 }
 void main(){vec2 uv=gl_FragCoord.xy/size;
 if(altitude<0.){gl_FragColor=vec4(reef(uv),1.);return;}
 float dy=(1.-uv.y-level);if(dy<=.005){gl_FragColor=vec4(0.);return;}
 float d=altitude*lens/dy;float side=(uv.x-.5)*d*size.x/size.y/lens;
 vec2 p=eye+vec2(d*sin(heading)+side*cos(heading),d*cos(heading)-side*sin(heading));
 p/=max(1.,altitude*.24);float fade=smoothstep(.015,.16,dy);float n=sea(p+vec2(.6*sin(p.y*.48+time*.27),.25*sin(p.x*.8)));
 float displacement=0.;
 for(int i=0;i<16;i++){float age=wake[i].z;
 if(age>=0.&&age<2.8){float edge=length(p-wake[i].xy)-age*1.6;
 displacement+=sin(edge*22.)*exp(-edge*edge*6.)*smoothstep(0.,.14,age)*(1.-age/2.8);}}
 n+=clamp(displacement,-1.,1.)*.38;
 float fine=sin(p.y*18.+2.3*sin(p.x*3.+time)+time*3.);float light=pow(max(0.,n+.12),5.)*fade*(.6+.4*fine);
 float sun=pow(max(0.,cos(heading+atan((uv.x-.5)*size.x/size.y/lens)-.35)),65.);
 gl_FragColor=vec4(mix(vec3(.27,.47,.44),vec3(1.,.96,.79),smoothstep(-.15,.65,n)),(.12+.34*light+sun*light*.6)*fade);
 }`;
 function shader(type,src){const o=gl.createShader(type);gl.shaderSource(o,src);gl.compileShader(o);return o}
 const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,'attribute vec2 pt;void main(){gl_Position=vec4(pt,0.,1.);}'));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,frag));gl.linkProgram(prog);
 if(gl.getProgramParameter(prog,gl.LINK_STATUS)){waterProgram=prog;gl.useProgram(prog);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(prog,'pt');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0)}
}
function waterTexture(){
 if(!waterProgram)return;
 const scale=Math.min(.75,800/w);
 if(waterSurface.width!==Math.round(w*scale)||waterSurface.height!==Math.round(h*scale)){waterSurface.width=Math.round(w*scale);waterSurface.height=Math.round(h*scale);gl.viewport(0,0,waterSurface.width,waterSurface.height)}
 const loc=name=>gl.getUniformLocation(waterProgram,name);
 gl.uniform2f(loc('size'),waterSurface.width,waterSurface.height);gl.uniform2f(loc('eye'),px,pz);gl.uniform1f(loc('altitude'),heightNow);gl.uniform1f(loc('time'),clock%1000);gl.uniform1f(loc('heading'),yaw);gl.uniform1f(loc('lens'),focal/h);gl.uniform1f(loc('level'),horizon/h);const wake=new Float32Array(48);for(let j=0;j<16;j++){const wave=waves[waves.length-1-j];wake.set(wave?[wave.x,wave.z,clock-wave.at]:[0,0,-1],j*3)}gl.uniform3fv(loc('wake[0]'),wake);gl.drawArrays(gl.TRIANGLES,0,3);ctx.save();ctx.globalAlpha=heightNow<0?1:Math.min(1,8/heightNow);ctx.drawImage(waterSurface,0,0,w,h);ctx.restore()
}
const waves=[],keys=new Set();let land=[];
function resize(){w=canvas.clientWidth;h=canvas.clientHeight;const ratio=Math.min(devicePixelRatio,1.6);canvas.width=w*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);horizon=h*.43;focal=Math.max(w*.62,h*.68)}
window.addEventListener('resize',resize);resize();
function project(x,z,y=0){const dx=x-px,dz=z-pz,depth=dx*Math.sin(yaw)+dz*Math.cos(yaw);if(depth<1)return null;const scale=focal/depth;return {x:w/2+(dx*Math.cos(yaw)-dz*Math.sin(yaw))*scale,y:horizon+(heightNow-y)*scale,s:scale}}
function gradient(y,end,stops){const g=ctx.createLinearGradient(0,y,0,end);stops.forEach(([n,c])=>g.addColorStop(n,c));return g}
function ridge(a,k){return .4*Math.sin(a*k)+.24*Math.sin(a*2*k+1)+.18*Math.sin(a*4*k-2)+.09*Math.cos(a*8*k)+.05*Math.sin(a*17*k)}
// Cache the mountain ink wash in a wrapping panorama so its ridges stay in world space.
const ridgeCache=new Map();
function mountain(k,color,base,amp){
 let panorama=ridgeCache.get(k);
 if(!panorama){
  panorama=document.createElement('canvas');panorama.width=3072;panorama.height=230;
  const c=panorama.getContext('2d'),map=c.createImageData(panorama.width,panorama.height);
  c.fillStyle=color;c.fillRect(0,0,1,1);const rgb=c.getImageData(0,0,1,1).data;
  for(let x=0;x<panorama.width;x++){
   const a=2*Math.PI*x/panorama.width;
   const crest=base+amp*(ridge(a,k)+.025*Math.sin(85*a)+.009*Math.cos(187*a));
   const start=Math.max(0,Math.floor(230-crest*800));
   for(let y=start;y<230;y++){
    const below=(y-start)/135;
    const slope=x+Math.sin(a*47)*below*48+below*28;
    const valley=Math.sin(a*106+below*4+Math.sin(a*41))*3;
    const grain=noise((slope+3072)*.062,y*.019,192)*13+noise(x*.25,y*.085,768)*5+hash(x,y)*3-10;
    const value=(grain+valley)*(k===3?.65:1);
    const o=(y*3072+x)*4;for(let n=0;n<3;n++)map.data[o+n]=rgb[n]+value;map.data[o+3]=255;
   }
  }
  c.putImageData(map,0,0);ridgeCache.set(k,panorama)
 }
 // Narrow strips preserve perspective at the left and right edges of a wide viewport.
 for(let x=0;x<w;x+=8){const a=yaw+Math.atan((x-w/2)/focal),a2=yaw+Math.atan((x+8-w/2)/focal);
  const u=((a/(2*Math.PI)%1+1)%1)*3072,span=(a2-a)*3072/(2*Math.PI);
  ctx.drawImage(panorama,Math.min(u,3072-span),0,span,230,x,horizon-h*230/800,8,h*230/800+1)}
}
const forestAtlas=[];
function pineSprite(index){
 const c=document.createElement('canvas');c.width=112;c.height=192;
 const g=c.getContext('2d'),cx=56;let seed=1027+index*917;
 function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 g.fillStyle='#625d49';g.fillRect(cx-1.6,12,3.2,172);
 for(let tier=0;tier<30;tier++){
  const f=(tier+1)/30,y=9+f*153,width=(9+36*f)*(.84+rand()*.17);
  for(const side of [-1,1]){
   const reach=width*(.68+.32*rand()),droop=4+f*(5+rand()*9);
   for(let j=0;j<50;j++){
    const t=rand(),x=cx+side*t*reach,cy=y+droop*t-4*Math.sin(t*Math.PI),size=2+(1-t)*3+rand()*2;
    const l=17+rand()*13+(side===1?5:0)+index%4;
    g.fillStyle='hsl('+ (145+rand()*12)+' 19% '+l+'%)';
    g.beginPath();g.moveTo(x,cy-size);g.lineTo(x+side*(2+size),cy+size*.6);g.lineTo(x-side*2,cy+size);g.fill();
   }
  }
 }
 return c
}
function buildIsle(i){
 const n=56,levels=10,vertices=[],faces=[],trees=[],rocks=[];
 function elevation(t,a){return 4.3*(1-t*t)*(1+.24*Math.sin(a*3+t*4))+.45*Math.sin(a*8)*t*(1-t)-.18}
 function point(t,a){const radius=i.r*t*(1+.10*Math.sin(a*3+i.x)+.055*Math.cos(a*7));return {x:i.x+radius*Math.cos(a),z:i.z+radius*Math.sin(a)*.78,y:elevation(t,a)}}
 for(let k=0;k<=levels;k++)for(let j=0;j<n;j++)vertices.push(point(k/levels,j*2*Math.PI/n));
 function face(a,b,c,k){
  const u=vertices[a],v=vertices[b],q=vertices[c],ax=v.x-u.x,az=v.z-u.z,ay=v.y-u.y,bx=q.x-u.x,bz=q.z-u.z,by=q.y-u.y;
  const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
  const lit=(nx*.48+ny*.79+nz*.35)/(Math.hypot(nx,ny,nz)||1)*Math.sign(ny);
  const base=k>=levels-1?[151,144,119]:k>=levels-2?[118,125,96]:[92,112,83],shade=.75+lit*.28+(random()-.5)*.10;
  faces.push({a,b,c,color:'rgb('+base.map(x=>Math.round(x*shade)).join(',')+')',x:(u.x+v.x+q.x)/3,z:(u.z+v.z+q.z)/3})
 }
 for(let k=0;k<levels;k++)for(let j=0;j<n;j++){
  const a=k*n+j,b=k*n+(j+1)%n,c=a+n,d=b+n;if(k)face(a,b,c,k);face(b,d,c,k)
 }
 for(let j=0;j<125;j++){const t=Math.sqrt(random())*.89,a=random()*Math.PI*2,p=point(t,a);trees.push({...p,height:2.3+random()*6.7+(1-t)*4,atlas:j%8})}
 for(let j=0;j<44;j++){const p=point(.9+random()*.13,random()*Math.PI*2);const size=.24+random()*.78;if(!trees.some(t=>Math.hypot(t.x-p.x,t.z-p.z)<size+.6)&&!rocks.some(r=>Math.hypot(r.x-p.x,r.z-p.z)<r.size+size))rocks.push({...p,size,variant:j%2})}
 Object.assign(i,{vertices,faces,trees,rocks,geometry:[...faces,...trees,...rocks]})
}
for(let j=0;j<8;j++)forestAtlas.push(pineSprite(j));islands.forEach(buildIsle);
function drawIsland(isle,reflected){
 const p=project(isle.x,isle.z);if(!p||p.x+p.s*isle.r*1.55<0||p.x-p.s*isle.r*1.55>w)return;
 const sy=reflected?-1:1;
 const points=isle.vertices.map(v=>project(v.x,v.z,v.y*sy));
 ctx.save();if(reflected)ctx.globalAlpha=.23;
 const depth=o=>(o.x-px)*Math.sin(yaw)+(o.z-pz)*Math.cos(yaw);
 const outline=new Path2D();
 for(const v of points.slice(-56)){if(v)outline.lineTo(v.x,v.y)}
 outline.closePath();if(!reflected)land.push(outline);
 for(const item of isle.geometry.slice().sort((a,b)=>depth(b)-depth(a))){
  if(item.a!==undefined){
   const a=points[item.a],b=points[item.b],c=points[item.c];if(!a||!b||!c)continue;
   ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.closePath();
   ctx.fillStyle=ctx.strokeStyle=item.color;ctx.lineWidth=.55;ctx.fill();ctx.stroke();continue
  }
  const b=project(item.x,item.z,item.y*sy);if(!b)continue;
  if(item.height){
   const height=item.height*b.s*(1-.3*Math.max(0,heightNow-4)/44),width=item.height*b.s*.58;
   ctx.save();ctx.translate(b.x,b.y);ctx.scale(1,sy);ctx.drawImage(forestAtlas[item.atlas],-width/2,-height,width,height);ctx.restore()
  }else{
   const size=b.s*item.size,tex=boulders[item.variant];
   if(tex.complete&&tex.naturalWidth){ctx.save();ctx.translate(b.x,b.y);ctx.scale(1,sy);ctx.drawImage(tex,-size,-size*.92,size*2,size*1.05);ctx.restore()}
  }
 }
 ctx.restore()
}
// Qwantani Dusk 2 photographic environment, Poly Haven (CC0).
const dusk=new Image();dusk.src='assets/lake-dusk.webp';
const boulders=[0,1].map(i=>{const img=new Image();img.src='assets/lake-rock-'+i+'.webp';return img});
const vista=document.createElement('canvas'),vistaCtx=vista.getContext('2d');
let lastHeading=Infinity;
function drawVista(){
 const width=Math.ceil(w),height=Math.ceil(horizon)+1;
 if(vista.width!==width||vista.height!==height||Math.abs(yaw-lastHeading)>.0001){
  vista.width=width;vista.height=height;lastHeading=yaw;
  const pixels=dusk.naturalWidth/(2*Math.PI);
  for(let x=0;x<width;x+=2){
   const angle=Math.atan((x-w/2)/focal),next=Math.atan((x+2-w/2)/focal);
   const u=((.57+(yaw+.32+angle)/(2*Math.PI))%1+1)%1;
   const bottom=dusk.naturalHeight*.526,span=Math.atan(horizon*Math.cos(angle)/focal)*pixels;
   const strip=Math.max(.3,(next-angle)*pixels);
   vistaCtx.drawImage(dusk,Math.min(u*dusk.naturalWidth,dusk.naturalWidth-strip),bottom-span,strip,span,x,0,2,height)
  }
 }
 ctx.drawImage(vista,0,0);
 const deep=gradient(horizon,h,[[0,'#b8a6aa'],[.25,'#887f8c'],[.7,'#536674'],[1,'#374f5a']]);
 ctx.fillStyle=deep;ctx.fillRect(0,horizon,w,h-horizon);
 for(let y=0;y<h-horizon;){
  const f=y/(h-horizon),row=1+Math.floor(f*3);
  const wave=Math.sin(y*.27+clock*1.4)+.65*Math.sin(y*.9-clock*2.1);
  const bend=wave*(.5+f*4),v=Math.max(0,Math.min(height-2,height-2-y*Math.min(.67,(height-3)/(h-horizon))+wave*(.8+6*f)));
  ctx.globalAlpha=.85-.59*f;ctx.drawImage(vista,0,v,width,1,-4+bend,horizon+y,width+8,row+1.2);y+=row
 }
 ctx.globalAlpha=1
}
let heightNow=3.6, targetHeight=3.6, originHeight=3.6, progress=1;
const placeLabel=document.querySelector('#place');
const heights=document.querySelectorAll('[data-height]');
for(const button of heights) button.onclick=()=>{
 originHeight=heightNow;
 targetHeight=Number(button.dataset.height);
 progress=0;
 waves.length=0;
 for(const option of heights) option.setAttribute('aria-pressed',String(option===button));
};
function moveVertical(dt){
 progress=Math.min(1,progress+dt/(1.4+Math.abs(targetHeight-originHeight)*.04));
 heightNow=originHeight+(targetHeight-originHeight)*progress*progress*(3-2*progress);
 horizon=h*(.43-.21*Math.max(0,heightNow-3.6)/44.4);
}
function skyLife(){
 const air=Math.max(0,(heightNow-3.6)/44.4);
 if(!air)return;
 ctx.save();
 ctx.globalAlpha=air*.25;
 ctx.drawImage(cloudTexture,-w+((clock*8+yaw*150)%(w*2)+w*2)%(w*2)-w,horizon-h*.11,2*w,h*.36);
 ctx.drawImage(cloudTexture,((clock*8+yaw*150)%(w*2)+w*2)%(w*2),horizon-h*.11,2*w,h*.36);
 ctx.globalAlpha=air;
 for(let i=0;i<24;i++){
  const angle=i%4*Math.PI/2+clock*.037;
  const n=Math.floor(i/4), r=58+n*4;
  const bird=project(px+Math.sin(angle)*r+Math.sin(n*8)*9,pz+Math.cos(angle)*r,42+n*.65);
  if(!bird||bird.s>focal/20)continue;
  const wing=Math.sin(clock*3+n)*.48;
  ctx.beginPath();
  ctx.moveTo(bird.x-bird.s,bird.y+wing*bird.s);
  for(const side of [-1,1])ctx.quadraticCurveTo(bird.x+side*bird.s*.55,bird.y-bird.s*.52,bird.x+(side+1)*bird.s/2,bird.y+(side+1)*wing*bird.s/2);
  ctx.strokeStyle='#304650';ctx.lineWidth=1.5;ctx.stroke();
 }
 ctx.restore();
 placeLabel.textContent='云上群岛';
}
function underwater(){
 const deep=Math.min(1,Math.abs(heightNow)/9);
 const tone=gradient(0,h,[[0,'#92e1d2'],[.22,'#287f89'],[.65,'#104659'],[1,'#06263a']]);
 ctx.fillStyle=tone;ctx.fillRect(0,0,w,h);
 waterTexture();
 ctx.save();
 for(let i=0;i<200;i++){
  const u=hash(i,9),v=hash(i,12);
  const x=((u*w+Math.sin(clock*.22+i)*7-yaw*focal-px*3)%w+w)%w;
  const y=((v*h-clock*(2+u*6)+pz*2)%h+h)%h;
  ctx.fillStyle='rgba(214,255,234,'+(.08+.34*u)+')';
  ctx.beginPath();ctx.arc(x,y,.25+u*.92,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
 const bed=(x,z)=>-14+Math.sin(x*.4+z*.23)*.6+Math.sin(z*.52)*.38;
 const objects=[];
 function add(x,z,y,type,id){
  const p=project(x,z,y);
  if(p&&p.s>focal/48&&p.s<focal/1.6&&p.x>-p.s*2&&p.x<w+p.s*2&&p.y<h+p.s*3&&p.y>-p.s)objects.push({...p,type,id});
 }
 for(let a=-10;a<=10;a++)for(let b=-10;b<=10;b++){
  const ix=Math.floor(px/4)+a,iz=Math.floor(pz/4)+b;
  const id=hash(ix,iz),x=ix*4+id*4,z=iz*4+hash(iz,ix)*4;
  if(id>.28)add(x,z,bed(x,z),'grass',id);
  add(x,z,-14+((clock*.48+id*14)%14),'bubble',id);
 }
 for(let cellX=Math.floor(px/48)-1;cellX<=Math.floor(px/48)+1;cellX++)
 for(let cellZ=Math.floor(pz/48)-1;cellZ<=Math.floor(pz/48)+1;cellZ++)
 for(let i=0;i<36;i++){
  const group=Math.floor(i/9)*Math.PI/3;
  const x=cellX*48+3+16*Math.sin(group+clock*.08)+Math.sin(i*64)*5;
  const z=cellZ*48+5+16*Math.cos(group+clock*.08)+Math.cos(i*15)*5;
  add(x,z,-6-deep*3+Math.sin(i*43+clock*.6)*1.35,'fish',i);
 }
 for(const p of objects.sort((a,b)=>a.s-b.s)){
  ctx.save();ctx.translate(p.x,p.y);ctx.scale(p.s,p.s);
  ctx.globalAlpha=Math.min(1,Math.max(0,1-focal/p.s/48)*1.4);
  if(p.type==='grass'){
   const rock=boulders[Number(p.id>.65)];
   const radius=.32+hash(p.id,11)*1.24;
   ctx.save();
   ctx.scale(radius,radius);
   ctx.fillStyle='#04232f55';ctx.beginPath();ctx.ellipse(0,0,1.35,.22,0,0,Math.PI*2);ctx.fill();
   ctx.restore();
   for(let j=-6;j<=6;j++){
    const size=.6+p.id*2+Math.sin(j*13.7+p.id*33)*.44, lean=.35*Math.sin(clock*.8+p.id*8+j*.25)+j*.09+Math.sin(j*34+p.id*9)*.32;
    ctx.beginPath();ctx.moveTo(j*.09,0);ctx.quadraticCurveTo(j*.1,-size*.55,lean,-size);
    ctx.quadraticCurveTo(j*.1+.16,-size*.6,j*.09+.1,0);
    ctx.fillStyle=gradient(-size,0,[[0,j%2?'#649574':'#458675'],[1,'#0a3641']]);ctx.fill();
   }
   if(rock.naturalWidth&&hash(p.id,32)>.44){
    ctx.scale(hash(p.id,13)>.46?-1:1,.55+.95*hash(p.id,19));
    ctx.globalAlpha*=.78;
    ctx.drawImage(rock,-radius,-radius*.82,2*radius,radius);
   }
  }else if(p.type==='fish'){
   const tail=.15*Math.sin(clock*5+p.id);
   ctx.scale(Math.cos(p.id*.01+clock*.08-yaw)>0?1:-1,1);
   ctx.fillStyle=p.id%3?'#75bcb0':'#e6bf83';
   ctx.beginPath();ctx.moveTo(-.35,0);ctx.lineTo(-.62+tail,-.17);ctx.lineTo(-.62+tail,.17);ctx.fill();
   ctx.fillStyle=gradient(-.16,.18,[[0,'#165567'],[.55,ctx.fillStyle],[1,'#ecffe8']]);
   ctx.beginPath();ctx.moveTo(-.42,0);ctx.bezierCurveTo(-.12,-.16,.17,-.25,.42,-.01);ctx.quadraticCurveTo(.18,.23,-.42,0);ctx.fill();
   ctx.fillStyle='#184a5499';ctx.beginPath();ctx.moveTo(.12,.01);ctx.lineTo(-.07,.16);ctx.lineTo(-.04,.02);ctx.fill();
   ctx.strokeStyle='#caebdc88';ctx.lineWidth=.009;ctx.beginPath();ctx.moveTo(.18,-.1);ctx.quadraticCurveTo(.09,0,.18,.08);ctx.stroke();
   ctx.fillStyle='#143342';ctx.beginPath();ctx.arc(.26,-.03,.027,0,Math.PI*2);ctx.fill();
  }else{
   ctx.strokeStyle='#cafff989';ctx.lineWidth=.009;ctx.beginPath();ctx.arc(0,0,.012+p.id*.04,0,Math.PI*2);ctx.stroke();
  }
  ctx.restore();
 }
 placeLabel.textContent='沉光水境';
}
function crossing(){
 const opacity=Math.max(0,1-Math.abs(heightNow)/2);
 if(opacity){ctx.fillStyle='rgba(188,237,228,'+opacity+')';ctx.fillRect(0,0,w,h)}
}
function frame(now){
 const dt=Math.min((now-last)/1000,.05);last=now;clock+=dt;moveVertical(dt);
 yaw+=((+keys.has('right'))-(+keys.has('left')))*dt*.95;
 const step=((+keys.has('up'))-(+keys.has('down')))*dt*(heightNow>8?24:heightNow<0?4:9);
 const nx=px+Math.sin(yaw)*step,nz=pz+Math.cos(yaw)*step;
 if(Math.hypot(nx,nz)<210&&!islands.some(i=>Math.hypot(nx-i.x,(nz-i.z)/.78)<i.r*1.2+3)){px=nx;pz=nz}
 if(heightNow<=0){underwater();crossing();requestAnimationFrame(frame);return}
 if(dusk.complete&&dusk.naturalWidth){drawVista()}else{
 ctx.fillStyle=gradient(0,horizon,[[0,'#89a9b2'],[.55,'#cfdbd4'],[1,'#f3e6c8']]);ctx.fillRect(0,0,w,horizon+1);
 const skyWidth=focal*5,skyX=-((yaw*focal+clock*.8)%skyWidth+skyWidth)%skyWidth;ctx.drawImage(cloudTexture,skyX,0,skyWidth,horizon);ctx.drawImage(cloudTexture,skyX+skyWidth,0,skyWidth,horizon);
 const sunX=w/2+Math.tan(.35-yaw)*focal;
 if(Math.cos(.35-yaw)>0){const sunY=horizon-h*.21,g=ctx.createRadialGradient(sunX,sunY,0,sunX,sunY,h*.15);g.addColorStop(0,'#fff7d9');g.addColorStop(.12,'#fff1cb');g.addColorStop(.13,'#fff3cc88');g.addColorStop(1,'#fff2cd00');ctx.fillStyle=g;ctx.fillRect(sunX-h*.15,sunY-h*.15,h*.3,h*.3)}
 mountain(3,'#b7c7c1',.13,.13);mountain(5,'#8da9a1',.075,.075);mountain(8,'#76968a',.032,.038);
 ctx.fillStyle=gradient(horizon,h,[[0,'#c4d4c8'],[.17,'#99bcb2'],[.58,'#719f99'],[1,'#427d7e']]);ctx.fillRect(0,horizon,w,h-horizon);
 ctx.save();ctx.translate(0,horizon*2);ctx.scale(1,-1);ctx.globalAlpha=.24;mountain(3,'#98b2ac',.13,.13);mountain(5,'#75988c',.075,.075);ctx.restore();
 }
 waterTexture();
 land=[];const ordered=islands.slice().sort((a,b)=>Math.hypot(b.x-px,b.z-pz)-Math.hypot(a.x-px,a.z-pz));
 for(const i of ordered)drawIsland(i,true)
 ctx.lineWidth=1;for(const l of glints){const p=project(l.x,l.z);if(!p||p.x<0||p.x>w||p.y>h)continue;ctx.strokeStyle='rgba(237,245,218,'+(.09+.07*Math.sin(clock+l.phase))+')';ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+Math.min(56,p.s*l.l),p.y+.3);ctx.stroke()}
 for(let i=waves.length-1;i>=0;i--){const a=waves[i],age=clock-a.at;if(age>2.8){waves.splice(i,1);continue}const p=project(a.x,a.z);if(!p)continue;
 for(let j=0;j<3;j++){
  const r=(age*1.6-j*.34)*p.s;if(r<=0)continue;
  const ry=Math.max(1,r*Math.min(.7,(p.y-horizon)/focal));
  const strength=(1-age/2.8)**.7/(1+j*.32),width=Math.max(1.4,Math.min(3,p.s*.055));
  ctx.beginPath();ctx.ellipse(p.x,p.y+1,r,ry,0,0,2*Math.PI);
  ctx.lineWidth=width+1.8;ctx.strokeStyle='rgba(21,67,72,'+.72*strength+')';ctx.stroke();
  ctx.beginPath();ctx.ellipse(p.x,p.y-.6,r,ry,0,0,2*Math.PI);
  ctx.lineWidth=width;ctx.strokeStyle='rgba(251,255,239,'+.96*strength+')';ctx.stroke()
 }}
 for(const l of pads){const p=project(l.x,l.z);if(!p||p.y>h||p.x<0||p.x>w)continue;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.ellipse(p.x,p.y,p.s*l.r,p.s*l.r*.42,0,l.angle,l.angle+5.9);ctx.closePath();ctx.fillStyle='#668b68';ctx.fill();ctx.lineWidth=1;ctx.strokeStyle='#afc098';ctx.stroke()}
 for(const reed of brush){const p=project(reed.x,reed.z),tip=project(reed.x+reed.lean+.04*Math.sin(clock),reed.z,reed.h);if(!p||!tip||p.x<0||p.x>w)continue;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.quadraticCurveTo(tip.x,p.y,tip.x,tip.y);ctx.strokeStyle='#6e815d';ctx.lineWidth=Math.max(1,p.s*.012);ctx.stroke()}
 for(const i of ordered)drawIsland(i,false);
 const near=ordered[ordered.length-1];document.querySelector('#place').textContent=Math.hypot(near.x-px,near.z-pz)<near.r+23?near.name:'晨雾湖畔';
 skyLife();crossing();requestAnimationFrame(frame)
}
let drag=null,previous=null;
function disturb(e){if(heightNow<1||heightNow>6)return;const x=e.clientX,y=e.clientY;if(y<=horizon+focal*heightNow/210)return;
 const ratio=canvas.width/w;if(land.some(path=>ctx.isPointInPath(path,x*ratio,y*ratio)))return;
 if(previous&&clock-previous.t<.075&&Math.hypot(x-previous.x,y-previous.y)<18)return;
 const depth=heightNow*focal/(y-horizon),side=(x-w/2)*depth/focal;
 waves.push({x:px+depth*Math.sin(yaw)+side*Math.cos(yaw),z:pz+depth*Math.cos(yaw)-side*Math.sin(yaw),at:clock});if(waves.length>120)waves.shift();previous={x,y,t:clock}
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);if(heightNow<1||heightNow>6||e.clientY<horizon)drag={x:e.clientX,yaw};else disturb(e)};
canvas.onpointermove=e=>{if(drag)yaw=drag.yaw-(e.clientX-drag.x)/focal;else disturb(e)};
canvas.onlostpointercapture=()=>{drag=null;previous=null};
const directions={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
for(const type of ['keydown','keyup'])window.addEventListener(type,e=>{const d=directions[e.key];if(d){e.preventDefault();if(type==='keydown')keys.add(d);else keys.delete(d)}});
document.querySelectorAll('[data-dir]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.dir)};b.onlostpointercapture=()=>keys.delete(b.dataset.dir);b.onclick=e=>{if(!e.detail){keys.add(b.dataset.dir);setTimeout(()=>keys.delete(b.dataset.dir),220)}}});
window.onblur=()=>keys.clear();requestAnimationFrame(frame);
