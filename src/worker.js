// Skiciyiz Biz — Cloudflare Worker
// Statik dosyaları (index.html, quiz.js) sunar; /api/yorumlar Pist Defteri'ni D1 veritabanından yönetir.

import { MERKEZLER, merkezBul } from './merkezler.js';

const EMOJIS = ['⛷️', '🏂', '❄️', '🦍', '☕', '🔥'];

// Küfür / +18 filtresi
const EXACT = new Set(['sik', 'sike', 'siker', 'sikerim', 'sikeyim', 'sikim', 'siktir', 'sikik', 'sikis', 'sikiyim', 'sikmek', 'sokam',
  'amk', 'aq', 'amq', 'amcik', 'amina', 'aminako', 'got', 'gotun', 'gotune', 'gote', 'ibne', 'pic', 'pici', 'kahpe', 'kaltak', 'yarak', 'yarrak',
  'yarra', 'oc', 'orospu', 'orosbu', 'pezevenk', 'gavat', 'fahise', 'porno', 'porn', 'seks', 'sex', 'sexy', 'nude', 'nudes', 'fuck', 'fucking',
  'shit', 'bitch', 'dick', 'pussy', 'cock', 'penis', 'vajina', 'meme', 'memeler', 'gotveren', 'sikis', 'sakso', 'yavsak', 'serefsiz', 'dalyarak']);
const INSIDE = ['orospu', 'orosbu', 'aminakoy', 'aminakoya', 'ananisik', 'ananizisik', 'siktirgit', 'siktiret', 'pezevenk', 'yarrak', 'gotveren',
  'fahise', 'porno', 'amcik', 'sikerim', 'sikeyim', 'dalyarak', 'fuck', 'pussy', 'yavsak', 'serefsiz'];

function norm(s) {
  return s.toLocaleLowerCase('tr')
    .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/@/g, 'a').replace(/\$/g, 's')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
