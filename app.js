(() => {
  'use strict';

  const CATEGORIES = {
    offroad: { label: 'Off-road 4x4', cssVar: '--cat-offroad', fallback: '#c4622d', short: '4x4' },
    bici: { label: 'Bici', cssVar: '--cat-bici', fallback: '#256f8a', short: 'Bici' },
    alpinismo: { label: 'Alpinismo', cssVar: '--cat-alpinismo', fallback: '#2d4f7c', short: 'Alpinismo' },
    trekking: { label: 'Trekking', cssVar: '--cat-trekking', fallback: '#2d6a4f', short: 'Trekking' },
    trail: { label: 'Trail running', cssVar: '--cat-trail', fallback: '#a83c54', short: 'Trail' },
    corsa: { label: 'Corsa', cssVar: '--cat-corsa', fallback: '#b86814', short: 'Corsa' },
    gita: { label: 'Gite & Viaggi', cssVar: '--cat-gita', fallback: '#7a6234', short: 'Gita' },
  };

  const COUNTRY_IT = {
    Italy: 'Italia', France: 'Francia', Switzerland: 'Svizzera', Austria: 'Austria',
    Germany: 'Germania', Spain: 'Spagna', Portugal: 'Portogallo', Greece: 'Grecia',
    Croatia: 'Croazia', Slovenia: 'Slovenia', Montenegro: 'Montenegro', Albania: 'Albania',
    'Bosnia and Herz.': 'Bosnia ed Erzegovina', Serbia: 'Serbia', Romania: 'Romania',
    Bulgaria: 'Bulgaria', Norway: 'Norvegia', Sweden: 'Svezia', Finland: 'Finlandia',
    Iceland: 'Islanda', 'United Kingdom': 'Regno Unito', Ireland: 'Irlanda',
    Morocco: 'Marocco', Tunisia: 'Tunisia', Turkey: 'Turchia', Georgia: 'Georgia',
    Armenia: 'Armenia', Azerbaijan: 'Azerbaigian', Kazakhstan: 'Kazakistan',
    Kyrgyzstan: 'Kirghizistan', Tajikistan: 'Tagikistan', Uzbekistan: 'Uzbekistan',
    Mongolia: 'Mongolia', Nepal: 'Nepal', Argentina: 'Argentina', Chile: 'Cile',
    Peru: 'Perù', Bolivia: 'Bolivia', 'United States of America': 'Stati Uniti',
    Canada: 'Canada', Japan: 'Giappone', 'New Zealand': 'Nuova Zelanda',
    Australia: 'Australia', 'South Africa': 'Sudafrica', Namibia: 'Namibia',
  };

  const WORLD = Array.isArray(window.WORLD_ATLAS_DATA) ? window.WORLD_ATLAS_DATA : [];
  const DEMO_PHOTOS = window.DEMO_PHOTO_MAP || {
    offroad: './assets/offroad.jpg',
    dolomites: './assets/dolomites.jpg',
    bike: './assets/bike.jpg',
    trail: './assets/trail.jpg',
  };
  const ALLOW_LIVE_TILES = window.DISABLE_LIVE_TILES !== true;

  // ---------- IndexedDB Storage (handles photos & GPS tracks cleanly) ----------
  const DB_NAME = 'OrizzontiDiarioDB';
  const DB_STORE = 'state';
  const LS_KEY = 'orizzonti_diario_v2';

  function openDb() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('IndexedDB non disponibile'));
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(DB_STORE)) {
          req.result.createObjectStore(DB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveStateToStorage(payload) {
    try {
      const db = await openDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, 'readwrite');
        tx.objectStore(DB_STORE).put(payload, 'main');
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    } catch {
      try {
        localStorage.setItem(LS_KEY, JSON.stringify(payload));
      } catch {
        // Quota fallback ignored gracefully
      }
    }
  }

  async function loadStateFromStorage() {
    try {
      const db = await openDb();
      const val = await new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, 'readonly');
        const req = tx.objectStore(DB_STORE).get('main');
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      db.close();
      if (val && Array.isArray(val.adventures)) return val;
    } catch {
      // Fallback to localStorage
    }
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.adventures)) return parsed;
      }
    } catch {
      // Ignore corrupt localStorage
    }
    return null;
  }

  // ---------- Demo Seed Data ----------
  function makeDemoAdventures() {
    return [
      {
        id: 'demo-via-del-sale',
        isDemo: true,
        status: 'done',
        category: 'offroad',
        title: 'Alta Via del Sale — Limone → Monesi',
        location: 'Alpi Marittime (CN / IM)',
        country: 'Italia',
        lat: 44.132,
        lon: 7.624,
        date: '2025-07-19',
        season: 'Estate',
        gear: 'Dacia Duster 4x4 1.5 dCi',
        km: 68,
        elevGain: 1850,
        maxAlt: 2250,
        budget: 90,
        notes: 'Pista militare sterrata spettacolare sopra i 2000 m, tornanti dei Boaria e Colle della Boaria. Con la 1ª corta della Duster si sale senza stress. Prenotare il pedaggio online in estate.',
        photos: [DEMO_PHOTOS.offroad],
        track: [[44.199,7.575],[44.165,7.589],[44.151,7.612],[44.132,7.624],[44.112,7.648],[44.084,7.673],[44.066,7.716],[44.075,7.749]],
        elevProfile: [1350,1580,1870,2102,2250,2080,1920,1740,1520,1380],
        checklist: [],
      },
      {
        id: 'demo-tre-cime',
        isDemo: true,
        status: 'done',
        category: 'trekking',
        title: 'Cadini di Misurina & Giro Tre Cime',
        location: 'Dolomiti di Sesto (BL)',
        country: 'Italia',
        lat: 46.618,
        lon: 12.302,
        date: '2025-08-24',
        season: 'Estate',
        gear: 'Scarponi trekking, zaino 30L',
        km: 14.5,
        elevGain: 980,
        maxAlt: 2540,
        budget: 45,
        notes: 'Partenza all’alba prima della folla. Luce rosa incredibile sulle guglie dei Cadini dal belvedere e rientro per Forcella Lavaredo.',
        photos: [DEMO_PHOTOS.dolomites],
        track: [[46.612,12.295],[46.618,12.302],[46.625,12.313],[46.633,12.311],[46.629,12.291],[46.615,12.288]],
        elevProfile: [2320,2440,2540,2454,2380,2240,2320],
        checklist: [],
      },
      {
        id: 'demo-assietta-gravel',
        isDemo: true,
        status: 'done',
        category: 'bici',
        title: 'Colle delle Finestre & Strada dell’Assietta',
        location: 'Val Susa / Val Chisone (TO)',
        country: 'Italia',
        lat: 45.071,
        lon: 7.053,
        date: '2025-09-07',
        season: 'Estate',
        gear: 'Bici Gravel · Traccia Garmin',
        km: 84,
        elevGain: 2340,
        maxAlt: 2550,
        budget: 30,
        notes: 'Ultimi 8 km del Finestre sterrati pazzeschi, poi tutta la cresta dell’Assietta sopra i 2.200 m fino a Sestriere. Portare antivento anche ad agosto.',
        photos: [DEMO_PHOTOS.bike],
        track: [[45.118,7.068],[45.095,7.058],[45.071,7.053],[45.067,7.008],[45.063,6.952],[45.016,6.912],[44.958,6.879]],
        elevProfile: [1050,1420,1780,2178,2360,2474,2550,2390,2210,2035],
        checklist: [],
      },
      {
        id: 'demo-sorapis-trail',
        isDemo: true,
        status: 'done',
        category: 'trail',
        title: 'Trail Anello Lago del Sorapis',
        location: 'Cortina d’Ampezzo (BL)',
        country: 'Italia',
        lat: 46.519,
        lon: 12.223,
        date: '2024-06-29',
        season: 'Estate',
        gear: 'Scarpe Trail, Garmin Fenix',
        km: 22,
        elevGain: 1320,
        maxAlt: 2307,
        budget: 20,
        notes: 'Corsa in montagna tecnicissima con tratti esposti attrezzati prima del lago turchese e discesa filante da Forcella Marcuoira.',
        photos: [DEMO_PHOTOS.trail],
        track: [[46.555,12.202],[46.541,12.212],[46.526,12.228],[46.519,12.223],[46.528,12.199],[46.551,12.198]],
        elevProfile: [1790,1860,1925,2120,2307,2040,1810],
        checklist: [],
      },
      {
        id: 'demo-gran-paradiso',
        isDemo: true,
        status: 'done',
        category: 'alpinismo',
        title: 'Gran Paradiso — Vetta dal Rifugio Chabod',
        location: 'Valsavarenche (AO)',
        country: 'Italia',
        lat: 45.518,
        lon: 7.266,
        date: '2023-07-14',
        season: 'Estate',
        gear: 'Ramponi, piccozza, corda, Garmin',
        km: 16.2,
        elevGain: 2210,
        maxAlt: 4061,
        budget: 110,
        notes: 'Primo 4000 di stagione. Ghiacciaio ben innevato, passaggio finale alla Madonnina emozionante con cielo terso su tutto l’arco alpino.',
        photos: [],
        track: [[45.548,7.209],[45.534,7.232],[45.524,7.251],[45.518,7.266]],
        elevProfile: [1834,2750,3320,3780,4061],
        checklist: [],
      },
      {
        id: 'demo-marocco-wish',
        isDemo: true,
        status: 'wishlist',
        category: 'offroad',
        title: 'Piste dell’Atlante & Erg Chebbi 4x4',
        location: 'Dades, Todra, Merzouga',
        country: 'Marocco',
        lat: 31.148,
        lon: -4.013,
        date: '',
        season: 'Autunno',
        gear: 'Duster 4x4 + piastre sabbia + compressore',
        km: 2400,
        elevGain: 6500,
        maxAlt: 2920,
        budget: 1400,
        notes: 'Traghetto Genova–Tangeri, attraversamento Alto Atlante per piste sterrate, Gole del Dades, pista proibita verso Merzouga e ritorno dalla costa.',
        photos: [],
        track: [[35.759,-5.834],[33.533,-5.110],[31.547,-5.915],[31.148,-4.013],[30.919,-6.919]],
        elevProfile: [],
        checklist: [
          { text: 'Sostituzione preventiva bronzine di biella Duster', done: false },
          { text: 'Montare prefiltro decantatore gasolio + filtri di scorta', done: false },
          { text: 'Compressore 12V, manometro e piastre da sabbia', done: true },
          { text: 'Assicurazione Carta Verde Marocco e passaporto', done: false },
        ],
      },
      {
        id: 'demo-pamir-wish',
        isDemo: true,
        status: 'wishlist',
        category: 'offroad',
        title: 'Pamir Highway (M41) — Tetto del Mondo',
        location: 'Dushanbe → Corridoio Wakhan → Osh',
        country: 'Tagikistan',
        lat: 38.481,
        lon: 73.952,
        date: '',
        season: 'Estate',
        gear: '4x4 Overland · Spedizione lunga',
        km: 1250,
        elevGain: 14000,
        maxAlt: 4655,
        budget: 3500,
        notes: 'Sogno del grande viaggio: passo Ak-Baital a 4.655 m, lago Karakul, valle del Wakhan lungo il confine afghano.',
        photos: [],
        track: [[38.559,68.787],[37.491,71.553],[36.994,72.256],[38.170,73.966],[38.579,73.919],[40.514,72.816]],
        elevProfile: [],
        checklist: [
          { text: 'Permesso GBAO per il Tagikistan', done: false },
          { text: 'Riserva carburante 40L + additivo antigelo/alta quota', done: false },
          { text: 'Kit cuscinetti, cinghia servizi e manicotti di scorta', done: false },
        ],
      },
      {
        id: 'demo-lofoten-wish',
        isDemo: true,
        status: 'wishlist',
        category: 'bici',
        title: 'Bikepacking Isole Lofoten & Senja',
        location: 'Circolo Polare Artico',
        country: 'Norvegia',
        lat: 68.208,
        lon: 13.882,
        date: '',
        season: 'Estate',
        gear: 'Bici Gravel + tenda ultraleggera',
        km: 480,
        elevGain: 4200,
        maxAlt: 620,
        budget: 1100,
        notes: 'Pedalare col sole di mezzanotte da Å a Tromsø alternando tratti in bici, traghetti tra i fiordi e salite a piedi sui picchi sopra il mare.',
        photos: [],
        track: [],
        elevProfile: [],
        checklist: [
          { text: 'Borse impermeabili bikepacking + sacco a pelo 0°C', done: false },
          { text: 'Traghetti Moskenes–Bodø e Andenes–Gryllefjord', done: false },
        ],
      },
    ];
  }

  // ---------- App State ----------
  const DEFAULT_PRIVACY = {
    enabled: true,
    showRing: false,
    hideWishlist: true,
    homeLat: 41.49,
    homeLon: 13.83,
    radiusKm: 2.0,
  };

  let state = {
    profile: {
      title: 'Diario Viandante',
      subtitle: 'Vette, tracce e strade · 4x4, bici, alpinismo, trail e viaggi',
      supportUrl: '',
    },
    privacy: { ...DEFAULT_PRIVACY },
    adventures: [],
  };

  let ui = {
    view: 'map',
    statusFilter: 'all',
    catFilter: 'all',
    yearFilter: 'all',
    tracksOnly: false,
    search: '',
    sort: 'date-desc',
    selectedId: null,
    pickingMode: false,
    pickingPreset: null,
    mapLayer: 'vector',
    listLimit: 60,
    diaryMode: 'highlights',
    diaryCat: 'all',
    diaryYear: 'all',
    diarySearch: '',
    diaryLimit: 30,
    peaksGroup: 'all',
    peaksGpxOnly: false,
    peaksSearch: '',
    publicPreview: false,
    storyId: 'monte-rosa',
    storyStepIdx: 0,
    storyMode: '3d',
    editorPhotos: [],
    editorTrack: [],
    editorElevProfile: [],
    attachingToId: null,
    attachReopenDetail: true,
  };

  function getPrivacyCfg() {
    state.privacy = { ...DEFAULT_PRIVACY, ...(state.privacy || {}) };
    return state.privacy;
  }

  function isPointInPrivacyZone(lat, lon) {
    const p = getPrivacyCfg();
    if (!p.enabled || !Number.isFinite(p.homeLat) || !Number.isFinite(p.homeLon)) return false;
    return haversineKm(lat, lon, p.homeLat, p.homeLon) <= (Number(p.radiusKm) || 0);
  }

  function getEffectiveTrack(adv, applyPrivacy = ui.publicPreview) {
    if (!Array.isArray(adv?.track) || adv.track.length < 2) return [];
    if (!applyPrivacy || !getPrivacyCfg().enabled) return adv.track;
    return adv.track.filter(([lat, lon]) => !isPointInPrivacyZone(lat, lon));
  }

  function isAdventurePublicVisible(adv) {
    if (!adv) return false;
    const p = getPrivacyCfg();
    if (adv.isPrivate) return false;
    if (p.hideWishlist && adv.status === 'wishlist') return false;
    if (p.enabled && Number.isFinite(adv.lat) && Number.isFinite(adv.lon)) {
      if (adv.track?.length > 1) {
        const outside = getEffectiveTrack(adv, true);
        if (outside.length < 2) return false;
      } else if (isPointInPrivacyZone(adv.lat, adv.lon)) {
        return false;
      }
    }
    return true;
  }

  function detectHomeFromAdventures() {
    const cells = new Map();
    for (const a of state.adventures) {
      if (a.status !== 'done' || !Number.isFinite(a.lat) || !Number.isFinite(a.lon)) continue;
      const key = `${Math.round(a.lat * 50)},${Math.round(a.lon * 50)}`;
      let rec = cells.get(key);
      if (!rec) { rec = { days: new Set(), latSum: 0, lonSum: 0, n: 0 }; cells.set(key, rec); }
      rec.days.add((a.date || '').slice(0, 10));
      rec.latSum += a.lat; rec.lonSum += a.lon; rec.n += 1;
    }
    let best = null;
    for (const rec of cells.values()) {
      if (!best || rec.days.size > best.days.size) best = rec;
    }
    if (!best || best.days.size < 3) return null;
    return {
      lat: Math.round((best.latSum / best.n) * 10000) / 10000,
      lon: Math.round((best.lonSum / best.n) * 10000) / 10000,
      days: best.days.size,
    };
  }

  function buildPublicExportPayload() {
    const p = getPrivacyCfg();
    const cleaned = [];
    for (const a of state.adventures) {
      if (!isAdventurePublicVisible(a)) continue;
      const copy = structuredClone(a);
      if (p.enabled && copy.track?.length > 1) {
        copy.track = getEffectiveTrack(copy, true);
        if (copy.track.length && isPointInPrivacyZone(copy.lat, copy.lon)) {
          const mid = copy.track[Math.floor(copy.track.length / 2)];
          copy.lat = mid[0];
          copy.lon = mid[1];
        }
      }
      delete copy.isPrivate;
      cleaned.push(copy);
    }
    return {
      datasetId: state.datasetId || null,
      exportedAt: new Date().toISOString(),
      publicExport: true,
      privacyRadiusKm: p.enabled ? p.radiusKm : 0,
      profile: state.profile,
      adventures: cleaned,
    };
  }

  // ---------- Geo Helpers (Web Mercator + Haversine + Point-in-Polygon) ----------
  const MAX_LAT = 85;
  function clampLat(lat) {
    return Math.max(-MAX_LAT, Math.min(MAX_LAT, lat));
  }
  function lonToNormX(lon) {
    return (lon + 180) / 360;
  }
  function latToNormY(lat) {
    const rad = (clampLat(lat) * Math.PI) / 180;
    return (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2;
  }
  function normXToLon(nx) {
    return nx * 360 - 180;
  }
  function normYToLat(ny) {
    const n = Math.PI - 2 * Math.PI * ny;
    return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function pointInRing(lon, lat, flatRing) {
    let inside = false;
    for (let i = 0, j = flatRing.length - 2; i < flatRing.length; j = i, i += 2) {
      const xi = flatRing[i], yi = flatRing[i + 1];
      const xj = flatRing[j], yj = flatRing[j + 1];
      const intersect = yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function detectCountryFromCoords(lat, lon) {
    for (const [name, rings] of WORLD) {
      for (const ring of rings) {
        if (pointInRing(lon, lat, ring)) {
          return COUNTRY_IT[name] || name;
        }
      }
    }
    return '';
  }

  // ---------- Pure-JS EXIF Binary Parser (JPEG GPS, Altitude, DateTimeOriginal) ----------
  const asciiDecoder = new TextDecoder('ascii');
  const utf8Decoder = new TextDecoder('utf-8');

  function readAscii(view, offset, length) {
    if (offset < 0 || offset + length > view.byteLength) return '';
    const slice = new Uint8Array(view.buffer, view.byteOffset + offset, length);
    return asciiDecoder.decode(slice).replace(/\0+$/, '').trim();
  }

  function readRational(view, offset, little) {
    if (offset + 8 > view.byteLength) return 0;
    const num = view.getUint32(offset, little);
    const den = view.getUint32(offset + 4, little);
    return den ? num / den : 0;
  }

  function parseExifFromBuffer(buffer) {
    const view = new DataView(buffer);
    if (view.byteLength < 12 || view.getUint16(0, false) !== 0xffd8) return {};

    let pos = 2;
    while (pos + 4 < view.byteLength) {
      const marker = view.getUint16(pos, false);
      pos += 2;
      if (marker === 0xffda || marker === 0xffd9) break;
      if ((marker & 0xff00) !== 0xff00) break;
      const segLen = view.getUint16(pos, false);
      if (marker === 0xffe1 && segLen >= 10 && readAscii(view, pos + 2, 4) === 'Exif') {
        const tiff = pos + 8;
        if (tiff + 8 > view.byteLength) return {};
        const byteOrder = view.getUint16(tiff, false);
        const little = byteOrder === 0x4949;
        if (!little && byteOrder !== 0x4d4d) return {};
        const ifd0Offset = view.getUint32(tiff + 4, little);
        const result = {};

        const readIfd = (relOffset) => {
          const base = tiff + relOffset;
          if (base + 2 > view.byteLength) return new Map();
          const count = view.getUint16(base, little);
          const map = new Map();
          for (let i = 0; i < count; i++) {
            const entry = base + 2 + i * 12;
            if (entry + 12 > view.byteLength) break;
            const tag = view.getUint16(entry, little);
            const type = view.getUint16(entry + 2, little);
            const num = view.getUint32(entry + 4, little);
            const valField = entry + 8;
            map.set(tag, { type, num, valField });
          }
          return map;
        };

        const getTagValueOffset = (entry) => {
          const sizes = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
          const total = (sizes[entry.type] || 1) * entry.num;
          return total <= 4 ? entry.valField : tiff + view.getUint32(entry.valField, little);
        };

        const ifd0 = readIfd(ifd0Offset);
        if (ifd0.has(0x0132)) {
          const e = ifd0.get(0x0132);
          const rawDate = readAscii(view, getTagValueOffset(e), e.num);
          const m = rawDate.match(/^(\d{4}):(\d{2}):(\d{2})/);
          if (m) result.date = `${m[1]}-${m[2]}-${m[3]}`;
        }

        if (ifd0.has(0x8769)) {
          const exifPtr = view.getUint32(ifd0.get(0x8769).valField, little);
          const exifIfd = readIfd(exifPtr);
          const dtEntry = exifIfd.get(0x9003) || exifIfd.get(0x9004);
          if (dtEntry) {
            const rawDate = readAscii(view, getTagValueOffset(dtEntry), dtEntry.num);
            const m = rawDate.match(/^(\d{4}):(\d{2}):(\d{2})/);
            if (m) result.date = `${m[1]}-${m[2]}-${m[3]}`;
          }
        }

        if (ifd0.has(0x8825)) {
          const gpsPtr = view.getUint32(ifd0.get(0x8825).valField, little);
          const gps = readIfd(gpsPtr);
          const parseDms = (entry) => {
            if (!entry || entry.num < 3) return null;
            const off = getTagValueOffset(entry);
            const d = readRational(view, off, little);
            const m = readRational(view, off + 8, little);
            const s = readRational(view, off + 16, little);
            return d + m / 60 + s / 3600;
          };
          let lat = parseDms(gps.get(0x0002));
          let lon = parseDms(gps.get(0x0004));
          if (lat !== null && lon !== null && Number.isFinite(lat) && Number.isFinite(lon)) {
            const latRef = gps.has(0x0001) ? readAscii(view, getTagValueOffset(gps.get(0x0001)), 2) : 'N';
            const lonRef = gps.has(0x0003) ? readAscii(view, getTagValueOffset(gps.get(0x0003)), 2) : 'E';
            if (latRef.startsWith('S')) lat = -lat;
            if (lonRef.startsWith('W')) lon = -lon;
            if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && (lat !== 0 || lon !== 0)) {
              result.lat = Math.round(lat * 10000) / 10000;
              result.lon = Math.round(lon * 10000) / 10000;
            }
          }
          if (gps.has(0x0006)) {
            const altOff = getTagValueOffset(gps.get(0x0006));
            let alt = readRational(view, altOff, little);
            const altRef = gps.has(0x0005) ? view.getUint8(getTagValueOffset(gps.get(0x0005))) : 0;
            if (altRef === 1) alt = -alt;
            if (Number.isFinite(alt) && alt > -400 && alt < 9000) {
              result.alt = Math.round(alt);
            }
          }
        }
        return result;
      }
      if (segLen < 2) break;
      pos += segLen;
    }
    return {};
  }

  function compressImageFile(file, maxDim = 920, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        let w = img.naturalWidth || 800;
        let h = img.naturalHeight || 600;
        if (w > maxDim || h > maxDim) {
          const scale = maxDim / Math.max(w, h);
          w = Math.round(w * scale);
          h = Math.round(h * scale);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const webp = canvas.toDataURL('image/webp', quality);
        resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(new Error('Impossibile decodificare l’immagine', { cause: err }));
      };
      img.src = url;
    });
  }

  // ---------- Pure-JS Garmin FIT / ZIP / GPX / TCX / CSV Importers ----------
  function guessCategoryFromText(text, elevGain = 0, maxAlt = 0) {
    const s = (text || '').toLowerCase();
    if (/4x4|offroad|off-road|overland|duster|sterrat|driving|auto|moto/.test(s)) return 'offroad';
    if (/cycl|biking|bike|mtb|gravel|bici|ciclism|ride|bdc/.test(s)) return 'bici';
    if (/alpin|mountaineer|climb|arrampic|ghiacc|rampon|scialpin|backcountry|vetta 4000|4000/.test(s)) return 'alpinismo';
    if (/trail|skyrun|vertical|corsa in montagna/.test(s)) return 'trail';
    if (/run|corsa|jog|marat|mezza/.test(s)) return elevGain >= 350 ? 'trail' : 'corsa';
    if (/hik|trek|escursion|rifugio|sentier|walk|cammin|cima|vetta|montagn/.test(s)) return maxAlt >= 3200 ? 'alpinismo' : 'trekking';
    return 'gita';
  }

  function mapFitSport(sport, subSport, filename, elevGain, maxAlt) {
    // FIT SDK sport enum: 1=running, 2=cycling, 11=walking, 13=alpine_skiing, 16=mountaineering, 17=hiking, 31=rock_climbing
    if (sport === 2) return 'bici';
    if (sport === 1) {
      if (subSport === 3 || /trail|sky/i.test(filename) || elevGain >= 350) return 'trail';
      return 'corsa';
    }
    if (sport === 16 || sport === 31 || sport === 13 || subSport === 37) return 'alpinismo';
    if (sport === 17 || sport === 11) return maxAlt >= 3200 ? 'alpinismo' : 'trekking';
    return guessCategoryFromText(filename, elevGain, maxAlt);
  }

  function parseFitBuffer(buffer, filename) {
    const view = new DataView(buffer);
    if (view.byteLength < 14) throw new Error(`File FIT troppo corto: ${filename}`);
    const headerSize = view.getUint8(0);
    const dataSize = view.getUint32(4, true);
    const magic = readAscii(view, 8, 4);
    if (magic !== '.FIT' || headerSize < 12) throw new Error(`Firma .FIT non valida: ${filename}`);

    const end = Math.min(view.byteLength, headerSize + dataSize);
    const defs = new Map();
    const pts = [];
    let pos = headerSize;
    let session = { startTs: 0, sport: 255, subSport: 255, distKm: 0, ascent: 0, maxAlt: 0 };
    let firstTs = 0;

    const readFieldVal = (off, size, baseType, little) => {
      const bt = baseType & 0x1f;
      if (off + size > view.byteLength) return null;
      if (bt === 0 || bt === 2 || bt === 10) {
        const v = view.getUint8(off);
        return (bt === 10 ? v === 0 : v === 0xff) ? null : v;
      }
      if (bt === 1) { const v = view.getInt8(off); return v === 0x7f ? null : v; }
      if (bt === 3 && size >= 2) { const v = view.getInt16(off, little); return v === 0x7fff ? null : v; }
      if ((bt === 4 || bt === 11) && size >= 2) {
        const v = view.getUint16(off, little);
        return (bt === 11 ? v === 0 : v === 0xffff) ? null : v;
      }
      if (bt === 5 && size >= 4) { const v = view.getInt32(off, little); return v === 0x7fffffff ? null : v; }
      if ((bt === 6 || bt === 12) && size >= 4) {
        const v = view.getUint32(off, little);
        return (bt === 12 ? v === 0 : v === 0xffffffff) ? null : v;
      }
      return null;
    };

    while (pos < end) {
      const hdr = view.getUint8(pos++);
      const isCompressedTs = (hdr & 0x80) !== 0;
      const isDef = !isCompressedTs && (hdr & 0x40) !== 0;
      const hasDev = !isCompressedTs && (hdr & 0x20) !== 0;
      const localType = isCompressedTs ? (hdr >> 5) & 0x03 : hdr & 0x0f;

      if (isDef) {
        if (pos + 5 > end) break;
        pos += 1; // reserved
        const arch = view.getUint8(pos++);
        const little = arch === 0;
        const globalMsg = view.getUint16(pos, little); pos += 2;
        const numFields = view.getUint8(pos++);
        const fields = [];
        for (let i = 0; i < numFields && pos + 3 <= end; i++) {
          fields.push({ num: view.getUint8(pos), size: view.getUint8(pos + 1), baseType: view.getUint8(pos + 2) });
          pos += 3;
        }
        let devBytes = 0;
        if (hasDev && pos < end) {
          const numDev = view.getUint8(pos++);
          for (let i = 0; i < numDev && pos + 3 <= end; i++) {
            devBytes += view.getUint8(pos + 1);
            pos += 3;
          }
        }
        defs.set(localType, { little, globalMsg, fields, devBytes });
      } else {
        const def = defs.get(localType);
        if (!def) break;
        const rec = {};
        for (const f of def.fields) {
          if (pos + f.size > end) { pos = end; break; }
          if (def.globalMsg === 18 || def.globalMsg === 20) {
            const v = readFieldVal(pos, f.size, f.baseType, def.little);
            if (v !== null) rec[f.num] = v;
          }
          pos += f.size;
        }
        pos += def.devBytes;

        if (def.globalMsg === 18) {
          if (rec[2]) session.startTs = rec[2];
          if (rec[5] !== undefined) session.sport = rec[5];
          if (rec[6] !== undefined) session.subSport = rec[6];
          if (rec[9]) session.distKm = Math.round((rec[9] / 100000) * 10) / 10;
          if (rec[22]) session.ascent = Math.round(rec[22]);
          const mAltRaw = rec[71] !== undefined ? rec[71] : rec[50];
          if (mAltRaw !== undefined) session.maxAlt = Math.round(mAltRaw / 5 - 500);
        } else if (def.globalMsg === 20) {
          if (!firstTs && rec[253]) firstTs = rec[253];
          if (rec[0] !== undefined && rec[1] !== undefined) {
            const lat = rec[0] * (180 / 2147483648);
            const lon = rec[1] * (180 / 2147483648);
            if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && (lat !== 0 || lon !== 0)) {
              const rawAlt = rec[78] !== undefined ? rec[78] : rec[2];
              const ele = rawAlt !== undefined ? rawAlt / 5 - 500 : NaN;
              pts.push({ lat, lon, ele: ele > -400 && ele < 9000 ? ele : NaN });
            }
          }
        }
      }
    }

    if (!pts.length) throw new Error(`Nessun punto GPS nel file FIT: ${filename}`);

    let distKm = 0, elevGain = 0, maxAlt = -Infinity, lastEle = NaN;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (i > 0) distKm += haversineKm(pts[i - 1].lat, pts[i - 1].lon, p.lat, p.lon);
      if (Number.isFinite(p.ele)) {
        if (p.ele > maxAlt) maxAlt = p.ele;
        if (!Number.isFinite(lastEle)) lastEle = p.ele;
        else if (p.ele - lastEle >= 3) { elevGain += p.ele - lastEle; lastEle = p.ele; }
        else if (p.ele - lastEle <= -3) lastEle = p.ele;
      }
    }

    const finalKm = session.distKm > 0 ? session.distKm : Math.round(distKm * 10) / 10;
    const finalAsc = session.ascent > 0 ? session.ascent : Math.round(elevGain);
    const finalMaxAlt = session.maxAlt > 0 ? session.maxAlt : (Number.isFinite(maxAlt) ? Math.round(maxAlt) : 0);

    const fitEpochMs = Date.UTC(1989, 11, 31, 0, 0, 0);
    const tsSec = session.startTs || firstTs;
    const date = tsSec > 0 ? new Date(fitEpochMs + tsSec * 1000).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);

    const mid = pts[Math.floor(pts.length / 2)];
    const lat = Math.round(mid.lat * 10000) / 10000;
    const lon = Math.round(mid.lon * 10000) / 10000;
    const country = detectCountryFromCoords(lat, lon);
    const cat = mapFitSport(session.sport, session.subSport, filename, finalAsc, finalMaxAlt);
    const cleanBase = filename.split('/').pop().replace(/\.fit$/i, '').replace(/[_-]+/g, ' ').trim();
    const looksNumericId = /^\d{6,}$/.test(cleanBase.replace(/\s+/g, ''));
    const title = looksNumericId
      ? `${CATEGORIES[cat]?.label || 'Attività'} ${date}${country ? ' — ' + country : ''}`
      : cleanBase;

    return {
      title,
      category: cat,
      date,
      lat,
      lon,
      country,
      km: finalKm,
      elevGain: finalAsc,
      maxAlt: finalMaxAlt,
      track: simplifyPoints(pts, 100),
      elevProfile: buildElevProfile(pts, 40),
      gear: 'Garmin (.fit)',
    };
  }

  async function extractZipFiles(buffer, depth = 0) {
    if (depth > 2) return [];
    const view = new DataView(buffer);
    const bytes = new Uint8Array(buffer);
    // Find End of Central Directory (0x06054b50)
    let eocd = -1;
    const minSearch = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minSearch; i--) {
      if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) return [];

    const totalEntries = view.getUint16(eocd + 10, true);
    const cdOffset = view.getUint32(eocd + 16, true);
    const results = [];
    let p = cdOffset;

    for (let i = 0; i < totalEntries && p + 46 <= bytes.length; i++) {
      if (view.getUint32(p, true) !== 0x02014b50) break;
      const method = view.getUint16(p + 10, true);
      const compSize = view.getUint32(p + 20, true);
      const nameLen = view.getUint16(p + 28, true);
      const extraLen = view.getUint16(p + 30, true);
      const commentLen = view.getUint16(p + 32, true);
      const localOff = view.getUint32(p + 42, true);
      const name = utf8Decoder.decode(bytes.subarray(p + 46, p + 46 + nameLen));
      p += 46 + nameLen + extraLen + commentLen;

      if (name.endsWith('/') || name.includes('__MACOSX') || name.split('/').pop().startsWith('._')) continue;
      if (!/\.(fit|gpx|tcx|csv|zip|jpe?g|png|webp)$/i.test(name)) continue;
      if (localOff + 30 > bytes.length || view.getUint32(localOff, true) !== 0x04034b50) continue;

      const lNameLen = view.getUint16(localOff + 26, true);
      const lExtraLen = view.getUint16(localOff + 28, true);
      const dataStart = localOff + 30 + lNameLen + lExtraLen;
      if (dataStart + compSize > bytes.length) continue;
      const rawSlice = bytes.subarray(dataStart, dataStart + compSize);

      try {
        let outBuf = null;
        if (method === 0) {
          outBuf = rawSlice.slice().buffer;
        } else if (method === 8 && 'DecompressionStream' in window) {
          const ds = new DecompressionStream('deflate-raw');
          const stream = new Blob([rawSlice]).stream().pipeThrough(ds);
          outBuf = await new Response(stream).arrayBuffer();
        }
        if (!outBuf) continue;
        if (/\.zip$/i.test(name)) {
          const nested = await extractZipFiles(outBuf, depth + 1);
          results.push(...nested);
        } else {
          results.push({ name, buffer: outBuf });
        }
      } catch {
        // Skip corrupt entry
      }
    }
    return results;
  }

  function makeFingerprint(a) {
    return `${a.date || ''}|${Math.round((a.lat || 0) * 100)}|${Math.round((a.lon || 0) * 100)}|${Math.round((a.km || 0) * 2)}`;
  }

  function simplifyPoints(pts, maxPts = 160) {
    if (pts.length <= maxPts) return pts.map((p) => [Math.round(p.lat * 10000) / 10000, Math.round(p.lon * 10000) / 10000]);
    const out = [];
    const step = (pts.length - 1) / (maxPts - 1);
    for (let i = 0; i < maxPts; i++) {
      const p = pts[Math.round(i * step)];
      out.push([Math.round(p.lat * 10000) / 10000, Math.round(p.lon * 10000) / 10000]);
    }
    return out;
  }

  function buildElevProfile(pts, samples = 44) {
    const withEle = pts.filter((p) => Number.isFinite(p.ele));
    if (withEle.length < 2) return [];
    if (withEle.length <= samples) return withEle.map((p) => Math.round(p.ele));
    const out = [];
    const step = (withEle.length - 1) / (samples - 1);
    for (let i = 0; i < samples; i++) {
      out.push(Math.round(withEle[Math.round(i * step)].ele));
    }
    return out;
  }

  function parseTrackXml(xmlText, filename) {
    const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
    if (doc.querySelector('parsererror')) {
      throw new Error(`File XML non valido: ${filename}`);
    }
    const isTcx = doc.getElementsByTagName('TrainingCenterDatabase').length > 0 || doc.getElementsByTagName('Trackpoint').length > 0;
    const pts = [];
    let title = filename.replace(/\.(gpx|tcx)$/i, '').replace(/[_-]+/g, ' ').trim();
    let typeHint = filename;
    let date = '';

    if (isTcx) {
      const act = doc.getElementsByTagName('Activity')[0];
      if (act) typeHint += ' ' + (act.getAttribute('Sport') || '');
      const notesEl = doc.getElementsByTagName('Notes')[0];
      if (notesEl && notesEl.textContent.trim()) title = notesEl.textContent.trim();
      const idEl = doc.getElementsByTagName('Id')[0];
      if (idEl && /^\d{4}-\d{2}-\d{2}/.test(idEl.textContent.trim())) {
        date = idEl.textContent.trim().slice(0, 10);
      }
      const tps = doc.getElementsByTagName('Trackpoint');
      for (const tp of tps) {
        const latEl = tp.getElementsByTagName('LatitudeDegrees')[0];
        const lonEl = tp.getElementsByTagName('LongitudeDegrees')[0];
        if (!latEl || !lonEl) continue;
        const lat = parseFloat(latEl.textContent);
        const lon = parseFloat(lonEl.textContent);
        if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
        const eleEl = tp.getElementsByTagName('AltitudeMeters')[0];
        const ele = eleEl ? parseFloat(eleEl.textContent) : NaN;
        if (!date) {
          const tEl = tp.getElementsByTagName('Time')[0];
          if (tEl && /^\d{4}-\d{2}-\d{2}/.test(tEl.textContent.trim())) date = tEl.textContent.trim().slice(0, 10);
        }
        pts.push({ lat, lon, ele });
      }
    } else {
      const nameEl = doc.querySelector('trk > name, metadata > name, rte > name');
      if (nameEl && nameEl.textContent.trim()) title = nameEl.textContent.trim();
      const typeEl = doc.querySelector('trk > type');
      if (typeEl && typeEl.textContent.trim()) typeHint += ' ' + typeEl.textContent.trim();
      const metaTime = doc.querySelector('metadata > time');
      if (metaTime && /^\d{4}-\d{2}-\d{2}/.test(metaTime.textContent.trim())) {
        date = metaTime.textContent.trim().slice(0, 10);
      }
      let nodes = doc.getElementsByTagName('trkpt');
      if (!nodes.length) nodes = doc.getElementsByTagName('rtept');
      if (!nodes.length) nodes = doc.getElementsByTagName('wpt');
      for (const n of nodes) {
        const lat = parseFloat(n.getAttribute('lat'));
        const lon = parseFloat(n.getAttribute('lon'));
        if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
        const eleEl = n.getElementsByTagName('ele')[0];
        const ele = eleEl ? parseFloat(eleEl.textContent) : NaN;
        if (!date) {
          const tEl = n.getElementsByTagName('time')[0];
          if (tEl && /^\d{4}-\d{2}-\d{2}/.test(tEl.textContent.trim())) date = tEl.textContent.trim().slice(0, 10);
        }
        pts.push({ lat, lon, ele });
      }
    }

    if (!pts.length) throw new Error(`Nessun punto GPS trovato in ${filename}`);

    let distKm = 0;
    let elevGain = 0;
    let maxAlt = -Infinity;
    let lastAnchorEle = NaN;

    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (i > 0) distKm += haversineKm(pts[i - 1].lat, pts[i - 1].lon, p.lat, p.lon);
      if (Number.isFinite(p.ele)) {
        if (p.ele > maxAlt) maxAlt = p.ele;
        if (!Number.isFinite(lastAnchorEle)) {
          lastAnchorEle = p.ele;
        } else {
          const diff = p.ele - lastAnchorEle;
          if (diff >= 3) {
            elevGain += diff;
            lastAnchorEle = p.ele;
          } else if (diff <= -3) {
            lastAnchorEle = p.ele;
          }
        }
      }
    }

    const mid = pts[Math.floor(pts.length / 2)];
    const lat = Math.round(mid.lat * 10000) / 10000;
    const lon = Math.round(mid.lon * 10000) / 10000;
    const country = detectCountryFromCoords(lat, lon);

    return {
      title,
      category: guessCategoryFromText(`${typeHint} ${title}`, Math.round(elevGain), Number.isFinite(maxAlt) ? Math.round(maxAlt) : 0),
      date: date || new Date().toISOString().slice(0, 10),
      lat,
      lon,
      country,
      km: Math.round(distKm * 10) / 10,
      elevGain: Math.round(elevGain),
      maxAlt: Number.isFinite(maxAlt) ? Math.round(maxAlt) : 0,
      track: simplifyPoints(pts, 120),
      elevProfile: buildElevProfile(pts, 44),
      gear: isTcx ? 'Garmin (TCX)' : 'Garmin / GPX',
    };
  }

  function parseCsvRows(text) {
    const rows = [];
    let row = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"' && text[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cur += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(cur);
        cur = '';
      } else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(cur);
        if (row.some((cell) => cell.trim() !== '')) rows.push(row);
        row = [];
        cur = '';
      } else {
        cur += ch;
      }
    }
    if (cur.length || row.length) {
      row.push(cur);
      rows.push(row);
    }
    return rows;
  }

  function parseGarminCsv(text) {
    const rows = parseCsvRows(text);
    if (rows.length < 2) return [];
    const headers = rows[0].map((h) => h.trim().toLowerCase());
    const findCol = (patterns) => headers.findIndex((h) => patterns.some((p) => h.includes(p)));
    const idxType = findCol(['tipo di attività', 'activity type', 'sport', 'tipo']);
    const idxDate = findCol(['data', 'date']);
    const idxTitle = findCol(['titolo', 'title', 'nome', 'name']);
    const idxDist = findCol(['distanza', 'distance']);
    const idxAsc = findCol(['ascesa totale', 'total ascent', 'dislivello', 'elevation gain']);
    const idxMax = findCol(['quota max', 'max elevation', 'altitudine max']);

    const parseNum = (v) => {
      if (!v) return 0;
      const clean = String(v).replace(/\./g, '').replace(',', '.').replace(/[^0-9.-]/g, '');
      const n = parseFloat(clean);
      return Number.isFinite(n) ? n : 0;
    };

    const items = [];
    for (let r = 1; r < rows.length; r++) {
      const cells = rows[r];
      const rawTitle = idxTitle >= 0 ? (cells[idxTitle] || '').trim() : '';
      const rawType = idxType >= 0 ? (cells[idxType] || '').trim() : '';
      const title = rawTitle || rawType || `Attività Garmin #${r}`;
      const rawDate = idxDate >= 0 ? (cells[idxDate] || '').trim() : '';
      const dateMatch = rawDate.match(/(\d{4}-\d{2}-\d{2})/);
      const km = idxDist >= 0 ? Math.round(parseNum(cells[idxDist]) * 10) / 10 : 0;
      const elevGain = idxAsc >= 0 ? Math.round(parseNum(cells[idxAsc])) : 0;
      const maxAlt = idxMax >= 0 ? Math.round(parseNum(cells[idxMax])) : 0;

      // Default around Northern Italy Alps if CSV lacks coordinates; user can reposition via map
      items.push({
        id: `garmin-csv-${Date.now()}-${r}`,
        status: 'done',
        category: guessCategoryFromText(`${rawType} ${title}`),
        title,
        location: 'Importato da Garmin CSV (clicca Modifica per posizionare)',
        country: 'Italia',
        lat: Math.round((45.5 + (Math.random() - 0.5) * 1.4) * 10000) / 10000,
        lon: Math.round((10.5 + (Math.random() - 0.5) * 3.0) * 10000) / 10000,
        date: dateMatch ? dateMatch[1] : new Date().toISOString().slice(0, 10),
        season: 'Estate',
        gear: 'Garmin Connect CSV',
        km,
        elevGain,
        maxAlt,
        budget: 0,
        notes: `Importato dal riepilogo CSV Garmin (${rawType || 'Attività'}).`,
        photos: [],
        track: [],
        elevProfile: [],
        checklist: [],
      });
    }
    return items;
  }

  function exportAdventureToGpx(adv) {
    const eff = getEffectiveTrack(adv, ui.publicPreview);
    const pts = eff.length ? eff : [[adv.lat, adv.lon]];
    const esc = (s) => String(s || '').replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));
    const trkpts = pts.map(([lat, lon]) => `      <trkpt lat="${lat}" lon="${lon}"></trkpt>`).join('\n');
    const gpx = `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Orizzonti Diario">\n  <trk>\n    <name>${esc(adv.title)}</name>\n    <type>${esc(adv.category)}</type>\n    <trkseg>\n${trkpts}\n    </trkseg>\n  </trk>\n</gpx>`;
    const blob = new Blob([gpx], { type: 'application/gpx+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${adv.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48) || 'traccia'}.gpx`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // ---------- Interactive Canvas Map Engine (Vector + Optional Live Tiles) ----------
  const mapStage = document.getElementById('mapStage');
  const canvas = document.getElementById('atlasCanvas');
  const ctx = canvas.getContext('2d');
  const tooltipEl = document.getElementById('mapTooltip');
  const coordsReadout = document.getElementById('mapCoordsReadout');
  const tileCredit = document.getElementById('mapTileCredit');

  const view = {
    lat: 45.2,
    lon: 10.6,
    zoom: 5.4,
    dragging: false,
    moved: false,
    lastX: 0,
    lastY: 0,
    hoveredId: null,
    pinchDist: 0,
  };

  const tileCache = new Map();
  let screenPins = [];

  function worldPixelSize(z) {
    return 256 * Math.pow(2, z);
  }

  function latLonToScreen(lat, lon) {
    const w = canvas.clientWidth || 800;
    const h = canvas.clientHeight || 480;
    const scale = worldPixelSize(view.zoom);
    const cx = lonToNormX(view.lon) * scale;
    const cy = latToNormY(view.lat) * scale;
    const px = lonToNormX(lon) * scale;
    const py = latToNormY(lat) * scale;
    return [w / 2 + (px - cx), h / 2 + (py - cy)];
  }

  function screenToLatLon(sx, sy) {
    const w = canvas.clientWidth || 800;
    const h = canvas.clientHeight || 480;
    const scale = worldPixelSize(view.zoom);
    const cx = lonToNormX(view.lon) * scale;
    const cy = latToNormY(view.lat) * scale;
    const nx = (cx + (sx - w / 2)) / scale;
    const ny = (cy + (sy - h / 2)) / scale;
    let lon = normXToLon(nx);
    while (lon > 180) lon -= 360;
    while (lon < -180) lon += 360;
    const lat = clampLat(normYToLat(Math.max(0.001, Math.min(0.999, ny))));
    return { lat, lon };
  }

  function getCssToken(varName, fallback) {
    const fromBody = document.body ? getComputedStyle(document.body).getPropertyValue(varName).trim() : '';
    if (fromBody) return fromBody;
    const fromRoot = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
    return fromRoot || fallback;
  }

  function getCatColor(cat) {
    const cfg = CATEGORIES[cat] || CATEGORIES.gita;
    return getCssToken(cfg.cssVar, cfg.fallback);
  }

  function getTileUrl(layer, z, x, y) {
    const n = Math.pow(2, z);
    const wx = ((x % n) + n) % n;
    if (layer === 'topo') {
      const sub = ['a', 'b', 'c'][(wx + y) % 3];
      return `https://${sub}.tile.opentopomap.org/${z}/${wx}/${y}.png`;
    }
    return `https://tile.openstreetmap.org/${z}/${wx}/${y}.png`;
  }

  function drawLiveTiles(w, h) {
    if (!ALLOW_LIVE_TILES || ui.mapLayer === 'vector') return;
    const z = Math.max(1, Math.min(ui.mapLayer === 'topo' ? 15 : 17, Math.round(view.zoom)));
    const tileScale = worldPixelSize(view.zoom) / worldPixelSize(z);
    const tilePx = 256 * tileScale;
    const cx = lonToNormX(view.lon) * worldPixelSize(view.zoom);
    const cy = latToNormY(view.lat) * worldPixelSize(view.zoom);
    const left = cx - w / 2;
    const top = cy - h / 2;
    const minTx = Math.floor(left / tilePx);
    const maxTx = Math.floor((left + w) / tilePx);
    const minTy = Math.max(0, Math.floor(top / tilePx));
    const maxTy = Math.min(Math.pow(2, z) - 1, Math.floor((top + h) / tilePx));

    for (let tx = minTx; tx <= maxTx; tx++) {
      for (let ty = minTy; ty <= maxTy; ty++) {
        const key = `${ui.mapLayer}/${z}/${tx}/${ty}`;
        let entry = tileCache.get(key);
        if (!entry) {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          entry = { img, loaded: false, failed: false };
          tileCache.set(key, entry);
          if (tileCache.size > 240) {
            const firstKey = tileCache.keys().next().value;
            tileCache.delete(firstKey);
          }
          img.onload = () => {
            entry.loaded = true;
            requestMapDraw();
          };
          img.onerror = () => {
            entry.failed = true;
          };
          img.src = getTileUrl(ui.mapLayer, z, tx, ty);
        }
        if (entry.loaded) {
          const dx = Math.floor(tx * tilePx - left);
          const dy = Math.floor(ty * tilePx - top);
          ctx.drawImage(entry.img, dx, dy, Math.ceil(tilePx) + 1, Math.ceil(tilePx) + 1);
        }
      }
    }
  }

  let drawScheduled = false;
  function requestMapDraw() {
    if (drawScheduled) return;
    drawScheduled = true;
    requestAnimationFrame(() => {
      drawScheduled = false;
      drawMap();
    });
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = mapStage.clientWidth || 800;
    const h = mapStage.clientHeight || 480;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }


  // ---------- Filtered List ----------
  function getFilteredAdventures() {
    const q = ui.search.trim().toLowerCase();
    const filtered = state.adventures.filter((a) => {
      if (ui.publicPreview && !isAdventurePublicVisible(a)) return false;
      if (ui.statusFilter !== 'all' && a.status !== ui.statusFilter) return false;
      if (ui.catFilter !== 'all' && a.category !== ui.catFilter) return false;
      if (ui.tracksOnly && !(a.track && a.track.length > 1)) return false;
      if (ui.yearFilter !== 'all') {
        const y = (a.date || '').slice(0, 4);
        if (y !== ui.yearFilter) return false;
      }
      if (q) {
        const hay = `${a.title} ${a.location} ${a.country} ${a.gear} ${a.notes} ${a.season}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return filtered.toSorted((a, b) => {
      if (ui.sort === 'km-desc') return (b.km || 0) - (a.km || 0);
      if (ui.sort === 'alt-desc') return (b.maxAlt || 0) - (a.maxAlt || 0);
      if (ui.sort === 'elev-desc') return (b.elevGain || 0) - (a.elevGain || 0);
      const da = a.date || '0000-00-00';
      const db = b.date || '0000-00-00';
      return db.localeCompare(da);
    });
  }

  // ---------- Optional Live MapLibre GL 3D Engine (OpenFreeMap + AWS Terrarium DEM) ----------
  let mlMap = null;
  let mlLoading = false;

  function loadMapLibreAssets() {
    if (window.maplibregl) return Promise.resolve(window.maplibregl);
    return new Promise((resolve, reject) => {
      if (!document.getElementById('ml-gl-css')) {
        const link = document.createElement('link');
        link.id = 'ml-gl-css';
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css';
        document.head.appendChild(link);
      }
      const scr = document.createElement('script');
      scr.src = 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js';
      scr.async = true;
      scr.onload = () => (window.maplibregl ? resolve(window.maplibregl) : reject(new Error('MapLibre non caricato')));
      scr.onerror = () => reject(new Error('Impossibile raggiungere il CDN MapLibre (modalità offline?)'));
      document.head.appendChild(scr);
    });
  }

  function syncMapLibre3DData() {
    if (!mlMap || !mlMap.isStyleLoaded()) return;
    const items = getFilteredAdventures();
    const trackFeats = [];
    const pinFeats = [];
    for (const a of items) {
      if (!Number.isFinite(a.lat) || !Number.isFinite(a.lon)) continue;
      const trk = getEffectiveTrack(a, ui.publicPreview);
      if (trk.length > 1) {
        trackFeats.push({
          type: 'Feature',
          properties: { id: a.id, title: a.title, color: a.status === 'wishlist' ? '#d98218' : getCatColor(a.category) },
          geometry: { type: 'LineString', coordinates: trk.map(([la, lo]) => [lo, la]) },
        });
      }
      pinFeats.push({
        type: 'Feature',
        properties: { id: a.id, title: a.title, color: a.status === 'wishlist' ? '#d98218' : getCatColor(a.category) },
        geometry: { type: 'Point', coordinates: [a.lon, a.lat] },
      });
    }
    mlMap.getSource('orizzonti-tracks')?.setData({ type: 'FeatureCollection', features: trackFeats });
    mlMap.getSource('orizzonti-pins')?.setData({ type: 'FeatureCollection', features: pinFeats });
  }

  async function enableMapLibre3D() {
    const mlStage = document.getElementById('maplibreStage');
    if (!mlStage || !ALLOW_LIVE_TILES) {
      showToast('In anteprima offline usa "Vista 3D & Replay" integrato (MapLibre 3D è attivo sul sito online).');
      openReplay3d();
      return false;
    }
    if (mlMap) {
      mlStage.hidden = false;
      mlMap.resize();
      mlMap.jumpTo({ center: [view.lon, view.lat], zoom: Math.max(5, view.zoom), pitch: 56 });
      syncMapLibre3DData();
      return true;
    }
    if (mlLoading) return false;
    mlLoading = true;
    showToast('Caricamento MapLibre 3D + Terreno DEM...');
    try {
      const ml = await loadMapLibreAssets();
      mlStage.hidden = false;
      mlMap = new ml.Map({
        container: mlStage,
        style: 'https://tiles.openfreemap.org/styles/liberty',
        center: [view.lon, view.lat],
        zoom: Math.max(6.2, view.zoom),
        pitch: 56,
        bearing: -14,
        maxPitch: 75,
        attributionControl: false,
      });
      mlMap.addControl(new ml.NavigationControl({ visualizePitch: true }), 'top-right');
      mlMap.on('load', () => {
        try {
          mlMap.addSource('terrarium-dem', {
            type: 'raster-dem',
            tiles: ['https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png'],
            tileSize: 256,
            encoding: 'terrarium',
            maxzoom: 14,
          });
          mlMap.setTerrain({ source: 'terrarium-dem', exaggeration: 1.35 });
        } catch { /* fallback 2D vector */ }
        mlMap.addSource('orizzonti-tracks', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
        mlMap.addLayer({
          id: 'orizzonti-tracks-line',
          type: 'line',
          source: 'orizzonti-tracks',
          paint: { 'line-color': ['get', 'color'], 'line-width': 3.2, 'line-opacity': 0.92 },
        });
        mlMap.addSource('orizzonti-pins', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
        mlMap.addLayer({
          id: 'orizzonti-pins-dot',
          type: 'circle',
          source: 'orizzonti-pins',
          paint: { 'circle-radius': 5.5, 'circle-color': ['get', 'color'], 'circle-stroke-color': '#ffffff', 'circle-stroke-width': 1.8 },
        });
        mlMap.on('click', 'orizzonti-pins-dot', (e) => {
          const fid = e.features?.[0]?.properties?.id;
          const adv = state.adventures.find((x) => x.id === fid);
          if (adv) openDetail(adv);
        });
        syncMapLibre3DData();
        showToast('Mappa 3D reale (OpenFreeMap + AWS Terrarium DEM) attiva!');
      });
      mlLoading = false;
      return true;
    } catch {
      mlLoading = false;
      mlStage.hidden = true;
      showToast('Rete MapLibre non raggiungibile: apro il motore 3D Rilievo & Replay offline!');
      openReplay3d();
      return false;
    }
  }

  // ---------- Interactive Canvas Map Renderer ----------
  function drawMap() {
    if (ui.mapLayer === 'maplibre3d' && mlMap) {
      syncMapLibre3DData();
      return;
    }
    resizeCanvas();
    const w = canvas.clientWidth || 800;
    const h = canvas.clientHeight || 480;

    const ocean = getCssToken('--map-ocean', '#dbe6e4');
    const land = getCssToken('--map-land', '#ebe5d6');
    const visitedFill = getCssToken('--map-visited', '#cfe0d2');
    const borderCol = getCssToken('--map-border', '#b3ae9c');
    const gridCol = getCssToken('--map-grid', 'rgba(34,48,42,0.07)');
    const labelCol = getCssToken('--map-label', 'rgba(30,42,36,0.56)');
    const wishColor = getCssToken('--pin-wishlist', '#d98218');
    const surfaceCol = getCssToken('--surface', '#ffffff');

    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, w, h);

    // Subtle graticule lines
    const stepDeg = view.zoom < 2.6 ? 30 : view.zoom < 4.5 ? 10 : view.zoom < 7 ? 5 : 1;
    ctx.strokeStyle = gridCol;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let lon = -180; lon <= 180; lon += stepDeg) {
      const [x] = latLonToScreen(0, lon);
      if (x >= -2 && x <= w + 2) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
    }
    for (let lat = -70; lat <= 80; lat += stepDeg) {
      const [, y] = latLonToScreen(lat, 0);
      if (y >= -2 && y <= h + 2) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
    }
    ctx.stroke();

    const visitedCountries = new Set(
      state.adventures.filter((a) => a.status === 'done' && a.country).map((a) => a.country.toLowerCase()),
    );

    const offsets = view.zoom < 2.5 ? [-360, 0, 360] : [0];
    ctx.lineWidth = view.zoom > 5 ? 1.1 : 0.8;
    ctx.strokeStyle = borderCol;

    for (const [name, rings] of WORLD) {
      const itName = (COUNTRY_IT[name] || name).toLowerCase();
      const isVisited = visitedCountries.has(itName) || visitedCountries.has(name.toLowerCase());
      ctx.fillStyle = isVisited ? visitedFill : land;
      ctx.beginPath();
      for (const lonOff of offsets) {
        for (const ring of rings) {
          let first = true;
          for (let i = 0; i < ring.length; i += 2) {
            const [sx, sy] = latLonToScreen(ring[i + 1], ring[i] + lonOff);
            if (first) { ctx.moveTo(sx, sy); first = false; }
            else ctx.lineTo(sx, sy);
          }
          ctx.closePath();
        }
      }
      ctx.fill();
      ctx.stroke();
    }

    drawLiveTiles(w, h);

    if (ui.mapLayer === 'vector') {
      ctx.font = '600 11px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = labelCol;
      ctx.textAlign = 'center';
      const geoLabels =
        view.zoom < 3.4
          ? [
              ['EUROPA', 50, 14], ['AFRICA', 8, 20], ['ASIA', 46, 86],
              ['NORD AMERICA', 46, -100], ['SUD AMERICA', -16, -60], ['OCEANIA', -25, 134],
            ]
          : [
              ['ALPI', 46.3, 9.6], ['DOLOMITI', 46.55, 12.1], ['APPENNINI', 43.2, 12.8],
              ['ITALIA', 42.4, 12.6], ['MAROCCO', 31.8, -6.5], ['BALCANI', 43.2, 19.3],
              ['ISLANDA', 64.9, -18.5], ['NORVEGIA', 64.5, 12.5], ['TURCHIA', 39.0, 35.0],
              ['PAMIR', 38.4, 73.2], ['CAUCASO', 42.6, 44.5],
            ];
      const placed = [];
      const tryDrawLabel = (lbl, lat, lon) => {
        const [lx, ly] = latLonToScreen(lat, lon);
        if (lx < 18 || lx > w - 18 || ly < 16 || ly > h - 16) return;
        const tw = ctx.measureText(lbl).width + 10;
        const box = { x1: lx - tw / 2, x2: lx + tw / 2, y1: ly - 10, y2: ly + 6 };
        if (placed.some((b) => !(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2))) return;
        placed.push(box);
        ctx.fillText(lbl, lx, ly);
      };
      for (const [lbl, lat, lon] of geoLabels) tryDrawLabel(lbl, lat, lon);
      if (view.zoom >= 6.4) {
        const peaks = [
          ['▲ M. Bianco 4808m', 45.833, 6.865],
          ['▲ M. Rosa 4634m', 45.937, 7.867],
          ['▲ Cervino 4478m', 45.976, 7.658],
          ['▲ Gran Paradiso 4061m', 45.518, 7.266],
          ['▲ Monviso 3841m', 44.667, 7.090],
          ['▲ Marmolada 3343m', 46.434, 11.851],
          ['▲ Gran Sasso 2912m', 42.469, 13.565],
          ['▲ M. Meta 2242m', 41.689, 13.938],
          ['▲ Etna 3357m', 37.751, 14.993],
        ];
        ctx.font = '600 11px system-ui, -apple-system, sans-serif';
        for (const [lbl, lat, lon] of peaks) tryDrawLabel(lbl, lat, lon);
      }
    }

    // Optional Privacy Zone ring overlay (visible to owner when enabled)
    const priv = getPrivacyCfg();
    if (priv.enabled && (priv.showRing || ui.publicPreview) && Number.isFinite(priv.homeLat) && Number.isFinite(priv.homeLon)) {
      const [hx, hy] = latLonToScreen(priv.homeLat, priv.homeLon);
      const degLat = (Number(priv.radiusKm) || 2) / 111.32;
      const [, edgeY] = latLonToScreen(priv.homeLat + degLat, priv.homeLon);
      const rPx = Math.max(8, Math.abs(hy - edgeY));
      if (hx + rPx > -20 && hx - rPx < w + 20 && hy + rPx > -20 && hy - rPx < h + 20) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(hx, hy, rPx, 0, Math.PI * 2);
        ctx.fillStyle = ui.publicPreview ? 'rgba(29, 75, 58, 0.14)' : 'rgba(196, 98, 45, 0.12)';
        ctx.fill();
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = ui.publicPreview ? 'rgba(29, 75, 58, 0.6)' : 'rgba(196, 98, 45, 0.7)';
        ctx.stroke();
        if (rPx >= 18) {
          ctx.fillStyle = labelCol;
          ctx.font = '600 10px ui-monospace, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`PRIVACY ${priv.radiusKm} km`, hx, hy - rPx - 5);
        }
        ctx.restore();
      }
    }

    const items = getFilteredAdventures();
    const isDense = items.length > 120;

    // 1. GPS polylines (selected/hovered drawn on top; clipped by Privacy Zone in public preview)
    let highlightedTrackAdv = null;
    for (const adv of items) {
      const trk = getEffectiveTrack(adv, ui.publicPreview);
      if (trk.length < 2) continue;
      if (adv.id === ui.selectedId || adv.id === view.hoveredId) {
        highlightedTrackAdv = { adv, trk };
        continue;
      }
      const color = adv.status === 'wishlist' ? wishColor : getCatColor(adv.category);
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < trk.length; i++) {
        const [sx, sy] = latLonToScreen(trk[i][0], trk[i][1]);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.strokeStyle = color;
      ctx.globalAlpha = isDense ? 0.65 : 0.88;
      ctx.lineWidth = isDense ? 2.1 : 2.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (adv.status === 'wishlist') ctx.setLineDash([7, 6]);
      ctx.stroke();
      ctx.restore();
    }
    if (highlightedTrackAdv) {
      const { adv, trk } = highlightedTrackAdv;
      const color = adv.status === 'wishlist' ? wishColor : getCatColor(adv.category);
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < trk.length; i++) {
        const [sx, sy] = latLonToScreen(trk[i][0], trk[i][1]);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.strokeStyle = surfaceCol;
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      if (adv.status === 'wishlist') ctx.setLineDash([7, 6]);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Interactive pins with collision-free Euclidean radius clustering
    screenPins = [];
    const useClusters = items.length > 90 && view.zoom < 10.5;
    const clusters = [];
    const soloPins = [];
    const mergeDist = view.zoom < 6.5 ? 38 : 30;

    for (const adv of items) {
      if (!Number.isFinite(adv.lat) || !Number.isFinite(adv.lon)) continue;
      const [sx, sy] = latLonToScreen(adv.lat, adv.lon);
      if (sx < -30 || sx > w + 30 || sy < -30 || sy > h + 30) continue;

      const isSpecial = adv.id === ui.selectedId || adv.id === view.hoveredId || adv.status === 'wishlist';
      if (!useClusters || isSpecial) {
        soloPins.push({ adv, sx, sy, isSpecial });
      } else {
        let hitCl = null;
        for (let i = 0; i < clusters.length; i++) {
          const cl = clusters[i];
          if (Math.hypot(sx - cl.cx, sy - cl.cy) <= mergeDist) { hitCl = cl; break; }
        }
        if (!hitCl) {
          clusters.push({
            cx: sx, cy: sy, sxSum: sx, sySum: sy, latSum: adv.lat, lonSum: adv.lon,
            count: 1, cats: { [adv.category]: 1 }, first: adv, best: adv,
          });
        } else {
          hitCl.sxSum += sx; hitCl.sySum += sy; hitCl.latSum += adv.lat; hitCl.lonSum += adv.lon;
          hitCl.count += 1;
          hitCl.cx = hitCl.sxSum / hitCl.count;
          hitCl.cy = hitCl.sySum / hitCl.count;
          hitCl.cats[adv.category] = (hitCl.cats[adv.category] || 0) + 1;
          if ((adv.maxAlt || 0) > (hitCl.best.maxAlt || 0)) hitCl.best = adv;
        }
      }
    }

    for (let idx = 0; idx < clusters.length; idx++) {
      const cl = clusters[idx];
      const cx = cl.cx;
      const cy = cl.cy;
      if (cl.count === 1) {
        soloPins.push({ adv: cl.first, sx: cx, sy: cy, isSpecial: false });
        continue;
      }
      const domCat = Object.entries(cl.cats).sort((a, b) => b[1] - a[1])[0]?.[0] || 'gita';
      const color = getCatColor(domCat);
      const r = Math.min(18, Math.max(12, 8.5 + Math.log10(cl.count) * 4.2));
      const label = cl.count >= 1000 ? `${(cl.count / 1000).toFixed(1)}k` : String(cl.count);
      const cid = `cluster-${idx}`;
      const isHov = view.hoveredId === cid;

      screenPins.push({
        isCluster: true, id: cid, x: cx, y: cy, r: r + 5,
        count: cl.count, lat: cl.latSum / cl.count, lon: cl.lonSum / cl.count, adv: cl.best,
      });

      ctx.save();
      if (isHov) {
        ctx.beginPath(); ctx.arc(cx, cy, r + 5, 0, Math.PI * 2);
        ctx.fillStyle = `${color}38`; ctx.fill();
      }
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      ctx.lineWidth = 2.2; ctx.strokeStyle = surfaceCol; ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${cl.count >= 100 ? 10 : 11}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(label, cx, cy + 0.5);
      ctx.restore();
    }

    soloPins.sort((a, b) => Number(a.isSpecial) - Number(b.isSpecial));
    for (const { adv, sx, sy } of soloPins) {
      const isSelected = adv.id === ui.selectedId;
      const isHovered = adv.id === view.hoveredId;
      const color = adv.status === 'wishlist' ? wishColor : getCatColor(adv.category);
      const r = isSelected ? 10 : isHovered ? 9 : (isDense ? 6 : 7.5);

      screenPins.push({ id: adv.id, x: sx, y: sy, r: r + 6, adv });

      ctx.save();
      if (adv.status === 'wishlist') {
        ctx.translate(sx, sy); ctx.rotate(Math.PI / 4);
        ctx.fillStyle = surfaceCol; ctx.strokeStyle = color;
        ctx.lineWidth = isSelected || isHovered ? 3 : 2.4;
        const s = r * 1.45;
        ctx.fillRect(-s / 2, -s / 2, s, s); ctx.strokeRect(-s / 2, -s / 2, s, s);
        ctx.fillStyle = color; ctx.fillRect(-s / 5, -s / 5, (s * 2) / 5, (s * 2) / 5);
      } else {
        if (isSelected || isHovered) {
          ctx.beginPath(); ctx.arc(sx, sy, r + 5, 0, Math.PI * 2);
          ctx.fillStyle = `${color}33`; ctx.fill();
        }
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fillStyle = color; ctx.fill();
        ctx.lineWidth = isDense && !isSelected && !isHovered ? 1.6 : 2.2;
        ctx.strokeStyle = surfaceCol; ctx.stroke();
      }
      ctx.restore();
    }
  }

  function findPinAt(x, y) {
    for (let i = screenPins.length - 1; i >= 0; i--) {
      const p = screenPins[i];
      if (Math.hypot(x - p.x, y - p.y) <= p.r) return p;
    }
    return null;
  }

  function fitMapToPins(items = getFilteredAdventures()) {
    const valid = items.filter((a) => Number.isFinite(a.lat) && Number.isFinite(a.lon));
    if (!valid.length) return;
    let minLat = 90, maxLat = -90, minLon = 180, maxLon = -180;
    for (const a of valid) {
      minLat = Math.min(minLat, a.lat); maxLat = Math.max(maxLat, a.lat);
      minLon = Math.min(minLon, a.lon); maxLon = Math.max(maxLon, a.lon);
    }
    view.lat = (minLat + maxLat) / 2;
    view.lon = (minLon + maxLon) / 2;
    const w = canvas.clientWidth || 800;
    const h = canvas.clientHeight || 480;
    const spanX = Math.max(0.05, lonToNormX(maxLon) - lonToNormX(minLon));
    const spanY = Math.max(0.05, latToNormY(minLat) - latToNormY(maxLat));
    const zx = Math.log2((w * 0.72) / (256 * spanX));
    const zy = Math.log2((h * 0.72) / (256 * spanY));
    view.zoom = Math.max(1.4, Math.min(11, Math.min(zx, zy)));
    requestMapDraw();
  }

  function setMapPreset(preset) {
    if (preset === 'italy') { view.lat = 43.7; view.lon = 11.3; view.zoom = 5.4; }
    else if (preset === 'alps') { view.lat = 45.75; view.lon = 7.45; view.zoom = 8.0; }
    else if (preset === 'abruzzo') { view.lat = 41.95; view.lon = 13.78; view.zoom = 8.4; }
    else if (preset === 'mainarde') { view.lat = 41.58; view.lon = 13.86; view.zoom = 9.4; }
    else if (preset === 'europe') { view.lat = 49.0; view.lon = 12.0; view.zoom = 3.5; }
    else if (preset === 'world') { view.lat = 26.0; view.lon = 16.0; view.zoom = 1.6; }
    else if (preset === 'fit') { fitMapToPins(); return; }
    if (ui.mapLayer === 'maplibre3d' && mlMap) {
      mlMap.flyTo({ center: [view.lon, view.lat], zoom: Math.max(4, view.zoom), pitch: 56 });
    }
    requestMapDraw();
  }

  function zoomAroundPoint(deltaZ, sx, sy) {
    const before = screenToLatLon(sx, sy);
    view.zoom = Math.max(1.2, Math.min(14, view.zoom + deltaZ));
    const after = screenToLatLon(sx, sy);
    view.lat = clampLat(view.lat + (before.lat - after.lat));
    view.lon = view.lon + (before.lon - after.lon);
    requestMapDraw();
  }

  // ---------- Map Pointer Events ----------
  mapStage.addEventListener('pointerdown', (e) => {
    if (ui.mapLayer === 'maplibre3d' || e.target.closest('button')) return;
    mapStage.setPointerCapture(e.pointerId);
    view.dragging = true; view.moved = false;
    view.lastX = e.clientX; view.lastY = e.clientY;
  });

  mapStage.addEventListener('pointermove', (e) => {
    if (ui.mapLayer === 'maplibre3d') return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    if (view.dragging) {
      const dx = e.clientX - view.lastX;
      const dy = e.clientY - view.lastY;
      if (Math.hypot(dx, dy) > 3) view.moved = true;
      view.lastX = e.clientX; view.lastY = e.clientY;
      const scale = worldPixelSize(view.zoom);
      const nx = lonToNormX(view.lon) - dx / scale;
      const ny = Math.max(0.02, Math.min(0.98, latToNormY(view.lat) - dy / scale));
      view.lon = normXToLon(nx);
      view.lat = clampLat(normYToLat(ny));
      tooltipEl.hidden = true;
      requestMapDraw();
      return;
    }

    const geo = screenToLatLon(sx, sy);
    coordsReadout.textContent = `${geo.lat.toFixed(3)}°, ${geo.lon.toFixed(3)}° · ${ui.pickingMode ? 'Clicca per posizionare il punto' : 'Trascina · Rotella per zoom'}`;

    const hit = findPinAt(sx, sy);
    if (hit) {
      view.hoveredId = hit.id;
      mapStage.style.cursor = ui.pickingMode ? 'crosshair' : 'pointer';
      const strong = document.createElement('strong');
      const sub = document.createElement('div');
      sub.style.color = 'var(--muted)';
      if (hit.isCluster) {
        const place = hit.adv.location || hit.adv.country || 'Zona';
        strong.textContent = `${hit.count} uscite · ${place}`;
        sub.textContent = `${hit.adv.maxAlt ? 'Picco max ' + hit.adv.maxAlt + ' m · ' : ''}Clicca per avvicinare`;
      } else {
        const cat = CATEGORIES[hit.adv.category]?.label || 'Gita';
        const statusTxt = hit.adv.status === 'wishlist' ? 'Da fare' : (hit.adv.date ? hit.adv.date.slice(0, 10) : 'Fatto');
        const extra = [
          hit.adv.km ? `${hit.adv.km} km` : '',
          hit.adv.maxAlt ? `max ${hit.adv.maxAlt} m` : '',
        ].filter(Boolean).join(' · ');
        strong.textContent = hit.adv.title;
        sub.textContent = `${statusTxt} · ${cat}${extra ? ' · ' + extra : ''}`;
      }
      tooltipEl.replaceChildren(strong, sub);
      tooltipEl.style.left = `${Math.min(rect.width - 250, Math.max(10, sx + 14))}px`;
      tooltipEl.style.top = `${Math.max(10, sy - 48)}px`;
      tooltipEl.hidden = false;
      requestMapDraw();
    } else if (view.hoveredId !== null) {
      view.hoveredId = null;
      mapStage.style.cursor = ui.pickingMode ? 'crosshair' : 'grab';
      tooltipEl.hidden = true;
      requestMapDraw();
    }
  });

  mapStage.addEventListener('pointerup', (e) => {
    if (!view.dragging) return;
    view.dragging = false;
    if (view.moved) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    if (ui.pickingMode) {
      const geo = screenToLatLon(sx, sy);
      const preset = ui.pickingPreset || {};
      setPickingMode(false);
      openEditor(null, {
        ...preset,
        lat: Math.round(geo.lat * 10000) / 10000,
        lon: Math.round(geo.lon * 10000) / 10000,
        country: detectCountryFromCoords(geo.lat, geo.lon),
      });
      return;
    }

    const hit = findPinAt(sx, sy);
    if (hit) {
      if (hit.isCluster) {
        view.lat = hit.lat; view.lon = hit.lon;
        view.zoom = Math.min(12.2, view.zoom + 2.2);
        tooltipEl.hidden = true;
        requestMapDraw();
        return;
      }
      ui.selectedId = hit.id;
      renderList();
      requestMapDraw();
      openDetail(hit.adv);
    }
  });

  mapStage.addEventListener('wheel', (e) => {
    if (ui.mapLayer === 'maplibre3d') return;
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    zoomAroundPoint(e.deltaY < 0 ? 0.55 : -0.55, e.clientX - rect.left, e.clientY - rect.top);
  }, { passive: false });

  mapStage.addEventListener('dblclick', (e) => {
    if (ui.pickingMode || ui.mapLayer === 'maplibre3d') return;
    const rect = canvas.getBoundingClientRect();
    zoomAroundPoint(1.0, e.clientX - rect.left, e.clientY - rect.top);
  });

  window.addEventListener('resize', requestMapDraw);
  window.addEventListener('themechange', requestMapDraw);

  function setPickingMode(active, preset = null) {
    ui.pickingMode = active;
    ui.pickingPreset = active ? preset : null;
    mapStage.classList.toggle('picking', active);
    document.getElementById('pickBanner').hidden = !active;
    if (active) {
      switchView('map');
      mapStage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  // ---------- Toast ----------
  let toastTimer;
  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 4000);
  }

  function makeMetricSpan(txt) {
    const s = document.createElement('span');
    s.textContent = txt;
    return s;
  }

  function flyToAdventure(adv, openModal = true) {
    switchView('map');
    ui.selectedId = adv.id;
    view.lat = adv.lat;
    view.lon = adv.lon;
    view.zoom = adv.track?.length > 1 ? 10.2 : 9.4;
    if (ui.mapLayer === 'maplibre3d' && mlMap) {
      mlMap.flyTo({ center: [adv.lon, adv.lat], zoom: Math.max(10, view.zoom), pitch: 58 });
    }
    renderList();
    requestMapDraw();
    if (openModal) openDetail(adv);
  }

  // ---------- Render: Profile & Hero ----------
  function renderProfile() {
    document.getElementById('siteTitleHeading').textContent = state.profile.title || 'Diario Viandante';
    document.getElementById('siteSubtitle').textContent = state.profile.subtitle || '';
    const link = document.getElementById('footerSupportLink');
    if (state.profile.supportUrl && /^https?:\/\//i.test(state.profile.supportUrl)) {
      link.href = state.profile.supportUrl;
      link.hidden = false;
    } else {
      link.hidden = true;
    }
    const wishCount = state.adventures.filter((a) => a.status === 'wishlist').length;
    document.getElementById('wishCountTab').textContent = String(wishCount);
  }

  function renderHero() {
    const done = state.adventures.filter((a) => a.status === 'done' && (!ui.publicPreview || isAdventurePublicVisible(a)));
    const totalKm = Math.round(done.reduce((s, a) => s + (Number(a.km) || 0), 0));
    const totalElev = Math.round(done.reduce((s, a) => s + (Number(a.elevGain) || 0), 0));
    const highestAdv = done.reduce((best, a) => ((a.maxAlt || 0) > (best?.maxAlt || 0) ? a : best), null);
    const years = done.map((a) => (a.date || '').slice(0, 4)).filter((y) => /^\d{4}$/.test(y)).toSorted();
    const spanTxt = years.length ? `${years[0]} – ${years[years.length - 1]}` : 'Dal 2015';
    const earthLaps = (totalKm / 40075).toFixed(1).replace('.', ',');
    const everests = Math.round(totalElev / 8849);
    const tracksCnt = done.filter((a) => a.track?.length > 1).length;

    const kicker = document.getElementById('heroKicker');
    if (kicker) kicker.textContent = `${state.profile.title || 'Diario Viandante'} · Diario Outdoor · ${spanTxt}`;

    const gpsBtn = document.getElementById('btnHeroGpsOnly');
    if (gpsBtn) {
      gpsBtn.textContent = ui.tracksOnly ? `Tutte le uscite (${done.length.toLocaleString('it-IT', { useGrouping: 'always' })})` : `Solo tracce GPS (${tracksCnt})`;
    }

    const heroCards = [
      [done.length.toLocaleString('it-IT', { useGrouping: 'always' }), `Uscite GPS (${spanTxt})`],
      [`${totalKm.toLocaleString('it-IT', { useGrouping: 'always' })} km`, `${earthLaps}× il giro della Terra`],
      [`${totalElev.toLocaleString('it-IT', { useGrouping: 'always' })} m`, `Dislivello D+ · ${everests}× l'Everest`],
      [highestAdv?.maxAlt ? `${highestAdv.maxAlt.toLocaleString('it-IT', { useGrouping: 'always' })} m` : '—', highestAdv ? `Quota max · ${highestAdv.location || highestAdv.title}` : 'Quota massima'],
    ];

    const nodes = heroCards.map(([val, lbl]) => {
      const box = document.createElement('div');
      box.className = 'hero-stat';
      const p1 = document.createElement('p'); p1.className = 'hero-stat-val'; p1.textContent = val;
      const p2 = document.createElement('p'); p2.className = 'hero-stat-lbl'; p2.textContent = lbl;
      box.append(p1, p2);
      return box;
    });
    document.getElementById('heroMetrics')?.replaceChildren(...nodes);
  }

  // ---------- Render: Curated Highlights ("Le Mie Imprese") ----------
  function renderHighlights() {
    const grid = document.getElementById('highlightsGrid');
    if (!grid) return;
    const done = state.adventures.filter((a) => a.status === 'done' && (!ui.publicPreview || isAdventurePublicVisible(a)));
    if (!done.length) { grid.replaceChildren(); return; }

    const topAlt = done.reduce((b, a) => ((a.maxAlt || 0) > (b?.maxAlt || 0) ? a : b), null);
    const topElev = done.reduce((b, a) => ((a.elevGain || 0) > (b?.elevGain || 0) ? a : b), null);
    const topKm = done.reduce((b, a) => ((a.km || 0) > (b?.km || 0) ? a : b), null);
    const topTrail = done
      .filter((a) => a.category === 'trail' && a.id !== topAlt?.id && a.id !== topElev?.id)
      .reduce((b, a) => (((a.elevGain || 0) + (a.km || 0) * 40) > ((b?.elevGain || 0) + (b?.km || 0) * 40) ? a : b), null)
      || done.find((a) => a.track?.length > 1 && a.id !== topAlt?.id && a.id !== topElev?.id && a.id !== topKm?.id);

    const picks = [
      topAlt && { tag: 'Vetta più alta', val: `${topAlt.maxAlt.toLocaleString('it-IT', { useGrouping: 'always' })} m`, adv: topAlt, extra: `${topAlt.date} · D+ ${topAlt.elevGain || 0} m` },
      topElev && { tag: 'Dislivello record', val: `D+ ${topElev.elevGain.toLocaleString('it-IT', { useGrouping: 'always' })} m`, adv: topElev, extra: `${topElev.date} · ${topElev.km} km` },
      topKm && { tag: 'Uscita più lunga', val: `${topKm.km.toLocaleString('it-IT', { useGrouping: 'always' })} km`, adv: topKm, extra: `${topKm.date} · D+ ${topKm.elevGain || 0} m` },
      topTrail && { tag: 'Trail & Montagna', val: `${topTrail.km} km · D+ ${topTrail.elevGain} m`, adv: topTrail, extra: `${topTrail.date} · max ${topTrail.maxAlt} m` },
    ].filter(Boolean);

    const cards = picks.map((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'highlight-card';
      btn.addEventListener('click', () => flyToAdventure(p.adv, true));

      const tag = document.createElement('span');
      tag.className = 'highlight-tag';
      tag.style.color = getCatColor(p.adv.category);
      tag.textContent = p.tag;

      const val = document.createElement('p');
      val.className = 'highlight-value';
      val.textContent = p.val;

      const name = document.createElement('p');
      name.className = 'highlight-name';
      name.textContent = p.adv.title;

      const sub = document.createElement('p');
      sub.className = 'highlight-sub';
      sub.textContent = `${p.extra}${p.adv.track?.length > 1 ? ' · Traccia GPS' : ''}`;

      btn.append(tag, val, name, sub);
      return btn;
    });
    grid.replaceChildren(...cards);
  }

  // ---------- Render: Side Diary List (Paginated for 2,300+ items) ----------
  function renderList() {
    const listEl = document.getElementById('adventureList');
    const items = getFilteredAdventures();
    document.getElementById('listHeading').textContent = `Uscite (${items.length.toLocaleString('it-IT', { useGrouping: 'always' })})`;

    if (!items.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = 'Nessuna uscita con questi filtri. Prova a cambiare disciplina/anno o importa nuove tracce e foto!';
      listEl.replaceChildren(empty);
      return;
    }

    const visible = items.slice(0, ui.listLimit);
    const nodes = visible.map((adv) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `adv-card${adv.photos?.length ? ' has-photo' : ''}${adv.id === ui.selectedId ? ' is-selected' : ''}`;
      btn.addEventListener('click', () => flyToAdventure(adv, true));

      if (adv.photos?.length) {
        const img = document.createElement('img');
        img.className = 'adv-thumb';
        img.src = adv.photos[0];
        img.alt = adv.title;
        img.loading = 'lazy';
        btn.appendChild(img);
      }

      const body = document.createElement('div');
      body.className = 'adv-body';

      const top = document.createElement('div');
      top.className = 'adv-meta-top';

      const catBadge = document.createElement('span');
      catBadge.className = 'badge';
      const dot = document.createElement('span');
      dot.className = 'chip-dot';
      dot.style.background = getCatColor(adv.category);
      catBadge.append(dot, document.createTextNode(CATEGORIES[adv.category]?.short || 'Gita'));

      const statusBadge = document.createElement('span');
      statusBadge.className = `badge ${adv.status === 'wishlist' ? 'badge-wish' : 'badge-done'}`;
      statusBadge.textContent = adv.status === 'wishlist' ? `Da fare · ${adv.season || ''}` : (adv.date ? adv.date.slice(0, 10) : 'Fatto');

      top.append(catBadge, statusBadge);

      const h3 = document.createElement('h3');
      h3.className = 'adv-title';
      h3.textContent = adv.title;

      const loc = document.createElement('p');
      loc.className = 'adv-loc';
      loc.textContent = [...new Set([adv.location, adv.country].filter(Boolean))].join(' · ') || `${adv.lat.toFixed(2)}°, ${adv.lon.toFixed(2)}°`;

      const metrics = document.createElement('div');
      metrics.className = 'adv-metrics';
      if (adv.km) metrics.appendChild(makeMetricSpan(`${adv.km} km`));
      if (adv.elevGain) metrics.appendChild(makeMetricSpan(`D+ ${adv.elevGain} m`));
      if (adv.maxAlt) metrics.appendChild(makeMetricSpan(`Max ${adv.maxAlt} m`));
      if (adv.track?.length > 1) metrics.appendChild(makeMetricSpan('GPS'));

      body.append(top, h3, loc, metrics);
      btn.appendChild(body);
      return btn;
    });

    if (items.length > ui.listLimit) {
      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'btn btn-sm';
      more.style.width = '100%';
      more.textContent = `Mostra altre 60 uscite (rimanenti: ${(items.length - ui.listLimit).toLocaleString('it-IT', { useGrouping: 'always' })})`;
      more.addEventListener('click', () => { ui.listLimit += 60; renderList(); });
      nodes.push(more);
    }

    listEl.replaceChildren(...nodes);
  }

  // ---------- Render: Editorial Diary ("Diario di Bordo") ----------
  const MONTHS_IT = [
    'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno',
    'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre',
  ];

  function formatDateIt(iso) {
    const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return iso || 'Data da definire';
    const day = parseInt(m[3], 10);
    const mon = MONTHS_IT[parseInt(m[2], 10) - 1] || m[2];
    return `${day} ${mon.toLowerCase()} ${m[1]}`;
  }

  function formatChapterIt(ym) {
    const m = String(ym || '').match(/^(\d{4})-(\d{2})$/);
    if (!m) return 'Senza data';
    const mon = MONTHS_IT[parseInt(m[2], 10) - 1] || m[2];
    return `${mon} ${m[1]}`;
  }

  function isAutoGarminNote(notes) {
    const s = String(notes || '').trim();
    return !s || /\(Garmin Connect\)\.$/.test(s) || /^Traccia importata da /.test(s);
  }

  function hasCustomStory(adv) {
    return Boolean((adv.notes && !isAutoGarminNote(adv.notes)) || adv.photos?.length || (adv.mood && adv.mood.trim()));
  }

  function isDiaryMilestone(adv) {
    if (hasCustomStory(adv)) return true;
    if (adv.category === 'offroad' || adv.category === 'alpinismo') return true;
    if ((adv.maxAlt || 0) >= 2400 && ((adv.elevGain || 0) >= 350 || (adv.km || 0) >= 6)) return true;
    if ((adv.elevGain || 0) >= 1200) return true;
    if ((adv.km || 0) >= 75) return true;
    if (adv.category === 'trail' && (adv.elevGain || 0) >= 750) return true;
    return false;
  }

  function renderDiaryYearFilter() {
    const sel = document.getElementById('diaryYearFilter');
    if (!sel) return;
    const years = [
      ...new Set(
        state.adventures
          .filter((a) => a.status === 'done')
          .map((a) => (a.date || '').slice(0, 4))
          .filter((y) => /^\d{4}$/.test(y)),
      ),
    ].toSorted((a, b) => b.localeCompare(a));
    sel.replaceChildren(new Option('Tutti gli anni', 'all'), ...years.map((y) => new Option(y, y)));
    sel.value = years.includes(ui.diaryYear) ? ui.diaryYear : 'all';
    ui.diaryYear = sel.value;
  }

  function renderDiary() {
    const stream = document.getElementById('diaryStream');
    if (!stream) return;

    const done = state.adventures.filter((a) => a.status === 'done' && (!ui.publicPreview || isAdventurePublicVisible(a)));
    const customCount = done.filter(hasCustomStory).length;
    const q = ui.diarySearch.trim().toLowerCase();

    const filtered = done
      .filter((a) => {
        if (ui.diaryMode === 'stories' && !hasCustomStory(a)) return false;
        if (ui.diaryMode === 'highlights' && !isDiaryMilestone(a)) return false;
        if (ui.diaryCat !== 'all' && a.category !== ui.diaryCat) return false;
        if (ui.diaryYear !== 'all' && (a.date || '').slice(0, 4) !== ui.diaryYear) return false;
        if (q) {
          const hay = `${a.title} ${a.location} ${a.country} ${a.gear} ${a.notes} ${a.mood || ''} ${a.season || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .toSorted((a, b) => (b.date || '0000-00-00').localeCompare(a.date || '0000-00-00'));

    const sub = document.getElementById('diarySubtitle');
    if (sub) {
      const shownTxt = filtered.length === 1
        ? '1 pagina in vista'
        : `${filtered.length.toLocaleString('it-IT', { useGrouping: 'always' })} pagine in vista`;
      const totalTxt = done.length.toLocaleString('it-IT', { useGrouping: 'always' });
      const storyTxt = customCount === 1 ? '1 racconto illustrato' : `${customCount.toLocaleString('it-IT', { useGrouping: 'always' })} racconti / pagine con foto`;
      sub.textContent = `${shownTxt} (${storyTxt} · ${totalTxt} uscite nello storico) — clicca "Scrivi racconto" su qualsiasi giornata per arricchirla.`;
    }

    if (!filtered.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      const p = document.createElement('p');
      p.style.margin = '0 0 12px';
      p.textContent =
        ui.diaryMode === 'stories' && !customCount
          ? 'Non hai ancora scritto una pagina personale nel diario. Aggiungi il primo racconto di viaggio o arricchisci una delle tue imprese!'
          : 'Nessuna pagina di diario trovata con questi filtri.';
      const cta = document.createElement('button');
      cta.type = 'button';
      cta.className = 'btn btn-primary btn-sm';
      if (ui.diaryMode === 'stories' && !customCount) {
        cta.textContent = '+ Scrivi la prima pagina di diario';
        cta.addEventListener('click', () =>
          openEditor(null, { status: 'done', category: 'offroad', gear: 'Dacia Duster 4x4 1.5 dCi', isDiary: true, focusTitle: true }),
        );
      } else {
        cta.textContent = 'Mostra Imprese & Racconti';
        cta.addEventListener('click', () => {
          ui.diaryMode = 'highlights';
          ui.diaryCat = 'all';
          ui.diaryYear = 'all';
          ui.diarySearch = '';
          ui.diaryLimit = 30;
          document.querySelectorAll('[data-diary-mode]').forEach((c) => c.setAttribute('aria-pressed', c.dataset.diaryMode === 'highlights' ? 'true' : 'false'));
          const catEl = document.getElementById('diaryCatFilter');
          const yrEl = document.getElementById('diaryYearFilter');
          const sEl = document.getElementById('diarySearch');
          if (catEl) catEl.value = 'all';
          if (yrEl) yrEl.value = 'all';
          if (sEl) sEl.value = '';
          renderDiary();
        });
      }
      empty.append(p, cta);
      stream.replaceChildren(empty);
      return;
    }

    const visible = filtered.slice(0, ui.diaryLimit);
    const chapters = new Map();
    for (const adv of visible) {
      const ym = /^\d{4}-\d{2}/.test(adv.date || '') ? adv.date.slice(0, 7) : 'senza-data';
      if (!chapters.has(ym)) chapters.set(ym, []);
      chapters.get(ym).push(adv);
    }

    const frag = document.createDocumentFragment();
    for (const [ym, entries] of chapters.entries()) {
      const sec = document.createElement('section');
      sec.className = 'diary-chapter';

      const head = document.createElement('div');
      head.className = 'diary-chapter-head';
      const h3 = document.createElement('h3');
      h3.className = 'diary-chapter-title';
      h3.textContent = formatChapterIt(ym);
      const cnt = document.createElement('span');
      cnt.className = 'diary-chapter-count';
      cnt.textContent = entries.length === 1 ? '1 pagina' : `${entries.length} pagine`;
      head.append(h3, cnt);

      const tl = document.createElement('div');
      tl.className = 'diary-timeline';

      for (const adv of entries) {
        const art = document.createElement('article');
        art.className = 'diary-entry';

        const dot = document.createElement('span');
        dot.className = 'diary-entry-dot';
        dot.style.background = getCatColor(adv.category);
        art.appendChild(dot);

        if (adv.photos?.length) {
          const gal = document.createElement('div');
          gal.className = 'diary-entry-photos';
          adv.photos.slice(0, 3).forEach((src, idx) => {
            const img = document.createElement('img');
            img.src = src;
            img.alt = `${adv.title} — foto ${idx + 1}`;
            img.loading = 'lazy';
            img.addEventListener('click', () => openDetail(adv));
            gal.appendChild(img);
          });
          art.appendChild(gal);
        }

        const body = document.createElement('div');
        body.className = 'diary-entry-body';

        const meta = document.createElement('div');
        meta.className = 'diary-entry-meta';

        const dateEl = document.createElement('span');
        dateEl.className = 'diary-date-label';
        dateEl.textContent = formatDateIt(adv.date);

        const badgeWrap = document.createElement('div');
        badgeWrap.style.display = 'flex';
        badgeWrap.style.flexWrap = 'wrap';
        badgeWrap.style.gap = '6px';

        const catBadge = document.createElement('span');
        catBadge.className = 'badge';
        const cDot = document.createElement('span');
        cDot.className = 'chip-dot';
        cDot.style.background = getCatColor(adv.category);
        catBadge.append(cDot, document.createTextNode(CATEGORIES[adv.category]?.label || 'Gita'));
        badgeWrap.appendChild(catBadge);

        if (adv.mood && adv.mood.trim()) {
          const moodBadge = document.createElement('span');
          moodBadge.className = 'badge badge-wish';
          moodBadge.textContent = adv.mood.trim();
          badgeWrap.appendChild(moodBadge);
        }

        if (adv.track?.length > 1) {
          const gpsBadge = document.createElement('span');
          gpsBadge.className = 'badge badge-done';
          gpsBadge.textContent = 'Traccia GPS';
          badgeWrap.appendChild(gpsBadge);
        }

        const recRoutes = getRecognizedRoutesForAdv(adv.id);
        if (recRoutes.length) {
          const pkBadge = document.createElement('span');
          pkBadge.className = 'badge';
          pkBadge.style.background = 'color-mix(in srgb, var(--primary) 13%, var(--surface))';
          pkBadge.style.color = 'var(--primary)';
          pkBadge.textContent = recRoutes.length > 1
            ? `${recRoutes.length} vette riconosciute · ${recRoutes[0].alt} m`
            : `Vetta GPX: ${recRoutes[0].name.split('·')[0].trim()}`;
          badgeWrap.appendChild(pkBadge);
        }

        meta.append(dateEl, badgeWrap);

        const titleEl = document.createElement('h4');
        titleEl.className = 'diary-entry-title';
        titleEl.style.cursor = 'pointer';
        titleEl.textContent = adv.title;
        titleEl.addEventListener('click', () => openDetail(adv));

        const locStr = [...new Set([adv.location, adv.country].filter(Boolean))].join(' · ');
        const locEl = document.createElement('p');
        locEl.className = 'diary-entry-loc';
        locEl.textContent = locStr || `${adv.lat.toFixed(3)}°, ${adv.lon.toFixed(3)}°`;

        const storyEl = document.createElement('p');
        const isCustom = Boolean(adv.notes && !isAutoGarminNote(adv.notes));
        storyEl.className = isCustom ? 'diary-story' : 'diary-story is-placeholder';
        storyEl.textContent = isCustom
          ? adv.notes
          : `${adv.notes ? adv.notes + ' — ' : ''}Nessun racconto ancora: aggiungi ricordi, sensazioni e foto di questa giornata.`;

        body.append(meta, titleEl, locEl, storyEl);

        const statsParts = [];
        if (adv.km) statsParts.push(`${adv.km.toLocaleString('it-IT', { useGrouping: 'always' })} km`);
        if (adv.elevGain) statsParts.push(`D+ ${adv.elevGain.toLocaleString('it-IT', { useGrouping: 'always' })} m`);
        if (adv.maxAlt) statsParts.push(`Max ${adv.maxAlt.toLocaleString('it-IT', { useGrouping: 'always' })} m`);
        if (adv.gear) statsParts.push(adv.gear);
        if (statsParts.length) {
          const strip = document.createElement('div');
          strip.className = 'diary-stats-strip';
          statsParts.forEach((txt) => strip.appendChild(makeMetricSpan(txt)));
          body.appendChild(strip);
        }

        const foot = document.createElement('div');
        foot.className = 'diary-entry-foot';

        const footInfo = document.createElement('span');
        footInfo.style.fontSize = '12px';
        footInfo.style.color = 'var(--muted)';
        footInfo.textContent = adv.photos?.length
          ? `${adv.photos.length} foto allegate`
          : adv.track?.length > 1
            ? 'Profilo altimetrico & GPX disponibili'
            : `${adv.lat.toFixed(3)}°, ${adv.lon.toFixed(3)}°`;

        const actions = document.createElement('div');
        actions.className = 'diary-entry-actions';

        const btnStory = document.createElement('button');
        btnStory.type = 'button';
        btnStory.className = isCustom ? 'btn btn-sm' : 'btn btn-sm btn-primary';
        btnStory.textContent = isCustom ? 'Modifica racconto' : 'Scrivi racconto';
        btnStory.addEventListener('click', () => openEditor(adv, { isDiary: true, focusNotes: true }));

        const btnPhoto = document.createElement('button');
        btnPhoto.type = 'button';
        btnPhoto.className = 'btn btn-sm';
        btnPhoto.textContent = '+ Foto';
        btnPhoto.addEventListener('click', () => {
          ui.attachingToId = adv.id;
          ui.attachReopenDetail = false;
          document.getElementById('attachPhotoInput').click();
        });

        const btnMap = document.createElement('button');
        btnMap.type = 'button';
        btnMap.className = 'btn btn-sm';
        btnMap.textContent = 'Vedi sulla mappa';
        btnMap.addEventListener('click', () => flyToAdventure(adv, false));

        actions.append(btnStory, btnPhoto, btnMap);
        foot.append(footInfo, actions);
        body.appendChild(foot);

        art.appendChild(body);
        tl.appendChild(art);
      }

      sec.append(head, tl);
      frag.appendChild(sec);
    }

    if (filtered.length > ui.diaryLimit) {
      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'btn';
      more.style.alignSelf = 'center';
      more.textContent = `Mostra altre 30 pagine di diario (rimanenti: ${(filtered.length - ui.diaryLimit).toLocaleString('it-IT', { useGrouping: 'always' })})`;
      more.addEventListener('click', () => {
        ui.diaryLimit += 30;
        renderDiary();
      });
      frag.appendChild(more);
    }

    stream.replaceChildren(frag);
  }

  // ---------- Render: Vette & Vie Riconosciute (Verified GPS/FIT Catalog) ----------
  const PEAK_GROUPS = [
    { id: '4000', title: 'Massiccio del Monte Rosa & 4.000 m', sub: 'Alpi Pennine & Graie · 8 vette sopra i 4.000 m' },
    { id: 'bianco', title: 'Massiccio del Monte Bianco', sub: 'Courmayeur (Val Veny / Val Ferret) & Chamonix' },
    { id: 'alpi', title: 'Alpi Cozie, Graie, Valle d’Aosta & Svizzera', sub: 'Monviso, Valli di Lanzo, Gran San Bernardo, Vallese' },
    { id: 'dolomiti', title: 'Dolomiti & Alpi Giulie', sub: 'Catinaccio, Jôf di Montasio, Tre Cime, Braies' },
    { id: 'gransasso', title: 'Gran Sasso d’Italia', sub: 'Corno Grande, Corno Piccolo & Sentiero del Centenario' },
    { id: 'appennino', title: 'Velino-Sirente, Meta, Mainarde & Appennino', sub: 'PNALM, Mainarde, Ernici, Majella, Simbruini, Cairo, Sibillini, Aurunci' },
    { id: 'ghiaccio', title: 'Cascate di Ghiaccio & Falesie', sub: 'Cogne, Gressoney-la-Trinité, Pontey & Molise' },
  ];

  const RECOGNIZED_PEAKS = [
    // --- 4.000 m ---
    {
      group: '4000', alt: 4554, is4000: true, gpxVerified: true,
      name: 'Punta Gnifetti · Capanna Regina Margherita',
      area: 'Monte Rosa · Alpi Pennine (Italia / Svizzera)',
      route: 'Concatenamento 5×4000 (Spaghetti Tour) da Punta Indren',
      note: 'Rif. Città di Mantova (3.498 m) → Capanna Gnifetti (3.647 m) → Ghiacciaio del Lys → Colle del Lys (4.248 m) → Capanna Margherita (match 17 m).',
      dateLabel: '26–27 giu 2024', ascents: 1,
      primaryId: 'garmin-16125120198', ids: ['garmin-16125120198', 'garmin-16125107612'],
    },
    {
      group: '4000', alt: 4432, is4000: true, gpxVerified: true,
      name: 'Punta Parrot (Parrotspitze)',
      area: 'Monte Rosa · Alpi Pennine (Italia / Svizzera)',
      route: 'Traversata di cresta Est → Ovest dal Colle Sesia',
      note: 'Salita in concatenamento scendendo da Capanna Margherita verso la cresta affilata della Parrot (traccia FIT a 4.411 m) e discesa verso la Ludwigshöhe.',
      dateLabel: '27 giu 2024', ascents: 1,
      primaryId: 'garmin-16125120198', ids: ['garmin-16125120198'],
    },
    {
      group: '4000', alt: 4341, is4000: true, gpxVerified: true,
      name: 'Ludwigshöhe',
      area: 'Monte Rosa · Alpi Pennine (Italia / Svizzera)',
      route: 'Cresta Est-Ovest dal Colle del Lys / Punta Parrot',
      note: 'Quarta vetta del concatenamento del 27 giugno 2024 (match 35 m dalle coordinate ufficiali di vetta).',
      dateLabel: '27 giu 2024', ascents: 1,
      primaryId: 'garmin-16125120198', ids: ['garmin-16125120198'],
    },
    {
      group: '4000', alt: 4322, is4000: true, gpxVerified: true,
      name: 'Corno Nero (Schwarzhorn)',
      area: 'Monte Rosa · Alpi Pennine (Italia)',
      route: 'Pendio / Parete Nord dal colle sotto la Ludwigshöhe',
      note: 'Quinta vetta 4.000 m della giornata: sosta registrata dal GPS a soli 7 m dalla Madonnina sommitale.',
      dateLabel: '27 giu 2024', ascents: 1,
      primaryId: 'garmin-16125120198', ids: ['garmin-16125120198'],
    },
    {
      group: '4000', alt: 4228, is4000: true, gpxVerified: true,
      name: 'Castore',
      area: 'Monte Rosa · Alpi Pennine (Italia / Svizzera)',
      route: 'Via Normale dal Rifugio Quintino Sella & Cresta Sud-Est',
      note: 'Avvicinamento dal Colle Bettaforca al Rif. Quintino Sella al Felik (3.585 m), Colle del Felik (4.061 m) e cresta aerea fino in vetta.',
      dateLabel: '12–13 set 2020', ascents: 1,
      primaryId: 'garmin-5532503162', ids: ['garmin-5532503162', 'garmin-5526847521'],
    },
    {
      group: '4000', alt: 4215, is4000: true, gpxVerified: true,
      name: 'Piramide Vincent',
      area: 'Monte Rosa · Alpi Pennine (Italia)',
      route: 'Via Normale (versante Nord-Ovest) dal Ghiacciaio del Garstelet',
      note: 'Prima cima 4.000 m concatenata all’alba del 27 giugno 2024 salendo da Capanna Gnifetti (match 28 m dalla vetta).',
      dateLabel: '27 giu 2024', ascents: 1,
      primaryId: 'garmin-16125120198', ids: ['garmin-16125120198'],
    },
    {
      group: '4000', alt: 4061, is4000: true, gpxVerified: true,
      name: 'Gran Paradiso',
      area: 'Massiccio del Gran Paradiso · Valsavarenche (AO)',
      route: 'Via Normale dal Rif. Vittorio Emanuele II (in giornata) + Versante Chabod',
      note: '21,3 km e 2.031 m D+ da Pont fino alla Schiena d’Asino / cresta sommitale (3.966 m barometrico) nel 2020; ritorno sul versante Rif. Chabod / Ghiacciaio di Laveciau fino a 3.425 m nel giu 2025.',
      dateLabel: 'set 2020 · giu 2025', ascents: 2,
      primaryId: 'garmin-5506764016', ids: ['garmin-5506764016', 'garmin-19376146380', 'garmin-19376142429', 'garmin-19376149132'],
    },
    {
      group: '4000', alt: 4046, is4000: true, gpxVerified: true,
      name: 'Punta Giordani',
      area: 'Monte Rosa · Alpi Pennine (Italia)',
      route: 'Via Normale / Cresta Sud-Est da Punta Indren (3.275 m)',
      note: 'Salita diretta dal Ghiacciaio d’Indren con cresta finale fino alla vetta a 4.046 m.',
      dateLabel: '19 giu 2024', ascents: 1,
      primaryId: 'garmin-15997610638', ids: ['garmin-15997610638'],
    },

    // --- MONTE BIANCO ---
    {
      group: 'bianco', alt: 3930, is4000: false, gpxVerified: true,
      name: 'Aiguille de Tré-la-Tête',
      area: 'Massiccio del Monte Bianco · Val Veny (Courmayeur)',
      route: 'Traversata integrale Est → Ovest: Biv. Rainetto → Petit Mont Blanc → Tré-la-Tête → Ghiacciaio Lex Blanche → Biv. Hess',
      note: 'Grande cavalcata alpinistica di 17,8 km in due giorni: Bivacco Gino Rainetto (3.047 m, match 1 m), Petit Mont Blanc (3.424 m), punte Centrale e Occidentale (3.930 m) e discesa per il Bivacco Adolfo Hess (2.958 m, match 15 m).',
      dateLabel: '20–21 giu 2026', ascents: 1,
      primaryId: 'garmin-23333498974', ids: ['garmin-23333498974', 'garmin-23333490756'],
    },
    {
      group: 'bianco', alt: 3842, is4000: false, gpxVerified: true,
      name: 'Aiguille du Midi · Arête des Cosmiques & Pointes Lachenal (3.613 m)',
      area: 'Massiccio del Monte Bianco · Chamonix (Francia)',
      route: 'Refuge des Cosmiques (3.613 m) → Pointes Lachenal → risalita verso Arête des Cosmiques',
      note: 'Due giorni in quota sul ghiacciaio del Col du Midi: traversata alle Pointes Lachenal (match 40 m) e risalita verso l’Aiguille du Midi.',
      dateLabel: '23–24 giu 2024', ascents: 2,
      primaryId: 'garmin-16079415569', ids: ['garmin-16079415569', 'garmin-16079410986'],
    },
    {
      group: 'bianco', alt: 3669, is4000: false, gpxVerified: true,
      name: 'Mont Blanc du Tacul (versante Nord-Ovest)',
      area: 'Massiccio del Monte Bianco · Chamonix (Francia)',
      route: 'Attacco Via Normale / Triangle du Tacul dal Col du Midi (quota 3.669 m)',
      note: 'Salita mattutina dal Refuge des Cosmiques sul pendio NW del Tacul fino a 3.669 m e rientro al rifugio.',
      dateLabel: '24 giu 2024', ascents: 1,
      primaryId: 'garmin-16079412832', ids: ['garmin-16079412832'],
    },
    {
      group: 'bianco', alt: 3535, is4000: false, gpxVerified: true,
      name: 'Aiguilles Marbrées',
      area: 'Massiccio del Monte Bianco · Punta Helbronner (Courmayeur)',
      route: 'Traversata classica Nord → Sud (PD+) dal Rifugio Torino',
      note: 'Cresta mista di roccia e neve sopra il Ghiacciaio del Gigante: punta Nord (match 16 m) e traversata verso la punta Sud con rientro al Rif. Torino.',
      dateLabel: '16 ago 2024', ascents: 1,
      primaryId: 'garmin-16778506705', ids: ['garmin-16778506705'],
    },
    {
      group: 'bianco', alt: 3424, is4000: false, gpxVerified: true,
      name: 'Petit Mont Blanc & Bivacco Gino Rainetto (3.047 m)',
      area: 'Massiccio del Monte Bianco · Val Veny (Courmayeur)',
      route: 'Via Normale dal Bivacco Rainetto + cresta verso Tré-la-Tête (3.487 m)',
      note: 'Salito da La Visaille con pernotto al Bivacco Rainetto (match 1 m), vetta del Petit Mont Blanc (match 10 m) nel 2024 e ripetuto in traversata nel 2026.',
      dateLabel: 'giu 2024 · giu 2026', ascents: 2,
      primaryId: 'garmin-15941849475', ids: ['garmin-15941849475', 'garmin-15941819197'],
    },
    {
      group: 'bianco', alt: 2835, is4000: false, gpxVerified: true,
      name: 'Bivacco Giusto Gervasutti al Fréboudze',
      area: 'Massiccio del Monte Bianco · Val Ferret (Courmayeur)',
      route: 'Salita da Lavachey lungo la morena e il Ghiacciaio del Fréboudze',
      note: 'Traccia esatta fino all’iconico bivacco sospeso davanti alle Grandes Jorasses (match 1 m).',
      dateLabel: '8 giu 2024', ascents: 1,
      primaryId: 'garmin-15801719998', ids: ['garmin-15801719998'],
    },
    {
      group: 'bianco', alt: 2780, is4000: false, gpxVerified: true,
      name: 'Col Chasseur · Bivacco Borelli-Pivano (2.325 m) · Rifugio Monzino (2.590 m)',
      area: 'Massiccio del Monte Bianco · Val Veny (Courmayeur)',
      route: 'Traversata attrezzata: Ferrata Borelli → Col Chasseur → Rif. Monzino → Ferrata Garda',
      note: 'Grande anello di 14–15 km e 1.585 m D+ sotto l’Aiguille Noire de Peuterey, percorso due volte (2024 e 2026) più salita diretta al Monzino.',
      dateLabel: 'giu 2024 · lug 2024 · giu 2026', ascents: 3,
      primaryId: 'garmin-16044792006', ids: ['garmin-16044792006', 'garmin-23287466535', 'garmin-16190239533'],
    },
    {
      group: 'bianco', alt: 2537, is4000: false, gpxVerified: true,
      name: 'Grand Col Ferret & Rifugio Elena',
      area: 'Val Ferret · Confine Italia / Svizzera (Courmayeur)',
      route: 'Salita da Arnouva per il Rifugio Elena al Grand Col Ferret',
      note: 'Classica balconata sul versante est del Monte Bianco fino al passo di confine.',
      dateLabel: '18 ott 2022', ascents: 1,
      primaryId: 'garmin-9813616860', ids: ['garmin-9813616860'],
    },

    // --- ALPI COZIE, GRAIE, VDA & SVIZZERA ---
    {
      group: 'alpi', alt: 3841, is4000: false, gpxVerified: true,
      name: 'Monviso (Re di Pietra)',
      area: 'Alpi Cozie · Pontechianale (CN)',
      route: 'Via Normale (Parete Sud, PD-) dal Vallone delle Forciolline',
      note: 'Salita autunnale epica in 3 giorni da Castello di Pontechianale: Bivacco Boarelli (2.820 m) → Bivacco Andreotti (3.225 m) → Ghiacciaio Sella → vetta.',
      dateLabel: '22–24 ott 2021', ascents: 1,
      primaryId: 'garmin-7709533305', ids: ['garmin-7709533305', 'garmin-7709512765', 'garmin-7709542043'],
    },
    {
      group: 'alpi', alt: 3142, is4000: false, gpxVerified: true,
      name: 'Becca di Nona',
      area: 'Alpi Graie · Gressan / Pila (AO)',
      route: 'Via Normale da Pila via Eremo di San Grato e Comboé',
      note: '18,4 km e 1.583 m D+ fino alla cima panoramica sopra Aosta.',
      dateLabel: '17 lug 2024', ascents: 1,
      primaryId: 'garmin-16461612273', ids: ['garmin-16461612273'],
    },
    {
      group: 'alpi', alt: 3092, is4000: false, gpxVerified: true,
      name: 'Gruppo Bessanese · Rifugio Gastaldi (2.659 m → quota 3.092 m)',
      area: 'Alpi di Lanzo · Balme / Pian della Mussa (TO)',
      route: 'Salita al Rifugio Gastaldi e contrafforte NW verso Punta Adami / Bessanese',
      note: 'Pernotto al Rif. Bartolomeo Gastaldi (match 19 m) e salita alpinistica il giorno successivo fino a quota 3.092 m sotto l’Uia di Bessanese.',
      dateLabel: '29–30 set 2018', ascents: 1,
      primaryId: 'garmin-3056232777', ids: ['garmin-3056232777', 'garmin-3056231593'],
    },
    {
      group: 'alpi', alt: 3046, is4000: false, gpxVerified: true,
      name: 'Punta Pousset',
      area: 'Massiccio del Gran Paradiso · Crétaz / Cogne (AO)',
      route: 'Via Normale / Cresta Est da Crétaz',
      note: '17,1 km e 1.679 m D+ fino a questo tremila affacciato sulla parete nord del Gran Paradiso.',
      dateLabel: '11 giu 2025', ascents: 1,
      primaryId: 'garmin-19403115882', ids: ['garmin-19403115882'],
    },
    {
      group: 'alpi', alt: 2885, is4000: false, gpxVerified: true,
      name: 'Cresta Gran San Bernardo (zona Pain de Sucre / Mont Fourchon)',
      area: 'Alpi Pennine · Saint-Rhémy-en-Bosses (AO)',
      route: 'Anello dall’Alpeggio Baou (2.351 m) alla cresta di confine (2.885 m)',
      note: 'Tre uscite nella conca del Gran San Bernardo (2022 e 2024), con salita di cresta sul contrafforte Pain de Sucre / Mont Fourchon.',
      dateLabel: 'ott 2022 · ago 2024', ascents: 3,
      primaryId: 'garmin-16715752162', ids: ['garmin-16715752162', 'garmin-9800679704', 'garmin-9819724263'],
    },
    {
      group: 'alpi', alt: 2802, is4000: false, gpxVerified: true,
      name: 'Rifugio Duca degli Abruzzi all’Oriondé (Cervino)',
      area: 'Alpi Pennine · Breuil-Cervinia / Valtournenche (AO)',
      route: 'Salita diretta da Cervinia ai piedi della Parete Sud del Cervino',
      note: '10,3 km e 821 m D+ fino allo storico rifugio sotto la Gran Becca.',
      dateLabel: '22 ago 2024', ascents: 1,
      primaryId: 'garmin-16833561128', ids: ['garmin-16833561128'],
    },
    {
      group: 'alpi', alt: 2674, is4000: false, gpxVerified: true,
      name: 'Perrons de Vallorcine (Grand Perron)',
      area: 'Aiguilles Rouges · Finhaut / Emosson (Svizzera)',
      route: 'Traversée des Perrons de Vallorcine (cresta alpinistica Est → Ovest, AD)',
      note: 'Partenza dalla Diga di Emosson (1.962 m), concatenamento delle punte dei Perrons in cresta affilata e rientro dal vallone della Veudale.',
      dateLabel: '16 giu 2025', ascents: 1,
      primaryId: 'garmin-19449697272', ids: ['garmin-19449697272'],
    },
    {
      group: 'alpi', alt: 2652, is4000: false, gpxVerified: true,
      name: 'Vallone di Saint-Barthélemy · Rifugio Cunéy',
      area: 'Alpi Pennine · Nus (AO)',
      route: 'Salita in trail da Lignan verso il Rifugio Cunéy (2.619 m)',
      note: '12,4 km e 1.284 m D+ nel vallone più selvaggio della media Valle d’Aosta.',
      dateLabel: '12 giu 2024', ascents: 1,
      primaryId: 'garmin-15877167900', ids: ['garmin-15877167900'],
    },
    {
      group: 'alpi', alt: 2600, is4000: false, gpxVerified: true,
      name: 'Monte Mars (vetta più alta Alpi Biellesi)',
      area: 'Alpi Biellesi · Fontainemore (AO / BI)',
      route: 'Salita dalla Valle del Lys / Riserva del Mont Mars',
      note: '13,2 km e 1.399 m D+ fino alla cima a 2.600 m sul confine tra Valle d’Aosta e Biellese.',
      dateLabel: '6 giu 2025', ascents: 1,
      primaryId: 'garmin-19349310392', ids: ['garmin-19349310392'],
    },
    {
      group: 'alpi', alt: 2600, is4000: false, gpxVerified: true,
      name: 'Altre valli & cime valdostane (Col Carrel, Conca di By, Becca di Viou, Mont Fallère)',
      area: 'Valle d’Aosta · Brissogne, Ollomont, Saint-Christophe, Saint-Pierre, Bionaz, Rhêmes',
      route: 'Trail e trekking in alta quota tra 2.000 e 2.600 m',
      note: 'Include Brissogne / Col Carrel (2.600 m), Ollomont / Conca di By (2.583 m), versante Becca di Viou (2.555 m), zona Rif. Mont Fallère (2.384 m), Place Moulin / Bionaz (2.109 m), Rhêmes-Notre-Dame (2.064 m) e Fénis (2.013 m).',
      dateLabel: '2020–2025', ascents: 12,
      primaryId: 'garmin-15997605100', ids: ['garmin-15997605100', 'garmin-5515484358', 'garmin-17497324092', 'garmin-17656499951'],
    },

    // --- DOLOMITI & ALPI GIULIE ---
    {
      group: 'dolomiti', alt: 2805, is4000: false, gpxVerified: true,
      name: 'Torri del Vajolet (Torre Delago / Torre Stabeler)',
      area: 'Dolomiti · Gruppo del Catinaccio (Pozza di Fassa, TN)',
      route: 'Rif. Vajolet (2.243 m) → Rif. Re Alberto I (2.621 m) → Scalata alle Torri del Vajolet',
      note: 'Traccia FIT precisa al Rif. Re Alberto I (match 6 m) e in vetta sulle Torri (2.809 m, match 7–19 m su Torre Delago / Stabeler — classiche Spigolo Piaz / Via Normale).',
      dateLabel: '27 ago 2025', ascents: 1,
      primaryId: 'garmin-20202029256', ids: ['garmin-20202029256'],
    },
    {
      group: 'dolomiti', alt: 2753, is4000: false, gpxVerified: true,
      name: 'Jôf di Montasio & Cima di Terrarossa (2.420 m)',
      area: 'Alpi Giulie · Chiusaforte / Sella Nevea (UD)',
      route: 'Anello integrale: Forca dei Disteis → Scala Pipan → Vetta Montasio → cresta est / Terrarossa',
      note: 'Anello completo del 2025 (match 20 m in vetta) + due uscite autunnali nel 2019 fino alla Scala Pipan (2.489 m) e Forca de la Val / Rif. Corsi (2.497 m).',
      dateLabel: 'ott 2019 · ago 2025', ascents: 3,
      primaryId: 'garmin-20190841802', ids: ['garmin-20190841802', 'garmin-4121035414', 'garmin-4127200932'],
    },
    {
      group: 'dolomiti', alt: 2467, is4000: false, gpxVerified: true,
      name: 'Tre Cime di Lavaredo (Forcella Lavaredo & Rif. Locatelli)',
      area: 'Dolomiti di Sesto · Auronzo di Cadore / Dobbiaco (BL / BZ)',
      route: 'Giro invernale: Misurina → Rif. Auronzo (2.320 m) → Forcella Lavaredo (2.454 m) → Rif. Locatelli',
      note: 'Traversata invernale su neve con pernotto in zona Tre Cime e rientro su Dobbiaco (22–23 feb 2023); inoltre uscite a Braies / zona Prato Piazza (2.309 m) e Nova Ponente / Latemar (2.007 m).',
      dateLabel: 'feb 2023 · feb 2024', ascents: 4,
      primaryId: 'garmin-10568515374', ids: ['garmin-10568515374'],
    },

    // --- GRAN SASSO D'ITALIA ---
    {
      group: 'gransasso', alt: 2912, is4000: false, gpxVerified: true,
      name: 'Corno Grande — Vetta Occidentale',
      area: 'Gran Sasso d’Italia · Appennino Abruzzese (AQ / TE)',
      route: 'Via Normale · Via Direttissima (Sassone) · Direttissima Invernale fino a Fonte Cerreto',
      note: 'Tetto dell’Appennino salito almeno 9 volte con traccia FIT (2019–2026): Via Normale da Campo Imperatore, anelli per la Direttissima e salita alpinistica invernale il 20 feb 2022.',
      dateLabel: '2019–2026', ascents: 9,
      primaryId: 'garmin-8330910101', ids: ['garmin-8330910101', 'garmin-20673322269', 'garmin-23583002033', 'garmin-11536277646', 'garmin-12327945728', 'garmin-5456604654', 'garmin-5240784732', 'garmin-3799306502'],
    },
    {
      group: 'gransasso', alt: 2903, is4000: false, gpxVerified: true,
      name: 'Corno Grande — Vetta Orientale & Bivacco Bafile (2.669 m)',
      area: 'Gran Sasso d’Italia · Pietracamela / Isola del Gran Sasso (TE)',
      route: 'Via Ferrata Ricci · Via Ferrata Andrea Bafile · Traversata Vetta Orientale → Occidentale',
      note: 'Ferrata Ricci da Prati di Tivo / Rif. Franchetti (ott 2022), traversata Orientale → Occidentale (ott 2022) e concatenamento Ferrata Bafile → Vetta Orientale → Rif. Garibaldi (ott 2024).',
      dateLabel: '2019–2024', ascents: 5,
      primaryId: 'garmin-17405000796', ids: ['garmin-17405000796', 'garmin-9887028065', 'garmin-9764431343', 'garmin-4028947544', 'garmin-5635157633'],
    },
    {
      group: 'gransasso', alt: 2655, is4000: false, gpxVerified: true,
      name: 'Corno Piccolo',
      area: 'Gran Sasso d’Italia · Prati di Tivo / Pietracamela (TE)',
      route: 'Spalla del Corno Piccolo (alpinismo) · Via Normale / Ferrata Danesi',
      note: '4 salite con traccia FIT: compresa salita alpinistica sulla Spalla del Corno Piccolo il 29 giu 2025 e anelli via Rifugio Franchetti.',
      dateLabel: '2020 · 2024 · 2025', ascents: 4,
      primaryId: 'garmin-19584581341', ids: ['garmin-19584581341', 'garmin-16691993923', 'garmin-17397627467', 'garmin-5245829461'],
    },
    {
      group: 'gransasso', alt: 2564, is4000: false, gpxVerified: true,
      name: 'Sentiero del Centenario (Camicia · Tremoggia · Prena · Infornace · Brancastello)',
      area: 'Gran Sasso d’Italia · Cresta Orientale (Castel del Monte, AQ)',
      route: 'Traversata integrale del Sentiero del Centenario (EEA, 19 km · D+ 1.822 m)',
      note: 'Da Fonte Vetica a Vado di Corno toccando tutte le vette della catena orientale del Gran Sasso; inoltre Monte Camicia invernale con ciaspole (mar 2023) e Monte Prena (ago 2022).',
      dateLabel: 'set 2021 · ago 2022 · mar 2023', ascents: 3,
      primaryId: 'garmin-7477600357', ids: ['garmin-7477600357'],
    },

    // --- VELINO-SIRENTE, META, MAINARDE & ALTRI APPENNINI ---
    {
      group: 'appennino', alt: 2486, is4000: false, gpxVerified: true,
      name: 'Monte Velino · Monte Cafornia (2.424 m) & Rif. Sebastiani (2.102 m)',
      area: 'Gruppo Velino-Sirente · Rocca di Mezzo / Lucoli (AQ)',
      route: 'Anello Velino–Cafornia (estate & inverno) · Monte Costone (2.271 m) · Scialpinismo Colletto di Pezza',
      note: 'Oltre 25 uscite sul massiccio tra cui l’anello completo Velino–Cafornia (21,9 km, D+ 1.601 m), salita invernale del Velino (gen 2023) e numerose gite di scialpinismo al Rif. Sebastiani.',
      dateLabel: '2021–2026', ascents: 25,
      primaryId: 'garmin-7356522678', ids: ['garmin-7356522678', 'garmin-10406778082', 'garmin-21374133673'],
    },
    {
      group: 'appennino', alt: 2348, is4000: false, gpxVerified: true,
      name: 'Monte Sirente (Parete Nord)',
      area: 'Gruppo Velino-Sirente · Secinaro (AQ)',
      route: 'Salita alpinistica sulla Parete / Sperone Nord dallo Chalet del Sirente',
      note: '9,9 km e 1.120 m D+ sul severo versante settentrionale del Sirente (zona Canale Maiori / Speroni Nord, traccia fino a 2.088 m).',
      dateLabel: '5 lug 2025', ascents: 1,
      primaryId: 'garmin-19642897332', ids: ['garmin-19642897332'],
    },
    {
      group: 'appennino', alt: 2249, is4000: false, gpxVerified: true,
      name: 'Monte Petroso & La Metuccia / Monte Tartaro (2.105 m)',
      area: 'Parco Nazionale d’Abruzzo, Lazio e Molise · Settefrati (FR)',
      route: 'Traversate dalla Valle di Canneto al Petroso e cresta Tartaro–Metuccia',
      note: 'Quattro grandi traversate (estive, invernale alpinistica apr 2021 e trail da 33,4 km / 2.520 m D+ nel set 2022).',
      dateLabel: '2019–2022', ascents: 4,
      primaryId: 'garmin-5714187075', ids: ['garmin-5714187075', 'garmin-3868307646', 'garmin-9668552279', 'garmin-6576357386'],
    },
    {
      group: 'appennino', alt: 2242, is4000: false, gpxVerified: true,
      name: 'Monte Meta',
      area: 'Monti della Meta & Mainarde · Picinisco / Prati di Mezzo (FR)',
      route: 'Via Normale (Passo dei Monaci) & Alpinismo Invernale versante/canali Nord-Est',
      note: 'La tua montagna di casa: oltre 10 salite verificate in ogni stagione (piccozza/ramponi in inverno sul versante NE / cresta del Dente e salite veloci in corsa).',
      dateLabel: '2019–2025', ascents: 11,
      primaryId: 'garmin-10308307861', ids: ['garmin-10308307861', 'garmin-14436791957', 'garmin-8445134528', 'garmin-8347687452', 'garmin-20365943835', 'garmin-3469962456'],
    },
    {
      group: 'appennino', alt: 2039, is4000: false, gpxVerified: true,
      name: 'Mainarde — Monte Cavallo (2.039 m), Monte Mare (2.020 m) & Monte Forcellone (2.030 m)',
      area: 'Mainarde · Vallerotonda / Picinisco (FR / IS)',
      route: 'Super-traversata Mare → Meta → Forcellone (27,2 km · D+ 2.350 m) & salite invernali Forcellone',
      note: 'Cavalcata integrale delle Mainarde da Vallerotonda (mag 2020) più tre salite alpinistiche invernali sul Monte Forcellone da Prati di Mezzo (2021, 2022, 2026).',
      dateLabel: '2018–2026', ascents: 6,
      primaryId: 'garmin-4972574628', ids: ['garmin-4972574628', 'garmin-2953345003', 'garmin-22094340317'],
    },
    {
      group: 'appennino', alt: 2064, is4000: false, gpxVerified: true,
      name: 'Monte Passeggio & Pizzo Deta (2.041 m)',
      area: 'Monti Ernici · Veroli / Prato di Campoli (FR)',
      route: 'Anello di cresta degli Ernici da Prato di Campoli (16,7 km · D+ 1.561 m)',
      note: 'Salita in trail/escursionismo toccando le due vette principali dei Monti Ernici.',
      dateLabel: '19 set 2021', ascents: 1,
      primaryId: 'garmin-7517680270', ids: ['garmin-7517680270'],
    },
    {
      group: 'appennino', alt: 2070, is4000: false, gpxVerified: false,
      name: 'Majella — Blockhaus / Maielletta',
      area: 'Massiccio della Majella · Rapino / Caramanico / Campo di Giove (CH / PE / AQ)',
      route: 'Zona Blockhaus / Maielletta (2.070 m) · Caramanico · Campo di Giove',
      note: 'Identificata da quota massima e coordinate di partenza Garmin (senza polilinea FIT completa).',
      dateLabel: '2023', ascents: 3,
      primaryId: 'garmin-10315083031', ids: ['garmin-10315083031'],
    },
    {
      group: 'appennino', alt: 1835, is4000: false, gpxVerified: false,
      name: 'Monti Simbruini / Cantari — Campo Staffi (versante Monte Viglio)',
      area: 'Appennino Laziale-Abruzzese · Filettino / Capistrello (FR / AQ)',
      route: 'Salita escursionistica invernale (Filettino 1.813 m) & salita in bici (Capistrello 1.835 m)',
      note: 'Identificata da quota e coordinate di partenza Garmin.',
      dateLabel: 'gen 2019 · ago 2023', ascents: 2,
      primaryId: 'garmin-3264285849', ids: ['garmin-3264285849'],
    },
    {
      group: 'appennino', alt: 1669, is4000: false, gpxVerified: false,
      name: 'Monte Cairo',
      area: 'Preappennino Laziale · Terelle / Colle San Magno / Montecassino (FR)',
      route: 'Classiche da Terelle, Colle San Magno e Caira / Montecassino',
      note: 'Oltre 20 salite tra trail running, trekking e MTB sul balcone panoramico sopra Cassino.',
      dateLabel: '2016–2026', ascents: 20,
      primaryId: 'garmin-5960101593', ids: ['garmin-5960101593'],
    },
    {
      group: 'appennino', alt: 1634, is4000: false, gpxVerified: false,
      name: 'Monti Sibillini (Pian Grande di Castelluccio) & Monti Aurunci (Redentore / Petrella)',
      area: 'Umbria (Norcia) & Lazio Meridionale (Formia / Maranola)',
      route: 'MTB sull’altopiano dei Sibillini (1.634 m) · Trekking e trail sugli Aurunci (fino a 1.479 m)',
      note: 'Include anche uscite su Pescasseroli (2.069 m), Opi / Val Fondillo (1.953 m), Campoli Appennino (1.818 m) e Passo Godi / Scanno (1.578 m).',
      dateLabel: '2017–2026', ascents: 8,
      primaryId: 'garmin-8861895939', ids: ['garmin-8861895939', 'garmin-8251056592'],
    },

    // --- CASCATE DI GHIACCIO & FALESIE ---
    {
      group: 'ghiaccio', alt: 2321, is4000: false, gpxVerified: true,
      name: 'Cascata / Alpinismo invernale — Vallone di Grauson',
      area: 'Valle di Cogne · Gimillan (AO)',
      route: 'Salita invernale da Gimillan nel Vallone di Grauson (quota top 2.321 m)',
      note: 'Terzo giorno del trittico ghiaccio in Valle d’Aosta (febbraio 2024), con traccia FIT completa fino a 2.321 m.',
      dateLabel: '8 feb 2024', ascents: 1,
      primaryId: 'garmin-13870753502', ids: ['garmin-13870753502'],
    },
    {
      group: 'ghiaccio', alt: 2254, is4000: false, gpxVerified: true,
      name: 'Cascata di Ghiaccio — Valnontey (Settore Patrì / Money)',
      area: 'Valle di Cogne · Valnontey (AO)',
      route: 'Avvicinamento in Valnontey e salita su ghiaccio nel settore classico Patrì / Repentance / Money',
      note: 'Traccia FIT completa da Valnontey fino alla fascia 1.950–2.254 m sul versante sinistro orografico.',
      dateLabel: '6 feb 2024', ascents: 1,
      primaryId: 'garmin-13847669961', ids: ['garmin-13847669961'],
    },
    {
      group: 'ghiaccio', alt: 2107, is4000: false, gpxVerified: true,
      name: 'Cascata di Ghiaccio — Vallone di Netscho',
      area: 'Valle del Lys · Gressoney-la-Trinité (AO)',
      route: 'Settore Big Ice Fall / Spissen / Echi Liquidi (quota top 2.107 m)',
      note: 'Avvicinamento verso est nel Vallone di Netscho da Gressoney-la-Trinité con sosta prolungata in parete su ghiaccio.',
      dateLabel: '7 feb 2024', ascents: 1,
      primaryId: 'garmin-13854956219', ids: ['garmin-13854956219'],
    },
    {
      group: 'ghiaccio', alt: 813, is4000: false, gpxVerified: true,
      name: 'Falesie riconosciute — Pontey (Mont Chaillon) & Cerro al Volturno',
      area: 'Valle d’Aosta (Pontey) & Molise (Monte della Foresta)',
      route: 'Arrampicata su roccia in falesia (traccia GPS in parete)',
      note: 'Sessioni di arrampicata registrate a Pontey (set 2018) e Cerro al Volturno (ott 2019).',
      dateLabel: 'set 2018 · ott 2019', ascents: 2,
      primaryId: 'garmin-4174513568', ids: ['garmin-4174513568', 'garmin-3046667784'],
    },
  ];

  const RECOGNIZED_BY_ADV_ID = (() => {
    const map = new Map();
    for (const p of RECOGNIZED_PEAKS) {
      for (const id of (p.ids || [p.primaryId])) {
        if (!map.has(id)) map.set(id, []);
        map.get(id).push(p);
      }
    }
    return map;
  })();

  function getRecognizedRoutesForAdv(advId) {
    return RECOGNIZED_BY_ADV_ID.get(advId) || [];
  }

  function renderPeaks() {
    const sumEl = document.getElementById('peaksSummary');
    const catEl = document.getElementById('peaksCatalog');
    if (!sumEl || !catEl) return;

    const advById = new Map(state.adventures.map((a) => [a.id, a]));
    const count4000 = RECOGNIZED_PEAKS.filter((p) => p.is4000).length;
    const countGpx = RECOGNIZED_PEAKS.filter((p) => p.gpxVerified).length;
    const maxAlt = Math.max(...RECOGNIZED_PEAKS.map((p) => p.alt));

    const kpis = [
      [String(count4000), 'Vette 4.000 m verificate (7 Monte Rosa + Gran Paradiso)'],
      [String(RECOGNIZED_PEAKS.length), 'Cime, gruppi e settori mappati'],
      [String(countGpx), 'Vie, creste, ferrate e cascate riconosciute da GPX'],
      [`${maxAlt.toLocaleString('it-IT', { useGrouping: 'always' })} m`, 'Quota record · Capanna Margherita'],
    ];
    sumEl.replaceChildren(...kpis.map(([val, label]) => {
      const box = document.createElement('div');
      box.className = 'peaks-kpi';
      const v = document.createElement('p');
      v.className = 'peaks-kpi-val';
      v.textContent = val;
      const l = document.createElement('p');
      l.className = 'peaks-kpi-label';
      l.textContent = label;
      box.append(v, l);
      return box;
    }));

    const q = (ui.peaksSearch || '').trim().toLowerCase();
    const filtered = RECOGNIZED_PEAKS.filter((p) => {
      if (ui.peaksGroup !== 'all' && p.group !== ui.peaksGroup) return false;
      if (ui.peaksGpxOnly && !p.gpxVerified) return false;
      if (q) {
        const hay = `${p.name} ${p.area} ${p.route} ${p.note} ${p.dateLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = 'Nessuna cima o via corrisponde ai filtri attuali. Prova a cercare un altro massiccio o azzera la ricerca.';
      catEl.replaceChildren(empty);
      return;
    }

    const frag = document.createDocumentFragment();
    for (const grp of PEAK_GROUPS) {
      const items = filtered.filter((p) => p.group === grp.id);
      if (!items.length) continue;

      const sec = document.createElement('section');
      const head = document.createElement('div');
      head.className = 'peaks-group-head';
      const h3 = document.createElement('h3');
      h3.className = 'peaks-group-title';
      h3.textContent = grp.title;
      const sub = document.createElement('span');
      sub.className = 'peaks-group-sub';
      sub.textContent = `${items.length} ${items.length === 1 ? 'voce' : 'voci'} · ${grp.sub}`;
      head.append(h3, sub);

      const grid = document.createElement('div');
      grid.className = 'peaks-grid';

      for (const p of items) {
        const card = document.createElement('article');
        card.className = `peak-card${p.is4000 ? ' is-4000' : ''}`;

        const top = document.createElement('div');
        top.className = 'peak-card-top';

        const elevPill = document.createElement('span');
        elevPill.className = 'peak-elev-pill';
        elevPill.textContent = `${p.alt.toLocaleString('it-IT', { useGrouping: 'always' })} m${p.is4000 ? ' · 4.000' : ''}`;

        const badgeWrap = document.createElement('div');
        badgeWrap.style.display = 'flex';
        badgeWrap.style.flexWrap = 'wrap';
        badgeWrap.style.gap = '5px';

        const gpxB = document.createElement('span');
        gpxB.className = p.gpxVerified ? 'badge badge-done' : 'badge';
        gpxB.textContent = p.gpxVerified ? 'Via GPX verificata' : 'Quota / Zona Garmin';
        badgeWrap.appendChild(gpxB);

        if (p.ascents > 1) {
          const ascB = document.createElement('span');
          ascB.className = 'badge badge-wish';
          ascB.textContent = `${p.ascents}+ uscite`;
          badgeWrap.appendChild(ascB);
        }

        top.append(elevPill, badgeWrap);

        const title = document.createElement('h4');
        title.className = 'peak-name';
        title.textContent = p.name;

        const area = document.createElement('p');
        area.className = 'peak-area';
        area.textContent = p.area;

        const routeBox = document.createElement('div');
        routeBox.className = 'peak-route-box';
        const rLbl = document.createElement('span');
        rLbl.className = 'peak-route-label';
        rLbl.textContent = p.gpxVerified ? 'Via / Itinerario riconosciuto da traccia FIT' : 'Zona & quota registrata';
        const rName = document.createElement('span');
        rName.className = 'peak-route-name';
        rName.textContent = p.route;
        routeBox.append(rLbl, rName);

        const note = document.createElement('p');
        note.className = 'peak-route-note';
        note.textContent = p.note;

        const foot = document.createElement('div');
        foot.className = 'peak-card-foot';
        const dateMeta = document.createElement('span');
        dateMeta.className = 'peak-date-meta';
        dateMeta.textContent = p.dateLabel;

        const actions = document.createElement('div');
        actions.className = 'peak-card-actions';

        const linkedAdv = advById.get(p.primaryId) || (p.ids || []).map((id) => advById.get(id)).find(Boolean);
        if (linkedAdv) {
          const btnMap = document.createElement('button');
          btnMap.type = 'button';
          btnMap.className = 'btn btn-sm btn-primary';
          btnMap.textContent = linkedAdv.track?.length > 1 ? 'Vedi traccia' : 'Vedi su mappa';
          btnMap.addEventListener('click', () => {
            ui.statusFilter = 'all';
            ui.catFilter = 'all';
            ui.yearFilter = 'all';
            ui.tracksOnly = false;
            ui.search = '';
            document.querySelectorAll('[data-status]').forEach((c) => c.setAttribute('aria-pressed', c.dataset.status === 'all' ? 'true' : 'false'));
            document.querySelectorAll('[data-cat]').forEach((c) => c.setAttribute('aria-pressed', c.dataset.cat === 'all' ? 'true' : 'false'));
            document.getElementById('chipTracksOnly')?.setAttribute('aria-pressed', 'false');
            const sInp = document.getElementById('searchInput');
            if (sInp) sInp.value = '';
            renderYearFilter();
            flyToAdventure(linkedAdv, false);
          });

          const btnDet = document.createElement('button');
          btnDet.type = 'button';
          btnDet.className = 'btn btn-sm';
          btnDet.textContent = 'Scheda';
          btnDet.addEventListener('click', () => openDetail(linkedAdv));

          actions.append(btnMap);
          if (linkedAdv.track?.length > 1) {
            const btn3d = document.createElement('button');
            btn3d.type = 'button';
            btn3d.className = 'btn btn-sm';
            btn3d.textContent = '3D';
            btn3d.title = 'Apri rilievo 3D e replay animato';
            btn3d.addEventListener('click', () => openReplay3d(linkedAdv));
            actions.append(btn3d);
          }
          actions.append(btnDet);
        }

        foot.append(dateMeta, actions);
        card.append(top, title, area, routeBox, note, foot);
        grid.appendChild(card);
      }

      sec.append(head, grid);
      frag.appendChild(sec);
    }

    catEl.replaceChildren(frag);
  }

  // ---------- 3D Mountain Relief & Animated Track Replay Engine (Offline + Online) ----------
  const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  function buildTrack3DModel(adv) {
    const rawTrk = getEffectiveTrack(adv, ui.publicPreview);
    const trk = rawTrk.length >= 2 ? rawTrk : (adv?.track?.length >= 2 ? adv.track : []);
    if (trk.length < 2) return null;

    const prof = Array.isArray(adv.elevProfile) && adv.elevProfile.length >= 2 ? adv.elevProfile : null;
    const n = trk.length;
    const pts = [];
    let minLat = Infinity, maxLat = -Infinity, minLon = Infinity, maxLon = -Infinity;
    let cumKm = 0;

    for (let i = 0; i < n; i++) {
      const [la, lo] = trk[i];
      if (i > 0) cumKm += haversineKm(trk[i - 1][0], trk[i - 1][1], la, lo);
      let alt = 0;
      if (prof) {
        const f = (i / Math.max(1, n - 1)) * (prof.length - 1);
        const i0 = Math.floor(f);
        const i1 = Math.min(prof.length - 1, i0 + 1);
        alt = prof[i0] + (prof[i1] - prof[i0]) * (f - i0);
      } else {
        const peak = adv.maxAlt || 1800;
        const base = Math.max(200, peak - (adv.elevGain || 600));
        alt = base + Math.sin((i / Math.max(1, n - 1)) * Math.PI) * (peak - base);
      }
      minLat = Math.min(minLat, la); maxLat = Math.max(maxLat, la);
      minLon = Math.min(minLon, lo); maxLon = Math.max(maxLon, lo);
      pts.push({ lat: la, lon: lo, alt, km: cumKm });
    }

    const midLat = (minLat + maxLat) / 2;
    const midLon = (minLon + maxLon) / 2;
    const cosLat = Math.cos((midLat * Math.PI) / 180);
    const spanLon = Math.max(0.004, (maxLon - minLon) * cosLat);
    const spanLat = Math.max(0.004, maxLat - minLat);
    const span = Math.max(spanLon, spanLat);

    let minAlt = Infinity, maxAlt = -Infinity, peakIdx = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i].alt < minAlt) minAlt = pts[i].alt;
      if (pts[i].alt > maxAlt) { maxAlt = pts[i].alt; peakIdx = i; }
    }
    const altSpan = Math.max(80, maxAlt - minAlt);

    const norm = pts.map((p) => ({
      x: ((p.lon - midLon) * cosLat) / (span * 0.62),
      y: ((p.lat - midLat)) / (span * 0.62),
      z: (p.alt - minAlt) / altSpan,
      alt: p.alt,
      km: p.km,
      lat: p.lat,
      lon: p.lon,
    }));

    // Build 22x22 alpine heightfield around the track via smooth IDW interpolation
    const G = 22;
    const grid = [];
    for (let r = 0; r <= G; r++) {
      const row = [];
      const gy = -1.18 + (r / G) * 2.36;
      for (let c = 0; c <= G; c++) {
        const gx = -1.18 + (c / G) * 2.36;
        let wSum = 0, zSum = 0, minD2 = Infinity;
        for (let k = 0; k < norm.length; k += Math.max(1, Math.floor(norm.length / 28))) {
          const dx = gx - norm[k].x;
          const dy = gy - norm[k].y;
          const d2 = dx * dx + dy * dy;
          if (d2 < minD2) minD2 = d2;
          const w = 1 / (d2 + 0.045);
          wSum += w;
          zSum += w * norm[k].z;
        }
        const baseZ = wSum ? zSum / wSum : 0;
        const edgeFall = Math.max(0, 1 - Math.sqrt(minD2) * 0.52);
        const ridgeNoise = (Math.sin(gx * 4.3 + gy * 2.7) * 0.055 + Math.cos(gx * 2.1 - gy * 5.1) * 0.045) * (0.4 + baseZ * 0.7);
        const gz = Math.max(0, baseZ * (0.42 + 0.58 * edgeFall) + ridgeNoise);
        row.push({ x: gx, y: gy, z: gz, alt: minAlt + gz * altSpan });
      }
      grid.push(row);
    }

    return { norm, grid, G, minAlt, maxAlt, altSpan, peakIdx, totalKm: adv.km || cumKm };
  }

  function hypsometricColor(alt, zNorm, shade) {
    // Authentic alpine relief palette: valley pine -> alpine meadow -> granite -> snow/glacier
    let r, g, b;
    if (alt >= 3100 || zNorm > 0.88) {
      r = 226; g = 236; b = 244;
    } else if (alt >= 2400 || zNorm > 0.62) {
      const t = Math.min(1, Math.max(0, (zNorm - 0.62) / 0.26));
      r = 132 + t * 88; g = 138 + t * 92; b = 142 + t * 96;
    } else if (alt >= 1650 || zNorm > 0.34) {
      const t = Math.min(1, Math.max(0, (zNorm - 0.34) / 0.28));
      r = 78 + t * 54; g = 114 + t * 24; b = 82 + t * 60;
    } else {
      const t = Math.min(1, Math.max(0, zNorm / 0.34));
      r = 38 + t * 40; g = 82 + t * 32; b = 64 + t * 18;
    }
    const lit = Math.max(0.52, Math.min(1.18, 0.78 + shade * 0.48));
    return `rgb(${Math.round(Math.min(255, r * lit))},${Math.round(Math.min(255, g * lit))},${Math.round(Math.min(255, b * lit))})`;
  }

  function renderTrack3D(canvasEl, model, opts = {}) {
    if (!canvasEl || !model) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvasEl.clientWidth || 720;
    const h = canvasEl.clientHeight || 400;
    if (canvasEl.width !== Math.round(w * dpr) || canvasEl.height !== Math.round(h * dpr)) {
      canvasEl.width = Math.round(w * dpr);
      canvasEl.height = Math.round(h * dpr);
    }
    const c = canvasEl.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Alpine twilight sky backdrop
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#0f2232');
    sky.addColorStop(0.55, '#1d3c4e');
    sky.addColorStop(1, '#12222c');
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);

    const yaw = ((opts.yaw ?? -36) * Math.PI) / 180;
    const pitch = ((opts.pitch ?? 38) * Math.PI) / 180;
    const exag = opts.exag ?? 1.85;
    const prog = Math.max(0, Math.min(1, opts.progress ?? 1));
    const scale = Math.min(w, h) * 0.36;
    const cyOff = h * 0.58;

    const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch), sinP = Math.sin(pitch);

    const project = (x, y, z) => {
      const rx = x * cosY - y * sinY;
      const ry = x * sinY + y * cosY;
      const rz = z * 0.56 * exag;
      const py = ry * sinP - rz * cosP;
      const depth = ry * cosP + rz * sinP;
      const persp = 3.6 / (3.6 - depth * 0.55);
      return {
        sx: w / 2 + rx * scale * persp,
        sy: cyOff + py * scale * persp,
        depth,
      };
    };

    // Painter's algorithm: sort terrain quads back-to-front
    const quads = [];
    const { grid, G } = model;
    for (let r = 0; r < G; r++) {
      for (let col = 0; col < G; col++) {
        const a = grid[r][col];
        const b = grid[r][col + 1];
        const d = grid[r + 1][col + 1];
        const e = grid[r + 1][col];
        const pa = project(a.x, a.y, a.z);
        const pb = project(b.x, b.y, b.z);
        const pd = project(d.x, d.y, d.z);
        const pe = project(e.x, e.y, e.z);
        const avgDepth = (pa.depth + pb.depth + pd.depth + pe.depth) * 0.25;
        const avgZ = (a.z + b.z + d.z + e.z) * 0.25;
        const avgAlt = (a.alt + b.alt + d.alt + e.alt) * 0.25;
        const slopeX = (b.z - a.z + d.z - e.z) * 0.5;
        const slopeY = (e.z - a.z + d.z - b.z) * 0.5;
        const shade = (slopeX * 1.4 - slopeY * 1.1) * exag;
        quads.push({ pts: [pa, pb, pd, pe], avgDepth, avgZ, avgAlt, shade });
      }
    }
    quads.sort((q1, q2) => q1.avgDepth - q2.avgDepth);

    for (const q of quads) {
      c.beginPath();
      c.moveTo(q.pts[0].sx, q.pts[0].sy);
      c.lineTo(q.pts[1].sx, q.pts[1].sy);
      c.lineTo(q.pts[2].sx, q.pts[2].sy);
      c.lineTo(q.pts[3].sx, q.pts[3].sy);
      c.closePath();
      c.fillStyle = hypsometricColor(q.avgAlt, q.avgZ, q.shade);
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.08)';
      c.lineWidth = 0.55;
      c.stroke();
    }

    // Project track points slightly lifted above terrain mesh
    const tProj = model.norm.map((p) => {
      const top = project(p.x, p.y, p.z + 0.045);
      const base = project(p.x, p.y, Math.max(0, p.z * 0.35));
      return { ...p, sx: top.sx, sy: top.sy, bx: base.sx, by: base.sy };
    });

    // Subtle elevation curtain under the GPS track
    c.save();
    for (let i = 1; i < tProj.length; i++) {
      c.beginPath();
      c.moveTo(tProj[i - 1].sx, tProj[i - 1].sy);
      c.lineTo(tProj[i].sx, tProj[i].sy);
      c.lineTo(tProj[i].bx, tProj[i].by);
      c.lineTo(tProj[i - 1].bx, tProj[i - 1].by);
      c.closePath();
      c.fillStyle = 'rgba(245, 165, 65, 0.16)';
      c.fill();
    }
    c.restore();

    // Full ghost track
    c.save();
    c.beginPath();
    tProj.forEach((p, i) => (i === 0 ? c.moveTo(p.sx, p.sy) : c.lineTo(p.sx, p.sy)));
    c.strokeStyle = 'rgba(255,255,255,0.32)';
    c.lineWidth = 2.4;
    c.setLineDash([4, 4]);
    c.stroke();
    c.restore();

    // Active progressed climb track
    const exactIdx = prog * (tProj.length - 1);
    const fullIdx = Math.floor(exactIdx);
    const frac = exactIdx - fullIdx;
    const pA = tProj[fullIdx];
    const pB = tProj[Math.min(tProj.length - 1, fullIdx + 1)];
    const cur = {
      sx: pA.sx + (pB.sx - pA.sx) * frac,
      sy: pA.sy + (pB.sy - pA.sy) * frac,
      alt: pA.alt + (pB.alt - pA.alt) * frac,
      km: pA.km + (pB.km - pA.km) * frac,
    };

    c.save();
    c.beginPath();
    for (let i = 0; i <= fullIdx; i++) {
      if (i === 0) c.moveTo(tProj[i].sx, tProj[i].sy);
      else c.lineTo(tProj[i].sx, tProj[i].sy);
    }
    c.lineTo(cur.sx, cur.sy);
    c.strokeStyle = 'rgba(12, 22, 30, 0.72)';
    c.lineWidth = 6.2;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.stroke();
    c.strokeStyle = opts.color || '#f59e0b';
    c.lineWidth = 3.4;
    c.stroke();
    c.restore();

    // Peak summit pin
    const pk = tProj[model.peakIdx];
    if (pk) {
      c.save();
      c.beginPath();
      c.moveTo(pk.sx, pk.sy);
      c.lineTo(pk.sx, pk.sy - 26);
      c.strokeStyle = '#ffffff';
      c.lineWidth = 1.6;
      c.stroke();
      const lbl = `▲ ${Math.round(model.maxAlt).toLocaleString('it-IT', { useGrouping: 'always' })} m`;
      c.font = '700 11px ui-monospace, monospace';
      const tw = c.measureText(lbl).width + 12;
      c.fillStyle = 'rgba(15, 25, 34, 0.85)';
      c.beginPath();
      c.roundRect(pk.sx - tw / 2, pk.sy - 46, tw, 20, 6);
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.28)';
      c.lineWidth = 1;
      c.stroke();
      c.fillStyle = '#ffffff';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(lbl, pk.sx, pk.sy - 36);
      c.restore();
    }

    // Active climber orb
    c.save();
    c.beginPath();
    c.arc(cur.sx, cur.sy, 10, 0, Math.PI * 2);
    c.fillStyle = 'rgba(245, 158, 11, 0.32)';
    c.fill();
    c.beginPath();
    c.arc(cur.sx, cur.sy, 5.5, 0, Math.PI * 2);
    c.fillStyle = '#ffffff';
    c.fill();
    c.lineWidth = 2.4;
    c.strokeStyle = opts.color || '#f59e0b';
    c.stroke();
    c.restore();

    // Compass rose hint
    c.save();
    const nx = w - 34, ny = h - 32;
    c.translate(nx, ny);
    c.rotate(-yaw);
    c.beginPath();
    c.arc(0, 0, 16, 0, Math.PI * 2);
    c.fillStyle = 'rgba(15,25,34,0.65)';
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.22)';
    c.lineWidth = 1;
    c.stroke();
    c.fillStyle = '#f87171';
    c.beginPath(); c.moveTo(0, -11); c.lineTo(4, 0); c.lineTo(-4, 0); c.closePath(); c.fill();
    c.fillStyle = '#cbd5e1';
    c.beginPath(); c.moveTo(0, 11); c.lineTo(4, 0); c.lineTo(-4, 0); c.closePath(); c.fill();
    c.restore();

    // Instant grade %
    const segDistM = Math.max(25, (pB.km - pA.km) * 1000);
    const gradePct = Math.max(-45, Math.min(45, Math.round(((pB.alt - pA.alt) / segDistM) * 100)));
    return { alt: Math.round(cur.alt), km: Math.round(cur.km * 10) / 10, gradePct };
  }

  // Dedicated 3D Replay Modal state
  const r3d = {
    adv: null,
    model: null,
    yaw: -36,
    pitch: 38,
    exag: 1.9,
    progress: 1,
    playing: false,
    speed: 1,
    rafId: 0,
    lastTs: 0,
    visible: true,
    dragging: false,
    lastX: 0,
    lastY: 0,
  };

  function drawReplay3dFrame() {
    const c = document.getElementById('canvas3d');
    if (!c || !r3d.model || !r3d.adv) return;
    const stats = renderTrack3D(c, r3d.model, {
      yaw: r3d.yaw,
      pitch: r3d.pitch,
      exag: r3d.exag,
      progress: r3d.progress,
      color: getCatColor(r3d.adv.category),
    });
    const rec = getRecognizedRoutesForAdv(r3d.adv.id);
    const peakEl = document.getElementById('hud3dPeak');
    if (peakEl) {
      peakEl.textContent = rec.length
        ? `${rec[0].name.split('·')[0].trim()} · max ${Math.round(r3d.model.maxAlt).toLocaleString('it-IT', { useGrouping: 'always' })} m`
        : `${r3d.adv.title} · max ${Math.round(r3d.model.maxAlt).toLocaleString('it-IT', { useGrouping: 'always' })} m`;
    }
    const liveEl = document.getElementById('hud3dLive');
    if (liveEl && stats) {
      liveEl.textContent = `Quota ${stats.alt.toLocaleString('it-IT', { useGrouping: 'always' })} m · ${stats.km} / ${r3d.adv.km || stats.km} km · Pendenza ${stats.gradePct > 0 ? '+' : ''}${stats.gradePct}%`;
    }
  }

  function stopReplay3dLoop() {
    r3d.playing = false;
    if (r3d.rafId) { cancelAnimationFrame(r3d.rafId); r3d.rafId = 0; }
    const btn = document.getElementById('btn3dPlay');
    if (btn) btn.textContent = '▶ Play';
  }

  function stepReplay3d(ts) {
    if (!r3d.playing || !r3d.visible) { r3d.rafId = 0; return; }
    const dt = r3d.lastTs ? Math.min(0.06, (ts - r3d.lastTs) / 1000) : 0.016;
    r3d.lastTs = ts;
    r3d.progress += dt * 0.085 * r3d.speed;
    r3d.yaw += dt * 7 * r3d.speed;
    if (r3d.progress >= 1) {
      r3d.progress = 1;
      stopReplay3dLoop();
    }
    const sl = document.getElementById('slider3dProgress');
    if (sl) sl.value = String(Math.round(r3d.progress * 1000));
    drawReplay3dFrame();
    if (r3d.playing) r3d.rafId = requestAnimationFrame(stepReplay3d);
  }

  function setReplay3dAdventure(adv) {
    if (!adv) return;
    stopReplay3dLoop();
    r3d.adv = adv;
    r3d.model = buildTrack3DModel(adv);
    r3d.progress = 1;
    const sl = document.getElementById('slider3dProgress');
    if (sl) sl.value = '1000';
    const sel = document.getElementById('replay3dSelect');
    if (sel && sel.value !== adv.id) sel.value = adv.id;
    const sub = document.getElementById('replay3dSub');
    if (sub) {
      const rec = getRecognizedRoutesForAdv(adv.id);
      sub.textContent = rec.length
        ? `${rec[0].route} · ${adv.date} · Trascina per ruotare 360°`
        : `${adv.location || adv.country || 'Traccia GPS'} · ${adv.date || ''} · Trascina per ruotare 360°`;
    }
    requestAnimationFrame(drawReplay3dFrame);
  }

  function openReplay3d(targetAdv = null) {
    const dlg = document.getElementById('replay3dDialog');
    const sel = document.getElementById('replay3dSelect');
    if (!dlg || !sel) return;

    const withTracks = state.adventures
      .filter((a) => a.track?.length > 1 && (!ui.publicPreview || isAdventurePublicVisible(a)))
      .toSorted((a, b) => (b.maxAlt || 0) - (a.maxAlt || 0));

    if (!withTracks.length) {
      showToast('Nessuna traccia GPS completa disponibile per la vista 3D.');
      return;
    }

    sel.replaceChildren(...withTracks.map((a) => {
      const rec = getRecognizedRoutesForAdv(a.id);
      const label = rec.length
        ? `${Math.round(a.maxAlt || rec[0].alt)} m · ${rec[0].name.split('·')[0].trim()} (${a.date})`
        : `${Math.round(a.maxAlt || 0)} m · ${a.title} (${a.date || '—'})`;
      return new Option(label, a.id);
    }));

    const pick = (targetAdv && targetAdv.track?.length > 1)
      ? targetAdv
      : (withTracks.find((a) => a.id === ui.selectedId) || withTracks[0]);

    dlg.showModal();
    setReplay3dAdventure(pick);
  }

  // ---------- Scrollytelling Mode ("Racconti su Mappa & 3D") ----------
  const EXPEDITION_STORIES = [
    {
      id: 'monte-rosa',
      title: 'Monte Rosa — 5×4000 in 1 Giorno',
      subtitle: '26–27 giugno 2024 · Da Punta Indren a Capanna Regina Margherita, concatenando Piramide Vincent, Punta Parrot, Ludwigshöhe e Corno Nero.',
      steps: [
        {
          title: 'Salita al Rifugio Città di Mantova (3.498 m)',
          date: '26 giugno 2024', alt: 3498, advId: 'garmin-16125107612', progress: 1,
          route: 'Punta Indren (3.275 m) → Ghiacciaio d’Indren → Rif. Città di Mantova',
          body: 'Avvicinamento sul ghiacciaio per acclimatarsi e preparare corde, ramponi e partenza all’alba del giorno successivo sul ghiacciaio del Lys.',
        },
        {
          title: 'Piramide Vincent (4.215 m) all’alba',
          date: '27 giugno 2024', alt: 4215, advId: 'garmin-16125120198', progress: 0.29,
          route: 'Capanna Gnifetti (3.647 m) → Ghiacciaio del Garstelet → Piramide Vincent',
          body: 'Primo quattromila della giornata: la traccia FIT passa a 28 metri dalla vetta della Piramide Vincent prima di rimettersi sulla traccia alta verso il Colle del Lys.',
        },
        {
          title: 'Punta Gnifetti · Capanna Regina Margherita (4.554 m)',
          date: '27 giugno 2024', alt: 4554, advId: 'garmin-16125120198', progress: 0.54,
          route: 'Colle del Lys (4.248 m) → Colle Gnifetti → Capanna Margherita',
          body: 'Il tetto del tuo archivio: 4.554 m ufficiali (4.563 m barometrico), sul rifugio più alto d’Europa affacciato sul Monte Rosa svizzero e sulla Valsesia.',
        },
        {
          title: 'Punta Parrot (4.432 m) — Cresta Est → Ovest',
          date: '27 giugno 2024', alt: 4432, advId: 'garmin-16125120198', progress: 0.69,
          route: 'Colle Sesia (4.299 m) → Traversata affilata di Punta Parrot',
          body: 'Invece di scendere dritti, la traccia imbocca la cresta nevosa ed aerea della Parrotspitze (4.411 m registrati in cresta) scendendo verso il Colle del Lys.',
        },
        {
          title: 'Ludwigshöhe (4.341 m) & Corno Nero (4.322 m)',
          date: '27 giugno 2024', alt: 4341, advId: 'garmin-16125120198', progress: 0.86,
          route: 'Cresta Ludwigshöhe → Pendio Nord del Corno Nero → rientro Indren',
          body: 'Quarta e quinta cima oltre i 4.000 m nella stessa giornata: sosta GPS registrata a 7 metri dalla Madonnina del Corno Nero prima della lunga discesa fino a Punta Indren.',
        },
      ],
    },
    {
      id: 'monte-bianco',
      title: 'Monte Bianco — Grande Cavalcata (2024–2026)',
      subtitle: 'Val Veny, Val Ferret e Chamonix: dai bivacchi sospesi sotto le Grandes Jorasses fino alla traversata integrale delle Aiguilles de Tré-la-Tête.',
      steps: [
        {
          title: 'Bivacco Giusto Gervasutti al Fréboudze (2.835 m)',
          date: '8 giugno 2024', alt: 2835, advId: 'garmin-15801719998', progress: 1,
          route: 'Lavachey (Val Ferret) → Morena & Ghiacciaio del Fréboudze',
          body: 'Arrivo preciso (match 1 m) all’iconica capsula sospesa davanti alle pareti delle Grandes Jorasses.',
        },
        {
          title: 'Petit Mont Blanc (3.424 m) & Bivacco Rainetto',
          date: '15–16 giugno 2024', alt: 3424, advId: 'garmin-15941849475', progress: 1,
          route: 'La Visaille → Biv. Gino Rainetto (3.047 m) → Petit Mont Blanc → cresta 3.487 m',
          body: 'Prima ricognizione sull’alta Val Veny con vetta del Petit Mont Blanc e assaggio della cresta verso le Tré-la-Tête.',
        },
        {
          title: 'Traversata Borelli → Col Chasseur → Rif. Monzino',
          date: '22 giugno 2024 · ripetuta giu 2026', alt: 2780, advId: 'garmin-16044792006', progress: 1,
          route: 'Purtud → Ferrata Borelli → Col Chasseur (2.780 m) → Monzino → Ferrata Garda',
          body: 'Anello tecnico di 14–15 km e 1.585 m D+ sotto le guglie dell’Aiguille Noire de Peuterey.',
        },
        {
          title: 'Cosmiques, Pointes Lachenal (3.613 m) & Tacul NW',
          date: '23–24 giugno 2024', alt: 3842, advId: 'garmin-16079415569', progress: 1,
          route: 'Aiguille du Midi → Refuge des Cosmiques → Pointes Lachenal → Arête des Cosmiques',
          body: 'Due giorni sul ghiacciaio del Col du Midi tra il pendio Nord-Ovest del Mont Blanc du Tacul (3.669 m) e la traversata delle Pointes Lachenal.',
        },
        {
          title: 'Aiguilles Marbrées (3.535 m) — Traversata Nord → Sud',
          date: '16 agosto 2024', alt: 3535, advId: 'garmin-16778506705', progress: 1,
          route: 'Rifugio Torino / Punta Helbronner → Traversata classica (PD+)',
          body: 'Cresta mista di granito e neve sopra il Ghiacciaio del Gigante con vista a 360° sul Dente del Gigante.',
        },
        {
          title: 'Aiguille de Tré-la-Tête (3.930 m) — Traversata Integrale',
          date: '20–21 giugno 2026', alt: 3930, advId: 'garmin-23333498974', progress: 1,
          route: 'Biv. Rainetto (3.047 m) → Petit Mont Blanc → Tré-la-Tête (3.930 m) → Lex Blanche → Biv. Hess (2.958 m)',
          body: 'Capolavoro alpinistico di 17,8 km in 17h33m: chiusura del cerchio due anni dopo, concatenando tutte le punte e scendendo dal Ghiacciaio della Lex Blanche al Bivacco Hess.',
        },
      ],
    },
    {
      id: 'alpi-ovest',
      title: 'Alpi Occidentali & Svizzera',
      subtitle: 'Dal Gran Paradiso in giornata al Re di Pietra autunnale, fino alle creste affilate del Vallese.',
      steps: [
        {
          title: 'Rifugio Gastaldi & Gruppo Bessanese (3.092 m)',
          date: '29–30 settembre 2018', alt: 3092, advId: 'garmin-3056232777', progress: 1,
          route: 'Pian della Mussa (Balme) → Rif. Gastaldi (2.659 m) → versante Bessanese',
          body: 'Le prime grandi quote sulle Alpi di Lanzo nel 2018.',
        },
        {
          title: 'Gran Paradiso (4.061 m) in giornata da Pont',
          date: '8 settembre 2020', alt: 4061, advId: 'garmin-5506764016', progress: 1,
          route: 'Pont Valsavarenche → Rif. Vittorio Emanuele II → Schiena d’Asino',
          body: '21,3 km e 2.031 m D+ no-stop in una sola giornata sul 4.000 m più alto interamente italiano.',
        },
        {
          title: 'Castore (4.228 m) — Cresta Sud-Est',
          date: '12–13 settembre 2020', alt: 4228, advId: 'garmin-5532503162', progress: 1,
          route: 'Colle Bettaforca → Rif. Quintino Sella al Felik → Colle del Felik → Cresta SE',
          body: 'Cinque giorni dopo il Gran Paradiso, l’affilata lama di neve del Castore sul confine svizzero.',
        },
        {
          title: 'Monviso (3.841 m) — Parete Sud autunnale',
          date: '22–24 ottobre 2021', alt: 3841, advId: 'garmin-7709533305', progress: 1,
          route: 'Pontechianale → Biv. Boarelli (2.820 m) → Biv. Andreotti (3.225 m) → Via Normale PD-',
          body: 'Tre giorni in autunno inoltrato sul Re di Pietra, salendo dal Vallone delle Forciolline fino ai 3.841 m della vetta.',
        },
        {
          title: 'Punta Pousset (3.046 m) & Becca di Nona (3.142 m)',
          date: 'lug 2024 · giu 2025', alt: 3046, advId: 'garmin-19403115882', progress: 1,
          route: 'Crétaz (Cogne) → Cresta Est Punta Pousset (17,1 km · D+ 1.679 m)',
          body: 'Due grandi balconi valdostani saliti con ritmo da skyrunning/alpinismo leggero.',
        },
        {
          title: 'Traversée des Perrons de Vallorcine (2.674 m, Svizzera)',
          date: '16 giugno 2025', alt: 2674, advId: 'garmin-19449697272', progress: 1,
          route: 'Diga di Emosson → Cresta integrale Est → Ovest dei Perrons (AD)',
          body: 'Arrampicata di cresta continua e panoramica sul Monte Bianco dal lato del Vallese.',
        },
      ],
    },
    {
      id: 'dolomiti-ghiaccio',
      title: 'Dolomiti, Alpi Giulie & Ghiaccio',
      subtitle: 'Dalle pareti delle Giulie alle guglie del Catinaccio, passando per il trittico sulle cascate di ghiaccio valdostane.',
      steps: [
        {
          title: 'Tre Cime di Lavaredo — Giro invernale (2.467 m)',
          date: '22–23 febbraio 2023', alt: 2467, advId: 'garmin-10568515374', progress: 1,
          route: 'Misurina → Rif. Auronzo → Forcella Lavaredo → Rif. Locatelli',
          body: 'Il silenzio invernale delle Dolomiti di Sesto coperte di neve.',
        },
        {
          title: 'Trittico Cascate di Ghiaccio: Valnontey · Netscho · Grauson',
          date: '6–8 febbraio 2024', alt: 2254, advId: 'garmin-13847669961', progress: 1,
          route: 'Cogne Valnontey (Settore Patrì/Money) · Gressoney Vallone di Netscho · Gimillan Grauson',
          body: 'Tre giorni consecutivi di piccozze tecniche su ghiaccio tra i santuari dell’ice climbing valdostano.',
        },
        {
          title: 'Jôf di Montasio (2.753 m) — Anello completo',
          date: '24 agosto 2025', alt: 2753, advId: 'garmin-20190841802', progress: 1,
          route: 'Piani del Montasio → Forca dei Disteis → Scala Pipan → Vetta → Terrarossa',
          body: 'Ritorno vittorioso nelle Alpi Giulie sei anni dopo il 2019, chiudendo l’intero anello di vetta.',
        },
        {
          title: 'Torri del Vajolet — Torre Delago / Stabeler (2.805 m)',
          date: '27 agosto 2025', alt: 2805, advId: 'garmin-20202029256', progress: 1,
          route: 'Pozza di Fassa → Rif. Vajolet → Rif. Re Alberto I (2.621 m) → Scalata alle Torri',
          body: 'Tre giorni dopo il Montasio, la scalata classica sulle guglie più iconiche del Catinaccio.',
        },
      ],
    },
    {
      id: 'appennino',
      title: 'Appennino — Gran Sasso, Velino & Mainarde',
      subtitle: 'La tua palestra di casa: invernali sul Corno Grande, Sentiero del Centenario, Parete Nord del Sirente e traversate delle Mainarde.',
      steps: [
        {
          title: 'Super-traversata delle Mainarde: Mare → Meta → Forcellone',
          date: '22 maggio 2020', alt: 2242, advId: 'garmin-4972574628', progress: 1,
          route: 'Vallerotonda → Monte Mare → Monte Meta (2.242 m) → Monte Forcellone (27,2 km · D+ 2.350 m)',
          body: 'Cavalcata integrale sulle montagne di casa, affiancata da oltre 10 salite invernali ed estive sul Monte Meta.',
        },
        {
          title: 'Sentiero del Centenario Integrale (EEA)',
          date: '12 settembre 2021', alt: 2564, advId: 'garmin-7477600357', progress: 1,
          route: 'Fonte Vetica → Camicia → Tremoggia → Prena → Infornace → Brancastello → Vado di Corno',
          body: '19 km e 1.822 m D+ lungo tutta la cresta orientale del Gran Sasso.',
        },
        {
          title: 'Corno Grande (2.912 m) — Direttissima Invernale',
          date: '20 febbraio 2022', alt: 2912, advId: 'garmin-8330910101', progress: 1,
          route: 'Rif. Duca degli Abruzzi → Sassone → Vetta Occidentale → discesa a Fonte Cerreto',
          body: 'Salita alpinistica invernale sul tetto dell’Appennino, una delle 9+ salite FIT al Corno Grande.',
        },
        {
          title: 'Ferrata Bafile (2.669 m) & Vetta Orientale (2.903 m)',
          date: '26 ottobre 2024', alt: 2903, advId: 'garmin-17405000796', progress: 1,
          route: 'Ferrata Andrea Bafile → Vetta Orientale → Rif. Garibaldi',
          body: 'Dopo la Ferrata Ricci e la traversata Orientale → Occidentale del 2022, il grande anello del Bivacco Bafile.',
        },
        {
          title: 'Spalla del Corno Piccolo (2.655 m) & Sirente Parete Nord',
          date: '29 giu & 5 lug 2025', alt: 2655, advId: 'garmin-19584581341', progress: 1,
          route: 'Salita alpinistica sulla Spalla del Corno Piccolo · Parete Nord del Monte Sirente',
          body: 'Un’estate appenninica di puro alpinismo su roccia tra Gran Sasso e Sirente, seguita dal Velino invernale.',
        },
      ],
    },
    {
      id: 'raid-4x4-2022',
      title: 'Raid 4x4 Alpi 2022 — Via del Sale & Parpaillon',
      subtitle: '20–31 luglio 2022 · Ricostruito dalle tue foto del MacBook: 11 giorni in Dacia Duster 4x4 dal Monte Subasio all’Alta Via del Sale, fino al tunnel sterrato del Col du Parpaillon (2.642 m) e Punta Helbronner.',
      steps: [
        {
          title: 'Monte Subasio (Assisi · 1.290 m)',
          date: '20–21 luglio 2022', alt: 1290, advId: 'mac-raid22-subasio', progress: 1,
          route: 'Avvicinamento verso nord sull’altopiano sterrato del Subasio (16 foto)',
          body: 'Prima sosta in quota risalendo l’Italia verso le Alpi Marittime.',
        },
        {
          title: 'Alta Via del Sale — Limone Piemonte → Monesi (2.212 m)',
          date: '22–25 luglio 2022', alt: 2212, advId: 'mac-raid22-viasale', progress: 1,
          route: 'Limone Piemonte → Colle di Tenda → Pista militare in cresta → Mendatica / Monesi (51 foto)',
          body: 'La grande pista militare sterrata sul confine italo-francese, ricostruita tappa per tappa dai 51 scatti geolocalizzati.',
        },
        {
          title: 'Valle Stura → Col du Parpaillon (2.642 m) → Briançon',
          date: '25–26 luglio 2022', alt: 2642, advId: 'mac-raid22-parpaillon', progress: 1,
          route: 'Sambuco → La Condamine-Châtelard → Tunnel sterrato del Parpaillon → Briançon (35 foto)',
          body: 'Passaggio off-road nella storica galleria militare scavata a 2.642 m tra Ubaye ed Embrunais.',
        },
        {
          title: 'Bardonecchia, Chamonix, Courmayeur, Cogne & Cervinia',
          date: '27–30 luglio 2022', alt: 2448, advId: 'mac-raid22-bianco', progress: 1,
          route: 'Bardonecchia → Chamonix → Val Veny → Gran Paradiso Cogne → Valtournenche / Cieloalto',
          body: 'Quattro giorni tra i giganti valdostani e francesi collegando tutti i versanti del Monte Bianco.',
        },
        {
          title: 'Monte Bianco · Punta Helbronner (3.786 m)',
          date: '31 luglio 2022', alt: 3786, advId: 'mac-raid22-helbronner', progress: 1,
          route: 'Courmayeur → Ghiacciaio del Gigante / Punta Helbronner (36 foto)',
          body: 'Gran finale d’alta quota a 3.786 m sul tetto del raid di luglio 2022, prima del rientro via Lago d’Iseo.',
        },
      ],
    },
    {
      id: 'raid-estivo-2025',
      title: 'Raid 2025 — Slovenia, Montasio & Dolomiti',
      subtitle: '21–27 agosto 2025 · Incrocio Foto MacBook + Tracce Garmin FIT: dalla Valle dell’Isonzo (Triglav) al Jôf di Montasio, fino al Lago di Braies e alla scalata delle Torri del Vajolet.',
      steps: [
        {
          title: 'Slovenia · Parco Nazionale del Triglav & Valle del Soča',
          date: '21–22 agosto 2025', alt: 1613, advId: 'mac-raid25-slovenia', progress: 1,
          route: 'Valle dell’Isonzo (Soča) → Slovenska Planinska pot (58 foto)',
          body: 'Due giorni tra le acque smeraldo del Soča e i passi sloveni del Parco del Triglav.',
        },
        {
          title: 'Tarvisio & Alpi Giulie',
          date: '23 agosto 2025', alt: 1463, advId: 'mac-raid25-tarvisio', progress: 1,
          route: 'Rientro in Friuli attraverso il Tarvisiano (16 foto)',
          body: 'Avvicinamento ai Piani del Montasio per la grande salita del giorno dopo.',
        },
        {
          title: 'Jôf di Montasio (2.753 m) — Anello Scala Pipan',
          date: '24 agosto 2025', alt: 2753, advId: 'garmin-20190841802', progress: 1,
          route: 'Piani del Montasio → Forca dei Disteis → Scala Pipan → Vetta → Terrarossa (traccia FIT)',
          body: 'Grande anello alpinistico integrale nelle Alpi Giulie.',
        },
        {
          title: 'Sappada, Lago di Braies (2.064 m) & Passo Pordoi',
          date: '25–26 agosto 2025', alt: 2147, advId: 'mac-raid25-braies', progress: 1,
          route: 'Sappada → Anello Lago di Braies → Livinallongo / Passo Pordoi (64 foto)',
          body: 'Trasferimento panoramico attraverso le Dolomiti verso la Val di Fassa.',
        },
        {
          title: 'Torri del Vajolet — Torre Delago / Stabeler (2.805 m)',
          date: '27 agosto 2025', alt: 2805, advId: 'garmin-20202029256', progress: 1,
          route: 'Pozza di Fassa → Rif. Vajolet → Rif. Re Alberto I → Scalata Torri del Vajolet (traccia FIT)',
          body: 'Chiusura perfetta della settimana dolomitica sulle guglie del Catinaccio.',
        },
      ],
    },
  ];

  const storyState = {
    observer: null,
    activeAdv: null,
    activeModel: null,
    yaw: -36,
    pitch: 38,
    progress: 1,
    playing: false,
    rafId: 0,
    lastTs: 0,
    visible: true,
    dragging: false,
    lastX: 0,
    lastY: 0,
    curLat: 45.91,
    curLon: 7.86,
    curZoom: 11,
  };

  function getStoryList() {
    const list = [...EXPEDITION_STORIES];
    const customStories = state.adventures
      .filter((a) => a.status === 'done' && (!ui.publicPreview || isAdventurePublicVisible(a)) && (a.category === 'offroad' || (a.notes && !isAutoGarminNote(a.notes)) || a.photos?.length))
      .toSorted((a, b) => (a.date || '').localeCompare(b.date || ''))
      .slice(0, 12);
    if (customStories.length >= 2) {
      list.push({
        id: 'custom-diary',
        title: `Viaggi 4x4 & Pagine Personali (${customStories.length})`,
        subtitle: 'Generato automaticamente dai tuoi giri 4x4, foto e pagine di diario personalizzate.',
        steps: customStories.map((a) => ({
          title: a.title,
          date: formatDateIt(a.date),
          alt: a.maxAlt || 0,
          advId: a.id,
          progress: 1,
          route: [a.location, a.country, a.gear].filter(Boolean).join(' · '),
          body: a.notes || 'Tappa personale registrata nel tuo diario.',
        })),
      });
    }
    return list;
  }

  function stopStoryReplay() {
    storyState.playing = false;
    if (storyState.rafId) { cancelAnimationFrame(storyState.rafId); storyState.rafId = 0; }
    const btn = document.getElementById('btnStoryPlay');
    if (btn) btn.textContent = '▶ Replay';
  }

  function drawStory2DMap(canvasEl, adv, progress = 1) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvasEl.clientWidth || 560;
    const h = canvasEl.clientHeight || 460;
    if (canvasEl.width !== Math.round(w * dpr) || canvasEl.height !== Math.round(h * dpr)) {
      canvasEl.width = Math.round(w * dpr);
      canvasEl.height = Math.round(h * dpr);
    }
    const c = canvasEl.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);

    const ocean = getCssToken('--map-ocean', '#dbe6e4');
    const land = getCssToken('--map-land', '#ebe5d6');
    const borderCol = getCssToken('--map-border', '#b3ae9c');
    const gridCol = getCssToken('--map-grid', 'rgba(34,48,42,0.07)');

    c.fillStyle = ocean;
    c.fillRect(0, 0, w, h);

    const trk = getEffectiveTrack(adv, ui.publicPreview);
    let minLat = adv.lat - 0.04, maxLat = adv.lat + 0.04, minLon = adv.lon - 0.05, maxLon = adv.lon + 0.05;
    if (trk.length > 1) {
      minLat = Math.min(...trk.map((p) => p[0]));
      maxLat = Math.max(...trk.map((p) => p[0]));
      minLon = Math.min(...trk.map((p) => p[1]));
      maxLon = Math.max(...trk.map((p) => p[1]));
    }
    const midLat = (minLat + maxLat) / 2;
    const midLon = (minLon + maxLon) / 2;
    const spanX = Math.max(0.00018, lonToNormX(maxLon) - lonToNormX(minLon));
    const spanY = Math.max(0.00018, latToNormY(minLat) - latToNormY(maxLat));
    const targetZ = Math.max(7.5, Math.min(13.2, Math.min(Math.log2((w * 0.62) / (256 * spanX)), Math.log2((h * 0.62) / (256 * spanY)))));

    storyState.curLat = midLat;
    storyState.curLon = midLon;
    storyState.curZoom = targetZ;

    const scale = worldPixelSize(targetZ);
    const cx = lonToNormX(midLon) * scale;
    const cy = latToNormY(midLat) * scale;
    const toScr = (la, lo) => [w / 2 + (lonToNormX(lo) * scale - cx), h / 2 + (latToNormY(la) * scale - cy)];

    // Draw country polygons & subtle topographic grid
    c.fillStyle = land;
    c.strokeStyle = borderCol;
    c.lineWidth = 1;
    for (const [, rings] of WORLD) {
      c.beginPath();
      for (const ring of rings) {
        let first = true;
        for (let i = 0; i < ring.length; i += 2) {
          const [sx, sy] = toScr(ring[i + 1], ring[i]);
          if (first) { c.moveTo(sx, sy); first = false; }
          else c.lineTo(sx, sy);
        }
        c.closePath();
      }
      c.fill();
      c.stroke();
    }

    c.strokeStyle = gridCol;
    c.lineWidth = 1;
    const step = 0.05;
    const startLon = Math.floor((midLon - 0.5) / step) * step;
    const startLat = Math.floor((midLat - 0.4) / step) * step;
    c.beginPath();
    for (let lo = startLon; lo <= midLon + 0.5; lo += step) {
      const [sx] = toScr(midLat, lo);
      if (sx >= 0 && sx <= w) { c.moveTo(sx, 0); c.lineTo(sx, h); }
    }
    for (let la = startLat; la <= midLat + 0.4; la += step) {
      const [, sy] = toScr(la, midLon);
      if (sy >= 0 && sy <= h) { c.moveTo(0, sy); c.lineTo(w, sy); }
    }
    c.stroke();

    const col = getCatColor(adv.category);
    if (trk.length > 1) {
      // Ghost full track
      c.save();
      c.beginPath();
      trk.forEach(([la, lo], i) => {
        const [sx, sy] = toScr(la, lo);
        if (i === 0) c.moveTo(sx, sy);
        else c.lineTo(sx, sy);
      });
      c.strokeStyle = 'rgba(30,45,38,0.22)';
      c.lineWidth = 3;
      c.setLineDash([5, 5]);
      c.stroke();
      c.restore();

      // Active progressed polyline
      const exactIdx = Math.max(0, Math.min(1, progress)) * (trk.length - 1);
      const fullIdx = Math.floor(exactIdx);
      const frac = exactIdx - fullIdx;
      const pA = trk[fullIdx], pB = trk[Math.min(trk.length - 1, fullIdx + 1)];
      const curPt = [pA[0] + (pB[0] - pA[0]) * frac, pA[1] + (pB[1] - pA[1]) * frac];
      const [csx, csy] = toScr(curPt[0], curPt[1]);

      c.save();
      c.beginPath();
      for (let i = 0; i <= fullIdx; i++) {
        const [sx, sy] = toScr(trk[i][0], trk[i][1]);
        if (i === 0) c.moveTo(sx, sy);
        else c.lineTo(sx, sy);
      }
      c.lineTo(csx, csy);
      c.strokeStyle = '#ffffff';
      c.lineWidth = 7;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.stroke();
      c.strokeStyle = col;
      c.lineWidth = 4;
      c.stroke();

      c.beginPath();
      c.arc(csx, csy, 7, 0, Math.PI * 2);
      c.fillStyle = '#ffffff';
      c.fill();
      c.lineWidth = 3;
      c.strokeStyle = col;
      c.stroke();
      c.restore();
    } else {
      const [sx, sy] = toScr(adv.lat, adv.lon);
      c.save();
      c.beginPath(); c.arc(sx, sy, 14, 0, Math.PI * 2); c.fillStyle = `${col}33`; c.fill();
      c.beginPath(); c.arc(sx, sy, 7, 0, Math.PI * 2); c.fillStyle = col; c.fill();
      c.lineWidth = 2.5; c.strokeStyle = '#ffffff'; c.stroke();
      c.restore();
    }
  }

  function drawStoryStage() {
    const c = document.getElementById('storyCanvas');
    if (!c || !storyState.activeAdv) return;
    if (ui.storyMode === '3d' && storyState.activeModel) {
      const stats = renderTrack3D(c, storyState.activeModel, {
        yaw: storyState.yaw,
        pitch: storyState.pitch,
        exag: 1.85,
        progress: storyState.progress,
        color: getCatColor(storyState.activeAdv.category),
      });
      const elHud = document.getElementById('storyHudElev');
      if (elHud && stats) {
        elHud.textContent = `Quota ${stats.alt.toLocaleString('it-IT', { useGrouping: 'always' })} m · ${stats.km} km · Trascina per ruotare`;
      }
    } else {
      drawStory2DMap(c, storyState.activeAdv, storyState.progress);
      const elHud = document.getElementById('storyHudElev');
      if (elHud) {
        elHud.textContent = `${storyState.activeAdv.lat.toFixed(4)}°, ${storyState.activeAdv.lon.toFixed(4)}°`;
      }
    }
  }

  function activateStoryStep(idx, scrollCard = false) {
    const stories = getStoryList();
    const story = stories.find((s) => s.id === ui.storyId) || stories[0];
    if (!story || !story.steps.length) return;
    const clamped = Math.max(0, Math.min(story.steps.length - 1, idx));
    ui.storyStepIdx = clamped;
    const step = story.steps[clamped];

    document.querySelectorAll('#storyChapters .story-step').forEach((el, i) => {
      el.classList.toggle('is-active', i === clamped);
    });
    if (scrollCard) {
      document.querySelectorAll('#storyChapters .story-step')[clamped]?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
    }

    stopStoryReplay();
    const adv = state.adventures.find((a) => a.id === step.advId) || state.adventures.find((a) => a.track?.length > 1);
    storyState.activeAdv = adv;
    storyState.activeModel = adv ? buildTrack3DModel(adv) : null;
    storyState.progress = step.progress ?? 1;

    const titleEl = document.getElementById('storyStageTitle');
    if (titleEl) titleEl.textContent = `${clamped + 1}/${story.steps.length} · ${step.title}`;
    const badgeEl = document.getElementById('storyHudBadge');
    if (badgeEl) badgeEl.textContent = `Tappa ${clamped + 1} di ${story.steps.length}${step.alt ? ' · ' + step.alt.toLocaleString('it-IT', { useGrouping: 'always' }) + ' m' : ''}`;
    const statsEl = document.getElementById('storyHudStats');
    if (statsEl && adv) {
      statsEl.textContent = [
        adv.date ? formatDateIt(adv.date) : step.date,
        adv.km ? `${adv.km} km` : '',
        adv.elevGain ? `D+ ${adv.elevGain.toLocaleString('it-IT', { useGrouping: 'always' })} m` : '',
        adv.maxAlt ? `Max ${adv.maxAlt.toLocaleString('it-IT', { useGrouping: 'always' })} m` : '',
      ].filter(Boolean).join(' · ');
    }
    requestAnimationFrame(drawStoryStage);
  }

  function stepStoryReplay(ts) {
    if (!storyState.playing || !storyState.visible) { storyState.rafId = 0; return; }
    const dt = storyState.lastTs ? Math.min(0.06, (ts - storyState.lastTs) / 1000) : 0.016;
    storyState.lastTs = ts;
    storyState.progress += dt * 0.14;
    if (ui.storyMode === '3d') storyState.yaw += dt * 10;
    if (storyState.progress >= 1) {
      storyState.progress = 1;
      stopStoryReplay();
    }
    drawStoryStage();
    if (storyState.playing) storyState.rafId = requestAnimationFrame(stepStoryReplay);
  }

  function renderStories() {
    const picker = document.getElementById('storyPicker');
    const chaptersEl = document.getElementById('storyChapters');
    if (!picker || !chaptersEl) return;

    const stories = getStoryList();
    if (!stories.some((s) => s.id === ui.storyId)) ui.storyId = stories[0].id;
    const story = stories.find((s) => s.id === ui.storyId) || stories[0];

    const sub = document.getElementById('storySubtitle');
    if (sub) sub.textContent = story.subtitle;

    picker.replaceChildren(...stories.map((s) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.setAttribute('aria-pressed', s.id === story.id ? 'true' : 'false');
      btn.textContent = s.title;
      btn.addEventListener('click', () => {
        ui.storyId = s.id;
        ui.storyStepIdx = 0;
        renderStories();
      });
      return btn;
    }));

    const advById = new Map(state.adventures.map((a) => [a.id, a]));
    const nodes = story.steps.map((step, i) => {
      const adv = advById.get(step.advId);
      const card = document.createElement('article');
      card.className = `story-step${i === ui.storyStepIdx ? ' is-active' : ''}`;
      card.dataset.stepIdx = String(i);
      card.addEventListener('click', () => activateStoryStep(i, false));

      const kick = document.createElement('div');
      kick.className = 'story-step-kicker';
      const num = document.createElement('span');
      num.className = 'story-step-num';
      num.textContent = `Tappa ${i + 1}`;
      const dt = document.createElement('span');
      dt.textContent = `${step.date}${step.alt ? ' · ' + step.alt.toLocaleString('it-IT', { useGrouping: 'always' }) + ' m' : ''}`;
      kick.append(num, dt);

      const h3 = document.createElement('h3');
      h3.textContent = step.title;

      const rt = document.createElement('p');
      rt.className = 'story-step-route';
      rt.textContent = step.route;

      card.append(kick, h3, rt);

      if (adv?.photos?.length) {
        const img = document.createElement('img');
        img.className = 'story-step-photo';
        img.src = adv.photos[0];
        img.alt = step.title;
        img.loading = 'lazy';
        card.appendChild(img);
      }

      const body = document.createElement('p');
      body.className = 'story-step-body';
      body.textContent = (adv?.notes && !isAutoGarminNote(adv.notes)) ? adv.notes : step.body;
      card.appendChild(body);

      if (adv) {
        const foot = document.createElement('div');
        foot.style.display = 'flex';
        foot.style.flexWrap = 'wrap';
        foot.style.gap = '6px';
        foot.style.marginTop = '4px';

        const btnEdit = document.createElement('button');
        btnEdit.type = 'button';
        btnEdit.className = 'btn btn-sm';
        btnEdit.textContent = 'Scrivi / Modifica racconto';
        btnEdit.addEventListener('click', (e) => {
          e.stopPropagation();
          openEditor(adv, { isDiary: true, focusNotes: true });
        });

        const btnDet = document.createElement('button');
        btnDet.type = 'button';
        btnDet.className = 'btn btn-sm';
        btnDet.textContent = 'Scheda';
        btnDet.addEventListener('click', (e) => {
          e.stopPropagation();
          openDetail(adv);
        });

        foot.append(btnEdit, btnDet);
        card.appendChild(foot);
      }

      return card;
    });

    chaptersEl.replaceChildren(...nodes);

    if (storyState.observer) storyState.observer.disconnect();
    storyState.observer = new IntersectionObserver((entries) => {
      if (ui.view !== 'stories') return;
      let best = null;
      for (const e of entries) {
        if (e.isIntersecting && (!best || e.intersectionRatio > best.intersectionRatio)) best = e;
      }
      if (best) {
        const idx = parseInt(best.target.dataset.stepIdx, 10);
        if (Number.isFinite(idx) && idx !== ui.storyStepIdx) activateStoryStep(idx, false);
      }
    }, { rootMargin: '-28% 0px -48% 0px', threshold: [0.15, 0.5, 0.85] });

    chaptersEl.querySelectorAll('.story-step').forEach((el) => storyState.observer.observe(el));
    activateStoryStep(ui.storyStepIdx, false);
  }

  // ---------- Render: Planner ("Dove Andare") ----------
  const PLANNER_TEMPLATES = [
    {
      category: 'offroad', title: 'Alta Via del Sale — Limone → Monesi',
      location: 'Alpi Marittime (CN / IM)', country: 'Italia', lat: 44.132, lon: 7.624,
      season: 'Estate', gear: 'Dacia Duster 4x4 1.5 dCi', km: 68, maxAlt: 2250, budget: 120,
      notes: 'Pista militare sterrata sopra i 2.000 m, perfetta per la 1ª corta della Duster. Prenotare il pedaggio online.',
      checklist: ['Prenotare pedaggio Alta Via del Sale', 'Controllo pressione gomme + compressore 12V', 'Scaricare traccia offline'],
    },
    {
      category: 'offroad', title: 'Sardegna Overland & Supramonte 4x4',
      location: 'Barbagia / Supramonte (NU)', country: 'Italia', lat: 40.258, lon: 9.482,
      season: 'Primavera', gear: 'Dacia Duster 4x4 1.5 dCi + tenda', km: 420, maxAlt: 1463, budget: 480,
      notes: 'Stazzi, sterrate di montagna, Cala Sisine / Golgo e notti in libera lontano dal traffico estivo.',
      checklist: ['Traghetto Civitavecchia–Olbia', 'Piastra sottocoppa e strop di recupero', 'Tanica acqua 20L'],
    },
    {
      category: 'alpinismo', title: 'Trilogia 4.000 m — Breithorn & Castore',
      location: 'Valle d’Aosta / Vallese', country: 'Italia', lat: 45.936, lon: 7.748,
      season: 'Estate', gear: 'Ramponi, piccozza, corda 30m', km: 16, maxAlt: 4228, budget: 240,
      notes: 'Cresta aerea del Castore e traversata verso il Rifugio Quintino Sella.',
      checklist: ['Prenotare Rifugio Quintino Sella', 'Verifica bollettino neve e crepacci', 'Kit soccorso crepaccio'],
    },
  ];

  function renderPlanner() {
    const grid = document.getElementById('plannerGrid');
    const tplWrap = document.getElementById('plannerTemplatesWrap');
    const tplGrid = document.getElementById('plannerTemplates');
    const wishes = state.adventures.filter((a) => a.status === 'wishlist');

    if (!wishes.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.style.gridColumn = '1 / -1';
      empty.textContent = 'Non hai ancora aggiunto mete in programma. Clicca "+ Nuova meta da programmare" oppure scegli uno degli spunti qui sotto per iniziare!';
      grid.replaceChildren(empty);
    } else {
      const cards = wishes.map((adv) => {
        const card = document.createElement('article');
        card.className = 'planner-card';

        const top = document.createElement('div');
        top.className = 'adv-meta-top';
        const catB = document.createElement('span');
        catB.className = 'badge';
        const dot = document.createElement('span');
        dot.className = 'chip-dot';
        dot.style.background = getCatColor(adv.category);
        catB.append(dot, document.createTextNode(CATEGORIES[adv.category]?.label || 'Viaggio'));
        const seasonB = document.createElement('span');
        seasonB.className = 'badge badge-wish';
        seasonB.textContent = adv.season || 'Stagione libera';
        top.append(catB, seasonB);

        const h3 = document.createElement('h3');
        h3.className = 'adv-title';
        h3.style.fontSize = '16px';
        h3.textContent = adv.title;

        const loc = document.createElement('p');
        loc.className = 'adv-loc';
        loc.textContent = [adv.location, adv.country, adv.gear].filter(Boolean).join(' · ');

        const met = document.createElement('div');
        met.className = 'adv-metrics';
        if (adv.km) met.appendChild(makeMetricSpan(`${adv.km} km`));
        if (adv.maxAlt) met.appendChild(makeMetricSpan(`Max ${adv.maxAlt} m`));
        if (adv.budget) met.appendChild(makeMetricSpan(`~${adv.budget} €`));

        card.append(top, h3, loc, met);
        if (adv.notes) {
          const p = document.createElement('p');
          p.style.margin = '0'; p.style.fontSize = '13px';
          p.textContent = adv.notes;
          card.appendChild(p);
        }

        if (adv.checklist?.length) {
          const ul = document.createElement('ul');
          ul.className = 'checklist';
          adv.checklist.forEach((item, idx) => {
            const li = document.createElement('li');
            const cb = document.createElement('input');
            cb.type = 'checkbox'; cb.checked = Boolean(item.done);
            cb.id = `chk-${adv.id}-${idx}`;
            cb.addEventListener('change', () => { item.done = cb.checked; persist(); renderPlanner(); });
            const lbl = document.createElement('label');
            lbl.htmlFor = cb.id; lbl.textContent = item.text;
            if (item.done) lbl.className = 'done-item';
            li.append(cb, lbl); ul.appendChild(li);
          });
          card.appendChild(ul);
        }

        const actions = document.createElement('div');
        actions.style.display = 'flex'; actions.style.flexWrap = 'wrap';
        actions.style.gap = '8px'; actions.style.marginTop = 'auto'; actions.style.paddingTop = '6px';

        const btnDone = document.createElement('button');
        btnDone.type = 'button'; btnDone.className = 'btn btn-sm btn-primary';
        btnDone.textContent = 'Segna come Fatto!';
        btnDone.addEventListener('click', () => {
          adv.status = 'done';
          if (!adv.date) adv.date = new Date().toISOString().slice(0, 10);
          persist(); renderAll();
          showToast(`"${adv.title}" spostata nella tua storia!`);
        });

        const btnShow = document.createElement('button');
        btnShow.type = 'button'; btnShow.className = 'btn btn-sm';
        btnShow.textContent = 'Su mappa';
        btnShow.addEventListener('click', () => flyToAdventure(adv, false));

        const btnEdit = document.createElement('button');
        btnEdit.type = 'button'; btnEdit.className = 'btn btn-sm';
        btnEdit.textContent = 'Modifica';
        btnEdit.addEventListener('click', () => openEditor(adv));

        actions.append(btnDone, btnShow, btnEdit);
        card.appendChild(actions);
        return card;
      });
      grid.replaceChildren(...cards);
    }

    // Show 1-click starter templates if fewer than 3 wishlist items exist
    if (tplWrap && tplGrid) {
      const existingTitles = new Set(wishes.map((w) => w.title.toLowerCase()));
      const avail = PLANNER_TEMPLATES.filter((t) => !existingTitles.has(t.title.toLowerCase()));
      tplWrap.hidden = avail.length === 0;
      if (avail.length) {
        const nodes = avail.map((tpl) => {
          const card = document.createElement('div');
          card.className = 'template-card';
          const badge = document.createElement('span');
          badge.className = 'badge';
          badge.style.alignSelf = 'flex-start';
          const dot = document.createElement('span'); dot.className = 'chip-dot'; dot.style.background = getCatColor(tpl.category);
          badge.append(dot, document.createTextNode(`${CATEGORIES[tpl.category]?.label} · ${tpl.season}`));
          const h4 = document.createElement('h4'); h4.style.margin = '0'; h4.style.fontSize = '14px'; h4.textContent = tpl.title;
          const p = document.createElement('p'); p.style.margin = '0'; p.style.fontSize = '12px'; p.style.color = 'var(--muted)'; p.textContent = tpl.notes;
          const addBtn = document.createElement('button');
          addBtn.type = 'button'; addBtn.className = 'btn btn-sm'; addBtn.style.alignSelf = 'flex-start'; addBtn.style.marginTop = 'auto';
          addBtn.textContent = '+ Aggiungi alle mie mete';
          addBtn.addEventListener('click', () => {
            state.adventures.unshift({
              id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              status: 'wishlist',
              ...structuredClone(tpl),
              date: '',
              elevGain: 0,
              photos: [],
              track: [],
              elevProfile: [],
              checklist: tpl.checklist.map((text) => ({ text, done: false })),
            });
            persist(); renderAll();
            showToast(`"${tpl.title}" aggiunta a Dove Andare!`);
          });
          card.append(badge, h4, p, addBtn);
          return card;
        });
        tplGrid.replaceChildren(...nodes);
      }
    }
  }

  // ---------- Render: Stats ("La Mia Storia") ----------
  function renderStats() {
    const visibleAll = ui.publicPreview ? state.adventures.filter(isAdventurePublicVisible) : state.adventures;
    const done = visibleAll.filter((a) => a.status === 'done');
    const wishes = visibleAll.filter((a) => a.status === 'wishlist');
    const totalKm = Math.round(done.reduce((s, a) => s + (Number(a.km) || 0), 0));
    const totalElev = Math.round(done.reduce((s, a) => s + (Number(a.elevGain) || 0), 0));
    const highest = done.reduce((m, a) => Math.max(m, Number(a.maxAlt) || 0), 0);
    const countries = [...new Set(done.map((a) => a.country).filter(Boolean))].toSorted();
    const totalPhotos = visibleAll.reduce((s, a) => s + (a.photos?.length || 0) + (a.matchedPhotoCount || 0), 0);

    // Best year by count
    const byYear = done.reduce((acc, a) => {
      const y = (a.date || '').slice(0, 4);
      if (/^\d{4}$/.test(y)) (acc[y] ??= []).push(a);
      return acc;
    }, {});
    const yearsDesc = Object.keys(byYear).toSorted((a, b) => b.localeCompare(a));
    const bestYear = yearsDesc.reduce((b, y) => ((byYear[y].length > (byYear[b]?.length || 0)) ? y : b), yearsDesc[0] || '');

    const kpis = [
      ['Uscite completate', done.length.toLocaleString('it-IT', { useGrouping: 'always' }), bestYear ? `Anno record: ${bestYear} (${byYear[bestYear].length} uscite)` : 'Storico outdoor'],
      ['Km percorsi', `${totalKm.toLocaleString('it-IT', { useGrouping: 'always' })} km`, `${(totalKm / 40075).toFixed(1).replace('.', ',')}× il giro della Terra`],
      ['Dislivello D+ totale', `${totalElev.toLocaleString('it-IT', { useGrouping: 'always' })} m`, `${Math.round(totalElev / 8849)}× il Monte Everest`],
      ['Quota massima', highest ? `${highest.toLocaleString('it-IT', { useGrouping: 'always' })} m` : '—', 'Altezza record registrata'],
      ['Paesi esplorati', String(countries.length), countries.join(', ') || '—'],
      ['Mete da fare / Foto', `${wishes.length} · ${totalPhotos}`, 'Wishlist e foto collegate'],
    ];

    const kpiNodes = kpis.map(([label, val, note]) => {
      const card = document.createElement('div'); card.className = 'kpi-card';
      const p1 = document.createElement('p'); p1.className = 'kpi-label'; p1.textContent = label;
      const p2 = document.createElement('p'); p2.className = 'kpi-val'; p2.textContent = val;
      const p3 = document.createElement('p'); p3.className = 'kpi-note'; p3.textContent = note;
      card.append(p1, p2, p3);
      return card;
    });
    document.getElementById('kpiGrid').replaceChildren(...kpiNodes);

    // 11-Year Monthly Heatmap
    const hmEl = document.getElementById('statsHeatmap');
    if (hmEl && yearsDesc.length) {
      const months = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'];
      const counts = {};
      let maxCell = 1;
      for (const a of done) {
        if (!/^\d{4}-\d{2}/.test(a.date || '')) continue;
        const ym = a.date.slice(0, 7);
        counts[ym] = (counts[ym] || 0) + 1;
        if (counts[ym] > maxCell) maxCell = counts[ym];
      }
      const table = document.createElement('table');
      table.className = 'heatmap-table';
      const thead = document.createElement('thead');
      const hr = document.createElement('tr');
      const th0 = document.createElement('th'); th0.className = 'hm-year'; th0.textContent = 'Anno';
      hr.appendChild(th0);
      months.forEach((m) => { const th = document.createElement('th'); th.textContent = m; hr.appendChild(th); });
      thead.appendChild(hr);
      table.appendChild(thead);

      const tbody = document.createElement('tbody');
      yearsDesc.forEach((y) => {
        const tr = document.createElement('tr');
        const yth = document.createElement('th');
        yth.className = 'hm-year';
        yth.textContent = y;
        yth.title = `Filtra mappa per il ${y}`;
        yth.addEventListener('click', () => {
          ui.yearFilter = y; ui.listLimit = 60;
          switchView('map'); renderYearFilter(); renderList(); requestMapDraw();
          showToast(`Filtro mappa impostato sull'anno ${y}`);
        });
        tr.appendChild(yth);

        for (let m = 1; m <= 12; m++) {
          const mm = String(m).padStart(2, '0');
          const c = counts[`${y}-${mm}`] || 0;
          const td = document.createElement('td');
          td.className = 'heatmap-cell';
          const lvl = c === 0 ? 0 : c <= maxCell * 0.25 ? 1 : c <= maxCell * 0.5 ? 2 : c <= maxCell * 0.78 ? 3 : 4;
          td.style.background = `var(--heat-${lvl})`;
          td.style.color = lvl >= 3 ? '#ffffff' : (c > 0 ? 'var(--fg)' : 'transparent');
          td.textContent = c > 0 ? String(c) : '·';
          td.title = `${months[m - 1]} ${y}: ${c} uscite`;
          td.addEventListener('click', () => {
            ui.yearFilter = y; ui.listLimit = 60;
            switchView('map'); renderYearFilter(); renderList(); requestMapDraw();
          });
          tr.appendChild(td);
        }
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      hmEl.replaceChildren(table);
    }

    // By Category
    const grouped = Object.groupBy ? Object.groupBy(done, (a) => a.category) : done.reduce((acc, a) => { (acc[a.category] ??= []).push(a); return acc; }, {});
    const catTotals = Object.keys(CATEGORIES).map((k) => {
      const arr = grouped[k] ?? [];
      return { key: k, label: CATEGORIES[k].label, count: arr.length, km: Math.round(arr.reduce((s, a) => s + (Number(a.km) || 0), 0)) };
    });
    const maxKm = Math.max(1, ...catTotals.map((c) => c.km));

    document.getElementById('statsByCat').replaceChildren(...catTotals.map((c) => {
      const row = document.createElement('div');
      row.className = 'bar-row is-clickable';
      row.title = `Filtra mappa per ${c.label}`;
      row.addEventListener('click', () => {
        ui.catFilter = c.key; ui.listLimit = 60;
        document.querySelectorAll('[data-cat]').forEach((el) => el.setAttribute('aria-pressed', el.dataset.cat === c.key ? 'true' : 'false'));
        switchView('map'); renderList(); requestMapDraw();
      });
      const head = document.createElement('div'); head.className = 'bar-head';
      const s1 = document.createElement('span'); s1.textContent = `${c.label} (${c.count.toLocaleString('it-IT', { useGrouping: 'always' })})`;
      const s2 = document.createElement('strong'); s2.textContent = `${c.km.toLocaleString('it-IT', { useGrouping: 'always' })} km`;
      head.append(s1, s2);
      const track = document.createElement('div'); track.className = 'bar-track';
      const fill = document.createElement('div'); fill.className = 'bar-fill';
      fill.style.width = `${Math.max(c.km > 0 ? 3 : 0, (c.km / maxKm) * 100)}%`;
      fill.style.background = getCatColor(c.key);
      track.appendChild(fill); row.append(head, track);
      return row;
    }));

    // By Year (clickable)
    const yStats = yearsDesc.map((y) => {
      const arr = byYear[y] ?? [];
      return { y, count: arr.length, km: Math.round(arr.reduce((s, a) => s + (Number(a.km) || 0), 0)), elev: Math.round(arr.reduce((s, a) => s + (Number(a.elevGain) || 0), 0)) };
    });
    const maxYKm = Math.max(1, ...yStats.map((x) => x.km));
    document.getElementById('statsByYear').replaceChildren(...yStats.map((x) => {
      const row = document.createElement('div');
      row.className = 'bar-row is-clickable';
      row.title = `Filtra mappa per il ${x.y}`;
      row.addEventListener('click', () => {
        ui.yearFilter = x.y; ui.listLimit = 60;
        switchView('map'); renderYearFilter(); renderList(); requestMapDraw();
      });
      const head = document.createElement('div'); head.className = 'bar-head';
      const s1 = document.createElement('span'); s1.textContent = `${x.y} (${x.count} uscite)`;
      const s2 = document.createElement('strong'); s2.textContent = `${x.km.toLocaleString('it-IT', { useGrouping: 'always' })} km · D+ ${x.elev.toLocaleString('it-IT', { useGrouping: 'always' })} m`;
      head.append(s1, s2);
      const track = document.createElement('div'); track.className = 'bar-track';
      const fill = document.createElement('div'); fill.className = 'bar-fill';
      fill.style.width = `${Math.max(3, (x.km / maxYKm) * 100)}%`;
      fill.style.background = 'var(--primary)';
      track.appendChild(fill); row.append(head, track);
      return row;
    }));

    // Countries
    document.getElementById('statsCountries').replaceChildren(
      ...(countries.length
        ? countries.map((c) => { const tag = document.createElement('span'); tag.className = 'badge badge-done'; tag.textContent = c; return tag; })
        : [makeMetricSpan('Nessun paese registrato ancora')]),
    );

    // Top 8 Peaks (clickable!)
    const topPeaks = done.filter((a) => (a.maxAlt || 0) > 0).toSorted((a, b) => (b.maxAlt || 0) - (a.maxAlt || 0)).slice(0, 8);
    document.getElementById('statsPeaks').replaceChildren(
      ...(topPeaks.length
        ? topPeaks.map((a) => {
            const btn = document.createElement('button');
            btn.type = 'button'; btn.className = 'peak-item';
            btn.addEventListener('click', () => flyToAdventure(a, true));
            const left = document.createElement('span');
            left.textContent = `${a.title} (${(a.date || '').slice(0, 4)})`;
            const right = document.createElement('strong');
            right.style.fontFamily = 'var(--font-mono)';
            right.textContent = `${a.maxAlt.toLocaleString('it-IT', { useGrouping: 'always' })} m`;
            btn.append(left, right);
            return btn;
          })
        : [makeMetricSpan('Nessuna quota registrata ancora.')]),
    );
  }

  // ---------- Elevation Chart & Detail Modal ----------
  function drawElevationChart(canvasEl, profile, color) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvasEl.clientWidth || 560;
    const h = 120;
    canvasEl.width = Math.round(w * dpr);
    canvasEl.height = Math.round(h * dpr);
    const c = canvasEl.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);

    const minE = Math.min(...profile);
    const maxE = Math.max(...profile);
    const span = Math.max(10, maxE - minE);
    const padX = 10, padTop = 18, padBot = 20;

    // Subtle horizontal guide lines
    c.strokeStyle = getCssToken('--border', '#ccc');
    c.lineWidth = 0.7;
    c.setLineDash([3, 3]);
    for (let g = 0; g <= 2; g++) {
      const gy = padTop + (g / 2) * (h - padTop - padBot);
      c.beginPath(); c.moveTo(padX, gy); c.lineTo(w - padX, gy); c.stroke();
    }
    c.setLineDash([]);

    c.beginPath();
    profile.forEach((ele, idx) => {
      const x = padX + (idx / (profile.length - 1)) * (w - padX * 2);
      const y = h - padBot - ((ele - minE) / span) * (h - padTop - padBot);
      if (idx === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    });
    c.strokeStyle = color;
    c.lineWidth = 2.4;
    c.stroke();

    c.lineTo(w - padX, h - padBot);
    c.lineTo(padX, h - padBot);
    c.closePath();
    c.fillStyle = `${color}28`;
    c.fill();

    c.fillStyle = getCssToken('--muted', '#666');
    c.font = '600 11px ui-monospace, monospace';
    c.textAlign = 'left';
    c.fillText(`Min ${minE.toLocaleString('it-IT', { useGrouping: 'always' })} m`, padX, h - 4);
    c.textAlign = 'right';
    c.fillText(`Max ${maxE.toLocaleString('it-IT', { useGrouping: 'always' })} m`, w - padX, 13);
  }

  let currentDetailAdv = null;
  function openDetail(adv) {
    currentDetailAdv = adv;
    const dlg = document.getElementById('detailDialog');
    document.getElementById('detailTitle').textContent = adv.title;

    const badges = document.getElementById('detailBadges');
    const catB = document.createElement('span'); catB.className = 'badge';
    const dot = document.createElement('span'); dot.className = 'chip-dot'; dot.style.background = getCatColor(adv.category);
    catB.append(dot, document.createTextNode(CATEGORIES[adv.category]?.label || 'Gita'));
    const stB = document.createElement('span');
    stB.className = `badge ${adv.status === 'wishlist' ? 'badge-wish' : 'badge-done'}`;
    stB.textContent = adv.status === 'wishlist' ? `Da fare · ${adv.season || 'libera'}` : (adv.date || 'Completata');
    const bList = [catB, stB];
    if (adv.mood && adv.mood.trim()) { const mB = document.createElement('span'); mB.className = 'badge badge-wish'; mB.textContent = adv.mood.trim(); bList.push(mB); }
    if (adv.gear) { const gB = document.createElement('span'); gB.className = 'badge'; gB.textContent = adv.gear; bList.push(gB); }
    badges.replaceChildren(...bList);

    const body = document.getElementById('detailBody');
    const frag = document.createDocumentFragment();

    // Location & coordinates
    const locP = document.createElement('p');
    locP.style.margin = '0'; locP.style.fontSize = '13px'; locP.style.color = 'var(--muted)';
    locP.textContent = `${[...new Set([adv.location, adv.country].filter(Boolean))].join(' · ')}  (${adv.lat.toFixed(4)}°, ${adv.lon.toFixed(4)}°)`;
    frag.appendChild(locP);

    // Recognized GPX peak/route callout
    const recList = getRecognizedRoutesForAdv(adv.id);
    if (recList.length) {
      const box = document.createElement('div');
      box.className = 'detail-route-callout';
      const lbl = document.createElement('span');
      lbl.className = 'peak-route-label';
      lbl.textContent = recList.length > 1
        ? `Concatenamento riconosciuto da GPX (${recList.length} cime)`
        : (recList[0].gpxVerified ? 'Cima & Via riconosciuta da traccia GPX' : 'Cima / Zona riconosciuta');
      const titleStrong = document.createElement('strong');
      titleStrong.textContent = recList.map((r) => `${r.name} (${r.alt.toLocaleString('it-IT', { useGrouping: 'always' })} m)`).join(' · ');
      const desc = document.createElement('span');
      desc.textContent = recList[0].route + (recList[0].note ? ` — ${recList[0].note}` : '');
      box.append(lbl, titleStrong, desc);
      frag.appendChild(box);
    }

    // Photo gallery
    if (adv.photos?.length) {
      const gal = document.createElement('div');
      gal.className = 'detail-gallery';
      adv.photos.forEach((src, i) => {
        const img = document.createElement('img');
        img.src = src; img.alt = `${adv.title} — foto ${i + 1}`;
        gal.appendChild(img);
      });
      frag.appendChild(gal);
    }

    // Metrics tiles
    const stats = [];
    if (adv.km) stats.push(['Distanza', `${adv.km} km`]);
    if (adv.elevGain) stats.push(['Dislivello D+', `${adv.elevGain.toLocaleString('it-IT', { useGrouping: 'always' })} m`]);
    if (adv.maxAlt) stats.push(['Quota max', `${adv.maxAlt.toLocaleString('it-IT', { useGrouping: 'always' })} m`]);
    if (adv.budget) stats.push(['Budget', `~${adv.budget} €`]);
    if (adv.track?.length > 1) stats.push(['Traccia GPS', `${adv.track.length} punti`]);

    if (stats.length) {
      const mGrid = document.createElement('div');
      mGrid.className = 'detail-metrics';
      stats.forEach(([k, v]) => {
        const box = document.createElement('div'); box.className = 'detail-stat';
        const s = document.createElement('span'); s.textContent = k;
        const st = document.createElement('strong'); st.textContent = v;
        box.append(s, st); mGrid.appendChild(box);
      });
      frag.appendChild(mGrid);
    }

    // Elevation Profile
    let elevCanvas = null;
    if (adv.elevProfile?.length >= 2) {
      const box = document.createElement('div'); box.className = 'elev-chart-box';
      const lbl = document.createElement('div');
      lbl.style.fontSize = '12px'; lbl.style.fontWeight = '600'; lbl.style.marginBottom = '4px';
      lbl.textContent = 'Profilo altimetrico';
      elevCanvas = document.createElement('canvas');
      box.append(lbl, elevCanvas);
      frag.appendChild(box);
    }

    if (adv.matchedPhotoCount > 0) {
      const macBox = document.createElement('div');
      macBox.className = 'detail-route-callout';
      const lbl = document.createElement('span');
      lbl.className = 'peak-route-label';
      lbl.textContent = 'Libreria Foto MacBook abbinata';
      const st = document.createElement('strong');
      st.textContent = `${adv.matchedPhotoCount} scatti geolocalizzati abbinati a questa giornata`;
      const sp = document.createElement('span');
      sp.textContent = adv.matchedPhotoPlaces?.length ? `Luoghi EXIF: ${adv.matchedPhotoPlaces.join(' · ')}` : 'Pronta per l’esportazione delle miniature WebP.';
      macBox.append(lbl, st, sp);
      frag.appendChild(macBox);
    }

    if (adv.notes) {
      const notes = document.createElement('p');
      notes.style.margin = '0'; notes.style.whiteSpace = 'pre-line'; notes.style.lineHeight = '1.6';
      notes.textContent = adv.notes;
      frag.appendChild(notes);
    }

    if (adv.checklist?.length) {
      const h4 = document.createElement('h3');
      h4.style.margin = '4px 0 0'; h4.style.fontSize = '14px'; h4.textContent = 'Checklist preparazione';
      const ul = document.createElement('ul'); ul.className = 'checklist';
      adv.checklist.forEach((item, idx) => {
        const li = document.createElement('li');
        const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = Boolean(item.done); cb.id = `dchk-${idx}`;
        const lbl = document.createElement('label'); lbl.htmlFor = cb.id; lbl.textContent = item.text;
        if (item.done) lbl.className = 'done-item';
        cb.addEventListener('change', () => { item.done = cb.checked; lbl.className = cb.checked ? 'done-item' : ''; persist(); renderPlanner(); });
        li.append(cb, lbl); ul.appendChild(li);
      });
      frag.append(h4, ul);
    }

    body.replaceChildren(frag);

    // Footer actions
    const hasTrk = adv.track?.length > 1;
    document.getElementById('btnDetailGpx').hidden = !hasTrk;
    const btn3d = document.getElementById('btnDetail3d');
    if (btn3d) btn3d.hidden = !hasTrk;
    const extLink = document.getElementById('btnDetailExternalMap');
    extLink.href = `https://www.google.com/maps?q=${adv.lat},${adv.lon}`;

    dlg.showModal();
    if (elevCanvas) {
      requestAnimationFrame(() => drawElevationChart(elevCanvas, adv.elevProfile, getCatColor(adv.category)));
    }
  }

  document.getElementById('btnDetail3d')?.addEventListener('click', () => {
    if (!currentDetailAdv) return;
    const adv = currentDetailAdv;
    document.getElementById('detailDialog').close();
    openReplay3d(adv);
  });
  document.getElementById('btnDetailGpx').addEventListener('click', () => {
    if (currentDetailAdv) exportAdventureToGpx(currentDetailAdv);
  });
  document.getElementById('btnDetailEdit').addEventListener('click', () => {
    if (!currentDetailAdv) return;
    document.getElementById('detailDialog').close();
    openEditor(currentDetailAdv);
  });
  document.getElementById('btnDetailDelete').addEventListener('click', () => {
    if (!currentDetailAdv) return;
    const id = currentDetailAdv.id;
    state.adventures = state.adventures.filter((x) => x.id !== id);
    if (ui.selectedId === id) ui.selectedId = null;
    persist();
    document.getElementById('detailDialog').close();
    renderAll();
    showToast('Uscita eliminata');
  });
  document.getElementById('btnDetailAddPhoto').addEventListener('click', () => {
    if (!currentDetailAdv) return;
    ui.attachingToId = currentDetailAdv.id;
    ui.attachReopenDetail = true;
    document.getElementById('attachPhotoInput').click();
  });
  document.getElementById('attachPhotoInput').addEventListener('change', async (e) => {
    const files = [...(e.target.files || [])];
    e.target.value = '';
    if (!files.length || !ui.attachingToId) return;
    const adv = state.adventures.find((a) => a.id === ui.attachingToId);
    if (!adv) return;
    adv.photos = adv.photos || [];
    let added = 0;
    for (const f of files) {
      try {
        adv.photos.push(await compressImageFile(f));
        added++;
      } catch { /* skip */ }
    }
    if (added) {
      persist();
      renderAll();
      if (ui.attachReopenDetail) openDetail(adv);
      showToast(`Aggiunte ${added} foto WebP a "${adv.title}"!`);
    }
  });

  // ---------- Editor Dialog ----------
  function renderEditorPhotoPreviews() {
    const wrap = document.getElementById('formPhotoPreview');
    const nodes = ui.editorPhotos.map((src, idx) => {
      const box = document.createElement('div');
      box.className = 'photo-preview-item';
      const img = document.createElement('img');
      img.src = src; img.alt = `Anteprima ${idx + 1}`;
      const rm = document.createElement('button');
      rm.type = 'button'; rm.className = 'photo-remove-btn'; rm.textContent = '×'; rm.title = 'Rimuovi foto';
      rm.addEventListener('click', () => { ui.editorPhotos = ui.editorPhotos.toSpliced(idx, 1); renderEditorPhotoPreviews(); });
      box.append(img, rm);
      return box;
    });
    wrap.replaceChildren(...nodes);
  }

  function openEditor(adv = null, prefill = {}) {
    const dlg = document.getElementById('editorDialog');
    const form = document.getElementById('editorForm');
    form.reset();

    const heading = adv
      ? (prefill.isDiary ? 'Racconta questa giornata' : 'Modifica uscita')
      : (prefill.status === 'wishlist' ? 'Nuova meta da programmare' : (prefill.isDiary ? 'Nuova pagina di diario' : 'Nuova uscita'));
    document.getElementById('editorTitle').textContent = heading;
    document.getElementById('fId').value = adv ? adv.id : '';
    document.getElementById('fStatus').value = adv ? adv.status : (prefill.status || 'done');
    document.getElementById('fCategory').value = adv ? adv.category : (prefill.category || 'offroad');
    document.getElementById('fTitle').value = adv ? adv.title : (prefill.title || '');
    document.getElementById('fLocation').value = adv ? adv.location : (prefill.location || '');
    document.getElementById('fCountry').value = adv ? adv.country : (prefill.country || '');
    document.getElementById('fLat').value = adv ? adv.lat : (prefill.lat ?? 41.689);
    document.getElementById('fLon').value = adv ? adv.lon : (prefill.lon ?? 13.938);
    document.getElementById('fDate').value = adv ? (adv.date || '') : (prefill.date ?? new Date().toISOString().slice(0, 10));
    document.getElementById('fSeason').value = adv ? (adv.season || 'Estate') : 'Estate';
    document.getElementById('fGear').value = adv ? (adv.gear || '') : (prefill.gear || '');
    const moodEl = document.getElementById('fMood');
    if (moodEl) moodEl.value = adv ? (adv.mood || '') : (prefill.mood || '');
    const privEl = document.getElementById('fPrivate');
    if (privEl) privEl.checked = Boolean(adv?.isPrivate);
    document.getElementById('fKm').value = adv && adv.km ? adv.km : '';
    document.getElementById('fElev').value = adv && adv.elevGain ? adv.elevGain : '';
    document.getElementById('fAlt').value = adv && adv.maxAlt ? adv.maxAlt : '';
    document.getElementById('fBudget').value = adv && adv.budget ? adv.budget : '';
    document.getElementById('fNotes').value = adv ? (adv.notes || '') : (prefill.notes || '');
    document.getElementById('fChecklist').value = adv?.checklist?.length ? adv.checklist.map((c) => c.text).join('\n') : '';

    ui.editorPhotos = adv?.photos ? structuredClone(adv.photos) : [];
    ui.editorTrack = adv?.track ? structuredClone(adv.track) : [];
    ui.editorElevProfile = adv?.elevProfile ? structuredClone(adv.elevProfile) : [];
    renderEditorPhotoPreviews();
    document.getElementById('formTrackStatus').textContent = ui.editorTrack.length
      ? `Traccia allegata (${ui.editorTrack.length} punti)`
      : 'Nessuna traccia allegata';

    dlg.showModal();
    if (prefill.focusNotes) {
      requestAnimationFrame(() => {
        const notesEl = document.getElementById('fNotes');
        notesEl?.focus();
        if (notesEl && adv && isAutoGarminNote(adv.notes)) notesEl.select();
      });
    } else if (prefill.focusTitle) {
      requestAnimationFrame(() => document.getElementById('fTitle')?.focus());
    }
  }

  document.getElementById('btnFormAddPhoto').addEventListener('click', () => document.getElementById('fPhotoInput').click());
  document.getElementById('btnFormAddTrack').addEventListener('click', () => document.getElementById('fTrackInput').click());

  document.getElementById('fPhotoInput').addEventListener('change', async (e) => {
    const files = [...(e.target.files || [])];
    e.target.value = '';
    if (!files.length) return;
    let exifFound = false;
    for (const file of files) {
      try {
        const buf = await file.arrayBuffer();
        const exif = parseExifFromBuffer(buf);
        if (!exifFound && exif.lat !== undefined && exif.lon !== undefined) {
          document.getElementById('fLat').value = exif.lat;
          document.getElementById('fLon').value = exif.lon;
          const country = detectCountryFromCoords(exif.lat, exif.lon);
          if (country && !document.getElementById('fCountry').value) document.getElementById('fCountry').value = country;
          exifFound = true;
        }
        if (exif.date && !document.getElementById('fDate').value) document.getElementById('fDate').value = exif.date;
        if (exif.alt && !document.getElementById('fAlt').value) document.getElementById('fAlt').value = exif.alt;
        ui.editorPhotos.push(await compressImageFile(file));
      } catch { /* skip */ }
    }
    renderEditorPhotoPreviews();
    if (exifFound) showToast('Coordinate GPS e data lette automaticamente dalla foto!');
  });

  async function maybeGunzip(buf, name) {
    if (!/\.gz$/i.test(name) || !('DecompressionStream' in window)) return { buf, name };
    const ds = new DecompressionStream('gzip');
    const out = await new Response(new Blob([buf]).stream().pipeThrough(ds)).arrayBuffer();
    return { buf: out, name: name.replace(/\.gz$/i, '') };
  }

  document.getElementById('fTrackInput').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const { buf, name } = await maybeGunzip(await file.arrayBuffer(), file.name);
      const parsed = /\.fit$/i.test(name) ? parseFitBuffer(buf, name) : parseTrackXml(utf8Decoder.decode(new Uint8Array(buf)), name);
      ui.editorTrack = parsed.track;
      ui.editorElevProfile = parsed.elevProfile;
      if (!document.getElementById('fTitle').value) document.getElementById('fTitle').value = parsed.title;
      document.getElementById('fCategory').value = parsed.category;
      document.getElementById('fLat').value = parsed.lat;
      document.getElementById('fLon').value = parsed.lon;
      if (parsed.country) document.getElementById('fCountry').value = parsed.country;
      if (parsed.date) document.getElementById('fDate').value = parsed.date;
      if (parsed.km) document.getElementById('fKm').value = parsed.km;
      if (parsed.elevGain) document.getElementById('fElev').value = parsed.elevGain;
      if (parsed.maxAlt) document.getElementById('fAlt').value = parsed.maxAlt;
      if (!document.getElementById('fGear').value) document.getElementById('fGear').value = parsed.gear;
      document.getElementById('formTrackStatus').textContent = `Traccia caricata: ${parsed.km} km · D+ ${parsed.elevGain} m`;
      showToast('Traccia GPS importata nel modulo!');
    } catch (err) {
      showToast(err.message || 'Errore lettura traccia');
    }
  });

  document.getElementById('editorForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) { form.querySelector(':invalid')?.focus(); return; }

    const existingId = document.getElementById('fId').value;
    const lat = parseFloat(document.getElementById('fLat').value);
    const lon = parseFloat(document.getElementById('fLon').value);
    const country = document.getElementById('fCountry').value.trim() || detectCountryFromCoords(lat, lon);
    const rawChecklist = document.getElementById('fChecklist').value.split('\n').map((l) => l.trim()).filter(Boolean);
    const prevAdv = existingId ? state.adventures.find((a) => a.id === existingId) : null;
    const prevDoneMap = new Map((prevAdv?.checklist || []).map((c) => [c.text, c.done]));

    const entry = {
      id: existingId || `adv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      status: document.getElementById('fStatus').value,
      category: document.getElementById('fCategory').value,
      title: document.getElementById('fTitle').value.trim(),
      location: document.getElementById('fLocation').value.trim(),
      country, lat, lon,
      date: document.getElementById('fDate').value,
      season: document.getElementById('fSeason').value,
      gear: document.getElementById('fGear').value.trim(),
      mood: (document.getElementById('fMood')?.value || '').trim(),
      isPrivate: Boolean(document.getElementById('fPrivate')?.checked),
      km: parseFloat(document.getElementById('fKm').value) || 0,
      elevGain: parseInt(document.getElementById('fElev').value, 10) || 0,
      maxAlt: parseInt(document.getElementById('fAlt').value, 10) || 0,
      budget: parseInt(document.getElementById('fBudget').value, 10) || 0,
      notes: document.getElementById('fNotes').value.trim(),
      photos: structuredClone(ui.editorPhotos),
      track: structuredClone(ui.editorTrack),
      elevProfile: structuredClone(ui.editorElevProfile),
      checklist: rawChecklist.map((text) => ({ text, done: prevDoneMap.get(text) || false })),
      ...(prevAdv?.matchedPhotoCount ? { matchedPhotoCount: prevAdv.matchedPhotoCount, matchedPhotoPlaces: prevAdv.matchedPhotoPlaces } : {}),
    };

    if (existingId) {
      const idx = state.adventures.findIndex((a) => a.id === existingId);
      if (idx >= 0) state.adventures = state.adventures.with(idx, entry);
    } else {
      state.adventures = [entry, ...state.adventures];
    }

    ui.selectedId = entry.id;
    view.lat = entry.lat; view.lon = entry.lon;
    if (view.zoom < 6) view.zoom = 7.5;

    persist();
    document.getElementById('editorDialog').close();
    renderAll();
    showToast(
      ui.view === 'diary'
        ? (existingId ? 'Pagina di diario aggiornata!' : 'Nuova pagina salvata nel diario!')
        : (existingId ? 'Uscita aggiornata!' : 'Nuova uscita salvata sulla mappa!'),
    );
  });

  // ---------- Browser-Side Google Maps Timeline (iPhone location-history.json / Android) ----------
  function parseGoogleCoord(val) {
    if (!val) return null;
    if (typeof val === 'string') {
      const s = val.trim().replace(/^geo:/i, '').replace(/°/g, '').replace(/\s+/g, '');
      const parts = s.split(',');
      if (parts.length === 2) {
        const lat = parseFloat(parts[0]), lon = parseFloat(parts[1]);
        if (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) return [lat, lon];
      }
    } else if (typeof val === 'object') {
      if (val.latitudeE7 && val.longitudeE7) return [val.latitudeE7 / 1e7, val.longitudeE7 / 1e7];
      return parseGoogleCoord(val.latLng || val.point || val.placeLocation);
    }
    return null;
  }

  function importGoogleTimelineJson(parsed) {
    if (parsed && Array.isArray(parsed.days) && parsed.days.length && parsed.days[0]?.mode !== undefined) {
      const existingDays = new Set(state.adventures.map((a) => a.date));
      let added = 0;
      for (const d of parsed.days) {
        const day = String(d.d || '').slice(0, 10);
        const pts = Array.isArray(d.pts) ? d.pts : [];
        const km = Number(d.km) || 0;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || existingDays.has(day) || pts.length < 3 || km < 20) continue;
        const mid = pts[Math.floor(pts.length / 2)];
        const country = detectCountryFromCoords(mid[0], mid[1]);
        state.adventures.unshift({
          id: `gmaps-imp-${day}-${Math.random().toString(36).slice(2, 6)}`,
          status: 'done',
          category: 'offroad',
          title: `Percorso 4x4 · ${day}`,
          location: country || 'Google Maps Spostamenti',
          country,
          lat: mid[0],
          lon: mid[1],
          date: day,
          season: 'Estate',
          gear: 'Dacia Duster 4x4 · Google Maps Spostamenti',
          km: Math.round(km * 10) / 10,
          elevGain: 0,
          maxAlt: 0,
          budget: 0,
          notes: 'Traccia stradale importata da Google Maps Spostamenti (formato compatto).',
          photos: [],
          track: pts,
          elevProfile: [],
          checklist: [],
        });
        existingDays.add(day);
        added++;
      }
      return added;
    }
    const segs = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.semanticSegments) ? parsed.semanticSegments : null);
    if (!segs) return 0;
    let home = null;
    const byDay = new Map();
    for (const e of segs) {
      if (e.visit?.topCandidate) {
        const sem = String(e.visit.topCandidate.semanticType || '').toLowerCase();
        const c = parseGoogleCoord(e.visit.topCandidate.placeLocation);
        if (sem.includes('home') && c && !home) home = c;
      }
      const day = String(e.startTime || '').slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) continue;
      if (!byDay.has(day)) byDay.set(day, { pts: [], km: 0, driving: false });
      const rec = byDay.get(day);
      if (Array.isArray(e.timelinePath)) {
        for (const p of e.timelinePath) {
          const c = parseGoogleCoord(p.point);
          if (c) rec.pts.push(c);
        }
      }
      if (e.activity) {
        const t = String(e.activity.topCandidate?.type || '').toLowerCase().replace(/_/g, ' ');
        if (t.includes('passenger vehicle') || t.includes('driving') || t.includes('motorcycl')) {
          rec.driving = true;
          rec.km += (parseFloat(e.activity.distanceMeters) || 0) / 1000;
          const s = parseGoogleCoord(e.activity.start), en = parseGoogleCoord(e.activity.end);
          if (s) rec.pts.push(s);
          if (en) rec.pts.push(en);
        }
      }
    }
    const existingDays = new Set(state.adventures.map((a) => a.date));
    let added = 0;
    for (const [day, rec] of byDay.entries()) {
      if (!rec.driving || existingDays.has(day) || rec.pts.length < 4 || rec.km < 15) continue;
      const pts = home ? rec.pts.filter((p) => haversineKm(p[0], p[1], home[0], home[1]) > 5) : rec.pts;
      if (pts.length < 3) continue;
      const maxFromHome = home ? Math.max(...pts.map((p) => haversineKm(p[0], p[1], home[0], home[1]))) : 999;
      if (maxFromHome < 25) continue;
      const mid = pts[Math.floor(pts.length / 2)];
      const country = detectCountryFromCoords(mid[0], mid[1]);
      const step = Math.max(1, Math.floor(pts.length / 40));
      const track = pts.filter((_, i) => i % step === 0).map((p) => [Math.round(p[0] * 1e5) / 1e5, Math.round(p[1] * 1e5) / 1e5]);
      state.adventures.unshift({
        id: `gmaps-${day}-${Math.random().toString(36).slice(2, 6)}`,
        status: 'done', category: 'offroad',
        title: `Percorso 4x4 · ${day}`,
        location: country || 'Google Maps Spostamenti', country,
        lat: track[Math.floor(track.length / 2)][0], lon: track[Math.floor(track.length / 2)][1],
        date: day, season: 'Estate', gear: 'Dacia Duster 4x4 · Google Maps Spostamenti',
        km: Math.round(rec.km * 10) / 10, elevGain: 0, maxAlt: 0, budget: 0,
        notes: 'Traccia stradale importata da Google Maps Spostamenti (iPhone).',
        photos: [], track, elevProfile: [], checklist: [],
      });
      added++;
    }
    return added;
  }

  // ---------- Claude MacBook JSON Importers (orizzonti_foto_meta.json & orizzonti_note.json) ----------
  const CLAUDE_DEST_COORDS = [
    [/alta\s+via\s+del\s+sale|limone|monesi|tenda|tend[ae]/i, 44.132, 7.624, 'Italia'],
    [/assietta|finestre|sestriere|val\s+susa/i, 45.068, 6.958, 'Italia'],
    [/sommeiller|jafferau|bardonecchia|rochemolles/i, 45.128, 6.826, 'Italia'],
    [/parpaillon|ubaye|barcelonnette/i, 44.492, 6.652, 'Francia'],
    [/stelvio|gavia|bormio|ortles|cevedale/i, 46.529, 10.453, 'Italia'],
    [/dolomiti|cortina|sella|marmolada|vajolet|lavaredo|catinaccio|pale\s+di\s+san\s+martino/i, 46.540, 12.135, 'Italia'],
    [/monte\s+bianco|courmayeur|chamonix|val\s+veny|val\s+ferret/i, 45.833, 6.865, 'Italia'],
    [/monte\s+rosa|gressoney|alagna|cervino|matterhorn|zermatt|breithorn/i, 45.927, 7.877, 'Italia'],
    [/gran\s+paradiso|cogne|valsavarenche/i, 45.518, 7.266, 'Italia'],
    [/monviso|crissolo|val\s+po|varaita/i, 44.668, 7.090, 'Italia'],
    [/gran\s+sasso|corno\s+grande|campo\s+imperatore/i, 42.469, 13.565, 'Italia'],
    [/majella|maiella|amaro|blockhaus/i, 42.086, 14.086, 'Italia'],
    [/velino|sirente|ovindoli|rocca\s+di\s+mezzo/i, 42.148, 13.457, 'Italia'],
    [/mainarde|meta|cassino|abbazia|montecassino|picinisco/i, 41.689, 13.939, 'Italia'],
    [/sibillini|vettore|castelluccio/i, 42.825, 13.275, 'Italia'],
    [/pollino|aspromonte|sila|calabria/i, 39.908, 16.189, 'Italia'],
    [/etna|sicilia|madonie|nebrodi/i, 37.751, 14.993, 'Italia'],
    [/sardegna|supramonte|gennargentu|baunei|ogliastra/i, 40.072, 9.489, 'Italia'],
    [/corsica|gr20|bavella|monte\s+cinto/i, 42.263, 9.012, 'Francia'],
    [/islanda|iceland|f-?road|landmannalaugar|askja|ring\s+road/i, 64.963, -19.021, 'Islanda'],
    [/marocco|morocco|atlante|atlas|merzouga|sahara|dunes|toubkal/i, 31.199, -7.895, 'Marocco'],
    [/tunisia|douz|ksar\s+ghilane/i, 32.989, 9.634, 'Tunisia'],
    [/albania|theth|valbona|accursed|balcani|balkans/i, 42.395, 19.774, 'Albania'],
    [/montenegro|durmitor|kotor/i, 43.133, 19.035, 'Montenegro'],
    [/bosnia|mostar|sutjeska|dinara/i, 43.343, 18.697, 'Bosnia ed Erzegovina'],
    [/grecia|greece|pindo|olimpo|peloponneso|meteora/i, 39.857, 21.182, 'Grecia'],
    [/romania|transfagarasan|transalpina|carpazi/i, 45.598, 24.616, 'Romania'],
    [/norvegia|norway|lofoten|capo\s+nord|nordkapp|senja|jotunheimen/i, 68.234, 14.568, 'Norvegia'],
    [/scozia|scotland|highlands|skye|nc500/i, 57.477, -5.060, 'Regno Unito'],
    [/pirenei|pyrenees|spagna|spain|picos\s+de\s+europa|bardenas|andorra/i, 42.658, 0.043, 'Spagna'],
    [/portogallo|portugal|algarve|serra\s+da\s+estrela/i, 40.322, -7.613, 'Portogallo'],
    [/svizzera|switzerland|vallese|engadina|bernina|jungfrau|grigioni/i, 46.519, 8.227, 'Svizzera'],
    [/austria|tirolo|grossglockner|stubai|otztal/i, 47.074, 12.694, 'Austria'],
    [/slovenia|triglav|soca|isonzo|bovec/i, 46.378, 13.836, 'Slovenia'],
    [/turchia|turkey|cappadocia|ararat|taurus/i, 38.643, 34.828, 'Turchia'],
    [/georgia|caucaso|svaneti|ushguli|kazbegi|tusheti/i, 42.919, 43.016, 'Georgia'],
    [/armenia|azerbaigian|iran/i, 40.179, 44.499, 'Armenia'],
    [/pamir|kirghizistan|kyrgyzstan|tagikistan|tajikistan|uzbekistan|kazakistan/i, 39.012, 73.112, 'Tagikistan'],
    [/mongolia|gobi|altai|ulaanbaatar/i, 46.862, 103.847, 'Mongolia'],
    [/patagonia|fitz\s+roy|torres\s+del\s+paine|ushuaia|carretera\s+austral|argentina|cile/i, -49.329, -72.887, 'Argentina'],
    [/per[uù]|cordillera\s+blanca|huaraz|cusco|andes|bolivia|uyuni/i, -9.528, -77.528, 'Perù'],
    [/nepal|himalaya|everest|annapurna|khumbu|ladakh|india/i, 27.988, 86.925, 'Nepal'],
    [/giordania|jordan|wadi\s+rum|petra/i, 29.576, 35.419, 'Giordania'],
    [/oman|wahiba|jebel\s+shams/i, 23.237, 57.263, 'Oman'],
    [/namibia|sudafrica|botswana|tanzania|kilimangiaro|kenya/i, -22.559, 17.083, 'Namibia'],
    [/giappone|japan|fuji|hokkaido/i, 35.361, 138.727, 'Giappone'],
    [/nuova\s+zelanda|new\s+zealand|queenstown|milford/i, -45.031, 168.662, 'Nuova Zelanda'],
    [/alaska|canada|banff|jasper|yukon|rockies|utah|moab|patagonia/i, 51.497, -115.928, 'Canada'],
  ];

  function resolveCoordsFromPlace(title, location, notes) {
    const hay = `${title || ''} ${location || ''} ${notes || ''}`;
    for (const [rx, lat, lon, country] of CLAUDE_DEST_COORDS) {
      if (rx.test(hay)) return { lat, lon, country, resolved: true };
    }
    return { lat: 42.65, lon: 12.55, country: 'Italia', resolved: false };
  }

  function normalizeClaudeCategory(raw, hintText = '') {
    const s = `${raw || ''} ${hintText || ''}`.toLowerCase();
    if (/4x4|off-?road|duster|sterrat|overland|pista|camper|furgon|passo\s+in\s+auto|viaggio\s+in\s+auto/.test(s)) return 'offroad';
    if (/alpin|vetta|cima|4000|4\.000|ghiaccia|ferrata|arrampic|roccia|cascata|scialp|cresta|bivacco|rifugio/.test(s)) return 'alpinismo';
    if (/bici|mtb|gravel|cicl|bike|bmx|strada\s+in\s+bici/.test(s)) return 'bici';
    if (/trail|skyrun|ultra/.test(s)) return 'trail';
    if (/corsa|maratona|running|run\b/.test(s)) return 'corsa';
    if (/trek|escurs|cammin|sentier|anello|via\s+degli|alta\s+via/.test(s)) return 'trekking';
    return 'gita';
  }

  function importClaudePhotoMetaJson(parsed) {
    const rawList = Array.isArray(parsed?.photos)
      ? parsed.photos
      : (Array.isArray(parsed?.days)
        ? parsed.days.flatMap((c) => {
            const pts = Array.isArray(c.pts) && c.pts.length ? c.pts : [[c.la, c.lo]];
            const per = Math.max(1, Math.round((Number(c.n) || 1) / pts.length));
            return pts.map(([la, lo], i) => ({
              t: `${c.d}T${String(9 + Math.min(13, i)).padStart(2, '0')}:00:00`,
              la,
              lo,
              al: c.al || 0,
              pl: c.pl || '',
              co: c.co || '',
              alb: c.alb || [],
              fav: Boolean(c.fav),
              _weight: i === 0 ? Math.max(1, (Number(c.n) || 1) - per * (pts.length - 1)) : per,
            }));
          })
        : null);
    if (!rawList) return { matchedPhotos: 0, addedTrips: 0 };

    const cfg = getPrivacyCfg();
    if (Array.isArray(parsed.home_approx) && parsed.home_approx.length === 2) {
      const [hLat, hLon] = parsed.home_approx.map(Number);
      if (Number.isFinite(hLat) && Number.isFinite(hLon) && Math.abs(hLat) <= 85 && Math.abs(hLon) <= 180) {
        state.privacy = { ...cfg, homeLat: Math.round(hLat * 10000) / 10000, homeLon: Math.round(hLon * 10000) / 10000 };
      }
    }
    const homeLat = state.privacy.homeLat;
    const homeLon = state.privacy.homeLon;
    const homeExclusionKm = Math.max(8, state.privacy.radiusKm || 2);

    // Index existing adventures by YYYY-MM-DD for O(1) lookup across 15,000+ photos
    const byDate = new Map();
    const existingIds = new Set();
    for (const a of state.adventures) {
      existingIds.add(a.id);
      const d = String(a.date || '').slice(0, 10);
      if (/^\d{4}-\d{2}-\d{2}$/.test(d)) {
        if (!byDate.has(d)) byDate.set(d, []);
        byDate.get(d).push(a);
      }
    }

    const matchedCounts = new Map();
    const awayPhotosByDay = new Map();
    let matchedPhotos = 0;

    for (const p of rawList) {
      const w = Number(p._weight) || 1;
      const tStr = String(p.t || '');
      const day = tStr.slice(0, 10);
      const lat = Number(p.la);
      const lon = Number(p.lo);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
      if (Math.abs(lat) < 0.01 && Math.abs(lon) < 0.01) continue;

      const cands = byDate.get(day) || [];
      let best = null;
      let bestDist = 15.1;
      for (const a of cands) {
        if (!Number.isFinite(a.lat) || !Number.isFinite(a.lon)) continue;
        const dKm = haversineKm(a.lat, a.lon, lat, lon);
        if (dKm < bestDist) { bestDist = dKm; best = a; }
      }

      if (best) {
        matchedCounts.set(best.id, (matchedCounts.get(best.id) || 0) + w);
        matchedPhotos += w;
      } else {
        const distHome = haversineKm(homeLat, homeLon, lat, lon);
        if (distHome > homeExclusionKm) {
          if (!awayPhotosByDay.has(day)) awayPhotosByDay.set(day, []);
          awayPhotosByDay.get(day).push({
            t: tStr,
            lat,
            lon,
            alt: Number(p.al) || 0,
            pl: String(p.pl || '').trim(),
            co: String(p.co || '').trim(),
            alb: Array.isArray(p.alb) ? p.alb.filter(Boolean) : (p.alb ? [String(p.alb)] : []),
            fav: Boolean(p.fav),
          });
        }
      }
    }

    // Apply matched photo counters idempotently
    for (const a of state.adventures) {
      const cnt = matchedCounts.get(a.id);
      if (cnt) a.matchedPhotoCount = Math.max(a.matchedPhotoCount || 0, cnt);
    }

    // Cluster away-from-home non-Garmin photos into new trips (great for 4x4 / Duster roadtrips!)
    let addedTrips = 0;
    const sortedDays = [...awayPhotosByDay.keys()].toSorted();
    for (const day of sortedDays) {
      const list = awayPhotosByDay.get(day).toSorted((a, b) => a.t.localeCompare(b.t));
      const clusters = [];
      for (const p of list) {
        let hit = null;
        for (const c of clusters) {
          if (haversineKm(c.lat, c.lon, p.lat, p.lon) <= 38) { hit = c; break; }
        }
        if (hit) {
          hit.items.push(p);
          hit.maxAlt = Math.max(hit.maxAlt, p.alt || 0);
        } else {
          clusters.push({ lat: p.lat, lon: p.lon, maxAlt: p.alt || 0, items: [p] });
        }
      }

      for (const c of clusters) {
        const hasFav = c.items.some((x) => x.fav);
        const distHome = haversineKm(homeLat, homeLon, c.lat, c.lon);
        if (c.items.length < 2 && !hasFav && distHome < 35) continue;

        const detId = `macpho-${day}-${Math.round(c.lat * 100)}-${Math.round(c.lon * 100)}`;
        if (existingIds.has(detId)) continue;
        existingIds.add(detId);

        // Build chronological GPS polyline + estimate distance
        const step = Math.max(1, Math.floor(c.items.length / 45));
        const track = [];
        let km = 0;
        for (let i = 0; i < c.items.length; i += step) {
          const pt = c.items[i];
          const prev = track[track.length - 1];
          if (!prev || haversineKm(prev[0], prev[1], pt.lat, pt.lon) >= 0.08) {
            if (prev) km += haversineKm(prev[0], prev[1], pt.lat, pt.lon);
            track.push([Math.round(pt.lat * 1e5) / 1e5, Math.round(pt.lon * 1e5) / 1e5]);
          }
        }

        const placeCounts = new Map();
        const albumCounts = new Map();
        let country = '';
        for (const it of c.items) {
          if (it.pl) placeCounts.set(it.pl, (placeCounts.get(it.pl) || 0) + 1);
          for (const al of it.alb) albumCounts.set(al, (albumCounts.get(al) || 0) + 1);
          if (!country && it.co) country = it.co;
        }
        const topPlace = [...placeCounts.entries()].toSorted((a, b) => b[1] - a[1])[0]?.[0] || '';
        const topAlbum = [...albumCounts.entries()].toSorted((a, b) => b[1] - a[1])[0]?.[0] || '';
        if (!country) country = detectCountryFromCoords(c.lat, c.lon);

        const hint = `${topAlbum} ${topPlace}`;
        let category = normalizeClaudeCategory('', hint);
        if (category === 'gita') {
          if (c.maxAlt >= 2500) category = 'alpinismo';
          else if (km >= 14 || distHome >= 90) category = 'offroad';
        }

        const titleBase = topAlbum || topPlace || country || 'Viaggio fuori porta';
        const midPt = track[Math.floor(track.length / 2)] || [c.lat, c.lon];
        state.adventures.unshift({
          id: detId,
          status: 'done',
          category,
          title: `${titleBase} · ${formatDateIt(day)}`,
          location: topPlace || topAlbum || country || 'Da Libreria Foto Mac',
          country,
          lat: midPt[0],
          lon: midPt[1],
          date: day,
          season: (() => {
            const m = parseInt(day.slice(5, 7), 10);
            if (m >= 6 && m <= 8) return 'Estate';
            if (m >= 3 && m <= 5) return 'Primavera';
            if (m >= 9 && m <= 11) return 'Autunno';
            return 'Inverno';
          })(),
          gear: category === 'offroad' ? 'Dacia Duster 4x4 · Ricostruito da Foto Mac' : 'Libreria Foto MacBook',
          km: Math.round(km * 10) / 10,
          elevGain: 0,
          maxAlt: Math.round(c.maxAlt || 0),
          budget: 0,
          matchedPhotoCount: c.items.length,
          notes: `Tappa ricostruita automaticamente da ${c.items.length} foto geolocalizzate sul MacBook${topAlbum ? ` (Album: ${topAlbum})` : ''}${topPlace ? ` · Zona: ${topPlace}` : ''}.`,
          photos: [],
          track: track.length > 1 ? track : [],
          elevProfile: [],
          checklist: [],
        });
        addedTrips++;
      }
    }

    return { matchedPhotos, addedTrips };
  }

  function importClaudeNotesJson(parsed) {
    if (!parsed || (!Array.isArray(parsed.extracted_places) && !Array.isArray(parsed.raw_travel_notes))) return 0;

    const existingTitles = new Set(state.adventures.map((a) => String(a.title || '').trim().toLowerCase()));
    const places = Array.isArray(parsed.extracted_places) && parsed.extracted_places.length
      ? parsed.extracted_places
      : (parsed.raw_travel_notes || []).map((n) => ({
          title: String(n.title || n.name || '').trim(),
          location: '',
          status: 'wishlist',
          category: 'offroad',
          season: 'Estate',
          notes: String(n.body || n.text || '').slice(0, 420),
          source_note: String(n.title || 'Note Apple'),
        }));

    let added = 0;
    for (const p of places) {
      const title = String(p.title || p.name || '').trim();
      if (title.length < 2) continue;
      const key = title.toLowerCase();
      if (existingTitles.has(key)) continue;
      existingTitles.add(key);

      const hasCoords = Number.isFinite(Number(p.lat)) && Number.isFinite(Number(p.lon));
      const geo = hasCoords
        ? { lat: Number(p.lat), lon: Number(p.lon), country: p.country || detectCountryFromCoords(Number(p.lat), Number(p.lon)), resolved: true }
        : resolveCoordsFromPlace(title, p.location, p.notes);

      const status = String(p.status || '').toLowerCase() === 'done' ? 'done' : 'wishlist';
      const category = normalizeClaudeCategory(p.category, `${title} ${p.location || ''} ${p.notes || ''}`);
      const noteParts = [
        p.notes ? String(p.notes).trim() : '',
        p.source_note ? `Fonte Note Apple: "${p.source_note}".` : 'Importato dalle tue Note Apple.',
        !geo.resolved ? 'Coordinate stimate: clicca Modifica per affinare il pin sulla mappa.' : '',
      ].filter(Boolean);

      state.adventures.unshift({
        id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        status,
        category,
        title,
        location: String(p.location || geo.country || 'Da Note Apple').trim(),
        country: geo.country || '',
        lat: geo.lat,
        lon: geo.lon,
        date: status === 'done' ? (p.date || '') : '',
        season: p.season || 'Estate',
        gear: category === 'offroad' ? 'Dacia Duster 4x4 1.5 dCi' : '',
        km: Number(p.km) || 0,
        elevGain: Number(p.elevGain) || 0,
        maxAlt: Number(p.maxAlt) || 0,
        budget: Number(p.budget) || 0,
        notes: noteParts.join(' '),
        photos: [],
        track: [],
        elevProfile: [],
        checklist: Array.isArray(p.checklist) ? p.checklist.map((t) => ({ text: String(t), done: false })) : [],
      });
      added++;
    }
    return added;
  }

  // ---------- Unified Multi-File Importer (Photos + Claude Mac JSON + Garmin + Strava .gz/.zip + Google Maps + Backup) ----------
  async function handleBulkFiles(fileList) {
    const rawFiles = [...(fileList || [])];
    if (!rawFiles.length) return;

    const existingFps = new Set(state.adventures.map(makeFingerprint));
    const itemsToProcess = [];

    for (const f of rawFiles) {
      if (/\.zip$/i.test(f.name)) {
        showToast(`Apertura archivio ${f.name}...`);
        try {
          const extracted = await extractZipFiles(await f.arrayBuffer(), 0);
          for (const ex of extracted) itemsToProcess.push({ name: ex.name, buffer: ex.buffer, file: null });
        } catch { /* skip */ }
      } else {
        itemsToProcess.push({ name: f.name, buffer: null, file: f });
      }
    }

    const jsonEntries = itemsToProcess.filter((x) => /\.json$/i.test(x.name));
    const imageEntries = itemsToProcess.filter((x) => (x.file?.type || '').startsWith('image/') || /\.(jpe?g|png|webp)$/i.test(x.name));
    const fitEntries = itemsToProcess.filter((x) => /\.fit(\.gz)?$/i.test(x.name));
    const xmlEntries = itemsToProcess.filter((x) => /\.(gpx|tcx)(\.gz)?$/i.test(x.name));
    const csvEntries = itemsToProcess.filter((x) => /\.csv$/i.test(x.name));

    let addedTracks = 0, skippedDupes = 0, matchedPhotos = 0, addedPhotoGroups = 0, addedTimeline = 0;
    let matchedClaudePhotos = 0, addedClaudeTrips = 0, addedClaudeNotes = 0;

    // 0. JSON (Orizzonti backup, Claude MacBook Foto/Note JSON, or Google Maps Timeline)
    for (const item of jsonEntries) {
      try {
        const text = item.buffer ? utf8Decoder.decode(new Uint8Array(item.buffer)) : await item.file.text();
        const parsed = JSON.parse(text);
        if (parsed && Array.isArray(parsed.adventures)) {
          if (parsed.privacy) state.privacy = { ...DEFAULT_PRIVACY, ...parsed.privacy };
          for (const a of parsed.adventures) {
            const fp = makeFingerprint(a);
            if (!existingFps.has(fp)) { existingFps.add(fp); state.adventures.unshift(a); addedTracks++; }
            else skippedDupes++;
          }
        } else if (parsed && (Array.isArray(parsed.photos) || (Array.isArray(parsed.days) && parsed.days[0]?.mode === undefined))) {
          const res = importClaudePhotoMetaJson(parsed);
          matchedClaudePhotos += res.matchedPhotos;
          addedClaudeTrips += res.addedTrips;
        } else if (parsed && (Array.isArray(parsed.extracted_places) || Array.isArray(parsed.raw_travel_notes))) {
          addedClaudeNotes += importClaudeNotesJson(parsed);
        } else {
          addedTimeline += importGoogleTimelineJson(parsed);
        }
      } catch { /* skip */ }
    }

    const pushTrackEntry = (parsed, sourceName) => {
      const fp = makeFingerprint(parsed);
      if (existingFps.has(fp)) { skippedDupes++; return; }
      existingFps.add(fp);
      state.adventures.unshift({
        id: `trk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        status: 'done', location: parsed.country || 'Traccia GPS', season: 'Estate', budget: 0,
        notes: `Traccia importata da ${sourceName.split('/').pop()}.`, photos: [], checklist: [],
        ...parsed,
      });
      addedTracks++;
    };

    // 1. Binary .FIT & .FIT.GZ
    for (const item of fitEntries) {
      try {
        const rawBuf = item.buffer || await item.file.arrayBuffer();
        const { buf, name } = await maybeGunzip(rawBuf, item.name);
        pushTrackEntry(parseFitBuffer(buf, name), name);
      } catch { /* ignore indoor/empty */ }
    }

    // 2. GPX / TCX (+ .gz)
    for (const item of xmlEntries) {
      try {
        const rawBuf = item.buffer || await item.file.arrayBuffer();
        const { buf, name } = await maybeGunzip(rawBuf, item.name);
        pushTrackEntry(parseTrackXml(utf8Decoder.decode(new Uint8Array(buf)), name), name);
      } catch { /* skip */ }
    }

    // 3. CSV
    for (const item of csvEntries) {
      try {
        const rawBuf = item.buffer || await item.file.arrayBuffer();
        for (const a of parseGarminCsv(utf8Decoder.decode(new Uint8Array(rawBuf)))) {
          const fp = makeFingerprint(a);
          if (existingFps.has(fp)) { skippedDupes++; continue; }
          existingFps.add(fp); state.adventures.unshift(a); addedTracks++;
        }
      } catch { /* skip */ }
    }

    // 4. Photos (Auto-match onto existing Garmin/Strava activity same day + <=15 km, else group into new trip!)
    if (imageEntries.length) {
      const unmatched = [];
      for (const item of imageEntries) {
        try {
          const buf = item.buffer || await item.file.arrayBuffer();
          const exif = parseExifFromBuffer(buf);
          const blobFile = item.file || new Blob([buf], { type: 'image/jpeg' });
          const dataUrl = await compressImageFile(blobFile);
          const date = exif.date || new Date(item.file?.lastModified || Date.now()).toISOString().slice(0, 10);

          let linked = false;
          if (exif.lat !== undefined && exif.lon !== undefined) {
            const match = state.adventures.find((a) => a.date === date && Number.isFinite(a.lat) && haversineKm(a.lat, a.lon, exif.lat, exif.lon) <= 15);
            if (match) {
              match.photos = match.photos || [];
              if (match.photos.length < 8) { match.photos.push(dataUrl); matchedPhotos++; }
              linked = true;
            }
          }
          if (!linked) {
            unmatched.push({ name: item.name, dataUrl, lat: exif.lat, lon: exif.lon, alt: exif.alt || 0, date });
          }
        } catch { /* skip */ }
      }

      const clusters = [];
      for (const p of unmatched) {
        let hit = null;
        for (const c of clusters) {
          const sameDate = c.date === p.date;
          const near = c.lat !== undefined && p.lat !== undefined && haversineKm(c.lat, c.lon, p.lat, p.lon) <= 18;
          if (sameDate && (near || c.lat === undefined || p.lat === undefined)) { hit = c; break; }
        }
        if (hit) {
          hit.photos.push(p.dataUrl);
          if (hit.lat === undefined && p.lat !== undefined) { hit.lat = p.lat; hit.lon = p.lon; }
          hit.alt = Math.max(hit.alt, p.alt || 0);
        } else {
          clusters.push({ date: p.date, lat: p.lat, lon: p.lon, alt: p.alt || 0, photos: [p.dataUrl] });
        }
      }

      for (const c of clusters) {
        const hasGps = c.lat !== undefined && c.lon !== undefined;
        const lat = hasGps ? c.lat : Math.round(view.lat * 10000) / 10000;
        const lon = hasGps ? c.lon : Math.round(view.lon * 10000) / 10000;
        const country = detectCountryFromCoords(lat, lon);
        state.adventures.unshift({
          id: `pho-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          status: 'done', category: 'offroad',
          title: hasGps ? `Uscita del ${c.date}${country ? ' — ' + country : ''}` : `Foto del ${c.date} (posiziona su mappa)`,
          location: hasGps ? (country || 'Da foto EXIF GPS') : 'Senza GPS EXIF · clicca Modifica',
          country, lat, lon, date: c.date, season: 'Estate', gear: 'Libreria Foto',
          km: 0, elevGain: 0, maxAlt: c.alt || 0, budget: 0,
          notes: `${c.photos.length} foto importate dalla tua libreria (compresse in WebP).`,
          photos: c.photos, track: [], elevProfile: [], checklist: [],
        });
        addedPhotoGroups++;
      }
    }

    if (addedTracks || addedPhotoGroups || matchedPhotos || addedTimeline || matchedClaudePhotos || addedClaudeTrips || addedClaudeNotes) {
      persist();
      renderAll();
      const dlg = document.getElementById('importDialog');
      if (dlg?.open) dlg.close();
      const parts = [];
      if (addedTracks) parts.push(`${addedTracks} tracce`);
      if (addedTimeline) parts.push(`${addedTimeline} percorsi Google Maps 4x4`);
      if (matchedClaudePhotos) parts.push(`${matchedClaudePhotos.toLocaleString('it-IT', { useGrouping: 'always' })} foto Mac abbinate`);
      if (addedClaudeTrips) parts.push(`${addedClaudeTrips} viaggi ricostruiti da Foto Mac`);
      if (addedClaudeNotes) parts.push(`${addedClaudeNotes} mete dalle Note Apple`);
      if (matchedPhotos) parts.push(`${matchedPhotos} foto abbinate`);
      if (addedPhotoGroups) parts.push(`${addedPhotoGroups} uscite da foto`);
      if (skippedDupes) parts.push(`${skippedDupes} doppioni saltati`);
      showToast(`Importazione completata: ${parts.join(' · ')}!`);
    } else if (skippedDupes) {
      showToast(`Tutte le ${skippedDupes} tracce erano già presenti (nessun doppione creato).`);
    } else {
      showToast('Nessun file GPS, JSON o immagine valida riconosciuta.');
    }
  }

  // Global window drag & drop + Import modal
  let dragDepth = 0;
  const globalOverlay = document.getElementById('globalDropOverlay');
  window.addEventListener('dragenter', (e) => {
    if (!e.dataTransfer?.types?.includes('Files')) return;
    dragDepth++;
    globalOverlay.hidden = false;
  });
  window.addEventListener('dragover', (e) => {
    if (e.dataTransfer?.types?.includes('Files')) e.preventDefault();
  });
  window.addEventListener('dragleave', () => {
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) globalOverlay.hidden = true;
  });
  window.addEventListener('drop', (e) => {
    e.preventDefault();
    dragDepth = 0;
    globalOverlay.hidden = true;
    if (e.dataTransfer?.files?.length) handleBulkFiles(e.dataTransfer.files);
  });

  document.getElementById('btnOpenImport').addEventListener('click', () => document.getElementById('importDialog').showModal());
  document.getElementById('btnImportPhotos').addEventListener('click', () => document.getElementById('photoInput').click());
  document.getElementById('btnImportGarmin').addEventListener('click', () => document.getElementById('trackInput').click());
  document.getElementById('btnImportPick4x4').addEventListener('click', () => {
    document.getElementById('importDialog').close();
    setPickingMode(true, { category: 'offroad', gear: 'Dacia Duster 4x4 1.5 dCi' });
  });
  document.getElementById('photoInput').addEventListener('change', (e) => { handleBulkFiles(e.target.files); e.target.value = ''; });
  document.getElementById('trackInput').addEventListener('change', (e) => { handleBulkFiles(e.target.files); e.target.value = ''; });

  // ---------- Settings, Privacy Zone & Backup ----------
  function applyPublicPreviewUi(shouldRender = true) {
    const cfg = getPrivacyCfg();
    const btn = document.getElementById('btnPublicPreview');
    const banner = document.getElementById('publicPrivacyBanner');
    const bannerTxt = document.getElementById('publicPrivacyBannerText');
    const tabPlanner = document.getElementById('tabPlanner');

    if (btn) {
      btn.setAttribute('aria-pressed', ui.publicPreview ? 'true' : 'false');
      btn.classList.toggle('btn-warm', ui.publicPreview);
      btn.textContent = ui.publicPreview ? 'Pubblica: ATTIVA' : 'Anteprima Pubblica';
    }
    if (banner) banner.hidden = !ui.publicPreview;
    if (bannerTxt && ui.publicPreview) {
      const hiddenPrivate = state.adventures.filter((a) => a.isPrivate).length;
      const parts = [
        'Anteprima Pubblica attiva',
        cfg.enabled ? `Privacy Zone casa (${Number(cfg.radiusKm).toFixed(1)} km) applicata` : 'Privacy Zone disattiva',
        cfg.hideWishlist ? '"Dove Andare" nascosta' : '"Dove Andare" visibile',
        hiddenPrivate ? `${hiddenPrivate} uscite private nascoste` : 'Uscite private protette',
      ];
      bannerTxt.textContent = parts.join(' · ');
    }
    if (tabPlanner) {
      const hidePlan = ui.publicPreview && cfg.hideWishlist;
      tabPlanner.hidden = hidePlan;
      if (hidePlan && ui.view === 'planner') switchView('map');
    }
    if (shouldRender) renderAll();
  }

  document.getElementById('btnPublicPreview')?.addEventListener('click', () => {
    ui.publicPreview = !ui.publicPreview;
    applyPublicPreviewUi(true);
    showToast(ui.publicPreview
      ? `Anteprima Pubblica attivata (Privacy Zone ${Number(getPrivacyCfg().radiusKm).toFixed(1)} km).`
      : 'Tornato alla vista personale completa.');
  });

  document.getElementById('btnExitPublicPreview')?.addEventListener('click', () => {
    ui.publicPreview = false;
    applyPublicPreviewUi(true);
    showToast('Tornato alla vista personale completa.');
  });

  document.getElementById('btnSettings').addEventListener('click', () => {
    const cfg = getPrivacyCfg();
    document.getElementById('sTitle').value = state.profile.title || '';
    document.getElementById('sSubtitle').value = state.profile.subtitle || '';
    document.getElementById('sSupportUrl').value = state.profile.supportUrl || '';
    const elEn = document.getElementById('sPrivacyEnabled');
    const elRing = document.getElementById('sPrivacyShowRing');
    const elWish = document.getElementById('sPrivacyHideWishlist');
    const elRad = document.getElementById('sPrivacyRadius');
    const elRadVal = document.getElementById('sPrivacyRadiusVal');
    const elLat = document.getElementById('sHomeLat');
    const elLon = document.getElementById('sHomeLon');
    if (elEn) elEn.checked = Boolean(cfg.enabled);
    if (elRing) elRing.checked = Boolean(cfg.showRing);
    if (elWish) elWish.checked = Boolean(cfg.hideWishlist);
    if (elRad) elRad.value = String(cfg.radiusKm);
    if (elRadVal) elRadVal.textContent = `${Number(cfg.radiusKm).toFixed(1)} km`;
    if (elLat) elLat.value = String(cfg.homeLat);
    if (elLon) elLon.value = String(cfg.homeLon);
    document.getElementById('settingsDialog').showModal();
  });

  document.getElementById('sPrivacyRadius')?.addEventListener('input', (e) => {
    const lbl = document.getElementById('sPrivacyRadiusVal');
    if (lbl) lbl.textContent = `${Number(e.target.value).toFixed(1)} km`;
  });

  document.getElementById('btnDetectHome')?.addEventListener('click', () => {
    const det = detectHomeFromAdventures();
    const elLat = document.getElementById('sHomeLat');
    const elLon = document.getElementById('sHomeLon');
    if (elLat) elLat.value = String(det.lat);
    if (elLon) elLon.value = String(det.lon);
    showToast(`Centro casa rilevato dalle tue tracce: ${det.lat.toFixed(4)}°, ${det.lon.toFixed(4)}°`);
  });

  document.getElementById('settingsForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) { e.currentTarget.querySelector(':invalid')?.focus(); return; }
    state.profile = {
      title: document.getElementById('sTitle').value.trim() || 'Diario Viandante',
      subtitle: document.getElementById('sSubtitle').value.trim(),
      supportUrl: document.getElementById('sSupportUrl').value.trim(),
    };
    const prevCfg = getPrivacyCfg();
    const latVal = Number(document.getElementById('sHomeLat')?.value);
    const lonVal = Number(document.getElementById('sHomeLon')?.value);
    state.privacy = {
      enabled: Boolean(document.getElementById('sPrivacyEnabled')?.checked),
      showRing: Boolean(document.getElementById('sPrivacyShowRing')?.checked),
      hideWishlist: Boolean(document.getElementById('sPrivacyHideWishlist')?.checked),
      radiusKm: Math.max(0.5, Math.min(10, Number(document.getElementById('sPrivacyRadius')?.value) || prevCfg.radiusKm)),
      homeLat: Number.isFinite(latVal) ? latVal : prevCfg.homeLat,
      homeLon: Number.isFinite(lonVal) ? lonVal : prevCfg.homeLon,
    };
    persist();
    applyPublicPreviewUi(true);
    document.getElementById('settingsDialog').close();
    showToast('Profilo e Privacy Zone salvati!');
  });

  document.getElementById('btnExportJson').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `diario-viandante-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    showToast('Backup completo JSON scaricato!');
  });

  document.getElementById('btnExportPublicJson')?.addEventListener('click', () => {
    const payload = buildPublicExportPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `diario-viandante-pubblico-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    showToast(`Pacchetto pubblico esportato: ${payload.adventures.length.toLocaleString('it-IT', { useGrouping: 'always' })} uscite (Privacy Zone applicata)!`);
  });

  document.getElementById('btnImportJson').addEventListener('click', () => document.getElementById('importJsonInput').click());
  document.getElementById('importJsonInput').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || !Array.isArray(parsed.adventures)) throw new Error('Formato backup non valido');
      state = {
        datasetId: parsed.datasetId || state.datasetId,
        profile: parsed.profile || state.profile,
        privacy: { ...DEFAULT_PRIVACY, ...(parsed.privacy || state.privacy || {}) },
        adventures: parsed.adventures,
      };
      persist();
      renderAll();
      fitMapToPins();
      document.getElementById('settingsDialog').close();
      showToast(`Ripristinate ${state.adventures.length.toLocaleString('it-IT', { useGrouping: 'always' })} uscite dal backup!`);
    } catch (err) {
      showToast(err.message || 'Errore durante l’importazione');
    }
  });

  const isPreloadedId = (id) => /^(garmin-|note-wish-|wish-|mac-|gmaps-(?!imp-))/.test(String(id || ''));

  document.getElementById('btnReloadGarmin')?.addEventListener('click', () => {
    if (!Array.isArray(window.PRELOADED_ADVENTURES) || !window.PRELOADED_ADVENTURES.length) {
      showToast('Nessuno storico precaricato disponibile.');
      return;
    }
    const customKept = state.adventures.filter((a) => !isPreloadedId(a.id) && !a.isDemo);
    state.adventures = [...customKept, ...structuredClone(window.PRELOADED_ADVENTURES)];
    state.datasetId = window.PRELOADED_DATASET_ID || null;
    persist();
    renderAll();
    document.getElementById('settingsDialog').close();
    showToast(`Ripristinato l’archivio completo (${window.PRELOADED_ADVENTURES.length.toLocaleString('it-IT', { useGrouping: 'always' })} voci tra Garmin, Foto Mac e Note)!`);
  });

  // ---------- 3D Terrain & Replay Modal Wiring ----------
  document.getElementById('btnOpen3d')?.addEventListener('click', () => openReplay3d());

  document.getElementById('replay3dSelect')?.addEventListener('change', (e) => {
    const found = state.adventures.find((a) => a.id === e.target.value);
    if (found) setReplay3dAdventure(found);
  });

  document.getElementById('btn3dPlay')?.addEventListener('click', () => {
    if (!r3d.model) return;
    if (r3d.playing) {
      stopReplay3dLoop();
    } else {
      if (r3d.progress >= 0.99) r3d.progress = 0.02;
      r3d.playing = true;
      r3d.lastTs = 0;
      const btn = document.getElementById('btn3dPlay');
      if (btn) btn.textContent = '⏸ Pausa';
      r3d.rafId = requestAnimationFrame(stepReplay3d);
    }
  });

  document.getElementById('btn3dSpeed')?.addEventListener('click', (e) => {
    const speeds = [1, 2, 4, 0.5];
    const next = speeds[(speeds.indexOf(r3d.speed) + 1) % speeds.length];
    r3d.speed = next;
    e.currentTarget.textContent = `${next}×`;
  });

  document.getElementById('btn3dResetCam')?.addEventListener('click', () => {
    r3d.yaw = -36;
    r3d.pitch = 38;
    r3d.exag = 1.9;
    const pSl = document.getElementById('slider3dPitch');
    const eSl = document.getElementById('slider3dExag');
    if (pSl) pSl.value = '38';
    if (eSl) eSl.value = '1.9';
    drawReplay3dFrame();
  });

  document.getElementById('slider3dProgress')?.addEventListener('input', (e) => {
    stopReplay3dLoop();
    r3d.progress = Math.max(0.01, Math.min(1, Number(e.target.value) / 1000));
    drawReplay3dFrame();
  });

  document.getElementById('slider3dPitch')?.addEventListener('input', (e) => {
    r3d.pitch = Number(e.target.value) || 38;
    drawReplay3dFrame();
  });

  document.getElementById('slider3dExag')?.addEventListener('input', (e) => {
    r3d.exag = Number(e.target.value) || 1.9;
    drawReplay3dFrame();
  });

  document.getElementById('btn3dGoMap')?.addEventListener('click', () => {
    const adv = r3d.adv;
    document.getElementById('replay3dDialog')?.close();
    if (adv) flyToAdventure(adv, false);
  });

  document.getElementById('replay3dDialog')?.addEventListener('close', () => stopReplay3dLoop());

  const replay3dStage = document.getElementById('replay3dStage');
  if (replay3dStage) {
    replay3dStage.addEventListener('pointerdown', (e) => {
      replay3dStage.setPointerCapture(e.pointerId);
      r3d.dragging = true;
      r3d.lastX = e.clientX;
      r3d.lastY = e.clientY;
    });
    replay3dStage.addEventListener('pointermove', (e) => {
      if (!r3d.dragging) return;
      const dx = e.clientX - r3d.lastX;
      const dy = e.clientY - r3d.lastY;
      r3d.lastX = e.clientX;
      r3d.lastY = e.clientY;
      r3d.yaw += dx * 0.55;
      r3d.pitch = Math.max(16, Math.min(72, r3d.pitch + dy * 0.35));
      const pSl = document.getElementById('slider3dPitch');
      if (pSl) pSl.value = String(Math.round(r3d.pitch));
      drawReplay3dFrame();
    });
    const end3dDrag = () => { r3d.dragging = false; };
    replay3dStage.addEventListener('pointerup', end3dDrag);
    replay3dStage.addEventListener('pointercancel', end3dDrag);

    const setR3dVis = (vis) => {
      r3d.visible = vis;
      if (vis && r3d.playing && !r3d.rafId) { r3d.lastTs = 0; r3d.rafId = requestAnimationFrame(stepReplay3d); }
    };
    if ('oncontentvisibilityautostatechange' in replay3dStage) {
      replay3dStage.addEventListener('contentvisibilityautostatechange', (e) => setR3dVis(!e.skipped));
    } else if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        if (entries[0]) setR3dVis(entries[0].isIntersecting);
      }).observe(replay3dStage);
    }
  }

  // ---------- Scrollytelling ("Racconti") Wiring ----------
  const syncStoryModeButtons = () => {
    document.getElementById('btnStoryMode2d')?.setAttribute('aria-pressed', ui.storyMode === '2d' ? 'true' : 'false');
    document.getElementById('btnStoryMode3d')?.setAttribute('aria-pressed', ui.storyMode === '3d' ? 'true' : 'false');
  };
  document.getElementById('btnStoryMode2d')?.addEventListener('click', () => {
    ui.storyMode = '2d';
    syncStoryModeButtons();
    drawStoryStage();
  });
  document.getElementById('btnStoryMode3d')?.addEventListener('click', () => {
    ui.storyMode = '3d';
    syncStoryModeButtons();
    drawStoryStage();
  });
  document.getElementById('btnStoryPrev')?.addEventListener('click', () => activateStoryStep(ui.storyStepIdx - 1, true));
  document.getElementById('btnStoryNext')?.addEventListener('click', () => activateStoryStep(ui.storyStepIdx + 1, true));
  document.getElementById('btnStoryPlay')?.addEventListener('click', () => {
    if (!storyState.activeAdv) return;
    if (storyState.playing) {
      stopStoryReplay();
    } else {
      if (storyState.progress >= 0.99) storyState.progress = 0.02;
      storyState.playing = true;
      storyState.lastTs = 0;
      const btn = document.getElementById('btnStoryPlay');
      if (btn) btn.textContent = '⏸ Pausa';
      storyState.rafId = requestAnimationFrame(stepStoryReplay);
    }
  });
  document.getElementById('btnStoryFlyMain')?.addEventListener('click', () => {
    if (storyState.activeAdv) flyToAdventure(storyState.activeAdv, false);
  });
  document.getElementById('btnStoryOpen3d')?.addEventListener('click', () => {
    if (storyState.activeAdv) openReplay3d(storyState.activeAdv);
  });

  const storyCanvas = document.getElementById('storyCanvas');
  if (storyCanvas) {
    storyCanvas.addEventListener('pointerdown', (e) => {
      if (ui.storyMode !== '3d') return;
      storyCanvas.setPointerCapture(e.pointerId);
      storyState.dragging = true;
      storyState.lastX = e.clientX;
      storyState.lastY = e.clientY;
    });
    storyCanvas.addEventListener('pointermove', (e) => {
      if (!storyState.dragging) return;
      const dx = e.clientX - storyState.lastX;
      const dy = e.clientY - storyState.lastY;
      storyState.lastX = e.clientX;
      storyState.lastY = e.clientY;
      storyState.yaw += dx * 0.55;
      storyState.pitch = Math.max(16, Math.min(72, storyState.pitch + dy * 0.35));
      drawStoryStage();
    });
    const endStoryDrag = () => { storyState.dragging = false; };
    storyCanvas.addEventListener('pointerup', endStoryDrag);
    storyCanvas.addEventListener('pointercancel', endStoryDrag);
  }

  const storyStageCol = document.getElementById('storyStageCol');
  if (storyStageCol) {
    const setStoryVis = (vis) => {
      storyState.visible = vis;
      if (vis && storyState.playing && !storyState.rafId) {
        storyState.lastTs = 0;
        storyState.rafId = requestAnimationFrame(stepStoryReplay);
      }
    };
    if ('oncontentvisibilityautostatechange' in storyStageCol) {
      storyStageCol.addEventListener('contentvisibilityautostatechange', (e) => setStoryVis(!e.skipped));
    } else if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        if (entries[0]) setStoryVis(entries[0].isIntersecting);
      }).observe(storyStageCol);
    }
  }

  window.addEventListener('resize', () => {
    if (ui.view === 'stories') drawStoryStage();
    if (document.getElementById('replay3dDialog')?.open) drawReplay3dFrame();
  });

  // ---------- Native Switch Fallback, Dialog Light-Dismiss & Accessible Validation Sync ----------
  if (!('switch' in HTMLInputElement.prototype)) {
    document.querySelectorAll('input[type="checkbox"][switch]').forEach((el) => {
      el.classList.add('switch-fallback');
      el.setAttribute('role', 'switch');
    });
  }

  document.querySelectorAll('dialog.app-dialog').forEach((dialog) => {
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
          dialog.close();
        }
      });
    }
  });

  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => document.getElementById(btn.dataset.closeDialog)?.close());
  });

  (() => {
    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.className = 'visually-hidden';
    document.body.append(announcer);
    const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
    const dirty = new WeakSet();

    const syncControl = (el, announce = false) => {
      if (!el.matches?.('input,select,textarea') || !el.willValidate) return;
      const isInvalid = supportsUserInvalid ? el.matches(':user-invalid') : (dirty.has(el) && !el.validity.valid);
      if (!supportsUserInvalid) el.classList.toggle('user-invalid-fallback', isInvalid);
      el.setAttribute('aria-invalid', isInvalid ? 'true' : 'false');
      const errId = el.dataset.error;
      if (errId) {
        const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((i) => i && i !== errId);
        if (isInvalid) ids.push(errId);
        if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
        else el.removeAttribute('aria-describedby');
        if (isInvalid && announce) {
          const msgNode = document.getElementById(errId);
          if (msgNode) announcer.textContent = msgNode.textContent.trim();
        }
      }
    };

    document.querySelectorAll('input,select,textarea').forEach((el) => el.setAttribute('aria-invalid', 'false'));
    document.addEventListener('blur', (e) => { dirty.add(e.target); syncControl(e.target, true); }, true);
    document.addEventListener('input', (e) => syncControl(e.target, false));
    document.addEventListener('invalid', (e) => { dirty.add(e.target); syncControl(e.target, false); }, true);
  })();

  // ---------- View Tabs & Filters ----------
  function switchView(name) {
    if (ui.view === 'stories' && name !== 'stories') stopStoryReplay();
    ui.view = name;
    document.querySelectorAll('.nav-tab').forEach((tab) => {
      tab.setAttribute('aria-selected', tab.dataset.view === name ? 'true' : 'false');
    });
    document.getElementById('viewMap').hidden = name !== 'map';
    const diaryEl = document.getElementById('viewDiary');
    if (diaryEl) diaryEl.hidden = name !== 'diary';
    const storiesEl = document.getElementById('viewStories');
    if (storiesEl) storiesEl.hidden = name !== 'stories';
    const peaksEl = document.getElementById('viewPeaks');
    if (peaksEl) peaksEl.hidden = name !== 'peaks';
    document.getElementById('viewPlanner').hidden = name !== 'planner';
    document.getElementById('viewStats').hidden = name !== 'stats';
    if (name === 'map') {
      requestMapDraw();
      if (ui.mapLayer === 'maplibre3d' && mlMap) mlMap.resize();
    }
    if (name === 'diary') renderDiary();
    if (name === 'stories') renderStories();
    if (name === 'peaks') renderPeaks();
    if (name === 'planner') renderPlanner();
    if (name === 'stats') renderStats();
  }

  document.querySelectorAll('.nav-tab').forEach((tab) => {
    tab.addEventListener('click', () => switchView(tab.dataset.view));
  });

  document.querySelectorAll('[data-peaks-group]').forEach((chip) => {
    chip.addEventListener('click', () => {
      ui.peaksGroup = chip.dataset.peaksGroup;
      document.querySelectorAll('[data-peaks-group]').forEach((c) => c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'));
      renderPeaks();
    });
  });

  document.getElementById('chipPeaksGpxOnly')?.addEventListener('click', (e) => {
    ui.peaksGpxOnly = !ui.peaksGpxOnly;
    e.currentTarget.setAttribute('aria-pressed', ui.peaksGpxOnly ? 'true' : 'false');
    renderPeaks();
  });

  document.getElementById('peaksSearch')?.addEventListener('input', (e) => {
    ui.peaksSearch = e.target.value;
    renderPeaks();
  });

  document.getElementById('btnWriteDiary')?.addEventListener('click', () => {
    openEditor(null, { status: 'done', category: 'offroad', gear: 'Dacia Duster 4x4 1.5 dCi', isDiary: true, focusTitle: true });
  });

  document.querySelectorAll('[data-diary-mode]').forEach((chip) => {
    chip.addEventListener('click', () => {
      ui.diaryMode = chip.dataset.diaryMode;
      ui.diaryLimit = 30;
      document.querySelectorAll('[data-diary-mode]').forEach((c) => c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'));
      renderDiary();
    });
  });

  document.getElementById('diaryCatFilter')?.addEventListener('change', (e) => {
    ui.diaryCat = e.target.value;
    ui.diaryLimit = 30;
    renderDiary();
  });

  document.getElementById('diaryYearFilter')?.addEventListener('change', (e) => {
    ui.diaryYear = e.target.value;
    ui.diaryLimit = 30;
    renderDiary();
  });

  document.getElementById('diarySearch')?.addEventListener('input', (e) => {
    ui.diarySearch = e.target.value;
    ui.diaryLimit = 30;
    renderDiary();
  });

  document.querySelectorAll('[data-status]').forEach((chip) => {
    chip.addEventListener('click', () => {
      ui.statusFilter = chip.dataset.status; ui.listLimit = 60;
      document.querySelectorAll('[data-status]').forEach((c) => c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'));
      renderList(); requestMapDraw();
    });
  });

  document.querySelectorAll('[data-cat]').forEach((chip) => {
    chip.addEventListener('click', () => {
      ui.catFilter = chip.dataset.cat; ui.listLimit = 60;
      document.querySelectorAll('[data-cat]').forEach((c) => c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'));
      renderList(); requestMapDraw();
    });
  });

  const toggleTracksOnly = () => {
    ui.tracksOnly = !ui.tracksOnly;
    ui.listLimit = 60;
    document.getElementById('chipTracksOnly')?.setAttribute('aria-pressed', ui.tracksOnly ? 'true' : 'false');
    renderHero();
    renderList();
    requestMapDraw();
  };
  document.getElementById('chipTracksOnly')?.addEventListener('click', toggleTracksOnly);
  document.getElementById('btnHeroGpsOnly')?.addEventListener('click', toggleTracksOnly);

  document.querySelectorAll('[data-region]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setMapPreset(btn.dataset.region);
      mapStage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  document.getElementById('searchInput').addEventListener('input', (e) => {
    ui.search = e.target.value; ui.listLimit = 60;
    renderList(); requestMapDraw();
  });

  document.getElementById('sortSelect').addEventListener('change', (e) => {
    ui.sort = e.target.value; ui.listLimit = 60;
    renderList();
  });

  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => setMapPreset(btn.dataset.preset));
  });

  document.getElementById('btnZoomIn').addEventListener('click', () => {
    if (ui.mapLayer === 'maplibre3d' && mlMap) { mlMap.zoomIn(); return; }
    zoomAroundPoint(0.8, (canvas.clientWidth || 800) / 2, (canvas.clientHeight || 480) / 2);
  });
  document.getElementById('btnZoomOut').addEventListener('click', () => {
    if (ui.mapLayer === 'maplibre3d' && mlMap) { mlMap.zoomOut(); return; }
    zoomAroundPoint(-0.8, (canvas.clientWidth || 800) / 2, (canvas.clientHeight || 480) / 2);
  });

  const layerSelect = document.getElementById('mapLayerSelect');
  if (layerSelect) {
    if (!ALLOW_LIVE_TILES) {
      layerSelect.hidden = true;
    } else {
      layerSelect.addEventListener('change', async () => {
        const nextLayer = layerSelect.value;
        const mlStage = document.getElementById('maplibreStage');
        if (nextLayer === 'maplibre3d') {
          ui.mapLayer = 'maplibre3d';
          const ok = await enableMapLibre3D();
          if (ok) {
            tileCredit.textContent = 'MapLibre GL 3D · OpenFreeMap Liberty + AWS Terrarium DEM (0 chiavi API)';
          } else {
            ui.mapLayer = 'vector';
            layerSelect.value = 'vector';
            if (mlStage) mlStage.hidden = true;
            tileCredit.textContent = 'Cartografia vettoriale Natural Earth (100% offline)';
            requestMapDraw();
          }
          return;
        }
        ui.mapLayer = nextLayer;
        if (mlStage) mlStage.hidden = true;
        tileCredit.textContent =
          ui.mapLayer === 'topo'
            ? 'Map data © OpenStreetMap contributors · Style: OpenTopoMap (CC-BY-SA)'
            : ui.mapLayer === 'osm'
              ? 'Map data © OpenStreetMap contributors'
              : 'Cartografia vettoriale Natural Earth (100% offline)';
        requestMapDraw();
      });
    }
  }

  document.getElementById('btnAddNew').addEventListener('click', () => openEditor(null, { status: 'done' }));
  document.getElementById('btnAddWishlist').addEventListener('click', () => openEditor(null, { status: 'wishlist' }));
  document.getElementById('btnPickOnMap').addEventListener('click', () => setPickingMode(true, { category: 'offroad', gear: 'Dacia Duster 4x4 1.5 dCi' }));
  document.getElementById('btnHeroPick4x4').addEventListener('click', () => setPickingMode(true, { category: 'offroad', gear: 'Dacia Duster 4x4 1.5 dCi' }));
  document.getElementById('btnCancelPick').addEventListener('click', () => setPickingMode(false));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ui.pickingMode) setPickingMode(false);
  });

  // Theme toggle
  const themeBtn = document.getElementById('btnThemeToggle');
  if (themeBtn) {
    const savedTheme = localStorage.getItem('orizzonti_theme');
    const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = savedTheme || (prefersDark ? 'dark' : 'light');
    themeBtn.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      localStorage.setItem('orizzonti_theme', next);
      requestMapDraw();
      if (ui.view === 'stories') drawStoryStage();
      if (document.getElementById('replay3dDialog')?.open) drawReplay3dFrame();
    });
  }

  function renderYearFilter() {
    const sel = document.getElementById('yearFilter');
    if (!sel) return;
    const years = [...new Set(state.adventures.map((a) => (a.date || '').slice(0, 4)).filter((y) => /^\d{4}$/.test(y)))].toSorted((a, b) => b.localeCompare(a));
    sel.replaceChildren(new Option('Tutti gli anni', 'all'), ...years.map((y) => new Option(y, y)));
    sel.value = years.includes(ui.yearFilter) ? ui.yearFilter : 'all';
    ui.yearFilter = sel.value;
  }

  document.getElementById('yearFilter')?.addEventListener('change', (e) => {
    ui.yearFilter = e.target.value; ui.listLimit = 60;
    renderList(); requestMapDraw();
  });

  function persist() {
    saveStateToStorage(state);
  }

  function renderAll() {
    applyPublicPreviewUi(false);
    renderProfile();
    renderHero();
    renderHighlights();
    renderYearFilter();
    renderDiaryYearFilter();
    renderList();
    renderDiary();
    if (ui.view === 'stories') renderStories();
    renderPeaks();
    renderPlanner();
    renderStats();
    requestMapDraw();
  }

  // ---------- Bootstrap ----------
  (async () => {
    const saved = await loadStateFromStorage();
    const preloaded = Array.isArray(window.PRELOADED_ADVENTURES) && window.PRELOADED_ADVENTURES.length
      ? window.PRELOADED_ADVENTURES
      : null;
    const datasetId = window.PRELOADED_DATASET_ID || null;

    if (preloaded && (!saved || saved.datasetId !== datasetId)) {
      const customKept = (saved?.adventures || []).filter((a) => !a.isDemo && !isPreloadedId(a.id));
      const seen = new Set(customKept.map((a) => a.id));
      state = {
        datasetId,
        profile: { ...state.profile, ...(saved?.profile || {}) },
        privacy: { ...DEFAULT_PRIVACY, ...(saved?.privacy || {}) },
        adventures: [...customKept, ...preloaded.filter((a) => !seen.has(a.id))],
      };
      persist();
    } else if (saved) {
      state = {
        datasetId: saved.datasetId || null,
        profile: { ...state.profile, ...(saved.profile || {}) },
        privacy: { ...DEFAULT_PRIVACY, ...(saved.privacy || {}) },
        adventures: saved.adventures,
      };
    } else {
      state.adventures = makeDemoAdventures();
    }
    syncStoryModeButtons();
    renderAll();
    setMapPreset('italy');
  })();
})();
