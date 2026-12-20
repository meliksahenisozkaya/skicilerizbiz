// Skiciyiz Biz — Cloudflare Worker
// Statik dosyaları (index.html, quiz.js) sunar; /api/yorumlar Pist Defteri'ni D1 veritabanından yönetir.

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
async function ensure(db){
  if(ready)return;
  await db.prepare("CREATE TABLE IF NOT EXISTS yorumlar (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, msg TEXT NOT NULL, emoji TEXT NOT NULL, t INTEGER NOT NULL)").run();
  // Onay sütunu: eski notlar onaylı (1) sayılır, yeniler 0 ile gelir.
  try{ await db.prepare("ALTER TABLE yorumlar ADD COLUMN ok INTEGER NOT NULL DEFAULT 1").run(); }catch(e){}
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

async function api(req, env, url){
  try{
    await ensure(env.DB);
    const id=Number(url.searchParams.get('id'));
    if(req.method==='GET'){
      if(url.searchParams.get('bekleyen')){
        if(!(await isAdmin(req,env))) return json({error:'Yetkin yok'},403);
        const {results}=await env.DB.prepare("SELECT id,name,msg,emoji,t FROM yorumlar WHERE ok=0 ORDER BY id DESC LIMIT 100").all();
        return json({items:results});
      }
      const {results}=await env.DB.prepare("SELECT id,name,msg,emoji,t FROM yorumlar WHERE ok=1 ORDER BY id DESC LIMIT 40").all();
      return json({items:results});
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
      await env.DB.prepare("INSERT INTO yorumlar (name,msg,emoji,t,ok) VALUES (?,?,?,?,0)").bind(name,msg,emoji,Date.now()).run();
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

export default {
  async fetch(req, env){
    const url=new URL(req.url);
    if(url.pathname==='/api/yorumlar') return api(req, env, url);
    if(url.pathname==='/api/giris') return login(req, env);
    return env.ASSETS.fetch(req);
  }
};
