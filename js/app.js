/**
 * R-KOM Web-Weihnacht — Interactive Application Logic
 * - Live Regensburg & Ostbayern Glasfaser-Verfügbarkeitscheck
 * - Dynamic Privatkunden / Young (<28) / Geschäftskunden Tariff Engine + R-KOM TV Toggle
 * - Interactive Christmas Eve Speed Simulator ("Heiligabend-Härtetest")
 * - Interactive Ostbayern Fiber Network Map
 * - Snow HUD Controls + Subtle Web Audio Winter Chimes + Consultation Modal
 */

(function () {
  'use strict';

  /* ========================================================================
     1. Authentic R-KOM Tariff Data (Privat, Young <28, Business)
     ======================================================================== */
  const TARIFF_DATA = {
    privat: [
      {
        name: 'Glasfaser 150',
        speed: '150',
        unit: 'Mbit/s',
        upload: '75 Mbit/s Upload',
        promo: '24,95',
        regular: 'Ab 13. Monat 41,95 €/Mt.',
        featured: false,
        ribbon: '',
        features: [
          'Echte FTTH/FTTB Glasfaser-Flatrate',
          'WLAN-FRITZ!Box für 0 € Miete inklusive',
          'Festnetz-Flat ins dt. Festnetz',
          'Kostenloser Wechselservice & Rufnummernmitnahme'
        ]
      },
      {
        name: 'Glasfaser 300',
        speed: '300',
        unit: 'Mbit/s',
        upload: '150 Mbit/s Upload',
        promo: '29,95',
        regular: 'Ab 13. Monat 49,95 €/Mt.',
        featured: true,
        ribbon: '★ Weihnachts-Empfehlung',
        features: [
          'Ideal für 4K-Weihnachtsfilme & Homeoffice',
          'Premium Wi-Fi 6 FRITZ!Box (0 € Miete) inklusive',
          'Festnetz-Flat & kostenloser Hausanschluss*',
          'Persönlicher Service direkt aus Regensburg'
        ]
      },
      {
        name: 'Glasfaser 600',
        speed: '600',
        unit: 'Mbit/s',
        upload: '300 Mbit/s Upload',
        promo: '34,95',
        regular: 'Ab 13. Monat 59,95 €/Mt.',
        featured: false,
        ribbon: '',
        features: [
          'Ultra-schnelles Streaming für ganze Familien',
          'Premium Wi-Fi 6 FRITZ!Box (0 € Miete) inklusive',
          'Höchste Stabilität auch an Feiertags-Abenden',
          'Volle Glasfaser-Power ohne Drosselung'
        ]
      },
      {
        name: 'Glasfaser 1000',
        speed: '1.000',
        unit: 'Mbit/s',
        upload: '500 Mbit/s Upload',
        promo: '39,95',
        regular: 'Ab 13. Monat 69,95 €/Mt.',
        featured: false,
        ribbon: 'Gigabit-Power',
        features: [
          '1 Gigabit/s – bereit für die Zukunft (bis 2 Gbit/s)',
          'Flaggschiff FRITZ!Box Glasfaser inklusive',
          'Latenz unter 5 ms für Gaming & Video-Calls',
          'Weihnachts-Bonus: 0 € Anschlusspreis*'
        ]
      }
    ],
    young: [
      {
        name: 'Young Glasfaser 150',
        speed: '150',
        unit: 'Mbit/s',
        upload: '75 Mbit/s Upload',
        promo: '19,95',
        regular: 'Ab 13. Monat 36,95 €/Mt. (unter 28 J.)',
        featured: false,
        ribbon: 'Studenten-Tipp',
        features: [
          'Für Studierende, Azubis & alle unter 28 Jahren',
          'WLAN-FRITZ!Box gratis für die gesamte Laufzeit',
          'Perfekt für WG, Uni-Cloud & Streaming',
          'Regionaler Support ohne Warteschleifen-Frust'
        ]
      },
      {
        name: 'Young Glasfaser 300',
        speed: '300',
        unit: 'Mbit/s',
        upload: '150 Mbit/s Upload',
        promo: '24,95',
        regular: 'Ab 13. Monat 44,95 €/Mt. (unter 28 J.)',
        featured: true,
        ribbon: '★ Bestseller für WGs',
        features: [
          '300 Mbit/s Power für die ganze Regensburger WG',
          'Premium Wi-Fi 6 FRITZ!Box (0 € Miete) inklusive',
          '0 € Bereitstellung in der Weihnachtsaktion',
          'Kein Shared-Medium-Einbruch am Abend'
        ]
      },
      {
        name: 'Young Glasfaser 600',
        speed: '600',
        unit: 'Mbit/s',
        upload: '300 Mbit/s Upload',
        promo: '29,95',
        regular: 'Ab 13. Monat 54,95 €/Mt. (unter 28 J.)',
        featured: false,
        ribbon: '',
        features: [
          'Highspeed für Content Creator & Gaming',
          '300 Mbit/s Upload für schnelle Cloud-Backups',
          'Premium Wi-Fi 6 FRITZ!Box inklusive',
          'Kostenloser Wechselservice'
        ]
      },
      {
        name: 'Young Gigabit 1000',
        speed: '1.000',
        unit: 'Mbit/s',
        upload: '500 Mbit/s Upload',
        promo: '34,95',
        regular: 'Ab 13. Monat 64,95 €/Mt. (unter 28 J.)',
        featured: false,
        ribbon: 'Max Speed',
        features: [
          'Volle Gigabit-Geschwindigkeit für unter 28-Jährige',
          'Ping < 5 ms – ideal für E-Sports & VR',
          'Flaggschiff FRITZ!Box Glasfaser inklusive',
          'Direct Peering im eigenen R-KOM Kernnetz'
        ]
      }
    ],
    business: [
      {
        name: 'Business Fiber 300',
        speed: '300',
        unit: 'Mbit/s',
        upload: '150 Mbit/s Upload',
        promo: '49,00',
        regular: 'zzgl. MwSt. · Feste IPv4 inklusive',
        featured: false,
        ribbon: 'Praxis & Kanzlei',
        features: [
          '1 feste IPv4-Adresse & IPv6-Subnetz inklusive',
          'Garantierte Entstörung binnen 8 Stunden',
          'SIP-Trunk / Cloud-Telefonanlage optional',
          'Persönlicher Business-Ansprechpartner vor Ort'
        ]
      },
      {
        name: 'Business Symmetrisch 500',
        speed: '500',
        unit: 'Mbit/s',
        upload: '500 Mbit/s Symmetrisch',
        promo: '89,00',
        regular: 'zzgl. MwSt. · 99,5 % SLA-Verfügbarkeit',
        featured: true,
        ribbon: '★ Mittelstands-Favorit',
        features: [
          'Symmetrische Bandbreite (500 Down / 500 Up)',
          'Direkte Anbindung an das R-KOM Kernnetz',
          'Proaktives 24/7-Leitungsmonitoring',
          'Ideal für Cloud-ERP, VPN & Standortvernetzung'
        ]
      },
      {
        name: 'Business Symmetrisch 1000',
        speed: '1.000',
        unit: 'Mbit/s',
        upload: '1.000 Mbit/s Symmetrisch',
        promo: '149,00',
        regular: 'zzgl. MwSt. · 99,9 % SLA-Verfügbarkeit',
        featured: false,
        ribbon: 'Enterprise',
        features: [
          'Dedizierte Gigabit-Glasfaser direkt ins Büro',
          'Redundante Wegeführung optional buchbar',
          'Höchste Sicherheit nach BSI- & ISO-Standards',
          'Direkter Draht zum Regensburger NOC'
        ]
      },
      {
        name: 'Data Center & Colocation',
        speed: '10+',
        unit: 'Gbit/s',
        upload: 'TÜV-zertifiziertes RZ',
        promo: 'Individuell',
        regular: 'Data Center Ostbayern · Regensburg',
        featured: false,
        ribbon: 'TÜV TRUST IT',
        features: [
          'Hochsicheres Serverhousing direkt in Regensburg',
          '100 % grüne Energie & höchste Energieeffizienz',
          'DSGVO-konforme Datenhaltung in Ostbayern',
          'Persönliche Führung durch unser Rechenzentrum'
        ]
      }
    ]
  };

  /* ========================================================================
     2. Ostbayern Fiber Map Data
     ======================================================================== */
  const CITY_DATA = {
    regensburg: {
      badge: 'Hauptsitz & Glasfaser-Metropole',
      title: 'Regensburg',
      desc: 'Seit 1997 das Herz der R-KOM: Flächendeckender FTTH-Ausbau bis in die Altstadt, Gewerbepark, Prüfening, Burgweinting und das eigene TÜV-zertifizierte Data Center Ostbayern.',
      speed: 'Bis 2.000 Mbit/s',
      status: 'FTTH Aktiv & Ausbau'
    },
    neutraubling: {
      badge: 'Wachstumsregion Landkreis Regensburg',
      title: 'Neutraubling',
      desc: 'Highspeed-Glasfaser für Familien, Neubaugebiete und starke mittelständische Betriebe – direkt angebunden an den Regensburger Glasfaser-Backbone.',
      speed: 'Bis 1.000 Mbit/s',
      status: 'Voll ausgebaut'
    },
    straubing: {
      badge: 'Niederbayern in Lichtgeschwindigkeit',
      title: 'Straubing',
      desc: 'Starke Glasfaser-Infrastruktur für Privathaushalte und Unternehmen in der Gäubodenmetropole – zuverlässig, regional betreut und bereit für die Gigabit-Zukunft.',
      speed: 'Bis 1.000 Mbit/s',
      status: 'FTTH / FTTB Aktiv'
    },
    deggendorf: {
      badge: 'Hochschul- & Technologiestandort',
      title: 'Deggendorf',
      desc: 'Zukunftssichere Glasfaserleitungen für Studierende, Familien und innovative Unternehmen am Tor zum Bayerischen Wald.',
      speed: 'Bis 1.000 Mbit/s',
      status: 'Glasfaser Aktiv'
    },
    schwandorf: {
      badge: 'Oberpfalz vernetzt',
      title: 'Schwandorf',
      desc: 'Leistungsstarke Breitband- und Business-Anbindungen im Herzen der mittleren Oberpfalz mit direktem Service aus der Region.',
      speed: 'Bis 1.000 Mbit/s',
      status: 'Ausbau & Aktiv'
    },
    plattling: {
      badge: 'Knotenpunkt Niederbayern',
      title: 'Plattling',
      desc: 'Schnelle Glasfaser-Anschlüsse für Wohngebiete und Gewerbe mit nahtlosem Wechselservice und regionaler Betreuung.',
      speed: 'Bis 1.000 Mbit/s',
      status: 'Glasfaser Aktiv'
    }
  };

  /* ========================================================================
     3. Christmas Eve Speed Simulator Scenarios
     ======================================================================== */
  const SIM_SCENARIOS = {
    movie: {
      label: '4K-Weihnachtsfilm-Sammlung (25 GB)',
      sizeGB: 25,
      fiberText: 'ca. 3 Min. 20 Sek.',
      fiberPct: 12,
      dslText: 'ca. 68 Min.',
      dslPct: 98,
      tip: 'Mit R-KOM Glasfaser 1000 lädt der komplette 4K-Weihnachtsabend, während Sie gerade erst den Glühwein einschenken.'
    },
    photos: {
      label: '500 Familienfotos & 4K-Clips teilen (8 GB Upload)',
      sizeGB: 8,
      fiberText: 'ca. 2 Min. 08 Sek.',
      fiberPct: 9,
      dslText: 'ca. 1 Std. 48 Min.',
      dslPct: 100,
      tip: 'Dank bis zu 500 Mbit/s Upload sind alle Weihnachtsgrüße & Familienvideos sofort bei Oma und Opa – ohne ruckelnde Leitung.'
    },
    gaming: {
      label: 'Neues Konsolen-Weihnachtsgeschenk (95 GB)',
      sizeGB: 95,
      fiberText: 'ca. 12 Min. 40 Sek.',
      fiberPct: 16,
      dslText: 'über 4 Stunden',
      dslPct: 100,
      tip: 'Auspacken, einstecken, losspielen: Kein frustrierendes stundenlanges Warten am Heiligabend mehr!'
    },
    family: {
      label: 'Heiligabend-Härtetest (3× 4K-Streams + Video-Call)',
      sizeGB: 12,
      fiberText: 'Latenz 4 ms · 0 Ruckler',
      fiberPct: 8,
      dslText: 'Auslastung 100 % · Puffern',
      dslPct: 96,
      tip: 'Während die Kinder streamen, Großeltern per Video zugeschaltet sind und Updates laufen, bleibt Ihr R-KOM Glasfaser-Anschluss eiskalt stabil.'
    }
  };

  /* ========================================================================
     4. Web Audio Celesta / Music-Box Synthesizer ("Leise rieselt der Schnee")
     ======================================================================== */
  let audioCtx = null;
  let soundEnabled = false;
  let melodyTimer = null;
  let melodyStep = 0;

  // Traditional "Leise rieselt der Schnee" in gentle G-Major Celesta/Music-Box register
  // [frequencyHz (0 = soft rest), durationMs]
  const LEISE_RIESELT_MELODY = [
    [493.88, 650], [493.88, 325], [440.00, 325], [493.88, 325], [440.00, 325], [392.00, 950],
    [392.00, 650], [329.63, 325], [392.00, 325], [329.63, 325], [293.66, 950],
    [329.63, 480], [293.66, 260], [329.63, 325], [392.00, 325], [440.00, 950],
    [493.88, 650], [440.00, 325], [392.00, 325], [440.00, 325], [392.00, 1250],
    [0, 1600]
  ];

  function ensureAudioCtx() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playCelestaNote(freq, peakGain = 0.045, decaySec = 1.35) {
    if (!soundEnabled || !freq) return;
    try {
      const ctx = ensureAudioCtx();
      const now = ctx.currentTime;

      // Fundamental sine + crystalline harmonic overtone (2x & 3x) for music-box sparkle
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      const gain2 = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, now);

      gain1.gain.setValueAtTime(0.0001, now);
      gain1.gain.exponentialRampToValueAtTime(peakGain, now + 0.018);
      gain1.gain.exponentialRampToValueAtTime(0.0001, now + decaySec);

      gain2.gain.setValueAtTime(0.0001, now);
      gain2.gain.exponentialRampToValueAtTime(peakGain * 0.24, now + 0.012);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + decaySec * 0.52);

      osc1.connect(gain1);
      osc2.connect(gain2);
      gain1.connect(ctx.destination);
      gain2.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + decaySec + 0.05);
      osc2.stop(now + decaySec * 0.55 + 0.05);
    } catch (_) {
      // Audio unavailable
    }
  }

  function playWinterChime(freq = 880) {
    playCelestaNote(freq, 0.05, 0.95);
  }

  function startWinterMelody() {
    stopWinterMelody();
    melodyStep = 0;

    const tick = () => {
      if (!soundEnabled) return;
      const [freq, dur] = LEISE_RIESELT_MELODY[melodyStep % LEISE_RIESELT_MELODY.length];
      if (freq > 0) {
        // Play delicate upper octave celesta note + soft warm bass harmonic
        playCelestaNote(freq * 2, 0.032, 1.45);
        if (melodyStep % 3 === 0) {
          playCelestaNote(freq, 0.016, 1.8);
        }
      }
      melodyStep++;
      melodyTimer = setTimeout(tick, dur);
    };

    tick();
  }

  function stopWinterMelody() {
    if (melodyTimer) {
      clearTimeout(melodyTimer);
      melodyTimer = null;
    }
  }

  /* ========================================================================
     5. DOM Initialization
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initFiberFairyLights();
    initChristmasBokeh();
    initChristmasCountdown();
    initSantaSleigh();
    initNavbarScroll();
    initMobileDrawer();
    initAvailabilityChecker();
    initTariffs();
    initAdventCalendar();
    initSimulator();
    initGreetingCardStudio();
    initOstbayernMap();
    initSnowHud();
    initRevealObserver();
    initModal();
  });

  function initFiberFairyLights() {
    const bar = document.getElementById('fiber-lights-bar');
    if (!bar) return;
    const step = window.innerWidth < 640 ? 48 : 62;
    const count = Math.max(10, Math.floor(window.innerWidth / step));
    const palette = ['gold', 'blue', 'crimson', 'ice', 'pine', 'warm'];
    const frag = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const bulb = document.createElement('span');
      bulb.className = `fiber-bulb fiber-bulb--${palette[i % palette.length]}`;
      bulb.style.setProperty('--twinkle-dur', `${(2.2 + (i % 5) * 0.55).toFixed(2)}s`);
      bulb.style.setProperty('--twinkle-delay', `${((i * 0.37) % 3.2).toFixed(2)}s`);
      frag.appendChild(bulb);
    }
    bar.appendChild(frag);
  }

  function initChristmasBokeh() {
    const host = document.getElementById('christmas-bokeh');
    if (!host) return;
    const count = window.innerWidth < 640 ? 10 : 18;
    const styles = ['gold', 'gold', 'crimson', 'blue', 'gold'];
    const frag = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const orb = document.createElement('span');
      const size = 26 + ((i * 23) % 64);
      orb.className = `bokeh-orb bokeh-orb--${styles[i % styles.length]}`;
      orb.style.width = `${size}px`;
      orb.style.height = `${size}px`;
      orb.style.left = `${(i * 19 + 5) % 94}%`;
      orb.style.top = `${(i * 29 + 8) % 90}%`;
      orb.style.setProperty('--b-dur', `${9 + (i % 7) * 2.2}s`);
      orb.style.setProperty('--b-delay', `${(i * 0.7) % 6}s`);
      orb.style.setProperty('--b-dx', `${((i % 2 === 0 ? 1 : -1) * (10 + (i % 16)))}px`);
      orb.style.setProperty('--b-dy', `${-(14 + (i % 22))}px`);
      frag.appendChild(orb);
    }
    host.appendChild(frag);
  }

  function initChristmasCountdown() {
    const dEl = document.getElementById('cd-days');
    const hEl = document.getElementById('cd-hours');
    const mEl = document.getElementById('cd-mins');
    const sEl = document.getElementById('cd-secs');
    if (!dEl || !hEl || !mEl || !sEl) return;

    const pad = (n) => String(Math.max(0, n)).padStart(2, '0');

    const update = () => {
      const now = new Date();
      let target = new Date(now.getFullYear(), 11, 24, 18, 0, 0);
      if (now > target) {
        target = new Date(now.getFullYear() + 1, 11, 24, 18, 0, 0);
      }
      const diff = Math.max(0, target - now);
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);

      dEl.textContent = String(days);
      hEl.textContent = pad(hours);
      mEl.textContent = pad(mins);
      sEl.textContent = pad(secs);
    };

    update();
    setInterval(update, 1000);
  }

  function initSantaSleigh() {
    const sleigh = document.getElementById('santa-sleigh');
    const triggerBtn = document.getElementById('sleigh-trigger-btn');
    if (!sleigh) return;

    const launch = () => {
      sleigh.classList.remove('is-flying');
      void sleigh.offsetWidth; // Force reflow for clean restart
      sleigh.classList.add('is-flying');
      playWinterChime(1174.66);
    };

    window.launchRkomSleigh = launch;

    // Fly across Regensburg night sky shortly after arrival and periodically
    setTimeout(launch, 4200);
    setInterval(launch, 28000);

    if (triggerBtn) {
      triggerBtn.addEventListener('click', launch);
    }
  }

  function initMobileDrawer() {
    const menuBtn = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-drawer');
    const closeBtn = document.getElementById('mobile-drawer-close');
    const ctaBtn = document.getElementById('mobile-drawer-cta');
    if (!menuBtn || !drawer) return;

    const setOpen = (open) => {
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      menuBtn.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    };

    menuBtn.addEventListener('click', () => setOpen(true));
    if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));
    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) setOpen(false);
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });
    if (ctaBtn) {
      ctaBtn.addEventListener('click', () => {
        setOpen(false);
        if (window.openRkomModal) window.openRkomModal('Glasfaser 300');
      });
    }
  }

  function initNavbarScroll() {
    const nav = document.querySelector('.navbar');
    if (!nav) return;
    const onScroll = () => {
      nav.classList.toggle('is-scrolled', window.scrollY > 28);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initAvailabilityChecker() {
    const form = document.getElementById('availability-form');
    const input = document.getElementById('availability-input');
    const result = document.getElementById('availability-result');
    const resultTitle = document.getElementById('result-title');
    const resultMeta = document.getElementById('result-meta');
    const chips = document.querySelectorAll('.addr-chip');

    if (!form || !input || !result) return;

    const runCheck = (address) => {
      const cleaned = address.trim();
      if (!cleaned) {
        input.focus();
        return;
      }

      const lower = cleaned.toLowerCase();
      let speed = '1.000 Mbit/s';
      let note = 'FTTH Glasfaser direkt bis in die Wohnung · Weihnachts-Aktion aktiv!';

      if (lower.includes('regensburg') || lower.includes('kastenmaier') || lower.includes('maximilian') || lower.includes('prüfening')) {
        speed = '2.000 Mbit/s (2 Gbit/s)';
        note = 'Direkter R-KOM FTTH-Ausbau in Regensburg · 0 € Routermiete & kostenloser Hausanschluss*';
      } else if (lower.includes('straubing') || lower.includes('deggendorf') || lower.includes('neutraubling') || lower.includes('schwandorf')) {
        speed = '1.000 Mbit/s (1 Gbit/s)';
        note = 'Initiative Zukunft – Glasfaser Ostbayern · Sofort bestellbar inkl. FRITZ!Box';
      }

      resultTitle.textContent = `Glasfaser an „${cleaned}“ verfügbar — bis zu ${speed}!`;
      resultMeta.textContent = note;
      result.classList.add('is-visible');
      playWinterChime(1046.5);
      if (window.launchRkomSleigh) window.launchRkomSleigh();

      // Rebuild snow catchers cleanly after result expands layout
      if (window.rkomSnowEngine) {
        setTimeout(() => window.rkomSnowEngine.rebuildCatchers(false), 120);
      }
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      runCheck(input.value);
    });

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const addr = chip.getAttribute('data-addr');
        input.value = addr;
        runCheck(addr);
      });
    });
  }

  function initTariffs() {
    const grid = document.getElementById('tariff-grid');
    const segBtns = document.querySelectorAll('.segment-btn');
    const tvToggle = document.getElementById('tv-toggle-input');
    if (!grid) return;

    let currentSegment = 'privat';
    let includeTV = false;

    const checkIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;

    const parseEuro = (str) => {
      if (str === 'Individuell') return null;
      return parseFloat(str.replace(',', '.'));
    };

    const formatEuro = (num) => num.toFixed(2).replace('.', ',');

    const render = () => {
      const items = TARIFF_DATA[currentSegment];
      grid.innerHTML = items.map((item) => {
        const basePrice = parseEuro(item.promo);
        const showTvAddon = includeTV && currentSegment !== 'business' && basePrice !== null;
        const displayPrice = showTvAddon ? formatEuro(basePrice + 9.95) : item.promo;
        const featuresList = [...item.features];
        if (showTvAddon) {
          featuresList.unshift('Inkl. R-KOM TV HD (über 100 Sender & Mediatheken)');
        }

        const priceHtml = basePrice !== null
          ? `<div class="tariff-card__price">
               <span class="tariff-card__amount">${displayPrice}</span>
               <span class="tariff-card__currency">€</span>
               <span class="tariff-card__period">/ Monat</span>
             </div>`
          : `<div class="tariff-card__price">
               <span class="tariff-card__amount" style="font-size:1.85rem;">${displayPrice}</span>
             </div>`;

        return `
          <article class="tariff-card ${item.featured ? 'tariff-card--featured' : ''}" data-snow-surface data-snow-max="${item.featured ? 18 : 14}">
            ${item.ribbon ? `<div class="tariff-card__ribbon">${item.ribbon}</div>` : ''}
            <div class="tariff-card__name">${item.name}</div>
            <div class="tariff-card__speed">${item.speed}<span>${item.unit}</span></div>
            <div class="tariff-card__upload">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
              ${item.upload}
            </div>
            <div class="tariff-card__price-box">
              ${priceHtml}
              <div class="tariff-card__regular">${showTvAddon ? item.regular + ' · inkl. TV-Paket' : item.regular}</div>
            </div>
            <ul class="tariff-card__features">
              ${featuresList.map((f) => `<li>${checkIcon}<span>${f}</span></li>`).join('')}
            </ul>
            <button type="button" class="btn ${item.featured ? 'btn--primary' : 'btn--glass'}" data-select-tariff="${item.name}">
              Weihnachts-Angebot sichern
            </button>
          </article>
        `;
      }).join('');

      // Attach modal buttons
      grid.querySelectorAll('[data-select-tariff]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.openRkomModal(btn.getAttribute('data-select-tariff'));
        });
      });

      // Notify snow engine of new tariff card positions
      if (window.rkomSnowEngine) {
        setTimeout(() => window.rkomSnowEngine.rebuildCatchers(false), 80);
      }
    };

    segBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        segBtns.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        currentSegment = btn.getAttribute('data-segment');
        playWinterChime(783.99);
        render();
      });
    });

    if (tvToggle) {
      tvToggle.addEventListener('change', () => {
        includeTV = tvToggle.checked;
        playWinterChime(includeTV ? 987.77 : 659.25);
        render();
      });
    }

    render();
  }

  function initSimulator() {
    const presetBtns = document.querySelectorAll('.sim-preset');
    const fiberTime = document.getElementById('sim-fiber-time');
    const dslTime = document.getElementById('sim-dsl-time');
    const fiberBar = document.getElementById('sim-fiber-bar');
    const dslBar = document.getElementById('sim-dsl-bar');
    const tipEl = document.getElementById('sim-tip');
    if (!presetBtns.length) return;

    const applyScenario = (key) => {
      const s = SIM_SCENARIOS[key];
      if (!s) return;
      fiberTime.textContent = s.fiberText;
      dslTime.textContent = s.dslText;
      fiberBar.style.width = `${s.fiberPct}%`;
      dslBar.style.width = `${s.dslPct}%`;
      tipEl.textContent = s.tip;
    };

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        presetBtns.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        applyScenario(btn.getAttribute('data-sim'));
        playWinterChime(880);
      });
    });

    applyScenario('movie');
  }

  function initOstbayernMap() {
    const nodes = document.querySelectorAll('.city-node');
    const badgeEl = document.getElementById('map-badge');
    const cityEl = document.getElementById('map-city');
    const descEl = document.getElementById('map-desc');
    const speedEl = document.getElementById('map-speed');
    const statusEl = document.getElementById('map-status');
    if (!nodes.length) return;

    const selectCity = (cityKey) => {
      const data = CITY_DATA[cityKey];
      if (!data) return;
      nodes.forEach((n) => n.classList.toggle('is-active', n.getAttribute('data-city') === cityKey));
      badgeEl.textContent = data.badge;
      cityEl.textContent = data.title;
      descEl.textContent = data.desc;
      speedEl.textContent = data.speed;
      statusEl.textContent = data.status;
    };

    nodes.forEach((node) => {
      const key = node.getAttribute('data-city');
      node.addEventListener('click', () => {
        selectCity(key);
        playWinterChime(1174.66);
      });
      node.addEventListener('mouseenter', () => selectCity(key));
    });

    selectCity('regensburg');
  }

  function initSnowHud() {
    const hud = document.getElementById('snow-hud');
    const mobileToggle = document.getElementById('snow-hud-mobile-toggle');
    const modeBtns = document.querySelectorAll('[data-snow-mode]');
    const shakeBtn = document.getElementById('snow-shake-btn');
    const soundBtn = document.getElementById('snow-sound-btn');

    if (mobileToggle && hud) {
      mobileToggle.addEventListener('click', () => {
        const expanded = hud.classList.toggle('is-expanded');
        mobileToggle.setAttribute('aria-expanded', String(expanded));
        mobileToggle.textContent = expanded ? '✕ Schließen' : '❄ Winter-Effekte';
      });
    }

    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        modeBtns.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const mode = btn.getAttribute('data-snow-mode');
        if (window.rkomSnowEngine) {
          window.rkomSnowEngine.setMode(mode);
        }
        playWinterChime(mode === 'blizzard' ? 1318.5 : 880);
      });
    });

    if (shakeBtn) {
      shakeBtn.addEventListener('click', () => {
        if (window.rkomSnowEngine) {
          window.rkomSnowEngine.shakeOffSnow();
        }
        playWinterChime(1567.98);
      });
    }

    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        soundBtn.classList.toggle('is-active', soundEnabled);
        soundBtn.setAttribute('aria-pressed', String(soundEnabled));
        soundBtn.innerHTML = soundEnabled
          ? '<span>🎵</span> Spieluhr an'
          : '<span>🔕</span> Klang';
        if (soundEnabled) {
          startWinterMelody();
        } else {
          stopWinterMelody();
        }
      });
    }
  }

  /* ========================================================================
     6. Interactive 24-Door R-KOM Glasfaser Advent Calendar
     ======================================================================== */
  const ADVENT_DOORS = [
    { day: 1, icon: '🎄', title: 'Willkommen im R-KOM Lichter-Dezember!', text: 'Starten Sie entspannt in den Advent: Unsere Glasfaser-Tarife bringen echtes Highspeed-Internet ab 24,95 €/Mt. in den ersten 12 Monaten nach Regensburg & Ostbayern.', action: 'Glasfaser 150' },
    { day: 2, icon: '📡', title: '0 € Routermiete das ganze Jahr!', text: 'Bei R-KOM sparen Sie sich monatliche Router-Gebühren – eine leistungsstarke WLAN-FRITZ!Box ist direkt in Ihrem Glasfaser-Tarif enthalten.', action: 'Glasfaser 300' },
    { day: 3, icon: '✨', title: 'Regensburg-Tipp: Christkindlmarkt am Neupfarrplatz', text: 'Einer der ältesten und schönsten Weihnachtsmärkte Bayerns – nach dem Glühwein wartet zuhause ruckelfreies 4K-Streaming über Glasfaser.', action: '' },
    { day: 4, icon: '⚡', title: 'Lichtgeschwindigkeit heißt unter 5 ms Ping', text: 'Glasfaser leitet Daten per Lichtimpuls statt Kupferstrom – ideal für kristallklare Video-Calls mit weit entfernten Liebsten an Weihnachten.', action: 'Glasfaser 600' },
    { day: 5, icon: '🔄', title: 'Kostenloser Wechselservice inklusive', text: 'Sie müssen sich um nichts kümmern: Unser Regensburger Team übernimmt Kündigung und kostenlose Rufnummernmitnahme für Sie.', action: 'Kostenlose Beratung' },
    { day: 6, icon: '🎅', title: 'Nikolaus-Special: Romantischer Markt auf Schloss Thurn & Taxis', text: 'Im Fackelschein über den Schlossinnenhof schlendern – und im Stiefel steckt unser Weihnachts-Empfehlungstarif Glasfaser 300!', action: 'Glasfaser 300' },
    { day: 7, icon: '🎓', title: 'Young-Vorteil für alle unter 28 Jahren', text: 'Studierende in Regensburg & Deggendorf surfen mit Young Glasfaser schon ab 19,95 €/Mt. in den ersten 12 Monaten – inklusive Gratis-FRITZ!Box!', action: 'Young Glasfaser 300' },
    { day: 8, icon: '🌟', title: 'Heutiges Highlight (8. Dezember): Bis 2.000 Mbit/s FTTH!', text: 'Echte Glasfaser direkt bis in Ihre Wohnung – bereit für 4K-Weihnachtsfilme, Cloud-Gaming und ganze Großfamilien gleichzeitig. Heute den kostenlosen Verfügbarkeitscheck starten!', action: 'Glasfaser 1000' },
    { day: 9, icon: '🏰', title: 'Lucrezia-Markt der Kunsthandwerker', text: 'Stöbern am Haidplatz und Kohlenmarkt in der Regensburger Altstadt – regional, handgemacht und voller Herz, genau wie der Service der R-KOM.', action: '' },
    { day: 10, icon: '📺', title: 'R-KOM TV HD für alle Weihnachts-Klassiker', text: 'Ob „Drei Haselnüsse für Aschenbrödel“ oder Weihnachtskonzert: Über 100 Sender in brillantem HD lassen sich flexibel dazubuchen.', action: 'Glasfaser 300' },
    { day: 11, icon: '🛡', title: 'Data Center Ostbayern: 100 % Heimat für Ihre Daten', text: 'Unser TÜV TRUST IT-zertifiziertes Rechenzentrum in Regensburg schützt Unternehmensdaten regional, DSGVO-konform und mit grüner Energie.', action: 'Business Symmetrisch 500' },
    { day: 12, icon: '🌉', title: 'Winterspaziergang über die Steinerne Brücke', text: 'Wenn der Schnee auf den Brückenbögen glitzert und der Dom leuchtet: Teilen Sie Ihre schönsten Fotos dank bis zu 500 Mbit/s Upload in Sekunden!', action: '' },
    { day: 13, icon: '📶', title: 'WLAN-Tipp: Mesh im ganzen Haus', text: 'Mit FRITZ!Mesh reicht das Weihnachtslied-Streaming bis in den letzten Winkel – vom Wohnzimmer bis in die Plätzchen-Backstube.', action: '' },
    { day: 14, icon: '🏆', title: 'Ausgezeichnet: Best Business Award Gold', text: 'Nachhaltigkeit, regionale Verantwortung und wirtschaftliche Stärke – bestätigt durch Best Business Award Gold, EcoZert und CrefoZert.', action: '' },
    { day: 15, icon: '💼', title: 'Symmetrische Business-Power für Ostbayern', text: 'Für Kanzleien, Praxen und Mittelstand: Gleiche Geschwindigkeit im Down- und Upload bis 1.000 Mbit/s mit fester IPv4-Adresse.', action: 'Business Symmetrisch 500' },
    { day: 16, icon: '☕', title: 'Persönliche Beratung in der Kastenmaierstraße 1', text: 'Keine anonyme Hotline: Besuchen Sie unser Kundencenter in Regensburg (Mo–Fr 8–18 Uhr, Sa 9–14 Uhr) oder rufen Sie direkt unter 0941 6985-545 an.', action: 'Kostenlose Beratung' },
    { day: 17, icon: '🎮', title: 'Kein Warten unter dem Christbaum', text: 'Ein 95-GB-Konsolenspiel lädt mit R-KOM Glasfaser 1000 in rund 12 Minuten statt über 4 Stunden per DSL.', action: 'Glasfaser 1000' },
    { day: 18, icon: '🌍', title: 'Grüne Glasfaser spart Energie', text: 'Reine Glasfasernetze verbrauchen bis zu 60 % weniger Strom als alte Kupfernetze – gut für Ostbayern und für kommende Generationen.', action: '' },
    { day: 19, icon: '🎁', title: '0 € Hausanschluss im Ausbaugebiet', text: 'Im Rahmen unserer Ausbauoffensive „Initiative Zukunft – Glasfaser Ostbayern“ bringen wir die Glasfaser bei 24-Monats-Vertrag kostenlos ins Haus.*', action: 'Glasfaser 300' },
    { day: 20, icon: '❄', title: 'Schneesturm-Test: Eiskalt zuverlässig', text: 'Weil Glasfaser sicher unter der Erde liegt, stören weder Schnee, Eis noch Winterstürme Ihre Verbindung.', action: '' },
    { day: 21, icon: '✉', title: 'Persönliche Regensburg-Grußkarte senden', text: 'Nutzen Sie gleich unten unser kostenloses Weihnachtsgruß-Studio und verschicken Sie festliche Grüße in Lichtgeschwindigkeit!', action: '' },
    { day: 22, icon: '🚀', title: 'Zukunftssicher für 2027 und darüber hinaus', text: 'Während Kupfer am Limit ist, sind unsere Glasfasern schon heute bereit für Multi-Gigabit-Geschwindigkeiten.', action: 'Glasfaser 1000' },
    { day: 23, icon: '🕯', title: 'Vorfreude in ganz Ostbayern', text: 'Von Regensburg über Straubing und Neutraubling bis Deggendorf, Schwandorf und Plattling: Wir verbinden die Region.', action: '' },
    { day: 24, icon: '⭐', title: 'Frohe Weihnachten wünscht Ihre R-KOM!', text: 'Das gesamte Team der R-KOM in Regensburg wünscht Ihnen und Ihren Liebsten ein strahlendes, friedliches und wundervolles Weihnachtsfest!', action: 'Glasfaser 300' }
  ];

  function initAdventCalendar() {
    const grid = document.getElementById('advent-grid');
    const previewToggle = document.getElementById('advent-preview-toggle');
    const statusText = document.getElementById('advent-status-text');
    const revealCard = document.getElementById('advent-reveal-card');
    const revealKicker = document.getElementById('advent-reveal-kicker');
    const revealTitle = document.getElementById('advent-reveal-title');
    const revealText = document.getElementById('advent-reveal-text');
    const revealCta = document.getElementById('advent-reveal-cta');
    if (!grid) return;

    const now = new Date();
    const currentDay = now.getMonth() === 11 ? Math.min(24, now.getDate()) : 8;
    let previewAll = false;
    const openedDays = new Set();

    const updateStatus = () => {
      if (!statusText) return;
      statusText.innerHTML = previewAll
        ? `<strong>Vorschau-Modus aktiv:</strong> Alle 24 Türchen können jetzt frei getestet werden!`
        : `Heute ist der <strong>${currentDay}. Dezember</strong> – Türchen 1 bis ${currentDay} lassen sich öffnen!`;
    };

    const showDoorContent = (door, locked) => {
      if (!revealCard) return;
      if (locked) {
        revealKicker.textContent = `❄ Türchen ${door.day} · Noch vereist`;
        revealTitle.textContent = `Noch ein bisschen Geduld bis zum ${door.day}. Dezember!`;
        revealText.textContent = `Dieses Türchen öffnet sich regulär am ${door.day}. Dezember. Tipp: Aktiviere oben rechts den „Vorschau“-Schalter, um schon jetzt alle 24 Überraschungen anzusehen!`;
        revealCta.style.display = 'none';
      } else {
        revealKicker.textContent = `${door.icon} Türchen ${door.day} · R-KOM Adventskalender`;
        revealTitle.textContent = door.title;
        revealText.textContent = door.text;
        if (door.action) {
          revealCta.style.display = 'inline-flex';
          revealCta.textContent = 'Weihnachts-Vorteil anfragen';
          revealCta.onclick = () => window.openRkomModal && window.openRkomModal(door.action);
        } else {
          revealCta.style.display = 'none';
        }
      }
      revealCard.classList.add('is-visible');
      revealCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    const render = () => {
      updateStatus();
      grid.innerHTML = ADVENT_DOORS.map((door) => {
        const isUnlocked = previewAll || door.day <= currentDay;
        const isToday = !previewAll && door.day === currentDay;
        const isOpened = openedDays.has(door.day);
        const cls = [
          'advent-door',
          isOpened ? 'advent-door--opened' : (isToday ? 'advent-door--today' : (isUnlocked ? 'advent-door--unlocked' : 'advent-door--locked')),
          (door.day === 6 || door.day === 24) ? 'advent-door--special' : ''
        ].join(' ');

        const tag = isOpened ? 'Geöffnet ✓' : (isToday ? '★ Heute' : (isUnlocked ? 'Öffnen' : `Ab ${door.day}.12.`));
        const symbol = isOpened ? door.icon : (isUnlocked ? door.icon : '🔒');

        return `
          <button type="button" class="${cls}" data-advent-day="${door.day}" aria-label="Türchen ${door.day}">
            <span class="advent-door__icon">${symbol}</span>
            <span class="advent-door__num">${door.day}</span>
            <span class="advent-door__tag">${tag}</span>
          </button>
        `;
      }).join('');

      grid.querySelectorAll('[data-advent-day]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const day = parseInt(btn.getAttribute('data-advent-day'), 10);
          const door = ADVENT_DOORS.find((d) => d.day === day);
          if (!door) return;
          const isUnlocked = previewAll || day <= currentDay;
          if (isUnlocked) {
            openedDays.add(day);
            playWinterChime(day === 24 ? 1318.5 : 987.77);
            render();
            showDoorContent(door, false);
          } else {
            playWinterChime(523.25);
            showDoorContent(door, true);
          }
        });
      });
    };

    if (previewToggle) {
      previewToggle.addEventListener('change', () => {
        previewAll = previewToggle.checked;
        playWinterChime(previewAll ? 1046.5 : 659.25);
        render();
      });
    }

    render();
  }

  /* ========================================================================
     7. Digital Christmas Greeting Card Studio (Canvas PNG Export + Share)
     ======================================================================== */
  function initGreetingCardStudio() {
    const canvas = document.getElementById('greeting-card-canvas');
    const toInput = document.getElementById('card-to');
    const msgInput = document.getElementById('card-msg');
    const fromInput = document.getElementById('card-from');
    const styleBtns = document.querySelectorAll('[data-card-style]');
    const presetBtns = document.querySelectorAll('.card-preset-btn');
    const downloadBtn = document.getElementById('card-download-btn');
    const shareBtn = document.getElementById('card-share-btn');
    if (!canvas || !toInput || !msgInput || !fromInput) return;

    const ctx = canvas.getContext('2d');
    let currentStyle = 'midnight';

    const bgImg = new Image();
    let imgReady = false;
    bgImg.onload = () => {
      imgReady = true;
      drawCard();
    };
    bgImg.src = 'assets/images/regensburg-winter-hero.jpg';

    const THEMES = {
      midnight: {
        tintA: 'rgba(4, 15, 38, 0.72)',
        tintB: 'rgba(0, 82, 155, 0.54)',
        accent: '#38BDF8',
        gold: '#F7B955',
        border: 'rgba(125, 211, 252, 0.65)'
      },
      crimson: {
        tintA: 'rgba(38, 6, 18, 0.76)',
        tintB: 'rgba(159, 18, 57, 0.45)',
        accent: '#FDA4AF',
        gold: '#FFE4A0',
        border: 'rgba(247, 185, 85, 0.78)'
      },
      gold: {
        tintA: 'rgba(18, 13, 6, 0.74)',
        tintB: 'rgba(180, 95, 10, 0.42)',
        accent: '#FFE8B3',
        gold: '#F7B955',
        border: 'rgba(255, 232, 179, 0.82)'
      }
    };

    const wrapText = (context, text, x, y, maxWidth, lineHeight) => {
      const words = text.split(/\s+/);
      let line = '';
      let cy = y;
      for (let i = 0; i < words.length; i++) {
        const test = line ? `${line} ${words[i]}` : words[i];
        if (context.measureText(test).width > maxWidth && line) {
          context.fillText(line, x, cy);
          line = words[i];
          cy += lineHeight;
        } else {
          line = test;
        }
      }
      if (line) context.fillText(line, x, cy);
      return cy;
    };

    const drawCard = () => {
      const w = canvas.width;
      const h = canvas.height;
      const t = THEMES[currentStyle];

      ctx.clearRect(0, 0, w, h);

      // Background image or luxury night fallback
      if (imgReady) {
        const scale = Math.max(w / bgImg.width, h / bgImg.height);
        const dw = bgImg.width * scale;
        const dh = bgImg.height * scale;
        ctx.drawImage(bgImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
      } else {
        const bgGrad = ctx.createLinearGradient(0, 0, w, h);
        bgGrad.addColorStop(0, '#040B1A');
        bgGrad.addColorStop(1, '#0A254E');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);
      }

      // Festive Atmospheric Overlay
      const overlay = ctx.createLinearGradient(0, 0, w, h);
      overlay.addColorStop(0, t.tintA);
      overlay.addColorStop(0.55, t.tintB);
      overlay.addColorStop(1, 'rgba(3, 8, 20, 0.88)');
      ctx.fillStyle = overlay;
      ctx.fillRect(0, 0, w, h);

      // Decorative Snowflakes & Golden Bokeh on Card
      for (let i = 0; i < 48; i++) {
        const sx = ((i * 197 + 43) % (w - 60)) + 30;
        const sy = ((i * 131 + 29) % (h - 60)) + 30;
        const sr = 1.5 + (i % 4) * 1.1;
        ctx.beginPath();
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 232, 179, 0.52)' : 'rgba(255, 255, 255, 0.55)';
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Elegant Double Ornamental Frame
      ctx.strokeStyle = t.border;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(28, 28, w - 56, h - 56);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 1;
      ctx.strokeRect(40, 40, w - 80, h - 80);

      // Top Brand Pill
      ctx.textAlign = 'center';
      ctx.fillStyle = t.gold;
      ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('★  R-KOM WEIHNACHTSGRUSS IN LICHTGESCHWINDIGKEIT  ★', w / 2, 98);

      // Main Display Heading
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'italic 700 72px "Fraunces", Georgia, serif';
      ctx.shadowColor = 'rgba(0, 8, 26, 0.85)';
      ctx.shadowBlur = 22;
      ctx.fillText('Frohe Weihnachten', w / 2, 198);
      ctx.shadowBlur = 0;

      // Recipient
      ctx.fillStyle = t.accent;
      ctx.font = '700 30px "Space Grotesk", sans-serif';
      ctx.fillText(toInput.value.trim() || 'Liebe Familie & Freunde', w / 2, 264);

      // Message Body
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
      const endY = wrapText(ctx, msgInput.value.trim() || 'Frohe Weihnachten aus Regensburg!', w / 2, 336, w - 220, 44);

      // Divider Star
      ctx.fillStyle = t.gold;
      ctx.font = '700 24px sans-serif';
      ctx.fillText('✦   ❄   ✦', w / 2, Math.min(h - 140, endY + 58));

      // Sender
      ctx.fillStyle = '#FFE8B3';
      ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(fromInput.value.trim() || 'Herzliche Grüße aus Ostbayern', w / 2, h - 98);

      // Footer Branding
      ctx.fillStyle = 'rgba(203, 213, 225, 0.72)';
      ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('R-KOM GmbH · Regensburg & Ostbayern · www.r-kom.de', w / 2, h - 56);
    };

    [toInput, msgInput, fromInput].forEach((el) => el.addEventListener('input', drawCard));

    styleBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        styleBtns.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        currentStyle = btn.getAttribute('data-card-style');
        playWinterChime(880);
        drawCard();
      });
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        msgInput.value = btn.getAttribute('data-preset');
        playWinterChime(783.99);
        drawCard();
      });
    });

    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => {
        try {
          const link = document.createElement('a');
          link.download = 'R-KOM-Weihnachtskarte-2026.png';
          link.href = canvas.toDataURL('image/png');
          link.click();
          playWinterChime(1318.5);
        } catch (_) {
          alert('Tipp: Öffne die Seite über http://localhost:8090/, um die Karte als PNG herunterzuladen.');
        }
      });
    }

    if (shareBtn) {
      shareBtn.addEventListener('click', async () => {
        try {
          if (navigator.share) {
            canvas.toBlob(async (blob) => {
              if (blob && navigator.canShare && navigator.canShare({ files: [new File([blob], 'R-KOM-Weihnachtskarte.png', { type: 'image/png' })] })) {
                const file = new File([blob], 'R-KOM-Weihnachtskarte.png', { type: 'image/png' });
                await navigator.share({
                  title: 'R-KOM Weihnachtsgrüße aus Regensburg',
                  text: msgInput.value.trim(),
                  files: [file]
                });
              } else {
                await navigator.share({
                  title: 'R-KOM Weihnachtsgrüße',
                  text: `${toInput.value}: ${msgInput.value} — ${fromInput.value}`
                });
              }
            }, 'image/png');
          } else {
            await navigator.clipboard.writeText(`${toInput.value}\n${msgInput.value}\n— ${fromInput.value} (R-KOM Regensburg)`);
            const oldText = shareBtn.textContent;
            shareBtn.textContent = '✓ Gruß kopiert!';
            setTimeout(() => { shareBtn.textContent = oldText; }, 2200);
          }
          playWinterChime(1046.5);
        } catch (_) {
          // User cancelled share sheet
        }
      });
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(drawCard);
    }
    drawCard();
  }

  function initRevealObserver() {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach((e) => e.classList.add('is-revealed'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '80px 0px' });

    els.forEach((el) => io.observe(el));
  }

  function initModal() {
    const backdrop = document.getElementById('order-modal');
    const closeBtn = document.getElementById('modal-close');
    const form = document.getElementById('modal-form');
    const select = document.getElementById('modal-tariff');
    const feedback = document.getElementById('modal-feedback');
    if (!backdrop) return;

    window.openRkomModal = (tariffName) => {
      if (tariffName && select) {
        // Ensure option exists
        let matched = false;
        for (const opt of select.options) {
          if (opt.value === tariffName) {
            opt.selected = true;
            matched = true;
            break;
          }
        }
        if (!matched) {
          const opt = document.createElement('option');
          opt.value = tariffName;
          opt.textContent = tariffName;
          opt.selected = true;
          select.appendChild(opt);
        }
      }
      if (feedback) feedback.style.display = 'none';
      backdrop.classList.add('is-open');
      playWinterChime(987.77);
    };

    const close = () => backdrop.classList.remove('is-open');

    closeBtn.addEventListener('click', close);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
    });

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (feedback) {
          feedback.style.display = 'block';
        }
        playWinterChime(1318.5);
        setTimeout(() => {
          form.reset();
        }, 400);
      });
    }
  }
})();
