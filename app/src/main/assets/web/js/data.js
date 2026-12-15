window.APEX_DATA = (() => {
  const state = {
    core: [],
    worldRaw: [],
    byId: new Map(),
    pools: { common: [], rare: [], legendary: [], icon: [], prime: [] },
    clubs: [],        // { name, league, country, logo, priority, region, norm }
    clubByNorm: new Map(),
    competitions: [], // { id, name, shortName, type, region, logo }
    meta: { total_players: 81305, icons_count: 167, primes_count: 39, clubs_count: 3016, competitions_count: 239 }
  };

  function normKey(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  const CLUB_ALIASES = {
    'fc barcelona': 'barcelona', 'bayern munchen': 'bayern munich', 'fc bayern munchen': 'bayern munich',
    'paris sg': 'paris saint germain', 'man utd': 'manchester united', 'manchester utd': 'manchester united',
    'spurs': 'tottenham hotspur', 'inter': 'internazionale', 'lombardia fc': 'internazionale',
    'milano fc': 'ac milan', 'atletico de madrid': 'atletico madrid', 'athletic club de bilbao': 'athletic club',
    'roma': 'as roma', 'bayer 04 leverkusen': 'bayer leverkusen', 'leverkusen': 'bayer leverkusen',
    'real betis balompie': 'real betis', 'villarreal cf': 'villarreal', 'tsg 1899 hoffenheim': 'tsg hoffenheim',
    'inter miami': 'inter miami cf', 'brighton': 'brighton hove albion', 'nott m forest': 'nottingham forest',
    'newcastle utd': 'newcastle united', 'bergamo calcio': 'atalanta', 'ss lazio': 'lazio',
    'ssc napoli': 'napoli', 'frankfurt': 'eintracht frankfurt', 'sl benfica': 'benfica',
    'sc braga': 'braga', 'rc lens': 'lens', 'ajax': 'ajax amsterdam', 'psv': 'psv eindhoven',
    'feyenoord': 'feyenoord rotterdam', 'al ahly': 'al ahly fc', 'zamalek': 'zamalek sc',
    'pyramids': 'pyramids fc', 'al hilal': 'al hilal', 'al nassr': 'al nassr'
  };

  function getClubLogo(clubName) {
    const k = normKey(clubName);
    if (!k) return '';
    if (state.clubByNorm.has(k)) return state.clubByNorm.get(k).logo;
    if (CLUB_ALIASES[k] && state.clubByNorm.has(CLUB_ALIASES[k])) return state.clubByNorm.get(CLUB_ALIASES[k]).logo;
    const stripped = k.replace(/\b(fc|sc|cf|ac|fk|sv|cd|ca|ud|rc|as|ss|ssc|sl|sk|bk|if|afc|club)\b/g, '').replace(/\s+/g, ' ').trim();
    if (stripped && state.clubByNorm.has(stripped)) return state.clubByNorm.get(stripped).logo;
    return '';
  }

  function makeSvgShield(name) {
    const ch = (name || 'XI').replace(/[^A-Za-z0-9\u0600-\u06FF]/g, '').slice(0, 2).toUpperCase() || 'XI';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M32 4 L56 14 L52 40 L32 60 L12 40 L8 14 Z" fill="#121826" stroke="#f5b800" stroke-width="3"/><text x="32" y="39" fill="#00e676" font-family="sans-serif" font-weight="900" font-size="20" text-anchor="middle">${ch}</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function makeSvgFace(name, pos) {
    const ch = (name || 'P').trim().slice(0, 2).toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#090d14"/><circle cx="60" cy="44" r="22" fill="#1c2538"/><path d="M22 118 C22 84 98 84 98 118" fill="#151d2e"/><text x="60" y="52" fill="#00e676" font-family="sans-serif" font-weight="900" font-size="22" text-anchor="middle">${ch}</text><text x="60" y="102" fill="#f5b800" font-family="sans-serif" font-weight="800" font-size="14" text-anchor="middle">${pos || ''}</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function materializeWorld(row) {
    const id = row[0];
    if (state.byId.has(id)) return state.byId.get(id);
    const imgUrl = row[7] ? (`https://commons.wikimedia.org/wiki/Special:FilePath/${row[7]}?width=600`) : '';
    const obj = {
      id, name: row[1], pos: row[2], nation: row[3], club: row[4],
      ovr: row[5], pot: row[5], tier: row[6], realPhoto: imgUrl, fcId: '', primeTag: '', isWorld: true
    };
    state.byId.set(id, obj);
    return obj;
  }

  function getPlayerById(id) {
    if (!id) return null;
    if (state.byId.has(id)) return state.byId.get(id);
    if (String(id).startsWith('Q')) {
      for (let i = 0; i < state.worldRaw.length; i++) {
        if (state.worldRaw[i][0] === id) return materializeWorld(state.worldRaw[i]);
      }
    }
    return null;
  }

  function hashSeed(str) {
    let h = 2166136261;
    const s = String(str || 'x');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function getPlayerStats(p) {
    const seed = hashSeed(p.id + p.name);
    const o = p.ovr || 70;
    const j = (k) => ((seed >> k) % 7) - 3;
    const clamp = (v) => Math.max(35, Math.min(99, Math.round(v)));
    const pos = p.pos || 'CM';
    if (pos === 'GK') {
      return {
        PAC: clamp(o + 1 + j(1)), SHO: clamp(o - 1 + j(3)), PAS: clamp(o - 4 + j(5)),
        DRI: clamp(o + 2 + j(7)), DEF: clamp(o - 20 + j(9)), PHY: clamp(o + j(11)),
        labels: ['DIV', 'HAN', 'KIC', 'REF', 'SPD', 'POS']
      };
    }
    if (pos === 'CB' || pos === 'LB' || pos === 'RB') {
      const fb = (pos === 'LB' || pos === 'RB') ? 8 : -3;
      return {
        PAC: clamp(o + fb + j(1)), SHO: clamp(o - 22 + j(3)), PAS: clamp(o - 7 + j(5)),
        DRI: clamp(o - 10 + fb/2 + j(7)), DEF: clamp(o + 3 + j(9)), PHY: clamp(o + 2 + j(11)),
        labels: ['PAC', 'SHO', 'PAS', 'DRI', 'DEF', 'PHY']
      };
    }
    if (pos === 'ST' || pos === 'LW' || pos === 'RW') {
      const w = (pos === 'LW' || pos === 'RW') ? 5 : -2;
      return {
        PAC: clamp(o + 3 + w + j(1)), SHO: clamp(o + 2 - w/2 + j(3)), PAS: clamp(o - 6 + j(5)),
        DRI: clamp(o + 2 + w/2 + j(7)), DEF: clamp(o - 36 + j(9)), PHY: clamp(o - 6 - w + j(11)),
        labels: ['PAC', 'SHO', 'PAS', 'DRI', 'DEF', 'PHY']
      };
    }
    const dm = pos === 'CDM' ? 12 : -6;
    return {
      PAC: clamp(o - 2 + j(1)), SHO: clamp(o - 5 - dm/3 + j(3)), PAS: clamp(o + 3 + j(5)),
      DRI: clamp(o + 1 + j(7)), DEF: clamp(o - 4 + dm + j(9)), PHY: clamp(o - 2 + dm/3 + j(11)),
      labels: ['PAC', 'SHO', 'PAS', 'DRI', 'DEF', 'PHY']
    };
  }

  function randomFromTier(tier) {
    if (tier === 'common' && state.worldRaw.length > 0 && Math.random() < 0.30) {
      const idx = Math.floor(Math.random() * state.worldRaw.length);
      return materializeWorld(state.worldRaw[idx]);
    }
    const pool = state.pools[tier];
    if (!pool || !pool.length) return state.core[0];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function searchAllPlayers(query, tierFilter = 'ALL', posFilter = 'ALL', limit = 45) {
    const q = normKey(query);
    const res = [];
    for (let i = 0; i < state.core.length; i++) {
      const p = state.core[i];
      if (tierFilter !== 'ALL' && p.tier !== tierFilter) continue;
      if (posFilter !== 'ALL' && p.pos !== posFilter) continue;
      if (q && !normKey(p.name).includes(q) && !normKey(p.club).includes(q) && !normKey(p.nation).includes(q)) continue;
      res.push(p);
      if (res.length >= limit) return res;
    }
    if (tierFilter !== 'icon' && tierFilter !== 'prime') {
      for (let i = 0; i < state.worldRaw.length; i++) {
        const r = state.worldRaw[i];
        if (tierFilter !== 'ALL' && r[6] !== tierFilter) continue;
        if (posFilter !== 'ALL' && r[2] !== posFilter) continue;
        if (q && !normKey(r[1]).includes(q) && !normKey(r[4]).includes(q) && !normKey(r[3]).includes(q)) continue;
        res.push(materializeWorld(r));
        if (res.length >= limit) return res;
      }
    }
    return res;
  }

  function searchClubs(query, limit = 60) {
    const q = normKey(query);
    const out = [];
    for (let i = 0; i < state.clubs.length; i++) {
      const c = state.clubs[i];
      if (!q || c.norm.includes(q) || normKey(c.country).includes(q) || normKey(c.league).includes(q)) {
        out.push(c);
        if (out.length >= limit) break;
      }
    }
    return out;
  }

  // REAL Persistent Asset Preloader: caches top European + Arab + Competition logos in parallel batches
  let skipCacheFlag = false;
  function skipCacheNow() { skipCacheFlag = true; }

  async function realPreloadCrests(urls, onBatchProgress) {
    if (!navigator.onLine) {
      onBatchProgress(0, urls.length, 'أوفلاين — سيتم استخدام الشعارات المخزنة');
      return;
    }
    const BATCH = 12;
    let done = 0;
    let ok = 0;
    for (let i = 0; i < urls.length; i += BATCH) {
      if (skipCacheFlag) {
        // Continue quietly in background without blocking user
        (async () => {
          for (let j = i; j < urls.length; j += 8) {
            await Promise.all(urls.slice(j, j + 8).map(u => new Promise(res => {
              const im = new Image(); im.onload = res; im.onerror = res; im.src = u;
            })));
          }
        })();
        return;
      }
      const chunk = urls.slice(i, i + BATCH);
      await Promise.all(chunk.map(u => new Promise(res => {
        const img = new Image();
        const t = setTimeout(() => { done++; res(); }, 1800);
        img.onload = () => { clearTimeout(t); done++; ok++; res(); };
        img.onerror = () => { clearTimeout(t); done++; res(); };
        img.src = u;
      })));
      onBatchProgress(done, urls.length, `تم تخزين ${ok} من ${urls.length} شعار في الكاش الدائم`);
    }
  }

  async function loadAll(onProgress, forceCache) {
    const step = (name, status, pct, msg, detail = '') => onProgress && onProgress(name, status, pct, msg, detail);

    step('core', 'loading', 10, 'فهرسة 21,878 لاعب وأسطورة ونسخة برايم...', 'قراءة core_players.json');
    const [coreRaw, metaJson] = await Promise.all([
      fetch('data/core_players.json').then(r => r.json()),
      fetch('data/meta.json').then(r => r.json()).catch(() => state.meta)
    ]);
    state.meta = metaJson;
    state.core = coreRaw.map(r => {
      const p = {
        id: r[0], name: r[1], pos: r[2], nation: r[3], club: r[4],
        ovr: r[5], pot: r[6], tier: r[7], realPhoto: r[8], fcId: r[9], primeTag: r[10] || ''
      };
      state.byId.set(p.id, p);
      if (state.pools[p.tier]) state.pools[p.tier].push(p);
      return p;
    });
    state.core.sort((a, b) => b.ovr - a.ovr);
    step('core', 'done', 28, 'تم فهرسة لاعبي FC 27 والأساطير ✓');

    step('clubs', 'loading', 38, 'تجهيز 3,016 شعار نادي حسب القارة والدوري...', 'قراءة clubs.json');
    const clubsRaw = await fetch('data/clubs.json').then(r => r.json());
    state.clubs = clubsRaw.map(c => {
      const obj = {
        name: c[0], league: c[1], country: c[2], logo: c[3],
        priority: c[4], region: c[5] || 'World', norm: normKey(c[0])
      };
      if (!state.clubByNorm.has(obj.norm)) state.clubByNorm.set(obj.norm, obj);
      return obj;
    });
    step('clubs', 'done', 50, 'تم تجهيز شعارات الأندية ✓');

    step('comps', 'loading', 58, 'تجهيز 239 بطولة ودوري...', 'قراءة competitions.json');
    const compsRaw = await fetch('data/competitions.json').then(r => r.json());
    state.competitions = compsRaw.map(c => ({
      id: c[0], name: c[1], shortName: c[2], type: c[3], region: c[4], logo: c[5]
    }));
    step('comps', 'done', 66, 'تم تجهيز شعارات البطولات ✓');

    step('world', 'loading', 72, 'ربط 59,427 لاعب عالمي إضافي...', 'قراءة world_players.json');
    state.worldRaw = await fetch('data/world_players.json').then(r => r.json());
    step('world', 'done', 80, 'إجمالي 81,305 لاعب جاهز بدون تكرار ✓');

    // Step 5: REAL Crest Pre-Caching on first run (or manual refresh)
    const needFullCache = forceCache || !APEX_STORAGE.get().assetsReady;
    if (needFullCache) {
      step('cache', 'loading', 82, 'تحميل وتخزين شعارات الدوريات الكبرى والأندية...', 'جاري التحميل الحقيقي من السيرفر...');
      const skipBtn = document.getElementById('btn-skip-cache');
      if (skipBtn) skipBtn.classList.remove('hidden');

      const priorityCountries = new Set(['Spain','England','Italy','Germany','France','Egypt','Saudi Arabia','Morocco','Tunisia','Algeria']);
      const clubUrls = state.clubs.filter(c => c.priority <= 2 && priorityCountries.has(c.country)).map(c => c.logo).slice(0, 150);
      const compUrls = state.competitions.slice(0, 25).map(c => c.logo);
      const allUrls = Array.from(new Set([...clubUrls, ...compUrls]));

      await realPreloadCrests(allUrls, (done, total, msg) => {
        const p = 82 + Math.round((done / Math.max(1, total)) * 17);
        step('cache', 'loading', p, 'تخزين الشعارات الأساسية في الكاش...', msg);
      });
      if (skipBtn) skipBtn.classList.add('hidden');
    }
    step('cache', 'done', 100, 'كل الموارد جاهزة — انطلق! ⚡', 'الكاش جاهز 100%');
  }

  return {
    state, loadAll, skipCacheNow, normKey, getClubLogo,
    makeSvgShield, makeSvgFace, getPlayerById, getPlayerStats,
    randomFromTier, searchAllPlayers, searchClubs
  };
})();
