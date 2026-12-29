(() => {
  'use strict';

  const STORAGE_KEY = 'dv_roadbooks_v1';
  const SCHEME_KEY = 'dv_roadbook_scheme';
  const WORLD = Array.isArray(window.WORLD_ATLAS_DATA) ? window.WORLD_ATLAS_DATA : [];

  const SURFACE_META = {
    road: { label: 'Asfalto / Trasferimento', cls: '', color: '#1d4b3a' },
    offroad: { label: 'Sterrato / 4x4', cls: 'badge-offroad', color: '#c45b28' },
    ferry: { label: 'Traghetto + Strada', cls: 'badge-ferry', color: '#24648c' },
    trek: { label: 'Fast & Light / Ramponi', cls: 'badge-trek', color: '#216e45' },
  };

  const STATUS_META = {
    planned: { label: 'Da pianificare', cls: '' },
    booked: { label: 'Prenotato', cls: 'badge-status-booked' },
    done: { label: 'Completata', cls: 'badge-status-done' },
  };

  function makeDefaultRoadbooks() {
    return [
      {
        id: 'rb-scandinavia-inverno-30gg',
        schemaRev: 8,
        coverImg: './img/rb-hero-aurora.jpg?v=3',
        name: 'Norvegia Artica 30gg · 100% Norvegia A/R (20 Feb → 21 Mar)',
        subtitle: 'Spedizione di 30 giorni da Cassino (03043) in Duster +5 cm · no FAP/EGR · JB Space + Falcon + 2kW a 95–100 km/h: andata e ritorno 100% in Norvegia senza Svezia né Finlandia! All’andata Preikestolen, Flåm, Dovrefjell, E6, Lofoten, Vesterålen, Senja e Lyngen Alps; al rientro Atlantic Ocean Road, Alpi di Sunnmøre (Hjørundfjord), Ghiacciaio Briksdalsbreen e Larvik⛴Hirtshals (Abisko resta solo come jolly meteo opzionale a 75 km da Narvik).',
        season: '20 Febbraio – 21 Marzo (Picco Aurora · 100% Norvegia A/R)',
        startDate: '2027-02-20',
        vehicle: 'Dacia Duster 4x4 1.5 dCi (+5 cm · 95–100 km/h · JB Space + Falcon)',
        consumptionL100: 7.3,
        fuelPriceEur: 1.82,
        foodPerDayEur: 16,
        crew: 1,
        chapters: [
          { title: 'Alpi & Fiordi del Sud', range: [1, 6], img: './img/rb-fjords-preikestolen.jpg', desc: 'Salita diretta dall’Italia, Lago Eibsee, traghetto Hirtshals→Kristiansand, Preikestolen con ramponi e Flåm.' },
          { title: 'Dovrefjell & Circolo Polare', range: [7, 10], img: './img/rb-camp-bivouac.jpg?v=3', desc: 'Buoi Muschiati nella tundra di Snøhetta, E6 veloce (-110 €) fino a Bodø e traversata Lofoten.' },
          { title: 'Isole Lofoten & Vesterålen', range: [11, 15], img: './img/rb-lofoten-peaks.jpg', desc: 'Reinebringen, Ryten & Kvalvika, Uttakleiv Beach, cresta Måtinden e prime 5 notti sotto l’Aurora.' },
          { title: 'Senja, Kvaløya & Lyngen Alps', range: [16, 21], img: './img/rb-lyngen-glacier.jpg', desc: 'Alba su Hesten & Segla, Husfjellet, Sommarøy, Ersfjordbotn e alpinismo fast & light sui ghiacciai di Lyngen.' },
          { title: 'Rientro Costa Ovest · Atlantic Road & Ghiacciai', range: [22, 30], img: './img/rb-hero-aurora.jpg?v=3', desc: 'Narvik (+ jolly Abisko), Atlantic Ocean Road, Ålesund/Sunnmøre, ghiacciaio Briksdalsbreen e Larvik⛴Hirtshals.' },
        ],
        stages: [
          {
            id: 'win-01', day: 1, date: '2027-02-20', title: 'Cassino (03043) → Innsbruck (PIENO AUSTRIA!) → Alpi Bavaresi (Eibsee)',
            from: 'Cassino (03043)', to: 'Garmisch / Lago Eibsee (DE)',
            lat: 47.4566, lon: 10.9734, km: 860, hours: '9h 15m',
            surface: 'road', status: 'planned', tollEur: 76, stayEur: 10,
            photo: './img/duster-profile.jpg',
            sleep: 'Area sosta alpina fuori centro Garmisch / Eibsee (evita Umweltzone!)',
            notes: 'PARTENZA CON SOLO 22–25 KG DI CAMBUSA SECCA + 5 L ACQUA. Sabato zero TIR! Mantieni 95–100 km/h (~7,3 L/100km). Se non arrivi a Innsbruck col pieno, metti solo 15 L a Bolzano e fai PIENO A RASO in Austria fuori autostrada (~1,55 €/L)!',
          },
          {
            id: 'win-02', day: 2, date: '2027-02-21', title: 'Corsa Eibsee (7 km) → Spesa Aldi/Lidl DE → Flensburg (SOLO 25 L!)',
            from: 'Garmisch / Eibsee (DE)', to: 'Flensburg, confine Danimarca (DE)',
            lat: 54.7937, lon: 9.4469, km: 840, hours: '45m corsa + 8h 45m guida',
            surface: 'road', status: 'planned', tollEur: 0, stayEur: 10,
            sleep: 'Area sosta confine Danimarca–Germania · Entra il 1° Stipendio del 21 Feb!',
            notes: 'CORSA 1 (7 km): alba sul lago ghiacciato Eibsee! SPESA FRESCA #1 (45 €, ~8 kg) da Aldi/Lidl in Germania fuori autostrada. CARBURANTE: a Flensburg metti SOLO 20–25 L per arrivare in Norvegia quasi a riserva!',
          },
          {
            id: 'win-03', day: 3, date: '2027-02-22', title: 'Flensburg → Rubjerg Knude → Hirtshals ⛴ Kristiansand (>2m!) · 1° Diesel Artico',
            from: 'Flensburg (DE)', to: 'Lindesnes / Costa sud Norvegia (NO)',
            lat: 58.0550, lon: 7.0480, km: 495, hours: '5h 15m + nave 2h 15m + 1h corsa',
            surface: 'ferry', status: 'planned', tollEur: 175, stayEur: 0,
            sleep: 'Bivacco gratuito vista oceano tra Lindesnes e Jørpeland (JB Space + 2kW)',
            notes: 'Mini-sosta opzionale (20 min da Hirtshals) alle dune e faro di Rubjerg Knude! Prenota Hirtshals→Kristiansand fascia ALTEZZA >2,00 m (~2,15 m!). Appena sbarcato: 1° PIENO DI DIESEL ARTICO (-32°C) con DrivstoffAppen! CORSA 2 (8 km): scogliere Lindesnes.',
          },
          {
            id: 'win-04', day: 4, date: '2027-02-23', title: 'Preikestolen ramponi (8 km) → Ryfylke Rv13 ⛴ (-50% AutoPASS) → Odda',
            from: 'Jørpeland / Preikestolen', to: 'Odda, Hardangerfjord (NO)',
            lat: 60.0691, lon: 6.5456, km: 225, hours: '2h 30m ramponi + 4h guida',
            surface: 'ferry', status: 'planned', tollEur: 33, stayEur: 0,
            photo: './img/rb-fjords-preikestolen.jpg',
            sleep: 'Bivacco gratuito sull’Hardangerfjord vicino Odda (acqua potabile gratis ai distributori!)',
            notes: 'CORSA 3 CON RAMPONCINI (8 km, D+ 500 m): alba sul pulpito innevato e deserto di Preikestolen (parcheggio 25 €)! Con AutoPASS for ferje il traghetto Nesvik–Hjelmeland costa 8 € invece di 16 €.',
          },
          {
            id: 'win-05', day: 5, date: '2027-02-24', title: 'Cascate Husedalen (10 km) → Bergen (Bryggen) → Flåm (Aurlandsfjord)',
            from: 'Odda', to: 'Flåm / Aurlandsfjord (NO)',
            lat: 60.8638, lon: 7.1140, km: 295, hours: '4h 45m guida + 1h 30m corsa',
            surface: 'road', status: 'planned', tollEur: 18, stayEur: 0,
            sleep: 'Valle di Flåm / riva Aurlandsfjord (bivacco libero mite vicino a 0°C)',
            notes: 'CORSA 4 (10 km): mattina nella valle delle 4 cascate ghiacciate di Husedalen! SPESA FRESCA #2 (35 €) al Kiwi / Rema 1000 prima di Bergen. Sosta a piedi a Bryggen (parcheggio aperto >2,15 m!).',
          },
          {
            id: 'win-06', day: 6, date: '2027-02-25', title: 'Corsa Flåmsdalen (10 km) → Lærdal Tunnel (24,5 km) → Dovrefjell (Hjerkinn)',
            from: 'Flåm', to: 'Dovrefjell / Hjerkinn (NO)',
            lat: 62.2230, lon: 9.5665, km: 295, hours: '1h 30m corsa + 4h 45m guida',
            surface: 'road', status: 'planned', tollEur: 12, stayEur: 0,
            sleep: 'Altopiano di Hjerkinn / Kongsvoll (bivacco gratuito · 1ª chance Aurora a 62°N!)',
            notes: 'CORSA 5 (10 km): trail mattutino nella valle di Flåmsdalen tra cascate ghiacciate! Poi tunnel di Lærdal (24,5 km, zero passi chiusi!), chiesa vichinga di Borgund e salita su E6 fino al Dovrefjell.',
          },
          {
            id: 'win-07', day: 7, date: '2027-02-26', title: 'Dovrefjell Buoi Muschiati (12 km) → Trondheim (Kiwi + Piscina/Sauna 7 €)',
            from: 'Dovrefjell / Hjerkinn', to: 'Trondheim periferia (NO)',
            lat: 63.4305, lon: 10.3951, km: 165, hours: '3h 30m neve + 2h 15m guida',
            surface: 'trek', status: 'planned', tollEur: 0, stayEur: 10,
            photo: './img/rb-camp-bivouac.jpg?v=3',
            sleep: 'Bivacco gratuito fuori centro Trondheim (doccia calda + sauna in piscina comunale 7 €!)',
            notes: 'CORSA / CIASPOLE 6 (12 km): safari invernale sull’altopiano di Snøhetta tra i Buoi Muschiati selvatici (distanza min. 200 m!). A Trondheim: SPESA FRESCA #3 al Kiwi/Rema 1000 (40 €) + doccia e sauna in piscina pubblica.',
          },
          {
            id: 'win-08', day: 8, date: '2027-02-27', title: 'Trondheim Corsa Ladestien (10 km) → E6 veloce (-110 €!) → Mo i Rana',
            from: 'Trondheim', to: 'Mo i Rana (E6 · NO)',
            lat: 66.3128, lon: 14.1428, km: 480, hours: '1h 15m corsa + 6h guida',
            surface: 'road', status: 'planned', tollEur: 0, stayEur: 0,
            sleep: 'Bivacco gratuito a nord di Mo i Rana verso il Circolo Polare (JB Space + 2kW)',
            notes: 'CORSA 7 (10 km): sentiero costiero innevato di Ladestien. Salire sulla E6 interna invece dei 6 traghetti Fv17 fa risparmiare ~110 € e ti regala +2 giorni pieni nell’Artico!',
          },
          {
            id: 'win-09', day: 9, date: '2027-02-28', title: 'Mo i Rana → Circolo Polare E6 → Saltstraumen → Bodø (Keiservarden 9 km)',
            from: 'Mo i Rana', to: 'Bodø / Saltstraumen (NO)',
            lat: 67.2804, lon: 14.4049, km: 230, hours: '3h 15m guida + 1h 30m corsa',
            surface: 'road', status: 'planned', tollEur: 0, stayEur: 0,
            sleep: 'Area gratuita vicino Bodø / Saltstraumen (dom sera: fai PIENO ECONOMICO Uno-X!)',
            notes: 'Superi il Circolo Polare Artico sull’altopiano di Saltfjellet! Sosta ai vortici di Saltstraumen. CORSA 8 (9 km): tramonto su Keiservarden guardando le Lofoten. Pieno domenica sera da Uno-X Bodø (minimo settimanale!).',
          },
          {
            id: 'win-10', day: 10, date: '2027-03-01', title: '⛴ Bodø → Moskenes (AutoPASS -50%!) · Reinebringen ramponi (6 km)',
            from: 'Bodø (NO)', to: 'Reine / Å, Isole Lofoten (NO)',
            lat: 67.9325, lon: 13.0886, km: 30, hours: '3h 30m nave + 2h ramponi',
            surface: 'ferry', status: 'planned', tollEur: 48, stayEur: 0,
            photo: './img/rb-lofoten-peaks.jpg',
            sleep: 'Area gratuita Reine / Å — 1ª NOTTE DI 14 CONSECUTIVE SOTTO L’OVALE AURORALE!',
            notes: 'Traghetto Torghatten Nord Bodø→Moskenes (<6 m): con AutoPASS for ferje ~48 € invece di 95 €! CORSA 9 CON RAMPONI (6 km vertical): Reinebringen (448 m, ramponi + piccozza!) sopra i rorbuer rossi di Reine!',
          },
          {
            id: 'win-11', day: 11, date: '2027-03-02', title: 'Lofoten Centro · Fredvang → Corsa ramponi Ryten (543 m) & Kvalvika (10 km)',
            from: 'Reine', to: 'Ramberg / Flakstad, Lofoten (NO)',
            lat: 68.0846, lon: 13.1066, km: 45, hours: '1h guida + 3h montagna',
            surface: 'trek', status: 'planned', tollEur: 0, stayEur: 0,
            sleep: 'Spiaggia artica di Ramberg / Flakstad (Aurora 360° dalla JB Space!)',
            notes: 'CORSA 10 CON RAMPONI / CIASPOLE (10 km): cresta innevata di Ryten (543 m) a strapiombo sulla baia bianca di Kvalvika Beach! Marzo è il picco della pesca allo Skrei.',
          },
          {
            id: 'win-12', day: 12, date: '2027-03-03', title: 'Lofoten Nord · Mannen / Himmeltindan ramponi (12 km) → Uttakleiv Beach',
            from: 'Ramberg', to: 'Uttakleiv / Haukland Beach (Lofoten)',
            lat: 68.2108, lon: 13.5210, km: 90, hours: '1h 45m guida + 3h 30m montagna',
            surface: 'trek', status: 'planned', tollEur: 0, stayEur: 0,
            sleep: 'Uttakleiv / Haukland Beach (spot Aurora #1 delle Lofoten!)',
            notes: 'CORSA 11 CON RAMPONI (12 km): anello costiero Uttakleiv–Haukland + salita fast & light su Mannen (400 m) o Himmeltindan (931 m se Varsom.no sicuro). Passaggio a Henningsvær.',
          },
          {
            id: 'win-13', day: 13, date: '2027-03-04', title: 'Lofoten Jolly Esplorazione · Festvågtind (541 m) o Sauna galleggiante Svolvær',
            from: 'Uttakleiv', to: 'Svolvær / Henningsvær (Lofoten)',
            lat: 68.2342, lon: 14.5683, km: 65, hours: '1h guida + 3h montagna',
            surface: 'trek', status: 'planned', tollEur: 0, stayEur: 18,
            sleep: 'Fiordo vicino Svolvær (Sauna artica galleggiante + tuffo nel mare + spesa Rema 1000!)',
            notes: 'GIORNO JOLLY ESPLORATIVO alle Lofoten! Salita fast & light su Festvågtind sopra Henningsvær oppure recupero meteo/Aurora. Pomeriggio: spesa fresca Rema 1000 (40 €) + sauna sul fiordo (18 €).',
          },
          {
            id: 'win-14', day: 14, date: '2027-03-05', title: 'Svolvær → ⛴ Fiskebøl–Melbu (-50%) → Vesterålen · Cresta Måtinden (10 km)',
            from: 'Svolvær (Lofoten)', to: 'Bleik / Andenes, Vesterålen (NO)',
            lat: 69.3143, lon: 16.1194, km: 205, hours: '3h 30m (incl. nave) + 2h corsa',
            surface: 'ferry', status: 'planned', tollEur: 8, stayEur: 10,
            sleep: 'Spiaggia bianca di Bleik / Andenes (doccia calda + lavatrice a gettoni ~10 €)',
            notes: 'Traghetto invernale Fiskebøl–Melbu (8 € con AutoPASS -50%!) e strada costiera Fv82. CORSA 13 (10 km): la cresta sull’oceano di Måtinden (408 m) sopra Bleik.',
          },
          {
            id: 'win-15', day: 15, date: '2027-03-06', title: 'Vesterålen → Ponte Finnsnes → Isola di Senja · Tungeneset & Ersfjordstranda',
            from: 'Andenes (Vesterålen)', to: 'Ersfjordstranda, Senja (NO)',
            lat: 69.4865, lon: 17.3924, km: 265, hours: '4h 15m guida + 1h corsa',
            surface: 'road', status: 'planned', tollEur: 0, stayEur: 0,
            photo: './img/rb-hero-aurora.jpg?v=3',
            sleep: 'Spiaggia bianca di Ersfjordstranda sotto i Denti del Diavolo (Okshornan + Aurora!)',
            notes: 'Ingresso invernale a Senja dal ponte di Finnsnes (strada 86+862 aperta H24). CORSA 14 (8 km): lungomare artico e promontorio di Tungeneset al tramonto rosa, poi notte Aurora sotto i Denti del Diavolo!',
          },
          {
            id: 'win-16', day: 16, date: '2027-03-07', title: 'Isola di Senja · Hesten (556 m) & Segla (639 m) alba ramponi + piccozza (9 km)',
            from: 'Ersfjordstranda', to: 'Fjordgård / Mefjordvær (Senja)',
            lat: 69.5072, lon: 17.5844, km: 30, hours: '35m guida + 3h 30m montagna',
            surface: 'trek', status: 'planned', tollEur: 0, stayEur: 0,
            sleep: 'Mefjordvær / Ersfjordstranda (JB Space muso al vento; chiudi Falcon se raffiche >30 km/h!)',
            notes: 'CORSA 15 FAST & LIGHT (9 km, ramponi + 1 piccozza): alba su Hesten davanti alla lama ghiacciata di Segla (verifica cornici e Varsom.no prima del filo di Segla!).',
          },
          {
            id: 'win-17', day: 17, date: '2027-03-08', title: 'Isola di Senja · Husfjellet (632 m) ramponi (10 km) + Piscina / Bucato',
            from: 'Mefjordvær', to: 'Skaland / Finnsnes (Senja)',
            lat: 69.4425, lon: 17.2950, km: 40, hours: '45m guida + 3h 30m montagna',
            surface: 'trek', status: 'planned', tollEur: 0, stayEur: 12,
            sleep: 'Bivacco panoramico Senja / Finnsnes (doccia calda + lavatrice ~12 € · dom sera pieno!)',
            notes: 'CORSA 16 CON RAMPONI / CIASPOLE (10 km): dorsale panoramica di Husfjellet (632 m) sopra Skaland! Domenica sera: fai il pieno Diesel Artico col prezzo più basso della settimana (usa DrivstoffAppen!).',
          },
          {
            id: 'win-18', day: 18, date: '2027-03-09', title: 'Senja → Ponte Finnsnes → Kvaløya · Corsa Sommarøy (9 km) → Ersfjordbotn',
            from: 'Senja / Finnsnes', to: 'Ersfjordbotn, Kvaløya (NO)',
            lat: 69.6944, lon: 18.6177, km: 210, hours: '3h 30m guida + 1h 30m corsa',
            surface: 'road', status: 'planned', tollEur: 0, stayEur: 0,
            sleep: 'Fiordo incassato di Ersfjordbotn (spot Aurora top a 25 min da Tromsø!)',
            notes: 'CORSA 17 (9 km): tra i ponti, le spiagge innevate di Sommarøy e la cima panoramica di Hillesøytoppen. Sera nel fiordo di Ersfjordbotn a caccia di Aurora!',
          },
          {
            id: 'win-19', day: 19, date: '2027-03-10', title: 'Kvaløya · Brosmetinden / Tromsø Fløya (10 km) → ⛴ Lyngen Alps (-50%)',
            from: 'Ersfjordbotn', to: 'Lyngseidet, Lyngen Alps (NO)',
            lat: 69.5762, lon: 20.2189, km: 135, hours: '2h 30m guida/nave + 2h 30m corsa',
            surface: 'ferry', status: 'planned', tollEur: 7, stayEur: 0,
            sleep: 'Riva del Lyngenfjord davanti ai ghiacciai artici (JB Space + riscaldatore 2kW)',
            notes: 'CORSA 18 CON RAMPONI (10 km): Brosmetinden (525 m) o Sherpatrappa / Fløya (671 m) sopra Tromsø! SPESA FRESCA #5 (35 €) al Rema 1000 fuori centro Tromsø + traghetto Breivikeidet–Svensby (7 € con AutoPASS -50%).',
          },
          {
            id: 'win-20', day: 20, date: '2027-03-11', title: 'Lyngen Alps · Blåvatnet ghiacciato & Rørnestinden Fast & Light (12 km)',
            from: 'Lyngseidet', to: 'Lyngen Alps / Koppangen (NO)',
            lat: 69.6805, lon: 20.1740, km: 35, hours: '40m guida + 4h 30m montagna',
            surface: 'trek', status: 'planned', tollEur: 0, stayEur: 0,
            photo: './img/rb-lyngen-glacier.jpg',
            sleep: 'Bivacco gratuito sul Lyngenfjord (picco assoluto Aurora pre-Equinozio!)',
            notes: 'CORSA / ALPINISMO 19 (12 km, ciaspole + ramponi + 1 piccozza + ARTVA/Varsom.no): lago glaciale ghiacciato Blåvatnet e spalla di Rørnestinden tra pareti di ghiaccio sul mare!',
          },
          {
            id: 'win-21', day: 21, date: '2027-03-12', title: 'Lyngen Alps Jolly · Kvalvikfjellet o Stortinden + 2ª Notte Ghiacciai',
            from: 'Koppangen', to: 'Lyngen Sud / Skibotn (NO)',
            lat: 69.3910, lon: 20.2680, km: 55, hours: '1h guida + 4h montagna',
            surface: 'trek', status: 'planned', tollEur: 0, stayEur: 0,
            sleep: 'Fiordo secco di Skibotn (microclima limpidissimo stile Abisko per l’Aurora!)',
            notes: '2° GIORNO JOLLY ARTICO! Puoi salire una seconda vetta sulle Alpi di Lyngen oppure spostarti a Skibotn (uno dei cieli più sereni della Norvegia del Nord) per una notte di Aurora indimenticabile.',
          },
          {
            id: 'win-22', day: 22, date: '2027-03-13', title: 'Skibotn / Lyngen → Narvik (Ofotfjord) · Jolly Aurora Abisko a 75 km',
            from: 'Skibotn / Lyngen (NO)', to: 'Narvik / Ofotfjord (NO)',
            lat: 68.4385, lon: 17.4272, km: 225, hours: '3h 15m guida + 1h 30m corsa',
            surface: 'road', status: 'planned', tollEur: 0, stayEur: 0,
            sleep: 'Bivacco panoramico sull’Ofotfjord vicino Narvik (o 1 notte jolly ad Abisko se coperto!)',
            notes: 'Restiamo 100% in Norvegia! CORSA 20 CON RAMPONI (9 km): salita su Linken / Fagernesfjellet sopra il fiordo di Narvik. JOLLY METEO AURORA: se sulla costa è nuvoloso, Abisko dista solo 75 km oltre confine — fai 1 notte lì per cielo limpido e rientri subito in Norvegia!',
          },
          {
            id: 'win-23', day: 23, date: '2027-03-14', title: 'Narvik → ⛴ Bognes–Skarberget (-50%) → Circolo Polare → Mo i Rana',
            from: 'Narvik (NO)', to: 'Mo i Rana (E6 · NO)',
            lat: 66.3128, lon: 14.1428, km: 455, hours: '6h 15m (incl. ferry) + 1h corsa',
            surface: 'ferry', status: 'planned', tollEur: 18, stayEur: 0,
            sleep: 'Bivacco gratuito vista fiordo a Mo i Rana (pieno dom sera con DrivstoffAppen!)',
            notes: 'Traghetto panoramico Bognes–Skarberget (~10 € con AutoPASS -50%!) tra le pareti dello Stetind. CORSA 21 (8 km): sosta trail sul Circolo Polare Artico (Saltfjellet) al tramonto!',
          },
          {
            id: 'win-24', day: 24, date: '2027-03-15', title: 'Mo i Rana → E6 sud → Trondheim (Bymarka + Spesa Kiwi + Sauna 7 €)',
            from: 'Mo i Rana (NO)', to: 'Trondheim (NO)',
            lat: 63.4305, lon: 10.3951, km: 480, hours: '6h 15m guida + 1h corsa',
            surface: 'road', status: 'planned', tollEur: 12, stayEur: 10,
            sleep: 'Area tranquilla fuori centro Trondheim (doccia calda + sauna piscina comunale ~7 €!)',
            notes: 'CORSA 22 (8 km): anello nei boschi innevati di Bymarka sopra Trondheim. SPESA FRESCA #6 (40 €) al Kiwi / Rema 1000 prima di scendere sulla spettacolare Costa Ovest!',
          },
          {
            id: 'win-25', day: 25, date: '2027-03-16', title: 'Trondheim → Atlantic Ocean Road (Atlanterhavsveien) → ⛴ Ålesund',
            from: 'Trondheim (NO)', to: 'Ålesund (NO)',
            lat: 62.4722, lon: 6.1495, km: 315, hours: '4h 45m (incl. ferry) + 1h corsa',
            surface: 'ferry', status: 'planned', tollEur: 22, stayEur: 0,
            sleep: 'Area panoramica vista oceano fuori Ålesund / Godøya (faro Alnes)',
            notes: 'TAPPA SPETTACOLO! Attraversi la celebre Atlantic Ocean Road (ponti sospesi sulle onde!) con sosta corsa 23 (8 km) sulle passerelle e sulle scogliere di Alnes/Godøya. Traghetti Halsa–Kanestraum e Vestnes–Molde (-50% AutoPASS!).',
          },
          {
            id: 'win-26', day: 26, date: '2027-03-17', title: 'Ålesund → Alpi di Sunnmøre (Hjørundfjord) → Ghiacciaio Briksdalsbreen',
            from: 'Ålesund (NO)', to: 'Loen / Olden (Briksdalsbreen · NO)',
            lat: 61.6634, lon: 6.8190, km: 165, hours: '3h (incl. ferry) + 3h montagna',
            surface: 'trek', status: 'planned', tollEur: 12, stayEur: 0,
            photo: './img/rb-lyngen-glacier.jpg',
            sleep: 'Valle di Oldedalen sotto il ghiacciaio (bivacco libero vista cascate ghiacciate!)',
            notes: 'CORSA / ALPINISMO 24 (10 km, ramponi + piccozza): attraversi le Alpi di Sunnmøre (Hjørundfjord, mecca norvegese dello scialpinismo sul mare!) e sali a piedi fino alla lingua azzurra del ghiacciaio Briksdalsbreen (Jostedalsbreen), aperta anche a marzo!',
          },
          {
            id: 'win-27', day: 27, date: '2027-03-18', title: 'Olden → Sognefjord (⛴ Mannheller–Fodnes) → E16 (sempre aperta!) → Larvik',
            from: 'Loen / Olden (NO)', to: 'Larvik porto (NO)',
            lat: 59.0533, lon: 10.0352, km: 515, hours: '7h 15m (incl. ferry) + 1h corsa',
            surface: 'ferry', status: 'planned', tollEur: 28, stayEur: 10,
            sleep: 'Area sosta vicino porto Larvik (pronto per nave mattutina alle 08:00!)',
            notes: 'Evita Hardangervidda (spesso chiusa per vento a marzo) e scendi sulla sicura E16 via Sogndal, Lærdal e Valdres fino a Larvik! CORSA 25 (7 km): sgranchimento sul Sognefjord o sul lungomare di Larvik. Fai gli ultimi acquisti e consuma le scorte!',
          },
          {
            id: 'win-28', day: 28, date: '2027-03-19', title: 'Larvik ⛴ Hirtshals (>2,00 m · A/R!) → Danimarca → Soltau / Amburgo sud',
            from: 'Larvik (NO)', to: 'Soltau / Lüneburg Heath (DE)',
            lat: 52.9760, lon: 9.8450, km: 580, hours: '3h 45m nave + 6h 15m guida',
            surface: 'ferry', status: 'planned', tollEur: 160, stayEur: 10,
            sleep: 'Area sosta tranquilla fuori Umweltzone a Soltau / Lüneburg (10 €)',
            notes: 'Traghetto mattutino 08:00 Larvik→Hirtshals (Color Line SuperSpeed, fascia ALTEZZA >2,00 m! Prenotando A/R Hirtshals–Kristiansand + Larvik–Hirtshals risparmi). Arrivo a Hirtshals 11:45, pieno economico in DK/DE (fuori autostrada!) e discesa fino a Soltau. CORSA 26 (7 km): boschi della Landa di Luneburgo.',
          },
          {
            id: 'win-29', day: 29, date: '2027-03-20', title: 'Equinozio! Soltau → Baviera / Innsbruck (Corsa 8 km + PIENO AUSTRIA!)',
            from: 'Soltau (DE)', to: 'Innsbruck / Brennero (AT)',
            lat: 47.2692, lon: 11.4041, km: 760, hours: '8h guida + 45m corsa',
            surface: 'road', status: 'planned', tollEur: 12, stayEur: 10,
            sleep: 'Area camper Tirolo / Brennero (10 € · ultimo pieno economico Austria!)',
            notes: 'Equinozio di Primavera! Discesa a 95–100 km/h (evita centri Umweltzone in DE e rifornisci sempre fuori Autobahn). CORSA 27 (8 km): boschi o lago nei pressi di Innsbruck. PIENO A RASO IN AUSTRIA (~1,55 €/L) prima del Brennero!',
          },
          {
            id: 'win-30', day: 30, date: '2027-03-21', title: 'Innsbruck → Passo del Brennero → Rientro diretto a Cassino (03043)!',
            from: 'Innsbruck (AT)', to: 'Cassino (03043)',
            lat: 41.4900, lon: 13.8300, km: 840, hours: '8h 45m',
            surface: 'road', status: 'planned', tollEur: 66, stayEur: 0,
            sleep: 'Casa — Cassino 03043! (Domenica 21 Mar · 2° Stipendio · 100% Norvegia A/R!)',
            notes: 'ZERO SOSTE IN ITALIA: Brennero (12 €) + A22/A1 (54 €) domenica senza TIR fino a Cassino 03043! Un anello epico 100% Norvegia (zero Svezia/Finlandia), fiordi e ghiacciai fino all’ultimo giorno e rientro perfetto il 21 Marzo!',
          },
        ],
        checklist: [
          { id: 'wc-01', cat: 'Duster +5cm & Meccanica Artica (No FAP/EGR)', text: '4 gomme INVERNALI vere 3PMSF + catene rapide + convergenza fresca + controllo 4 cuffie semiassi (+5 cm!)', kg: 9, done: false },
          { id: 'wc-02', cat: 'Duster +5cm & Meccanica Artica (No FAP/EGR)', text: 'Test batteria (>=720A CCA / AGM) + controllo 4 candelette + tagliando 5W-30 sintetico & filtro gasolio NUOVO', kg: 0, done: false },
          { id: 'wc-03', cat: 'Duster +5cm & Meccanica Artica (No FAP/EGR)', text: 'Copertura metà mascherina radiatore (senza EGR scalda lento!) + termostato + antigelo -35°C + additivo antigelo', kg: 3, done: false },
          { id: 'wc-04', cat: 'James Baroud Space + Tendalino Falcon + 2kW', text: 'Tenda da tetto James Baroud Space + tendalino Falcon con pareti + kit isolante termico & rete 3D anticondensa', kg: 100, done: false },
          { id: 'wc-05', cat: 'James Baroud Space + Tendalino Falcon + 2kW', text: 'Riscaldatore portatile gasolio 2kW + power station LiFePO4 500–1000Wh (mai batteria motore!) + tubo prolunga', kg: 18, done: false },
          { id: 'wc-06', cat: 'James Baroud Space + Tendalino Falcon + 2kW', text: 'Rilevatore Monossido di Carbonio (CO) a batteria in tenda + viti da ghiaccio & avvitatore 18V per pareti Falcon', kg: 3.5, done: false },
          { id: 'wc-07', cat: 'Cambusa & Peso (Solo 22–25 kg da Cassino!)', text: 'Carboidrati & proteine secche da casa: pasta, riso, avena (6 kg) + tonno, sgombro, legumi e sughi in busta (7 kg)', kg: 13, done: false },
          { id: 'wc-08', cat: 'Cambusa & Peso (Solo 22–25 kg da Cassino!)', text: 'Energia & condimenti: 1L olio EVO, parmigiano sottovuoto, 1 kg caffè moka, 4 kg frutta secca/cioccolato/barrette', kg: 9, done: false },
          { id: 'wc-09', cat: 'Cambusa & Peso (Solo 22–25 kg da Cassino!)', text: 'Solo 5 L acqua alla partenza (riempi gratis la tanica da 10–15 L nei distributori nordici e tienila in abitacolo!)', kg: 5, done: false },
          { id: 'wc-10', cat: 'Cambusa & Peso (Solo 22–25 kg da Cassino!)', text: 'Fornello benzina/gas invernale propano-isobutano + moka + pentolino + thermos 1L (no vetro pesante!)', kg: 3.5, done: false },
          { id: 'wc-11', cat: 'Alpinismo Fast & Light & Corsa Quotidiana', text: 'Ramponi 12 punte + ramponcini trail ghiaccio + 1 piccozza leggera (Petzl Ride/Gully) + ciaspole leggere', kg: 4.5, done: false },
          { id: 'wc-12', cat: 'Alpinismo Fast & Light & Corsa Quotidiana', text: 'ARTVA + Pala + Sonda (pendii >30° Lyngen/Senja/Lofoten) + controllo quotidiano bollettino Varsom.no', kg: 1.5, done: false },
          { id: 'wc-13', cat: 'Alpinismo Fast & Light & Corsa Quotidiana', text: 'Scarponi ramponabili + scarpe trail GTX + guscio Gore-Tex + piumino expedition + sacco a pelo -15°C', kg: 9, done: false },
          { id: 'wc-14', cat: 'Traghetti (>2,00 m), AutoPASS & Risparmio', text: 'Prenota A/R Hirtshals→Kristiansand (22 Feb) + Larvik→Hirtshals (19 Mar) fascia ALTEZZA >2,00 m + Bodø→Moskenes (28 Feb)', kg: 0, done: false },
          { id: 'wc-15', cat: 'Traghetti (>2,00 m), AutoPASS & Risparmio', text: 'Registra targa su Epass24 + AutoPASS for ferje (-50% traghetti NO!) + app DrivstoffAppen (pieni dom sera/lun mattina)', kg: 0, done: false },
          { id: 'wc-16', cat: 'Traghetti (>2,00 m), AutoPASS & Risparmio', text: 'Vignetta digitale Austria ASFINAG (20 Feb + 20 Mar) + docce/saune piscine comunali (svømmehall 5–8 €)', kg: 0, done: false },
          { id: 'wc-17', cat: 'Foto Aurora, Navigazione & Sicurezza', text: 'Treppiede + grandangolo luminoso + batterie extra tenute al caldo + Garmin + GPX OsmAnd offline', kg: 3, done: false },
        ],
      },
      {
        id: 'rb-scandinavia-30gg',
        name: 'Gran Giro Scandinavia 30gg · Autunno (22 Set → 21 Ott · Cassino 03043)',
        subtitle: 'Anello antiorario autunnale di 30 giorni (22 Settembre → 21 Ottobre, 2 stipendi il 21) con passi alpini ancora aperti: Abisko → Lyngen → Senja → Stetind → Lofoten → Fv17 → Strada Atlantica → Aursjøvegen 4x4 → Galdhøpiggen 2.469 m → Bergen → Preikestolen.',
        season: '22 Settembre – 21 Ottobre (Equinozio Autunno)',
        startDate: '2027-09-22',
        vehicle: 'Dacia Duster 4x4 1.5 dCi (280k km · 115 km/h autostrada)',
        consumptionL100: 7.5,
        fuelPriceEur: 1.90,
        foodPerDayEur: 30,
        crew: 1,
        stages: [
          {
            id: 'sc-01', day: 1, date: '2027-09-22', title: 'Cassino (03043) → Passo del Brennero → Rosenheim (DE)',
            from: 'Cassino (03043)', to: 'Rosenheim / Baviera sud (DE)',
            lat: 47.8561, lon: 12.1289, km: 860, hours: '8h 45m',
            surface: 'road', status: 'planned', tollEur: 76, stayEur: 15,
            sleep: 'Area sosta camper Rosenheim / Chiemsee (DE)',
            notes: 'Partenza il giorno dopo lo stipendio del 21! Tieni 110–115 km/h in autostrada (~14 km/L invece di 10 km/L a 140 km/h). Vignetta Austria 10 gg (12 €) + Brennero (12 €) + A1/A22 (52 €). Fai pieno gasolio in Austria prima di entrare in Germania.',
          },
          {
            id: 'sc-02', day: 2, date: '2027-09-23', title: 'Baviera → Amburgo → Puttgarden → Rødby → Ponte Øresund → Malmö',
            from: 'Rosenheim (DE)', to: 'Malmö / Svezia sud (SE)',
            lat: 55.6050, lon: 13.0038, km: 920, hours: '9h 30m (incl. nave 45m)',
            surface: 'ferry', status: 'planned', tollEur: 130, stayEur: 0,
            sleep: 'Area sosta libera a nord di Malmö / Helsingborg (Park4Night)',
            notes: 'Autobahn tedesca gratuita. Traghetto Scandlines Puttgarden → Rødby (45 min) + Ponte Øresund fino a Malmö. Pieno gasolio in Germania prima dell’imbarco. Nota: in Svezia il diritto di campeggio libero (Allemansrätten) vale già da subito!',
          },
          {
            id: 'sc-03', day: 3, date: '2027-09-24', title: 'Malmö → Stoccolma bypass (E4) → Sundsvall (Golfo di Botnia)',
            from: 'Malmö (SE)', to: 'Sundsvall (SE)',
            lat: 62.3908, lon: 17.3069, km: 960, hours: '9h 45m',
            surface: 'road', status: 'planned', tollEur: 0, stayEur: 0,
            sleep: 'Bivacco libero su lago o costa del Golfo di Botnia (Allemansrätten)',
            notes: 'Tappa di trasferimento pura su E4 scorrevole e gratuita (110 km/h costanti, consumi ottimi). Fai qui una bella spesa supermercato svedese (ICA / Lidl): costa quasi la metà rispetto alla Norvegia!',
          },
          {
            id: 'sc-04', day: 4, date: '2027-09-25', title: 'Sundsvall → Luleå → Circolo Polare Artico → Kiruna',
            from: 'Sundsvall (SE)', to: 'Kiruna (Lapponia svedese)',
            lat: 67.8558, lon: 20.2253, km: 860, hours: '9h 15m',
            surface: 'road', status: 'planned', tollEur: 0, stayEur: 0,
            sleep: 'Spiazzo tranquillo nei boschi a ovest di Kiruna verso Abisko',
            notes: 'Superi il Circolo Polare Artico (66°33’N)! Attenzione alle renne libere sulla carreggiata E10. Prima vera notte dentro l’ovale aurorale: controlla l’app Aurora / Kp index prima di dormire!',
          },
          {
            id: 'sc-05', day: 5, date: '2027-09-26', title: 'Kiruna → Abisko · Fast & Light su Nuolja (1.164 m) & Slåttatjåkka',
            from: 'Kiruna (SE)', to: 'Abisko National Park (Torneträsk)',
            lat: 68.3495, lon: 18.8312, km: 95, hours: '1h 15m + 5h montagna',
            surface: 'trek', status: 'planned', tollEur: 0, stayEur: 0,
            sleep: 'Sponde del Lago Torneträsk / Björkliden (pieno Blue Hole Aurora!)',
            notes: 'Fine del trasferimento veloce! Salita fast & light (~12 km, D+ 850 m) su cresta artica con vista sul Lapporten. Abisko ha il microclima più limpido d’Europa: notte dedicata all’Aurora Boreale riflessa sul lago.',
          },
          {
            id: 'sc-06', day: 6, date: '2027-09-27', title: 'Abisko / Riksgränsen · Låkktatjåkka (1.404 m) Fast & Light + Aurora',
            from: 'Abisko', to: 'Björkliden / Riksgränsen (SE)',
            lat: 68.4270, lon: 18.1260, km: 35, hours: '40m + 6h montagna',
            surface: 'trek', status: 'planned', tollEur: 0, stayEur: 0,
            sleep: 'Altopiano di Björkliden / confine norvegese (zero luci artificiali)',
            notes: 'Giornata piena di montagna artica (o riserva meteo Aurora): salita veloce con ramponi e piccozza leggera verso il rifugio più alto di Svezia (Låkktatjåkka 1.228 m) e cresta sovrastante. Ultimo pieno gasolio in Svezia prima della Norvegia.',
          },
          {
            id: 'sc-07', day: 7, date: '2027-09-28', title: 'Abisko → Confine Norvegia → Lyngen Alps (Svensby / Lyngseidet)',
            from: 'Riksgränsen (SE)', to: 'Lyngen Alps (NO)',
            lat: 69.5762, lon: 20.2189, km: 225, hours: '3h 15m',
            surface: 'ferry', status: 'planned', tollEur: 14, stayEur: 0,
            sleep: 'Riva del Lyngenfjord (Svensby / Koppangen) davanti ai ghiacciai',
            notes: 'Ingresso in Norvegia con vista immediata sui fiordi artici! Targa già registrata su Epass24 / FerryPay. Breve traghetto Svensby–Breivikeidet (o giro via Nordkjosbotn senza traghetto).',
          },
          {
            id: 'sc-08', day: 8, date: '2027-09-29', title: 'Lyngen Alps · Kavringtinden (1.289 m) o Rørnestinden (1.041 m) Fast & Light',
            from: 'Lyngseidet', to: 'Lyngen Alps / Lago Blåvatnet',
            lat: 69.6805, lon: 20.1740, km: 30, hours: '35m + 5–6h alpinismo',
            surface: 'trek', status: 'planned', tollEur: 0, stayEur: 0,
            sleep: 'Bivacco in tenda al lago glaciale Blåvatnet o riva fiordo',
            notes: 'ALPINISMO ARTICO FAST & LIGHT (1 piccozza + ramponi): partenza quasi dal livello del mare, 1.000–1.280 m D+ tra neve dura e ghiacciai sospesi sull’oceano! Controlla bollettino Varsom.no se ha nevicato.',
          },
          {
            id: 'sc-09', day: 9, date: '2027-09-30', title: 'Lyngen → Tromsø (spesa) → Traghetto → Isola di Senja (Ersfjordstranda)',
            from: 'Lyngen Alps', to: 'Ersfjordstranda, Isola di Senja (NO)',
            lat: 69.4865, lon: 17.3924, km: 175, hours: '3h 30m (incl. nave)',
            surface: 'ferry', status: 'planned', tollEur: 22, stayEur: 0,
            sleep: 'Spiaggia bianca di Ersfjordstranda sotto i Denti del Diavolo (Okshornan)',
            notes: 'Passaggio a Tromsø per rifornimento cambusa/acqua. Traghetto Brensholmen → Botnhamn (verifica orari autunnali su tromskortet.no; se fermo, giro via Finnsnes +1h15). Tramonto e notte Aurora ad Ersfjordstranda!',
          },
          {
            id: 'sc-10', day: 10, date: '2027-10-01', title: 'Isola di Senja · Segla (639 m) & Hesten all’alba con ramponi',
            from: 'Ersfjordstranda', to: 'Fjordgård / Segla (Senja)',
            lat: 69.5072, lon: 17.5844, km: 25, hours: '30m + 4h montagna',
            surface: 'trek', status: 'planned', tollEur: 0, stayEur: 0,
            sleep: 'Ersfjordstranda o belvedere Tungeneset / Mefjordvær',
            notes: 'Corsa/salita fast & light all’alba su Hesten (per la vista iconica sulla lama di Segla) e cresta di Segla (639 m a picco sul mare) con ramponcini/ramponi se ghiacciata. Pomeriggio relax e seconda notte di caccia all’Aurora.',
          },
          {
            id: 'sc-11', day: 11, date: '2027-10-02', title: 'Isola di Senja · Breitinden (1.001 m, tetto di Senja) o Jolly Meteo',
            from: 'Mefjordvær', to: 'Breitinden / Senja sud',
            lat: 69.3765, lon: 17.6140, km: 35, hours: '45m + 5h montagna',
            surface: 'trek', status: 'planned', tollEur: 0, stayEur: 25,
            sleep: 'Campeggio caldo su Senja (doccia calda, bucato e ricarica batterie)',
            notes: 'La vetta più alta di Senja (cresta aerea stupenda con 1 piccozza leggera e ramponi) — oppure giornata jolly di riposo/meteo se hai aspettato il sereno. Doccia calda e check rapido livelli Duster.',
          },
          {
            id: 'sc-12', day: 12, date: '2027-10-03', title: 'Senja → Finnsnes → Narvik → Tysfjord / Stetind (1.392 m)',
            from: 'Senja', to: 'Tysfjord / Base di Stetind (NO)',
            lat: 68.1650, lon: 16.5930, km: 245, hours: '3h 45m',
            surface: 'road', status: 'planned', tollEur: 0, stayEur: 0,
            sleep: 'Bivacco libero in riva al Tysfjord esattamente sotto la parete di Stetind',
            notes: 'Scendi verso sud attraverso i fiordi di Narvik fino all’obelisco di granito più iconico di Norvegia: Stetind (1.392 m). Notte silenziosa sotto la parete.',
          },
          {
            id: 'sc-13', day: 13, date: '2027-10-04', title: 'Stetind (Halls Fortopp 1.314 m Fast & Light) → Svolvær (Lofoten)',
            from: 'Stetind / Tysfjord', to: 'Svolvær, Isole Lofoten (NO)',
            lat: 68.2342, lon: 14.5683, km: 195, hours: '5h montagna + 3h guida',
            surface: 'trek', status: 'planned', tollEur: 0, stayEur: 0,
            sleep: 'Spiazzo vista fiordo vicino Svolvær / Kabelvåg (Lofoten)',
            notes: 'Mattina: salita fast & light (~1.250 m D+) fino alla spalla panoramica Halls Fortopp (1.314 m; la cresta finale di vetta richiede corda). Pomeriggio: ingresso trionfale alle Lofoten lungo la E10!',
          },
          {
            id: 'sc-14', day: 14, date: '2027-10-05', title: 'Lofoten Nord · Henningsvær → Himmeltindan (931 m) → Uttakleiv Beach',
            from: 'Svolvær', to: 'Uttakleiv / Haukland Beach (Lofoten)',
            lat: 68.2108, lon: 13.5210, km: 95, hours: '1h 50m + 4h montagna',
            surface: 'trek', status: 'planned', tollEur: 0, stayEur: 0,
            sleep: 'Uttakleiv Beach / Haukland Beach (spot Aurora #1 delle Lofoten!)',
            notes: 'Sosta veloce al villaggio su scogli di Henningsvær, poi salita fast & light su Himmeltindan (931 m) partendo direttamente dalla spiaggia bianca di Haukland. Notte sul mare ad Uttakleiv.',
          },
          {
            id: 'sc-15', day: 15, date: '2027-10-06', title: 'Lofoten Centro · Fredvang → Ryten (543 m) & Kvalvika Beach',
            from: 'Uttakleiv', to: 'Fredvang / Ramberg (Lofoten)',
            lat: 68.0846, lon: 13.1066, km: 55, hours: '1h 10m + 4h montagna',
            surface: 'trek', status: 'planned', tollEur: 0, stayEur: 0,
            sleep: 'Bivacco in tenda sopra Kvalvika Beach o Duster a Ramberg/Flakstad',
            notes: 'I ponti panoramici di Fredvang e salita fast & light con ramponcini su Ryten (543 m) affacciato sulla spiaggia selvaggia di Kvalvika. Se il meteo è limpido, bivacco in tenda in cresta sotto l’Aurora!',
          },
          {
            id: 'sc-16', day: 16, date: '2027-10-07', title: 'Lofoten Sud · Hermannsdalstinden (1.029 m) o Reinebringen & Å',
            from: 'Ramberg', to: 'Reine / Moskenes (Lofoten)',
            lat: 67.9325, lon: 13.0886, km: 45, hours: '1h 00m + 6h montagna',
            surface: 'trek', status: 'planned', tollEur: 0, stayEur: 25,
            sleep: 'Moskenes Camping (doccia calda prima del traghetto)',
            notes: 'Grande classica fast & light sul tetto di Moskenesøya (Hermannsdalstinden 1.029 m) oppure cresta di Reinebringen con vista sui rorbuer rossi di Reine e villaggio di Å.',
          },
          {
            id: 'sc-17', day: 17, date: '2027-10-08', title: 'Lofoten Jolly Meteo + Traghetto serale Moskenes → Bodø',
            from: 'Moskenes (Lofoten)', to: 'Bodø (NO)',
            lat: 67.2804, lon: 14.4049, km: 20, hours: '30m + 3h 30m nave',
            surface: 'ferry', status: 'planned', tollEur: 95, stayEur: 0,
            sleep: 'Area sosta tranquilla appena a sud di Bodø verso Saltstraumen',
            notes: 'Mattina/pomeriggio di margine alle Lofoten (per meteo o ultimo trekking). Prenota il traghetto Torghatten Nord Moskenes → Bodø (3h30 sul Vestfjorden) con anticipo!',
          },
          {
            id: 'sc-18', day: 18, date: '2027-10-09', title: 'Bodø → Saltstraumen → Kystriksveien (Fv17) → Svartisen → Kilboghamn',
            from: 'Bodø', to: 'Kilboghamn (Fv17 · Circolo Polare)',
            lat: 66.4892, lon: 13.2269, km: 215, hours: '4h 30m (incl. 2 traghetti)',
            surface: 'ferry', status: 'planned', tollEur: 36, stayEur: 0,
            sleep: 'Bivacco libero panoramico lungo la Fv17 vista ghiacciaio/fiordi',
            notes: 'Inizia la leggendaria Fv17 Kystriksveien (la strada costiera più bella del mondo)! Vortici di marea di Saltstraumen, vista sul ghiacciaio Svartisen e riattraversamento del Circolo Polare Artico sul traghetto Jektvik–Kilboghamn.',
          },
          {
            id: 'sc-19', day: 19, date: '2027-10-10', title: 'Fv17 · Kilboghamn → Monti Sette Sorelle → Brønnøysund (Torghatten)',
            from: 'Kilboghamn', to: 'Brønnøysund / Torghatten (Fv17)',
            lat: 65.3987, lon: 12.0894, km: 235, hours: '4h 50m (incl. 2 traghetti)',
            surface: 'ferry', status: 'planned', tollEur: 38, stayEur: 0,
            sleep: 'Area panoramica sotto la montagna forata di Torghatten',
            notes: 'Seconda tappa sulla Fv17: se hai gambe fresche, salita veloce di 2h30 su una delle cime delle Sette Sorelle (Syv Søstre, 1.000 m dal mare!) a Sandnessjøen, poi tramonto a Torghatten.',
          },
          {
            id: 'sc-20', day: 20, date: '2027-10-11', title: 'Fv17 · Brønnøysund → Steinkjer → Trondheim',
            from: 'Brønnøysund', to: 'Trondheim (NO)',
            lat: 63.4305, lon: 10.3951, km: 355, hours: '5h 40m (incl. 2 traghetti)',
            surface: 'ferry', status: 'planned', tollEur: 34, stayEur: 25,
            sleep: 'Area camper / Campeggio Trondheim (doccia calda, lavatrice e spesa)',
            notes: 'Ultimi due traghetti della Fv17 e arrivo nella vivace Trondheim (case su palafitte di Bakklandet e cattedrale di Nidaros). Ottima tappa tecnica per ricaricare scorte e fare bucato.',
          },
          {
            id: 'sc-21', day: 21, date: '2027-10-12', title: 'Trondheim → Kristiansund → Atlanterhavsveien (Strada Atlantica) → Molde',
            from: 'Trondheim', to: 'Averøy / Molde (NO)',
            lat: 63.0169, lon: 7.3490, km: 245, hours: '4h 15m',
            surface: 'ferry', status: 'planned', tollEur: 18, stayEur: 0,
            sleep: 'Spiazzo sull’oceano presso Eldhusøya / Strada Atlantica',
            notes: 'Traghetto Halsa–Kanestraum, poi la celebre Strada Atlantica (Atlanterhavsveien) con il ponte curvo Storseisundet sospeso sulle onde d’ottobre!',
          },
          {
            id: 'sc-22', day: 22, date: '2027-10-13', title: 'Molde → Aursjøvegen (70 km pista 4x4!) → Åndalsnes / Romsdalen',
            from: 'Molde / Sunndalsøra', to: 'Åndalsnes / Trollveggen (NO)',
            lat: 62.5675, lon: 7.6871, km: 220, hours: '4h 45m',
            surface: 'offroad', status: 'planned', tollEur: 15, stayEur: 0,
            sleep: 'Bivacco libero nella valle Romsdalen sotto la parete Trollveggen',
            notes: 'PERLA OFF-ROAD: pista gravel alpina Aursjøvegen (70 km tra canyon, cascata Mardalsfossen e tunnel scavati nella roccia). Controlla apertura autunnale su vegvesen.no (in caso di chiusura neve, passaggio diretto via E136 lungo il fiordo!).',
          },
          {
            id: 'sc-23', day: 23, date: '2027-10-14', title: 'Åndalsnes → Trollstigen → Geirangerfjord → Gamle Strynefjellsvegen → Lom',
            from: 'Åndalsnes', to: 'Lom / Jotunheimen (NO)',
            lat: 61.8380, lon: 8.5681, km: 195, hours: '4h 20m',
            surface: 'offroad', status: 'planned', tollEur: 18, stayEur: 0,
            sleep: 'Spiazzo tranquillo lungo la valle Visdalen verso Spiterstulen',
            notes: 'Giornata di grandi passi: Trollstigen → traghetto Linge–Eidsdal → Geirangerfjord → sterrata storica Gamle Strynefjellsvegen (27 km) fino a Lom. (Se a metà ottobre Trollstigen o Fv258 fossero chiuse per neve, alternativa asfaltata aperta tutto l’anno: E136 + Rv15!)',
          },
          {
            id: 'sc-24', day: 24, date: '2027-10-15', title: 'Jotunheimen · Galdhøpiggen (2.469 m, tetto Scandinavia) da Spiterstulen',
            from: 'Lom / Visdalen', to: 'Spiterstulen → Galdhøpiggen 2.469 m',
            lat: 61.6365, lon: 8.3125, km: 40, hours: '1h guida + 6h alpinismo',
            surface: 'trek', status: 'planned', tollEur: 12, stayEur: 0,
            sleep: 'Bivacco in quota presso Spiterstulen o passo Sognefjellet (1.434 m)',
            notes: 'GRANDE SALITA FAST & LIGHT (1 piccozza + ramponi): da Spiterstulen sali al tetto della Scandinavia (2.469 m · 1.360 m D+) su cresta nevosa pulita SENZA crepacci, ideale in solitaria! (Evita la via da Juvasshytta se sei da solo.)',
          },
          {
            id: 'sc-25', day: 25, date: '2027-10-16', title: 'Lom → Sognefjellet (1.434 m) → Aurlandsfjellet (Snow Road) → Flåm',
            from: 'Lom / Jotunheimen', to: 'Flåm / Aurlandsfjord (NO)',
            lat: 60.8638, lon: 7.1140, km: 225, hours: '4h 30m',
            surface: 'ferry', status: 'planned', tollEur: 16, stayEur: 0,
            sleep: 'Balcone panoramico Aurlandsfjellet / Stegastein o valle di Flåm',
            notes: 'Sognefjellet (passo più alto del Nord Europa), traghetto Mannheller–Fodnes, chiesa in legno di Borgund e Snow Road Fv243 sopra il tunnel di Lærdal (in caso di neve sul passo c’è sempre il tunnel da 24,5 km aperto H24).',
          },
          {
            id: 'sc-26', day: 26, date: '2027-10-17', title: 'Flåm → Bergen (Bryggen) → Hardangerfjord → Odda',
            from: 'Flåm', to: 'Odda (Hardangerfjord)',
            lat: 60.0691, lon: 6.5456, km: 295, hours: '5h 00m',
            surface: 'road', status: 'planned', tollEur: 18, stayEur: 25,
            sleep: 'Odda Camping (ultima doccia calda e preparazione rientro)',
            notes: 'Mattina a Bergen (molo storico Bryggen e mercato del pesce), poi rientro lungo la riva nord dell’Hardangerfjord, cascata Steinsdalsfossen e ponte Hardangerbrua fino a Odda.',
          },
          {
            id: 'sc-27', day: 27, date: '2027-10-18', title: 'Odda → Ryfylke (Rv13) → Låtefossen → Preikestolen (604 m)',
            from: 'Odda', to: 'Preikestolen Basecamp (NO)',
            lat: 58.9864, lon: 6.1904, km: 225, hours: '4h 30m + 2h30 trek',
            surface: 'ferry', status: 'planned', tollEur: 41, stayEur: 0,
            sleep: 'Bivacco libero nei boschi vicino Jørpeland / Ryfylke',
            notes: 'Cascata Låtefossen, National Scenic Route Ryfylke (Rv13) + traghetto Nesvik–Hjelmeland (16 €). Parcheggio Preikestolen (25 €) e salita pomeridiana sul pulpito di roccia a picco sul Lysefjord (ad ottobre quasi deserto!).',
          },
          {
            id: 'sc-28', day: 28, date: '2027-10-19', title: 'Preikestolen → Kristiansand → Traghetto Hirtshals → Flensburg (DE)',
            from: 'Preikestolen (NO)', to: 'Flensburg (DE)',
            lat: 54.7937, lon: 9.4469, km: 495, hours: '5h 30m + 2h 15m nave',
            surface: 'ferry', status: 'planned', tollEur: 135, stayEur: 0,
            sleep: 'Area sosta confine Danimarca–Germania (Flensburg)',
            notes: 'Trasferimento mattutino fino al porto di Kristiansand, imbarco Fjord Line / Color Line verso Hirtshals (2h15, prenota prima!) e discesa nello Jutland fino al confine tedesco.',
          },
          {
            id: 'sc-29', day: 29, date: '2027-10-20', title: 'Flensburg (DE) → Amburgo → Monaco → Innsbruck (AT)',
            from: 'Flensburg (DE)', to: 'Innsbruck / Tirolo (AT)',
            lat: 47.2692, lon: 11.4041, km: 940, hours: '9h 30m',
            surface: 'road', status: 'planned', tollEur: 0, stayEur: 15,
            sleep: 'Area camper Tirolo / Brennero (AT)',
            notes: 'Grande tappa di rientro sulla Autobahn tedesca a 110–115 km/h costanti. Fai il pieno gasolio in Austria (risparmi rispetto all’Italia) e controlla la vignetta austriaca per il rientro.',
          },
          {
            id: 'sc-30', day: 30, date: '2027-10-21', title: 'Innsbruck → Passo del Brennero → Rientro a Cassino (03043)!',
            from: 'Innsbruck (AT)', to: 'Cassino (03043)',
            lat: 41.4900, lon: 13.8300, km: 840, hours: '8h 30m',
            surface: 'road', status: 'planned', tollEur: 66, stayEur: 0,
            sleep: 'Casa — Cassino 03043! (Entra il 2° stipendio del 21 ottobre)',
            notes: 'Ultimo giorno: Brennero (12 €) + A22/A1 (54 €) fino a casa a Cassino 03043! 9.400 km totali, 6 paesi, Alpi Artiche + Aurora + Fiordi: importa subito le tracce FIT e le foto dentro Diario Viandante!',
          },
        ],
        checklist: [
          { id: 'sc-c1', cat: 'Dacia Duster 4x4 & Meccanica', text: 'Tagliando completo prima dei 9.400 km (olio, filtri gasolio/aria, pastiglie freno, controllo cinghie)', done: false },
          { id: 'sc-c2', cat: 'Dacia Duster 4x4 & Meccanica', text: 'Gomme invernali M+S / 3PMSF o A/T invernali + catene da neve montabili su 4x4 + compressore 12V', done: false },
          { id: 'sc-c3', cat: 'Dacia Duster 4x4 & Meccanica', text: 'Antigelo radiatore a -35°C, liquido lavavetri invernale -20°C, controllo batteria a freddo', done: false },
          { id: 'sc-c4', cat: 'Dacia Duster 4x4 & Meccanica', text: 'Strops, grilli, cavi avviamento, fusibili/lampadine scorta, 1L olio motore e tanica 10L (vuota sui traghetti!)', done: false },
          { id: 'sc-c5', cat: 'Alpinismo Fast & Light (Ramponi & Piccozza)', text: 'Ramponi 12 punte + ramponcini leggeri da trail running (per Segla, Ryten, sentieri ghiacciati)', done: false },
          { id: 'sc-c6', cat: 'Alpinismo Fast & Light (Ramponi & Piccozza)', text: '1 piccozza leggera alpinismo (es. Petzl Ride/Gully 240–300g) + zaino fast & light 20L', done: false },
          { id: 'sc-c7', cat: 'Alpinismo Fast & Light (Ramponi & Piccozza)', text: 'Scarponi ramponabili leggeri + scarpe trail GTX + ghette + bastoncini telescopici', done: false },
          { id: 'sc-c8', cat: 'Alpinismo Fast & Light (Ramponi & Piccozza)', text: 'Guscio Gore-Tex, piumino caldo da sosta, 2 paia guanti impermeabili, frontale potente + batterie di scorta', done: false },
          { id: 'sc-c9', cat: 'Campeggio & Bivacco (Allemannsretten)', text: 'Tenda 4 stagioni antivento (o allestimento letto interno Duster ben isolato) + materassino R-value >= 4.5', done: false },
          { id: 'sc-c10', cat: 'Campeggio & Bivacco (Allemannsretten)', text: 'Sacco a pelo comfort -5°C / -10°C (in ottobre ad Abisko e Jotunheimen si va sotto zero di notte!)', done: false },
          { id: 'sc-c11', cat: 'Campeggio & Bivacco (Allemannsretten)', text: 'Fornello, bombole gas invernali (propano/isobutano), moka, pentolino, thermos 1L e tanica acqua 15L', done: false },
          { id: 'sc-c12', cat: 'Campeggio & Bivacco (Allemannsretten)', text: 'Scorta cambusa fatta in Italia/Svezia (pasta, tonno, legumi, avena, frutta secca) per risparmiare 300+ €', done: false },
          { id: 'sc-c13', cat: 'Documenti, AutoPASS & Traghetti', text: 'Registrazione targa su Epass24 / AutoPASS + FerryPay per traghetti Fv17 e pedaggi automatici', done: false },
          { id: 'sc-c14', cat: 'Documenti, AutoPASS & Traghetti', text: 'Prenotazione traghetti: Puttgarden–Rødby, Moskenes–Bodø (Lofoten) e Kristiansand–Hirtshals', done: false },
          { id: 'sc-c15', cat: 'Documenti, AutoPASS & Traghetti', text: 'Vignetta Austria ASFINAG (andata + ritorno) + Carta Verde + 2 carte senza commissioni SEK/NOK', done: false },
          { id: 'sc-c16', cat: 'Documenti, AutoPASS & Traghetti', text: 'App installate: Vegvesen Trafikk (passi aperti), Varsom (valanghe), Park4Night, Yr.no (meteo), My Aurora Forecast', done: false },
          { id: 'sc-c17', cat: 'Trekking, Foto & Sicurezza', text: 'Treppiede leggero + obiettivo luminoso (f/1.8–f/2.8) per fotografare l’Aurora Boreale + powerbank 20.000 mAh', done: false },
          { id: 'sc-c18', cat: 'Trekking, Foto & Sicurezza', text: 'Orologio Garmin + GPX esportato da Roadbook Studio su OsmAnd offline + kit pronto soccorso + coperta termica', done: false },
        ],
      },
      {
        id: 'rb-norvegia-4x4',
        name: 'Norvegia 4x4 — Fiordi, Preikestolen & Strada Atlantica (16gg Estate)',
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
    const defaults = makeDefaultRoadbooks();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.roadbooks) && parsed.roadbooks.length) {
          let changed = false;
          for (const id of ['rb-scandinavia-30gg', 'rb-scandinavia-inverno-30gg']) {
            const tmpl = defaults.find((d) => d.id === id);
            if (!tmpl) continue;
            const existingIdx = parsed.roadbooks.findIndex((r) => r.id === id);
            if (existingIdx === -1) {
              parsed.roadbooks.unshift(tmpl);
              if (id === 'rb-scandinavia-inverno-30gg') parsed.activeId = id;
              changed = true;
            } else if (id === 'rb-scandinavia-inverno-30gg' && (parsed.roadbooks[existingIdx].schemaRev || 0) < (tmpl.schemaRev || 0)) {
              const hasProgress = parsed.roadbooks[existingIdx].stages?.some((s) => s.status === 'done');
              if (!hasProgress) {
                parsed.roadbooks[existingIdx] = tmpl;
                changed = true;
              }
            }
          }
          if (changed) {
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed)); } catch { /* quota */ }
          }
          return parsed;
        }
      }
    } catch { /* fallback to defaults */ }
    return { activeId: defaults[0].id, roadbooks: defaults };
  }

  let appState = loadState();
  const ui = {
    tab: 'overview',
    filter: 'all',
    selectedStageId: null,
    pickingMap: false,
    mapLayer: 'vector',
  };

  function computeBearing(lat1, lon1, lat2, lon2) {
    if (![lat1, lon1, lat2, lon2].every(Number.isFinite)) return null;
    const toRad = (d) => (d * Math.PI) / 180;
    const f1 = toRad(lat1), f2 = toRad(lat2), dl = toRad(lon2 - lon1);
    const y = Math.sin(dl) * Math.cos(f2);
    const x = Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl);
    return Math.round(((Math.atan2(y, x) * 180) / Math.PI + 360) % 360);
  }

  function bearingToCompass(deg) {
    if (!Number.isFinite(deg)) return '';
    const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    return dirs[Math.round(deg / 22.5) % 16];
  }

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
    const trekStages = rb.stages.filter((x) => x.surface === 'trek').length;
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
      days, totalKm, trekStages, offroadStages, ferryStages, liters, fuelEur, tollEur, stayEur, foodEur, totalEur,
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
    const heroEl = document.getElementById('rbHero');
    const cover = rb.coverImg || './img/rb-hero-aurora.jpg?v=3';
    if (heroEl && cover) {
      heroEl.classList.add('has-cover');
      heroEl.style.setProperty('--hero-img', `url("${cover}")`);
    }
    document.getElementById('rbKicker').textContent = `ROADBOOK · ${rb.vehicle || '4x4'} · ${rb.season || 'Tutto l’anno'}`;
    document.getElementById('rbTitle').textContent = rb.name;
    document.getElementById('rbSubtitle').textContent = rb.subtitle || 'Pianifica tappe, sterrati, bivacchi, traghetti, carburante e checklist — poi esporta in GPX o stampa in PDF.';

    const stageMix = m.trekStages > 0
      ? `${m.trekStages} Fast & Light · ${m.offroadStages} 4x4 · ${m.ferryStages} traghetti`
      : `${m.offroadStages} sterrati 4x4 · ${m.ferryStages} traghetti`;

    const kpis = [
      [`${m.days} giorni`, stageMix],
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

  function jumpToStage(stage) {
    if (!stage) return;
    ui.selectedStageId = stage.id;
    ui.filter = 'all';
    setFilter('all');
    switchTab('stages');
    if (Number.isFinite(stage.lat) && Number.isFinite(stage.lon)) {
      view.lat = stage.lat;
      view.lon = stage.lon;
      view.zoom = Math.max(view.zoom, 5.8);
    }
    requestMapDraw();
    setTimeout(() => {
      document.querySelector(`[data-stage-id="${stage.id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  }

  function renderOverview() {
    const rb = getActiveRb();
    const sorted = [...rb.stages].toSorted((a, b) => a.day - b.day);
    const m = computeMetrics(rb);
    const fallbackImgs = [
      './img/duster-profile.jpg',
      './img/rb-camp-bivouac.jpg?v=3',
      './img/rb-lofoten-peaks.jpg',
      './img/rb-lyngen-glacier.jpg',
      './img/rb-hero-aurora.jpg?v=3',
    ];

    // 1. Visual Chapters Grid
    let chapters = Array.isArray(rb.chapters) && rb.chapters.length ? rb.chapters : null;
    if (!chapters && sorted.length) {
      const groups = Math.min(4, Math.max(1, Math.ceil(sorted.length / 4)));
      const size = Math.ceil(sorted.length / groups);
      chapters = [];
      for (let g = 0; g < groups; g++) {
        const slice = sorted.slice(g * size, (g + 1) * size);
        if (!slice.length) continue;
        chapters.push({
          title: `Fase ${g + 1}: ${slice[0].from || slice[0].to} → ${slice[slice.length - 1].to || slice[slice.length - 1].title}`,
          range: [slice[0].day, slice[slice.length - 1].day],
          img: slice.find((s) => s.photo)?.photo || fallbackImgs[g % fallbackImgs.length],
          desc: slice.map((s) => s.to || s.title).slice(0, 3).join(' · '),
        });
      }
    }

    const chGrid = document.getElementById('ovChaptersGrid');
    if (chGrid) {
      chGrid.replaceChildren(...(chapters || []).map((ch, i) => {
        const [d1, d2] = ch.range;
        const chStages = sorted.filter((s) => s.day >= d1 && s.day <= d2);
        const chKm = chStages.reduce((a, x) => a + (Number(x.km) || 0), 0);
        const chTrek = chStages.filter((x) => x.surface === 'trek').length;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ov-chapter-card';
        btn.addEventListener('click', () => jumpToStage(chStages[0] || sorted[0]));

        const media = document.createElement('div');
        media.className = 'ov-chapter-media';
        const img = document.createElement('img');
        img.src = ch.img || fallbackImgs[i % fallbackImgs.length];
        img.alt = ch.title;
        img.loading = 'lazy';
        const tag = document.createElement('span');
        tag.className = 'ov-chapter-tag';
        tag.textContent = `G${d1}–G${d2}`;
        media.append(img, tag);

        const body = document.createElement('div');
        body.className = 'ov-chapter-body';
        const h3 = document.createElement('h3');
        h3.className = 'ov-chapter-title';
        h3.textContent = ch.title;
        const meta = document.createElement('div');
        meta.className = 'ov-chapter-meta';
        meta.textContent = `${chKm.toLocaleString('it-IT', { useGrouping: 'always' })} km · ${chStages.length} gg${chTrek ? ` · ${chTrek} Fast & Light` : ''}`;
        const p = document.createElement('p');
        p.className = 'ov-chapter-desc';
        p.textContent = ch.desc || '';
        body.append(h3, meta, p);
        btn.append(media, body);
        return btn;
      }));
    }

    // 2. Daily KM Profile Bar Chart
    const kmChart = document.getElementById('ovKmChart');
    const avgBadge = document.getElementById('ovAvgKmBadge');
    const maxKm = Math.max(100, ...sorted.map((s) => Number(s.km) || 0));
    const avgKm = sorted.length ? Math.round(m.totalKm / sorted.length) : 0;
    if (avgBadge) avgBadge.textContent = `Media ${avgKm} km/giorno · Max ${maxKm} km`;
    if (kmChart) {
      kmChart.replaceChildren(...sorted.map((s) => {
        const wrap = document.createElement('button');
        wrap.type = 'button';
        wrap.className = 'ov-km-bar-wrap';
        wrap.title = `Giorno ${s.day} (${s.date || ''}): ${s.km || 0} km — ${s.title}`;
        wrap.addEventListener('click', () => jumpToStage(s));

        const bar = document.createElement('div');
        const pct = Math.max(6, Math.round(((Number(s.km) || 0) / maxKm) * 100));
        bar.className = `ov-km-bar is-${s.surface || 'road'}`;
        bar.style.height = `${pct}%`;

        const lbl = document.createElement('span');
        lbl.className = 'ov-km-day';
        lbl.textContent = String(s.day);
        wrap.append(bar, lbl);
        return wrap;
      }));
    }

    // 3. Logistics & Readiness Snapshot
    const logEl = document.getElementById('ovLogisticsList');
    if (logEl) {
      const list = rb.checklist || [];
      const doneChk = list.filter((c) => c.done).length;
      const pctChk = list.length ? Math.round((doneChk / list.length) * 100) : 0;
      const totalKg = Math.round(list.reduce((a, c) => a + (Number(c.kg) || 0), 0) * 10) / 10;
      const doneStages = sorted.filter((s) => s.status === 'done').length;
      const rows = [
        {
          head: 'Mezzo & Carico Stimato',
          val: totalKg ? `${totalKg} kg` : `${rb.consumptionL100} L/100km`,
          sub: `${rb.vehicle || '4x4'} · ${totalKg ? 'Include tenda/tetto, cambusa e attrezzatura tracciati in Checklist.' : 'Aggiungi i pesi in kg nella Checklist per tenere sotto controllo il carico.'}`,
          tab: 'checklist',
        },
        {
          head: 'Budget & Carburante',
          val: `${m.totalEur.toLocaleString('it-IT', { useGrouping: 'always' })} €`,
          sub: `~${m.perDayEur} €/giorno · Gasolio ${m.fuelEur} € (~${m.liters} L) · Traghetti/Pedaggi ${m.tollEur} € · Cibo ${m.foodEur} €`,
          tab: 'budget',
        },
        {
          head: 'Avanzamento Preparazione',
          val: `${pctChk}% · ${doneStages}/${sorted.length} tappe`,
          sub: `${doneChk}/${list.length} voci checklist spuntate · Esporta il GPX o stampa in PDF prima della partenza.`,
          tab: 'checklist',
        },
      ];
      logEl.replaceChildren(...rows.map((r) => {
        const box = document.createElement('div');
        box.className = 'ov-log-row';
        box.style.cursor = 'pointer';
        box.addEventListener('click', () => switchTab(r.tab));
        const hd = document.createElement('div');
        hd.className = 'ov-log-head';
        const sp1 = document.createElement('span'); sp1.textContent = r.head;
        const sp2 = document.createElement('span'); sp2.className = 'ov-log-val'; sp2.textContent = r.val;
        hd.append(sp1, sp2);
        const sub = document.createElement('p');
        sub.className = 'ov-log-sub';
        sub.textContent = r.sub;
        box.append(hd, sub);
        return box;
      }));
    }

    // 4. Photo Moodboard Strip (always features real Duster photos + stage highlights)
    const strip = document.getElementById('ovPhotoStrip');
    if (strip) {
      const seenImgs = new Set();
      const photoEntries = [];
      const addTile = (entry) => {
        if (seenImgs.has(entry.img)) return;
        seenImgs.add(entry.img);
        photoEntries.push(entry);
      };
      addTile({ img: './img/duster-profile.jpg', cap: 'La mia Duster 4x4 · +5 cm & JB Space', tab: 'budget' });
      addTile({ img: './img/duster-camp-real.jpg', cap: 'Campo base reale · Falcon 270° + pareti', tab: 'checklist' });
      sorted.forEach((s) => {
        if (s.photo) addTile({ img: s.photo, cap: `G${s.day} · ${s.to || s.title}`, stage: s });
      });
      if (photoEntries.length < 4) {
        fallbackImgs.forEach((img, i) => {
          const st = sorted[Math.min(sorted.length - 1, Math.floor((i * sorted.length) / fallbackImgs.length))];
          if (st) addTile({ img, cap: `G${st.day} · ${st.to || st.title}`, stage: st });
        });
      }
      addTile({ img: './img/rb-gear-flatlay.jpg', cap: 'Checklist & Kit Fast & Light (kg)', tab: 'checklist' });

      strip.replaceChildren(...photoEntries.map((item) => {
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'ov-photo-tile';
        tile.addEventListener('click', () => (item.tab ? switchTab(item.tab) : jumpToStage(item.stage)));
        const img = document.createElement('img');
        img.src = item.img;
        img.alt = item.cap;
        img.loading = 'lazy';
        const cap = document.createElement('span');
        cap.className = 'ov-photo-cap';
        cap.textContent = item.cap;
        tile.append(img, cap);
        return tile;
      }));
    }
  }

  function renderStages() {
    const rb = getActiveRb();
    const listEl = document.getElementById('stageList');
    const sorted = [...rb.stages].toSorted((a, b) => a.day - b.day);

    // Precompute cumulative km (TOT) and spherical CAP bearing for every stage
    const navMeta = new Map();
    let cumKm = 0;
    sorted.forEach((s, i) => {
      cumKm += Number(s.km) || 0;
      const prev = i > 0 ? sorted[i - 1] : null;
      const cap = prev ? computeBearing(prev.lat, prev.lon, s.lat, s.lon) : null;
      navMeta.set(s.id, { totKm: cumKm, cap });
    });

    const filtered = sorted.filter((s) => {
      if (ui.filter === 'trek') return s.surface === 'trek';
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
      const nav = navMeta.get(s.id) || { totKm: s.km || 0, cap: null };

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

      if (s.photo) {
        const pWrap = document.createElement('div');
        pWrap.className = 'stage-photo-wrap';
        const img = document.createElement('img');
        img.src = s.photo;
        img.alt = s.title;
        img.loading = 'lazy';
        pWrap.appendChild(img);
        art.appendChild(pWrap);
      }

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

      // Rally/Overland Roadbook Strip (TOT km · PARZ km · CAP °)
      const navStrip = document.createElement('div');
      navStrip.className = 'stage-nav-strip';
      const chips = [
        `TOT ${nav.totKm.toLocaleString('it-IT', { useGrouping: 'always' })} km`,
        `PARZ ${s.km || 0} km`,
      ];
      if (Number.isFinite(nav.cap)) {
        chips.push(`CAP ${String(nav.cap).padStart(3, '0')}° ${bearingToCompass(nav.cap)}`);
      }
      chips.forEach((txt) => {
        const ch = document.createElement('span');
        ch.className = 'stage-nav-chip';
        ch.textContent = txt;
        navStrip.appendChild(ch);
      });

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
        s.hours || '—',
        `Gasolio ~${fuelStageEur} € (${Math.round(fuelStageL)} L)`,
      ];
      if (s.tollEur) mParts.push(`Traghetto/Pedaggi ${s.tollEur} €`);
      if (s.stayEur) mParts.push(`Pernotto/Servizi ${s.stayEur} €`);
      mParts.forEach((txt) => {
        const sp = document.createElement('span');
        sp.textContent = txt;
        metrics.appendChild(sp);
      });

      art.append(head, navStrip, h3, routeLine, metrics);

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
    const totalKg = Math.round(list.reduce((a, c) => a + (Number(c.kg) || 0), 0) * 10) / 10;
    const doneKg = Math.round(list.filter((c) => c.done).reduce((a, c) => a + (Number(c.kg) || 0), 0) * 10) / 10;

    document.getElementById('chkCountBadge').textContent = `${doneCnt}/${list.length}`;
    document.getElementById('chkProgressLabel').textContent = `${doneCnt}/${list.length} (${pct}%)`;
    document.getElementById('chkProgressBar').value = pct;
    const weightEl = document.getElementById('chkWeightLabel');
    if (weightEl) {
      weightEl.textContent = totalKg > 0
        ? (doneKg > 0 ? `${doneKg} / ${totalKg} kg pronti` : `${totalKg} kg stimati`)
        : '0 kg stimati';
    }

    // Derive categories from actual checklist items to avoid empty ghost cards
    const cats = [];
    for (const item of list) {
      const c = item.cat || 'Generale';
      if (!cats.includes(c)) cats.push(c);
    }
    if (!cats.length) {
      cats.push(
        'Dacia Duster 4x4 & Meccanica',
        'Campeggio & Bivacco',
        'Documenti & Traghetti',
        'Trail, Alpinismo & Sicurezza'
      );
    }

    const grid = document.getElementById('checklistGrid');
    grid.replaceChildren(...cats.map((cat) => {
      const box = document.createElement('div');
      box.className = 'chk-group';
      const catItems = list.filter((x) => (x.cat || 'Generale') === cat);
      const catDone = catItems.filter((x) => x.done).length;
      const catKg = Math.round(catItems.reduce((a, x) => a + (Number(x.kg) || 0), 0) * 10) / 10;

      const head = document.createElement('div');
      head.className = 'chk-cat-head';
      const h3 = document.createElement('h3');
      h3.textContent = cat;
      const catPill = document.createElement('span');
      catPill.className = 'chk-kg-pill';
      catPill.textContent = `${catDone}/${catItems.length}${catKg > 0 ? ` · ${catKg} kg` : ''}`;
      head.append(h3, catPill);

      const ul = document.createElement('div');
      ul.className = 'chk-list';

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
          renderOverview();
        });
        const sp = document.createElement('span');
        sp.textContent = item.text;
        lbl.append(cb, sp);

        const right = document.createElement('div');
        right.style.display = 'flex';
        right.style.alignItems = 'center';
        right.style.gap = '6px';

        if (Number(item.kg) > 0) {
          const kgBadge = document.createElement('span');
          kgBadge.className = 'chk-kg-pill';
          kgBadge.textContent = `${item.kg} kg`;
          right.appendChild(kgBadge);
        }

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
          renderOverview();
        });
        right.appendChild(del);

        row.append(lbl, right);
        ul.appendChild(row);
      });

      const addRow = document.createElement('form');
      addRow.className = 'chk-add-row';
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.placeholder = 'Aggiungi voce...';
      inp.setAttribute('aria-label', `Aggiungi voce a ${cat}`);
      const kgInp = document.createElement('input');
      kgInp.type = 'number';
      kgInp.step = '0.5';
      kgInp.min = '0';
      kgInp.className = 'chk-add-kg';
      kgInp.placeholder = 'kg';
      kgInp.setAttribute('aria-label', `Peso in kg per voce in ${cat}`);
      const addBtn = document.createElement('button');
      addBtn.type = 'submit';
      addBtn.className = 'btn btn-sm';
      addBtn.textContent = '+';
      addRow.addEventListener('submit', (e) => {
        e.preventDefault();
        const txt = inp.value.trim();
        if (!txt) return;
        const kgVal = parseFloat(kgInp.value);
        rb.checklist.push({
          id: `chk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          cat,
          text: txt,
          kg: Number.isFinite(kgVal) && kgVal > 0 ? kgVal : 0,
          done: false,
        });
        persist();
        renderChecklist();
        renderOverview();
      });
      addRow.append(inp, kgInp, addBtn);

      box.append(head, ul, addRow);
      return box;
    }));
  }

  function renderAll() {
    renderSelector();
    renderHero();
    renderOverview();
    renderStages();
    renderBudget();
    renderChecklist();
    if (ui.tab === 'stages') requestMapDraw();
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
    const photoInp = document.getElementById('sfPhoto');
    if (photoInp) photoInp.value = stage?.photo || '';
    const photoFile = document.getElementById('sfPhotoFile');
    if (photoFile) photoFile.value = '';
    document.getElementById('sfNotes').value = stage?.notes || '';
    document.getElementById('stageDialog').showModal();
  }

  // Resize uploaded stage photo to compact JPEG Data URL for localStorage
  document.getElementById('sfPhotoFile')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 840;
        const scale = img.width > maxW ? (maxW / img.width) : 1;
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const dataUrl = c.toDataURL('image/jpeg', 0.78);
        const photoInp = document.getElementById('sfPhoto');
        if (photoInp) photoInp.value = dataUrl;
        showToast('Foto tappa ottimizzata e pronta da salvare!');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  document.getElementById('stageForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) { form.querySelector(':invalid')?.focus(); return; }
    const rb = getActiveRb();
    const id = document.getElementById('sfId').value;
    const photoVal = document.getElementById('sfPhoto')?.value.trim() || '';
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
      ...(photoVal ? { photo: photoVal } : {}),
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
          { id: `c-${Date.now()}-1`, cat: 'Dacia Duster 4x4 & Meccanica', text: 'Tagliando, gomme A/T, compressore 12V e strops', kg: 10, done: false },
          { id: `c-${Date.now()}-2`, cat: 'Campeggio & Bivacco', text: 'Tenda da tetto, sacco a pelo, fornello e acqua', kg: 105, done: false },
          { id: `c-${Date.now()}-3`, cat: 'Documenti & Traghetti', text: 'Documenti, mappe offline e traccia GPX', kg: 0, done: false },
          { id: `c-${Date.now()}-4`, cat: 'Trail, Alpinismo & Sicurezza', text: 'Garmin, abbigliamento montagna e pronto soccorso', kg: 12, done: false },
        ],
      };
      appState.roadbooks.unshift(newRb);
      appState.activeId = newRb.id;
      persist();
      document.getElementById('tripDialog').close();
      stagesMapFitted = false;
      renderAll();
      if (ui.tab === 'stages') { stagesMapFitted = true; fitMapToRoute(); }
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
    stagesMapFitted = false;
    renderAll();
    if (ui.tab === 'stages') { stagesMapFitted = true; fitMapToRoute(); }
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
      renderOverview();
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
  let stagesMapFitted = false;

  function switchTab(tab) {
    ui.tab = tab;
    document.querySelectorAll('.rb-tab').forEach((t) => {
      t.setAttribute('aria-selected', t.dataset.tab === tab ? 'true' : 'false');
    });
    const ovPanel = document.getElementById('panelOverview');
    if (ovPanel) ovPanel.hidden = tab !== 'overview';
    const filtersBar = document.getElementById('stageFiltersBar');
    if (filtersBar) filtersBar.hidden = tab !== 'stages';
    document.getElementById('panelStages').hidden = tab !== 'stages';
    document.getElementById('panelBudget').hidden = tab !== 'budget';
    document.getElementById('panelChecklist').hidden = tab !== 'checklist';
    if (tab === 'stages') {
      if (!stagesMapFitted) {
        stagesMapFitted = true;
        fitMapToRoute();
      } else {
        requestMapDraw();
      }
    }
  }

  document.querySelectorAll('.rb-tab').forEach((t) => t.addEventListener('click', () => switchTab(t.dataset.tab)));
  document.getElementById('btnGoToStages')?.addEventListener('click', () => switchTab('stages'));

  const setFilter = (val) => {
    ui.filter = val;
    document.getElementById('btnFilterAll').setAttribute('aria-pressed', val === 'all' ? 'true' : 'false');
    document.getElementById('btnFilterTrek')?.setAttribute('aria-pressed', val === 'trek' ? 'true' : 'false');
    document.getElementById('btnFilterOffroad').setAttribute('aria-pressed', val === 'offroad' ? 'true' : 'false');
    document.getElementById('btnFilterFerry').setAttribute('aria-pressed', val === 'ferry' ? 'true' : 'false');
    renderStages();
  };
  document.getElementById('btnFilterAll').addEventListener('click', () => setFilter('all'));
  document.getElementById('btnFilterTrek')?.addEventListener('click', () => setFilter('trek'));
  document.getElementById('btnFilterOffroad').addEventListener('click', () => setFilter('offroad'));
  document.getElementById('btnFilterFerry').addEventListener('click', () => setFilter('ferry'));

  // ---------- Controls Wiring ----------
  document.getElementById('rbSelector').addEventListener('change', (e) => {
    appState.activeId = e.target.value;
    ui.selectedStageId = null;
    persist();
    stagesMapFitted = false;
    renderAll();
    if (ui.tab === 'stages') { stagesMapFitted = true; fitMapToRoute(); }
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
  document.getElementById('btnMapNord').addEventListener('click', () => { view.lat = 64.2; view.lon = 15.2; view.zoom = 4.4; requestMapDraw(); });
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
      stagesMapFitted = false;
      renderAll();
      if (ui.tab === 'stages') { stagesMapFitted = true; fitMapToRoute(); }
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
    stagesMapFitted = false;
    renderAll();
    if (ui.tab === 'stages') { stagesMapFitted = true; fitMapToRoute(); }
    showToast('Template Norvegia Artica 30gg, Norvegia 4x4 e Alpi Occidentali ripristinati!');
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

  window.addEventListener('resize', () => {
    if (ui.tab === 'stages') requestMapDraw();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ui.pickingMap) setPickingMode(false);
  });

  // Bootstrap
  renderAll();
  switchTab('overview');
})();
