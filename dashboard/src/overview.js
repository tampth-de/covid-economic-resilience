const pf=(v,d=0)=>!ok(v)?'–':v>=900?TL`gấp ${nf(1+v/100,v<9900?1:0)} lần`:sg(v,d)+'%';
const M={
  score:{n:TL('Điểm sức bật'),f:(v,d=0)=>nf(v,d),s:TL('0 đến 100, cao là bền bỉ'),hi:true,cls:{br:[30,45,60,75],c:['--n3','--n1','--m0','--p1','--p3'],lb:[TL('dưới 30 điểm'),'30–45','45–60','60–75',TL('từ 75')]}},
  i25:{n:TL('GDP thực 2025'),f:(v,d=0)=>nf(v,d),s:TL('năm 2019 = 100, đã loại lạm phát'),hi:true,cls:{br:[90,100,110,125],c:['--n3','--n1','--p1','--p2','--p3'],lb:[TL('dưới 90'),'90–100','100–110','110–125',TL('từ 125')]}},
  shock:{n:TL('Cú sốc 2020'),f:(v,d=1)=>sg(v,d),s:TL('tăng trưởng 2020 trừ bình quân 2017–2019, điểm %'),hi:true,cls:{br:[-10,-6,-3,0],c:['--n4','--n3','--n2','--n1','--p2'],lb:[TL('giảm trên 10 điểm'),TL('giảm 6–10'),TL('giảm 3–6'),TL('giảm dưới 3'),TL('không giảm')]}},
  gap:{n:TL('So với dự báo cũ'),f:(v,d=1)=>sg(v,d)+'%',s:TL('GDP thực 2024 so với mức IMF dự báo hồi tháng 10/2019'),hi:true,cls:{br:[-15,-5,0,5],c:['--n3','--n2','--n1','--p1','--p3'],lb:[TL('thấp hơn trên 15%'),TL('thấp hơn 5–15%'),TL('thấp hơn dưới 5%'),TL('cao hơn dưới 5%'),TL('cao hơn từ 5%')]}},
  cum:{n:TL('Giá tăng từ 2019'),f:pf,s:TL('giá tiêu dùng năm 2025 so với 2019'),hi:false,log:true,cls:{br:[15,30,60,100],c:['--p2','--m0','--n1','--n3','--n4'],lb:[TL('dưới 15%'),'15–30%','30–60%','60–100%',TL('hơn gấp đôi')]}}};
const near=(k,n)=>X(k,n,2019)??X(k,n,2018)??X(k,n,2017);
const FA={tour:[TL('Phụ thuộc du lịch'),TL('thu từ khách quốc tế, % GDP'),n=>A('tour',n),1],strg:[TL('Độ chặt giãn cách 2020'),TL('chỉ số Oxford, 0–100'),n=>A('strg',n)],dth:[TL('Tử vong do COVID đến hết 2021'),TL('trên 1 triệu dân, WHO'),n=>A('dth',n)],vac:[TL('Tiêm đủ liều đến hết 2021'),TL('% dân số'),n=>A('vac',n)],old:[TL('Dân số từ 65 tuổi'),'%',n=>near('old',n)],pc:[TL('Thu nhập bình quân'),'USD',n=>near('pc',n),1],srv:[TL('Tỷ trọng dịch vụ'),'% GDP',n=>near('srv',n)],agr:[TL('Tỷ trọng nông nghiệp'),'% GDP',n=>near('agr',n)],tr:[TL('Độ mở thương mại'),'% GDP',n=>near('tr',n)],debt:[TL('Nợ chính phủ'),'% GDP',n=>near('debt',n)],ge:[TL('Hiệu quả chính phủ'),TL('điểm'),n=>near('ge',n)],ps:[TL('Ổn định chính trị'),TL('điểm'),n=>near('ps',n)],net:[TL('Người dùng Internet'),TL('% dân số'),n=>near('net',n)],inv:[TL('Đầu tư tài sản cố định'),'% GDP',n=>near('inv',n)],pre:[TL('Tăng trưởng trước dịch'),TL('bình quân 2017–2019, %'),n=>A('pre',n)]};
const FR={tour:TL('Phụ thuộc du lịch'),strg:TL('Độ chặt giãn cách'),old:TL('Dân số già'),lgdp:TL('Thu nhập bình quân'),debt:TL('Nợ chính phủ'),ge:TL('Hiệu quả chính phủ'),trade:TL('Độ mở thương mại'),res:TL('Kinh tế dựa vào tài nguyên')};
const spear=p=>{
  const r=a=>{const s=a.map((v,i)=>[v,i]).sort((x,y)=>x[0]-y[0]),o=[];for(let i=0;i<s.length;){let j=i;while(j<s.length&&s[j][0]===s[i][0])j++;for(let k=i;k<j;k++)o[s[k][1]]=(i+j-1)/2;i=j}return o};
  if(p.length<8)return null;const a=r(p.map(q=>q[0])),b=r(p.map(q=>q[1])),m=(p.length-1)/2;let x=0,y=0,z=0;
  a.forEach((v,i)=>{x+=(v-m)*(b[i]-m);y+=(v-m)**2;z+=(b[i]-m)**2});return y*z?x/Math.sqrt(y*z):null};

const regSel=id=>TL`<label class="sel" for="${id}">Khu vực<select id="${id}" data-s="reg"><option value="">Toàn cầu</option>${['ASEAN',...new Set(C.map(c=>c.ct))].map(r=>`<option${S.reg===r?' selected':''}>${r}</option>`).join('')}</select></label>`;
const smChk=id=>TL`<label class="chk" for="${id}"><input type="checkbox" id="${id}" data-s="small"${S.small?' checked':''}>Gồm cả nước dưới 1 triệu dân</label>`;
const verdict=c=>{
  const y=A('yrs',c.n),g=A('gap',c.n),i=A('i25',c.n);if(!ok(y))return null;
  if(i<100)return TL`${c.vi} có GDP thực năm 2025 vẫn thấp hơn mức 2019`;
  return`${c.vi} ${y===0?TL('không suy giảm năm 2020'):TL`mất ${y} năm để về lại mức GDP 2019`}${ok(g)?`, ${(y<=1)===(g>=0)?TL('và'):TL('nhưng')} ${g>=0?TL`vượt dự báo trước dịch ${nf(g)}%`:TL`thấp hơn dự báo trước dịch ${nf(-g)}%`}`:''}`};
const pkv=v=>v>1000?TL('trên 1.000'):nf(v);
const low=s=>s[0].toLowerCase()+s.slice(1);

