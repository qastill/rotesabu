/* Dashboard: peta interaktif, BBM & biaya (data pengusahaan), alur studi pFS.
   Dipakai app.js lewat window.DASH. Semua angka dihitung dari window.DATA / window.AN. */
(function(){
const D=window.DATA,A=window.AN,P=window.PETA,E=A.EKO,LS=A.lgStats,MX=A.MIX,N=A.ndAll;
const f=(v,d=0)=>Number(v).toLocaleString('id-ID',{maximumFractionDigits:d,minimumFractionDigits:d});
const pc=(v,d=0)=>f(v*100,d)+'%';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RM=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt'];
const rpS=v=>v>=1e12?f(v/1e12,2)+' T':v>=1e9?f(v/1e9,v>=1e11?0:1)+' M':f(v/1e6)+' jt'; // Rp: M = miliar, T = triliun
const RED=matchMedia('(prefers-reduced-motion: reduce)').matches;
const HC={};const hc=k=>HC[k]??=A.hosting(k);
function ticks(mx,n=5){const raw=mx/n,p=10**Math.floor(Math.log10(raw||1)),st=[1,2,2.5,5,10].map(x=>x*p).find(x=>x>=raw);const t=[];for(let v=0;v<=mx+1e-9;v+=st)t.push(v);return t}
const xy=(lon,lat)=>[(lon-P.lon0)*P.cos*P.k,(P.lat0-lat)*P.k];
const kmPx=P.k/111.32; // 1 km dalam satuan peta (arah lintang)

/* ---------- ikon (simbol) ---------- */
const SPRITE=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="i-ship" viewBox="0 0 24 24"><path d="M3 15h18l-3 5H6z" fill="currentColor"/><path d="M7 15V9h6l3 6" fill="none" stroke="currentColor" stroke-width="2"/><rect x="8" y="5" width="3" height="4" fill="currentColor"/></symbol>
<symbol id="i-drum" viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="7" ry="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 5v14c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V5M5 10c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5M5 15c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5" fill="none" stroke="currentColor" stroke-width="2"/></symbol>
<symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M19.4 4.6l-2.1 2.1M6.7 17.3l-2.1 2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
<symbol id="i-batt" viewBox="0 0 24 24"><rect x="2" y="7" width="18" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="20" y="10" width="2.5" height="4" rx="1" fill="currentColor"/><path d="M11.5 8.5 8 12.5h3.5l-1 3.5 4-4.5H11z" fill="currentColor"/></symbol>
<symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l4 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
<symbol id="i-key" viewBox="0 0 24 24"><circle cx="7.5" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 12h10M18 12v4M21 12v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
<symbol id="i-flame" viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-6 1-9z" fill="currentColor"/></symbol>
<symbol id="i-map" viewBox="0 0 24 24"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 4v14M15 6v14" stroke="currentColor" stroke-width="2"/></symbol>
<symbol id="i-panel" viewBox="0 0 24 24"><path d="M4 14 7 5h13l-3 9z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M5.5 9.5h13M11.5 5l-2 9M10 14v5M7 19h6" stroke="currentColor" stroke-width="2"/></symbol>
<symbol id="i-cog" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
<symbol id="i-tower" viewBox="0 0 24 24"><path d="M12 2 7 22M12 2l5 20M8.5 15h7M9.8 9.5h4.4M4 7h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
<symbol id="i-doc" viewBox="0 0 24 24"><path d="M6 2h8l4 4v16H6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 11h6M9 15h6M9 19h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
<symbol id="i-chat" viewBox="0 0 24 24"><path d="M4 4h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></symbol>
</defs></svg>`;
const ic=(n,c='')=>`<svg class="ic ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;

/* ---------- profil tiap sistem untuk peta ---------- */
const prodYr=k=>E[k]?E[k].ann.prod:(k==='ndao'?N.energy*365:LS[k].energy*365);
const ISL=['rote','ndao','sabu','raijua','semau'].map(k=>{
 const e=E[k],fu=A.FUEL[k],yr=prodYr(k),peak=k==='ndao'?N.peak:LS[k].peak;
 const mix=e?e.last.share:k==='ndao'?{pln:1,sewa:0,pv:0}:MX[k].share;
 const dslYr=yr*(1-mix.pv),bbm=e?e.ann.bbm:dslYr*fu.sfc,cost=e?e.ann.cost:bbm*fu.price;
 return {k,yr,peak,mix,bbm,cost,est:!e,hc:hc(k),...{
  rote:{n:'Rote',lon:123.063,lat:-10.731,plant:"PLTD Ba'a · PLTD sewa BGP (GH Onatali)",scope:'RFP 1773',dir:[1,.55]},
  ndao:{n:'Ndao',lon:122.665,lat:-10.815,plant:'PLTD Ndao',scope:'RFP 1773',dir:[-1,.5]},
  sabu:{n:'Sabu',lon:121.84,lat:-10.50,plant:'PLTD Seba · hybrid sewa SPI (Eilode)',scope:'RFP 1772',dir:[.3,-1]},
  raijua:{n:'Raijua',lon:121.575,lat:-10.62,plant:'PLTD + PLTS Raijua',scope:'Di luar lingkup',dir:[-.2,1]},
  semau:{n:'Semau',lon:123.40,lat:-10.225,plant:'PLTD + PLTS Semau',scope:'Di luar lingkup',dir:[-1,.25]}}[k]}});
const IK=Object.fromEntries(ISL.map(s=>[s.k,s]));
ISL.forEach(s=>{[s.x,s.y]=xy(s.lon,s.lat)});
const KUP=xy(123.555,-10.205);
const reNow=k=>IK[k].mix.pv,reHc=k=>A.simulate(A.SER[k],{pv:hc(k),bess:0}).re;

/* ---------- lapisan peta ---------- */
const R0=34;
const LAYERS={
 mix:{t:'Bauran energi',d:'Cincin = sumber energi Oktober 2026 (biru PLN, jingga sewa, kuning PLTS). Ukuran = produksi per tahun.',v:s=>s.yr,lab:s=>`${f(s.yr/1e6,s.yr<1e7?2:1)} GWh/th`},
 biaya:{t:'Biaya BBM',d:'Ukuran = belanja BBM per tahun (harga dasar + ongkos angkut). Garis putus = perkiraan, belum ada data pengusahaan.',v:s=>s.cost,lab:s=>`Rp ${rpS(s.cost)}/th`},
 beban:{t:'Beban puncak',d:'Ukuran = beban puncak tercatat di logsheet. Puncak harian jatuh pukul 18.00–20.00 di semua sistem.',v:s=>s.peak,lab:s=>`${f(s.peak)} kW`},
 surya:{t:'Ruang PLTS',d:'Matahari = PLTS terbesar yang terserap tanpa baterai (energi terbuang ≤5%), dari simulasi per jam.',v:s=>Math.max(s.hc,1),lab:s=>`±${s.hc>=1000?f(s.hc/1000,1)+' MWp':f(s.hc,0)+' kWp'}`}};
const scaleOf=(lay,s)=>{const L=LAYERS[lay],mx=Math.max(...ISL.map(L.v));return Math.max(.3,Math.sqrt(L.v(s)/mx))};
const st={lay:'mix',isl:'rote'};

function donut(m,r){const seg=[['pln','--s1'],['sewa','--s2'],['pv','--s4']];let off=0;const C=2*Math.PI*r;
 return seg.map(([g,c])=>{const v=m[g]||0;if(v<=0)return '';const len=Math.max(v*C,.8),el=`<circle r="${r}" fill="none" stroke="var(${c})" stroke-width="${R0*.42}" stroke-dasharray="${len} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90)"/>`;off+=v*C;return el}).join('')}

/* rute BBM (kapal dari Kupang) dalam lon/lat: [awal, kontrol, akhir] */
const ROUTES=[['rote',[123.53,-10.215],[123.30,-10.47],[123.08,-10.705]],['ndao',[123.05,-10.70],[122.86,-10.62],[122.69,-10.80]],
 ['sabu',[123.52,-10.19],[122.75,-10.02],[121.875,-10.475]],['raijua',[121.83,-10.49],[121.62,-10.48],[121.585,-10.605]],['semau',[123.53,-10.205],[123.49,-10.20],[123.445,-10.215]]];
const rpath=([,a,c,b])=>{const [x1,y1]=xy(...a),[cx,cy]=xy(...c),[x2,y2]=xy(...b);return `M${x1.toFixed(1)},${y1.toFixed(1)}Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`};

function mapSvg(mini){const W=P.w,H=P.h,lons=[121.5,122,122.5,123,123.5],lats=[-10.5,-11];
 const bbmMax=Math.max(...ISL.map(s=>s.bbm));
 return `<svg class="pmap${mini?' mini':''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Peta Pulau Rote, Ndao, Sabu, Raijua dan Semau dengan rute kiriman BBM dari Kupang">
 <defs><radialGradient id="seaG" cx="60%" cy="40%" r="80%"><stop offset="0" stop-color="var(--seaA)"/><stop offset="1" stop-color="var(--seaB)"/></radialGradient>
  <filter id="lift" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#00222a" flood-opacity=".35"/></filter>
  <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="var(--land)"/><path d="M0 0v6" stroke="var(--landS)" stroke-width="2"/></pattern></defs>
 <rect width="${W}" height="${H}" fill="url(#seaG)"/>
 <g class="grat">${lons.map(l=>{const [x]=xy(l,0);return `<line x1="${x}" x2="${x}" y1="0" y2="${H}"/><text x="${x+4}" y="${H-8}">${f(l,1)}° BT</text>`}).join('')}${lats.map(l=>{const [,y]=xy(0,l);return `<line x1="0" x2="${W}" y1="${y}" y2="${y}"/><text x="6" y="${y-5}">${f(-l,1)}° LS</text>`}).join('')}</g>
 ${[[260,120],[420,250],[640,170],[300,400],[120,380],[880,300],[560,450]].map(([x,y],i)=>`<path class="wave" style="animation-delay:${i*.7}s" d="M${x},${y}q12,-9 24,0t24,0"/>`).join('')}
 <g class="land" filter="url(#lift)">${P.land.map(l=>`<path class="isl${l.id&&IK[l.id]?' on':''}${l.id==='timor'?' timor':''}${['raijua','semau'].includes(l.id)?' out':''}"${IK[l.id]?` data-isl="${l.id}"`:''} d="${l.d}"/>`).join('')}</g>
 <text class="sea-lab" x="${xy(122.35,-10.2)[0]}" y="${xy(122.35,-10.2)[1]}">Laut Sawu</text><text class="sea-lab" x="${xy(122.2,-11.0)[0]}" y="${xy(122.2,-11.0)[1]}">Samudra Hindia</text>
 <text class="sea-lab s" x="${xy(123.72,-10.06)[0]}" y="${xy(0,-10.06)[1]}">Timor</text>
 ${ROUTES.map(r=>`<path id="rt-${r[0]}${mini?'m':''}" class="rt" d="${rpath(r)}"/>`).join('')}
 ${RED?'':ROUTES.map((r,ri)=>{const s=IK[r[0]],n=Math.max(1,Math.round(s.bbm/bbmMax*3)),len=r[0]==='sabu'?22:r[0]==='semau'?4:r[0]==='ndao'?9:r[0]==='raijua'?6:10;
  return Array.from({length:n},(_,i)=>`<g class="ship"><g transform="translate(-11,-11) scale(.95)"><use href="#i-ship" width="22" height="22"/></g><animateMotion dur="${len}s" begin="${-(i*len/n+ri*1.3)}s" repeatCount="indefinite" rotate="auto"><mpath href="#rt-${r[0]}${mini?'m':''}"/></animateMotion></g>`).join('')}).join('')}
 <g class="kup" transform="translate(${KUP[0]},${KUP[1]})"><circle r="8"/><g transform="translate(-9,-30)"><use href="#i-drum" width="18" height="18"/></g><text x="12" y="20">Kupang</text><text class="sm" x="12" y="34">depo BBM</text></g>
 <g class="mks">${ISL.map(s=>`<g class="mk${s.est?' est':''}" data-isl="${s.k}" tabindex="0" role="button" aria-label="${s.n}" transform="translate(${s.x.toFixed(1)},${s.y.toFixed(1)})">
  <circle class="halo" r="${R0*.55}"/>
  <g class="bub"><circle class="disc" r="${R0}"/><g class="L mix">${donut(s.mix,R0*.79)}</g>
   <circle class="L biaya" r="${R0}"/><g class="L biaya ic2" transform="translate(-13,-13)"><use href="#i-drum" width="26" height="26"/></g>
   <circle class="L beban" r="${R0}"/><g class="L beban ic2" transform="translate(-13,-13)"><use href="#i-flame" width="26" height="26"/></g>
   <g class="L surya"><g class="rays">${[0,45,90,135,180,225,270,315].map(a=>`<path d="M0,${-R0*.72}V${-R0*1.05}" transform="rotate(${a})"/>`).join('')}</g><circle r="${R0*.58}"/></g>
   <g class="L mix ic2" transform="translate(-11,-11)"><use href="#i-${s.mix.pv>.05?'sun':'flame'}" width="22" height="22"/></g></g>
  <g class="lbl"><text class="n">${s.n}</text><text class="v" y="16"></text></g></g>`).join('')}</g>
 ${mini?'':`<g class="compass" transform="translate(40,48)"><circle r="20"/><path d="M0,-16 6,4 0,0 -6,4z"/><text y="-24">U</text></g>
 <g class="scale" transform="translate(${W-40-50*kmPx},${H-40})"><rect width="${50*kmPx}" height="6"/><rect width="${25*kmPx}" height="6" class="w"/><text y="-6">0</text><text x="${25*kmPx}" y="-6">25</text><text x="${50*kmPx}" y="-6">50 km</text></g>`}
 </svg>`}

/* posisi % untuk chip di ringkasan */
const pct=k=>{const s=IK[k];return [s.x/P.w*100,s.y/P.h*100]};

function legendHtml(){const L=LAYERS[st.lay];return `<div class="lg-row"><b>${L.t}</b><span>${L.d}</span></div>
 <div class="lg-sym">${st.lay==='mix'?`<span><i style="background:var(--s1)"></i>PLTD milik PLN</span><span><i style="background:var(--s2)"></i>Diesel sewa</span><span><i style="background:var(--s4)"></i>PLTS</span>`:''}
 <span>${ic('ship')}Kapal BBM dari Kupang · jumlah ∝ liter per tahun</span><span><i class="hat"></i>Di luar lingkup RFP</span><span><i class="dsh"></i>Angka perkiraan</span></div>`}

/* ---------- panel analisa per pulau ---------- */
function islPanel(k){const s=IK[k],e=E[k],R=LS.rote,S=LS.sabu,fu=A.FUEL[k];
 const T=(v,u,l,n,dec=0)=>`<div class="mt"><b>${n!=null?`<span data-n="${n}" data-dec="${dec}">${v}</span>`:v}${u?`<small> ${u}</small>`:''}</b><span>${l}</span></div>`;
 const spark=e?sparkProd(e):'';
 const B={
  rote:[`Produksi Jan–Okt <b>${f(e.T.prod/1e6,1)} GWh</b>, disetahunkan ±${f(e.ann.prod/1e6,1)} GWh: ${f(e.ann.prod/32.63e6*100-100)}% di atas angka proposal (32,63 GWh).`,
   `<b>${pc(e.share.sewa,1)}</b> energi dari PLTD sewa Bima Golden Powerindo. PLTD Ba'a milik PLN hanya ${f(e.T.pln/1e3)} MWh dalam 10 bulan: praktis cadangan.`,
   `Produksi per hari naik <b>${pc(e.growth)}</b> dari Januari ke Oktober. Daya mampu sewa naik dari 6.000 ke 9.000 kW pada April, jadi sebagian kenaikan bisa jadi kebutuhan yang sebelumnya tertahan.`,
   `Beban siang tidak pernah di bawah ±${f(R.dayMin/1000,1)} MW: PLTS ±${f(hc('rote')/1000,1)} MWp terserap tanpa baterai, rencana PLN 3,2 MWp aman.`],
  ndao:[`Lima mesin terpasang 731 kW tetapi hanya mampu memasok 280 kW (38%). Puncak ${f(N.peak)} kW: bila satu mesin 60 kW keluar, sisa 220 kW tidak cukup.`,
   `Beban siang hanya ±${f(N.day)} kW, malam ±${f(N.night)} kW. Tanpa baterai PLTS mentok ±${f(hc('ndao'))} kWp (porsi EBT ±${pc(reHc('ndao'))}).`,
   `Belum ada data pengusahaan: biaya BBM ±Rp ${rpS(s.cost)}/th adalah perkiraan (SFC 0,30 L/kWh, harga dasar Rote + angkut Raijua).`,
   `Hipotesis Laporan Pendahuluan: PLTS 500–600 kWp + baterai 1,2–1,5 MWh, diesel sebagai cadangan, pola PLTS Messah.`],
  sabu:[`Pasokan berubah total tahun ini: PLTD Seba milik PLN memasok <b>${pc(e.first.share.pln)}</b> energi pada Januari, ${pc(Math.min(...e.mon.map(m=>m.share.pln)))} pada titik terendah, ${pc(e.last.share.pln)} pada Oktober. Hybrid sewa SPI mengambil alih.`,
   `PLTS hybrid SPI tercatat berproduksi sejak Juni: porsi ${pc(e.last.share.pv,1)} di Oktober. BBM per kWh sistem turun dari ${f(e.first.bbm/e.first.prod,3)} ke ${f(e.last.bbm/e.last.prod,3)} L/kWh.`,
   `Puncak ${f(S.peak)} kW pukul 19.00, naik ±${f(S.avg[18]-S.avg[16])} kW dari pukul 17.00 tepat saat surya habis. Di situ baterai bekerja.`,
   `Hipotesis LP: tambah PLTS ±1 MWp tanpa baterai (±18%), lalu 3–4 MWp + 8–12 MWh (34–41%).`],
  raijua:[`Biaya BBM per kWh tertinggi: <b>Rp ${f(e.last.bpp)}/kWh</b> (Okt). Mesin kecil boros (SFC ${f(e.last.sfc,2)} L/kWh) dan ongkos angkut Rp ${f(e.last.angkut)}/L.`,
   `PLTS ${f(Math.max(...D.pengusahaan.raijua.units.find(u=>u.g==='pv').dmp.filter(Boolean)))} kW memasok ±${pc(e.share.pv)} energi Jan–Okt. Tercatat ${LS.raijua.zeros} jam padam pada Oktober.`,
   `Laporan Pendahuluan RFP 1772 menetapkan lingkup Pulau Sabu saja; Raijua ditampilkan sebagai pembanding.`],
  semau:[`PLTS ${A.PVK.semau} kW tercatat rata di ${f(A.PV.semau.top)} kW selama ${A.PV.semau.topN} jam pada Oktober: ada pembatasan keluaran.`,
   `Membuka batas itu lebih murah daripada membangun PLTS baru. Ruang PLTS tanpa baterai ±${f(hc('semau'))} kWp.`,
   `Di luar lingkup RFP. Biaya BBM ±Rp ${rpS(s.cost)}/th adalah perkiraan.`]}[k];
 const PJ=window.PJ;if(PJ&&PJ[k]){const q=PJ[k];B.splice(1,0,`Penjualan ${q.n} Okt 2026 ${q.okt>=0?'+':''}${pc(q.okt)} dari Okt 2025; tiap kWh terjual memakan BBM <b>Rp ${f(q.fpk[9])}</b>, ${f(q.fpk[9]/PJ.tarif,1)}× tarif acuan. ${pc(q.loss,1)} produksi hilang sebagai susut + pemakaian sendiri.`);if(k==='rote')B.push(`Cadangan daya hanya ${f(q.dmp-q.peak)} kW: dengan pertumbuhan ${pc(q.yoy,1)}/th puncak melewati daya mampu dalam ±${f(PJ.yrsTo(q.peak,q.dmp,q.yoy),1)} tahun.`)}
 const sk={rote:'S2',ndao:'S3',sabu:'S2',raijua:'S1',semau:'S1'}[k];
 return `<div class="ip-h"><div><span class="tag${s.scope.startsWith('Di')?' w':''}">${s.scope}</span><h3>${s.n}</h3><p class="small mute">${s.plant}</p></div>
  <div class="ip-nav"><button class="tog" data-ipn="-1" aria-label="Pulau sebelumnya">‹</button><button class="tog" data-ipn="1" aria-label="Pulau berikutnya">›</button></div></div>
 <div class="mts">${T(f(s.peak),'kW','beban puncak',s.peak)}${T(f(s.yr/1e6,2),'GWh/th','produksi',s.yr/1e6,2)}${T(f(s.bbm/1e6,2),'juta L/th',s.est?'BBM (perkiraan)':'BBM (SFC × produksi)',s.bbm/1e6,2)}${T('Rp '+rpS(s.cost),'','belanja BBM/th'+(s.est?' (perkiraan)':''))}</div>
 ${spark}
 <div class="mixbar" title="Bauran energi">${['pln','sewa','pv'].map(g=>s.mix[g]>0?`<i style="flex:${s.mix[g]};background:var(${{pln:'--s1',sewa:'--s2',pv:'--s4'}[g]})"></i>`:'').join('')}</div>
 <p class="small mute" style="margin-top:4px">${['pln','sewa','pv'].filter(g=>s.mix[g]>0).map(g=>`${{pln:'PLN',sewa:'sewa',pv:'PLTS'}[g]} ${s.mix[g]<.001?'<0,1%':pc(s.mix[g],s.mix[g]<.1?1:0)}`).join(' · ')} ${e?'(Okt 2026, pengusahaan)':'(Okt 2026, logsheet)'}</p>
 <h4 style="margin-top:12px">Analisa</h4><ul class="ana">${B.map(b=>`<li>${b}</li>`).join('')}</ul>
 <div class="ip-act"><a class="btn pri" href="#sistem" data-go="sistem" data-sys="${k}">Profil sistem</a><button class="btn" data-simgo="${k}" data-sc="${sk}">Simulasikan ${sk}</button>${e?'<a class="btn" href="#biaya">Biaya BBM</a>':''}${window.PJ&&window.PJ[k]?'<a class="btn" href="#permintaan">Permintaan</a>':''}</div>`}

function sparkProd(e){const W=320,H=64,mx=Math.max(...e.mon.map(m=>m.perDay))*1.08,bw=W/10;
 return `<div class="spark"><div class="small mute">Produksi per hari, Jan–Okt 2026 (MWh)</div><div class="chart"><svg viewBox="0 0 ${W} ${H+14}">${e.mon.map((m,i)=>{let y0=H;return ['pln','sewa','pv'].map(g=>{const h=m.g[g]/m.days/mx*H;y0-=h;return h>0?`<rect x="${i*bw+3}" y="${y0}" width="${bw-6}" height="${h}" fill="var(${{pln:'--s1',sewa:'--s2',pv:'--s4'}[g]})" data-tip="<b>${RM[i]}</b><br>${f(m.perDay/1000,1)} MWh/hari"/>`:''}).join('')}).join('')}
 ${e.mon.map((m,i)=>`<text x="${i*bw+bw/2}" y="${H+12}" text-anchor="middle">${RM[i][0]}</text>`).join('')}</svg></div></div>`}

/* ---------- view: peta ---------- */
function vPeta(){const tot=k=>ISL.reduce((a,s)=>a+s[k],0),inSc=ISL.filter(s=>!s.scope.startsWith('Di')),eko3=['rote','sabu','raijua'].map(k=>E[k]);
 const cost3=eko3.reduce((a,e)=>a+e.ann.cost,0),bbm3=eko3.reduce((a,e)=>a+e.ann.bbm,0),up=E.rote.priceUp,co2=tot('bbm')*A.CO2/1000;
 const avoid=E.rote.last.bpp;
 return `<section class="dash">
 <div class="dhead"><div><span class="tag">Pre-FS dedieselisasi · IESR × PLN UIW NTT · RFP 1772 & 1773</span>
  <h1>Dari kapal solar <span>ke matahari</span></h1>
  <p class="mute">Lima pulau di Laut Sawu hidup dari solar yang diseberangkan dari Kupang. Peta ini merangkum data PLN yang sudah masuk: langgam beban per jam, neraca daya, dan data pengusahaan Jan–Okt 2026. Klik pulau atau ganti lapisan peta.</p></div>
  <div class="kpis">
   <div class="kpi2">${ic('drum')}<b>Rp <span data-n="${cost3/1e9}" data-dec="0">${f(cost3/1e9)}</span><small> M/th</small></b><span>belanja BBM Rote, Sabu, Raijua (disetahunkan dari Jan–Okt)</span></div>
   <div class="kpi2">${ic('ship')}<b><span data-n="${bbm3/1e6}" data-dec="1">${f(bbm3/1e6,1)}</span><small> juta L/th</small></b><span>solar yang dikirim lewat laut ke tiga sistem itu</span></div>
   <div class="kpi2 up">${ic('flame')}<b>+<span data-n="${up*100}" data-dec="0">${f(up*100)}</span><small>%</small></b><span>harga BBM terkirim Januari → Oktober 2026 (Rp ${f(E.rote.first.price)} → ${f(E.rote.last.price)}/L)</span></div>
   <div class="kpi2 sun">${ic('sun')}<b>Rp <span data-n="${avoid}" data-dec="0">${f(avoid)}</span><small>/kWh</small></b><span>biaya BBM yang dihindari setiap kWh surya di Rote (Okt 2026)</span></div>
  </div></div>
 <div class="mapwrap">
  <div class="card mapc"><div class="maptool"><div class="seg" role="tablist" aria-label="Lapisan peta">${Object.entries(LAYERS).map(([k,l])=>`<button role="tab" aria-pressed="${k===st.lay}" data-lay="${k}">${l.t}</button>`).join('')}</div></div>
   <div class="map2" data-layer="${st.lay}">${mapSvg()}<div class="mtip" id="mtip"></div></div>
   <div class="legend2" id="legend2">${legendHtml()}</div>
   <p class="small mute src">Garis pantai: OpenStreetMap (ODbL), resolusi 1 km, dihaluskan. Titik pembangkit indikatif: koordinat resmi termasuk data yang masih diminta ke PLN (butir 7).</p></div>
  <div class="card cmp"><h3>Lima sistem sekilas</h3><p class="small mute" style="margin:2px 0 8px">Klik baris untuk membuka analisa pulau. Huruf miring = perkiraan.</p><div class="twrap"><table><thead><tr><th>Sistem</th><th class="r">Puncak (kW)</th><th class="r">GWh/th</th><th class="r">BBM (juta L/th)</th><th class="r">Belanja BBM/th</th><th class="r">Porsi PLTS</th><th class="r">Ruang PLTS tanpa baterai</th></tr></thead><tbody>${ISL.map(s=>`<tr data-isl="${s.k}" tabindex="0"${s.est?' class="est"':''}><td><b>${s.n}</b> <span class="small mute">${s.scope}</span></td><td class="r">${f(s.peak)}</td><td class="r">${f(s.yr/1e6,2)}</td><td class="r e">${f(s.bbm/1e6,2)}</td><td class="r e">Rp ${rpS(s.cost)}</td><td class="r">${s.mix.pv<.001?'<0,1%':pc(s.mix.pv,1)}</td><td class="r">±${s.hc>=1000?f(s.hc/1000,1)+' MWp':f(s.hc)+' kWp'}</td></tr>`).join('')}</tbody><tfoot><tr><td>Jumlah</td><td class="r">–</td><td class="r">${f(tot('yr')/1e6,1)}</td><td class="r">${f(tot('bbm')/1e6,1)}</td><td class="r">Rp ${rpS(tot('cost'))}</td><td></td><td></td></tr></tfoot></table></div></div>
  <aside class="card ipanel" id="ipanel" aria-live="polite">${islPanel(st.isl)}</aside></div>
 </section>
 <section class="sec"><div class="hd"><h2>Empat simbol, empat pesan</h2><p class="mute">Yang perlu diingat dari data sebelum membaca angka rinci.</p></div>
 <div class="grid g4 story">
  <div class="card rv sym s-ship"><div class="sic">${ic('ship')}</div><h3>Solar menyeberang laut</h3><p><b>${f(tot('bbm')/1e6,1)} juta liter</b> per tahun untuk lima sistem: setara <b>${f(tot('bbm')/16000/365,1)} truk tangki 16 kL setiap hari</b>, semuanya lewat laut dari Kupang. Ongkos angkutnya saja Rp ${f(E.rote.last.angkut)}–${f(E.raijua.last.angkut)} per liter. Cuaca buruk berarti pasokan terancam.</p></div>
  <div class="card rv sym s-clock"><div class="sic">${ic('clock')}</div><h3>Puncak pukul 19.00</h3><p>Di kelima sistem beban tertinggi jatuh setelah matahari terbenam. Rote naik ±${f(LS.rote.avg[18]-LS.rote.avg[16])} kW dalam dua jam, Sabu ±${f(LS.sabu.avg[18]-LS.sabu.avg[16])} kW. Surya harus digeser ke malam: itu tugas baterai.</p></div>
  <div class="card rv sym s-key"><div class="sic">${ic('key')}</div><h3>Kunci ada di kontrak sewa</h3><p><b>${pc(E.rote.share.sewa)}</b> energi Rote dan <b>${pc(E.sabu.last.share.sewa)}</b> energi Sabu (Okt) dari pembangkit sewa. Jangka waktu dan tarif sewa menentukan kapan EBT masuk; datanya belum diterima.</p></div>
  <div class="card rv sym s-sun"><div class="sic">${ic('sun')}</div><h3>Surya sudah membuktikan diri</h3><p>PLTS hybrid Sabu menghasilkan ${f(A.PV.sabu.yld,1)} kWh/kWp/hari di Oktober dan sesaat memikul ${pc(A.PV.sabu.mxShare)} beban tanpa baterai. Tiap kWh surya menghemat Rp ${f(E.sabu.last.bpp)} BBM.</p></div>
 </div></section>
 <section class="sec"><div class="hd"><h2>Seberapa jauh dari diesel?</h2><p class="mute">Porsi energi terbarukan: kondisi Oktober 2026, batas tanpa baterai, dan skenario porsi tinggi (S3) dari simulator. Isian bergerak saat digulir.</p></div>
 <div class="card"><div class="trans">${ISL.map(s=>{const now=reNow(s.k),h=reHc(s.k),sc=A.SCEN[s.k].find(x=>x[0]==='S3'),s3=A.simulate(A.SER[s.k],{pv:sc[2],bess:sc[3],bkw:sc[4]}).re;
  return `<div class="tr rv"><div class="tn"><b>${s.n}</b><span class="small mute">${s.scope}</span></div>
   <div class="tb">${ic('flame','l')}<div class="tbar"><s class="t3" style="--w:${s3*100}%"></s><s class="th" style="--w:${h*100}%"></s><s class="tnow" style="--w:${Math.max(now*100,.6)}%"></s>
    <em style="left:${now*100}%">${pc(now,1)}</em><em class="m" style="left:${h*100}%">${pc(h)}</em><em class="m3" style="left:${s3*100}%">${pc(s3)}</em></div>${ic('sun','r')}</div>
   <button class="btn" data-simgo="${s.k}" data-sc="S3" title="${sc[1]}: ${f(sc[2])} kWp + ${f(sc[3])} kWh">S3 →</button></div>`}).join('')}</div>
  <div class="legend"><span><i style="background:var(--ink)"></i>Sekarang (Okt 2026)</span><span><i style="background:var(--s4)"></i>Batas tanpa baterai</span><span><i style="background:var(--ok)"></i>S3: PLTS + baterai porsi tinggi</span></div></div></section>`}

/* ---------- view: BBM & biaya ---------- */
const SC={rote:'--s7',sabu:'--s5',raijua:'--s3'};const SN={rote:'Rote',sabu:'Sabu',raijua:'Raijua'};
const sel2={k:'sabu'};
function lineChart(id,series,fmt,lab,opt={}){const W=680,H=250,L=62,R=16,Tp=16,B=30,n=10,x=i=>L+(i+.5)*(W-L-R)/n;
 const vals=series.flatMap(s=>s.v),mx=(opt.max||Math.max(...vals))*1.1,mn=opt.min??0,y=v=>Tp+(H-Tp-B)*(1-(v-mn)/(mx-mn)),tk=ticks(mx-mn,5).map(v=>v+mn);
 return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(lab)}">
 ${tk.map(v=>`<line class="gl" x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end">${fmt(v)}</text>`).join('')}
 ${RM.map((m,i)=>`<text x="${x(i)}" y="${H-10}" text-anchor="middle">${m}</text>`).join('')}
 ${opt.band?`<rect x="${x(opt.band[0])-14}" y="${Tp}" width="${x(opt.band[1])-x(opt.band[0])+28}" height="${H-Tp-B}" fill="var(--acc)" opacity=".07"/><text x="${x(opt.band[0])-10}" y="${Tp+12}" fill="var(--acc2)" style="fill:var(--acc2);font-weight:600">${opt.bandLab}</text>`:''}
 ${(()=>{const ys=series.map((s,i)=>({i,y:y(s.v[9])})).sort((a,b)=>a.y-b.y);for(let j=1;j<ys.length;j++)ys[j].y=Math.max(ys[j].y,ys[j-1].y+13);ys.forEach(o=>series[o.i].ly=o.y);return ''})()}${series.map(s=>`<path class="ln draw" pathLength="1" stroke="var(${s.c})" d="${s.v.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+','+y(v).toFixed(1)).join('')}"/>${s.v.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="var(${s.c})" stroke="var(--card)" stroke-width="1.5"/><circle cx="${x(i)}" cy="${y(v)}" r="11" class="hit" data-tip="<b>${s.n} · ${RM[i]}</b><br>${fmt(v,1)}"/>`).join('')}<text x="${x(9)+8}" y="${s.ly+4}" style="fill:var(${s.c});font-weight:700">${s.n}</text>`).join('')}
 </svg></div>`}
function stackChart(rows,keys,cols,names,fmt,lab,unit){const W=680,H=260,L=62,R=16,Tp=16,B=30,n=rows.length,bw=(W-L-R)/n,mx=Math.max(...rows.map(r=>keys.reduce((a,k)=>a+r[k],0)))*1.1,y=v=>Tp+(H-Tp-B)-v/mx*(H-Tp-B),tk=ticks(mx,5);
 return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(lab)}">
 ${tk.map(v=>`<line class="gl" x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end">${fmt(v)}</text>`).join('')}
 ${rows.map((r,i)=>{let acc=0;const tot=keys.reduce((a,k)=>a+r[k],0);return keys.map((k,j)=>{const v=r[k];if(v<=0)return '';const y1=y(acc+v),h=y(acc)-y1;acc+=v;return `<rect class="grow" style="--d:${i*40}ms" x="${L+i*bw+bw*.16}" y="${y1}" width="${bw*.68}" height="${Math.max(h,.5)}" fill="var(${cols[j]})" data-tip="<b>${RM[i]} · ${names[j]}</b><br>${fmt(v,1)} ${unit} (${pc(v/tot)})"/>`}).join('')+`<text x="${L+i*bw+bw/2}" y="${H-10}" text-anchor="middle">${RM[i]}</text>`}).join('')}
 </svg></div><div class="legend">${keys.map((k,j)=>`<span><i style="background:var(${cols[j]})"></i>${names[j]}</span>`).join('')}</div>`}

function vBiaya(){const ks=['rote','sabu','raijua'],e=E[sel2.k],m=e.mon;
 const costRows=RM.map((_,i)=>Object.fromEntries(ks.map(k=>[k,E[k].mon[i].cost/1e9])));
 const prodRows=m.map(x=>({pln:x.g.pln/x.days/1000,sewa:x.g.sewa/x.days/1000,pv:x.g.pv/x.days/1000}));
 const us=[...e.units].sort((a,b)=>b.p-a.p);
 const lsSep=LS.rote.energy*30/1e6,pgSep=E.rote.mon[8].prod/1e6,lsOkt=MX.sabu.G.pv/1e6,pgOkt=E.sabu.mon[9].g.pv/1e6;
 const tiles=ks.map(k=>{const x=E[k];return `<div class="card ek rv"><div class="ek-h"><h3>${SN[k]}</h3><span class="dot" style="background:var(${SC[k]})"></span></div>
  <div class="tiles" style="grid-template-columns:1fr 1fr;margin:8px 0 0">
   <div class="tile"><b>Rp <span data-n="${x.ann.cost/1e9}">${f(x.ann.cost/1e9)}</span><small> M</small></b><span>BBM per tahun (laju Okt: Rp ${f(x.run.cost/1e9)} M)</span></div>
   <div class="tile"><b><span data-n="${x.ann.bbm/1e6}" data-dec="2">${f(x.ann.bbm/1e6,2)}</span><small> juta L</small></b><span>BBM per tahun</span></div>
   <div class="tile"><b>${f(x.last.bpp)}<small> Rp/kWh</small></b><span>BPP BBM Okt (Jan ${f(x.first.bpp)})</span></div>
   <div class="tile"><b>${x.growth>=0?'+':''}${pc(x.growth)}</b><span>produksi/hari Jan → Okt</span></div></div></div>`}).join('');
 return `<section><div class="hd"><h2>BBM & biaya pembangkitan</h2><p class="mute">Dari PivotTable Pengusahaan PLN, Januari–Oktober 2026, per unit per bulan: produksi kWh, SFC, harga dasar biodiesel, ongkos angkut, pemakaian BBM dan BPP. Mencakup Rote, Sabu dan Raijua; Ndao dan Semau belum ada.</p></div>
 <div class="grid g3">${tiles}</div>
 <div class="note" style="margin-top:12px"><b>Cara membaca BPP di sini.</b> BPP = SFC × (harga dasar + ongkos angkut): hanya biaya BBM, belum termasuk biaya kapasitas pembangkit sewa, O&M dan modal. Liter BBM juga hasil hitungan SFC × produksi, bukan catatan penerimaan BBM. Angka tahunan = Jan–Okt × 365/304.</div></section>
 <section class="sec grid g2">
  <div class="card"><h3>Harga BBM terkirim naik ${pc(E.rote.priceUp)}</h3><p class="small mute" style="margin:4px 0 8px">Harga dasar biodiesel + ongkos angkut, Rp per liter, rata-rata tertimbang produksi.</p>
   ${lineChart('pr',ks.map(k=>({n:SN[k],c:SC[k],v:E[k].mon.map(x=>x.price)})),(v,d)=>f(v),'Harga BBM per liter',{min:10000,band:[3,4],bandLab:'Apr: lonjakan harga'})}
   <p class="small">Lonjakan terjadi April (Rp ${f(E.rote.mon[2].price)} → ${f(E.rote.mon[3].price)}/L). Ongkos angkut Oktober: Rote Rp ${f(E.rote.last.angkut)}, Sabu Rp ${f(E.sabu.last.angkut)}, Raijua Rp ${f(E.raijua.last.angkut)} per liter.</p></div>
  <div class="card"><h3>Belanja BBM per bulan</h3><p class="small mute" style="margin:4px 0 8px">Rp miliar, BPP × produksi tiap unit diesel.</p>
   ${stackChart(costRows,ks,ks.map(k=>SC[k]),ks.map(k=>SN[k]),(v,d=1)=>f(v,d),'Belanja BBM per bulan','M')}
   <p class="small">Oktober: Rp ${f(ks.reduce((a,k)=>a+E[k].last.cost,0)/1e9,1)} M dalam satu bulan, ${f(ks.reduce((a,k)=>a+E[k].last.cost,0)/ks.reduce((a,k)=>a+E[k].first.cost,0)*100-100)}% di atas Januari.</p></div></section>
 <section class="sec"><div class="hd"><h2>Siapa yang memproduksi?</h2><div class="seg" role="tablist">${ks.map(k=>`<button role="tab" aria-pressed="${k===sel2.k}" data-ek="${k}">${SN[k]}</button>`).join('')}</div></div>
 <div class="grid g2"><div class="card"><h3>Produksi per hari menurut sumber, ${SN[sel2.k]}</h3><p class="small mute" style="margin:4px 0 8px">MWh per hari, tiap bulan.</p>
  ${stackChart(prodRows,['pln','sewa','pv'],['--s1','--s2','--s4'],['PLTD milik PLN','Pembangkit sewa','PLTS'],(v,d=0)=>f(v,d),'Produksi per hari menurut sumber','MWh/hari')}</div>
 <div class="card"><h3>Yang terbaca</h3><ul class="ana">${{
  rote:[`Hampir seluruh energi (${pc(e.share.sewa,1)}) dari satu unit sewa: PLTD sewa Ba'a milik PT Bima Golden Powerindo, DMP 6.000 kW (Jan–Mar) lalu 9.000 kW (Apr–Okt).`,`PLTD Mobiler Ba'a #01 (Komatsu 650 kW) hanya ${f(e.units.find(u=>u.g==='pln').p/1e3,1)} MWh dalam 10 bulan. Neraca daya September mencatat PLTD Ba'a 1.650 kW (dengan Cummins 1.000 kW); di pengusahaan, Cummins eks Ba'a #03 tercatat di Seba.`,`PLTS Nemberala (DMP 50 kW) muncul di pengusahaan tetapi tidak di SLD: ${f(e.units.find(u=>u.g==='pv').p/1e3,1)} MWh dalam 10 bulan.`,`Produksi per hari naik dari ${f(e.first.perDay/1000,1)} ke ${f(e.last.perDay/1000,1)} MWh (+${pc(e.growth)}); tren ±${pc(e.trend)} per tahun.`],
  sabu:[`Januari–Maret: PLTD Seba (PLN) memasok ${pc(e.first.share.pln)}–${pc(e.mon[2].share.pln)}, sisanya PLTD sewa Thas Power (1.000 kW).`,`April–Mei: hybrid sewa PT Sun Power Intim (SPI, diesel 2.000 kW + PLTS 1.100 kW) mengambil alih; porsi PLN turun ke ${pc(e.mon[4].share.pln)}.`,`PLTS SPI tercatat sejak Juni, ${f(e.units.find(u=>u.g==='pv').p/1e6,2)} GWh sampai Oktober. Pengusahaan mencatat DMP PLTS 1.100 kW; langgam beban mencatat 500 kW.`,`${e.units.filter(u=>u.g==='pln'&&u.p<1000).length} dari ${e.units.filter(u=>u.g==='pln').length} unit PLN nyaris atau sama sekali tidak beroperasi (<1 MWh).`],
  raijua:[`Semua diesel milik PLN, enam unit eks pembangkit lain (Pota, Oepoli, Naikliu, UPK Timor).`,`PLTS Raijua (DMP 50 kW, lalu 90 kW sejak April) memasok ${pc(e.share.pv)} energi.`,`BPP BBM tertinggi di antara tiga sistem karena SFC ${f(e.last.sfc,2)} L/kWh dan ongkos angkut Rp ${f(e.last.angkut)}/L.`,`Produksi stabil ±${f(e.T.prod/304/1000,1)} MWh/hari; tidak ada tren naik yang jelas.`]}[sel2.k].map(x=>`<li>${x}</li>`).join('')}</ul></div></div>
 <div class="card" style="margin-top:16px"><h3>Per unit, ${SN[sel2.k]} Jan–Okt 2026</h3><div class="twrap" style="margin-top:8px"><table><thead><tr><th>Unit</th><th>Pemilik</th><th class="r">DMP maks (kW)</th><th class="r">Produksi (MWh)</th><th class="r">Faktor kapasitas</th><th class="r">SFC (L/kWh)</th><th class="r">BPP Okt (Rp/kWh)</th><th class="r">Bulan aktif</th></tr></thead>
 <tbody>${us.map(u=>`<tr${u.p<1000?' class="idle"':''}><td><span class="dot" style="background:var(${{pln:'--s1',sewa:'--s2',pv:'--s4'}[u.g]})"></span>${esc(u.n.replace(/^(PLTD|PLTS) /,''))}</td><td>${esc(u.own)}</td><td class="r">${f(u.dmpMax)}</td><td class="r">${f(u.p/1000,u.p<1e5?1:0)}</td><td class="r">${u.dmpMax?pc(u.cf):'–'}</td><td class="r">${u.sfcAvg?f(u.sfcAvg,3):'–'}</td><td class="r">${u.bpp[9]?f(u.bpp[9]):'–'}</td><td class="r">${u.mo}</td></tr>`).join('')}</tbody>
 <tfoot><tr><td colspan="3">Jumlah</td><td class="r">${f(e.T.prod/1000)}</td><td></td><td class="r">${f(e.T.bbm/e.T.dsl,3)}</td><td class="r">${f(e.last.bpp)}</td><td></td></tr></tfoot></table></div>
 <p class="small mute" style="margin-top:6px">Faktor kapasitas = produksi ÷ (DMP maks × 24 jam × 304 hari). Baris pudar: produksi di bawah 1 MWh selama 10 bulan.</p></div></section>
 <section class="sec"><div class="hd"><h2>Cek silang dengan sumber lain</h2><p class="mute">Data pengusahaan menjawab beberapa pertanyaan klarifikasi di Laporan Pendahuluan.</p></div>
 <div class="card twrap"><table><thead><tr><th>Angka</th><th>Sumber sebelumnya</th><th>Pengusahaan Jan–Okt 2026</th><th>Kesimpulan</th></tr></thead><tbody>
  <tr><td>Energi Rote per tahun</td><td>Proposal: 32,63 GWh</td><td class="num">${f(E.rote.T.prod/1e6,1)} GWh dalam 10 bulan; ±${f(E.rote.ann.prod/1e6,1)} GWh/th</td><td><span class="tag ok">terjawab</span> angka proposal bukan produksi 2026</td></tr>
  <tr><td>Produksi Rote September</td><td>Langgam per jam: ${f(lsSep*1000)} MWh</td><td class="num">${f(pgSep*1000)} MWh</td><td><span class="tag ok">cocok</span> selisih ${pc(Math.abs(lsSep/pgSep-1),1)}</td></tr>
  <tr><td>BBM Sabu per tahun</td><td>Proposal: 3,49 juta L</td><td class="num">${f(E.sabu.T.bbm/1e6,2)} juta L dalam 10 bulan; ±${f(E.sabu.ann.bbm/1e6,2)} juta L/th</td><td><span class="tag ok">terjawab</span> angka proposal hanya sebagian</td></tr>
  <tr><td>Produksi PLTS Sabu Oktober</td><td>Logsheet per jam: ${f(lsOkt*1000)} MWh</td><td class="num">${f(pgOkt*1000)} MWh</td><td><span class="tag w">selisih ${pc(lsOkt/pgOkt-1,1)}</span> perlu log inverter</td></tr>
  <tr><td>Kapasitas PLTS Eilode/SPI</td><td>Langgam: 500 kW; keluaran maks 1.361 kW</td><td class="num">DMP 1.100 kW</td><td><span class="tag">sebagian</span> kWp DC masih belum ada</td></tr>
  <tr><td>Daya mampu PLTD Ba'a</td><td>Neraca: 1.650 kW · SLD: 1.000 kW</td><td class="num">650 kW (Komatsu); Cummins eks Ba'a #03 di Seba</td><td><span class="tag w">tanyakan</span> mutasi mesin</td></tr>
  <tr><td>Daya mampu sewa Rote</td><td>Neraca Sep: 9.000 kW</td><td class="num">6.000 kW (Jan–Mar), 9.000 kW (Apr–Okt)</td><td><span class="tag">baru</span> beban awal tahun mungkin tertahan</td></tr>
  <tr><td>Daya mampu diesel sewa Sabu</td><td>Langgam: 1.500 kW; pasokan maks 3.256 kW</td><td class="num">SPI 2.000 kW (+Thas 1.000 kW s.d. Maret)</td><td><span class="tag w">masih selisih</span> pasokan > DMP</td></tr>
 </tbody></table></div></section>`}

/* ---------- view: alur studi ---------- */
const MILE=[['Luaran 1','Laporan pendahuluan','2026-11-25','50%'],['Luaran 2','Laporan baseline & pengumpulan data','2027-01-29','15%'],['Luaran 3','Interim: sumber daya, lokasi, opsi teknis, FGD validasi','2027-03-26','15%'],['Luaran 4','Laporan akhir, serah terima data & model','2027-04-30','20%']];
const STAGES=[['0','Kick-off & permintaan data','Rapat, daftar periksa','i-chat','Daftar data & asumsi disepakati','Status 15 butir data di bawah'],
 ['1','Asesmen lokasi','QGIS','i-map','Peta penapisan, plot kandidat, ringkasan sumber daya','Peta pulau & rute BBM (halaman Peta)'],
 ['2','Desain & yield PLTS','PVsyst / setara','i-panel','Opsi kapasitas MWp, kWh/kWp, yield tahunan','Yield terukur PLTS Eilode & Raijua'],
 ['3','Simulasi hibrida','HOMER','i-batt','Konfigurasi PLTS–BESS–diesel + sensitivitas','Simulator per jam (penyaring awal)'],
 ['4','Kajian jaringan','DIgSILENT / ETAP','i-tower','Aliran daya, hubung singkat, tegangan & frekuensi','SLD Rote Ndao & Sabu Raijua'],
 ['5','Integrasi & pelaporan','MS Office','i-doc','Bab teknis pFS dan lampiran','Insight & infografis']];
// [no, kategori, data, hybrid, grid, status ok/part/no, bukti]
const REQ=[[1,'Genset','Daya keluaran netto',1,1,'ok','Data mesin Ndao, Raijua, Seba; neraca Rote; DMP per unit di pengusahaan Jan–Okt'],
 [2,'Genset','SFC',1,0,'part','SFC per unit per bulan (Rote, Sabu, Raijua) di pengusahaan; nilai tampak standar, bukan kurva beban'],
 [3,'Genset','Beban minimum',1,1,'part','Belum resmi; teramati di logsheet: diesel sewa Sabu tidak pernah < 989 kW'],
 [4,'Genset','BPP',1,0,'part','BPP BBM per unit per bulan; belum termasuk biaya kapasitas sewa dan O&M'],
 [5,'Genset','Harga BBM termasuk angkut',1,0,'ok','Harga dasar biodiesel + ongkos angkut per bulan (Rote, Sabu, Raijua); Ndao & Semau belum'],
 [6,'Genset','ROH/ROB genset',1,0,'no','Belum diterima; definisi perlu dikonfirmasi'],
 [7,'Genset','Koordinat',1,0,'no','Belum diterima; peta memakai titik indikatif'],
 [8,'Genset','Status AVR',0,1,'no','Belum diterima'],
 [9,'Genset','Tipe genset (LF, BL)',1,1,'part','Peran terbaca dari pola operasi: unit PLN Sabu = pemikul puncak malam, sewa = beban dasar'],
 [10,'Genset','Data dinamik generator',0,1,'no','Belum diterima; nilai tipikal bila PLN tidak punya'],
 [11,'Sistem','Profil beban',1,1,'part','Per jam: Ndao Jan–Okt, Rote Sep, Sabu/Raijua/Semau Okt. Musim hujan belum ada'],
 [12,'Sistem','Profil tegangan',0,1,'no','Belum diterima'],
 [13,'Sistem','Kapasitas pemutus (breaking capacity)',0,1,'no','Belum diterima'],
 [14,'Sistem','Pertumbuhan historis',1,0,'part','kWh terjual & pelanggan per ULP Jan 2025–Okt 2026; produksi Jan–Okt 2026. Data 2021–2024 masih diminta'],
 [15,'Sistem','Single line diagram',0,1,'ok','SLD ULP Rote Ndao 12 Jun 2026; SLD Sabu & Raijua Okt 2026']];
const STT={ok:['tersedia','ok'],part:['sebagian','sun'],no:['belum','w']};

function validRows(){const r=(k,o)=>A.simulate(A.SER[k],{eff:.88,...o});
 const L=[['Rote','Rencana PLN 3,2 MWp',{pv:3200,bess:0},'rote','±12%',{dkw:2000,yld:5.47}],
  ['Rote','Batas tanpa baterai 5 MWp',{pv:5000,bess:0},'rote','±18% (terbuang ±6%)',{dkw:2000,yld:5.47}],
  ['Rote','7 MWp + 10 MWh',{pv:7000,bess:10000,bkw:3500},'rote','±27%',{dkw:2000,yld:5.47}],
  ['Rote','10 MWp + 20 MWh',{pv:10000,bess:20000,bkw:5000},'rote','±38%',{dkw:2000,yld:5.47}],
  ['Rote','15 MWp + 40 MWh',{pv:15000,bess:40000,bkw:8000},'rote','±55%',{dkw:2000,yld:5.47}],
  ['Sabu','Kondisi sekarang (1,4 MWp)',{pv:1400,bess:0},'sabu','10,8%',{dkw:800,yld:5.47}],
  ['Sabu','Tahap 1: +1 MWp',{pv:2400,bess:0},'sabu','±18% (terbuang ±1%)',{dkw:800,yld:5.47}],
  ['Sabu','Tahap 2: +3,5 MWp + 10 MWh',{pv:4900,bess:10000,bkw:3000},'sabu','±34–41%',{dkw:800,yld:5.47}],
  ['Sabu','Tahap 3: +6 MWp + 20 MWh',{pv:7400,bess:20000,bkw:4000},'sabu','±55%, diesel padam ±12 jam',{dkw:800,yld:5.47}],
  ['Sabu','Pembanding: +6 MWp tanpa baterai',{pv:7400,bess:0},'sabu','±27% (terbuang ±53%)',{dkw:800,yld:5.47}],
  ['Ndao','S1: 100 kWp',{pv:100,bess:0},'ndao','14–15%',{dkw:30,yld:4.4}],
  ['Ndao','S2: 300 kWp + 600 kWh, diesel tetap menyala',{pv:300,bess:600,bkw:200,gf:false},'ndao','39–42%',{dkw:30,yld:4.4}],
  ['Ndao','S2 dengan inverter grid-forming',{pv:300,bess:600,bkw:200},'ndao','(tidak dihitung LP)',{dkw:30,yld:4.4}],
  ['Ndao','S3: 600 kWp + 1,5 MWh',{pv:600,bess:1500,bkw:300},'ndao','77–82%, diesel padam 17–18 jam',{dkw:30,yld:4.8}]];
 return L.map(([s,n,o,k,lp,as])=>{const x=r(k,{...o,...as});return `<tr><td><b>${s}</b></td><td>${n}</td><td>${lp}</td><td class="num"><b>${pc(x.re,1)}</b>${x.curtPct>.005?` · terbuang ${pc(x.curtPct)}`:''}${x.offH>.5?` · diesel padam ${f(x.offH,1)} jam/hari`:''}</td><td class="small mute">diesel min ${f(as.dkw)} kW · ${f(as.yld,2)} kWh/kWp</td></tr>`}).join('')}

function vStudi(){const nd=o=>A.simulate(A.SER.ndao,{pv:300,bess:600,bkw:200,dkw:30,eff:.88,yld:4.4,...o}),gOff=nd({gf:false}),gOn=nd({});const today=new Date(),t0=new Date('2026-11-01'),t1=new Date('2027-05-15'),pos=d=>Math.max(0,Math.min(100,(d-t0)/(t1-t0)*100));
 const next=MILE.find(m=>new Date(m[2])>today),days=next?Math.ceil((new Date(next[2])-today)/864e5):0;
 const cnt={ok:0,part:0,no:0};REQ.forEach(r=>cnt[r[5]]++);const score=(cnt.ok+cnt.part*.5)/REQ.length;
 const dt=s=>new Date(s).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});
 return `<section><div class="hd"><h2>Alur studi & apa yang diharapkan</h2><p class="mute">Kerangka dari Laporan Pendahuluan RFP 1772 & 1773 (CV Trafohaus Service untuk IESR, 25 Nov 2026) dan alur kerja studi hibrida PLTS–BESS–diesel. Halaman ini memetakan posisi data dan portal terhadap kerangka itu.</p></div>
 <div class="card"><h3>Jadwal luaran</h3>${next?`<p class="small mute" style="margin-top:4px">Hari ini ${dt(today)} · <b>${next[0]}</b> jatuh tempo dalam <b>${days} hari</b>.</p>`:''}
  <div class="tl"><div class="tl-bar"><s style="width:${pos(today)}%"></s></div>
  ${MILE.map(m=>{const d=new Date(m[2]),done=d<=today;return `<div class="tl-m${done?' done':''}" style="left:${pos(d)}%"><i></i><b>${m[0]}</b><span>${dt(m[2])}</span><em>${m[1]} · termin ${m[3]}</em></div>`}).join('')}
  <div class="tl-now" style="left:${pos(today)}%"><span>hari ini</span></div></div></div>
 <section class="sec"><div class="hd"><h2>Enam tahap studi</h2><p class="mute">Tahap 1 mengumpan desain PLTS dan masukan HOMER; kajian jaringan dimulai setelah HOMER menetapkan ukuran, dan bisa mengembalikan ukuran ke tahap 2–3.</p></div>
 <div class="stages">${STAGES.map((s,i)=>`<div class="stg rv" style="--d:${i*80}ms"><div class="stg-n">${s[0]}</div><svg class="ic"><use href="#${s[3]}"/></svg><h4>${s[1]}</h4><span class="tag">${s[2]}</span><p class="small mute">${s[4]}</p><p class="small"><b>Di portal:</b> ${s[5]}</p></div>`).join('<div class="arr" aria-hidden="true">›</div>')}</div></section>
 <section class="sec"><div class="hd"><h2>15 butir permintaan data ke PLN</h2><p class="mute">Status berdasarkan berkas yang sudah ada di portal per ${dt(today)}. Kolom H = dipakai simulasi hibrida, G = dipakai kajian jaringan.</p></div>
 <div class="grid reqg"><div class="card ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" class="rb"/><circle cx="60" cy="60" r="50" class="rf" pathLength="100" style="--v:${score*100}"/></svg><b><span data-n="${score*100}">${f(score*100)}</span>%</b><span class="small mute">kelengkapan<br>(sebagian = ½)</span>
  <div class="legend" style="justify-content:center">${Object.entries(STT).map(([k,[l,c]])=>`<span><span class="tag ${c}">${cnt[k]} ${l}</span></span>`).join('')}</div></div>
 <div class="card twrap"><table class="req"><thead><tr><th>No</th><th>Data</th><th>H</th><th>G</th><th>Status</th><th>Bukti / catatan</th></tr></thead><tbody>
 ${REQ.map(r=>`<tr><td>${r[0]}</td><td><b>${r[2]}</b><br><span class="small mute">${r[1]}</span></td><td>${r[3]?'✓':''}</td><td>${r[4]?'✓':''}</td><td><span class="tag ${STT[r[5]][1]}">${STT[r[5]][0]}</span></td><td class="small">${r[6]}</td></tr>`).join('')}</tbody></table></div></div></section>
 <section class="sec"><div class="hd"><h2>Uji silang hipotesis Laporan Pendahuluan</h2><p class="mute">Simulator portal dijalankan ulang dengan asumsi yang sama dengan LP (diesel minimum absolut, efisiensi baterai 88%, yield Eilode Okt 5,47 kWh/kWp untuk Rote & Sabu). Bila hasil sejalan, simulator bisa dipakai untuk diskusi cepat sebelum HOMER.</p></div>
 <div class="card twrap"><table><thead><tr><th>Sistem</th><th>Konfigurasi</th><th>Laporan Pendahuluan</th><th>Simulator portal</th><th>Asumsi</th></tr></thead><tbody>${validRows()}</tbody></table>
 <p class="note" style="margin-top:10px"><b>Temuan:</b> bila asumsinya disamakan, hasil simulator portal sejalan dengan LP dalam ±2 poin di ketiga sistem. Angka Ndao S2 di LP (39–42%) hanya tercapai bila diesel dibiarkan menyala terus (${pc(gOff.re,1)}). Dengan inverter baterai grid-forming, perangkat yang sama memberi ${pc(gOn.re,1)} dan diesel bisa padam ±${f(gOn.offH,1)} jam per hari: jam operasi mesin tua Ndao berkurang. Spesifikasi inverter layak ditetapkan sejak S2.</p></div></section>`}

/* ---------- animasi & interaksi setelah render ---------- */
function countUp(root){root.querySelectorAll('[data-n]').forEach(el=>{const to=+el.dataset.n,dec=+(el.dataset.dec||0);if(RED){el.textContent=f(to,dec);return}
 const t0=performance.now(),dur=1100;const step=t=>{const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);el.textContent=f(to*e,dec);if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)})}
function reveal(root){const els=root.querySelectorAll('.rv,.tr,.ring,.stg');if(RED||!('IntersectionObserver' in window)){els.forEach(e=>e.classList.add('in'));return}
 const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.15});els.forEach(e=>io.observe(e))}
function applyLayer(root){const m=root.querySelector('.map2');if(!m)return;m.dataset.layer=st.lay;
 ISL.forEach(s=>{const g=m.querySelector(`.mk[data-isl="${s.k}"]`);if(!g)return;const sc=scaleOf(st.lay,s),r=R0*sc+8,[dx,dy]=s.dir,len=Math.hypot(dx,dy);
  g.querySelector('.bub').style.transform=`scale(${sc})`;const lb=g.querySelector('.lbl');lb.style.transform=`translate(${dx/len*r+(dx<-.3?-2:dx>.3?2:0)}px,${dy/len*r+(dy>.3?10:dy<-.3?-14:4)}px)`;
  lb.setAttribute('text-anchor',dx<-.3?'end':dx>.3?'start':'middle');lb.querySelector('.v').textContent=LAYERS[st.lay].lab(s)});
 const lg=root.querySelector('#legend2');if(lg)lg.innerHTML=legendHtml()}
function selIsl(root,k){st.isl=k;root.querySelectorAll('[data-isl]').forEach(e=>e.classList.toggle('sel',e.dataset.isl===k));const p=root.querySelector('#ipanel');
 if(p){p.classList.remove('swap');void p.offsetWidth;p.innerHTML=islPanel(k);p.classList.add('swap');countUp(p);if(window.bindChartsExt)window.bindChartsExt(p)}}
function bindMap(root){const m=root.querySelector('.map2');if(!m)return;const tip=m.querySelector('#mtip');
 applyLayer(root);selIsl(root,st.isl);
 m.addEventListener('click',e=>{const t=e.target.closest('[data-isl]');if(t)selIsl(root,t.dataset.isl)});
 const cmp=root.querySelector('.cmp');if(cmp){cmp.addEventListener('click',e=>{const t=e.target.closest('tr[data-isl]');if(t)selIsl(root,t.dataset.isl)});cmp.addEventListener('keydown',e=>{const t=e.target.closest('tr[data-isl]');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();selIsl(root,t.dataset.isl)}})}
 m.addEventListener('keydown',e=>{const t=e.target.closest('.mk');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();selIsl(root,t.dataset.isl)}});
 m.addEventListener('pointermove',e=>{const t=e.target.closest('[data-isl]');if(!t){tip.classList.remove('on');return}const s=IK[t.dataset.isl],r=m.getBoundingClientRect();
  tip.innerHTML=`<b>${s.n}</b> · ${s.scope}<br>${LAYERS[st.lay].t}: ${LAYERS[st.lay].lab(s)}<br><span class="mute2">klik untuk analisa</span>`;tip.style.left=(e.clientX-r.left)+'px';tip.style.top=(e.clientY-r.top)+'px';tip.classList.add('on')});
 m.addEventListener('pointerleave',()=>tip.classList.remove('on'))}
function after(v,root){if(!document.getElementById('i-ship'))document.body.insertAdjacentHTML('afterbegin',SPRITE);countUp(root);reveal(root);if(v==='peta')bindMap(root)}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const root=document.getElementById('app');
 if(b.dataset.lay){st.lay=b.dataset.lay;root.querySelectorAll('[data-lay]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.lay===st.lay));applyLayer(root);return}
 if(b.dataset.ipn){const i=ISL.findIndex(s=>s.k===st.isl),n=ISL[(i+(+b.dataset.ipn)+ISL.length)%ISL.length].k;selIsl(root,n);return}
 if(b.dataset.ek){sel2.k=b.dataset.ek;window.DASH.rerender&&window.DASH.rerender();return}});

window.DASH={VIEWS:[['peta','Peta'],['biaya','BBM & biaya'],['studi','Alur studi']],VF:{peta:vPeta,biaya:vBiaya,studi:vStudi},after,mapSvg,pct,IK,SPRITE};
})();
