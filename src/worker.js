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
  ready=true;
}

async function api(req, env, url){
  try{
    await ensure(env.DB);
    if(req.method==='GET'){
      const {results}=await env.DB.prepare("SELECT id,name,msg,emoji,t FROM yorumlar ORDER BY id DESC LIMIT 40").all();
      return json({items:results});
    }
    if(req.method==='POST'){
      let body={}; try{body=await req.json();}catch{}
      if(body.website) return json({ok:true}); // bot tuzağı
      const name=clean(body.name,30), msg=clean(body.msg,400);
      const emoji=EMOJIS.includes(body.emoji)?body.emoji:'⛷️';
      if(name.length<2) return json({error:'Adını yaz, yeti kim olduğunu bilmek istiyor 🦍'},400);
      if(msg.length<2) return json({error:'Mesaj boş kaldı, bir şeyler yaz ✍️'},400);
      if(/https?:\/\/|www\.|\.(com|net|org|tr|xyz|ru)\b/i.test(name+' '+msg)) return json({error:'Link paylaşmak yasak, yeti linklerden korkuyor 🔗'},400);
      if(isBad(name)||isBad(msg)) return json({error:'Bu kelimeleri yeti bile kullanmıyor 🙈 Lütfen güzel bir şey yaz.'},400);
      const t=Date.now();
      const r=await env.DB.prepare("INSERT INTO yorumlar (name,msg,emoji,t) VALUES (?,?,?,?)").bind(name,msg,emoji,t).run();
      return json({ok:true,item:{id:r.meta.last_row_id,name,msg,emoji,t}});
    }
    if(req.method==='DELETE'){
      if(!env.ADMIN_KEY||req.headers.get('x-admin-key')!==env.ADMIN_KEY) return json({error:'Yetkin yok'},403);
      const id=Number(url.searchParams.get('id'));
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
    return env.ASSETS.fetch(req);
  }
};
