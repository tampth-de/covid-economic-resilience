const cssHex=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const rgb=h=>{h=h.replace('#','');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255)};
const GL=(()=>{
  const NUL={ok:false,mount(){},set(){},fly(){},area(){},to(){},out(){}};
  const G=JSON.parse($('#globe').textContent),wrap=document.createElement('div');wrap.className='gw';
  wrap.innerHTML=TL('<canvas data-x="1" tabindex="0" role="img"></canvas><div class="gl"></div><div class="gc"><button type="button" data-z="1" aria-label="Phóng to">+</button><button type="button" data-z="-1" aria-label="Thu nhỏ">−</button><button type="button" data-z="0" class="sp">Dừng xoay</button></div>');
  const cv=$('canvas',wrap),lay=$('.gl',wrap),spb=$('.sp',wrap),gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:!!window.__shot});
  if(!gl)return NUL;
  const dec=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
  const RD=Math.PI/180,dir=(lo,la)=>{const p=la*RD,l=lo*RD;return[Math.cos(p)*Math.sin(l),Math.sin(p),Math.cos(p)*Math.cos(l)]};
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
  const vs=`#version 300 es
  precision highp float;layout(location=0)in vec3 d;layout(location=1)in vec3 n;layout(location=2)in float id;layout(location=3)in float tp;
  uniform mat3 R;uniform vec2 f;uniform float lift,wd;uniform sampler2D H,K;out vec3 vn,vp,vc;out float vt;flat out float vi;
  void main(){int i=int(id+.5);float h=texelFetch(H,ivec2(i,0),0).r;vec3 p=R*((d+n*wd)*(i==255?.992:mix(.985,1.+h,tp)*lift));vn=R*n;vp=p;vc=texelFetch(K,ivec2(i,0),0).rgb;vt=tp;vi=id;
  float w=5.-p.z;gl_Position=vec4(p.xy*f,w*3.5714-16.457,w);}`;
  const fs=`#version 300 es
  precision highp float;in vec3 vn,vp,vc;in float vt;flat in float vi;uniform int mode;uniform vec4 flat_;uniform float hov,dk;out vec4 o;
  void main(){if(mode==1){o=vec4(vi/255.,0,0,1);return;}if(mode==2){o=vec4(flat_.rgb*flat_.a,flat_.a);return;}
  vec3 N=normalize(vn),L=normalize(vec3(-.45,.6,.75)),V=normalize(vec3(0,0,5)-vp),U=normalize(vp);float a=max(dot(N,L),0.),rim=pow(1.-max(dot(U,V),0.),2.6);
  bool sea=vi>254.5;bool wall=dot(N,U)<.5;vec3 c=vc*(sea?.80+.28*a:wall?.66+.34*a:.82+.25*a);if(wall)c*=mix(.80,1.,vt);
  float s=pow(max(dot(reflect(-L,N),V),0.),sea?26.:34.);c+=s*(sea?.2:.12);c=mix(c,dk>.5?vec3(.52,.66,1.):vec3(.62,.66,1.),rim*(sea?.75:.30));
  if(abs(vi-hov)<.5&&!sea)c=mix(c,vec3(1),.28);o=vec4(c,1);}`;
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
  let pr;try{pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr))}catch(e){console.warn('WebGL',e.message);return NUL}
  const u=Object.fromEntries(['R','f','lift','wd','H','K','mode','flat_','hov','dk'].map(n=>[n,gl.getUniformLocation(pr,n)]));

  const BG=C.length,gv=dec(G.v,Int16Array),gi=dec(G.vi,Uint8Array),gt=dec(G.t,Uint16Array),ri=dec(G.ri,Uint8Array),rn=dec(G.rn,Uint16Array),rp=dec(G.r,Int16Array),vb=[],tri=[...gt],lin=[],rings={};
  const pv=(d,n,i,t)=>{vb.push(...d,...n,i,t);return vb.length/8-1};
  for(let i=0;i<gi.length;i++){const d=dir(gv[2*i]/100,gv[2*i+1]/100);pv(d,d,gi[i],1)}
  let q=0;ri.forEach((id,k)=>{const m=rn[k],a=[];for(let i=0;i<m;i++)a.push(dir(rp[2*(q+i)]/100,rp[2*(q+i)+1]/100));q+=m;(rings[id]??=[]).push(a);
    for(let i=0;i<m;i++){const A0=a[i],B=a[(i+1)%m],t=[B[0]-A0[0],B[1]-A0[1],B[2]-A0[2]];if(Math.hypot(...t)<1e-6)continue;const n=norm(cross(t,A0)),e=[pv(A0,n,id,0),pv(A0,n,id,1),pv(B,n,id,0),pv(B,n,id,1)];tri.push(e[0],e[2],e[1],e[1],e[2],e[3]);lin.push(e[1],e[3])}});
  const nt=tri.length,ns=vb.length/8,sea=[];for(let i=0;i<=48;i++)for(let j=0;j<=96;j++){const d=dir(j*3.75-180,90-i*3.75);pv(d,d,255,1)}
  for(let i=0;i<48;i++)for(let j=0;j<96;j++){const a=ns+i*97+j;sea.push(a,a+97,a+1,a+1,a+97,a+98)}
  const gr=[];const gl2=(p)=>{let l=-1;for(const[x,y]of p){const d=dir(x,y),v=pv(d,d,254,1);if(l>=0)gr.push(l,v);l=v}};
  for(let x=-180;x<180;x+=30)gl2(Array.from({length:35},(_,i)=>[x,-85+i*5]));for(let y=-60;y<=60;y+=30)gl2(Array.from({length:73},(_,i)=>[-180+i*5,y]));
  const vao=(data,use)=>{const a=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,use);[[0,3,0],[1,3,12],[2,1,24],[3,1,28]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,32,o)});return[a,b]};
  const[A1]=vao(new Float32Array(vb),gl.STATIC_DRAW),ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array([...tri,...sea,...lin,...gr]),gl.STATIC_DRAW);
  const[A2,B2]=vao(new Float32Array(8),gl.DYNAMIC_DRAW);let nf2=0;
  const tex=(un)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+un);gl.bindTexture(gl.TEXTURE_2D,t);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t};
  tex(0);tex(1);
  const fb=gl.createFramebuffer(),ft=gl.createTexture(),fd=gl.createRenderbuffer();
  gl.useProgram(pr);gl.uniform1i(u.H,0);gl.uniform1i(u.K,1);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);

  const H0=new Float32Array(256),H1=new Float32Array(256),K0=new Float32Array(1024),K1=new Float32Array(1024),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let host=null,W=0,Hh=0,lon=100,lat=14,zoom=1,spin=!still,busy=0,fl=null,hov=-1,drag=null,raf=0,last=0,over=false,cfg=null,sel=-1,lb=[],vis=true,first=true;
  const rot=()=>{const a=lon*RD,b=lat*RD,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);return[ca,-sa*sb,sa*cb,0,cb,sb,-sa,-ca*sb,ca*cb]};
  const view=(d,r)=>{const m=rot();return[0,1,2].map(k=>(m[k]*d[0]+m[3+k]*d[1]+m[6+k]*d[2])*r)};
  const sc=()=>Math.min(W,Hh*1.04)*.5*.9*Math.sqrt(24)*zoom;
  const up=()=>{gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,256,1,0,gl.RED,gl.FLOAT,H0);gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,256,1,0,gl.RGBA,gl.FLOAT,K0)};
  const uni=()=>{const s=sc();gl.uniformMatrix3fv(u.R,false,rot());gl.uniform2f(u.f,s/(W/2),s/(Hh/2))};
  function paint(){
    const dp=Math.min(2,devicePixelRatio||1),w=Math.round(W*dp),h=Math.round(Hh*dp);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);uni();gl.uniform1f(u.hov,hov);gl.uniform1f(u.dk,S.dark?1:0);gl.uniform1f(u.lift,1);gl.uniform1f(u.wd,0);gl.uniform1i(u.mode,0);
    gl.bindVertexArray(A1);gl.drawElements(gl.TRIANGLES,nt+sea.length,gl.UNSIGNED_INT,0);
    gl.enable(gl.BLEND);gl.uniform1i(u.mode,2);gl.uniform1f(u.lift,1.0006);gl.uniform4f(u.flat_,1,1,1,S.dark?.07:.5);gl.drawElements(gl.LINES,gr.length,gl.UNSIGNED_INT,(nt+sea.length+lin.length)*4);
    gl.uniform1f(u.lift,1.0018);gl.uniform4f(u.flat_,...(S.dark?[.08,.11,.34,.6]:[1,1,1,.75]));gl.drawElements(gl.LINES,lin.length,gl.UNSIGNED_INT,(nt+sea.length)*4);
    if(nf2){gl.bindVertexArray(A2);gl.uniform1f(u.lift,1.004);gl.uniform1f(u.wd,1.7/sc()*4.6);gl.uniform4f(u.flat_,...rgb(cssHex('--focus')),1);gl.drawArrays(gl.TRIANGLES,0,nf2);gl.uniform1f(u.wd,0)}
    gl.disable(gl.BLEND)}
  function labels(){
    const s=sc(),bx=[];
    for(const l of lb){const h=1+H0[l.n]+.012,p=view(l.d,h),k=s/(5-p[2]),x=W/2+p[0]*k,y=Hh/2-p[1]*k;const up_=l.n===sel?22:0;let on=p[2]>.28&&x>4&&x<W-4;l.w??=l.e.offsetWidth;
      const r=[x-l.w/2,y-36-up_,x+l.w/2,y-up_];if(on&&(r[0]<2||r[2]>W-2||r[1]<2||bx.some(b=>b[0]<r[2]+3&&b[2]>r[0]-3&&b[1]<r[3]&&b[3]>r[1]-2)))on=false;
      if(on)bx.push(r);l.e.style.opacity=on?1:0;l.e.style.transform=`translate(${(x-l.w/2).toFixed(1)}px,${(y-34-up_).toFixed(1)}px)`}}
  function frame(t){
    raf=0;if(!host||!host.isConnected)return;const dt=Math.max(0,Math.min(.06,(t-last)/1000||0));last=t;W=host.clientWidth;Hh=host.clientHeight;if(!W||!Hh)return;
    let go=false;
    if(busy>0){busy=Math.max(0,busy-dt);const k=first?1:1-Math.exp(-dt*7),e=busy===0?1:k;for(let i=0;i<256;i++)H0[i]+=(H1[i]-H0[i])*e;for(let i=0;i<1024;i++)K0[i]+=(K1[i]-K0[i])*e;first=false;up();go=true}
    if(fl){fl.t=Math.min(1,fl.t+dt/1.1);const e=fl.t<.5?4*fl.t**3:1-(-2*fl.t+2)**3/2;lon=fl.a+fl.da*e;lat=fl.b+fl.db*e;zoom=fl.z+fl.dz*e;if(fl.t>=1)fl=null;go=true}
    else if(spin&&!over&&!drag&&vis&&zoom<1.25){lon+=dt*4.5;go=true}
    paint();labels();if((go||drag)&&vis)kick()}
  const kick=()=>{if(!raf)raf=requestAnimationFrame(frame)};
  function pick(x,y){
    if(!W)return-1;const w=cv.width,h=cv.height,dp=w/W;gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    if(pick.w!==w||pick.h!==h){pick.w=w;pick.h=h;gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,ft);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.bindRenderbuffer(gl.RENDERBUFFER,fd);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ft,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,fd)}
    const X=Math.round(x*dp),Y0=h-1-Math.round(y*dp);gl.viewport(0,0,w,h);gl.enable(gl.SCISSOR_TEST);const m=Math.round(5*dp),B=2*m+1;gl.scissor(X-m,Y0-m,B,B);gl.clearColor(1,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);uni();gl.uniform1f(u.lift,1);gl.uniform1i(u.mode,1);gl.bindVertexArray(A1);gl.drawElements(gl.TRIANGLES,nt+sea.length,gl.UNSIGNED_INT,0);
    const o=new Uint8Array(4*B*B).fill(255);gl.readPixels(X-m,Y0-m,B,B,gl.RGBA,gl.UNSIGNED_BYTE,o);gl.disable(gl.SCISSOR_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);let b=-1,bd=1e9;for(let j=0;j<B;j++)for(let i=0;i<B;i++){const v=o[4*(j*B+i)],e=(i-m)**2+(j-m)**2,q=G.d.includes(v)?e/6:e;if(v<BG&&q<bd&&e<=m*m){b=v;bd=q}}return b}
  const at=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,m:0};fl=null;cv.setPointerCapture(e.pointerId);hideTip();kick()});
  cv.addEventListener('pointermove',e=>{over=e.pointerType==='mouse';if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.m+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;lon-=dx*.28/zoom;lat=Math.max(-70,Math.min(78,lat+dy*.28/zoom));kick();return}
    const n=pick(...at(e));if(n!==hov){hov=n;kick()}cv.style.cursor=n>=0?'pointer':'grab';if(n>=0&&cfg)showTip(cfg.tip(n),e.clientX,e.clientY);else hideTip()});
  const end=e=>{if(drag&&drag.m<6&&e.type==='pointerup'){const n=pick(...at(e));if(n>=0)setF(C[n].id)}drag=null;kick()};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
  cv.addEventListener('pointerleave',()=>{over=false;hov=-1;hideTip();kick()});
  cv.addEventListener('keydown',e=>{const k={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,6],ArrowDown:[0,-6]}[e.key];if(!k)return;e.preventDefault();fl=null;lon+=k[0];lat=Math.max(-70,Math.min(78,lat+k[1]));kick()});
  const spl=()=>{spb.textContent=spin?TL('Dừng xoay'):TL('Cho xoay')};spl();
  wrap.addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(!b)return;const z=+b.dataset.z;if(z){zoom=Math.max(.8,Math.min(4,zoom*(z>0?1.25:.8)));fl=null}else{spin=!spin;spl()}kick()});
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();api.ok=false;S.v3=false;draw()});
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis){last=performance.now();kick()}}).observe(wrap);
  function ribbon(n){sel=n;const o=[];for(const a of rings[n]||[]){const m=a.length;for(let i=0;i<m;i++){const p=a[i],r=a[(i+1)%m],t=[r[0]-p[0],r[1]-p[1],r[2]-p[2]];if(Math.hypot(...t)<1e-6)continue;const s=norm(cross(t,p)),P=(v,k)=>[...v,...s.map(x=>x*k),n,1];o.push(...P(p,1),...P(r,1),...P(p,-1),...P(p,-1),...P(r,1),...P(r,-1))}}
    nf2=o.length/8;gl.bindVertexArray(A2);gl.bindBuffer(gl.ARRAY_BUFFER,B2);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o.length?o:8),gl.DYNAMIC_DRAW)}
  const api={ok:true,
    mount(h){if(host!==h){host=h;h.textContent='';h.append(wrap);first=true;over=false}},
    out(){if(host){wrap.remove();host=null}},
    set(o){
      cfg=o;const sea=rgb(cssHex('--sea')),nd=rgb(cssHex('--land'));H1.fill(.006);for(let i=0;i<256;i++)K1.set([...nd,1],i*4);K1.set([...sea,1],1020);H1[255]=0;H1[254]=0;
      C.forEach((c,n)=>{if(o.c[n]){K1.set(o.c[n],n*4);H1[n]=.01+.075*Math.max(0,Math.min(1,o.h[n]))}else if(G.d.includes(n))H1[n]=-.04});
      if(o.sel!==sel)ribbon(o.sel);cv.setAttribute('aria-label',o.aria||TL('Địa cầu'));lay.textContent='';lb=o.lab.map(l=>{const e=document.createElement('div');e.className='lb'+(l.n===o.sel?' me':'');const i=document.createElement('i');i.style.background=l.c;const b=document.createElement('b');b.textContent=l.t;e.append(i,C[l.n].vi+' ',b);lay.append(e);return{n:l.n,e,d:dir(...G.c[l.n])}});
      busy=1.2;kick()},
    to(x,y,z){let d=((x-lon+180)%360+360)%360-180;const b=Math.max(-55,Math.min(62,y)),k=z||zoom;if(still||first){lon=x;lat=b;zoom=k;fl=null}else fl={t:0,a:lon,b:lat,da:d,db:b-lat,z:zoom,dz:k-zoom};kick()},
    fly(n,z){const[x,y]=G.c[n];api.to(x,y*.8,z)},
    area(l,z){const s=[0,0,0];for(const n of l)dir(...G.c[n]).forEach((v,i)=>s[i]+=v);const m=norm(s);api.to(Math.atan2(m[0],m[2])/RD,Math.asin(m[1])/RD,z)},
    look(x,y){fl=null;lon=x;lat=y;kick()},get state(){return{lon,lat,zoom,W,Hh,spin,over,drag:!!drag,vis,fly:!!fl}}};
  return api})();