function isBad(text) {
  const n = norm(text);
  const words = n.split(/[^a-z]+/).filter(Boolean);
  if (words.some(w => EXACT.has(w))) return true;
  const joined = words.join('').replace(/(.)\1+/g, '$1');
  const joinedRaw = words.join('');
  return INSIDE.some(b => joined.includes(b.replace(/(.)\1+/g, '$1')) || joinedRaw.includes(b));
}
function clean(s, n) {
  return String(s || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
}

const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
let ready=false;
// nota kayak merkezinin adını ekle
const notGor=r=>({id:r.id,name:r.name,msg:r.msg,emoji:r.emoji,t:r.t,f:r.f,mk:MID.get(r.merkez)?.ad||''});
async function ensure(db){
  if(ready)return;
  await db.prepare("CREATE TABLE IF NOT EXISTS yorumlar (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, msg TEXT NOT NULL, emoji TEXT NOT NULL, t INTEGER NOT NULL)").run();
  // Onay sütunu: eski notlar onaylı (1) sayılır, yeniler 0 ile gelir.
  try{ await db.prepare("ALTER TABLE yorumlar ADD COLUMN ok INTEGER NOT NULL DEFAULT 1").run(); }catch(e){}
  // Nota eklenen fotoğraf (küçültülmüş JPEG, base64)
  try{ await db.prepare("ALTER TABLE yorumlar ADD COLUMN foto TEXT").run(); }catch(e){}
  // Notun yazıldığı kayak merkezi (isteğe bağlı, merkez kimliği)
  try{ await db.prepare("ALTER TABLE yorumlar ADD COLUMN merkez TEXT NOT NULL DEFAULT ''").run(); }catch(e){}
  ready=true;
}
// ---- Yönetim girişi (kullanıcı adı + şifre → 7 günlük imzalı oturum) ----
const enc=new TextEncoder();
const b64u=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
async function hmac(key,msg){
  const k=await crypto.subtle.importKey('raw',enc.encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return b64u(await crypto.subtle.sign('HMAC',k,enc.encode(msg)));
}
async function same(a,b){ // zamanlamaya dayanıklı karşılaştırma
  const r=crypto.getRandomValues(new Uint8Array(16)).join(',');
  return (await hmac(r,String(a)))===(await hmac(r,String(b)));
}
async function makeToken(env){
  const exp=Date.now()+7*24*3600*1000;
  return exp+'.'+(await hmac(env.ADMIN_PASS,'yonetim|'+exp));
}
async function isAdmin(req,env){
  const k=req.headers.get('x-admin-key')||'';
  if(!k) return false;
  if(env.ADMIN_KEY&&await same(k,env.ADMIN_KEY)) return true;
  if(!env.ADMIN_PASS) return false;
  const [exp,sig]=k.split('.');
  if(!exp||!sig||!(Number(exp)>Date.now())) return false;
  return same(sig,await hmac(env.ADMIN_PASS,'yonetim|'+exp));
}
async function login(req,env){
  if(req.method!=='POST') return json({error:'Desteklenmiyor'},405);
  if(!env.ADMIN_PASS) return json({error:'Yönetici şifresi henüz Cloudflare\'e eklenmemiş.'},503);
  await ensure(env.DB);
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS girisler (ip TEXT NOT NULL, t INTEGER NOT NULL)").run();
  const ip=req.headers.get('CF-Connecting-IP')||'?', since=Date.now()-15*60*1000;
  await env.DB.prepare("DELETE FROM girisler WHERE t<?").bind(since).run();
  const {results}=await env.DB.prepare("SELECT COUNT(*) AS n FROM girisler WHERE ip=?").bind(ip).all();
  if(results[0].n>=8) return json({error:'Çok fazla hatalı deneme. 15 dakika sonra tekrar dene.'},429);
  let body={}; try{body=await req.json();}catch{}
  const okUser=await same(String(body.user||'').trim().toLocaleLowerCase('tr'),(env.ADMIN_USER||'meliksah').toLocaleLowerCase('tr'));
  const okPass=await same(String(body.pass||''),env.ADMIN_PASS);
  if(!(okUser&&okPass)){
    await env.DB.prepare("INSERT INTO girisler (ip,t) VALUES (?,?)").bind(ip,Date.now()).run();
    return json({error:'Kullanıcı adı ya da şifre yanlış.'},401);
  }
  return json({ok:true,token:await makeToken(env)});
}

// Cloudflare Turnstile (robot doğrulaması)
async function human(token, req, env){
  if(!env.TURNSTILE_SECRET) return true; // gizli anahtar eklenene kadar atlanır
  if(!token) return false;
  const f=new FormData();
  f.append('secret',env.TURNSTILE_SECRET); f.append('response',String(token).slice(0,2048));
  const ip=req.headers.get('CF-Connecting-IP'); if(ip) f.append('remoteip',ip);
  try{
    const r=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:f});
    const j=await r.json(); return !!j.success;
  }catch(e){ return false; }
}

async function photo(req, env, url){
  await ensure(env.DB);
  const id=Number(url.searchParams.get('id'));
  if(!Number.isInteger(id)||id<1) return new Response('Bulunamadı',{status:404});
  const row=await env.DB.prepare("SELECT ok,foto FROM yorumlar WHERE id=?").bind(id).first();
  if(!row||!row.foto) return new Response('Bulunamadı',{status:404});
  // Onaylanmamış fotoğrafı sadece yönetici görebilir
  if(!row.ok&&!(await isAdmin(req,env))) return new Response('Bulunamadı',{status:404});
  const raw=atob(row.foto.split(',')[1]),bin=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bin[i]=raw.charCodeAt(i);
  return new Response(bin,{headers:{'Content-Type':'image/jpeg','Cache-Control':row.ok?'public, max-age=86400':'no-store','X-Content-Type-Options':'nosniff'}});
}

