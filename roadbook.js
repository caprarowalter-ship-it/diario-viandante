(() => {
  'use strict';

  const STORAGE_KEY = 'dv_roadbooks_v1';
  const SCHEME_KEY = 'dv_roadbook_scheme';
  const WORLD = Array.isArray(window.WORLD_ATLAS_DATA) ? window.WORLD_ATLAS_DATA : [];

  const SURFACE_META = {
    road: { label: 'Asfalto / Panoramica', cls: '', color: '#1d4b3a' },
    offroad: { label: 'Sterrato / 4x4', cls: 'badge-offroad', color: '#c45b28' },
    ferry: { label: 'Traghetto + Strada', cls: 'badge-ferry', color: '#24648c' },
    trek: { label: 'Trekking / Sosta', cls: 'badge-trek', color: '#216e45' },
  };

  const STATUS_META = {
    planned: { label: 'Da pianificare', cls: '' },
    booked: { label: 'Prenotato', cls: 'badge-status-booked' },
    done: { label: 'Completata', cls: 'badge-status-done' },
  };

  function makeDefaultRoadbooks() {
    return [
      {
        id: 'rb-norvegia-4x4',
        name: 'Norvegia 4x4 — Fiordi, Preikestolen & Strada Atlantica',
        subtitle: '16 giorni in Dacia Duster 4x4 1.5 dCi dal Centro Italia ai fiordi norvegesi: Preikestolen, Trolltunga, Bergen, Aurlandsfjellet, Sognefjellet, sterrati alpini (Gamle Strynefjellsvegen, Aursjøvegen, Peer Gynt Vegen), Geiranger, Trollstigen e Atlanterhavsveien.',
        season: 'Luglio – Agosto',
        startDate: '',
        vehicle: 'Dacia Duster 4x4 1.5 dCi (280k km)',
        consumptionL100: 6.5,
        fuelPriceEur: 1.92,
        foodPerDayEur: 35,
        crew: 1,
        stages: [
          {
            id: 'nor-01', day: 1, date: '', title: 'Italia → Passo del Brennero → Baviera',
            from: 'Cassino / Lazio', to: 'Area Monaco / Rosenheim (DE)',
            lat: 47.8561, lon: 12.1289, km: 880, hours: '9h 20m',
            surface: 'road', status: 'planned', tollEur: 68, stayEur: 15,
            sleep: 'Area sosta / Campeggio Baviera sud (es. Chiemsee o Rosenheim)',
            notes: 'Tappa di trasferimento autostradale. Vignetta Austria 10 gg (~12 €) + pedaggio Brennero (~12 €). Fai rifornimento in Austria (gasolio più conveniente rispetto all’Italia e alla Germania).',
          },
          {
            id: 'nor-02', day: 2, date: '', title: 'Baviera → Amburgo → Flensburg (Confine Danimarca)',
            from: 'Baviera', to: 'Flensburg / Padborg (DE–DK)',
            lat: 54.7937, lon: 9.4469, km: 820, hours: '8h 30m',
            surface: 'road', status: 'planned', tollEur: 0, stayEur: 20,
            sleep: 'Area camper Flensburg o sosta libera subito oltre confine danese (app Park4Night)',
            notes: 'Autobahn tedesca gratuita. Pieno gasolio prima di entrare in Danimarca. Controlla livelli olio e pressione gomme A/T dopo i primi 1.700 km.',
          },
          {
            id: 'nor-03', day: 3, date: '', title: 'Flensburg → Hirtshals → Traghetto → Kristiansand',
            from: 'Flensburg', to: 'Kristiansand (Norvegia)',
            lat: 58.1599, lon: 8.0182, km: 395, hours: '4h 15m + 2h 15m nave',
            surface: 'ferry', status: 'planned', tollEur: 135, stayEur: 0,
            sleep: 'Bivacco libero Allemannsretten a 25 km a nord di Kristiansand',
            notes: 'Traghetto veloce Fjord Line o Color Line Hirtshals → Kristiansand (prenotare con 1-2 mesi d’anticipo!). Arrivo in Norvegia: targa già registrata su Epass24 / AutoPASS.',
          },
          {
            id: 'nor-04', day: 4, date: '', title: 'Kristiansand → Lysebotn (27 tornanti) → Preikestolen',
            from: 'Kristiansand', to: 'Preikestolen Basecamp (604 m)',
            lat: 58.9864, lon: 6.1904, km: 255, hours: '4h 30m',
            surface: 'offroad', status: 'planned', tollEur: 28, stayEur: 0,
            sleep: 'Bivacco libero o Preikestolen Camping (parcheggio Basecamp ~25 €)',
            notes: 'Passaggio sulla spettacolare Suleskardvegen (strada d’alta quota tra laghi e granito) + discesa opzionale a Lysebotn (27 tornanti). Trekking al Preikestolen (8 km A/R, 2h30) al tramonto o all’alba per evitare la folla.',
          },
          {
            id: 'nor-05', day: 5, date: '', title: 'Preikestolen → Ryfylke (Rv13) → Låtefossen → Odda',
            from: 'Preikestolen', to: 'Odda (Hardangerfjord)',
            lat: 60.0691, lon: 6.5456, km: 215, hours: '4h 20m',
            surface: 'ferry', status: 'planned', tollEur: 22, stayEur: 25,
            sleep: 'Odda Camping o area sosta verso Tyssedal / Skjeggedal',
            notes: 'National Scenic Route Ryfylke (Rv13) + breve traghetto interno Hjelmeland–Nesvik (FerryPay automatico). Sosta alle cascate gemelle di Låtefossen. Fai spesa a Odda per il trekking del giorno dopo.',
          },
          {
            id: 'nor-06', day: 6, date: '', title: 'Odda · Grande Trekking al Trolltunga (1.180 m)',
            from: 'Skjeggedal / Tyssedal', to: 'Trolltunga & rientro Odda',
            lat: 60.1242, lon: 6.7400, km: 28, hours: '8–10h trekking (0 guida)',
            surface: 'trek', status: 'planned', tollEur: 45, stayEur: 25,
            sleep: 'Pernotto in zona Odda / Tyssedal (o tenda in quota vicino Trolltunga)',
            notes: '28 km A/R, D+ 800 m (20 km se prenoti parcheggio P3 Mågelitopp con largo anticipo). Partenza presto (6:30), guscio antivento e lampada frontale.',
          },
          {
            id: 'nor-07', day: 7, date: '', title: 'Odda → Hardangerfjord → Steinsdalsfossen → Bergen',
            from: 'Odda', to: 'Bergen (Bryggen)',
            lat: 60.3913, lon: 5.3221, km: 155, hours: '2h 50m',
            surface: 'road', status: 'planned', tollEur: 18, stayEur: 25,
            sleep: 'Bergen Camping Park o sosta periferica collegata con tram Bybanen',
            notes: 'Attraversamento del ponte Hardangerbrua, cascata Steinsdalsfossen (ci si passa dietro a piedi). Pomeriggio a Bergen: molo storico Bryggen, mercato del pesce e funicolare Fløibanen.',
          },
          {
            id: 'nor-08', day: 8, date: '', title: 'Bergen → Flåm → Aurlandsfjellet (Snow Road) → Lærdal',
            from: 'Bergen', to: 'Lærdal (Sognefjord)',
            lat: 61.0977, lon: 7.4810, km: 220, hours: '4h 15m',
            surface: 'road', status: 'planned', tollEur: 12, stayEur: 0,
            sleep: 'Bivacco libero Allemannsretten sull’altopiano di Aurlandsfjellet o riva fiordo',
            notes: 'NON prendere il tunnel di Lærdal (24,5 km): sali sopra lungo la Fv243 Aurlandsfjellet ("Strada della Neve", 1.306 m) con sosta al belvedere sospeso di Stegastein! Visita alla chiesa in legno di Borgund.',
          },
          {
            id: 'nor-09', day: 9, date: '', title: 'Lærdal → Sognefjellet (1.434 m) → Nigardsbreen → Lom',
            from: 'Lærdal', to: 'Lom (Parco Jotunheimen)',
            lat: 61.8380, lon: 8.5681, km: 235, hours: '4h 40m',
            surface: 'ferry', status: 'planned', tollEur: 22, stayEur: 0,
            sleep: 'Bivacco libero nel Parco Nazionale Jotunheimen (oltre 150 m da baite)',
            notes: 'Traghetto Mannheller–Fodnes. Deviazione al ghiacciaio blu Nigardsbreen (Jostedalsbreen), poi tutta la Fv55 Sognefjellet — il passo stradale più alto del Nord Europa (1.434 m) tra ghiacciai e laghi alpini.',
          },
          {
            id: 'nor-10', day: 10, date: '', title: 'Lom → Gamle Strynefjellsvegen (4x4) → Dalsnibba → Geiranger',
            from: 'Lom', to: 'Geirangerfjord',
            lat: 62.1008, lon: 7.2059, km: 145, hours: '3h 40m',
            surface: 'offroad', status: 'planned', tollEur: 32, stayEur: 25,
            sleep: 'Geiranger Camping o spiazzo panoramico sopra il fiordo',
            notes: 'PERLA DUSTER 4x4: imbocca la Fv258 Gamle Strynefjellsvegen (27 km di storica strada sterrata del 1894 tra nevai estivi). Poi salita al belvedere Geiranger Skywalk Dalsnibba (1.476 m, pedaggio ~30 €) e discesa a Geiranger.',
          },
          {
            id: 'nor-11', day: 11, date: '', title: 'Geiranger → Ørnevegen → Trollstigen → Åndalsnes',
            from: 'Geiranger', to: 'Åndalsnes (Romsdalen)',
            lat: 62.5675, lon: 7.6871, km: 95, hours: '2h 45m',
            surface: 'ferry', status: 'planned', tollEur: 18, stayEur: 0,
            sleep: 'Bivacco libero nella valle Romsdalen sotto la parete Trollveggen',
            notes: '11 tornanti della Strada delle Aquile (Ørnevegen), traghetto Eidsdal–Linge, poi gli 11 tornanti mitici della Trollstigen (verifica apertura stagionale su vegvesen.no prima di salire!). Sosta sotto la parete verticale Trollveggen.',
          },
          {
            id: 'nor-12', day: 12, date: '', title: 'Åndalsnes → Molde → Atlanterhavsveien → Kristiansund',
            from: 'Åndalsnes', to: 'Atlanterhavsveien / Averøy',
            lat: 63.0169, lon: 7.3490, km: 155, hours: '3h 15m',
            surface: 'ferry', status: 'planned', tollEur: 25, stayEur: 0,
            sleep: 'Area panoramica sull’oceano presso Eldhusøya / Averøy',
            notes: 'Traghetto Åfarnes–Sølsnes, poi tutta la celebre Strada Atlantica (Atlanterhavsveien) con il ponte curvo Storseisundet sospeso sull’Atlantico. Tramonto sull’oceano (luce fino alle 23:00 in luglio!).',
          },
          {
            id: 'nor-13', day: 13, date: '', title: 'Kristiansund → Aursjøvegen (70 km 4x4!) → Dovrefjell',
            from: 'Averøy / Sunndalsøra', to: 'Dovrefjell / Hjerkinn',
            lat: 62.2165, lon: 9.5416, km: 235, hours: '5h 15m',
            surface: 'offroad', status: 'planned', tollEur: 15, stayEur: 0,
            sleep: 'Bivacco libero sull’altopiano di Dovrefjell (zona Kongsvoll / Snøheim)',
            notes: 'CAPOLAVORO OFF-ROAD NORVEGESE: pista sterrata a pedaggio Aursjøvegen (ca. 70 km gravel tra canyon, cascata Mardalsfossen e tunnel scavati nella roccia — ideale per la Duster 4x4!). A Dovrefjell safari fotografico ai buoi muschiati.',
          },
          {
            id: 'nor-14', day: 14, date: '', title: 'Dovrefjell → Peer Gynt Vegen (sterrata) → Larvik (Traghetto)',
            from: 'Dovrefjell', to: 'Larvik / Traghetto Hirtshals',
            lat: 59.0533, lon: 10.0352, km: 435, hours: '6h 30m + 3h 45m nave',
            surface: 'ferry', status: 'planned', tollEur: 145, stayEur: 0,
            sleep: 'Sosta dopo lo sbarco in Danimarca (Hirtshals) o traghetto serale',
            notes: 'Ultima pista sterrata panoramica Peer Gynt Vegen (60 km su altipiano con vista su Rondane e Jotunheimen, pedaggio ~12 €), poi trasferimento verso sud evitando il centro di Oslo fino all’imbarco Color Line Larvik → Hirtshals.',
          },
          {
            id: 'nor-15', day: 15, date: '', title: 'Hirtshals (Danimarca) → Germania centro-sud',
            from: 'Hirtshals (DK)', to: 'Norimberga / Baviera (DE)',
            lat: 49.4521, lon: 11.0767, km: 960, hours: '9h 40m',
            surface: 'road', status: 'planned', tollEur: 0, stayEur: 15,
            sleep: 'Area sosta autostradale / campeggio Baviera',
            notes: 'Lunga tappa di rientro attraverso Jutland e Germania su Autobahn gratuita. Gestisci le soste ogni 2h30.',
          },
          {
            id: 'nor-16', day: 16, date: '', title: 'Baviera → Brennero → Rientro a Cassino',
            from: 'Baviera (DE)', to: 'Cassino / Lazio',
            lat: 41.4900, lon: 13.8300, km: 950, hours: '9h 30m',
            surface: 'road', status: 'planned', tollEur: 65, stayEur: 0,
            sleep: 'Casa — fine spedizione!',
            notes: 'Rientro dal Passo del Brennero fino a casa (~6.200–6.400 km totali). Ricorda di esportare le tracce GPS e le foto migliori per aggiungerle a Diario Viandante!',
          },
        ],
        checklist: [
          { id: 'c1', cat: 'Dacia Duster 4x4 & Meccanica', text: 'Tagliando pre-partenza (olio motore, filtri gasolio/aria, pastiglie freno)', done: false },
          { id: 'c2', cat: 'Dacia Duster 4x4 & Meccanica', text: 'Controllo gomme A/T + ruota di scorta vera + kit riparazione forature & compressore 12V', done: false },
          { id: 'c3', cat: 'Dacia Duster 4x4 & Meccanica', text: 'Cinghia di traino (strops), grilli, cavi avviamento e fusibili/lampadine di scorta', done: false },
          { id: 'c4', cat: 'Dacia Duster 4x4 & Meccanica', text: 'Tanica gasolio emergenza 10L (vuota sul traghetto!) + olio motore 1L', done: false },
          { id: 'c5', cat: 'Dacia Duster 4x4 & Meccanica', text: 'Controllo giunto 4x4 / piastra paramotore e fissaggio bagagli nel baule', done: false },
          { id: 'c6', cat: 'Campeggio & Bivacco (Allemannsretten)', text: 'Tenda 3-4 stagioni impermeabile (pioggia & vento fiordi) + sacco a pelo 0°C', done: false },
          { id: 'c7', cat: 'Campeggio & Bivacco (Allemannsretten)', text: 'Fornello a gas/benzina, bombole (o adattatore), pentolino, moka, tanica acqua 15L', done: false },
          { id: 'c8', cat: 'Campeggio & Bivacco (Allemannsretten)', text: 'Tendalino / doccia da campo Duster + mascherina occhi (sole fino a mezzanotte!)', done: false },
          { id: 'c9', cat: 'Campeggio & Bivacco (Allemannsretten)', text: 'Power station / inverter 12V per caricare telefono, drone, reflex e orologio Garmin', done: false },
          { id: 'c10', cat: 'Documenti, AutoPASS & Traghetti', text: 'Registrazione targa su Epass24 / AutoPASS + FerryPay per pedaggi e traghetti automatici', done: false },
          { id: 'c11', cat: 'Documenti, AutoPASS & Traghetti', text: 'Prenotazione traghetto Hirtshals ↔ Kristiansand / Larvik (andata e ritorno)', done: false },
          { id: 'c12', cat: 'Documenti, AutoPASS & Traghetti', text: 'Vignetta Austria 10 giorni (ASFINAG digitale) + Carta Verde assicurazione', done: false },
          { id: 'c13', cat: 'Documenti, AutoPASS & Traghetti', text: 'Carta d’identità/Passaporto, Tessera Sanitaria TEAM, 2 carte di credito/debito senza commissioni NOK', done: false },
          { id: 'c14', cat: 'Documenti, AutoPASS & Traghetti', text: 'Mappe offline scaricate (OsmAnd / Google Maps / Park4Night + GPX di questo Roadbook)', done: false },
          { id: 'c15', cat: 'Trekking, Foto & Sicurezza', text: 'Scarponi impermeabili, guscio Gore-Tex, piumino leggero, guanti e berretto (anche ad agosto!)', done: false },
          { id: 'c16', cat: 'Trekking, Foto & Sicurezza', text: 'Bastoncini trekking (fondamentali per Trolltunga 28 km) + frontale', done: false },
          { id: 'c17', cat: 'Trekking, Foto & Sicurezza', text: 'Kit pronto soccorso, coperta termica, spray antizanzare/moscerini del nord', done: false },
          { id: 'c18', cat: 'Trekking, Foto & Sicurezza', text: 'Orologio Garmin carico + cavo ricarica + reflex / drone / schede SD vuote', done: false },
        ],
      },
      {
        id: 'rb-alpi-ovest-4x4',
        name: 'Alpi Occidentali 4x4 — Sommeiller, Jafferau & Assietta',
        subtitle: '4 giorni di alte piste militari sterrate in Piemonte (le grandi classiche rimaste nella tua lista Dove Andare): Colle del Sommeiller 3.009 m, Galleria dei Saraceni, Forte Jafferau e Strada dell’Assietta.',
        season: 'Luglio – Settembre',
        startDate: '',
        vehicle: 'Dacia Duster 4x4 1.5 dCi',
        consumptionL100: 7.4,
        fuelPriceEur: 1.78,
        foodPerDayEur: 30,
        crew: 1,
        stages: [
          {
            id: 'alp-01', day: 1, date: '', title: 'Trasferimento → Bardonecchia & Rifugio Scarfiotti',
            from: 'Cassino / Torino', to: 'Rochemolles / Rif. Scarfiotti (2.165 m)',
            lat: 45.1095, lon: 6.7942, km: 720, hours: '7h 30m',
            surface: 'offroad', status: 'planned', tollEur: 58, stayEur: 10,
            sleep: 'Bivacco/tenda presso Rifugio Scarfiotti (2.165 m)',
            notes: 'Fai il pieno a Bardonecchia. Risali la sterrata della Valle di Rochemolles fino al Rifugio Scarfiotti per essere già in quota all’alba.',
          },
          {
            id: 'alp-02', day: 2, date: '', title: 'Colle del Sommeiller (3.009 m) — Tetto d’Europa 4x4',
            from: 'Rif. Scarfiotti', to: 'Colle del Sommeiller (3.009 m)',
            lat: 45.1282, lon: 6.8260, km: 45, hours: '3h 30m off-road',
            surface: 'offroad', status: 'planned', tollEur: 8, stayEur: 0,
            sleep: 'Bivacco / Campeggio zona Bardonecchia / Oulx',
            notes: 'Verifica giorni di apertura a pagamento (~8 €, chiuso il giovedì in alta stagione). Inserisci 4WD Lock sui tornanti ghiaiosi finali; pressione gomme 1.8–2.0 bar.',
          },
          {
            id: 'alp-03', day: 3, date: '', title: 'Galleria dei Saraceni → Forte Jafferau (2.801 m) → Valle Argentera',
            from: 'Bardonecchia / Savoulx', to: 'Forte Jafferau → Valle Argentera',
            lat: 45.0908, lon: 6.7625, km: 95, hours: '5h 30m off-road',
            surface: 'offroad', status: 'planned', tollEur: 0, stayEur: 15,
            sleep: 'Area sosta Valle Argentera (Cesana Torinese)',
            notes: 'Salita al Forte Jafferau (verifica apertura Galleria dei Saraceni o sali da Gleise/Föens; mercoledì e sabato aperti ai motori in estate). Discesa verso Sauze di Cesana e notte in Valle Argentera.',
          },
          {
            id: 'alp-04', day: 4, date: '', title: 'Colle Basset → Strada dell’Assietta (36 km in cresta) → Colle Finestre',
            from: 'Sestriere / Colle Basset', to: 'Colle delle Finestre (2.178 m)',
            lat: 45.0680, lon: 6.9580, km: 75, hours: '4h 30m off-road',
            surface: 'offroad', status: 'planned', tollEur: 0, stayEur: 0,
            sleep: 'Rientro o pernotto Val Chisone',
            notes: 'Tutta la Strada dell’Assietta sopra i 2.000 m (attento ai giorni di chiusura motori: mercoledì e sabato in lug–ago!). Chiusura epica scendendo i 33 tornanti sterrati del Colle delle Finestre.',
          },
        ],
        checklist: [
          { id: 'ac1', cat: 'Dacia Duster 4x4 & Meccanica', text: 'Verifica calendario aperture motori (Sommeiller / Jafferau / Assietta)', done: false },
          { id: 'ac2', cat: 'Dacia Duster 4x4 & Meccanica', text: 'Compressore 12V + manometro per sgonfiare gomme su pietraia', done: false },
          { id: 'ac3', cat: 'Campeggio & Bivacco (Allemannsretten)', text: 'Sacco a pelo caldo (a 2.100 m di notte si scende vicino a 0°C)', done: false },
          { id: 'ac4', cat: 'Trekking, Foto & Sicurezza', text: 'Traccia GPX esportata su OsmAnd + radio PMR/frontale per Galleria Saraceni', done: false },
        ],
      },
    ];
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.roadbooks) && parsed.roadbooks.length) {
          return parsed;
        }
      }
    } catch { /* fallback to defaults */ }
    const defaults = makeDefaultRoadbooks();
    return { activeId: defaults[0].id, roadbooks: defaults };
  }

  let appState = loadState();
  const ui = {
    tab: 'stages',
    filter: 'all',
    selectedStageId: null,
    pickingMap: false,
    mapLayer: 'vector',
  };

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch { /* quota */ }
  }

  function getActiveRb() {
    let rb = appState.roadbooks.find((r) => r.id === appState.activeId);
    if (!rb) {
      rb = appState.roadbooks[0];
      appState.activeId = rb.id;
    }
    return rb;
  }

  // ---------- Toast ----------
  let toastTimer;
  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 3800);
  }

  // ---------- Theme Toggle (Modern Web Guidance two-state system-reverting pattern) ----------
  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  const sysDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function getRenderedScheme() {
    const stored = (() => { try { return localStorage.getItem(SCHEME_KEY); } catch { return null; } })();
    if (stored === 'light' || stored === 'dark') return stored;
    return sysDarkQuery.matches ? 'dark' : 'light';
  }

  document.getElementById('btnThemeToggle')?.addEventListener('click', () => {
    const current = getRenderedScheme();
    const target = current === 'dark' ? 'light' : 'dark';
    const sysScheme = sysDarkQuery.matches ? 'dark' : 'light';
    if (target === sysScheme) {
      try { localStorage.removeItem(SCHEME_KEY); } catch {}
      metaScheme.content = 'light dark';
    } else {
      try { localStorage.setItem(SCHEME_KEY, target); } catch {}
      metaScheme.content = target;
    }
    requestMapDraw();
  });

  window.addEventListener('storage', (e) => {
    if (e.key === SCHEME_KEY) {
      metaScheme.content = (e.newValue === 'light' || e.newValue === 'dark') ? e.newValue : 'light dark';
      requestMapDraw();
    }
  });

  // ---------- Geo & Map Engine ----------
  const mapStageEl = document.getElementById('rbMapStage');
  const canvas = document.getElementById('rbCanvas');
  const ctx = canvas.getContext('2d');
  const tooltipEl = document.getElementById('rbMapTooltip');
  const coordsEl = document.getElementById('rbCoordsReadout');
  const tileCreditEl = document.getElementById('rbTileCredit');

  const view = {
    lat: 56.5, lon: 10.5, zoom: 4.1,
    dragging: false, moved: false, lastX: 0, lastY: 0,
    hoveredId: null,
  };
  let screenPins = [];
  const tileCache = new Map();

  const clampLat = (la) => Math.max(-85, Math.min(85, la));
  const lonToNormX = (lo) => (lo + 180) / 360;
  const latToNormY = (la) => {
    const r = (clampLat(la) * Math.PI) / 180;
    return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2;
  };
  const normXToLon = (nx) => nx * 360 - 180;
  const normYToLat = (ny) => (Math.atan(Math.sinh(Math.PI * (1 - 2 * ny))) * 180) / Math.PI;
  const worldPx = (z) => 256 * Math.pow(2, z);

  function latLonToScreen(la, lo) {
    const w = canvas.clientWidth || 560;
    const h = canvas.clientHeight || 520;
    const sc = worldPx(view.zoom);
    return [
      w / 2 + (lonToNormX(lo) - lonToNormX(view.lon)) * sc,
      h / 2 + (latToNormY(la) - latToNormY(view.lat)) * sc,
    ];
  }

  function screenToLatLon(sx, sy) {
    const w = canvas.clientWidth || 560;
    const h = canvas.clientHeight || 520;
    const sc = worldPx(view.zoom);
    const nx = lonToNormX(view.lon) + (sx - w / 2) / sc;
    const ny = Math.max(0.002, Math.min(0.998, latToNormY(view.lat) + (sy - h / 2) / sc));
    let lon = normXToLon(nx);
    while (lon > 180) lon -= 360;
    while (lon < -180) lon += 360;
    return { lat: clampLat(normYToLat(ny)), lon };
  }

  const MAP_PALETTE = {
    light: {
      ocean: '#d8e5e6',
      land: '#eae3d3',
      border: '#b8b19e',
      grid: 'rgba(26, 36, 31, 0.07)',
      label: 'rgba(26, 36, 31, 0.48)',
      primary: '#1d4b3a',
      warm: '#c45b28',
      info: '#24648c',
      success: '#216e45',
    },
    dark: {
      ocean: '#122126',
      land: '#1e2823',
      border: '#364b42',
      grid: 'rgba(238, 242, 238, 0.06)',
      label: 'rgba(238, 242, 238, 0.45)',
      primary: '#42a67f',
      warm: '#e6824e',
      info: '#5aa8d6',
      success: '#4cc382',
    },
  };

  const MAP_LABELS = [
    ['NORVEGIA', 61.4, 9.2],
    ['SVEZIA', 61.5, 15.2],
    ['DANIMARCA', 56.1, 9.6],
    ['GERMANIA', 51.1, 10.4],
    ['AUSTRIA', 47.4, 13.3],
    ['ALPI', 46.3, 8.6],
    ['ITALIA', 42.9, 12.6],
    ['FRANCIA', 46.6, 2.5],
    ['ISLANDA', 65.0, -18.5],
  ];

  function getMapPalette() {
    return MAP_PALETTE[getRenderedScheme() === 'dark' ? 'dark' : 'light'];
  }

  sysDarkQuery.addEventListener?.('change', requestMapDraw);

  function drawLiveTiles(w, h) {
    if (ui.mapLayer === 'vector') return;
    const z = Math.max(1, Math.min(ui.mapLayer === 'topo' ? 15 : 17, Math.round(view.zoom)));
    const sc = worldPx(view.zoom);
    const tilePx = 256 * (sc / worldPx(z));
    const cx = lonToNormX(view.lon) * sc;
    const cy = latToNormY(view.lat) * sc;
    const left = cx - w / 2;
    const top = cy - h / 2;
    const n = Math.pow(2, z);

    for (let tx = Math.floor(left / tilePx); tx <= Math.floor((left + w) / tilePx); tx++) {
      for (let ty = Math.max(0, Math.floor(top / tilePx)); ty <= Math.min(n - 1, Math.floor((top + h) / tilePx)); ty++) {
        const wx = ((tx % n) + n) % n;
        const key = `${ui.mapLayer}/${z}/${wx}/${ty}`;
        let entry = tileCache.get(key);
        if (!entry) {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          entry = { img, loaded: false };
          tileCache.set(key, entry);
          if (tileCache.size > 200) tileCache.delete(tileCache.keys().next().value);
          img.onload = () => { entry.loaded = true; requestMapDraw(); };
          img.src = ui.mapLayer === 'topo'
            ? `https://${['a', 'b', 'c'][(wx + ty) % 3]}.tile.opentopomap.org/${z}/${wx}/${ty}.png`
            : `https://tile.openstreetmap.org/${z}/${wx}/${ty}.png`;
        }
        if (entry.loaded) {
          ctx.drawImage(entry.img, Math.floor(tx * tilePx - left), Math.floor(ty * tilePx - top), Math.ceil(tilePx) + 1, Math.ceil(tilePx) + 1);
        }
      }
    }
  }

  let drawQueued = false;
  function requestMapDraw() {
    if (drawQueued) return;
    drawQueued = true;
    requestAnimationFrame(() => {
      drawQueued = false;
      drawMap();
    });
  }

  function drawMap() {
    const w = mapStageEl.clientWidth;
    const h = mapStageEl.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pal = getMapPalette();
    const { ocean, land, border: borderCol, grid: gridCol, label: labelCol, primary, warm, info, success } = pal;

    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, w, h);

    if (ui.mapLayer === 'vector') {
      // Graticule
      ctx.strokeStyle = gridCol;
      ctx.lineWidth = 1;
      const step = view.zoom > 7 ? 1 : (view.zoom > 4.5 ? 5 : 10);
      ctx.beginPath();
      for (let lo = -180; lo <= 180; lo += step) {
        const [x] = latLonToScreen(0, lo);
        if (x >= 0 && x <= w) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
      }
      for (let la = -70; la <= 80; la += step) {
        const [, y] = latLonToScreen(la, 0);
        if (y >= 0 && y <= h) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
      }
      ctx.stroke();

      // World polygons
      ctx.fillStyle = land;
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 1;
      for (const [, rings] of WORLD) {
        ctx.beginPath();
        for (const ring of rings) {
          for (let i = 0; i < ring.length; i += 2) {
            const [sx, sy] = latLonToScreen(ring[i + 1], ring[i]);
            if (i === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.closePath();
        }
        ctx.fill();
        ctx.stroke();
      }

      // Subtle country labels
      ctx.fillStyle = labelCol;
      ctx.font = '600 10px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const [txt, la, lo] of MAP_LABELS) {
        const [sx, sy] = latLonToScreen(la, lo);
        if (sx > 24 && sx < w - 24 && sy > 16 && sy < h - 16) {
          ctx.fillText(txt, sx, sy);
        }
      }
    } else {
      drawLiveTiles(w, h);
    }

    const rb = getActiveRb();
    const stages = [...rb.stages].toSorted((a, b) => (a.day - b.day));

    // Draw connected route legs between consecutive stages
    for (let i = 1; i < stages.length; i++) {
      const a = stages[i - 1];
      const b = stages[i];
      if (!Number.isFinite(a.lat) || !Number.isFinite(b.lat)) continue;
      const [x1, y1] = latLonToScreen(a.lat, a.lon);
      const [x2, y2] = latLonToScreen(b.lat, b.lon);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineCap = 'round';
      if (b.surface === 'ferry') {
        ctx.setLineDash([7, 6]);
        ctx.strokeStyle = info;
        ctx.lineWidth = 3;
      } else if (b.surface === 'offroad') {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.strokeStyle = warm;
        ctx.lineWidth = 3.5;
      } else {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.strokeStyle = primary;
        ctx.lineWidth = 2.8;
      }
      ctx.stroke();
      ctx.restore();
    }

    // Draw numbered stage pins
    screenPins = [];
    for (const s of stages) {
      if (!Number.isFinite(s.lat) || !Number.isFinite(s.lon)) continue;
      const [sx, sy] = latLonToScreen(s.lat, s.lon);
      if (sx < -30 || sx > w + 30 || sy < -30 || sy > h + 30) continue;

      const isActive = s.id === ui.selectedStageId;
      const isHover = s.id === view.hoveredId;
      const pinCol = s.surface === 'offroad' ? warm : (s.surface === 'ferry' ? info : (s.surface === 'trek' ? success : primary));
      const r = isActive ? 14 : (isHover ? 13 : 11);

      if (isActive) {
        ctx.beginPath();
        ctx.arc(sx, sy, 21, 0, Math.PI * 2);
        ctx.fillStyle = `${pinCol}33`;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fillStyle = pinCol;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${isActive ? 11 : 10}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(s.day), sx, sy + 0.5);

      screenPins.push({ id: s.id, stage: s, x: sx, y: sy, r: r + 4 });
    }
  }

  function fitMapToRoute() {
    const rb = getActiveRb();
    const pts = rb.stages.filter((s) => Number.isFinite(s.lat) && Number.isFinite(s.lon));
    if (!pts.length) {
      view.lat = 54; view.lon = 10; view.zoom = 4;
      requestMapDraw();
      return;
    }
    if (pts.length === 1) {
      view.lat = pts[0].lat; view.lon = pts[0].lon; view.zoom = 7.5;
      requestMapDraw();
      return;
    }
    const minLa = Math.min(...pts.map((p) => p.lat));
    const maxLa = Math.max(...pts.map((p) => p.lat));
    const minLo = Math.min(...pts.map((p) => p.lon));
    const maxLo = Math.max(...pts.map((p) => p.lon));
    view.lat = (minLa + maxLa) / 2;
    view.lon = (minLo + maxLo) / 2;
    const w = mapStageEl.clientWidth || 560;
    const h = mapStageEl.clientHeight || 520;
    const spanX = Math.max(0.008, lonToNormX(maxLo) - lonToNormX(minLo));
    const spanY = Math.max(0.008, latToNormY(minLa) - latToNormY(maxLa));
    view.zoom = Math.max(2.2, Math.min(11, Math.min(Math.log2((w * 0.74) / (256 * spanX)), Math.log2((h * 0.74) / (256 * spanY)))));
    requestMapDraw();
  }

  function zoomAround(delta, sx, sy) {
    const before = screenToLatLon(sx, sy);
    view.zoom = Math.max(1.8, Math.min(14, view.zoom + delta));
    const after = screenToLatLon(sx, sy);
    view.lat = clampLat(view.lat + (before.lat - after.lat));
    view.lon += before.lon - after.lon;
    requestMapDraw();
  }

  function findPin(sx, sy) {
    for (let i = screenPins.length - 1; i >= 0; i--) {
      const p = screenPins[i];
      if (Math.hypot(sx - p.x, sy - p.y) <= p.r) return p;
    }
    return null;
  }

  mapStageEl.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    mapStageEl.setPointerCapture(e.pointerId);
    view.dragging = true; view.moved = false;
    view.lastX = e.clientX; view.lastY = e.clientY;
  });

  mapStageEl.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    if (view.dragging) {
      const dx = e.clientX - view.lastX;
      const dy = e.clientY - view.lastY;
      if (Math.hypot(dx, dy) > 3) view.moved = true;
      view.lastX = e.clientX; view.lastY = e.clientY;
      const sc = worldPx(view.zoom);
      view.lon = normXToLon(lonToNormX(view.lon) - dx / sc);
      view.lat = clampLat(normYToLat(Math.max(0.02, Math.min(0.98, latToNormY(view.lat) - dy / sc))));
      tooltipEl.hidden = true;
      requestMapDraw();
      return;
    }

    const geo = screenToLatLon(sx, sy);
    coordsEl.textContent = `${geo.lat.toFixed(4)}°, ${geo.lon.toFixed(4)}° · ${ui.pickingMap ? 'Clicca per scegliere questo punto' : 'Trascina · Rotella per zoom'}`;

    const hit = findPin(sx, sy);
    if (hit) {
      view.hoveredId = hit.id;
      mapStageEl.style.cursor = ui.pickingMap ? 'crosshair' : 'pointer';
      const strong = document.createElement('strong');
      strong.textContent = `Giorno ${hit.stage.day} · ${hit.stage.title}`;
      const sub = document.createElement('div');
      sub.style.color = 'var(--muted)';
      sub.textContent = `${hit.stage.km || 0} km · ${hit.stage.hours || ''} · ${SURFACE_META[hit.stage.surface]?.label || ''}`;
      tooltipEl.replaceChildren(strong, sub);
      tooltipEl.style.left = `${Math.min(rect.width - 250, Math.max(10, sx + 12))}px`;
      tooltipEl.style.top = `${Math.max(10, sy - 46)}px`;
      tooltipEl.hidden = false;
      requestMapDraw();
    } else if (view.hoveredId) {
      view.hoveredId = null;
      mapStageEl.style.cursor = ui.pickingMap ? 'crosshair' : 'grab';
      tooltipEl.hidden = true;
      requestMapDraw();
    }
  });

  mapStageEl.addEventListener('pointerup', (e) => {
    if (!view.dragging) return;
    view.dragging = false;
    if (view.moved) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    if (ui.pickingMap) {
      const geo = screenToLatLon(sx, sy);
      setPickingMode(false);
      openStageDialog(null, { lat: Math.round(geo.lat * 10000) / 10000, lon: Math.round(geo.lon * 10000) / 10000 });
      return;
    }

    const hit = findPin(sx, sy);
    if (hit) {
      ui.selectedStageId = hit.id;
      renderStages();
      requestMapDraw();
      document.querySelector(`[data-stage-id="${hit.id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  mapStageEl.addEventListener('wheel', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    zoomAround(e.deltaY < 0 ? 0.55 : -0.55, e.clientX - rect.left, e.clientY - rect.top);
  }, { passive: false });

  function setPickingMode(active) {
    ui.pickingMap = active;
    mapStageEl.classList.toggle('picking', active);
    document.getElementById('rbPickBanner').hidden = !active;
    if (active) {
      switchTab('stages');
      mapStageEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  // ---------- Calculations ----------
  function computeMetrics(rb) {
    const days = rb.stages.length;
    const totalKm = rb.stages.reduce((s, x) => s + (Number(x.km) || 0), 0);
    const offroadStages = rb.stages.filter((x) => x.surface === 'offroad').length;
    const ferryStages = rb.stages.filter((x) => x.surface === 'ferry').length;
    const liters = Math.round((totalKm * (Number(rb.consumptionL100) || 6.5)) / 100);
    const fuelEur = Math.round(liters * (Number(rb.fuelPriceEur) || 1.9));
    const tollEur = Math.round(rb.stages.reduce((s, x) => s + (Number(x.tollEur) || 0), 0));
    const stayEur = Math.round(rb.stages.reduce((s, x) => s + (Number(x.stayEur) || 0), 0));
    const foodEur = Math.round(days * (Number(rb.foodPerDayEur) || 0));
    const totalEur = fuelEur + tollEur + stayEur + foodEur;
    const crew = Math.max(1, Number(rb.crew) || 1);
    return {
      days, totalKm, offroadStages, ferryStages, liters, fuelEur, tollEur, stayEur, foodEur, totalEur,
      perDayEur: days ? Math.round(totalEur / days) : 0,
      perPersonEur: Math.round(totalEur / crew),
      crew,
    };
  }

  // ---------- Rendering ----------
  function renderSelector() {
    const sel = document.getElementById('rbSelector');
    sel.replaceChildren(...appState.roadbooks.map((r) => new Option(r.name, r.id)));
    sel.value = getActiveRb().id;
  }

  function renderHero() {
    const rb = getActiveRb();
    const m = computeMetrics(rb);
    document.getElementById('rbKicker').textContent = `ROADBOOK · ${rb.vehicle || '4x4'} · ${rb.season || 'Tutto l’anno'}`;
    document.getElementById('rbTitle').textContent = rb.name;
    document.getElementById('rbSubtitle').textContent = rb.subtitle || 'Pianifica tappe, sterrati, bivacchi, traghetti, carburante e checklist — poi esporta in GPX o stampa in PDF.';

    const kpis = [
      [`${m.days} giorni`, `${m.offroadStages} sterrati 4x4 · ${m.ferryStages} traghetti`],
      [`${m.totalKm.toLocaleString('it-IT', { useGrouping: 'always' })} km`, `~${m.liters.toLocaleString('it-IT', { useGrouping: 'always' })} L (${rb.consumptionL100} L/100km)`],
      [`${m.totalEur.toLocaleString('it-IT', { useGrouping: 'always' })} €`, `~${m.perDayEur} €/giorno · Gasolio ${m.fuelEur} €`],
      [`${m.tollEur.toLocaleString('it-IT', { useGrouping: 'always' })} €`, `Traghetti/pedaggi · Pernotti ${m.stayEur} €`],
    ];

    document.getElementById('rbKpiGrid').replaceChildren(...kpis.map(([val, lbl]) => {
      const box = document.createElement('div');
      box.className = 'rb-kpi';
      const p1 = document.createElement('p'); p1.className = 'rb-kpi-val'; p1.textContent = val;
      const p2 = document.createElement('p'); p2.className = 'rb-kpi-lbl'; p2.textContent = lbl;
      box.append(p1, p2);
      return box;
    }));
  }

  function renderStages() {
    const rb = getActiveRb();
    const listEl = document.getElementById('stageList');
    const sorted = [...rb.stages].toSorted((a, b) => a.day - b.day);
    const filtered = sorted.filter((s) => {
      if (ui.filter === 'offroad') return s.surface === 'offroad';
      if (ui.filter === 'ferry') return s.surface === 'ferry';
      return true;
    });

    if (!filtered.length) {
      const empty = document.createElement('div');
      empty.className = 'panel-card';
      empty.textContent = 'Nessuna tappa con questo filtro. Clicca "+ Aggiungi tappa" o scegli "Tutte".';
      listEl.replaceChildren(empty);
      return;
    }

    const cards = filtered.map((s, idx) => {
      const prevStage = sorted[sorted.findIndex((x) => x.id === s.id) - 1];
      const surf = SURFACE_META[s.surface] || SURFACE_META.road;
      const stat = STATUS_META[s.status] || STATUS_META.planned;

      const art = document.createElement('article');
      art.className = `stage-card${s.id === ui.selectedStageId ? ' is-active' : ''}${s.status === 'done' ? ' is-done' : ''}`;
      art.dataset.stageId = s.id;
      art.addEventListener('click', (e) => {
        if (e.target.closest('button, a')) return;
        ui.selectedStageId = s.id;
        if (Number.isFinite(s.lat) && Number.isFinite(s.lon)) {
          view.lat = s.lat;
          view.lon = s.lon;
          if (view.zoom < 6) view.zoom = 6.8;
        }
        renderStages();
        requestMapDraw();
      });

      const head = document.createElement('div');
      head.className = 'stage-head';
      const dayRow = document.createElement('div');
      dayRow.className = 'stage-day-row';

      const dayPill = document.createElement('span');
      dayPill.className = 'day-pill';
      dayPill.textContent = `Giorno ${s.day}`;

      const surfBadge = document.createElement('span');
      surfBadge.className = `badge ${surf.cls}`;
      surfBadge.textContent = surf.label;

      const statBadge = document.createElement('span');
      statBadge.className = `badge ${stat.cls}`;
      statBadge.textContent = stat.label;

      dayRow.append(dayPill, surfBadge, statBadge);
      if (s.date) {
        const dtBadge = document.createElement('span');
        dtBadge.className = 'badge';
        dtBadge.textContent = s.date;
        dayRow.appendChild(dtBadge);
      }
      head.appendChild(dayRow);

      const h3 = document.createElement('h3');
      h3.className = 'stage-title';
      h3.textContent = s.title;

      const routeLine = document.createElement('p');
      routeLine.className = 'stage-route-line';
      routeLine.textContent = `${s.from || 'Partenza'} → ${s.to || 'Arrivo'} · GPS ${Number(s.lat).toFixed(4)}°, ${Number(s.lon).toFixed(4)}°`;

      const fuelStageL = ((Number(s.km) || 0) * (Number(rb.consumptionL100) || 6.5)) / 100;
      const fuelStageEur = Math.round(fuelStageL * (Number(rb.fuelPriceEur) || 1.9));
      const metrics = document.createElement('div');
      metrics.className = 'stage-metrics';
      const mParts = [
        `${s.km || 0} km`,
        s.hours || '—',
        `Gasolio ~${fuelStageEur} € (${Math.round(fuelStageL)} L)`,
      ];
      if (s.tollEur) mParts.push(`Traghetto/Pedaggi ${s.tollEur} €`);
      if (s.stayEur) mParts.push(`Pernotto ${s.stayEur} €`);
      mParts.forEach((txt) => {
        const sp = document.createElement('span');
        sp.textContent = txt;
        metrics.appendChild(sp);
      });

      art.append(head, h3, routeLine, metrics);

      if (s.sleep) {
        const sl = document.createElement('div');
        sl.className = 'stage-sleep';
        const st = document.createElement('strong');
        st.textContent = 'Sosta / Bivacco:';
        sl.append(st, document.createTextNode(s.sleep));
        art.appendChild(sl);
      }

      if (s.notes) {
        const p = document.createElement('p');
        p.className = 'stage-notes';
        p.textContent = s.notes;
        art.appendChild(p);
      }

      const foot = document.createElement('div');
      foot.className = 'stage-foot';

      const gmapsLink = document.createElement('a');
      gmapsLink.className = 'btn btn-sm';
      gmapsLink.target = '_blank';
      gmapsLink.rel = 'noopener noreferrer';
      gmapsLink.textContent = 'Naviga (Google Maps)';
      const originQ = prevStage && Number.isFinite(prevStage.lat)
        ? `&origin=${prevStage.lat},${prevStage.lon}`
        : '';
      gmapsLink.href = `https://www.google.com/maps/dir/?api=1${originQ}&destination=${s.lat},${s.lon}&travelmode=driving`;

      const acts = document.createElement('div');
      acts.className = 'stage-actions';

      const btnUp = document.createElement('button');
      btnUp.type = 'button'; btnUp.className = 'btn btn-sm'; btnUp.textContent = '↑'; btnUp.title = 'Sposta prima';
      btnUp.disabled = idx === 0;
      btnUp.addEventListener('click', () => moveStage(s.id, -1));

      const btnDown = document.createElement('button');
      btnDown.type = 'button'; btnDown.className = 'btn btn-sm'; btnDown.textContent = '↓'; btnDown.title = 'Sposta dopo';
      btnDown.disabled = idx === filtered.length - 1;
      btnDown.addEventListener('click', () => moveStage(s.id, 1));

      const btnDone = document.createElement('button');
      btnDone.type = 'button'; btnDone.className = 'btn btn-sm';
      btnDone.textContent = s.status === 'done' ? 'Riapri' : '✓ Fatta';
      btnDone.addEventListener('click', () => {
        s.status = s.status === 'done' ? 'planned' : 'done';
        persist();
        renderAll();
      });

      const btnEdit = document.createElement('button');
      btnEdit.type = 'button'; btnEdit.className = 'btn btn-sm'; btnEdit.textContent = 'Modifica';
      btnEdit.addEventListener('click', () => openStageDialog(s));

      const btnDel = document.createElement('button');
      btnDel.type = 'button'; btnDel.className = 'btn btn-sm btn-danger'; btnDel.textContent = '✕'; btnDel.title = 'Elimina tappa';
      btnDel.addEventListener('click', () => {
        rb.stages = rb.stages.filter((x) => x.id !== s.id);
        renumberDays(rb);
        persist();
        renderAll();
        showToast('Tappa eliminata.');
      });

      acts.append(btnUp, btnDown, btnDone, btnEdit, btnDel);
      foot.append(gmapsLink, acts);
      art.appendChild(foot);
      return art;
    });

    listEl.replaceChildren(...cards);
  }

  function renumberDays(rb) {
    rb.stages.forEach((s, i) => { s.day = i + 1; });
  }

  function moveStage(stageId, delta) {
    const rb = getActiveRb();
    rb.stages.sort((a, b) => a.day - b.day);
    const i = rb.stages.findIndex((s) => s.id === stageId);
    const j = i + delta;
    if (i < 0 || j < 0 || j >= rb.stages.length) return;
    [rb.stages[i], rb.stages[j]] = [rb.stages[j], rb.stages[i]];
    renumberDays(rb);
    persist();
    renderAll();
  }

  function renderBudget() {
    const rb = getActiveRb();
    const m = computeMetrics(rb);

    document.getElementById('calcVehicle').value = rb.vehicle || '';
    document.getElementById('calcL100').value = rb.consumptionL100 ?? 6.5;
    document.getElementById('calcFuelPrice').value = rb.fuelPriceEur ?? 1.92;
    document.getElementById('calcFoodDay').value = rb.foodPerDayEur ?? 35;
    document.getElementById('calcCrew').value = rb.crew ?? 1;

    const parts = [
      { label: `Gasolio (${m.liters.toLocaleString('it-IT', { useGrouping: 'always' })} L · ${m.totalKm.toLocaleString('it-IT', { useGrouping: 'always' })} km)`, val: m.fuelEur, color: 'var(--warm)' },
      { label: 'Traghetti, AutoPASS & Pedaggi', val: m.tollEur, color: 'var(--info)' },
      { label: 'Pernotti & Campeggi', val: m.stayEur, color: 'var(--primary)' },
      { label: `Cambusa & Cibo (${m.days} gg × ${rb.foodPerDayEur || 0} €)`, val: m.foodEur, color: 'var(--success)' },
    ];

    const bar = document.getElementById('budgetBar');
    bar.replaceChildren(...parts.map((p) => {
      const seg = document.createElement('div');
      seg.style.width = m.totalEur ? `${(p.val / m.totalEur) * 100}%` : '0%';
      seg.style.background = p.color;
      return seg;
    }));

    const rows = document.getElementById('budgetRows');
    rows.replaceChildren(...parts.map((p) => {
      const row = document.createElement('div');
      row.className = 'budget-row';
      const left = document.createElement('div');
      left.className = 'budget-row-left';
      const dot = document.createElement('span');
      dot.className = 'dot';
      dot.style.background = p.color;
      left.append(dot, document.createTextNode(p.label));
      const val = document.createElement('span');
      val.className = 'budget-val';
      val.textContent = `${p.val.toLocaleString('it-IT', { useGrouping: 'always' })} €`;
      row.append(left, val);
      return row;
    }));

    document.getElementById('budgetTotalVal').textContent = `${m.totalEur.toLocaleString('it-IT', { useGrouping: 'always' })} €`;
    document.getElementById('budgetPerDay').textContent = m.crew > 1
      ? `~${m.perDayEur} €/giorno · ~${m.perPersonEur.toLocaleString('it-IT', { useGrouping: 'always' })} € a persona (${m.crew} persone)`
      : `~${m.perDayEur} €/giorno (1 persona)`;
  }

  function renderChecklist() {
    const rb = getActiveRb();
    const list = rb.checklist || [];
    const doneCnt = list.filter((c) => c.done).length;
    const pct = list.length ? Math.round((doneCnt / list.length) * 100) : 0;

    document.getElementById('chkCountBadge').textContent = `${doneCnt}/${list.length}`;
    document.getElementById('chkProgressLabel').textContent = `${doneCnt}/${list.length} (${pct}%)`;
    document.getElementById('chkProgressBar').value = pct;

    const cats = [
      'Dacia Duster 4x4 & Meccanica',
      'Campeggio & Bivacco (Allemannsretten)',
      'Documenti, AutoPASS & Traghetti',
      'Trekking, Foto & Sicurezza',
    ];
    for (const item of list) {
      if (item.cat && !cats.includes(item.cat)) cats.push(item.cat);
    }

    const grid = document.getElementById('checklistGrid');
    grid.replaceChildren(...cats.map((cat) => {
      const box = document.createElement('div');
      box.className = 'chk-group';
      const h3 = document.createElement('h3');
      h3.textContent = cat;

      const ul = document.createElement('div');
      ul.className = 'chk-list';
      const catItems = list.filter((x) => x.cat === cat);

      catItems.forEach((item) => {
        const row = document.createElement('div');
        row.className = `chk-item${item.done ? ' is-checked' : ''}`;
        const lbl = document.createElement('label');
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = Boolean(item.done);
        cb.addEventListener('change', () => {
          item.done = cb.checked;
          persist();
          renderChecklist();
        });
        const sp = document.createElement('span');
        sp.textContent = item.text;
        lbl.append(cb, sp);

        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'btn btn-sm btn-del-chk';
        del.style.padding = '2px 7px';
        del.textContent = '✕';
        del.title = 'Rimuovi voce';
        del.addEventListener('click', () => {
          rb.checklist = rb.checklist.filter((x) => x.id !== item.id);
          persist();
          renderChecklist();
        });

        row.append(lbl, del);
        ul.appendChild(row);
      });

      const addRow = document.createElement('form');
      addRow.className = 'chk-add-row';
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.placeholder = 'Aggiungi voce...';
      inp.setAttribute('aria-label', `Aggiungi voce a ${cat}`);
      const addBtn = document.createElement('button');
      addBtn.type = 'submit';
      addBtn.className = 'btn btn-sm';
      addBtn.textContent = '+';
      addRow.addEventListener('submit', (e) => {
        e.preventDefault();
        const txt = inp.value.trim();
        if (!txt) return;
        rb.checklist.push({ id: `chk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, cat, text: txt, done: false });
        persist();
        renderChecklist();
      });
      addRow.append(inp, addBtn);

      box.append(h3, ul, addRow);
      return box;
    }));
  }

  function renderAll() {
    renderSelector();
    renderHero();
    renderStages();
    renderBudget();
    renderChecklist();
    requestMapDraw();
  }

  // ---------- Stage Dialog ----------
  function openStageDialog(stage = null, preset = null) {
    const rb = getActiveRb();
    const isEdit = Boolean(stage);
    document.getElementById('stageDlgTitle').textContent = isEdit ? `Modifica Giorno ${stage.day}` : 'Nuova tappa Roadbook';
    document.getElementById('sfId').value = stage?.id || '';
    document.getElementById('sfDay').value = stage?.day ?? (rb.stages.length + 1);
    document.getElementById('sfDate').value = stage?.date || '';
    document.getElementById('sfTitle').value = stage?.title || '';
    document.getElementById('sfFrom').value = stage?.from || (rb.stages.length ? rb.stages[rb.stages.length - 1].to : '');
    document.getElementById('sfTo').value = stage?.to || '';
    document.getElementById('sfLat').value = stage?.lat ?? preset?.lat ?? '';
    document.getElementById('sfLon').value = stage?.lon ?? preset?.lon ?? '';
    document.getElementById('sfKm').value = stage?.km ?? '';
    document.getElementById('sfHours').value = stage?.hours || '';
    document.getElementById('sfSurface').value = stage?.surface || 'offroad';
    document.getElementById('sfStatus').value = stage?.status || 'planned';
    document.getElementById('sfToll').value = stage?.tollEur ?? 0;
    document.getElementById('sfStayCost').value = stage?.stayEur ?? 0;
    document.getElementById('sfSleep').value = stage?.sleep || '';
    document.getElementById('sfNotes').value = stage?.notes || '';
    document.getElementById('stageDialog').showModal();
  }

  document.getElementById('stageForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) { form.querySelector(':invalid')?.focus(); return; }
    const rb = getActiveRb();
    const id = document.getElementById('sfId').value;
    const entry = {
      id: id || `st-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      day: Math.max(1, parseInt(document.getElementById('sfDay').value, 10) || (rb.stages.length + 1)),
      date: document.getElementById('sfDate').value,
      title: document.getElementById('sfTitle').value.trim(),
      from: document.getElementById('sfFrom').value.trim(),
      to: document.getElementById('sfTo').value.trim(),
      lat: parseFloat(document.getElementById('sfLat').value),
      lon: parseFloat(document.getElementById('sfLon').value),
      km: parseFloat(document.getElementById('sfKm').value) || 0,
      hours: document.getElementById('sfHours').value.trim(),
      surface: document.getElementById('sfSurface').value,
      status: document.getElementById('sfStatus').value,
      tollEur: parseFloat(document.getElementById('sfToll').value) || 0,
      stayEur: parseFloat(document.getElementById('sfStayCost').value) || 0,
      sleep: document.getElementById('sfSleep').value.trim(),
      notes: document.getElementById('sfNotes').value.trim(),
    };
    if (id) {
      const idx = rb.stages.findIndex((s) => s.id === id);
      if (idx >= 0) rb.stages[idx] = entry;
    } else {
      rb.stages.push(entry);
    }
    rb.stages.sort((a, b) => a.day - b.day);
    ui.selectedStageId = entry.id;
    persist();
    document.getElementById('stageDialog').close();
    renderAll();
    showToast(id ? 'Tappa aggiornata!' : 'Nuova tappa aggiunta al Roadbook!');
  });

  // ---------- Trip Dialog (Create / Edit Roadbook) ----------
  function openTripDialog(mode = 'edit') {
    const rb = getActiveRb();
    document.getElementById('tfMode').value = mode;
    document.getElementById('tripDlgTitle').textContent = mode === 'new' ? 'Crea nuovo Roadbook' : 'Modifica spedizione';
    document.getElementById('btnDeleteRoadbook').hidden = mode === 'new' || appState.roadbooks.length <= 1;
    document.getElementById('tfName').value = mode === 'new' ? '' : rb.name;
    document.getElementById('tfSubtitle').value = mode === 'new' ? '' : (rb.subtitle || '');
    document.getElementById('tfStartDate').value = mode === 'new' ? '' : (rb.startDate || '');
    document.getElementById('tfSeason').value = mode === 'new' ? 'Estate' : (rb.season || '');
    document.getElementById('tfVehicle').value = mode === 'new' ? 'Dacia Duster 4x4 1.5 dCi' : (rb.vehicle || '');
    document.getElementById('tripDialog').showModal();
  }

  document.getElementById('tripForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) { form.querySelector(':invalid')?.focus(); return; }
    const mode = document.getElementById('tfMode').value;
    if (mode === 'new') {
      const newRb = {
        id: `rb-${Date.now()}`,
        name: document.getElementById('tfName').value.trim(),
        subtitle: document.getElementById('tfSubtitle').value.trim(),
        startDate: document.getElementById('tfStartDate').value,
        season: document.getElementById('tfSeason').value.trim() || 'Estate',
        vehicle: document.getElementById('tfVehicle').value.trim() || 'Dacia Duster 4x4 1.5 dCi',
        consumptionL100: 6.5,
        fuelPriceEur: 1.85,
        foodPerDayEur: 30,
        crew: 1,
        stages: [],
        checklist: [
          { id: `c-${Date.now()}-1`, cat: 'Dacia Duster 4x4 & Meccanica', text: 'Tagliando, gomme A/T, compressore 12V e strops', done: false },
          { id: `c-${Date.now()}-2`, cat: 'Campeggio & Bivacco (Allemannsretten)', text: 'Tenda, sacco a pelo, fornello e acqua', done: false },
          { id: `c-${Date.now()}-3`, cat: 'Documenti, AutoPASS & Traghetti', text: 'Documenti, mappe offline e traccia GPX', done: false },
          { id: `c-${Date.now()}-4`, cat: 'Trekking, Foto & Sicurezza', text: 'Garmin, abbigliamento montagna e pronto soccorso', done: false },
        ],
      };
      appState.roadbooks.unshift(newRb);
      appState.activeId = newRb.id;
      persist();
      document.getElementById('tripDialog').close();
      renderAll();
      fitMapToRoute();
      showToast(`Roadbook "${newRb.name}" creato!`);
    } else {
      const rb = getActiveRb();
      rb.name = document.getElementById('tfName').value.trim();
      rb.subtitle = document.getElementById('tfSubtitle').value.trim();
      rb.startDate = document.getElementById('tfStartDate').value;
      rb.season = document.getElementById('tfSeason').value.trim();
      rb.vehicle = document.getElementById('tfVehicle').value.trim();
      persist();
      document.getElementById('tripDialog').close();
      renderAll();
      showToast('Spedizione aggiornata!');
    }
  });

  document.getElementById('btnDeleteRoadbook').addEventListener('click', () => {
    if (appState.roadbooks.length <= 1) return;
    const rb = getActiveRb();
    appState.roadbooks = appState.roadbooks.filter((r) => r.id !== rb.id);
    appState.activeId = appState.roadbooks[0].id;
    persist();
    document.getElementById('tripDialog').close();
    renderAll();
    fitMapToRoute();
    showToast('Roadbook eliminato.');
  });

  // ---------- GPX 1.1 Export (Waypoints + Route Track) ----------
  function exportRoadbookGpx() {
    const rb = getActiveRb();
    const sorted = [...rb.stages].toSorted((a, b) => a.day - b.day).filter((s) => Number.isFinite(s.lat) && Number.isFinite(s.lon));
    if (!sorted.length) { showToast('Aggiungi almeno una tappa prima di esportare il GPX.'); return; }
    const esc = (s) => String(s || '').replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));

    const wpts = sorted.map((s) => (
      `  <wpt lat="${s.lat}" lon="${s.lon}">\n` +
      `    <name>G${String(s.day).padStart(2, '0')} - ${esc(s.to || s.title)}</name>\n` +
      `    <desc>${esc(`${s.title} | ${s.km || 0} km | Sosta: ${s.sleep || '-'} | ${s.notes || ''}`)}</desc>\n` +
      `  </wpt>`
    )).join('\n');

    const trkpts = sorted.map((s) => `      <trkpt lat="${s.lat}" lon="${s.lon}"></trkpt>`).join('\n');
    const gpx = `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Diario Viandante Roadbook Studio" xmlns="http://www.topografix.com/GPX/1/1">\n  <metadata><name>${esc(rb.name)}</name></metadata>\n${wpts}\n  <trk>\n    <name>${esc(rb.name)}</name>\n    <trkseg>\n${trkpts}\n    </trkseg>\n  </trk>\n</gpx>\n`;

    const blob = new Blob([gpx], { type: 'application/gpx+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${rb.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 44) || 'roadbook'}.gpx`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    showToast(`GPX esportato con ${sorted.length} tappe e waypoint numerati!`);
  }

  // ---------- Live Fuel / Budget Input Sync ----------
  const bindCalc = (id, key, isFloat = true) => {
    document.getElementById(id)?.addEventListener('input', (e) => {
      const rb = getActiveRb();
      rb[key] = isFloat ? (parseFloat(e.target.value) || 0) : e.target.value;
      persist();
      renderHero();
      renderBudget();
      renderStages();
    });
  };
  bindCalc('calcVehicle', 'vehicle', false);
  bindCalc('calcL100', 'consumptionL100', true);
  bindCalc('calcFuelPrice', 'fuelPriceEur', true);
  bindCalc('calcFoodDay', 'foodPerDayEur', true);
  bindCalc('calcCrew', 'crew', true);

  // ---------- Tabs & Filters ----------
  function switchTab(tab) {
    ui.tab = tab;
    document.querySelectorAll('.rb-tab').forEach((t) => {
      t.setAttribute('aria-selected', t.dataset.tab === tab ? 'true' : 'false');
    });
    document.getElementById('panelStages').hidden = tab !== 'stages';
    document.getElementById('panelBudget').hidden = tab !== 'budget';
    document.getElementById('panelChecklist').hidden = tab !== 'checklist';
    if (tab === 'stages') requestMapDraw();
  }

  document.querySelectorAll('.rb-tab').forEach((t) => t.addEventListener('click', () => switchTab(t.dataset.tab)));

  const setFilter = (val) => {
    ui.filter = val;
    document.getElementById('btnFilterAll').setAttribute('aria-pressed', val === 'all' ? 'true' : 'false');
    document.getElementById('btnFilterOffroad').setAttribute('aria-pressed', val === 'offroad' ? 'true' : 'false');
    document.getElementById('btnFilterFerry').setAttribute('aria-pressed', val === 'ferry' ? 'true' : 'false');
    renderStages();
  };
  document.getElementById('btnFilterAll').addEventListener('click', () => setFilter('all'));
  document.getElementById('btnFilterOffroad').addEventListener('click', () => setFilter('offroad'));
  document.getElementById('btnFilterFerry').addEventListener('click', () => setFilter('ferry'));

  // ---------- Controls Wiring ----------
  document.getElementById('rbSelector').addEventListener('change', (e) => {
    appState.activeId = e.target.value;
    ui.selectedStageId = null;
    persist();
    renderAll();
    fitMapToRoute();
  });

  document.getElementById('btnNewRoadbook').addEventListener('click', () => openTripDialog('new'));
  document.getElementById('btnEditTrip').addEventListener('click', () => openTripDialog('edit'));
  document.getElementById('btnAddStage').addEventListener('click', () => openStageDialog(null));
  document.getElementById('btnPickStageOnMap').addEventListener('click', () => setPickingMode(true));
  document.getElementById('btnCancelPick').addEventListener('click', () => setPickingMode(false));
  document.getElementById('btnExportGpx').addEventListener('click', exportRoadbookGpx);
  document.getElementById('btnPrintPdf').addEventListener('click', () => window.print());
  document.getElementById('btnBackupMenu').addEventListener('click', () => document.getElementById('backupDialog').showModal());

  document.getElementById('btnOpenFullGmaps').addEventListener('click', () => {
    const rb = getActiveRb();
    const pts = [...rb.stages].toSorted((a, b) => a.day - b.day).filter((s) => Number.isFinite(s.lat) && Number.isFinite(s.lon));
    if (pts.length < 2) { showToast('Servono almeno 2 tappe per aprire la rotta su Google Maps.'); return; }
    // Google Maps supports up to 9 waypoints in a single URL
    const origin = `${pts[0].lat},${pts[0].lon}`;
    const dest = `${pts[pts.length - 1].lat},${pts[pts.length - 1].lon}`;
    const mid = pts.slice(1, -1);
    const step = Math.max(1, Math.ceil(mid.length / 8));
    const wpts = mid.filter((_, i) => i % step === 0).slice(0, 8).map((p) => `${p.lat},${p.lon}`).join('|');
    const url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}${wpts ? '&waypoints=' + encodeURIComponent(wpts) : ''}&travelmode=driving`;
    window.open(url, '_blank', 'noopener,noreferrer');
  });

  document.getElementById('btnMapFit').addEventListener('click', fitMapToRoute);
  document.getElementById('btnMapNord').addEventListener('click', () => { view.lat = 60.8; view.lon = 8.4; view.zoom = 5.2; requestMapDraw(); });
  document.getElementById('btnMapAlps').addEventListener('click', () => { view.lat = 44.8; view.lon = 9.5; view.zoom = 5.8; requestMapDraw(); });
  document.getElementById('btnZoomIn').addEventListener('click', () => zoomAround(0.8, (canvas.clientWidth || 560) / 2, (canvas.clientHeight || 520) / 2));
  document.getElementById('btnZoomOut').addEventListener('click', () => zoomAround(-0.8, (canvas.clientWidth || 560) / 2, (canvas.clientHeight || 520) / 2));

  document.getElementById('rbMapLayer').addEventListener('change', (e) => {
    ui.mapLayer = e.target.value;
    tileCreditEl.textContent = ui.mapLayer === 'topo'
      ? 'Map data © OpenStreetMap · OpenTopoMap'
      : (ui.mapLayer === 'osm' ? 'Map data © OpenStreetMap contributors' : 'Cartografia vettoriale offline');
    requestMapDraw();
  });

  // Backup JSON export/import/reset
  document.getElementById('btnExportJson').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(appState, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `diario-viandante-roadbooks-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    showToast('Backup Roadbook JSON scaricato!');
  });

  document.getElementById('btnImportJson').addEventListener('click', () => document.getElementById('importJsonInput').click());
  document.getElementById('importJsonInput').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || !Array.isArray(parsed.roadbooks) || !parsed.roadbooks.length) throw new Error('File Roadbook non valido');
      appState = parsed;
      persist();
      document.getElementById('backupDialog').close();
      renderAll();
      fitMapToRoute();
      showToast(`Importati ${appState.roadbooks.length} roadbook!`);
    } catch (err) {
      showToast(err.message || 'Errore durante l’importazione');
    }
  });

  document.getElementById('btnResetTemplates').addEventListener('click', () => {
    const defaults = makeDefaultRoadbooks();
    const existingIds = new Set(appState.roadbooks.map((r) => r.id));
    for (const d of defaults) {
      if (existingIds.has(d.id)) {
        const idx = appState.roadbooks.findIndex((r) => r.id === d.id);
        appState.roadbooks[idx] = d;
      } else {
        appState.roadbooks.push(d);
      }
    }
    persist();
    document.getElementById('backupDialog').close();
    renderAll();
    fitMapToRoute();
    showToast('Template Norvegia 4x4 e Alpi Occidentali ripristinati!');
  });

  // Dialog close buttons + light-dismiss fallback
  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => document.getElementById(btn.dataset.closeDialog)?.close());
  });
  document.querySelectorAll('dialog.rb-dialog').forEach((dlg) => {
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dlg.addEventListener('click', (ev) => {
        if (ev.target !== dlg) return;
        const r = dlg.getBoundingClientRect();
        if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) dlg.close();
      });
    }
  });

  // Accessible :user-invalid + ARIA live region sync (Modern Web Guidance)
  (() => {
    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.className = 'visually-hidden';
    document.body.append(announcer);
    const supportsUI = CSS.supports('selector(:user-invalid)');
    const dirty = new WeakSet();

    const sync = (el, announce = false) => {
      if (!el.matches?.('input,select,textarea') || !el.willValidate) return;
      const invalid = supportsUI ? el.matches(':user-invalid') : (dirty.has(el) && !el.validity.valid);
      if (!supportsUI) el.classList.toggle('user-invalid-fallback', invalid);
      el.setAttribute('aria-invalid', invalid ? 'true' : 'false');
      const errId = el.dataset.error;
      if (errId) {
        const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((i) => i && i !== errId);
        if (invalid) ids.push(errId);
        if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
        else el.removeAttribute('aria-describedby');
        if (invalid && announce) {
          const node = document.getElementById(errId);
          if (node) announcer.textContent = node.textContent.trim();
        }
      }
    };
    document.querySelectorAll('input,select,textarea').forEach((el) => el.setAttribute('aria-invalid', 'false'));
    document.addEventListener('blur', (e) => { dirty.add(e.target); sync(e.target, true); }, true);
    document.addEventListener('input', (e) => sync(e.target, false));
    document.addEventListener('invalid', (e) => { dirty.add(e.target); sync(e.target, false); }, true);
  })();

  window.addEventListener('resize', requestMapDraw);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ui.pickingMap) setPickingMode(false);
  });

  // Bootstrap
  renderAll();
  fitMapToRoute();
})();
