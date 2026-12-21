// Türkiye'deki kayak merkezleri. Konumlar yaklaşık merkez noktası; r = tanıma yarıçapı (km).
export const MERKEZLER = [
  { id: 'erciyes', ad: 'Erciyes', il: 'Kayseri', lat: 38.545, lon: 35.505, r: 11 },
  { id: 'uludag', ad: 'Uludağ', il: 'Bursa', lat: 40.105, lon: 29.130, r: 9 },
  { id: 'palandoken', ad: 'Palandöken', il: 'Erzurum', lat: 39.853, lon: 41.285, r: 7 },
  { id: 'konakli', ad: 'Konaklı', il: 'Erzurum', lat: 39.780, lon: 41.190, r: 7 },
  { id: 'kartalkaya', ad: 'Kartalkaya', il: 'Bolu', lat: 40.590, lon: 31.785, r: 9 },
  { id: 'sarikamis', ad: 'Sarıkamış Cıbıltepe', il: 'Kars', lat: 40.298, lon: 42.625, r: 9 },
  { id: 'davraz', ad: 'Davraz', il: 'Isparta', lat: 37.787, lon: 30.757, r: 9 },
  { id: 'ilgaz', ad: 'Ilgaz Dağı', il: 'Kastamonu', lat: 41.072, lon: 33.735, r: 5 },
  { id: 'yildiztepe', ad: 'Ilgaz Yıldıztepe', il: 'Çankırı', lat: 41.058, lon: 33.800, r: 5 },
  { id: 'kartepe', ad: 'Kartepe', il: 'Kocaeli', lat: 40.662, lon: 30.097, r: 8 },
  { id: 'saklikent', ad: 'Saklıkent', il: 'Antalya', lat: 36.842, lon: 30.335, r: 8 },
  { id: 'zigana', ad: 'Zigana', il: 'Gümüşhane', lat: 40.642, lon: 39.405, r: 8 },
  { id: 'cambasi', ad: 'Çambaşı', il: 'Ordu', lat: 40.635, lon: 37.950, r: 10 },
  { id: 'ergan', ad: 'Ergan Dağı', il: 'Erzincan', lat: 39.640, lon: 39.530, r: 11 },
  { id: 'yedikuyular', ad: 'Yedikuyular', il: 'Kahramanmaraş', lat: 37.660, lon: 36.850, r: 13 },
  { id: 'hazarbaba', ad: 'Hazarbaba', il: 'Elazığ', lat: 38.400, lon: 39.300, r: 11 },
  { id: 'bozdag', ad: 'Bozdağ', il: 'İzmir', lat: 38.345, lon: 28.105, r: 9 },
  { id: 'yildizdagi', ad: 'Yıldız Dağı', il: 'Sivas', lat: 40.040, lon: 36.930, r: 11 },
  { id: 'muratdagi', ad: 'Murat Dağı', il: 'Kütahya', lat: 38.935, lon: 29.660, r: 12 },
  { id: 'keltepe', ad: 'Keltepe', il: 'Karabük', lat: 41.085, lon: 32.470, r: 9 },
  { id: 'akdag', ad: 'Akdağ', il: 'Samsun', lat: 40.810, lon: 35.900, r: 12 },
  { id: 'atabari', ad: 'Atabarı', il: 'Artvin', lat: 41.135, lon: 41.800, r: 11 },
  { id: 'kop', ad: 'Kop Dağı', il: 'Bayburt', lat: 40.030, lon: 40.480, r: 10 },
  { id: 'abali', ad: 'Abalı', il: 'Van', lat: 38.250, lon: 43.030, r: 10 },
  { id: 'yalnizcam', ad: 'Yalnızçam', il: 'Ardahan', lat: 41.075, lon: 42.470, r: 10 },
  { id: 'karacadag', ad: 'Karacadağ', il: 'Şanlıurfa', lat: 37.720, lon: 39.830, r: 11 },
  { id: 'arkut', ad: 'Arkut Dağı', il: 'Bolu', lat: 40.725, lon: 32.080, r: 10 },
  { id: 'nemrut', ad: 'Nemrut', il: 'Bitlis', lat: 38.570, lon: 42.240, r: 11 },
  { id: 'mereto', ad: 'Merga Bütan', il: 'Hakkâri', lat: 37.630, lon: 43.780, r: 12 },
  { id: 'ovit', ad: 'Ovit Dağı', il: 'Rize', lat: 40.620, lon: 40.780, r: 10 },
  { id: 'elmadag', ad: 'Elmadağ', il: 'Ankara', lat: 39.800, lon: 32.990, r: 9 },
  { id: 'hesarek', ad: 'Hesarek', il: 'Bingöl', lat: 38.960, lon: 40.580, r: 12 },
  { id: 'denizli', ad: 'Denizli Bozdağ', il: 'Denizli', lat: 37.430, lon: 29.000, r: 14 },
];

export function mesafeKm(a, b, c, d) {
  const R = 6371, r = Math.PI / 180, dLa = (c - a) * r, dLo = (d - b) * r;
  const s = Math.sin(dLa / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}
// En yakın merkez (yarıçapı içindeyse), yoksa null
export function merkezBul(lat, lon) {
  let en = null, enD = 1e9;
  for (const m of MERKEZLER) { const d = mesafeKm(lat, lon, m.lat, m.lon); if (d <= m.r && d < enD) { en = m; enD = d; } }
  return en;
}