async function api(req, env, url){
  try{
    await ensure(env.DB);
    const id=Number(url.searchParams.get('id'));
    if(req.method==='GET'){
      if(url.searchParams.get('bekleyen')){
        if(!(await isAdmin(req,env))) return json({error:'Yetkin yok'},403);
        const {results}=await env.DB.prepare("SELECT id,name,msg,emoji,t,merkez,(foto IS NOT NULL) AS f FROM yorumlar WHERE ok=0 ORDER BY id DESC LIMIT 100").all();
        return json({items:results.map(notGor)});
      }
      // sayfalı liste: ?sayfa=1&adet=10
      const adet=Math.min(100,Math.max(1,parseInt(url.searchParams.get('adet'))||10));
      const sayfa=Math.max(1,parseInt(url.searchParams.get('sayfa'))||1);
      const tot=await env.DB.prepare("SELECT COUNT(*) AS n FROM yorumlar WHERE ok=1").first();
      const {results}=await env.DB.prepare("SELECT id,name,msg,emoji,t,merkez,(foto IS NOT NULL) AS f FROM yorumlar WHERE ok=1 ORDER BY id DESC LIMIT ? OFFSET ?").bind(adet,(sayfa-1)*adet).all();
      return json({items:results.map(notGor),toplam:tot.n,sayfa,sayfaSayisi:Math.max(1,Math.ceil(tot.n/adet))});
    }
    if(req.method==='POST'){
      let body={}; try{body=await req.json();}catch{}
      if(body.website) return json({ok:true,pending:true}); // bot tuzağı
      const name=clean(body.name,30), msg=clean(body.msg,400);
      const emoji=EMOJIS.includes(body.emoji)?body.emoji:'⛷️';
      if(name.length<2) return json({error:'Adını yaz, yeti kim olduğunu bilmek istiyor 🦍'},400);
      if(msg.length<2) return json({error:'Mesaj boş kaldı, bir şeyler yaz ✍️'},400);
      if(/https?:\/\/|www\.|\.(com|net|org|tr|xyz|ru)\b/i.test(name+' '+msg)) return json({error:'Link paylaşmak yasak, yeti linklerden korkuyor 🔗'},400);
      if(isBad(name)||isBad(msg)) return json({error:'Bu kelimeleri yeti bile kullanmıyor 🙈 Lütfen güzel bir şey yaz.'},400);
      if(!(await human(body.ts, req, env))) return json({error:'Robot olmadığını doğrula, sonra tekrar gönder 🤖'},400);
      const {results:pend}=await env.DB.prepare("SELECT COUNT(*) AS n FROM yorumlar WHERE ok=0").all();
      if(pend[0].n>=200) return json({error:'Onay kuyruğu dolu, biraz sonra tekrar dene.'},429);
      let foto=null;
      if(body.foto){
        foto=String(body.foto);
        if(!/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(foto)) return json({error:'Fotoğraf okunamadı, başka bir fotoğraf dene.'},400);
        if(foto.length>700000) return json({error:'Fotoğraf çok büyük.'},400);
      }
      const merkez=MID.has(body.merkez)?body.merkez:'';
      await env.DB.prepare("INSERT INTO yorumlar (name,msg,emoji,t,ok,foto,merkez) VALUES (?,?,?,?,0,?,?)").bind(name,msg,emoji,Date.now(),foto,merkez).run();
      return json({ok:true,pending:true});
    }
    if(req.method==='PATCH'){
      if(!(await isAdmin(req,env))) return json({error:'Yetkin yok'},403);
      if(!Number.isInteger(id)||id<1) return json({error:'Geçersiz yorum'},400);
      await env.DB.prepare("UPDATE yorumlar SET ok=1 WHERE id=?").bind(id).run();
      return json({ok:true});
    }
    if(req.method==='DELETE'){
      if(!(await isAdmin(req,env))) return json({error:'Yetkin yok'},403);
      if(!Number.isInteger(id)||id<1) return json({error:'Geçersiz yorum'},400);
      await env.DB.prepare("DELETE FROM yorumlar WHERE id=?").bind(id).run();
      return json({ok:true});
    }
    return json({error:'Desteklenmiyor'},405);
  }catch(e){
    console.error(e);
    return json({error:'Defter şu an açılamadı, biraz sonra tekrar dene.'},500);
  }
}

