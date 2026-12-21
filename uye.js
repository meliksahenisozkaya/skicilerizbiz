// Skicileriz Biz — üyelik (giriş / üye ol), API yardımcısı ve rota haritası
window.Uye = (() => {
  const K = 'skUye';
  let o = null; try { o = JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) {}
  const dinle = [];
  const haber = () => dinle.forEach(f => { try { f(o); } catch (e) {} });
  const yaz = v => { o = v; try { v ? localStorage.setItem(K, JSON.stringify(v)) : localStorage.removeItem(K); } catch (e) {} haber(); };

  async function api(path, opt = {}) {
    const h = {}; if (opt.body) h['Content-Type'] = 'application/json'; if (o) h['x-uye'] = o.token;
    let r; try { r = await fetch(path, { method: opt.method || (opt.body ? 'POST' : 'GET'), headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined, cache: 'no-store' }); }
    catch (e) { throw new Error('Bağlantı yok. İnternetini kontrol edip tekrar dene.'); }
    let j = {}; try { j = await r.json(); } catch (e) {}
    if (r.status === 401 && o && !path.startsWith('/api/uye/giris') && !path.startsWith('/api/uye/sifre')) yaz(null); // oturum bitmiş
    if (!r.ok) throw new Error(j.error || 'Şu an işlem yapılamadı.');
    return j;
  }

  // ---------- giriş / üye ol penceresi ----------
  const css = `.uyo{position:fixed;inset:0;z-index:1000;background:rgba(5,12,30,.72);display:grid;place-items:center;padding:16px;overflow:auto}
.uyk{width:min(420px,100%);background:#fff;color:#17325c;border-radius:22px;padding:22px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 30px 80px rgba(0,0,0,.45)}
.uyk h2{font-size:1.3rem;font-weight:900}
.uyt{display:grid;grid-template-columns:1fr 1fr;gap:6px;background:#eaf2fc;border-radius:999px;padding:4px;margin-top:14px}
.uyt button{font:inherit;font-weight:800;border:0;border-radius:999px;min-height:44px;background:transparent;color:#17325c;cursor:pointer}
.uyt button.on{background:#17325c;color:#fff}
.uyk label{display:block;font-weight:800;font-size:.85rem;margin-top:14px}
.uyk input[type=email],.uyk input[type=text],.uyk input[type=password]{width:100%;font:inherit;font-size:16px;padding:12px 14px;border:2px solid #cfe0f5;border-radius:12px;margin-top:6px;color:#17325c;background:#f7fbff}
.uyk input:focus{outline:3px solid #7fd3ff;border-color:#2b6cb0}
.uyk small{display:block;margin-top:5px;color:#5b7299;line-height:1.4}
.uye-err{color:#c53030;font-weight:800;margin-top:12px;min-height:1.2em}
.uya{display:flex;gap:8px;margin-top:14px}
.uya button{flex:1;font:inherit;font-weight:900;font-size:16px;min-height:48px;border-radius:999px;cursor:pointer;border:2px solid #17325c;background:#fff;color:#17325c}
.uya button.pri{background:linear-gradient(180deg,#3d8be0,#1f5fb0);border-color:#1f5fb0;color:#fff}
.uya button:disabled{opacity:.5}
.uyh{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}`;
  let cssOk = false;
  function ac(sonra) {
    if (!cssOk) { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); cssOk = true; }
    const w = document.createElement('div'); w.className = 'uyo'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', 'Üyelik');
    w.innerHTML = `<form class="uyk" novalidate>
<h2>Skor tablosuna katıl</h2>
<div class="uyt"><button type="button" data-m="giris" class="on">Giriş yap</button><button type="button" data-m="kayit">Üye ol</button></div>
<label for="uyE">E-posta</label><input id="uyE" type="email" autocomplete="email" inputmode="email" required>
<div id="uyAdW" hidden><label for="uyA">Görünen ad</label><input id="uyA" type="text" maxlength="20" autocomplete="nickname"><small>Skor tablosunda bu ad görünür. E-postan kimseye gösterilmez.</small></div>
<label for="uyP">Şifre</label><input id="uyP" type="password" autocomplete="current-password" required><small id="uyPn" hidden>En az 8 karakter.</small>
<input class="uyh" id="uyW" tabindex="-1" aria-hidden="true" autocomplete="off">
<div class="uye-err" id="uyErr" role="alert"></div>
<div class="uya"><button type="button" id="uyX">Vazgeç</button><button type="submit" class="pri" id="uyOk">Giriş yap</button></div>
<small id="uyUn">Şifreni unuttuysan site yöneticisine yaz, sana geçici şifre versin.</small>
</form>`;
    document.body.appendChild(w);
    const q = s => w.querySelector(s); let mod = 'giris';
    const kapat = () => w.remove();
    w.querySelectorAll('.uyt button').forEach(b => b.onclick = () => {
      mod = b.dataset.m; w.querySelectorAll('.uyt button').forEach(x => x.classList.toggle('on', x === b));
      q('#uyAdW').hidden = mod !== 'kayit'; q('#uyPn').hidden = mod !== 'kayit'; q('#uyUn').hidden = mod !== 'giris';
      q('#uyP').autocomplete = mod === 'kayit' ? 'new-password' : 'current-password';
      q('#uyOk').textContent = mod === 'kayit' ? 'Üye ol' : 'Giriş yap'; q('#uyErr').textContent = '';
    });
    q('#uyX').onclick = kapat;
    w.addEventListener('pointerdown', e => { if (e.target === w) kapat(); });
    w.addEventListener('keydown', e => { if (e.key === 'Escape') kapat(); });
    q('form').onsubmit = async e => {
      e.preventDefault(); const err = q('#uyErr'); err.textContent = '';
      const email = q('#uyE').value.trim(), pass = q('#uyP').value, ad = q('#uyA').value.trim();
      if (!email) { err.textContent = 'E-postanı yaz.'; q('#uyE').focus(); return; }
      if (mod === 'kayit' && ad.length < 2) { err.textContent = 'Görünen adını yaz.'; q('#uyA').focus(); return; }
      if (mod === 'kayit' && pass.length < 8) { err.textContent = 'Şifre en az 8 karakter olmalı.'; q('#uyP').focus(); return; }
      if (!pass) { err.textContent = 'Şifreni yaz.'; q('#uyP').focus(); return; }
      q('#uyOk').disabled = true;
      try {
        const j = await api(mod === 'kayit' ? '/api/uye/kayit' : '/api/uye/giris', { body: { email, pass, ad, website: q('#uyW').value } });
        yaz({ token: j.token, ad: j.ad }); kapat(); if (sonra) sonra(o);
      } catch (x) { err.textContent = x.message; } finally { q('#uyOk').disabled = false; }
    };
    setTimeout(() => q('#uyE').focus(), 50);
  }

  // ---------- rota haritası (Leaflet + OpenStreetMap; yüklenemezse sade çizim) ----------
  let lf = null;
  function leaflet() {
    if (lf) return lf;
    lf = new Promise((ok, no) => {
      const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(c);
      const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js'; s.onload = () => ok(window.L); s.onerror = () => { lf = null; no(); }; document.head.appendChild(s);
    });
    return lf;
  }
  function sadeCiz(el, rota) {
    const W = 600, H = 360, la = rota.map(p => p[0]), lo = rota.map(p => p[1]);
    const a0 = Math.min(...la), a1 = Math.max(...la), o0 = Math.min(...lo), o1 = Math.max(...lo), k = Math.cos((a0 + a1) / 2 * Math.PI / 180);
    const sx = (o1 - o0) * k || 1e-6, sy = (a1 - a0) || 1e-6, s = Math.min((W - 60) / sx, (H - 60) / sy);
    const P = rota.map(p => [(W - sx * s) / 2 + (p[1] - o0) * k * s, (H + sy * s) / 2 - (p[0] - a0) * s]);
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;background:#16284d;border-radius:inherit" role="img" aria-label="Rota çizimi"><polyline points="${P.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" fill="none" stroke="#7fd3ff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${P[0][0]}" cy="${P[0][1]}" r="8" fill="#3ccf7a"/><circle cx="${P[P.length - 1][0]}" cy="${P[P.length - 1][1]}" r="8" fill="#ff5a5a"/></svg>`;
  }
  async function harita(el, rota) {
    if (el._map) { el._map.remove(); el._map = null; }
    el.innerHTML = '';
    if (!rota || rota.length < 2) { el.innerHTML = '<div style="display:grid;place-items:center;height:100%;color:#9fc4ec;font-weight:700;text-align:center;padding:12px">Bu kayıtta çizilecek rota yok.</div>'; return; }
    try {
      const L = await leaflet();
      const m = L.map(el, { zoomControl: true, attributionControl: true, scrollWheelZoom: false });
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; OpenStreetMap' }).addTo(m);
      const pl = L.polyline(rota, { color: '#ff7a1a', weight: 5, opacity: .95 }).addTo(m);
      L.circleMarker(rota[0], { radius: 7, color: '#fff', weight: 2, fillColor: '#3ccf7a', fillOpacity: 1 }).addTo(m).bindTooltip('Başlangıç');
      L.circleMarker(rota[rota.length - 1], { radius: 7, color: '#fff', weight: 2, fillColor: '#ff5a5a', fillOpacity: 1 }).addTo(m).bindTooltip('Bitiş');
      m.fitBounds(pl.getBounds(), { padding: [24, 24], maxZoom: 16 });
      el._map = m; setTimeout(() => m.invalidateSize(), 200);
    } catch (e) { sadeCiz(el, rota); }
  }

  return {
    api, ac, harita,
    get ben() { return o; },
    cik: () => yaz(null),
    degisti: f => { dinle.push(f); f(o); },
    guncelle: v => yaz({ ...o, ...v }),
  };
})();
