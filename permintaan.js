/* Permintaan: penjualan kWh & pelanggan ULP Rote Ndao dan Sabu Raijua (2025–Okt 2026),
   dipertemukan dengan produksi & biaya BBM (pengusahaan) dan daya mampu pembangkit.
   Mendaftarkan view 'permintaan' ke window.DASH dan menyediakan window.PJ untuk panel pulau. */
(function(){
const D=window.DATA,A=window.AN,E=A.EKO,J=D.penjualan;if(!J)return;
const f=(v,d=0)=>Number(v).toLocaleString('id-ID',{maximumFractionDigits:d,minimumFractionDigits:d});
const pc=(v,d=0)=>f(v*100,d)+'%';
const sg=(v,d=0)=>(v>=0?'+':'')+pc(v,d);
const BL=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const M22=[...BL.map(b=>b+' 25'),...BL.slice(0,10).map(b=>b+' 26')];
function ticks(mx,n=5){const raw=mx/n,p=10**Math.floor(Math.log10(raw||1)),st=[1,2,2.5,5,10].map(x=>x*p).find(x=>x>=raw);const t=[];for(let v=0;v<=mx+1e-9;v+=st)t.push(v);return t}
const TARIF=1444.70; // Rp/kWh, tarif acuan R-1/TR ≥1.300 VA; pendapatan rata-rata riil ULP belum diterima
const U={rote:{n:'ULP Rote Ndao',sys:['rote'],c:'--s2',isl:'Rote + Ndao'},sabu:{n:'ULP Sabu Raijua',sys:['sabu','raijua'],c:'--s1',isl:'Sabu + Raijua'}};
const ndProd=A.ndStats.map((s,i)=>s.energy*D.ndao[i].ndays); // kWh/bulan, langgam per jam Ndao
const sum=a=>a.reduce((x,y)=>x+y,0);

/* ---------- hitungan ---------- */
const PJ={};
for(const k of ['rote','sabu']){const j=J[k],u=U[k];
 const prod=Array.from({length:10},(_,i)=>sum(u.sys.map(s=>E[s].mon[i].prod))+(k==='rote'?ndProd[i]:0)); // kWh
 const cost=Array.from({length:10},(_,i)=>sum(u.sys.map(s=>E[s].mon[i].cost))+(k==='rote'?ndProd[i]*A.FUEL.ndao.price*A.FUEL.ndao.sfc:0));
 const jual=j.jual26.map(v=>v*1e6),ratio=jual.map((v,i)=>v/prod[i]);
 const R=sum(jual)/sum(prod),loss=1-R,costT=sum(cost),ann=365/304;
 const plg=[...j.plg25,...j.plg26],add=[...j.add25,...j.add26],sales=[...j.jual25,...j.jual26];
 const kpc=j.jual26.map((v,i)=>v*1e6/j.plg26[i]),kpc25=j.jual25.map((v,i)=>v*1e6/j.plg25[i]);
 const dmp=D.pengusahaan[k].units.filter(x=>x.g!=='pv').reduce((a,x)=>a+(x.dmp[9]||0),0); // sistem utama saja (Ndao & Raijua terpisah)
 PJ[k]={...u,k,prod,cost,jual,ratio,R,loss,costT,
  lossKwhAnn:(sum(prod)-sum(jual))*ann,lossCostAnn:costT*loss*ann,
  fpk:cost.map((c,i)=>c/jual[i]),  // Rp BBM per kWh terjual
  gapAnn:(costT-sum(jual)*TARIF)*ann, // selisih BBM vs pendapatan acuan
  yoy:sum(j.jual26)/sum(j.jual25.slice(0,10))-1, q1:sum(j.jual26.slice(0,3))/sum(j.jual25.slice(0,3))-1,
  okt:j.jual26[9]/j.jual25[9]-1, gPlg:j.plg26[9]/j.plg25[9]-1, addYr:j.plg26[9]-j.plg25[9],
  apr25:j.jual25[3]/j.jual25[2]-1, kpc, kpcOkt25:kpc25[9], kpcGrow:kpc[9]/kpc25[9]-1,
  plg,add,sales,dmp,peak:A.lgStats[k].peak,
  addAvg:sum(add)/add.length, addMax:Math.max(...add), addMaxI:add.indexOf(Math.max(...add)),
  chk:plg.map((v,i)=>i?v-plg[i-1]-add[i]:0)}}
// tahun sampai puncak > daya mampu diesel (puncak malam: PLTS tidak menolong)
const yrsTo=(p,dm,g)=>g<=0?Infinity:Math.log(dm/p)/Math.log(1+g);
PJ.tarif=TARIF;PJ.yrsTo=yrsTo;
window.PJ=PJ;

/* ---------- grafik ---------- */
function chart({W=680,H=250,L=58,R=70,Tp=18,B=30,labs,series,fmt,lab,max,min=0,ref,band,bars,every=1}){
 const n=labs.length,x=i=>L+(i+.5)*(W-L-R)/n,vals=[...series.flatMap(s=>s.v.filter(v=>v!=null)),...(bars||[]).flatMap(b=>b.v),ref?ref.v:0],
  mx=(max||Math.max(...vals))*1.1,y=v=>Tp+(H-Tp-B)*(1-(v-min)/(mx-min)),tk=ticks(mx-min,5).map(v=>v+min),bw=(W-L-R)/n;
 let s=`<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${lab}">`;
 s+=tk.map(v=>`<line class="gl" x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end">${fmt(v)}</text>`).join('');
 if(band)s+=`<rect x="${x(band[0])-bw/2}" y="${Tp}" width="${(band[1]-band[0]+1)*bw}" height="${H-Tp-B}" fill="var(--acc)" opacity=".08"/><text x="${x(band[0])-bw/2+4}" y="${Tp+12}" style="fill:var(--acc2);font-weight:600">${band[2]}</text>`;
 s+=labs.map((m,i)=>i%every?'':`<text x="${x(i)}" y="${H-10}" text-anchor="middle">${m}</text>`).join('');
 if(bars){const nb=bars.length,w=bw*.72/nb;s+=bars.map((b,j)=>b.v.map((v,i)=>v==null?'':`<rect class="grow" style="--d:${i*25}ms" x="${x(i)-bw*.36+j*w}" y="${y(v)}" width="${w-1}" height="${Math.max(.5,y(min)-y(v))}" fill="var(${b.c})" opacity="${b.o||1}" data-tip="<b>${b.n} · ${labs[i]}</b><br>${b.tip?b.tip(v,i):fmt(v,1)}"/>`).join('')).join('')}
 if(ref)s+=`<line x1="${L}" x2="${W-R}" y1="${y(ref.v)}" y2="${y(ref.v)}" stroke="var(--ok)" stroke-width="2" stroke-dasharray="6 5"/><text x="${W-R+6}" y="${y(ref.v)+4}" style="fill:var(--ok);font-weight:700">${ref.n}</text>`;
 const ends=series.map((se,i)=>{const li=se.v.map((v,j)=>v==null?-1:j).filter(j=>j>=0).pop();return{i,li,y:y(se.v[li])}}).sort((a,b)=>a.y-b.y);for(let j=1;j<ends.length;j++)ends[j].y=Math.max(ends[j].y,ends[j-1].y+13);
 s+=series.map((se,si)=>{const e=ends.find(o=>o.i===si);let d='';se.v.forEach((v,i)=>{if(v==null)return;d+=(d&&se.v[i-1]!=null?'L':'M')+x(i).toFixed(1)+','+y(v).toFixed(1)});
  return `<path class="ln draw" pathLength="1" stroke="var(${se.c})" ${se.dash?'stroke-dasharray="5 5"':''} d="${d}"/>`+se.v.map((v,i)=>v==null?'':`<circle cx="${x(i)}" cy="${y(v)}" r="3.5" fill="var(${se.c})" stroke="var(--card)" stroke-width="1.5"/><circle cx="${x(i)}" cy="${y(v)}" r="10" class="hit" data-tip="<b>${se.n} · ${labs[i]}</b><br>${se.tip?se.tip(v,i):fmt(v,2)}"/>`).join('')+`<text x="${x(e.li)+8}" y="${e.y+4}" style="fill:var(${se.c});font-weight:700">${se.short||se.n}</text>`}).join('');
 return s+'</svg></div>'}

/* ---------- proyeksi interaktif ---------- */
const st={k:'rote',g:null};
const SCN=k=>{const p=PJ[k];return [['Pelanggan',p.gPlg],['Jan–Okt YoY',p.yoy],['Okt ke Okt',p.okt]]};
function projSvg(k,g){const p=PJ[k],W=680,H=230,L=58,R=96,Tp=18,B=30,yrs=[2026,2027,2028,2029,2030,2031,2032],n=yrs.length,x=i=>L+i*(W-L-R)/(n-1);
 const pk=yrs.map((_,i)=>p.peak*(1+g)**i),mx=Math.max(p.dmp,...pk)*1.12,y=v=>Tp+(H-Tp-B)*(1-v/mx),tk=ticks(mx,5);
 const t=yrsTo(p.peak,p.dmp,g),cross=t<n-1?x(t):null;
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Proyeksi beban puncak">
 ${tk.map(v=>`<line class="gl" x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end">${f(v/1000,1)}</text>`).join('')}
 ${yrs.map((yr,i)=>`<text x="${x(i)}" y="${H-10}" text-anchor="middle">${yr}</text>`).join('')}
 ${cross?`<rect x="${cross}" y="${Tp}" width="${W-R-cross}" height="${H-Tp-B}" fill="var(--warn)" opacity=".08"/>`:''}
 <line x1="${L}" x2="${W-R}" y1="${y(p.dmp)}" y2="${y(p.dmp)}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="6 5"/><text x="${W-R+6}" y="${y(p.dmp)+4}" style="fill:var(--ink);font-weight:700">Daya mampu</text><text x="${W-R+6}" y="${y(p.dmp)+17}">${f(p.dmp)} kW</text>
 <path class="ln" stroke="var(--acc)" stroke-width="2.5" d="${pk.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+','+y(v).toFixed(1)).join('')}"/>
 ${pk.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="${v>p.dmp?'var(--warn)':'var(--acc)'}" stroke="var(--card)" stroke-width="1.5"/><circle cx="${x(i)}" cy="${y(v)}" r="11" class="hit" data-tip="<b>${yrs[i]}</b><br>puncak ±${f(v)} kW · cadangan ${f(p.dmp-v)} kW (${pc((p.dmp-v)/p.dmp)})"/>`).join('')}
 <text x="${W-R+6}" y="${y(pk[n-1])+4}" style="fill:var(--acc2);font-weight:700">Puncak</text>
 ${cross?`<line x1="${cross}" x2="${cross}" y1="${Tp}" y2="${H-B}" stroke="var(--warn)" stroke-width="2"/><text x="${cross+6}" y="${Tp+12}" style="fill:var(--warn);font-weight:700">terlampaui ±${2026+Math.ceil(t)}</text>`:''}
 </svg>`}
function projInfo(k,g){const p=PJ[k],t=yrsTo(p.peak,p.dmp,g),y30=p.peak*(1+g)**4;
 return `<div class="tiles" style="margin:0"><div class="tile"><b>${f(p.dmp-p.peak)}<small> kW</small></b><span>cadangan sekarang (${pc((p.dmp-p.peak)/p.dmp)} dari daya mampu)</span></div>
 <div class="tile"><b>${t===Infinity?'–':t<.05?'sudah':(t<10?f(t,1):'>10')+'<small> th</small>'}</b><span>sampai puncak melewati daya mampu (${t===Infinity?'tidak pernah':'±'+(2026+Math.ceil(t))})</span></div>
 <div class="tile"><b>${f(y30/1000,1)}<small> MW</small></b><span>puncak 2030 (${f(y30-p.dmp)} kW ${y30>p.dmp?'di atas':'di bawah'} daya mampu)</span></div></div>`}
function projUpd(){const box=document.getElementById('pjbox');if(!box)return;const g=st.g,old=box.querySelector('.chart'),nw=document.createElement('div');nw.className='chart';nw.innerHTML=projSvg(st.k,g);old.replaceWith(nw);box.querySelector('#pjinfo').innerHTML=projInfo(st.k,g);
 box.querySelector('output').textContent=pc(g,1)+'/th';box.querySelectorAll('[data-pjg]').forEach(b=>b.setAttribute('aria-pressed',Math.abs(+b.dataset.pjg-g)<1e-4));window.bindChartsExt&&window.bindChartsExt(nw.parentElement)}

/* ---------- view ---------- */
function vPermintaan(){const R=PJ.rote,S=PJ.sabu,both=[R,S];if(st.g==null)st.g=R.yoy;
 const jualT=sum(J.rote.jual26)+sum(J.sabu.jual26),jual25=sum(J.rote.jual25.slice(0,10))+sum(J.sabu.jual25.slice(0,10)),plgT=R.plg.at(-1)+S.plg.at(-1),plg25=J.rote.plg25[9]+J.sabu.plg25[9];
 const fpkOkt=(R.cost[9]+S.cost[9])/(R.jual[9]+S.jual[9]),kpcOkt=(J.rote.jual26[9]+J.sabu.jual26[9])*1e6/plgT;
 const lossCost=R.lossCostAnn+S.lossCostAnn,gap=R.gapAnn+S.gapAnn,p=PJ[st.k];
 const K=(ic,v,u,l,cls='')=>`<div class="kpi2 ${cls} rv"><svg class="ic" aria-hidden="true"><use href="#i-${ic}"/></svg><b>${v}${u?`<small> ${u}</small>`:''}</b><span>${l}</span></div>`;
 const flow=q=>{const lossK=sum(q.prod)-sum(q.jual);return `<div class="pflow rv"><div class="pf-h"><b>${q.n}</b><span class="mute small">${q.isl} · Jan–Okt 2026</span></div>
  <div class="pf-bar"><i class="pf-sold" style="--w:${q.R*100}%"><span>${f(sum(q.jual)/1e6,1)} GWh terjual</span></i><i class="pf-loss" style="--w:${q.loss*100}%" title="Susut jaringan + pemakaian sendiri"><span>${pc(q.loss,1)}</span></i></div>
  <p class="small mute">Diproduksi ${f(sum(q.prod)/1e6,1)} GWh, terjual ${pc(q.R,1)}. <b style="color:var(--acc2)">${f(lossK/1e6,2)} GWh</b> hilang di jaringan & pemakaian sendiri, setara BBM <b>Rp ${f(q.lossCostAnn/1e9,1)} M/th</b>.</p></div>`};
 return `<section><div class="dhead"><div><span class="tag sun">Data baru · penjualan & pelanggan</span><h1>Setiap kWh terjual menghabiskan <span>Rp ${f(fpkOkt)}</span> solar</h1>
  <p class="mute">Penjualan dan pelanggan ULP Rote Ndao dan Sabu Raijua, Januari 2025 – Oktober 2026, dipertemukan dengan produksi dan biaya BBM pengusahaan.</p></div>
  <div class="kpis">${K('tower',`<span data-n="${jualT}" data-dec="1">${f(jualT,1)}</span>`,'GWh',`terjual Jan–Okt 2026 (${sg(jualT/jual25-1,1)} dari 2025)`)}
   ${K('map',`<span data-n="${plgT}">${f(plgT)}</span>`,'',`pelanggan Okt 2026 (+${f(plgT-plg25)} dalam 12 bulan)`)}
   ${K('clock',`<span data-n="${kpcOkt}">${f(kpcOkt)}</span>`,'kWh',`per pelanggan per bulan (±${f(kpcOkt/30.4,1)} kWh/hari)`)}
   ${K('flame',`${f(fpkOkt/TARIF,1)}×`,'',`biaya BBM per kWh terjual dibanding tarif acuan Rp ${f(TARIF,2)}`,'up')}</div></div></section>

 <section class="sec"><div class="hd"><h2>Dari solar ke kWh terjual</h2><p class="mute">Produksi bruto (pengusahaan, Ndao dari langgam per jam) dibanding kWh terjual.</p></div>
  <div class="grid g2">${flow(R)}${flow(S)}</div>
  <div class="grid g2 sec" style="margin-top:16px">
  <div class="card"><h3>BBM per kWh terjual vs tarif</h3><p class="small mute" style="margin:4px 0 8px">Rp per kWh: biaya BBM sistem ÷ kWh terjual ULP, 2026.</p>
   ${chart({labs:BL.slice(0,10),series:both.map(q=>({n:q.n,short:q.n.replace('ULP ',''),c:q.c,v:q.fpk,tip:v=>'Rp '+f(v)+' BBM per kWh terjual<br>'+f(v/TARIF,1)+'× tarif acuan'})),fmt:v=>f(v),lab:'BBM per kWh terjual',ref:{v:TARIF,n:'Tarif acuan'}})}
   <p class="small">Selisih BBM terhadap pendapatan acuan ±<b>Rp ${f(gap/1e9)} M/th</b> untuk dua ULP: biaya yang ditanggung kompensasi, belum termasuk sewa pembangkit dan O&M. Inilah ruang ekonomi PLTS.</p></div>
  <div class="card"><h3>Rasio terjual ÷ produksi</h3><p class="small mute" style="margin:4px 0 8px">Per bulan 2026. Sisanya = susut jaringan + pemakaian sendiri pembangkit.</p>
   ${chart({labs:BL.slice(0,10),series:both.map(q=>({n:q.n,short:q.n.replace('ULP ',''),c:q.c,v:q.ratio.map(r=>r*100),tip:(v,i)=>pc(v/100,1)+' terjual<br>produksi '+f(q.prod[i]/1e6,2)+' · terjual '+f(q.jual[i]/1e6,2)+' GWh'})),fmt:v=>f(v)+'%',lab:'Rasio terjual',min:80,max:97})}
   <p class="small">Susut + pemakaian sendiri ±${pc(R.loss,1)} (Rote Ndao) dan ±${pc(S.loss,1)} (Sabu Raijua). Turun 1 poin = hemat ±Rp ${f((R.costT+S.costT)*.01*365/304/1e9,1)} M BBM per tahun.</p></div></div></section>

 <section class="sec"><div class="hd"><h2>Permintaan tumbuh, pelanggan bertambah</h2><p class="mute">GWh terjual per bulan, Januari 2025 – Oktober 2026.</p></div>
  <div class="grid g2"><div class="card"><h3>Penjualan bulanan</h3>
   ${chart({labs:M22,every:3,series:both.map(q=>({n:q.n,short:q.n.replace('ULP ',''),c:q.c,v:q.sales,tip:(v,i)=>f(v,2)+' GWh'+(i>=12?' ('+sg(v/q.sales[i-12]-1)+' vs 2025)':'')})),fmt:v=>f(v,1),lab:'Penjualan bulanan GWh',band:[3,8,'Apr 2025: anjlok']})}
   <p class="small">April 2025 penjualan anjlok ${pc(-R.apr25)} (Rote Ndao) dan ${pc(-S.apr25)} (Sabu Raijua) dalam sebulan, padahal pelanggan terus bertambah. Pulih bertahap; Oktober 2026 ${sg(R.okt)} dan ${sg(S.okt)} di atas Oktober 2025.</p></div>
  <div class="card"><h3>Pelanggan baru per bulan</h3>
   ${chart({labs:M22,every:3,series:[],bars:both.map(q=>({n:q.n,c:q.c,v:q.add,tip:(v,i)=>f(v)+' pelanggan baru<br>total '+f(q.plg[i])})),fmt:v=>f(v),lab:'Pelanggan baru per bulan'})}
   <div class="legend">${both.map(q=>`<span><i style="background:var(${q.c})"></i>${q.n}</span>`).join('')}</div>
   <p class="small">Rata-rata ${f(R.addAvg)} (Rote Ndao) dan ${f(S.addAvg)} (Sabu Raijua) per bulan. Lonjakan <b>${f(S.addMax)}</b> pelanggan Sabu Raijua pada ${M22[S.addMaxI]}: ±${f(S.addMax/S.addAvg)}× biasanya.</p></div></div>
  <div class="card twrap" style="margin-top:16px"><table><thead><tr><th>ULP</th><th class="r">Terjual Jan–Okt 26</th><th class="r">vs Jan–Okt 25</th><th class="r">Okt 26 vs Okt 25</th><th class="r">Jan–Mar 26 vs 25</th><th class="r">Pelanggan Okt 26</th><th class="r">Tumbuh 12 bln</th><th class="r">kWh/plg/bln</th></tr></thead><tbody>
  ${both.map(q=>`<tr><td><span class="dot" style="background:var(${q.c})"></span>${q.n}</td><td class="r">${f(sum(J[q.k].jual26),2)} GWh</td><td class="r">${sg(q.yoy,1)}</td><td class="r">${sg(q.okt,1)}</td><td class="r">${sg(q.q1,1)}</td><td class="r">${f(q.plg.at(-1))}</td><td class="r">${sg(q.gPlg,1)}</td><td class="r">${f(q.kpc[9])} <span class="mute small">(${sg(q.kpcGrow)})</span></td></tr>`).join('')}</tbody></table></div></section>

 <section class="sec" id="pjbox"><div class="hd"><h2>Kapan daya mampu terlampaui?</h2><div class="seg" role="tablist">${both.map(q=>`<button role="tab" aria-pressed="${q.k===st.k}" data-pjk="${q.k}">${q.n.replace('ULP ','')}</button>`).join('')}</div></div>
  <div class="grid pjgrid">
  <div class="card"><h3>Beban puncak ${p.n.replace('ULP ','')} vs daya mampu diesel</h3><p class="small mute" style="margin:4px 0 8px">MW. Puncak terjadi malam, saat PLTS nol: hanya diesel atau baterai yang bisa menanggungnya.</p><div class="chart">${projSvg(st.k,st.g)}</div></div>
  <div class="card"><h3>Laju pertumbuhan beban</h3>
   <div class="presets" style="margin:10px 0">${SCN(st.k).map(([n,g])=>`<button class="btn" data-pjg="${g}" aria-pressed="${Math.abs(g-st.g)<1e-4}">${n} ${pc(g,1)}</button>`).join('')}</div>
   <label class="rng"><span>Pertumbuhan puncak <output>${pc(st.g,1)}/th</output></span><input type="range" id="pjr" min="0" max="0.2" step="0.005" value="${st.g}"></label>
   <div id="pjinfo">${projInfo(st.k,st.g)}</div>
   <p class="small mute" style="margin-top:8px">Puncak ${f(p.peak)} kW dari langgam per jam (${st.k==='rote'?'Sep':'Okt'} 2026). Daya mampu = jumlah DMP diesel ${st.k==='rote'?'Rote':'Sabu'} Okt 2026 di pengusahaan (${st.k==='rote'?'Ndao':'Raijua'} sistem terpisah), tanpa memperhitungkan unit terbesar keluar.</p></div></div></section>

 <section class="sec"><div class="hd"><h2>Yang terbaca</h2></div><div class="grid g2">
  <div class="card rv"><h3>Temuan</h3><ul class="ana">
   <li><b>BBM ${f(fpkOkt/TARIF,1)}× tarif.</b> Oktober 2026, setiap kWh terjual memakan BBM Rp ${f(R.fpk[9])} (Rote Ndao) dan Rp ${f(S.fpk[9])} (Sabu Raijua); Januari masih Rp ${f(R.fpk[0])} dan Rp ${f(S.fpk[0])}. Kenaikan harga BBM April langsung menaikkan biaya per kWh terjual ±${pc(R.fpk[9]/R.fpk[0]-1)}.</li>
   <li><b>±${pc((R.loss+S.loss)/2)} energi tidak sampai ke pelanggan.</b> Susut + pemakaian sendiri menghabiskan BBM ±Rp ${f(lossCost/1e9)} M/th. Tiap kWh PLTS di ujung jaringan juga mengurangi susut.</li>
   <li><b>Konsumsi rendah, permintaan tertahan.</b> ${f(kpcOkt)} kWh per pelanggan per bulan (±${f(kpcOkt/30.4/24*1000)} W rata-rata). Rote Ndao Okt ke Okt: pelanggan ${sg(R.gPlg,1)}, penjualan ${sg(R.okt,1)} → konsumsi per pelanggan ${sg(R.kpcGrow)}. Sejalan dengan daya mampu sewa Rote yang naik 6 → 9 MW pada April 2026.</li>
   <li><b>Rote paling genting.</b> Cadangan hanya ${f(R.dmp-R.peak)} kW (${pc((R.dmp-R.peak)/R.dmp)}). Dengan laju ${pc(R.yoy,1)}/th puncak melewati daya mampu dalam ±${f(yrsTo(R.peak,R.dmp,R.yoy),1)} tahun. Sabu masih longgar: cadangan ${f(S.dmp-S.peak)} kW.</li></ul></div>
  <div class="card rv"><h3>Implikasi untuk pFS</h3><ul class="ana">
   <li><b>BESS = kapasitas, bukan hanya penyimpan surya.</b> PLTS tanpa baterai tidak menambah daya mampu jam 19.00. Di Rote, baterai yang menggeser surya ke malam sekaligus menunda sewa diesel tambahan.</li>
   <li><b>Desain untuk beban 2028–2030, bukan 2026.</b> Dengan laju ${pc(R.yoy,0)}–${pc(R.okt,0)}/th, beban Rote pada COD ±2028 sudah ${f((1+R.yoy)**2*100-100)}–${f((1+R.okt)**2*100-100)}% lebih tinggi. Ruang PLTS tanpa baterai ikut naik.</li>
   <li><b>Nilai penghematan.</b> Tiap kWh surya menggantikan Rp ${f(A.FUEL.rote.price*A.FUEL.rote.sfc)} (Rote) – Rp ${f(A.FUEL.sabu.price*A.FUEL.sabu.sfc)} (Sabu) BBM. Bandingkan dengan LCOE PLTS+BESS di tahap 3.</li>
   <li><b>Konfirmasi ke PLN:</b> (1) penyebab anjloknya penjualan April 2025 (defisit/pemadaman atau perubahan pencatatan?); (2) lonjakan ${f(S.addMax)} pelanggan Sabu Raijua ${M22[S.addMaxI]} (program listrik desa?); (3) pendapatan rata-rata riil Rp/kWh per ULP; (4) total pelanggan Sabu Raijua Jan 2026 naik ${f(S.plg[12]-S.plg[11])}, sedangkan tambahan tercatat ${f(S.add[12])}.</li></ul></div></div></section>`}

/* ---------- interaksi ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.pjk){st.k=b.dataset.pjk;st.g=PJ[st.k].yoy;window.DASH.rerender&&window.DASH.rerender();return}
 if(b.dataset.pjg){st.g=+b.dataset.pjg;const r=document.getElementById('pjr');if(r)r.value=st.g;projUpd()}});
document.addEventListener('input',e=>{if(e.target.id==='pjr'){st.g=+e.target.value;projUpd()}});

const DS=window.DASH;DS.VIEWS.push(['permintaan','Permintaan']);DS.VF.permintaan=vPermintaan;
})();