// ================== ÜYELİK · KAYITLAR · SKOR TABLOSU ==================
const b64=buf=>btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function pbkdf(pass,salt){
  const k=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveBits']);
  return crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:100000},k,256);
}
async function hashPass(p){const salt=crypto.getRandomValues(new Uint8Array(16));return b64(salt)+'.'+b64(await pbkdf(p,salt));}
async function checkPass(p,stored){const [s,h]=String(stored||'').split('.');if(!s||!h)return false;return same(b64(await pbkdf(p,unb64(s))),h);}
// Oturum: uid.exp.imza — imzaya şifre özetinin sonu da girer; şifre değişince eski oturumlar düşer
async function uyeToken(env,u){const exp=Date.now()+30*864e5;return u.id+'.'+exp+'.'+await hmac(env.ADMIN_PASS,'uye|'+u.id+'|'+exp+'|'+u.pass.slice(-16));}
async function uyeKim(req,env){
  const k=req.headers.get('x-uye')||''; const [uid,exp,sig]=k.split('.');
  if(!uid||!exp||!sig||!env.ADMIN_PASS||!(Number(exp)>Date.now())||!/^\d+$/.test(uid)) return null;
  const u=await env.DB.prepare("SELECT id,ad,email,pass FROM uyeler WHERE id=?").bind(Number(uid)).first();
  if(!u) return null;
  return (await same(sig,await hmac(env.ADMIN_PASS,'uye|'+u.id+'|'+exp+'|'+u.pass.slice(-16))))?u:null;
}
let ready2=false;
async function ensure2(db){
  if(ready2)return;
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS uyeler (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, ad TEXT NOT NULL COLLATE NOCASE UNIQUE, pass TEXT NOT NULL, t INTEGER NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS kayitlar (id INTEGER PRIMARY KEY AUTOINCREMENT, uye INTEGER NOT NULL, t INTEGER NOT NULL, sure INTEGER NOT NULL, maxhiz REAL NOT NULL, orthiz REAL NOT NULL, mesafe REAL NOT NULL, inis REAL NOT NULL, maxalt REAL, minalt REAL, egim REAL, inissay INTEGER NOT NULL DEFAULT 0, merkez TEXT NOT NULL DEFAULT '', oner INTEGER NOT NULL DEFAULT 0, rota TEXT, acik INTEGER NOT NULL DEFAULT 0)"),
    db.prepare("CREATE INDEX IF NOT EXISTS kayit_merkez ON kayitlar (merkez)"),
    db.prepare("CREATE INDEX IF NOT EXISTS kayit_uye ON kayitlar (uye)"),
    db.prepare("CREATE TABLE IF NOT EXISTS sinir (k TEXT NOT NULL, t INTEGER NOT NULL)"),
  ]);
  ready2=true;
}
// basit hız sınırı: anahtar başına pencere içinde en çok "max" işlem
async function dolu(db,k,max,ms){
  await db.prepare("DELETE FROM sinir WHERE k=? AND t<?").bind(k,Date.now()-ms).run();
  const r=await db.prepare("SELECT COUNT(*) AS n FROM sinir WHERE k=?").bind(k).first();
  return r.n>=max;
}
const isle=(db,k)=>db.prepare("INSERT INTO sinir (k,t) VALUES (?,?)").bind(k,Date.now()).run();
const num=(v,a,b)=>{v=Number(v);return Number.isFinite(v)?Math.min(b,Math.max(a,v)):null;};
const MID=new Map(MERKEZLER.map(m=>[m.id,m]));
const kayitGor=r=>({id:r.id,ad:r.ad,t:r.t,sure:r.sure,maxhiz:r.maxhiz,orthiz:r.orthiz,mesafe:r.mesafe,inis:r.inis,maxalt:r.maxalt,minalt:r.minalt,egim:r.egim,inissay:r.inissay,merkez:r.merkez,merkezAd:MID.get(r.merkez)?.ad||'',oner:r.oner,acik:r.acik});

