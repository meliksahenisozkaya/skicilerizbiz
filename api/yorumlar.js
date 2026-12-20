import { put, list, del } from '@vercel/blob';

// Pist Defteri: ziyaretçi yorumları (Vercel Blob)
// GET    /api/yorumlar            -> son 40 yorum
// POST   /api/yorumlar            -> {name, msg, emoji} yeni yorum
// DELETE /api/yorumlar?id=...     -> yorum siler (x-admin-key başlığı ile)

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

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    if (req.method === 'GET') {
      const { blobs } = await list({ prefix: 'yorumlar/', limit: 40 });
      const items = (await Promise.all(blobs.map(async b => {
        try { const r = await fetch(b.url); const j = await r.json(); return { ...j, id: b.pathname }; } catch { return null; }
      }))).filter(Boolean);
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ items });
    }

    if (req.method === 'POST') {
      let body = req.body || {};
      if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
      if (body.website) return res.status(200).json({ ok: true }); // bot tuzağı
      const name = clean(body.name, 30), msg = clean(body.msg, 400);
      const emoji = EMOJIS.includes(body.emoji) ? body.emoji : '⛷️';
      if (name.length < 2) return res.status(400).json({ error: 'Adını yaz, yeti kim olduğunu bilmek istiyor 🦍' });
      if (msg.length < 2) return res.status(400).json({ error: 'Mesaj boş kaldı, bir şeyler yaz ✍️' });
      if (/https?:\/\/|www\.|\.(com|net|org|tr|xyz|ru)\b/i.test(name + ' ' + msg)) return res.status(400).json({ error: 'Link paylaşmak yasak, yeti linklerden korkuyor 🔗' });
      if (isBad(name) || isBad(msg)) return res.status(400).json({ error: 'Bu kelimeleri yeti bile kullanmıyor 🙈 Lütfen güzel bir şey yaz.' });
      const t = Date.now();
      const id = `yorumlar/${String(9999999999999 - t).padStart(13, '0')}-${Math.random().toString(36).slice(2, 8)}.json`;
      const item = { name, msg, emoji, t };
      await put(id, JSON.stringify(item), { access: 'public', contentType: 'application/json', addRandomSuffix: false });
      return res.status(200).json({ ok: true, item: { ...item, id } });
    }

    if (req.method === 'DELETE') {
      const key = req.headers['x-admin-key'];
      if (!process.env.ADMIN_KEY || key !== process.env.ADMIN_KEY) return res.status(403).json({ error: 'Yetkin yok' });
      const id = String(req.query.id || '');
      if (!/^yorumlar\/[\w-]+\.json$/.test(id)) return res.status(400).json({ error: 'Geçersiz yorum' });
      await del(id);
      return res.status(200).json({ ok: true });
    }

    res.setHeader('Allow', 'GET, POST, DELETE');
    return res.status(405).json({ error: 'Desteklenmiyor' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Defter şu an açılamadı, biraz sonra tekrar dene.' });
  }
}