const cube=(x,y,w,h,a,b,c)=>{const d=w*.5;return`<path d="M${x} ${y-h}l${w} ${-d}l${w} ${d}l${-w} ${d}z" fill="${a}"/><path d="M${x} ${y-h}l${w} ${d}v${h}l${-w} ${-d}z" fill="${b}"/><path d="M${x+2*w} ${y-h}l${-w} ${d}v${h}l${w} ${-d}z" fill="${c}"/>`};
const coin=(x,y,r)=>`<path d="M${x-r} ${y}v5a${r} ${r*.45} 0 0 0 ${2*r} 0v-5z" fill="url(#gold)"/><path d="M${x-r} ${y+3}a${r} ${r*.45} 0 0 0 ${2*r} 0" fill="none" stroke="#b36a00" stroke-opacity=".35"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.45}" fill="#ffdd7a"/><ellipse cx="${x}" cy="${y}" rx="${r*.62}" ry="${r*.26}" fill="#f7b52a"/>`;
const ICO={
  shock:cube(3,42,8,27,'#ffc9bf','#f0645c','#a82530')+cube(21,46,8,17,'#ffc9bf','#f0645c','#a82530')+cube(39,50,8,6,'#ffc9bf','#f0645c','#a82530'),
  i25:cube(3,42,8,6,'#bfe0ff','#4d95f5','#1a4fb8')+cube(21,46,8,18,'#bfe0ff','#4d95f5','#1a4fb8')+cube(39,50,8,34,'#bfe0ff','#4d95f5','#1a4fb8'),
  gap:`<ellipse cx="29" cy="46" rx="25" ry="10" fill="#3b2aa8"/><path d="M4 40v6a25 10 0 0 0 50 0v-6z" fill="#5a3fd6"/><ellipse cx="29" cy="40" rx="25" ry="10" fill="#b7a8ff"/><ellipse cx="29" cy="40" rx="17" ry="6.6" fill="#fff"/><ellipse cx="29" cy="40" rx="10" ry="3.8" fill="#8f7bff"/><ellipse cx="29" cy="40" rx="4" ry="1.6" fill="#f47230"/><path d="M29 40V9" stroke="#4a3bb8" stroke-width="3" stroke-linecap="round"/><path d="M30 8c7-4 11 4 19 0v14c-8 4-12-4-19 0z" fill="#ff8a3d"/><path d="M30 8c7-4 11 4 19 0v5c-8 4-12-4-19 0z" fill="#ffc08f" opacity=".75"/>`,
  cum:[0].map(y=>coin(14,44,11)+[42,36].map(q=>coin(44,q+4,11)).join('')+[46,40,34,28,22,16].map(q=>coin(29,q,11)).join('')).join(''),
  score:`<path d="M29 4l21 7v16c0 14-9 22-21 27C17 49 8 41 8 27V11z" fill="#0e7d74"/><path d="M29 4l21 7v15c0 14-9 21-21 26z" fill="#13a596"/><path d="M29 4L8 11v15c0 14 9 21 21 26z" fill="#3fd9bf"/><path d="M29 10l-15 5v10c0 10 6 16 15 20z" fill="#8af3df" opacity=".75"/><path d="M19 28l8 8 13-15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`};
function spring(c,sc){
  const N=6,R=46,e=13,cx=95,bs=262,h=34+sc*1.28,tp=bs-12-h,Y0=t=>bs-12-h*t/N;let b='',f='';
  const half=(k,back)=>{let p='';for(let i=0;i<=14;i++){const a=Math.PI*(i/14+(back?1:0));p+=(i?'L':'M')+(cx+R*Math.cos(a)).toFixed(1)+' '+(Y0(k+(i/14+(back?1:0))/2)+e*Math.sin(a)).toFixed(1)}return p};
  for(let k=0;k<N;k++){b+=`<path d="${half(k,true)}" stroke="url(#co2)" stroke-width="10"/>`;f+=`<path d="${half(k,false)}" stroke="#7a2506" stroke-opacity=".5" stroke-width="13.5"/><path d="${half(k,false)}" stroke="url(#co1)" stroke-width="11.5"/><path d="${half(k,false)}" stroke="#fff" stroke-opacity=".55" stroke-width="2.4" transform="translate(-3 -3)"/>`}
  const by_=tp-42;
  return TL`<svg viewBox="0 0 190 290" role="img" aria-label="Lò xo minh họa điểm sức bật ${nf(sc,0)} trên 100"><ellipse cx="${cx}" cy="${bs+13}" rx="74" ry="13" fill="#0a0e3c" opacity=".32"/><path d="M${cx-60} ${bs}v7a60 15 0 0 0 120 0v-7z" fill="#6f69cf"/><ellipse cx="${cx}" cy="${bs}" rx="60" ry="15" fill="url(#pl1)"/>
  <g class="coil"><g fill="none" stroke-linecap="round">${b}${f}</g><path d="M${cx-38} ${tp-3}v5a38 10 0 0 0 76 0v-5z" fill="#6f69cf"/><ellipse cx="${cx}" cy="${tp-3}" rx="38" ry="10" fill="url(#pl1)"/></g>
  <g class="ball" style="--dy:${(h*.36).toFixed(0)}px"><clipPath id="bc"><circle cx="${cx}" cy="${by_}" r="38"/></clipPath><g clip-path="url(#bc)"><image href="data:image/png;base64,${D.fl[c.id]}" x="${cx-60}" y="${by_-40}" width="120" height="80" preserveAspectRatio="xMidYMid slice"/></g><circle cx="${cx}" cy="${by_}" r="38" fill="url(#gls)"/></g></svg>`}

const hbar=(a,f)=>{const m=Math.max(...a.map(x=>Math.abs(x.v)),.001);return`<div class="hb">${a.map(x=>`<div><span>${esc(x.t)}</span><b>${f(x.v)}</b><u><i class="cyl" style="width:${Math.max(1.5,Math.abs(x.v)/m*100)}%;background-color:var(${x.c||'--cmp'})"></i></u></div>`).join('')}</div>`};
const terc=(()=>{const z={};return k=>{if(!z[k]){const v=C.filter(c=>!c.sm).map(c=>A(k,c.n));z[k]=[qt(v,1/3),qt(v,2/3)]}return n=>{const v=A(k,n);return ok(v)?v<z[k][0]?0:v<z[k][1]?1:2:-1}}})();
const gmed=(l,g,get,m)=>Array.from({length:m},(_,i)=>{const v=l.filter(c=>g(c.n)===i).map(c=>get(c.n)).filter(ok);return v.length>=3?med(v):null});
const share=(a,b)=>{const p=a/b;return p>=.9?TL('Gần như mọi nước'):p>=.6?TL('Phần lớn các nước'):p>.4?TL('Khoảng một nửa số nước'):p>.1?TL('Một phần nhỏ các nước'):TL('Rất ít nước')};
const names=a=>a.map(x=>`${x.c.vi} (${x.s})`).join(', ');