async function uyeApi(req,env,url){
  try{
    if(!env.ADMIN_PASS) return json({error:'Üyelik sistemi henüz hazır değil.'},503);
    await ensure2(env.DB);
    const p=url.pathname, M=req.method, ip=req.headers.get('CF-Connecting-IP')||'?';
    let body={}; if(M==='POST'){try{body=await req.json();}catch{}}

    // ---- üye ol ----
    if(p==='/api/uye/kayit'&&M==='POST'){
      if(body.website) return json({error:'Kayıt yapılamadı.'},400);
      if(await dolu(env.DB,'uyeol:'+ip,5,3600e3)) return json({error:'Çok fazla deneme. Bir saat sonra tekrar dene.'},429);
      const email=String(body.email||'').trim().toLowerCase().slice(0,120), ad=clean(body.ad,20), pass=String(body.pass||'');
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({error:'Geçerli bir e-posta yaz.'},400);
      if(ad.length<2) return json({error:'Görünen adın en az 2 harf olmalı.'},400);
      if(/https?:\/\/|www\.|@/i.test(ad)||isBad(ad)) return json({error:'Bu görünen ad kullanılamaz, başka bir ad seç.'},400);
      if(pass.length<8||pass.length>100) return json({error:'Şifre en az 8 karakter olmalı.'},400);
      await isle(env.DB,'uyeol:'+ip);
      const var1=await env.DB.prepare("SELECT (SELECT COUNT(*) FROM uyeler WHERE email=?) AS e,(SELECT COUNT(*) FROM uyeler WHERE ad=?) AS a").bind(email,ad).first();
      if(var1.e) return json({error:'Bu e-posta zaten kayıtlı. Giriş yapmayı dene.'},409);
      if(var1.a) return json({error:'Bu görünen ad alınmış, başka bir ad seç.'},409);
      const h=await hashPass(pass);
      const r=await env.DB.prepare("INSERT INTO uyeler (email,ad,pass,t) VALUES (?,?,?,?)").bind(email,ad,h,Date.now()).run();
      const u={id:r.meta.last_row_id,ad,pass:h};
      return json({ok:true,ad,token:await uyeToken(env,u)});
    }
    // ---- giriş ----
    if(p==='/api/uye/giris'&&M==='POST'){
      if(await dolu(env.DB,'uyegir:'+ip,10,15*60e3)) return json({error:'Çok fazla hatalı deneme. 15 dakika sonra tekrar dene.'},429);
      const email=String(body.email||'').trim().toLowerCase();
      const u=await env.DB.prepare("SELECT id,ad,pass FROM uyeler WHERE email=?").bind(email).first();
      const ok=u?await checkPass(String(body.pass||''),u.pass):(await pbkdf('x',new Uint8Array(16)),false);
      if(!ok){await isle(env.DB,'uyegir:'+ip);return json({error:'E-posta ya da şifre yanlış.'},401);}
      return json({ok:true,ad:u.ad,token:await uyeToken(env,u)});
    }
    // ---- yönetici: geçici şifre üret ----
    if(p==='/api/uye/sifirla'&&M==='POST'){
      if(!(await isAdmin(req,env))) return json({error:'Yetkin yok'},403);
      const email=String(body.email||'').trim().toLowerCase();
      const u=await env.DB.prepare("SELECT id FROM uyeler WHERE email=?").bind(email).first();
      if(!u) return json({error:'Bu e-postayla üye yok.'},404);
      const gecici=b64(crypto.getRandomValues(new Uint8Array(9))).replace(/[+/=]/g,'x');
      await env.DB.prepare("UPDATE uyeler SET pass=? WHERE id=?").bind(await hashPass(gecici),u.id).run();
      return json({ok:true,gecici});
    }
    // ---- herkese açık: merkezler ve skor ----
    if(p==='/api/merkezler'&&M==='GET'){
      const {results}=await env.DB.prepare("SELECT merkez,COUNT(*) AS n,SUM(oner) AS o,COUNT(DISTINCT uye) AS k FROM kayitlar WHERE merkez!='' GROUP BY merkez").all();
      const s=new Map(results.map(r=>[r.merkez,r]));
      return json({items:MERKEZLER.map(m=>({...m,n:s.get(m.id)?.n||0,oner:s.get(m.id)?.o||0,kisi:s.get(m.id)?.k||0}))});
    }
    if(p==='/api/skor'&&M==='GET'){
      const tur=url.searchParams.get('tur')||'hiz', mk=url.searchParams.get('merkez')||'';
      const f=MID.has(mk)?" AND k.merkez=?":"", b=MID.has(mk)?[mk]:[];
      if(tur==='son'){
        const {results}=await env.DB.prepare("SELECT k.*,u.ad FROM kayitlar k JOIN uyeler u ON u.id=k.uye WHERE k.merkez!=''"+f+" ORDER BY k.id DESC LIMIT 30").bind(...b).all();
        return json({items:results.map(kayitGor)});
      }
      if(tur==='hiz'){
        const {results}=await env.DB.prepare("SELECT k.*,u.ad FROM kayitlar k JOIN uyeler u ON u.id=k.uye WHERE k.merkez!=''"+f+" ORDER BY k.maxhiz DESC, k.id ASC LIMIT 400").bind(...b).all();
        const gor=new Set(), out=[];
        for(const r of results){ if(gor.has(r.uye))continue; gor.add(r.uye); out.push({...kayitGor(r),v:r.maxhiz}); if(out.length>=50)break; }
        return json({items:out});
      }
      const kol=tur==='inis'?'inis':'mesafe';
      const {results}=await env.DB.prepare("SELECT u.ad,SUM(k."+kol+") AS v,COUNT(*) AS n,MAX(k.maxhiz) AS maxhiz FROM kayitlar k JOIN uyeler u ON u.id=k.uye WHERE k.merkez!=''"+f+" GROUP BY k.uye ORDER BY v DESC LIMIT 50").bind(...b).all();
      return json({items:results});
    }
    // ---- tek kayıt (rota dahil) ----
    if(p==='/api/kayit'&&M==='GET'){
      const id=Number(url.searchParams.get('id')); if(!Number.isInteger(id)||id<1) return json({error:'Bulunamadı'},404);
      const r=await env.DB.prepare("SELECT k.*,u.ad FROM kayitlar k JOIN uyeler u ON u.id=k.uye WHERE k.id=?").bind(id).first();
      if(!r) return json({error:'Bulunamadı'},404);
      const ben=await uyeKim(req,env), sahip=ben&&ben.id===r.uye;
      if(!r.acik&&!sahip&&!(await isAdmin(req,env))) return json({error:'Bu kayıt gizli.'},403);
      let rota=[]; try{rota=JSON.parse(r.rota||'[]');}catch{}
      return json({...kayitGor(r),rota,benim:!!sahip});
    }

    // ---- buradan sonrası üye girişi ister ----
    const ben=await uyeKim(req,env);
    if(p==='/api/kayit'&&M==='DELETE'){
      const id=Number(url.searchParams.get('id')); if(!Number.isInteger(id)||id<1) return json({error:'Geçersiz kayıt'},400);
      if(await isAdmin(req,env)){ await env.DB.prepare("DELETE FROM kayitlar WHERE id=?").bind(id).run(); return json({ok:true}); }
      if(!ben) return json({error:'Önce giriş yap.'},401);
      await env.DB.prepare("DELETE FROM kayitlar WHERE id=? AND uye=?").bind(id,ben.id).run();
      return json({ok:true});
    }
    if(!ben) return json({error:'Önce giriş yap.'},401);

    if(p==='/api/uye/ben'&&M==='GET'){
      const {results}=await env.DB.prepare("SELECT k.*,? AS ad FROM kayitlar k WHERE k.uye=? ORDER BY k.id DESC LIMIT 100").bind(ben.ad,ben.id).all();
      return json({ad:ben.ad,email:ben.email,kayitlar:results.map(kayitGor)});
    }
    if(p==='/api/uye/sifre'&&M==='POST'){
      if(!(await checkPass(String(body.eski||''),ben.pass))) return json({error:'Mevcut şifre yanlış.'},401);
      const yeni=String(body.yeni||''); if(yeni.length<8||yeni.length>100) return json({error:'Yeni şifre en az 8 karakter olmalı.'},400);
      const h=await hashPass(yeni);
      await env.DB.prepare("UPDATE uyeler SET pass=? WHERE id=?").bind(h,ben.id).run();
      return json({ok:true,token:await uyeToken(env,{id:ben.id,pass:h})});
    }
    // ---- kaydı skor tablosuna gönder ----
    if(p==='/api/kayit'&&M==='POST'){
      if(await dolu(env.DB,'kayit:'+ben.id,40,864e5)) return json({error:'Bugünlük kayıt sınırına ulaştın.'},429);
      const sure=num(body.sure,0,86400), maxhiz=num(body.maxhiz,0,400), orthiz=num(body.orthiz,0,400), mesafe=num(body.mesafe,0,5e5), inis=num(body.inis,0,5e4);
      if([sure,maxhiz,orthiz,mesafe,inis].includes(null)) return json({error:'Kayıt okunamadı.'},400);
      if(sure<10) return json({error:'Kayıt çok kısa. En az 10 saniye kay.'},400);
      if(maxhiz>200||orthiz>maxhiz+1||mesafe>maxhiz/3.6*sure*1.2+100) return json({error:'Bu kayıt gerçekçi görünmüyor, skor tablosuna alınamadı.'},400);
      let rota=[];
      if(Array.isArray(body.rota)) for(const q of body.rota.slice(0,500)){
        const la=num(q&&q[0],-90,90), lo=num(q&&q[1],-180,180); if(la==null||lo==null)continue;
        rota.push([Math.round(la*1e5)/1e5,Math.round(lo*1e5)/1e5]);
      }
      let merkez='';
      if(rota.length){ const s=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)]; const m=merkezBul(s(rota.map(q=>q[0])),s(rota.map(q=>q[1]))); if(m)merkez=m.id; }
      const t=Math.min(Date.now(),Math.max(Date.now()-3*864e5,Number(body.t)||Date.now()));
      await isle(env.DB,'kayit:'+ben.id);
      const r=await env.DB.prepare("INSERT INTO kayitlar (uye,t,sure,maxhiz,orthiz,mesafe,inis,maxalt,minalt,egim,inissay,merkez,oner,rota,acik) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
        .bind(ben.id,t,Math.round(sure),Math.round(maxhiz*10)/10,Math.round(orthiz*10)/10,Math.round(mesafe),Math.round(inis),num(body.maxalt,-500,9000),num(body.minalt,-500,9000),num(body.egim,0,70),Math.round(num(body.inissay,0,300)||0),merkez,merkez&&body.oner?1:0,JSON.stringify(rota),merkez?1:0).run();
      return json({ok:true,id:r.meta.last_row_id,merkez,merkezAd:MID.get(merkez)?.ad||'',acik:merkez?1:0});
    }
    return json({error:'Desteklenmiyor'},405);
  }catch(e){
    console.error(e);
    return json({error:'Şu an işlem yapılamadı, biraz sonra tekrar dene.'},500);
  }
}

export default {
  async fetch(req, env){
    const url=new URL(req.url);
    if(url.pathname==='/api/yorumlar') return api(req, env, url);
    if(url.pathname==='/api/giris') return login(req, env);
    if(url.pathname==='/api/foto') return photo(req, env, url);
    if(url.pathname.startsWith('/api/uye/')||['/api/kayit','/api/skor','/api/merkezler'].includes(url.pathname)) return uyeApi(req, env, url);
    if(url.pathname.startsWith('/api/')) return json({error:'Bulunamadı'},404);
    return env.ASSETS.fetch(req);
  }
};
