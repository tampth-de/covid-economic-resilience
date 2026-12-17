const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const LQ=new URLSearchParams(location.search).get('lang'),LANG=['vi','en'].includes(LQ)?LQ:(()=>{try{const s=JSON.parse(localStorage.getItem('sucbat')||'{}');if(s.lang)return s.lang}catch(e){}return/^vi/i.test(navigator.language||'')?'vi':'en'})(),EN=LANG==='en';
const TX=EN?JSON.parse($('#en').textContent):{};
const TL=(s,...v)=>{if(typeof s==='string')return EN&&TX[s]!=null?TX[s]:s.split('§')[0];const t=EN?TX[s.join('{}')]:null;if(t==null)return s.reduce((a,p,i)=>a+v[i-1]+p);let i=0;return t.replace(/\{(\d*)\}/g,(_,n)=>String(n===''?v[i++]:v[+n]))};
const D=JSON.parse($('#data').textContent),Y=D.Y,NY=Y.length,LY=2025;
if(EN){document.documentElement.lang='en';for(const c of D.C){c[1]=TL(c[2]);for(let k=3;k<10;k++)c[k]=TL(c[k])}for(const i of D.I)for(const k of[1,2,4,5])i[k]=TL(i[k])}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const C=D.C.map((c,n)=>({n,id:c[0],vi:c[1],en:c[2],ct:c[3],rg:c[4],inc:c[5],pol:c[6],sit:c[7],str:c[8],cl:c[9],sm:!!c[10],as:!!c[11]}));
const by=Object.fromEntries(C.map(c=>[c.id,c])),I=Object.fromEntries(D.I.map(i=>[i[0],{k:i[0],name:i[1],u:i[2],d:i[3],g:i[4],src:i[5],dir:i[6]}]));
const ok=v=>v!=null&&isFinite(v),X=(k,n,y)=>{const v=D.X[k][n*NY+y-Y[0]];return ok(v)?v:null},A=(k,n)=>{const v=D.A[k][n];return ok(v)?v:null};
const nf=(v,d=1)=>ok(v)?(Math.abs(v)<.5*10**-d?0:v).toLocaleString(EN?'en-US':'vi-VN',{minimumFractionDigits:d,maximumFractionDigits:d}).replace('-','−'):'–';
const sg=(v,d=1)=>ok(v)?(v>0&&nf(v,d)!==nf(0,d)?'+':'')+nf(v,d):'–';
const big=v=>{if(!ok(v))return'–';const a=Math.abs(v);return a>=1e12?nf(v/1e12,2)+TL(' nghìn tỷ'):a>=1e9?nf(v/1e9,a>=1e11?0:1)+TL(' tỷ'):a>=1e6?nf(v/1e6,a>=1e8?0:1)+TL(' triệu'):nf(v,0)};
const fv=(k,v,u=true)=>{const i=I[k];if(!ok(v))return'–';if(k==='pop')return big(v);if(i.u==='USD')return big(v)+(u?' USD':'');return nf(v,i.d)+(u?(i.u[0]==='%'?i.u:' '+i.u):'')};
const med=a=>{a=a.filter(ok).sort((x,y)=>x-y);const m=a.length>>1;return a.length?a.length%2?a[m]:(a[m-1]+a[m])/2:null};
const qt=(a,p)=>{a=a.filter(ok).sort((x,y)=>x-y);if(!a.length)return null;const i=(a.length-1)*p,f=Math.floor(i);return a[f]+(a[Math.min(f+1,a.length-1)]-a[f])*(i-f)};
const flag=(c,cls='fl')=>`<img class="${cls}" alt="" src="data:image/png;base64,${D.fl[c.id]}">`;