const Q={
  shock:{q:TL('Ai ngã đau nhất năm 2020?'),top:TL('Giảm sâu nhất'),bot:TL('Giữ vững nhất'),go:'vi-sao',gt:TL('Xem tám yếu tố'),ht:TL('Khối càng cao, cú rơi càng sâu.'),h:v=>-v/20,
    st:(v)=>[sg(med(v)),TL('điểm %, mức giảm trung vị')],
    an:(l,v)=>{const d=l.filter(x=>x.v<0).length;return[TL`${share(d,l.length)} ${d/l.length>=.6?TL('cùng '):''}ngã trong năm 2020`,TL`<b>${d} trong ${l.length} nước</b> tăng trưởng chậm hơn trước dịch. Ở nước đứng giữa bảng, tốc độ tăng trưởng giảm ${nf(-med(v))} điểm %.`]},
    ev:l=>{const g=terc('tour'),m=gmed(l.map(x=>x.c),g,n=>A('shock',n),3);if(m.some(x=>x==null))return null;const d=m[2]-m[0];return[d<-1?TL('Nước sống nhờ du lịch ngã đau hơn'):TL('Ở phạm vi này, du lịch không tạo khác biệt rõ'),TL('Thay đổi tăng trưởng trung vị năm 2020, điểm %, theo mức phụ thuộc du lịch quốc tế'),hbar([[TL('Ít phụ thuộc'),0],[TL('Vừa'),1],[TL('Phụ thuộc nhiều'),2]].map(([t,i])=>({t,v:m[i],c:i===2?'--n3':'--n1'})),v=>sg(v))]},
    me:(v,p)=>[sg(v)+TL(' điểm %'),TL`giảm nhẹ hơn ${p}% số nước`]},
  i25:{q:TL('Ai đã đứng dậy?'),top:TL('Lớn lên nhiều nhất'),bot:TL('Tụt lại sau nhất'),go:'khu-vuc',gt:TL('So với khu vực'),ht:TL('Khối càng cao, GDP so với 2019 càng lớn.'),h:v=>(v-60)/90,
    st:(v)=>[`${v.filter(x=>x>=100).length}<small> / ${v.length}</small>`,TL('nước có GDP 2025 vượt mức 2019')],
    an:(l,v)=>{const u=l.filter(x=>x.v>=100).length,y=S.qy;return[y===2019?TL('Năm 2019 là mốc xuất phát, mọi nước bằng 100'):y===2020?TL`Năm 2020, ${u/l.length<.5?TL('chỉ '):''}${u} trong ${l.length} nước không tụt dưới mức 2019`:TL`${y<2025?TL`Đến ${y}, `:TL('Đến 2025, ')}${low(share(u,l.length))} đã vượt mức GDP năm 2019`,y===2019?TL('Bấm nút chạy để xem thế giới chuyển đỏ năm 2020 rồi xanh dần lại.'):TL`<b>${u} trong ${l.length} nước</b> có GDP thực cao hơn năm 2019, ${l.length-u} nước vẫn thấp hơn. Bấm nút chạy để xem từng năm.`]},
    ev:l=>{const a=[2020,2021,2022,2023,2024,2025].map(y=>{const v=l.map(x=>IDX[x.c.n][y-2017]).filter(ok);return{t:String(y),v:v.length?v.filter(x=>x>=100).length/v.length*100:0,c:y===S.qy?'--p3':'--p1'}}),f=a.find(x=>x.v>=50);return[f?f.t==='2020'?TL('Hơn nửa số nước không hề tụt dưới mức 2019'):TL`Hơn nửa số nước đã hồi phục từ năm ${f.t}`:TL('Chưa đến một nửa số nước hồi phục'),TL('Tỷ lệ nước có GDP thực từ mức 2019 trở lên'),hbar(a,v=>nf(v,0)+'%')]},
    me:(v,p)=>[nf(v),TL`cao hơn ${p}% số nước, 2019 = 100`]},
  gap:{q:TL('Ai bắt kịp dự báo trước dịch?'),top:TL('Vượt dự báo nhiều nhất'),bot:TL('Hụt dự báo nhiều nhất'),go:'khu-vuc',gt:TL('Thử năm bắt kịp'),ht:TL('Khối càng cao, càng lệch xa dự báo.'),h:v=>Math.abs(v)/28,
    st:(v)=>[`${v.filter(x=>x>=0).length}<small> / ${v.length}</small>`,TL('nước đạt hoặc vượt dự báo cũ')],
    an:(l,v)=>{const d=l.filter(x=>x.v<0).length;return[d/l.length>=.5?TL`Đứng dậy rồi, nhưng ${low(share(d,l.length))} vẫn thấp hơn dự báo`:TL`${share(l.length-d,l.length)} đạt hoặc vượt dự báo`,d/l.length>=.5?TL`<b>${d} trong ${l.length} nước</b> có GDP 2024 thấp hơn mức IMF dự báo hồi tháng 10/2019, trước khi có COVID. Nhưng dự báo của IMF vốn hay lạc quan, nên cần so với giai đoạn không có đại dịch.`:TL`<b>${l.length-d} trong ${l.length} nước</b> có GDP 2024 bằng hoặc cao hơn mức IMF dự báo hồi tháng 10/2019, trước khi có COVID.`]},
    ev:l=>{const a=l.filter(x=>ok(A('plc',x.c.n)));if(a.length<5)return null;const p=med(a.map(x=>A('plc',x.c.n))),q=med(a.map(x=>x.v)),d=p-q;return[d>1?p<-1?TL`Trước COVID đã hụt dự báo, nay hụt thêm khoảng ${nf(d)} điểm %`:TL`Trước COVID không hụt dự báo, nay lệch thêm khoảng ${nf(d)} điểm %`:TL('Ở phạm vi này, giai đoạn có COVID không hụt sâu hơn trước'),TL('GDP thực sau 5 năm so với dự báo IMF công bố ngay trước mỗi giai đoạn, mức trung vị'),hbar([{t:TL('2015–2019, không có đại dịch'),v:p,c:p>=0?'--p1':'--n1'},{t:TL('2020–2024, có COVID'),v:q,c:q>=0?'--p3':'--n3'}],v=>sg(v)+'%')]},
    me:(v,p)=>{const b=A('plc',F().n);return[sg(v)+'%',TL`tốt hơn ${p}% số nước${ok(b)?TL`. Giai đoạn 2015–2019 là ${sg(b)}%`:''}`]}},
  cum:{q:TL('Giá cả đã tăng bao nhiêu?'),top:TL('Giá tăng nhiều nhất'),bot:TL('Giá tăng ít nhất'),go:'lam-phat',gt:TL('Xem lạm phát từng năm'),ht:TL('Khối càng cao, giá tăng càng nhiều.'),h:v=>Math.log(1+Math.max(0,v)/100)/Math.log(9),
    st:(v)=>[pf(med(v)),TL('mức tăng trung vị, 2019–2025')],
    an:(l,v)=>{const d=l.filter(x=>x.v>=100).length,m=med(v);return[TL`Món hàng giá 100 năm 2019 nay khoảng ${nf(100+m,0)}`,TL`Đó là mức ở nước đứng giữa bảng. ${d?TL`<b>${d} trong ${l.length} nước</b> có giá tăng hơn gấp đôi.`:TL('Không nước nào trong phạm vi này có giá tăng gấp đôi.')}`]},
    ev:l=>{const gs=[TL('Thu nhập cao'),TL('Trung bình cao'),TL('Trung bình thấp'),TL('Thu nhập thấp')],m=gmed(l.map(x=>x.c),n=>gs.indexOf(C[n].inc),n=>A('cum',n),4),a=gs.map((t,i)=>({t,v:m[i],c:i>1?'--n3':'--n1'})).filter(x=>x.v!=null);if(a.length<2)return null;return[a.at(-1).v>a[0].v*1.25?TL('Nước nghèo chịu giá tăng mạnh hơn'):TL('Ở phạm vi này, thu nhập không tạo khác biệt rõ'),TL('Mức tăng giá trung vị 2019–2025 theo nhóm thu nhập'),hbar(a,v=>pf(v))]},
    me:(v,p)=>[pf(v,1),TL`tăng ít hơn ${p}% số nước`]},
  score:{q:TL('Tổng kết: ai bền bỉ nhất?'),top:TL('Bền bỉ nhất'),bot:TL('Yếu nhất'),go:'phuong-phap',gt:TL('Cách tính điểm'),ht:TL('Khối càng cao, điểm càng cao.'),h:v=>(v-10)/75,
    st:(v,l)=>{const b=l.reduce((a,x)=>x.v>a.v?x:a);return[nf(b.v,0)+TL('<small> điểm</small>'),TL`cao nhất, thuộc về ${b.c.vi}`]},
    an:(l)=>{const s=l.filter(x=>['s1','s2','s3','s4'].every(k=>A(k,x.c.n)>=60)).length;return[s?TL`Chỉ ${s} trong ${l.length} nước mạnh ở cả bốn mặt`:TL('Không nước nào mạnh ở cả bốn mặt'),TL`Mạnh nghĩa là từ 60 điểm trở lên ở cả chống sốc, hồi phục, bắt kịp dự báo và giữ giá. Điểm tổng là trung bình của bốn phần, do dự án tự xây dựng.`]},
    ev:l=>{const c=F(),t=l.filter(x=>x.c!==c).sort((a,b)=>b.v-a.v).slice(0,Math.max(3,Math.min(10,Math.round(l.length/3)))),P=[['s1',TL('Chống sốc')],['s2',TL('Hồi phục')],['s3',TL('Bắt kịp dự báo')],['s4',TL('Giữ giá')]],me=ok(A('score',c.n));if(t.length<3)return null;const a=P.map(([k,n])=>({n,a:t.reduce((s,x)=>s+A(k,x.c.n),0)/t.length,b:A(k,c.n)})),w=me?[...a].sort((x,y)=>(y.a-y.b)-(x.a-x.b))[0]:null;
      return[w?w.a-w.b>5?TL`${c.vi} thua nhóm đầu nhiều nhất ở phần ${low(w.n)}`:TL`${c.vi} ngang hoặc hơn nhóm dẫn đầu ở mọi phần`:TL('Nhóm dẫn đầu mạnh ở đâu?'),me?TL`Thanh xanh: bình quân ${t.length} nước điểm cao nhất khác. Thanh cam: ${c.vi}.`:TL`Bình quân ${t.length} nước đứng đầu, 0 đến 100 điểm`,`<div class="hb">${a.map(x=>`<div><span>${x.n}</span><b>${nf(x.a,0)}${me?TL(' và ')+nf(x.b,0):''}</b><u class="t"><i class="cyl" style="width:${x.a}%;background-color:var(--cmp)"></i></u>${me?`<u class="t"><i class="cyl" style="width:${Math.max(1.5,x.b)}%;background-color:var(--focus)"></i></u>`:''}</div>`).join('')}</div>`]},
    me:(v,p)=>[nf(v,0)+TL(' điểm'),TL`cao hơn ${p}% số nước`]}};
