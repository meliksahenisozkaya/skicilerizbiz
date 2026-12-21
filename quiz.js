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
function modelSVG(r) {
  const kind = r && r.kind === 'board' ? 'board' : 'kayak';
  const shape = (r && r.shape) || 'allm';
  const L = r && r.L != null ? r.L : (kind === 'board' ? 156 : 172);

  const PALETTE = {
    piste:  { main: '#2b6cb0', light: '#63b3ed', dark: '#1a365d', accent: '#ebf8ff' },
    carve:  { main: '#d64545', light: '#fc8181', dark: '#742a2a', accent: '#fff5f5' },
    allm:   { main: '#2f855a', light: '#68d391', dark: '#1c4532', accent: '#f0fff4' },
    powder: { main: '#805ad5', light: '#b794f4', dark: '#44337a', accent: '#faf5ff' },
    twin:   { main: '#dd6b20', light: '#f6ad55', dark: '#7b341e', accent: '#fffaf0' },
    tour:   { main: '#319795', light: '#81e6d9', dark: '#234e52', accent: '#e6fffa' },
    split:  { main: '#319795', light: '#81e6d9', dark: '#234e52', accent: '#e6fffa' }
  };
  const col = PALETTE[shape] || PALETTE.allm;
  const INK = '#17325c';
  const X0 = 60;
  const X1 = 840;
  const f = (n) => Number(n.toFixed(2));

  function skiOutlinePath(cy, s) {
    const { xTip, xWaist, xTail, wTip, wWaist, wTail, flatTail } = s;
    const tipK = (xTip - X0) * 0.38;
    const tailK = (X1 - xTail) * 0.38;
    const s1a = xTip + (xWaist - xTip) * 0.42;
    const s1b = xWaist - (xWaist - xTip) * 0.45;
    const s2a = xWaist + (xTail - xWaist) * 0.45;
    const s2b = xTail - (xTail - xWaist) * 0.42;

    const tailTop = flatTail
      ? `C ${f(X1 - 10)} ${f(cy - wTail)}, ${X1} ${f(cy - wTail * 0.86)}, ${X1} ${f(cy - wTail * 0.36)}
         L ${X1} ${f(cy + wTail * 0.36)}
         C ${X1} ${f(cy + wTail * 0.86)}, ${f(X1 - 10)} ${f(cy + wTail)}, ${xTail} ${f(cy + wTail)}`
      : `C ${f(X1 - tailK)} ${f(cy - wTail)}, ${X1} ${f(cy - wTail * 0.62)}, ${X1} ${f(cy)}
         C ${X1} ${f(cy + wTail * 0.62)}, ${f(X1 - tailK)} ${f(cy + wTail)}, ${xTail} ${f(cy + wTail)}`;

    return `M ${X0} ${f(cy)}
      C ${X0} ${f(cy - wTip * 0.62)}, ${f(X0 + tipK)} ${f(cy - wTip)}, ${xTip} ${f(cy - wTip)}
      C ${f(s1a)} ${f(cy - wTip)}, ${f(s1b)} ${f(cy - wWaist)}, ${xWaist} ${f(cy - wWaist)}
      C ${f(s2a)} ${f(cy - wWaist)}, ${f(s2b)} ${f(cy - wTail)}, ${xTail} ${f(cy - wTail)}
      ${tailTop}
      C ${f(s2b)} ${f(cy + wTail)}, ${f(s2a)} ${f(cy + wWaist)}, ${xWaist} ${f(cy + wWaist)}
      C ${f(s1b)} ${f(cy + wWaist)}, ${f(s1a)} ${f(cy + wTip)}, ${xTip} ${f(cy + wTip)}
      C ${f(X0 + tipK)} ${f(cy + wTip)}, ${X0} ${f(cy + wTip * 0.62)}, ${X0} ${f(cy)} Z`;
  }

  function boardOutlinePath(cy, s) {
    const { xTip, xWaist, xTail, wTip, wWaist, wTail, swallow } = s;
    const tipK = (xTip - X0) * 0.4;
    const tailK = (X1 - xTail) * 0.4;
    const s1a = xTip + (xWaist - xTip) * 0.42;
    const s1b = xWaist - (xWaist - xTip) * 0.46;
    const s2a = xWaist + (xTail - xWaist) * 0.46;
    const s2b = xTail - (xTail - xWaist) * 0.42;

    const tailSection = swallow
      ? `C ${f(X1 - 24)} ${f(cy - wTail)}, ${f(X1 - 6)} ${f(cy - wTail * 0.92)}, ${X1} ${f(cy - wTail * 0.82)}
         C ${f(X1 - 15)} ${f(cy - wTail * 0.42)}, 778 ${f(cy - 8)}, 766 ${f(cy)}
         C 778 ${f(cy + 8)}, ${f(X1 - 15)} ${f(cy + wTail * 0.42)}, ${X1} ${f(cy + wTail * 0.82)}
         C ${f(X1 - 6)} ${f(cy + wTail * 0.92)}, ${f(X1 - 24)} ${f(cy + wTail)}, ${xTail} ${f(cy + wTail)}`
      : `C ${f(X1 - tailK)} ${f(cy - wTail)}, ${X1} ${f(cy - wTail * 0.62)}, ${X1} ${f(cy)}
         C ${X1} ${f(cy + wTail * 0.62)}, ${f(X1 - tailK)} ${f(cy + wTail)}, ${xTail} ${f(cy + wTail)}`;

    return `M ${X0} ${f(cy)}
      C ${X0} ${f(cy - wTip * 0.62)}, ${f(X0 + tipK)} ${f(cy - wTip)}, ${xTip} ${f(cy - wTip)}
      C ${f(s1a)} ${f(cy - wTip)}, ${f(s1b)} ${f(cy - wWaist)}, ${xWaist} ${f(cy - wWaist)}
      C ${f(s2a)} ${f(cy - wWaist)}, ${f(s2b)} ${f(cy - wTail)}, ${xTail} ${f(cy - wTail)}
      ${tailSection}
      C ${f(s2b)} ${f(cy + wTail)}, ${f(s2a)} ${f(cy + wWaist)}, ${xWaist} ${f(cy + wWaist)}
      C ${f(s1b)} ${f(cy + wWaist)}, ${f(s1a)} ${f(cy + wTip)}, ${xTip} ${f(cy + wTip)}
      C ${f(X0 + tipK)} ${f(cy + wTip)}, ${X0} ${f(cy + wTip * 0.62)}, ${X0} ${f(cy)} Z`;
  }

  function alpineBindingSVG(cx, cy, wWaist) {
    const brakeY = Math.max(wWaist + 3.5, 16);
    return `<g class="fillin" transform="translate(${cx},${cy})">
      <rect x="-78" y="-7.5" width="156" height="15" rx="4" fill="#1e293b" stroke="${INK}" stroke-width="1.2"/>
      <rect x="-40" y="-5.5" width="80" height="11" rx="2" fill="#334155"/>
      <line x1="-34" y1="0" x2="34" y2="0" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3"/>
      <g stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round" fill="none">
        <path d="M 32 -6 L 44 ${f(-brakeY)} L 56 ${f(-brakeY)}"/>
        <path d="M 32 6 L 44 ${f(brakeY)} L 56 ${f(brakeY)}"/>
      </g>
      <path d="M -82 -8.5 L -46 -11.5 C -41 -11.5, -38 -8, -38 0 C -38 8, -41 11.5, -46 11.5 L -82 8.5 C -86 7, -86 -7, -82 -8.5 Z"
            fill="url(#bindMetal)" stroke="${INK}" stroke-width="1.4"/>
      <path d="M -52 -10 L -41 -13 L -37 -9 L -44 -5 Z" fill="#cbd5e1" stroke="${INK}" stroke-width="1"/>
      <path d="M -52 10 L -41 13 L -37 9 L -44 5 Z" fill="#cbd5e1" stroke="${INK}" stroke-width="1"/>
      <rect x="-74" y="-4" width="22" height="8" rx="2.5" fill="${col.main}" stroke="${INK}" stroke-width="0.9"/>
      <rect x="-68" y="-1.8" width="10" height="3.6" rx="1" fill="#f8fafc"/>
      <circle cx="-46" cy="-5" r="1.2" fill="#1e293b"/>
      <circle cx="-46" cy="5" r="1.2" fill="#1e293b"/>
      <path d="M 34 -10 L 82 -8.5 C 88 -7.5, 92 -4.5, 92 0 C 92 4.5, 88 7.5, 82 8.5 L 34 10 C 30 9, 30 -9, 34 -10 Z"
            fill="url(#bindMetal)" stroke="${INK}" stroke-width="1.4"/>
      <path d="M 48 -6.5 L 78 -5.5 C 82 -4, 82 4, 78 5.5 L 48 6.5 Z" fill="${col.dark}" stroke="${INK}" stroke-width="1"/>
      <rect x="76" y="-4" width="14" height="8" rx="2.5" fill="${col.main}" stroke="${INK}" stroke-width="1"/>
      <line x1="54" y1="-4.5" x2="54" y2="4.5" stroke="#cbd5e1" stroke-width="1.2"/>
      <circle cx="40" cy="-5" r="1.2" fill="#1e293b"/>
      <circle cx="40" cy="5" r="1.2" fill="#1e293b"/>
    </g>`;
  }

  function touringBindingSVG(cx, cy) {
    return `<g class="fillin" transform="translate(${cx},${cy})">
      <rect x="-74" y="-8.5" width="32" height="17" rx="3.5" fill="#1e293b" stroke="${INK}" stroke-width="1.2"/>
      <path d="M -68 -10 L -50 -9 L -46 -4 L -56 -4 Z" fill="#cbd5e1" stroke="${INK}" stroke-width="1"/>
      <path d="M -68 10 L -50 9 L -46 4 L -56 4 Z" fill="#cbd5e1" stroke="${INK}" stroke-width="1"/>
      <circle cx="-55" cy="-5.2" r="1.6" fill="#f8fafc" stroke="${INK}" stroke-width="0.9"/>
      <circle cx="-55" cy="5.2" r="1.6" fill="#f8fafc" stroke="${INK}" stroke-width="0.9"/>
      <rect x="-82" y="-3" width="14" height="6" rx="2" fill="${col.main}" stroke="${INK}" stroke-width="1"/>
      <rect x="34" y="-8" width="38" height="16" rx="3.5" fill="#1e293b" stroke="${INK}" stroke-width="1.2"/>
      <rect x="42" y="-6.5" width="22" height="13" rx="4" fill="url(#bindMetal)" stroke="${INK}" stroke-width="1.2"/>
      <line x1="36" y1="-4" x2="43" y2="-4" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round"/>
      <line x1="36" y1="4" x2="43" y2="4" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round"/>
      <path d="M 60 -5 L 70 -5 L 70 5 L 60 5" fill="none" stroke="${col.light}" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="53" cy="0" r="2.2" fill="${col.main}" stroke="${INK}" stroke-width="0.9"/>
    </g>`;
  }

  function boardBindingSVG(cx, cy, angle, isSplit) {
    const puck = isSplit
      ? `<g>
           <rect x="-23" y="-26" width="46" height="22" rx="4" fill="#334155" stroke="${INK}" stroke-width="1.1"/>
           <rect x="-23" y="4" width="46" height="22" rx="4" fill="#334155" stroke="${INK}" stroke-width="1.1"/>
         </g>`
      : '';
    return `<g class="fillin" transform="translate(${cx},${cy}) rotate(${angle})">
      ${puck}
      <path d="M -21 -38 C -21 -44, 21 -44, 21 -38 L 24 34 C 24 41, 16 44, 0 44 C -16 44, -24 41, -24 34 Z"
            fill="#1e293b" fill-opacity="0.92" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="0" cy="2" r="14.5" fill="#334155" stroke="#94a3b8" stroke-width="1.1"/>
      <circle cx="-5.5" cy="-3.5" r="1.7" fill="#cbd5e1"/>
      <circle cx="5.5" cy="-3.5" r="1.7" fill="#cbd5e1"/>
      <circle cx="-5.5" cy="7.5" r="1.7" fill="#cbd5e1"/>
      <circle cx="5.5" cy="7.5" r="1.7" fill="#cbd5e1"/>
      <path d="M -25 -32 C -24 -49, 24 -49, 25 -32 C 25 -26, 20 -24, 15 -26 C 7 -31, -7 -31, -15 -26 C -20 -24, -25 -26, -25 -32 Z"
            fill="url(#bindMetal)" stroke="${INK}" stroke-width="1.5"/>
      <path d="M -16 -36 C -8 -41, 8 -41, 16 -36" fill="none" stroke="${col.main}" stroke-width="3" stroke-linecap="round"/>
      <path d="M -26 -4 C -12 -11, 12 -11, 26 -4 L 26 9 C 12 15, -12 15, -26 9 Z"
            fill="#0f172a" stroke="${INK}" stroke-width="1.4"/>
      <path d="M -18 -2 C -8 -6, 8 -6, 18 -2 L 18 6 C 8 10, -8 10, -18 6 Z"
            fill="${col.main}" stroke="${INK}" stroke-width="0.9"/>
      <rect x="17" y="-2" width="11" height="8" rx="2" fill="#e2e8f0" stroke="${INK}" stroke-width="1"/>
      <path d="M -24 26 C -11 22, 11 22, 24 26 L 23 35 C 11 39, -11 39, -23 35 Z"
            fill="#0f172a" stroke="${INK}" stroke-width="1.3"/>
      <path d="M -14 28 C -5 26, 5 26, 14 28 L 14 33 C 5 35, -5 35, -14 33 Z"
            fill="#475569"/>
      <rect x="16" y="27" width="9" height="6.5" rx="1.5" fill="#e2e8f0" stroke="${INK}" stroke-width="0.9"/>
    </g>`;
  }

  function sideProfilePath() {
    const N = 72;
    const Y0 = 270;
    const isBoard = kind === 'board';

    const cfgMap = {
      kayak: {
        piste:  { mode: 'camber', c1: 0.17, c2: 0.90, camb: 11, tip: 38, tail: 10 },
        carve:  { mode: 'camber', c1: 0.11, c2: 0.93, camb: 14, tip: 34, tail: 7  },
        allm:   { mode: 'camber', c1: 0.24, c2: 0.85, camb: 9,  tip: 42, tail: 18 },
        powder: { mode: 'camber', c1: 0.34, c2: 0.76, camb: 4,  tip: 48, tail: 30 },
        twin:   { mode: 'camber', c1: 0.22, c2: 0.78, camb: 9,  tip: 40, tail: 40 },
        tour:   { mode: 'camber', c1: 0.22, c2: 0.89, camb: 10, tip: 41, tail: 12 }
      },
      board: {
        allm:   { mode: 'camber', c1: 0.21, c2: 0.81, camb: 9,  tip: 34, tail: 28 },
        carve:  { mode: 'camber', c1: 0.14, c2: 0.87, camb: 13, tip: 29, tail: 23 },
        powder: { mode: 'camber', c1: 0.33, c2: 0.82, camb: 5,  tip: 42, tail: 19 },
        twin:   { mode: 'rocker', centerDip: 0, midRise: 11, endRise: 24 },
        split:  { mode: 'camber', c1: 0.23, c2: 0.82, camb: 9,  tip: 36, tail: 26 }
      }
    };
    const cfg = (cfgMap[kind] && cfgMap[kind][shape]) || cfgMap[kind].allm;

    function baseY(u) {
      if (cfg.mode === 'rocker') {
        const d = Math.abs(u - 0.5) * 2;
        const kick = d > 0.62 ? Math.pow((d - 0.62) / 0.38, 2.2) * cfg.endRise : 0;
        return Y0 - cfg.midRise * Math.pow(d, 2.0) - kick;
      }
      if (u < cfg.c1) {
        return Y0 - cfg.tip * Math.pow((cfg.c1 - u) / cfg.c1, 2.25);
      }
      if (u > cfg.c2) {
        return Y0 - cfg.tail * Math.pow((u - cfg.c2) / (1 - cfg.c2), 2.25);
      }
      const cu = (u - cfg.c1) / (cfg.c2 - cfg.c1);
      const s = Math.sin(Math.PI * cu);
      return Y0 - cfg.camb * s * s;
    }

    const pts = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const x = X0 + u * (X1 - X0);
      const y = baseY(u);
      const thick = 2.6 + (isBoard ? 4.2 : 5.2) * Math.pow(Math.sin(Math.PI * u), 0.72);
      pts.push({ x, y, thick });
    }

    const topPts = [];
    for (let i = 0; i <= N; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[Math.min(N, i + 1)];
      const dx = p1.x - p0.x;
      const dy = p1.y - p0.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = dy / len;
      const ny = -dx / len;
      topPts.push({
        x: pts[i].x + nx * pts[i].thick,
        y: pts[i].y + ny * pts[i].thick
      });
    }

    let d = `M ${f(topPts[0].x)} ${f(topPts[0].y)}`;
    for (let i = 1; i <= N; i++) d += ` L ${f(topPts[i].x)} ${f(topPts[i].y)}`;
    for (let i = N; i >= 0; i--) d += ` L ${f(pts[i].x)} ${f(pts[i].y)}`;
    d += ' Z';
    return d;
  }

  let defsExtra = '';
  let topViewMarkup = '';

  if (kind === 'kayak') {
    const SKI_SPECS = {
      piste:  { xTip: 145, xWaist: 468, xTail: 782, wTip: 19.5, wWaist: 13.5, wTail: 17.5, bindX: 472, flatTail: false },
      carve:  { xTip: 142, xWaist: 470, xTail: 792, wTip: 20.5, wWaist: 11.2, wTail: 18.5, bindX: 476, flatTail: true  },
      allm:   { xTip: 158, xWaist: 468, xTail: 772, wTip: 21.5, wWaist: 16.5, wTail: 19.5, bindX: 474, flatTail: false },
      powder: { xTip: 174, xWaist: 475, xTail: 760, wTip: 24.5, wWaist: 20.0, wTail: 22.0, bindX: 492, flatTail: false },
      twin:   { xTip: 155, xWaist: 450, xTail: 745, wTip: 20.0, wWaist: 16.0, wTail: 20.0, bindX: 450, flatTail: false },
      tour:   { xTip: 156, xWaist: 468, xTail: 780, wTip: 19.5, wWaist: 14.5, wTail: 17.0, bindX: 472, flatTail: false }
    };
    const spec = SKI_SPECS[shape] || SKI_SPECS.allm;
    const ys = [53, 137];

    ys.forEach((cy, idx) => {
      const pathD = skiOutlinePath(cy, spec);
      const clipId = `clipSki${idx}`;
      defsExtra += `<clipPath id="${clipId}"><path d="${pathD}"/></clipPath>`;

      const skinNotch = shape === 'tour'
        ? `<g class="fillin" fill="#f8fafc" stroke="${INK}" stroke-width="1">
             <rect x="64" y="${f(cy - 2.2)}" width="9" height="4.4" rx="2"/>
             <rect x="831" y="${f(cy - 2.4)}" width="7" height="4.8" rx="1.2"/>
           </g>`
        : '';

      const binding = shape === 'tour'
        ? touringBindingSVG(spec.bindX, cy)
        : alpineBindingSVG(spec.bindX, cy, spec.wWaist);

      topViewMarkup += `
        <g>
          <path d="${pathD}" fill="url(#topGrad)" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" class="draw fillin"/>
          <g clip-path="url(#${clipId})" class="fillin">
            <path d="M 190 ${f(cy - 30)} L 245 ${f(cy - 30)} L 210 ${f(cy + 30)} L 155 ${f(cy + 30)} Z" fill="${col.dark}" opacity="0.22"/>
            <path d="M 255 ${f(cy - 30)} L 272 ${f(cy - 30)} L 237 ${f(cy + 30)} L 220 ${f(cy + 30)} Z" fill="#ffffff" opacity="0.32"/>
            <path d="M 625 ${f(cy - 30)} L 650 ${f(cy - 30)} L 615 ${f(cy + 30)} L 590 ${f(cy + 30)} Z" fill="${col.dark}" opacity="0.18"/>
            <line x1="125" y1="${f(cy)}" x2="775" y2="${f(cy)}" stroke="${col.accent}" stroke-width="1.2" opacity="0.35"/>
            <path d="M ${X0 + 8} ${f(cy - spec.wTip * 0.45)} Q 145 ${f(cy - spec.wTip * 0.72)}, 295 ${f(cy - spec.wWaist * 0.55)}"
                  fill="none" stroke="url(#tipSheen)" stroke-width="6" stroke-linecap="round"/>
            ${shape === 'twin'
              ? `<path d="M ${X1 - 8} ${f(cy - spec.wTail * 0.45)} Q 755 ${f(cy - spec.wTail * 0.72)}, 615 ${f(cy - spec.wWaist * 0.55)}"
                       fill="none" stroke="url(#tipSheen)" stroke-width="5" stroke-linecap="round"/>`
              : ''}
            <path d="${pathD}" fill="none" stroke="#e2e8f0" stroke-width="4.2" opacity="0.88"/>
          </g>
          <path d="${pathD}" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round" class="draw"/>
          ${skinNotch}
          ${binding}
        </g>`;
    });
  } else {
    const BOARD_SPECS = {
      allm:   { xTip: 170, xWaist: 458, xTail: 740, wTip: 53, wWaist: 44, wTail: 51, b1: 342, b2: 574, a1: 15, a2: -6,  swallow: false },
      carve:  { xTip: 162, xWaist: 462, xTail: 750, wTip: 47, wWaist: 36, wTail: 45, b1: 350, b2: 580, a1: 18, a2: -3,  swallow: false },
      powder: { xTip: 196, xWaist: 476, xTail: 745, wTip: 59, wWaist: 46, wTail: 49, b1: 392, b2: 616, a1: 15, a2: -6,  swallow: true  },
      twin:   { xTip: 168, xWaist: 450, xTail: 732, wTip: 53, wWaist: 44, wTail: 53, b1: 336, b2: 564, a1: 15, a2: -15, swallow: false },
      split:  { xTip: 174, xWaist: 460, xTail: 742, wTip: 54, wWaist: 45, wTail: 52, b1: 346, b2: 576, a1: 15, a2: -6,  swallow: false }
    };
    const spec = BOARD_SPECS[shape] || BOARD_SPECS.allm;
    const cy = 95;
    const pathD = boardOutlinePath(cy, spec);
    defsExtra += `<clipPath id="clipBoard"><path d="${pathD}"/></clipPath>`;

    const splitHardware = shape === 'split'
      ? `<g class="fillin">
           <line x1="${X0}" y1="${cy}" x2="${X1}" y2="${cy}" stroke="${INK}" stroke-width="1.8"/>
           <line x1="${X0 + 2}" y1="${cy - 1.4}" x2="${X1 - 2}" y2="${cy - 1.4}" stroke="#e2e8f0" stroke-width="1"/>
           <line x1="${X0 + 2}" y1="${cy + 1.4}" x2="${X1 - 2}" y2="${cy + 1.4}" stroke="#e2e8f0" stroke-width="1"/>
           <g fill="#cbd5e1" stroke="${INK}" stroke-width="1.2">
             <rect x="65" y="${cy - 9}" width="11" height="18" rx="3"/>
             <rect x="824" y="${cy - 9}" width="11" height="18" rx="3"/>
             <rect x="230" y="${cy - 10}" width="18" height="20" rx="3"/>
             <rect x="656" y="${cy - 10}" width="18" height="20" rx="3"/>
           </g>
           <g stroke="${INK}" stroke-width="1.3">
             <line x1="234" y1="${cy - 4}" x2="244" y2="${cy + 4}"/>
             <line x1="660" y1="${cy - 4}" x2="670" y2="${cy + 4}"/>
           </g>
         </g>`
      : '';

    topViewMarkup = `
      <g>
        <path d="${pathD}" fill="url(#topGrad)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" class="draw fillin"/>
        <g clip-path="url(#clipBoard)" class="fillin">
          <path d="M 185 28 L 285 28 L 210 162 L 110 162 Z" fill="${col.dark}" opacity="0.22"/>
          <path d="M 295 28 L 322 28 L 247 162 L 220 162 Z" fill="#ffffff" opacity="0.28"/>
          <path d="M 605 28 L 650 28 L 575 162 L 530 162 Z" fill="${col.dark}" opacity="0.18"/>
          <line x1="120" y1="${cy}" x2="780" y2="${cy}" stroke="${col.accent}" stroke-width="1.5" opacity="0.32"/>
          <path d="M ${X0 + 18} ${f(cy - spec.wTip * 0.56)} Q 165 ${f(cy - spec.wTip * 0.82)}, 330 ${f(cy - spec.wWaist * 0.72)}"
                fill="none" stroke="url(#tipSheen)" stroke-width="10" stroke-linecap="round"/>
          ${shape === 'twin'
            ? `<path d="M ${X1 - 18} ${f(cy - spec.wTail * 0.56)} Q 735 ${f(cy - spec.wTail * 0.82)}, 575 ${f(cy - spec.wWaist * 0.72)}"
                     fill="none" stroke="url(#tipSheen)" stroke-width="9" stroke-linecap="round"/>`
            : ''}
          <path d="${pathD}" fill="none" stroke="#e2e8f0" stroke-width="5" opacity="0.9"/>
        </g>
        <path d="${pathD}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" class="draw"/>
        ${splitHardware}
        ${boardBindingSVG(spec.b1, cy, spec.a1, shape === 'split')}
        ${boardBindingSVG(spec.b2, cy, spec.a2, shape === 'split')}
      </g>`;
  }

  const profileD = sideProfilePath();
  const frontLabel = kind === 'board' ? '← Burun (ön) solda' : '← Uç (ön) solda';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 315" role="img" aria-label="${kind} ${shape} ${L} cm">
  <defs>
    <linearGradient id="topGrad" x1="0%" y1="0%" x2="100%" y2="12%">
      <stop offset="0%" stop-color="${col.light}"/>
      <stop offset="48%" stop-color="${col.main}"/>
      <stop offset="100%" stop-color="${col.dark}"/>
    </linearGradient>
    <linearGradient id="tipSheen" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.65"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="bindMetal" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f1f5f9"/>
      <stop offset="50%" stop-color="#94a3b8"/>
      <stop offset="100%" stop-color="#475569"/>
    </linearGradient>
    <linearGradient id="sideGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${col.light}"/>
      <stop offset="55%" stop-color="${col.main}"/>
      <stop offset="100%" stop-color="${col.dark}"/>
    </linearGradient>
    ${defsExtra}
  </defs>

  <g font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif">
    <text x="60" y="22" font-size="15" font-weight="800" fill="${INK}" opacity="0.6">Üstten görünüm</text>
    <text x="840" y="22" text-anchor="end" font-size="15" font-weight="800" fill="${INK}" opacity="0.6">${frontLabel}</text>

    ${topViewMarkup}

    <g class="fillin">
      <line x1="60" y1="196" x2="840" y2="196" stroke="${INK}" stroke-width="1.4" opacity="0.7"/>
      <line x1="60" y1="190" x2="60" y2="202" stroke="${INK}" stroke-width="1.6" opacity="0.8"/>
      <line x1="840" y1="190" x2="840" y2="202" stroke="${INK}" stroke-width="1.6" opacity="0.8"/>
      <text x="450" y="189" text-anchor="middle" font-size="20" font-weight="900" fill="${INK}">${L} cm</text>
    </g>

    <line x1="60" y1="270" x2="840" y2="270" stroke="${INK}" stroke-width="1.4" stroke-dasharray="6 5" opacity="0.35" class="fillin"/>
    <path d="${profileD}" fill="url(#sideGrad)" stroke="${INK}" stroke-width="2" stroke-linejoin="round" class="draw"/>

    <text x="60" y="305" font-size="15" font-weight="800" fill="${INK}" opacity="0.6">Yandan profil</text>
  </g>
</svg>`;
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