const NS=C.filter(c=>ok(A('score',c.n))).length;
const PIX=C.map(c=>{let v=100;return Y.map(y=>y<2019?null:y===2019?(ok(X('cpi',c.n,2020))?100:null):(v=ok(v)&&ok(X('cpi',c.n,y))?v*(1+X('cpi',c.n,y)/100):null))});
const YF=[...Y,2026];
const IDX=C.map(c=>{
  const g=y=>y===2026?D.F.g[c.n]:X('g',c.n,y),o=Array(10).fill(null);o[2]=100;
  for(let j=1;j>=0;j--)o[j]=ok(o[j+1])&&ok(g(Y[j+1]))?o[j+1]/(1+g(Y[j+1])/100):null;
  for(let j=3;j<10;j++)o[j]=ok(o[j-1])&&ok(g(YF[j]))?o[j-1]*(1+g(YF[j])/100):null;
  return o});
const F19=(n,y)=>{const v=D.F.old[n*5+y-2020];return ok(v)?v:null};
const TR=c=>{let v=100;return YF.map(y=>y<2019||y>2024?null:y===2019?(ok(F19(c.n,2024))?100:null):(v=ok(v)&&ok(F19(c.n,y))?v*(1+F19(c.n,y)/100):null))};
const peers=c=>{
  if(c.as)return{name:'ASEAN',l:C.filter(x=>x.as)};
  const l=C.filter(x=>x.rg===c.rg&&(!x.sm||x===c));
  if(l.length>=5)return{name:c.rg,l};
  return{name:c.ct,l:C.filter(x=>x.ct===c.ct&&(!x.sm||x===c))}};

const S={view:'tong-quan',f:'VNM',cmp:'THA',small:false,reg:'',met:'shock',fx:'tour',fy:'shock',ind:'g',yr:2025,g:null,sort:['v',-1],v3:true,qy:2025,grp:null};
try{Object.assign(S,JSON.parse(localStorage.getItem('sucbat')||'{}'));if(!by[S.f])S.f='VNM';if(!by[S.cmp])S.cmp='THA'}catch(e){}
const save=()=>{try{localStorage.setItem('sucbat',JSON.stringify({f:S.f,cmp:S.cmp,small:S.small,theme:S.theme,v3:S.v3,lang:LANG}))}catch(e){}};
const scope=()=>C.filter(c=>(S.small||!c.sm)&&(!S.reg||c.ct===S.reg||(S.reg==='ASEAN'&&c.as)));
const F=()=>by[S.f];

const tip=$('#tip'),TT=new Map;let tid=0;
const T=o=>{TT.set(++tid,o);return`data-t="${tid}"`};
const showTip=(o,x,y)=>{
  tip.textContent='';const b=document.createElement('b');b.textContent=o.t;tip.append(b);
  for(const[c,l,v]of o.r||[]){const d=document.createElement('div');
    if(c){const i=document.createElement('i');i.style.borderColor=c;d.append(i)}
    const s=document.createElement('strong');s.textContent=v;const p=document.createElement('span');p.textContent=l;d.append(s,p);tip.append(d)}
  tip.style.opacity=1;const w=tip.offsetWidth,h=tip.offsetHeight;
  tip.style.left=Math.max(8,Math.min(innerWidth-w-8,x+16+w>innerWidth?x-w-14:x+16))+'px';
  tip.style.top=Math.max(8,Math.min(innerHeight-h-8,y+14))+'px'};
const hideTip=()=>{tip.style.opacity=0};
document.addEventListener('pointermove',e=>{const t=e.target.closest?.('[data-t]');if(t&&TT.has(+t.dataset.t))showTip(TT.get(+t.dataset.t),e.clientX,e.clientY);else if(!e.target.closest?.('[data-x]'))hideTip()});
document.addEventListener('focusin',e=>{const t=e.target.closest?.('[data-t]');if(t&&TT.has(+t.dataset.t)&&t.matches(':focus-visible')){const r=t.getBoundingClientRect();showTip(TT.get(+t.dataset.t),r.left+r.width/2,r.bottom)}else hideTip()});
addEventListener('scroll',hideTip,{passive:true});