const qget=k=>k==='i25'&&S.met==='i25'?n=>IDX[n][S.qy-2017]:n=>A(k,n);

const V={};
V['tong-quan']={
h:()=>verdict(F())||TL`${F().vi} chưa đủ số liệu để chấm điểm sức bật`,
p:()=>TL('Hai cú sốc COVID và lạm phát đã thử sức mọi nền kinh tế. Bấm lần lượt năm câu hỏi dưới đây để xem ai ngã, ai đứng dậy và vì sao.'),
b:()=>TL`<div class="filters">${regSel('r1')}${smChk('c1')}</div><div class="steps" role="group" aria-label="Năm câu hỏi" id="stp"></div><div class="grid">
<section class="card story"><div class="stg"><div class="bar">${modeSeg()}<div class="rng" id="qr"><button id="qp" aria-label="Chạy từ 2019 đến 2025"><svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><path id="qi" d="M3 1l9 6-9 6z"/></svg></button><input type="range" id="qy" min="2019" max="2025" value="${S.qy}" aria-label="Năm"><output id="qo"></output></div><button class="tb" data-tb="mp" aria-pressed="false">Bảng</button></div><div class="sc" id="mp"></div><div class="scroll" id="t-mp" hidden></div><div id="l-mp"></div><p class="note" id="nt" style="margin:0"></p></div><div class="ans" id="an"></div></section>
<section class="card hero s7" id="hero"></section><div class="s5 two"><section class="card"><h2 id="h-top"></h2><p class="sub" id="s-top"></p><div id="top"></div></section><section class="card"><h2 id="h-bot"></h2><p class="sub" id="s-bot"></p><div id="bot"></div></section></div>
${card('gl',TL('GDP thực: ai đã vượt mức 2019?'),TL('Năm 2019 = 100. Đường chấm là mức IMF dự báo hồi tháng 10/2019, trước khi có COVID.'),'s7',330)}${card('ry',TL('Mất bao lâu để về lại mức 2019?'),'&nbsp;','s5',365)+`<section class="card"><h2>${TL('Vậy thì sao?')}</h2><p class="sub">${TL('Ba điều rút ra cho người làm chính sách, nhà đầu tư và người phân tích.')}</p><div class="q" id="so"></div></section>`}</div>`,
r(){
  const c=F(),n=c.n,l=scope(),k=S.met,m=M[k],q=Q[k],L=l.filter(x=>ok(A('score',x.n))),yr=A('yrs',n),P=peers(c),val=(k,g)=>l.map(c=>({c,v:g(c.n)})).filter(x=>ok(x.v));
  put('stp',Object.entries(Q).map(([i,z])=>{const a=val(i,x=>A(i,x)),[s,e]=a.length?z.st(a.map(x=>x.v),a):['–',TL('không có số liệu')];return`<button data-m="${i}" aria-pressed="${k===i}"><svg viewBox="0 0 58 58" aria-hidden="true">${ICO[i]}</svg><b>${z.q}</b><strong>${s}</strong><em>${esc(e)}</em></button>`}).join(''));
  const g=qget(k),a=val(k,g),R=rank(l,g,m.hi),nm=k==='i25'?TL('GDP thực ')+S.qy:m.n,base=k==='i25'&&S.qy===2019;
  $('#qr').hidden=k!=='i25';$('#qo').textContent=S.qy;$('#qy').value=S.qy;
  const ex=base?[]:[...R.slice(0,4),...R.slice(-4).reverse()].sort((x,y)=>0).map(x=>x.c),ord=ex.length===8?[ex[4],ex[0],ex[5],ex[1],ex[6],ex[2],ex[7],ex[3]]:ex;
  stage('mp',{l,get:g,name:nm,f:m.f,cls:m.cls,h:q.h,lab:ord,key:k,to:k==='score'||k==='i25'?R[0]?.c:R.at(-1)?.c,more:x=>k==='score'?[]:[[null,M.score.n,nf(A('score',x),0)]]});
  $('#nt').textContent=TL`Đỏ là xấu hơn, xanh là tốt hơn. ${S.v3&&GL.ok?q.ht+TL(' Kéo để xoay.'):''} Bấm một nhóm màu để chỉ xem nhóm đó, bấm một nước để chọn. ${m.s[0].toUpperCase()+m.s.slice(1)}.`;
  if(a.length<3)put('an',TL('<h2>Quá ít nước có số liệu</h2><p>Hãy chọn khu vực rộng hơn.</p>'));
  else{const[t,d]=q.an(a,a.map(x=>x.v)),ev=q.ev(a),me=a.find(x=>x.c===c),w=R.slice(-3).reverse().map(x=>({c:x.c,s:m.f(x.v)})),b=R.slice(0,3).map(x=>({c:x.c,s:m.f(x.v)}));
    let y='';if(me&&!base){const p=Math.round(R.filter(x=>m.hi?x.v<me.v:x.v>me.v).length/(R.length-1||1)*100),[u,z0]=q.me(me.v,p),z=me===undefined?'':p===100?TL('đứng đầu trong phạm vi đang chọn'):p===0?TL('đứng cuối trong phạm vi đang chọn'):z0;y=`<div class="you"><strong>${u}</strong><b>${flag(c)}${esc(c.vi)}</b><span>${z}</span></div>`}
    else if(!me)y=TL`<div class="you"><b>${flag(c)}${esc(c.vi)}</b><span>thiếu số liệu hoặc nằm ngoài bộ lọc</span></div>`;
    put('an',`<h2>${esc(t)}</h2><p>${d}${base?'':` ${k==='score'?TL`Đứng đầu là ${names(b)}. Cuối bảng là ${names(w)}.`:k==='cum'?TL`Giá ổn định nhất là ${names(b)}.`:k==='shock'?TL`Nặng nhất là ${names(w)}.`:TL`Dẫn đầu là ${names(b)}. Thấp nhất là ${names(w)}.`}`}</p>${ev?`<div class="ev"><h3>${esc(ev[0])}</h3><p class="sub">${esc(ev[1])}</p>${ev[2]}</div>`:''}${y}<button class="more" data-v="${q.go}">${q.gt}</button>`)}
  hero(c,P);
  const inv=k==='shock'||k==='cum',z=Math.min(5,Math.ceil(R.length/2)),A1=R.slice(0,z),B1=R.slice(Math.max(z,R.length-z)).reverse(),o={f:m.f,name:nm,dom:R.length?[R[0].v,R.at(-1).v]:[],tf:m.log?v=>Math.log(1+v/100):k==='i25'?v=>v-100:null,col:v=>{let i=0;while(i<m.cls.br.length&&v>=m.cls.br[i])i++;return`var(${m.cls.c[i]})`}};
  const sb=base?TL('Năm 2019 mọi nước cùng bằng 100.'):m.log?TL('Thanh vẽ theo thang log vì chênh lệch quá lớn.'):k==='i25'?TL('Thanh tính từ mức 100 của năm 2019.'):'';for(const[i,t]of[['top',q.top],['bot',q.bot]]){$('#h-'+i).textContent=t;$('#s-'+i).textContent=sb;$('#s-'+i).hidden=!sb}
  rows('top',base?[]:inv?B1:A1,o);rows('bot',base?[]:inv?A1:B1,o);
  const mi=a=>YF.map((y,j)=>med(a.map(x=>IDX[x.n][j]))),ss=[{n:S.reg||TL('Thế giới'),v:mi(l.filter(x=>ok(IDX[x.n][8]))),c:'var(--mute)'}];
  if(S.reg!==P.name)ss.push({n:P.name,v:mi(P.l.filter(x=>ok(IDX[x.n][8]))),c:'var(--cmp)'});
  ss.push({n:TL('Dự báo cũ'),v:TR(c),c:'var(--focus)',d:1},{n:c.vi,v:IDX[n],c:'var(--focus)',w:3});
  line('gl',{x:YF,s:ss,fc:9,f:v=>nf(v),aria:TL`Chỉ số GDP thực của ${c.vi} so với khu vực và thế giới`});
  leg('gl',[['var(--focus)',c.vi],['var(--focus)',TL`IMF dự báo cho ${c.vi} năm 2019`,'d'],...(S.reg!==P.name?[['var(--cmp)',TL`Trung vị ${P.name}`]]:[]),['var(--mute)',TL`Trung vị ${S.reg||TL('thế giới')}`],['var(--soft)',TL('Dự báo 2026 của IMF'),'b']]);
  const Z=l.filter(x=>ok(A('yrs',x.n))),bk=Z.filter(x=>A('yrs',x.n)<6&&A('i25',x.n)<100),inn=ok(yr)&&Z.includes(c);
  cols('ry',{v:[0,1,2,3,4,5,6].map(k=>Z.filter(x=>A('yrs',x.n)===k).length),c:[TL('Không giảm năm 2020'),TL('Hồi phục năm 2021'),TL('Hồi phục năm 2022'),TL('Hồi phục năm 2023'),TL('Hồi phục năm 2024'),TL('Hồi phục năm 2025'),TL('Chưa hồi phục')],l:[TL('Không|giảm'),'2021','2022','2023','2024','2025',TL('Chưa')],u:TL('số nước'),f:v=>nf(v,0),hl:inn?yr:null,mb:44,aria:TL('Số nước theo năm hồi phục')});
  sowhat(c);
  $('#s-ry').textContent=TL`Số nước theo năm GDP thực đạt lại mức 2019, trong ${Z.length} nước.${inn?TL` Cột cam là nhóm của ${c.vi}.`:''}${bk.length?TL` ${bk.length} nước từng về lại mức 2019 nhưng đến 2025 lại tụt xuống: ${bk.slice(0,3).map(x=>x.vi).join(', ')}${bk.length>3?'…':''}.`:''}`}};
