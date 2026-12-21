// ================== SANA HANGİ KAYAK / SNOWBOARD? ==================
// Soru-cevap: cevaplara göre tür, ölçü ve çizilmiş model gösterir.
(function(){
const root=document.getElementById('quiz-root'); if(!root) return;

const css=`
.quiz{flex-direction:column;justify-content:flex-start;padding-top:110px;padding-bottom:30px;min-height:auto;cursor:default}
.qbox{position:relative;z-index:3;width:min(720px,100%);background:#fff;border-radius:22px;padding:26px;box-shadow:0 24px 60px rgba(10,30,70,.25);border:2px solid #17325c}
.qbar{height:8px;border-radius:99px;background:#e5f0fb;overflow:hidden;margin-bottom:18px}
.qbar i{display:block;height:100%;background:linear-gradient(90deg,#2b6cb0,#7fbfff);transition:width .4s}
.qstep{font-weight:800;font-size:.8rem;letter-spacing:.15em;text-transform:uppercase;opacity:.55}
.qtitle{font-size:clamp(1.3rem,4vw,1.8rem);font-weight:900;margin:6px 0 4px}
.qhelp{opacity:.7;font-weight:600;margin-bottom:16px}
.qopts{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}
.qopt{font:inherit;text-align:left;color:#17325c;background:#f7fbff;border:2px solid #cfe0f5;border-radius:16px;padding:14px 16px;cursor:pointer;transition:transform .15s,border-color .15s,background .15s}
.qopt:hover{transform:translateY(-2px);border-color:#2b6cb0;background:#fff}
.qopt b{display:block;font-size:1.05rem}
.qopt span{display:block;font-size:.85rem;opacity:.7;margin-top:3px}
.qopt em{float:right;width:46px;height:46px;margin-left:10px;border-radius:12px;background:#eef5fd;display:grid;place-items:center}
.qopt em svg{width:34px;height:34px;display:block}
.qrange{display:flex;align-items:center;gap:16px;margin:10px 0 18px}
.qrange input{flex:1;accent-color:#2b6cb0;height:30px}
.qrange output{font-size:1.8rem;font-weight:900;min-width:110px;text-align:right}
.qnav{display:flex;justify-content:space-between;gap:10px;margin-top:18px}
.qbtn{font:inherit;font-weight:900;font-size:15px;border-radius:999px;padding:11px 20px;cursor:pointer;border:2px solid #17325c;background:#fff;color:#17325c}
.qbtn.pri{background:linear-gradient(180deg,#2b6cb0,#17325c);color:#fff;border-color:#17325c}
.qbtn:disabled{opacity:.35;cursor:default}
.qres h3{font-size:clamp(1.5rem,5vw,2.2rem);font-weight:900;line-height:1.1}
.qres .tag{display:inline-block;padding:4px 12px;border-radius:999px;background:#dff1ff;font-weight:800;font-size:.85rem;margin-bottom:8px}
.qres p.why{margin-top:8px;line-height:1.45;opacity:.85}
.qmodel{margin:18px 0 6px;background:linear-gradient(180deg,#f3f8ff,#e6f0fb);border-radius:18px;padding:14px;overflow:hidden}
.qmodel svg{width:100%;height:auto;display:block}
.qmodel .draw{stroke-dasharray:3000;stroke-dashoffset:3000;animation:qdraw 1.6s ease forwards}
@keyframes qdraw{to{stroke-dashoffset:0}}
.qmodel .fillin{opacity:0;animation:qfade .8s .9s ease forwards}
@keyframes qfade{to{opacity:1}}
.qspecs{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:12px}
.qspec{background:#f7fbff;border:2px solid #e1ecf8;border-radius:14px;padding:10px 12px}
.qspec small{display:block;font-weight:800;opacity:.55;font-size:.75rem;text-transform:uppercase;letter-spacing:.08em}
.qspec b{font-size:1.15rem}
.qtips{margin-top:14px;padding-left:20px;line-height:1.5}
.qtips li{margin-top:4px}
.qnote{margin-top:12px;font-size:.82rem;opacity:.6}
.qalt{margin-top:10px;font-weight:700}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

root.innerHTML=`<section class="quiz" id="quiz">
  <div class="head"><small>Ekipman Rehberi</small><h2>Sana hangi kayak / snowboard?</h2></div>
  <div class="qbox" id="qbox"></div>
</section>`;
const box=document.getElementById('qbox');

const A={};
const Q=[
 {k:'spor',t:'Ne kayıyorsun?',h:'Önce aracını seç, gerisini birlikte bulalım.',o:[
   {v:'kayak',e:'<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#17325c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 34L30 10q3-3 6 0"/><path d="M12 40L36 16q3-3 6 0"/><path d="M14 8l14 30M24 6l14 28" stroke="#2b6cb0" stroke-width="2"/><circle cx="28" cy="38" r="2.2" stroke="#2b6cb0" stroke-width="2"/><circle cx="38" cy="34" r="2.2" stroke="#2b6cb0" stroke-width="2"/></svg>',b:'Kayak',s:'İki ayrı kayak, batonlar'},
   {v:'board',e:'<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#17325c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="18" width="38" height="12" rx="6" transform="rotate(-28 24 24)" fill="#cfe6ff"/><path d="M15 22l4 7M28 15l4 7" stroke="#2b6cb0" stroke-width="3"/></svg>',b:'Snowboard',s:'Tek tahta, yan duruş'}]},
 {k:'seviye',t:'Seviyen ne?',h:'Dürüst ol, yeti kimseye söylemez.',o:[
   {v:1,e:'<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#17325c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="24" r="9" fill="#2e9e5b" stroke="none"/><rect x="28" y="15" width="17" height="17" rx="2" fill="#2b6cb0" stroke="none"/></svg>',b:'Yeni başlıyorum',s:'İlk sezonlarım, yeşil/mavi pist'},
   {v:2,e:'<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#17325c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="12" y="12" width="24" height="24" rx="3" fill="#d64545" stroke="none"/></svg>',b:'Orta',s:'Kırmızı pistte rahatım'},
   {v:3,e:'<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#17325c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M24 7L41 24L24 41L7 24Z" fill="#17325c" stroke="none"/></svg>',b:'İleri',s:'Siyah pist, her kar türü'},
   {v:4,e:'<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#17325c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 10L25 24L14 38L3 24Z" fill="#17325c" stroke="none"/><path d="M34 10L45 24L34 38L23 24Z" fill="#17325c" stroke="none"/></svg>',b:'Uzman',s:'Dik, dar, derin… fark etmez'}]},
 {k:'arazi',t:'En çok nerede kayıyorsun / kaymak istiyorsun?',h:'Kayağın ya da board\'un şeklini en çok bu belirler.',o:[
   {v:'pist',e:'<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#17325c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 40L43 12V40Z" fill="#e8f4ff"/><path d="M14 40L43 19M23 40L43 26M32 40L43 33" stroke="#2b6cb0" stroke-width="2"/></svg>',b:'Hazır pist',s:'Düzgün sıkıştırılmış kar'},
   {v:'her',e:'<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#17325c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 40L18 15L26 26L32 18L45 40Z" fill="#cfe6ff"/><path d="M13 23.5L18 15L22.5 21L19 23L16 21Z" fill="#fff"/><circle cx="34" cy="33" r="1.4" fill="#2b6cb0" stroke="none"/><circle cx="28" cy="35" r="1.4" fill="#2b6cb0" stroke="none"/><circle cx="38" cy="36" r="1.4" fill="#2b6cb0" stroke="none"/></svg>',b:'Her yer biraz',s:'Pist + kenarlarda biraz derin kar'},
   {v:'derin',e:'<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#17325c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 40V33q7-9 14-2q7-9 14-1q7-8 14 0V40Z" fill="#fff"/><path d="M24 6v16M17 10l14 8M31 10l-14 8" stroke="#2b6cb0" stroke-width="2.2"/></svg>',b:'Derin kar (powder)',s:'Pist dışı, yumuşak kalın kar'},
   {v:'park',e:'<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#17325c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 41H18Q34 41 41 18V41" fill="#e8f4ff"/><path d="M3 41H45"/><path d="M5 16H27M9 16v11M23 16v11" stroke="#2b6cb0" stroke-width="3"/></svg>',b:'Park',s:'Atlama, rail, box, numaralar'},
   {v:'tur',e:'<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#17325c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 42L22 10L44 42" fill="#e8f4ff"/><path d="M14 38l8-5-6-5 8-6-4-6" stroke="#2b6cb0" stroke-width="2.2" stroke-dasharray="2 4"/><path d="M22 10V3l7 2.5L22 8" fill="#d64545" stroke-width="2"/></svg>',b:'Dağa çıkıp inmek',s:'Teleferiksiz, tırmanıp kayma (touring)'}]},
 {k:'tarz',t:'Kayış tarzın nasıl?',h:'Aynı arazide bile farklı model ister.',o:[
   {v:'sakin',e:'<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#17325c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M24 4c14 6 14 14 0 20s-14 14 0 20" stroke="#2b6cb0" stroke-width="3"/></svg>',b:'Sakin ve keyifli',s:'Rahat dönüşler, manzara'},
   {v:'hizli',e:'<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#17325c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M30 4L18 12L30 20L18 28L30 36L20 44" stroke="#2b6cb0" stroke-width="3"/><path d="M38 10h6M36 22h8M38 34h6" stroke-width="2"/></svg>',b:'Hızlı ve keskin',s:'Kenar üstünde sert dönüşler'},
   {v:'oyun',e:'<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#17325c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M38 18A16 16 0 1 0 40 28" stroke="#2b6cb0" stroke-width="3"/><path d="M33 17h6v-6" stroke="#2b6cb0" stroke-width="3"/><text x="24" y="29" text-anchor="middle" font-size="11" font-weight="900" fill="#17325c" stroke="none" font-family="system-ui,sans-serif">360</text></svg>',b:'Oyuncu',s:'Zıplama, kayma, numara'}]},
 {k:'boy',t:'Boyun kaç?',h:'Uzunluğu boyuna göre hesaplayacağım.',range:{min:120,max:205,def:172,unit:'cm'}},
 {k:'ayak',t:'Ayak numaran kaç?',h:'Büyük ayaklar için geniş (wide) board gerekir, yoksa parmak ucu kara sürter.',range:{min:34,max:48,def:41,unit:'numara'},only:'board'},
];
const steps=()=>Q.filter(q=>!q.only||q.only===A.spor);
let idx=0;

function render(){
  const S=steps(); if(idx>=S.length) return result();
  const q=S[idx]; const pct=Math.round(idx/S.length*100);
  let h=`<div class="qbar"><i style="width:${pct}%"></i></div><div class="qstep">Soru ${idx+1} / ${S.length}</div><div class="qtitle">${q.t}</div><div class="qhelp">${q.h}</div>`;
  if(q.range){const v=A[q.k]??q.range.def;
    h+=`<div class="qrange"><input type="range" id="qr" min="${q.range.min}" max="${q.range.max}" value="${v}"><output id="qo">${v} ${q.range.unit}</output></div>`;
  } else {
    h+=`<div class="qopts">${q.o.map((o,i)=>`<button class="qopt" data-i="${i}"><em>${o.e}</em><b>${o.b}</b><span>${o.s}</span></button>`).join('')}</div>`;
  }
  h+=`<div class="qnav"><button class="qbtn" id="qback" ${idx?'':'disabled'}>← Geri</button>${q.range?'<button class="qbtn pri" id="qnext">Devam →</button>':''}</div>`;
  box.innerHTML=h;
  box.querySelectorAll('.qopt').forEach(b=>b.onclick=()=>{A[q.k]=q.o[+b.dataset.i].v;idx++;render();});
  const r=document.getElementById('qr'); if(r){const o=document.getElementById('qo');r.oninput=()=>o.textContent=r.value+' '+q.range.unit;
    document.getElementById('qnext').onclick=()=>{A[q.k]=+r.value;idx++;render();};}
  document.getElementById('qback').onclick=()=>{if(idx){idx--;render();}};
}

// ---------- Öneri kuralları ----------
function recommend(){
  const lv=A.seviye, ar=A.arazi, tz=A.tarz, boy=A.boy;
  const flexTxt=['','Yumuşak (3–4/10)','Orta (5–6/10)','Sert (7–8/10)','Çok sert (8–9/10)'][lv];
  if(A.spor==='kayak'){
    let type,why,waist,prof,shape,lenAdj,alt=null;
    if(ar==='tur'){type='Touring (Dağ) Kayağı';shape='tour';waist='84–100 mm';prof='Camber + hafif uç rocker';lenAdj=-5;
      why='Hafif gövde ve touring bağlama ile topuğun serbest kalır, kayağın altına tırmanma derisi (skin) takıp dağa yürürsün; tepede bağlamayı kilitleyip inersin.';}
    else if(ar==='park'||tz==='oyun'&&ar!=='derin'){type='Park / Twin-tip Kayak';shape='twin';waist='85–100 mm';prof='Twin rocker / hafif camber';lenAdj=-8;
      why='İki ucu da kalkık olduğu için geriye doğru da kayıp inebilirsin; ortadan bağlanır, yumuşak ve affedicidir. Atlama ve rail için ideal.';}
    else if(ar==='derin'){
      if(lv===1){type='Geniş All-mountain Kayak';shape='allm';waist='95–100 mm';prof='Uçta rocker, ortada camber';lenAdj=-8;
        why='Derin kar için gerçek bir powder kayağı başlangıçta zor gelebilir. Biraz geniş bir all-mountain hem pistte öğrenmeni kolaylaştırır hem de derin karda batmadan yüzmeni sağlar.';alt='Seviye yükselince: Freeride / Powder kayağı (105 mm+)';}
      else{type='Freeride / Powder Kayağı';shape='powder';waist=lv>=3?'105–120 mm':'100–108 mm';prof='Uç ve kuyrukta rocker';lenAdj=lv>=3?+3:-2;
        why='Geniş bel ve kalkık (rocker) uçlar sayesinde derin karın üstünde batmadan "yüzer". Dönüşleri kolaylaştırır, uzun kalıp hızda sakin durur.';}}
    else if(ar==='pist'&&tz==='hizli'){type='Carving / Pist (Race) Kayağı';shape='carve';waist=lv>=3?'66–72 mm':'70–76 mm';prof='Tam camber';lenAdj=lv>=3?-3:-10;
      why='Dar bel ve belirgin bel oyuntusu (sidecut) sayesinde kenara bastığın an keskin, ray gibi dönüşler yapar. Sert karda en iyi tutuş bu kayaklarda.';}
    else if(ar==='pist'){type='Pist / Frontside Kayak';shape='piste';waist='72–82 mm';prof='Camber, uçta hafif rocker';lenAdj=lv===1?-15:-8;
      why='Hazır pistte kolay dönen, dengeli ve kontrollü bir kayak. Yeni başlayanlar ve keyifli kayanlar için en rahat seçim.';}
    else{type='All-mountain Kayak';shape='allm';waist=lv>=3?'88–98 mm':'84–92 mm';prof='Uçta rocker, ortada camber';lenAdj=lv===1?-12:lv===2?-6:-2;
      why='Her işi yapan kayak: pistte iyi döner, kenardaki derin karda da batmaz. Tek kayakla her yere gitmek isteyenlere.';}
    if(lv===1&&lenAdj>-12&&ar!=='derin')lenAdj=Math.min(lenAdj,-12);
    if(tz==='hizli'&&ar!=='pist')lenAdj+=3;
    const L=Math.round(boy+lenAdj);
    return {kind:'kayak',type,why,shape,alt,specs:[['Uzunluk',`${L-3}–${L+3} cm`],['Bel genişliği',waist],['Profil',prof],['Sertlik',flexTxt]],
      tips:[`Uzunluk ölçüsü: kayağı dik tuttuğunda ${L<boy-10?'çenene':L<boy-3?'burnuna':L<boy+2?'alnına':'başının üstüne'} kadar gelmeli.`,
        lv===1?'Başlangıçta biraz kısa kayak dönüşü kolaylaştırır; gelişince 5–10 cm uzatırsın.':'Daha uzun kayak hızda daha sakin durur, daha kısası daha çevik döner.',
        'Satın almadan önce aynı türden bir kayağı kiralayıp denemek en garantisi.'],L};
  } else {
    let type,why,prof,shape,adj,alt=null;
    if(ar==='tur'){type='Splitboard';shape='split';prof='Hybrid camber, directional';adj=+1;
      why='Ortadan ikiye ayrılan board: çıkarken iki kayak gibi kullanıp tırmanma derisiyle dağa yürürsün, tepede birleştirip snowboard olarak inersin.';}
    else if(ar==='park'||(tz==='oyun'&&ar!=='derin')){type='Freestyle / Park Board';shape='twin';prof='Hybrid (rocker ortada) veya flat';adj=-4;
      why='Burnu ve kuyruğu aynı (true twin) olduğu için iki yöne de kayabilirsin. Yumuşak esneme numaraları ve inişleri affeder.';}
    else if(ar==='derin'){type='Freeride / Powder Board';shape='powder';prof='Directional, geriye kaydırılmış bağlama, uçta rocker';adj=lv===1?+1:+4;
      why='Geniş burun ve geride duran bağlamalar sayesinde burnu derin karın üstünde kalır, bacakların yorulmaz. Kırlangıç kuyruk (swallowtail) karda batmayı kolaylaştırır.';
      if(lv===1)alt='Yeni başlıyorsan önce bir all-mountain ile pistte temeli at, powder board\'u sonra al.';}
    else if(ar==='pist'&&tz==='hizli'){type='Carving / Directional Board';shape='carve';prof='Tam camber, sert';adj=+2;
      why='Sert gövde ve tam camber kenara bastığında keskin, derin dönüşler yapar. Hızda sallanmaz.';}
    else{type='All-mountain Board';shape='allm';prof='Hybrid camber, directional twin';adj=lv===1?-3:0;
      why='Pistte, kenarda ve biraz parkta iş görür. Tek board\'la her yere gitmek isteyenler için en dengeli seçim.';}
    if(lv===1)adj-=2; if(lv===4)adj+=2;
    const L=Math.round(boy*0.88+adj), wide=A.ayak>=45, edge=A.ayak===44;
    return {kind:'board',type,why,shape,alt,wide,specs:[['Uzunluk',`${L-2}–${L+2} cm`],['Genişlik',wide?'Wide (geniş, W)':edge?'Normal / Mid-wide':'Normal'],['Profil',prof],['Sertlik',flexTxt]],
      tips:[`Board dik tutulduğunda yaklaşık ${L<boy*0.87?'köprücük kemiğinle çenen arasına':'çenenle burnun arasına'} gelmeli.`,
        wide?`Ayak numaran ${A.ayak}: botların taşmasın diye mutlaka "wide" model seç.`:edge?`Ayak numaran ${A.ayak}: sınırdasın; botun büyükse "mid-wide" bir modele de bak.`:`Ayak numaran ${A.ayak}: normal genişlik yeterli.`,
        lv===1?'İlk board\'da yumuşak esneme düşmeleri azaltır, dönüşü kolaylaştırır.':'Daha sert board hızda daha sakin, daha yumuşağı daha oyuncu olur.'],L};
  }
}

// ---------- Model çizimi (üstten + yandan görünüm) ----------
function modelSVG(r){
  const C={piste:'#2b6cb0',carve:'#d64545',allm:'#2f855a',powder:'#805ad5',twin:'#dd6b20',tour:'#319795',split:'#319795'}[r.shape]||'#2b6cb0';
  const X0=60,X1=840,Y=95; // üstten görünüm ekseni
  let top='',side='',extra='';
  if(r.kind==='kayak'){
    // genişlikler (uç, bel, kuyruk) yarım değer, piksel
    const w={piste:[30,20,27],carve:[33,16,29],allm:[32,24,30],powder:[38,32,36],twin:[30,24,30],tour:[30,23,28]}[r.shape].map(v=>v*.62);
    const tipRise={piste:16,carve:12,allm:20,powder:30,twin:22,tour:18}[r.shape], tailRise=r.shape==='twin'?22:r.shape==='powder'?16:6;
    const one=(dy)=>{const [a,b,c]=w; const y=Y+dy;
      return `M${X0+40} ${y-a*.6} Q${X0} ${y} ${X0+40} ${y+a*.6} C${X0+120} ${y+a} ${X0+200} ${y+a} ${X0+300} ${y+b*1.05} C${X0+420} ${y+b} ${X0+520} ${y+b} ${X1-200} ${y+c*.95} C${X1-90} ${y+c} ${X1-40} ${y+c} ${X1-20} ${y+c*.7} Q${X1} ${y} ${X1-20} ${y-c*.7} C${X1-40} ${y-c} ${X1-90} ${y-c} ${X1-200} ${y-c*.95} C${X0+520} ${y-b} ${X0+420} ${y-b} ${X0+300} ${y-b*1.05} C${X0+200} ${y-a} ${X0+120} ${y-a} ${X0+40} ${y-a*.6} Z`;};
    top=`<path class="draw fillin" d="${one(-42)}" fill="${C}" stroke="#17325c" stroke-width="3"/><path class="draw fillin" d="${one(42)}" fill="${C}" stroke="#17325c" stroke-width="3"/>
      <rect class="fillin" x="${X0+360}" y="${Y-42-14}" width="80" height="28" rx="6" fill="#17325c"/><rect class="fillin" x="${X0+360}" y="${Y+42-14}" width="80" height="28" rx="6" fill="#17325c"/>`;
    const camber=(r.shape==='carve'||r.shape==='piste')?14:r.shape==='powder'?4:8;
    side=`M${X0} ${270-tipRise} Q${X0+60} 270 ${X0+160} 270 Q${(X0+X1)/2} ${270-camber} ${X1-140} 270 Q${X1-50} 270 ${X1} ${270-tailRise}`;
  } else {
    const w={allm:[60,50,58],carve:[56,44,52],powder:[70,52,50],twin:[60,50,60],split:[62,52,58]}[r.shape];
    const [a,b,c]=w; const y=Y;
    let tail=`C${X1-40} ${y+c} ${X1} ${y+c*.6} ${X1} ${y} C${X1} ${y-c*.6} ${X1-40} ${y-c}`;
    if(r.shape==='powder') tail=`L${X1-10} ${y+c*.8} L${X1-60} ${y} L${X1-10} ${y-c*.8} L${X1-60} ${y-c}`; // kırlangıç kuyruk
    top=`<path class="draw fillin" d="M${X0+70} ${y-a} C${X0} ${y-a} ${X0} ${y-a*.6} ${X0} ${y} C${X0} ${y+a*.6} ${X0} ${y+a} ${X0+70} ${y+a} C${X0+250} ${y+b*1.05} ${X1-250} ${y+b*1.05} ${X1-60} ${y+c} ${tail} C${X1-250} ${y-b*1.05} ${X0+250} ${y-b*1.05} ${X0+70} ${y-a} Z" fill="${C}" stroke="#17325c" stroke-width="3"/>`;
    const sb=r.shape==='powder'?70:r.shape==='twin'?0:25; // bağlama geride (setback)
    top+=`<rect class="fillin" x="${(X0+X1)/2-190+sb}" y="${y-34}" width="56" height="68" rx="12" fill="#17325c" transform="rotate(12 ${(X0+X1)/2-162+sb} ${y})"/><rect class="fillin" x="${(X0+X1)/2+134+sb}" y="${y-34}" width="56" height="68" rx="12" fill="#17325c" transform="rotate(-8 ${(X0+X1)/2+162+sb} ${y})"/>`;
    if(r.shape==='split') top+=`<line class="fillin" x1="${X0+10}" y1="${y}" x2="${X1-10}" y2="${y}" stroke="#fff" stroke-width="4" stroke-dasharray="14 8"/>`;
    const nose=r.shape==='powder'?34:22, tl=r.shape==='twin'?22:r.shape==='powder'?8:14, mid=r.shape==='twin'?-6:r.shape==='carve'?12:6;
    side=`M${X0} ${270-nose} Q${X0+70} 270 ${X0+180} 270 Q${(X0+X1)/2} ${270-mid} ${X1-160} 270 Q${X1-60} 270 ${X1} ${270-tl}`;
  }
  extra=`<line x1="${X0}" y1="196" x2="${X1}" y2="196" stroke="#17325c" stroke-width="1.5" opacity=".4"/>
    <text x="${(X0+X1)/2}" y="190" text-anchor="middle" font-weight="900" font-size="20" fill="#17325c">${r.L} cm</text>
    <text x="${X0}" y="300" font-weight="800" font-size="15" fill="#17325c" opacity=".6">Yandan profil</text>
    <text x="${X0}" y="22" font-weight="800" font-size="15" fill="#17325c" opacity=".6">Üstten görünüm</text>
    <text x="${X1}" y="22" text-anchor="end" font-weight="800" font-size="15" fill="#17325c" opacity=".6">← ${r.kind==='kayak'?'Uç (ön)':'Burun (ön)'} solda</text>`;
  return `<svg viewBox="0 0 900 315"><line x1="${X0}" y1="270" x2="${X1}" y2="270" stroke="#9fb9d8" stroke-width="2" stroke-dasharray="6 6"/>
    ${top}<path class="draw" d="${side}" fill="none" stroke="${C}" stroke-width="7" stroke-linecap="round"/>${extra}</svg>`;
}

function result(){
  const r=recommend();
  box.innerHTML=`<div class="qbar"><i style="width:100%"></i></div><div class="qres">
    <div class="tag">${r.kind==='kayak'?'⛷️ Kayak önerin':'🏂 Snowboard önerin'}</div>
    <h3>${r.type}</h3>
    <p class="why">${r.why}</p>
    <div class="qmodel">${modelSVG(r)}</div>
    <div class="qspecs">${r.specs.map(s=>`<div class="qspec"><small>${s[0]}</small><b>${s[1]}</b></div>`).join('')}</div>
    ${r.alt?`<div class="qalt">💡 ${r.alt}</div>`:''}
    <ul class="qtips">${r.tips.map(t=>`<li>${t}</li>`).join('')}</ul>
    <div class="qnote">Bu öneriler genel kurallara dayanır; kilo, kar koşulu ve markaya göre değişebilir. Almadan önce bir mağazada ya da kiralık ekipmanla denemek en doğrusu.</div>
    <div class="qnav"><button class="qbtn" id="qedit">← Cevapları değiştir</button><button class="qbtn pri" id="qagain">Baştan başla ↺</button></div>
  </div>`;
  document.getElementById('qagain').onclick=()=>{for(const k in A)delete A[k];idx=0;render();};
  document.getElementById('qedit').onclick=()=>{idx=steps().length-1;render();};
}
render();
})();