const TB={};
const card=(id,t,sub,cls,h,o={})=>`<section class="card ${cls}" aria-labelledby="h-${id}"><div class="hd"><div><h2 id="h-${id}">${t}</h2>${sub?`<p class="sub" id="s-${id}">${sub}</p>`:''}</div>${o.nt?'':TL`<button class="tb" data-tb="${id}" aria-pressed="false">Bảng</button>`}</div><div class="plot" id="${id}" style="min-height:${h}px" data-h="${h}"></div><div class="scroll" id="t-${id}" hidden></div><div id="l-${id}"></div></section>`;
const table=(h,r,on)=>`<table><thead><tr>${h.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${r.map((q,i)=>`<tr${on===i?' class="on"':''}>${q.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const put=(id,s)=>{const e=$('#'+id);if(e)e.innerHTML=s};
const leg=(id,a)=>put('l-'+id,`<div class="leg">${a.map(([c,n,k=''])=>`<span><i class="${k}" style="${k==='b'||k==='o'?'background':'border-color'}:${c}"></i>${esc(n)}</span>`).join('')}</div>`);
const size=id=>{const e=$('#'+id);return[Math.max(250,e.clientWidth),+e.dataset.h]};
const ticks=(a,b,n=5)=>{const s=(b-a)/n||1,p=10**Math.floor(Math.log10(s)),m=[1,2,2.5,5,10].find(m=>m*p>=s*.999)*p,o=[];for(let v=Math.ceil(a/m-1e-9)*m;v<=b+1e-9*m;v+=m)o.push(+v.toFixed(10));return o};
const spread=(l,g,a,b)=>{l.sort((p,q)=>p.y-q.y);for(let k=0;k<80;k++){let m=0;for(let i=1;i<l.length;i++){const d=l[i].y-l[i-1].y;if(d<g-.01){const q=(g-d)/2;l[i].y+=q;l[i-1].y-=q;m=1}}if(l.length){if(l[0].y<a){l[0].y=a}if(l.at(-1).y>b){l.at(-1).y=b}}if(!m)break}return l};

function line(id,o){
  const[W,H]=size(id),x=o.x,nar=W<460,ml=44,nl=nar||o.mr===14,mr=nl?14:o.mr||112,mt=12,mb=26,n=x.length-1;
  const vs=o.s.flatMap(s=>s.v).concat(o.band?[...o.band.lo,...o.band.hi]:[]).filter(ok);
  if(!vs.length){put(id,TL('<p class="note">Không có số liệu.</p>'));TB[id]=()=>'';return}
  let lo=Math.min(...vs),hi=o.cap?Math.min(o.cap,Math.max(...vs)):Math.max(...vs);
  if(o.base!=null){lo=Math.min(lo,o.base);hi=Math.max(hi,o.base)}
  const pd=(hi-lo)*.07||1;lo-=pd;hi+=pd;
  const px=i=>ml+(W-ml-mr)*i/n,py=v=>mt+(H-mt-mb)*(1-(Math.max(lo,Math.min(hi,v))-lo)/(hi-lo)),f=o.f||(v=>nf(v,0));
  let s=`<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria||'')}">`;
  if(o.fc!=null){const a=(px(o.fc-1)+px(o.fc))/2;s+=`<rect x="${a}" y="${mt}" width="${W-mr-a+6}" height="${H-mt-mb}" fill="var(--soft)" rx="8"/>`}
  for(const t of ticks(lo,hi,H>260?5:4))s+=`<line x1="${ml}" x2="${W-mr}" y1="${py(t)}" y2="${py(t)}" stroke="var(--line)"/><text x="${ml-8}" y="${py(t)+4}" text-anchor="end">${nf(t,t%1?1:0)}</text>`;
  if(o.base!=null)s+=`<line x1="${ml}" x2="${W-mr}" y1="${py(o.base)}" y2="${py(o.base)}" stroke="var(--ink2)" stroke-width="1.5" stroke-dasharray="6 4"/>`;
  const sk=Math.ceil((n+1)/((W-ml-mr)/46));
  x.forEach((t,i)=>{if((n-i)%sk===0)s+=`<text x="${px(i)}" y="${H-6}" text-anchor="middle">${t}</text>`});
  if(o.band){const P=o.band.hi.map((v,i)=>ok(v)?[px(i),py(v)]:null).filter(Boolean),Q=o.band.lo.map((v,i)=>ok(v)?[px(i),py(v)]:null).filter(Boolean).reverse();s+=`<path d="M${[...P,...Q].map(p=>p.map(q=>q.toFixed(1))).join('L')}Z" fill="var(--wash)"/>`}
  const E=[];
  for(const q of o.s){
    const seg=(a,b,d)=>{let p='',on=0;for(let i=a;i<=b;i++){if(!ok(q.v[i])){on=0;continue}p+=(on?'L':'M')+px(i).toFixed(1)+','+py(q.v[i]).toFixed(1);on=1}return p?`<path d="${p}" fill="none" stroke="${q.c}" stroke-width="${q.w||2}" stroke-linejoin="round" stroke-linecap="round"${d?` stroke-dasharray="${d}"`:''}/>`:''};
    if(q.w>2&&!q.d){const P=q.v.map((v,i)=>ok(v)?[px(i),py(v)]:null).filter(Boolean);if(P.length>1)s+=`<path d="M${P[0][0]},${H-mb}L${P.map(p=>p.map(v=>v.toFixed(1))).join('L')}L${P.at(-1)[0]},${H-mb}Z" fill="url(#fade)"/>`}
    const pa=q.d?seg(0,n,'1 6'):o.fc!=null?seg(0,o.fc-1)+seg(o.fc-1,n,'5 5'):seg(0,n);s+=q.w>2&&!q.d?`<g class="ln">${pa}</g>`:pa;
    let l=n;while(l>=0&&!ok(q.v[l]))l--;
    if(l>=0){if(!q.d)s+=`<circle cx="${px(l)}" cy="${py(q.v[l])}" r="${q.w>2?5:4}" fill="${q.c}" stroke="var(--card)" stroke-width="2"/>`;E.push({s:l<n,y:py(q.v[l]),y0:py(q.v[l]),x:px(l),t:q.n,k:q.w>2})}}
  if(mr>20)for(const e of spread(E,14.5,mt+4,H-mb))s+=(Math.abs(e.y-e.y0)>3||e.s?`<line x1="${e.x+6}" y1="${e.y0}" x2="${W-mr+11}" y2="${e.y}" stroke="var(--axis)"/>`:'')+`<text x="${W-mr+14}" y="${e.y+4}" class="${e.k?'k':''}">${esc(e.t)}</text>`;
  s+=`<line class="cx" y1="${mt}" y2="${H-mb}" stroke="var(--ink2)" visibility="hidden"/><rect data-x="1" x="${ml-8}" y="0" width="${W-ml-mr+16}" height="${H}" fill="transparent"/></svg>`;
  put(id,s);
  const sv=$('#'+id+' svg'),cx=$('.cx',sv),hit=$('[data-x]',sv),ft=i=>x[i]+(o.fc!=null&&i>=o.fc?` (${o.fl||TL('dự báo IMF')})`:'');
  hit.onpointermove=e=>{const r=sv.getBoundingClientRect(),i=Math.max(0,Math.min(n,Math.round(((e.clientX-r.left)*W/r.width-ml)/(W-ml-mr)*n)));
    cx.setAttribute('x1',px(i));cx.setAttribute('x2',px(i));cx.setAttribute('visibility','visible');
    showTip({t:ft(i),r:o.s.filter(q=>ok(q.v[i])).sort((a,b)=>b.v[i]-a.v[i]).slice(0,12).map(q=>[q.c,q.n,f(q.v[i])]).concat(o.band&&ok(o.band.lo[i])?[['var(--wash)',TL('50% số nước ở giữa'),f(o.band.lo[i])+TL(' đến ')+f(o.band.hi[i])]]:[])},e.clientX,e.clientY)};
  hit.onpointerleave=()=>{cx.setAttribute('visibility','hidden');hideTip()};
  TB[id]=()=>table([TL('Năm'),...o.s.map(q=>q.n)],x.map((t,i)=>[ft(i),...o.s.map(q=>f(q.v[i]))]))}

function cols(id,o){
  const[W,H]=size(id),mt=24,mb=o.mb||28,n=o.v.length,sl=W/n,w=Math.min(30,sl*.62),hi=Math.max(...o.v.filter(ok),.001),py=v=>mt+(H-mt-mb)*(1-v/hi);
  let s=`<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria||'')}"><line x1="0" x2="${W}" y1="${H-mb}" y2="${H-mb}" stroke="var(--axis)"/>`;
  o.v.forEach((v,i)=>{const cx=sl*(i+.5),h=H-mb-py(v),r=Math.min(6,h),sp=`M${cx-w/2},${H-mb}v${-(h-r)}q0,${-r} ${r},${-r}h${w-2*r}q${r},0 ${r},${r}v${h-r}z`;
    s+=`<g ${T({t:o.c[i],r:[[null,o.u||'',o.f(v)]]})}><rect x="${cx-sl/2}" y="0" width="${sl}" height="${H}" fill="transparent"/>${h>0?`<path d="${sp}" fill="${o.hl===i?'var(--focus)':'var(--cmp)'}" opacity="${o.fc===i?.5:1}"/><path d="${sp}" fill="url(#cyl)"/>`:''}<text x="${cx}" y="${py(v)-7}" text-anchor="middle" class="k">${o.f(v)}</text>${String(o.l?.[i]??o.c[i]).split('|').map((t,j)=>`<text x="${cx}" y="${H-mb+17+j*15}" text-anchor="middle">${esc(t)}</text>`).join('')}</g>`});
  put(id,s+'</svg>');TB[id]=()=>table([o.h||TL('Nhóm'),o.u||TL('Giá trị')],o.v.map((v,i)=>[o.c[i],o.f(v)]),o.hl)}

const SEQ=['--q1','--q2','--q3','--q4','--q5','--q6'],DIV=['--n3','--n2','--n1','--m0','--p1','--p2','--p3'];
const lum=h=>{const[r,g,b]=(h[0]==='#'?[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255):[0,0,0]).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
const inkC={};const inkOn=v=>{const k=v+(S.dark?1:0);if(!inkC[k]){const l=lum(getComputedStyle(document.documentElement).getPropertyValue(v).trim());inkC[k]=1.05/(l+.05)>=(l+.05)/.0565?'#fff':'#10143d'}return inkC[k]};
function scaleOf(o){
  if(o.cls)return o.cls;const vals=o.l.map(c=>o.get(c.n)).filter(ok);let br,c;
  if(o.div){const a=vals.map(Math.abs),q=[qt(a,.15),qt(a,.5),qt(a,.8)].map(v=>+v.toPrecision(2)||.01);br=[-q[2],-q[1],-q[0],q[0],q[1],q[2]];c=DIV}
  else{br=[...new Set([1,2,3,4,5].map(i=>+qt(vals,i/6).toPrecision(2)))];c=SEQ.slice(6-br.length-1)}
  return{br,c,lb:[TL`dưới ${o.f(br[0],0)}`,...br.map((b,i)=>i===br.length-1?TL`từ ${o.f(b,0)}`:TL`${o.f(b,0)} đến ${o.f(br[i+1],0)}`)]}}
const modeSeg=()=>GL.ok?TL`<div class="seg" role="group" aria-label="Kiểu bản đồ"><button data-v3="1" aria-pressed="${!!S.v3}">Địa cầu 3D</button><button data-v3="0" aria-pressed="${!S.v3}">Bản đồ phẳng</button></div>`:'';
function stage(id,o){
  const K=scaleOf(o),g=D.geo,el=$('#'+id),f=F(),sc=new Set(o.l.map(c=>c.n)),has=c=>sc.has(c.n)&&ok(o.get(c.n)),ix=v=>{let i=0;while(i<K.br.length&&v>=K.br[i])i++;return i},ci=c=>has(c)?ix(o.get(c.n)):-1;
  const n=K.c.map(()=>0);for(const c of o.l){const i=ci(c);if(i>=0)n[i]++}const nd=o.l.length-n.reduce((a,b)=>a+b,0);if(S.grp!=null&&!n[S.grp])S.grp=null;
  put('l-'+id,TL`<div class="cls" role="group" aria-label="Nhóm nước, bấm để tô riêng">${K.lb.map((t,i)=>`<button data-g="${i}" aria-pressed="${S.grp===i}"><i style="background:var(${K.c[i]})"></i>${t}<b>${n[i]}</b></button>`).join('')}${nd?TL`<span><i style="background:var(--nodata)"></i>không có số<b>${nd}</b></span>`:''}</div>`);
  TB[id]=()=>{const l=o.l.filter(has).sort((a,b)=>o.get(b.n)-o.get(a.n));return table([TL('Nước'),o.name,TL('Nhóm')],l.map(c=>[c.vi,o.f(o.get(c.n)),K.lb[ci(c)]]),l.indexOf(f))};
  const tipOf=c=>({t:c.vi,r:[[has(c)?`var(${K.c[ci(c)]})`:null,o.name,ok(o.get(c.n))?o.f(o.get(c.n)):TL('không có số liệu')],...(has(c)?[[null,K.lb[ci(c)],'']]:[]),...(o.more?o.more(c.n):[])]});
  const lab=[...new Set([...(has(f)?[f]:[]),...(o.lab||[])])].filter(has),on3=S.v3&&GL.ok;
  el.classList.toggle('g3',!!on3);el.style.minHeight=0;
  if(on3){
    const c=[],h=[],pal=K.c.map(v=>rgb(cssHex(v))),sea=rgb(cssHex('--land'));
    for(const x of o.l){const i=ci(x);if(i<0)continue;const dm=S.grp!=null&&S.grp!==i;c[x.n]=dm?pal[i].map((v,k)=>v*.16+sea[k]*.84):pal[i];h[x.n]=dm?0:o.h?o.h(o.get(x.n)):.3}
    GL.mount(el);GL.set({c,h,sel:f.n,aria:TL`Địa cầu 3D: ${o.name}. Kéo để xoay, bấm một nước để chọn. Nút Bảng mở số liệu dạng bảng.`,tip:k=>tipOf(C[k]),lab:lab.map(x=>({n:x.n,t:o.f(o.get(x.n)),c:`var(${K.c[ci(x)]})`}))});
    const key=id+o.key+S.reg;if(stage.k!==key){stage.k=key;if(S.reg)GL.area(o.l.map(c=>c.n),S.reg==='ASEAN'?2.1:S.reg===TL('Châu Âu')?1.9:1.3);else GL.fly((o.to||f).n,1)}
    return}
  GL.out();stage.k=null;
  let v=[0,0,g.w,g.h];
  if(S.reg){const p=o.l.map(c=>g.ctr[c.id]).filter(Boolean),xs=p.map(a=>a[0]),ys=p.map(a=>a[1]);
    let x0=qt(xs,.02)-32,x1=qt(xs,.98)+32,y0=Math.min(...ys)-26,y1=Math.max(...ys)+26,w=x1-x0,h=y1-y0;const r=g.w/g.h;
    if(w/h<r){const k=h*r;x0-=(k-w)/2;w=k}else{const k=w/r;y0-=(k-h)/2;h=k}
    if(w>g.w){w=g.w;h=g.h}x0=Math.max(0,Math.min(g.w-w,x0));y0=Math.max(0,Math.min(g.h-h,y0));v=[x0,y0,w,h]}
  const k=v[2]/g.w,fill=c=>has(c)?`var(${K.c[ci(c)]})`:'var(--nodata)',dm=c=>S.grp!=null&&ci(c)!==S.grp?' class="dim"':'';
  let s=TL`<svg class="map" viewBox="${v.map(x=>x.toFixed(1)).join(' ')}" role="img" aria-label="Bản đồ: ${esc(o.name)}" style="overflow:hidden">`;
  const all=C.map(c=>g.paths[c.id]||'').join('')+g.bg;s+=`<path class="sd" d="${all}" transform="translate(${1.6*k} ${3.4*k})"/><path d="${g.bg}" fill="var(--nodata)"/>`;
  for(const c of C)if(g.paths[c.id])s+=`<path data-n="${c.id}" d="${g.paths[c.id]}" fill="${fill(c)}"${dm(c)} ${T(tipOf(c))}/>`;
  for(const[x,y]of g.isl)s+=`<circle cx="${x}" cy="${y}" r="${(.9*k**.5).toFixed(2)}" fill="${fill(by.VNM)}"/>`;
  for(const c of C)if(g.dots[c.id]&&sc.has(c.n)){const[x,y]=g.dots[c.id];s+=`<circle data-n="${c.id}" cx="${x}" cy="${y}" r="${((c===f?5:3.4)*k).toFixed(2)}" fill="${fill(c)}"${dm(c)} stroke="${c===f?'var(--focus)':'var(--card)'}" stroke-width="${c===f?2:1}" vector-effect="non-scaling-stroke" ${T(tipOf(c))}/>`}
  if(g.paths[f.id])s+=`<path class="fx" d="${g.paths[f.id]}"/>`;
  const W=el.clientWidth||700,fs=12.5*v[2]/W,bx=[];
  for(const c of lab){const[x,y]=g.ctr[c.id],t=`${c.vi} ${o.f(o.get(c.n))}`,w=t.length*fs*.56;
    for(const[dx,dy,an]of[[0,-fs*.5,'middle'],[0,fs*1.5,'middle'],[fs*.7,fs*.3,'start'],[-fs*.7,fs*.3,'end']]){const a=x+dx-(an==='middle'?w/2:an==='end'?w:0),r=[a,y+dy-fs,a+w,y+dy+fs*.3];
      if(r[0]<v[0]+2||r[2]>v[0]+v[2]-2||r[1]<v[1]||r[3]>v[1]+v[3]||bx.some(b=>b[0]<r[2]&&b[2]>r[0]&&b[1]<r[3]&&b[3]>r[1]))continue;
      bx.push(r);s+=`<circle cx="${x}" cy="${y}" r="${fs*.22}" fill="var(--ink)" pointer-events="none"/><text x="${x+dx}" y="${y+dy}" text-anchor="${an}" style="font-size:${fs.toFixed(2)}px;stroke-width:${(fs*.3).toFixed(2)}">${esc(t)}</text>`;break}}
  put(id,s+'</svg>');el.onclick=e=>{const t=e.target.closest('[data-n]');if(t)setF(t.dataset.n)}}

function rows(id,l,o){
  const tf=o.tf||(v=>v),vs=l.map(x=>tf(x.v)),a=Math.min(0,...vs,...(o.dom||[]).map(tf)),b=Math.max(0,...vs,...(o.dom||[]).map(tf)),w=b-a||1,z=-a/w*100;
  put(id,`<div class="rows">${l.map(x=>`<button data-c="${x.c.id}" class="${x.c.id===S.f?'on':''}" ${T({t:x.c.vi,r:[[null,o.name,o.f(x.v)],[null,TL('thứ hạng trong phạm vi đang chọn'),String(x.r)]]})}><span class="n">${x.r}</span>${flag(x.c)}<span class="t">${esc(x.c.vi)}</span><span class="w"><i class="cyl ${tf(x.v)<0?'neg':''}" style="left:${tf(x.v)<0?z+tf(x.v)/w*100:z}%;width:${Math.max(2,Math.abs(tf(x.v))/w*100)}%${o.col?`;background-color:${o.col(x.v)}`:''}"></i></span><span class="v">${o.f(x.v)}</span></button>`).join('')}</div>`)}
const rank=(l,get,hi=true)=>l.map(c=>({c,v:get(c.n)})).filter(x=>ok(x.v)).sort((a,b)=>hi?b.v-a.v:a.v-b.v).map((x,i)=>({...x,r:i+1}));
const heat=(v,a,b)=>{const i=Math.max(0,Math.min(5,Math.floor((v-a)/(b-a||1)*6)));return`background:var(${SEQ[i]});color:${inkOn(SEQ[i])}`};