function hero(c,P){
  const n=c.n,sc=A('score',n),yr=A('yrs',n),sh=A('shock',n),gp=A('gap',n),u=A('cum',n);
  if(!ok(sc)){hero.k='';put('hero',TL`<h2>${flag(c)}${esc(c.vi)}</h2><p class="sub">Nước này thiếu số liệu tăng trưởng, giá cả hoặc không có dự báo của IMF năm 2019 nên không được chấm điểm. Trang Hồ sơ quốc gia vẫn có các số liệu khác.</p>`);return}
  if(hero.k===c.id&&$('#hero').firstChild)return;hero.k=c.id;const[a,b]=rob(c);
  put('hero',TL`<div class="hin"><div><h2>${flag(c)}Điểm sức bật của ${esc(c.vi)}</h2><div class="big" style="margin-top:14px"><strong>${nf(sc,0)}<small>/100</small></strong><p><b>Hạng ${A('rank',n)} trong ${NS} nước.</b> Nếu bỏ bớt một trong bốn phần, hạng thay đổi từ ${a} đến ${b}.</p></div></div>${spring(c,sc)}</div>
  <div class="met">${[['s1',TL('Chống sốc 2020'),TL`tăng trưởng ${sh<0?TL('thấp'):TL('cao')} hơn trước dịch ${nf(Math.abs(sh))} điểm %`],['s2',TL('Tốc độ hồi phục'),yr===0?TL('GDP không giảm năm 2020'):yr<6?TL`về lại mức 2019 sau ${yr} năm`:TL('chưa về lại mức 2019')],['s3',TL('Bắt kịp dự báo'),TL`GDP 2024 ${gp<0?TL('thấp'):TL('cao')} hơn dự báo cũ ${nf(Math.abs(gp))}%`],['s4',TL('Giữ giá ổn định'),u>=900?TL`giá 2025 ${pf(u)} năm 2019`:TL`giá 2025 cao hơn 2019 ${nf(u,0)}%`]].map(([k,t,e])=>`<div><b>${t}</b><b>${nf(A(k,n),0)}</b><u><i class="cyl" style="width:${Math.max(2,A(k,n))}%"></i></u><em>${e}</em></div>`).join('')}</div>`)}

V['vi-sao']={
h:()=>TL('Du lịch và giãn cách đi cùng cú sốc 2020, nhưng không quyết định ai bắt kịp dự báo'),
p:()=>TL`Hồi quy trên ${D.R.shock.n} nước từ 1 triệu dân, xét tám yếu tố cùng lúc. Đây là mối liên hệ, không phải bằng chứng nhân quả.`,
b:()=>TL`<div class="grid">${card('cf',TL('Yếu tố nào còn liên quan khi xét đồng thời?'),TL('Chấm là mức liên hệ chuẩn hóa, vạch ngang là khoảng tin cậy 95%. Chấm đặc là khi khoảng này không chạm 0. Bên trái số 0 là kết quả xấu hơn.'),'s8',370)}
<section class="card s4"><h2>Đọc kết quả</h2><ul class="find" id="fd" style="margin-top:12px"></ul></section></div>
<div class="filters" style="margin:22px 0 14px"><label class="sel" for="fx">Yếu tố<select id="fx" data-s="fx">${Object.entries(FA).map(([k,f])=>`<option value="${k}"${S.fx===k?' selected':''}>${f[0]}</option>`).join('')}</select></label><label class="sel" for="fy">Kết quả<select id="fy" data-s="fy">${['shock','gap','cum','score'].map(k=>`<option value="${k}"${S.fy===k?' selected':''}>${M[k].n}</option>`).join('')}</select></label>${regSel('r2')}${smChk('c2')}</div>
<div class="grid">${card('sc','&nbsp;','&nbsp;','s7',500)}${card('mx',TL('Tương quan từng cặp'),TL('Tương quan hạng Spearman. Bấm một ô để xem biểu đồ bên cạnh.'),'s5',10,{nt:1})}</div>`,
r(){coef();
  put('fd',TL`<li><b>Cú sốc đến từ việc đóng cửa.</b>Nước phụ thuộc du lịch và nước giãn cách chặt có tăng trưởng 2020 giảm mạnh hơn, kể cả khi đã xét các yếu tố khác.</li><li><b>Nợ công, quản trị và độ mở thương mại không tạo khác biệt rõ.</b>Điều này đúng với cú sốc ban đầu, khi xét cùng lúc với du lịch và giãn cách.</li><li><b>Bắt kịp dự báo là chuyện khác.</b>Tám yếu tố chỉ giải thích được ${nf(D.R.gap.r2*100,0)}% khác biệt và không yếu tố nào có liên hệ đủ rõ. Phần lớn câu trả lời nằm ngoài bộ số liệu này.</li>`);
  scat();matrix()}};
function coef(){
  const[W,H]=size('cf'),a=D.R.shock,b=D.R.gap,nar=W<560,lw=nar?112:200,gp=nar?12:26,pw=(W-lw-gp)/2,mt=46,mb=26,n=a.t.length,rh=(H-mt-mb)/n,lim=.85,px=(v,q)=>lw+q*(pw+gp)+pw*(Math.max(-lim,Math.min(lim,v))+lim)/(2*lim),or=a.t.map((r,i)=>i).sort((i,j)=>a.t[i][1]-a.t[j][1]);
  let s=TL`<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Hệ số hồi quy của tám yếu tố">`;
  [a,b].forEach((R,q)=>{s+=`<text class="k" x="${px(0,q)}" y="14" text-anchor="middle">${q?(nar?TL('Dự báo cũ'):TL('So với dự báo cũ, 2024')):TL('Cú sốc 2020')}</text><text x="${px(0,q)}" y="32" text-anchor="middle">${nar?'':TL('giải thích được ')}${nf(R.r2*100,0)}%${nar?'':TL(' khác biệt')}</text>`;for(const t of[-.5,0,.5])s+=`<line x1="${px(t,q)}" x2="${px(t,q)}" y1="${mt}" y2="${H-mb}" stroke="${t?'var(--line)':'var(--axis)'}" stroke-width="${t?1:1.5}"/><text x="${px(t,q)}" y="${H-8}" text-anchor="middle">${sg(t)}</text>`});
  or.forEach((i,j)=>{const y=mt+rh*(j+.5),w=FR[a.t[i][0]],p=w.split(' '),h=Math.ceil(p.length/2);
    s+=nar&&w.length>15?`<text x="0" y="${y-3}" style="fill:var(--ink)">${p.slice(0,h).join(' ')}</text><text x="0" y="${y+12}" style="fill:var(--ink)">${p.slice(h).join(' ')}</text>`:`<text x="0" y="${y+4}" style="fill:var(--ink);font-size:13.5px">${w}</text>`;
    [a,b].forEach((R,q)=>{const[,v,l,u]=R.t[i],g=l>0||u<0;s+=`<g ${T({t:w,r:[[null,TL('hệ số chuẩn hóa'),sg(v,2)],[null,TL('khoảng tin cậy 95%'),sg(l,2)+TL(' đến ')+sg(u,2)],[null,g?TL('liên hệ rõ ràng'):TL('chưa đủ rõ để kết luận'),'']]})}><rect x="${lw+q*(pw+gp)}" y="${y-rh/2}" width="${pw}" height="${rh}" fill="transparent"/><line x1="${px(l,q)}" x2="${px(u,q)}" y1="${y}" y2="${y}" stroke="${g?'var(--cmp)':'var(--mute)'}" stroke-width="2" stroke-linecap="round"/><circle cx="${px(v,q)}" cy="${y}" r="6" fill="${g?'var(--cmp)':'var(--card)'}" stroke="${g?'var(--card)':'var(--mute)'}" stroke-width="2"/></g>`})});
  put('cf',s+'</svg>');
  TB.cf=()=>table([TL('Yếu tố'),TL('Cú sốc 2020'),TL('Khoảng tin cậy'),TL('So với dự báo cũ'),TL('Khoảng tin cậy')],or.map(i=>[FR[a.t[i][0]],sg(a.t[i][1],2),sg(a.t[i][2],2)+TL(' đến ')+sg(a.t[i][3],2),sg(b.t[i][1],2),sg(b.t[i][2],2)+TL(' đến ')+sg(b.t[i][3],2)]))}
function scat(){
  const c=F(),fa=FA[S.fx],m=M[S.fy],l=scope(),P=peers(c),pn=new Set(P.l.map(x=>x.n)),lg=fa[3],tx=v=>lg?Math.log10(v):v,ty=v=>m.log?Math.log(1+v/100):v;
  const all=l.map(x=>({c:x,x:fa[2](x.n),y:A(S.fy,x.n)})).filter(p=>ok(p.x)&&ok(p.y)),pt=all.filter(p=>!lg||p.x>0),rho=spear(all.map(p=>[p.x,p.y]));
  $('#h-sc').textContent=TL`${fa[0]} và ${m.n[0].toLowerCase()+m.n.slice(1)}`;
  if(pt.length<5){put('sc',TL('<p class="note">Quá ít nước có đủ số liệu trong phạm vi này.</p>'));$('#s-sc').textContent=' ';put('l-sc','');TB.sc=()=>'';return}
  const[W,H]=size('sc'),ml=50,mr=18,mt=12,mb=46,xs=pt.map(p=>tx(p.x)),ys=pt.map(p=>ty(p.y));let x0=Math.min(...xs),x1=Math.max(...xs),y0=qt(ys,.01),y1=qt(ys,m.log?.93:.99);
  const dx=(x1-x0)*.04||1,dy=(y1-y0)*.07||1;x0-=dx;x1+=dx;y0-=dy;y1+=dy;
  const cl=v=>Math.max(y0,Math.min(y1,v)),px=v=>ml+(W-ml-mr)*(tx(v)-x0)/(x1-x0),py=v=>mt+(H-mt-mb)*(1-(cl(v)-y0)/(y1-y0));
  let s=TL`<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(fa[0])} và ${esc(m.n)}">`;
  for(const[t,lb]of m.log?[0,10,25,50,100,200,400,900,4900].map(v=>[ty(v),v>=900?TL`×${nf(1+v/100,0)}`:nf(v,0)+'%']).filter(v=>v[0]>=y0&&v[0]<=y1):ticks(y0,y1,6).map(t=>[t,nf(t,t%1?1:0)]))s+=`<line x1="${ml}" x2="${W-mr}" y1="${py(t)}" y2="${py(t)}" stroke="${t===0?'var(--axis)':'var(--line)'}"/><text x="${ml-8}" y="${py(t)+4}" text-anchor="end">${lb}</text>`;
  for(const t of lg?[.01,.1,1,10,100,1e3,1e4,1e5].filter(v=>tx(v)>=x0&&tx(v)<=x1):ticks(x0,x1,W<460?4:6))s+=`<text x="${px(t)}" y="${H-mb+18}" text-anchor="middle">${nf(t,t%1?(t<.1?2:1):0)}</text>`;
  s+=`<text x="${(ml+W-mr)/2}" y="${H-6}" text-anchor="middle">${esc(W<460?fa[0]:`${fa[0]} (${fa[1]}${lg?TL(', thang log'):''})`)}</text>`;
  const av=a=>a.reduce((p,q)=>p+q,0)/a.length,mx=av(xs),cy=ys.map(cl),my=av(cy);let u=0,w=0;xs.forEach((v,i)=>{u+=(v-mx)*(cy[i]-my);w+=(v-mx)**2});const b=u/w;
  s+=`<line x1="${ml}" x2="${W-mr}" y1="${py(my+b*(x0-mx))}" y2="${py(my+b*(x1-mx))}" stroke="var(--ink2)" stroke-width="1.5" stroke-dasharray="6 4"/>`;
  const or=p=>p.c===c?2:pn.has(p.c.n)?1:0,lab=[];
  for(const p of[...pt].sort((a,b)=>or(a)-or(b))){const o=or(p),a=px(p.x),e=py(ty(p.y));s+=`<g data-n="${p.c.id}" style="cursor:pointer" ${T({t:p.c.vi,r:[[null,fa[0],nf(p.x,p.x>=1e3?0:1)],[null,m.n,m.f(p.y)]]})}><circle cx="${a}" cy="${e}" r="12" fill="transparent"/><circle cx="${a}" cy="${e}" r="${o===2?8:5}" fill="${['var(--mute)','var(--cmp)','var(--focus)'][o]}" ${o?'':'fill-opacity=".75"'} stroke="var(--card)" stroke-width="${o?2:1}"/></g>`;if(o)lab.push({o,x:a,y:e,t:p.c.vi})}
  const bx=[];
  for(const q of lab.sort((a,b)=>b.o-a.o)){const w=q.t.length*(q.o===2?7.8:6.9);
    for(const[a,e]of[[12,4],[-12-w,4],[-w/2,-12],[-w/2,21]]){const r=[q.x+a,q.y+e-11,q.x+a+w,q.y+e+3];
      if(r[0]<ml||r[2]>W-2||r[1]<0||r[3]>H-mb||bx.some(z=>z[0]<r[2]&&z[2]>r[0]&&z[1]<r[3]&&z[3]>r[1])||lab.some(z=>z!==q&&z.x>r[0]-5&&z.x<r[2]+5&&z.y>r[1]-4&&z.y<r[3]+4))continue;
      bx.push(r);s+=`<text x="${r[0]}" y="${q.y+e}" class="${q.o===2?'k':''}" style="paint-order:stroke;stroke:var(--card);stroke-width:3px;pointer-events:none">${esc(q.t)}</text>`;break}}
  put('sc',s+'</svg>');$('#sc').onclick=e=>{const t=e.target.closest('[data-n]');if(t)setF(t.dataset.n)};
  const r=Math.abs(rho||0),st=1.96/Math.sqrt(Math.max(4,all.length)-1);
  $('#s-sc').textContent=TL`${all.length} nước. ${rho==null?TL('Quá ít nước để tính tương quan.'):TL`Tương quan hạng ${sg(rho,2)}: ${r<st?TL('không rõ ràng'):r<.3?TL('yếu'):r<.5?TL('vừa'):TL('khá mạnh')}.`} Trục dọc: ${m.s}${m.log?TL(', thang log'):''}.`;
  leg('sc',[...(pt.some(p=>p.c===c)?[['var(--focus)',c.vi,'o']]:[]),['var(--cmp)',P.name,'o'],['var(--mute)',TL('Các nước khác'),'o'],['var(--ink2)',TL('Xu hướng chung'),'d']]);
  if(ys.some(v=>v<y0||v>y1))$('#l-sc').insertAdjacentHTML('beforeend',TL('<p class="note">Điểm nằm sát mép trên hoặc mép dưới có giá trị vượt khung. Rê chuột để xem số thật.</p>'));
  if(!pt.some(p=>p.c===c))$('#l-sc').insertAdjacentHTML('beforeend',TL`<p class="note">${esc(c.vi)} không có trên biểu đồ vì thiếu số liệu hoặc nằm ngoài bộ lọc.</p>`);
  TB.sc=()=>table([TL('Nước'),fa[0],m.n],[...all].sort((a,b)=>b.x-a.x).map(p=>[p.c.vi,nf(p.x,p.x>=1e3?0:1),m.f(p.y)]))}
function matrix(){
  const l=scope(),ks=['shock','gap','cum'],cl=v=>{const a=Math.abs(v),i=a<.16?3:a<.3?(v<0?2:4):a<.45?(v<0?1:5):(v<0?0:6);const k=i===3?'--soft':DIV[i];return`background:var(${k});color:${i===3?'var(--ink)':inkOn(k)}`};
  put('mx',TL`<table class="mx"><thead><tr><th>Yếu tố</th>${ks.map(k=>`<th>${M[k].n}</th>`).join('')}</tr></thead><tbody>${Object.entries(FA).map(([k,f])=>`<tr><td>${f[0]}</td>${ks.map(q=>{const p=l.map(x=>[f[2](x.n),A(q,x.n)]).filter(a=>ok(a[0])&&ok(a[1])),v=spear(p);return v==null?'<td style="text-align:center">–</td>':`<td><button data-xy="${k},${q}" aria-pressed="${S.fx===k&&S.fy===q}" style="${cl(v)}" ${T({t:f[0]+TL(' và ')+M[q].n,r:[[null,TL('tương quan hạng'),sg(v,2)],[null,TL('số nước'),String(p.length)]]})}>${sg(v,2)}</button></td>`}).join('')}</tr>`).join('')}</tbody></table><p class="note">Xanh là cùng chiều, đỏ là ngược chiều, xám là không rõ. Số tử vong của WHO là số các nước báo cáo, thường thấp hơn thực tế ở nước nghèo.</p>`)}

const cap=s=>s[0].toUpperCase()+s.slice(1);
function sowhat(c){
  const B=C.filter(x=>!x.sm),Z=B.filter(x=>ok(A('plc',x.n))&&ok(A('gap',x.n))),p=med(Z.map(x=>A('plc',x.n))),q=med(Z.map(x=>A('gap',x.n))),g=terc('tour'),t=gmed(B,g,n=>A('shock',n),3),ld=lead(c.n);
  const nm={ag:TL('nông nghiệp'),in:TL('công nghiệp'),sv:TL('dịch vụ')},watch={ag:TL('Thời tiết và giá nông sản là các chỉ báo nên theo dõi sớm.'),in:TL('Sản xuất công nghiệp, đơn hàng và xuất khẩu là các chỉ báo nên theo dõi sớm.'),sv:TL('Khách quốc tế và bán lẻ là các chỉ báo nên theo dõi sớm.')};
  let w='';if(ld&&SG('tt',c.n)<0){const y=[2020,2021,2022,2023,2024].map(v=>[v,SGY(ld[0],c.n,v)]).filter(x=>ok(x[1])).sort((a,b)=>a[1]-b[1]).slice(0,2).map(x=>x[0]).sort();w=TL`${cap(nm[ld[0]])} góp ${nf(-ld[1])} trong ${nf(-SG('tt',c.n))} điểm % phần hụt so với tốc độ cũ. Hai năm chậm nhất là ${y[0]} và ${y[1]}. ${watch[ld[0]]}`}
  const items=[[TL('Đừng đổ hết cho COVID'),TL`Khi so với dự báo, cần trừ đi độ lạc quan sẵn có của dự báo. Trước dịch, nước đứng giữa bảng đã hụt ${nf(-p)}%; giai đoạn có COVID hụt ${nf(-q)}%.`],
    [w?TL`${c.vi}: theo dõi ${nm[ld[0]]} trước tiên`:TL`${c.vi}: chưa đủ số liệu theo ngành`,w||TL('Trang So với khu vực có phần tách theo ngành khi đủ số liệu.')],
    [TL('Nước sống nhờ du lịch cần vùng đệm'),TL`Nhóm phụ thuộc du lịch nhiều nhất giảm ${nf(-t[2])} điểm % năm 2020, nhóm ít nhất giảm ${nf(-t[0])} điểm %. Cú sốc kiểu này cần quỹ dự phòng hoặc nguồn thu khác.`]];
  put('so',items.map(([h,b],i)=>`<button data-v="${['phuong-phap','khu-vuc','vi-sao'][i]}"><b>${esc(h)}</b>${esc(b)}<span>${[TL('Cách so với dự báo'),TL('Xem theo ngành'),TL('Xem các yếu tố')][i]}</span></button>`).join(''))}
