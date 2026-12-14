window.APEX_APP = (() => {
  const FORMATIONS = {
    '4-3-3': [
      { pos:'GK', x:50, y:89 },
      { pos:'LB', x:16, y:70 }, { pos:'CB', x:38, y:73 }, { pos:'CB', x:62, y:73 }, { pos:'RB', x:84, y:70 },
      { pos:'CM', x:26, y:49 }, { pos:'CDM', x:50, y:53 }, { pos:'CM', x:74, y:49 },
      { pos:'LW', x:18, y:23 }, { pos:'ST', x:50, y:16 }, { pos:'RW', x:82, y:23 }
    ],
    '4-4-2': [
      { pos:'GK', x:50, y:89 },
      { pos:'LB', x:16, y:70 }, { pos:'CB', x:38, y:73 }, { pos:'CB', x:62, y:73 }, { pos:'RB', x:84, y:70 },
      { pos:'LM', x:16, y:46 }, { pos:'CM', x:39, y:49 }, { pos:'CM', x:61, y:49 }, { pos:'RM', x:84, y:46 },
      { pos:'ST', x:36, y:20 }, { pos:'ST', x:64, y:20 }
    ],
    '4-2-3-1': [
      { pos:'GK', x:50, y:89 },
      { pos:'LB', x:16, y:72 }, { pos:'CB', x:38, y:75 }, { pos:'CB', x:62, y:75 }, { pos:'RB', x:84, y:72 },
      { pos:'CDM', x:37, y:56 }, { pos:'CDM', x:63, y:56 },
      { pos:'LM', x:18, y:36 }, { pos:'CAM', x:50, y:36 }, { pos:'RM', x:82, y:36 },
      { pos:'ST', x:50, y:16 }
    ],
    '3-2-4-1': [
      { pos:'GK', x:50, y:89 },
      { pos:'CB', x:24, y:73 }, { pos:'CB', x:50, y:75 }, { pos:'CB', x:76, y:73 },
      { pos:'CDM', x:36, y:56 }, { pos:'CDM', x:64, y:56 },
      { pos:'LW', x:15, y:35 }, { pos:'CAM', x:38, y:36 }, { pos:'CAM', x:62, y:36 }, { pos:'RW', x:85, y:35 },
      { pos:'ST', x:50, y:15 }
    ],
    '5-2-1-2': [
      { pos:'GK', x:50, y:89 },
      { pos:'LB', x:13, y:65 }, { pos:'CB', x:31, y:73 }, { pos:'CB', x:50, y:75 }, { pos:'CB', x:69, y:73 }, { pos:'RB', x:87, y:65 },
      { pos:'CM', x:36, y:50 }, { pos:'CM', x:64, y:50 },
      { pos:'CAM', x:50, y:34 },
      { pos:'ST', x:36, y:17 }, { pos:'ST', x:64, y:17 }
    ],
    '4-5-1': [
      { pos:'GK', x:50, y:89 },
      { pos:'LB', x:16, y:72 }, { pos:'CB', x:38, y:75 }, { pos:'CB', x:62, y:75 }, { pos:'RB', x:84, y:72 },
      { pos:'LM', x:15, y:45 }, { pos:'CM', x:34, y:49 }, { pos:'CDM', x:50, y:55 }, { pos:'CM', x:66, y:49 }, { pos:'RM', x:85, y:45 },
      { pos:'ST', x:50, y:18 }
    ]
  };

  let currentWalkoutPlayers = [];
  let activeSlotIdx = -1;
  let pickedOnboardClub = { name: 'Barcelona', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/83.png' };

  function haptic(type = 'light') {
    if (window.AndroidBridge && window.AndroidBridge.haptic) {
      window.AndroidBridge.haptic(type);
    }
  }

  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
  }

  function openModal(id) {
    document.getElementById(id).classList.add('active');
  }
  function closeModal(id) {
    document.getElementById(id).classList.remove('active');
  }

  // Android Hardware Back Button Support
  window.handleAndroidBack = function() {
    const openModals = Array.from(document.querySelectorAll('.modal-backdrop.active'));
    if (openModals.length) {
      const top = openModals[openModals.length - 1];
      if (top.id !== 'match-modal' && top.id !== 'walkout-modal') {
        top.classList.remove('active');
        return true;
      }
      return true;
    }
    const activeTab = document.querySelector('.tab-page.active');
    if (activeTab && activeTab.id !== 'tab-home') {
      switchTab('tab-home');
      return true;
    }
    return false;
  };

  function switchTab(tabId) {
    document.querySelectorAll('.tab-page').forEach(p => p.classList.toggle('active', p.id === tabId));
    document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.tab === tabId));
    document.getElementById('main-view').scrollTop = 0;
    if (tabId === 'tab-career') APEX_CAREER.render();
    if (tabId === 'tab-comps') renderCompsTab();
    haptic('light');
  }

  function posGroup(pos) {
    if (pos === 'GK') return 'GK';
    if (['CB','LB','RB'].includes(pos)) return 'DEF';
    if (['CDM','CM','CAM','LM','RM'].includes(pos)) return 'MID';
    return 'FWD';
  }

  function calcTeamMetrics() {
    const save = APEX_STORAGE.get();
    const form = FORMATIONS[save.formation] || FORMATIONS['4-3-3'];
    let ovrSum = 0, count = 0, chem = 0;
    const clubs = {}, nations = {};

    form.forEach((slot, i) => {
      const pid = save.squadIds[i];
      const p = pid ? APEX_DATA.getPlayerById(pid) : null;
      if (!p) return;
      ovrSum += p.ovr;
      count++;
      if (p.pos === slot.pos) chem += 7;
      else if (posGroup(p.pos) === posGroup(slot.pos)) chem += 4;
      else chem += 1;
      clubs[p.club] = (clubs[p.club] || 0) + 1;
      nations[p.nation] = (nations[p.nation] || 0) + 1;
    });
    Object.values(clubs).forEach(v => { if (v >= 2) chem += v * 3; });
    Object.values(nations).forEach(v => { if (v >= 2) chem += v * 2; });
    return {
      ovr: count ? Math.round(ovrSum / count) : 0,
      chem: Math.min(100, chem),
      count
    };
  }

  function autoPickSquad() {
    const save = APEX_STORAGE.get();
    const form = FORMATIONS[save.formation] || FORMATIONS['4-3-3'];
    const owned = save.inventory.map(id => APEX_DATA.getPlayerById(id)).filter(Boolean).sort((a,b) => b.ovr - a.ovr);
    const used = new Set();
    const newSquad = Array(11).fill(null);

    // Pass 1: Exact position
    form.forEach((slot, i) => {
      const p = owned.find(x => !used.has(x.id) && x.pos === slot.pos);
      if (p) { newSquad[i] = p.id; used.add(p.id); }
    });
    // Pass 2: Same positional group
    form.forEach((slot, i) => {
      if (newSquad[i]) return;
      const p = owned.find(x => !used.has(x.id) && posGroup(x.pos) === posGroup(slot.pos));
      if (p) { newSquad[i] = p.id; used.add(p.id); }
    });
    // Pass 3: Highest OVR remaining
    form.forEach((slot, i) => {
      if (newSquad[i]) return;
      const p = owned.find(x => !used.has(x.id));
      if (p) { newSquad[i] = p.id; used.add(p.id); }
    });

    save.squadIds = newSquad;
    APEX_STORAGE.save();
    renderSquadTab();
    refreshTopBar();
    toast('تم ترتيب أفضل تشكيلة تلقائياً ⚡');
  }

  function giveStarterSquad() {
    const save = APEX_STORAGE.get();
    if (save.inventory.length >= 11) return;
    const positions = ['GK','LB','CB','CB','RB','CDM','CM','CM','LW','ST','RW'];
    positions.forEach((pos, idx) => {
      const tier = idx >= 8 ? 'rare' : 'common';
      const pool = APEX_DATA.state.core.filter(p => p.pos === pos && p.tier === tier);
      const pick = pool.length ? pool[Math.floor(Math.random() * Math.min(pool.length, 80))] : APEX_DATA.randomFromTier(tier);
      if (pick && !save.inventory.includes(pick.id)) save.inventory.push(pick.id);
    });
    // Bonus welcome star (84+ Legendary!)
    const star = APEX_DATA.randomFromTier('legendary');
    if (star && !save.inventory.includes(star.id)) save.inventory.unshift(star.id);
    APEX_STORAGE.save();
    autoPickSquad();
  }

  // PACK OPENING SYSTEM
  function openPack(packType, payMethod) {
    const save = APEX_STORAGE.get();
    const PRICES = {
      common:    { coins: 1000,  gems: 10 },
      rare:      { coins: 3500,  gems: 35 },
      legendary: { coins: 9000,  gems: 85 },
      prime:     { coins: 16000, gems: 150 }
    };
    const cost = PRICES[packType][payMethod];
    if (payMethod === 'coins') {
      if (save.coins < cost) return toast(`الكوينز مش كفاية! محتاج ${cost.toLocaleString()} 🪙`);
      save.coins -= cost;
    } else {
      if (save.gems < cost) return toast(`الجواهر مش كفاية! محتاج ${cost} 💎`);
      save.gems -= cost;
    }

    const pulls = [];
    const pickUnique = (tier) => {
      for (let t = 0; t < 10; t++) {
        const p = APEX_DATA.randomFromTier(tier);
        if (p && !pulls.some(x => x.id === p.id)) return p;
      }
      return APEX_DATA.randomFromTier(tier);
    };

    if (packType === 'common') {
      pulls.push(pickUnique(Math.random() < 0.02 ? 'legendary' : (Math.random() < 0.22 ? 'rare' : 'common')));
      pulls.push(pickUnique(Math.random() < 0.15 ? 'rare' : 'common'));
      pulls.push(pickUnique('common'));
    } else if (packType === 'rare') {
      const r = Math.random();
      pulls.push(pickUnique(r < 0.05 ? (Math.random() < 0.5 ? 'icon' : 'prime') : (r < 0.28 ? 'legendary' : 'rare')));
      pulls.push(pickUnique('rare'));
      pulls.push(pickUnique(Math.random() < 0.5 ? 'rare' : 'common'));
    } else if (packType === 'legendary') {
      const r = Math.random();
      pulls.push(pickUnique(r < 0.16 ? 'icon' : (r < 0.30 ? 'prime' : 'legendary')));
      pulls.push(pickUnique(Math.random() < 0.35 ? 'legendary' : 'rare'));
      pulls.push(pickUnique('rare'));
    } else {
      // Icons & Prime Pack
      pulls.push(pickUnique(Math.random() < 0.38 ? 'prime' : 'icon'));
      pulls.push(pickUnique(Math.random() < 0.25 ? 'icon' : 'legendary'));
      pulls.push(pickUnique('legendary'));
    }

    pulls.sort((a, b) => b.ovr - a.ovr);
    currentWalkoutPlayers = pulls;
    APEX_STORAGE.save();
    refreshTopBar();

    const best = pulls[0];
    const banner = document.getElementById('walkout-banner');
    if (best.tier === 'icon') { banner.textContent = '👑 WALKOUT أسطورة خالدة — ICON!'; haptic('heavy'); }
    else if (best.tier === 'prime') { banner.textContent = '🔥 WALKOUT برايم تاريخي — PRIME!'; haptic('heavy'); }
    else if (best.tier === 'legendary') { banner.textContent = '⭐ WALKOUT نجم أسطوري!'; haptic('medium'); }
    else { banner.textContent = '🎴 تم فتح الباكج!'; haptic('light'); }

    const cardsBox = document.getElementById('walkout-cards');
    cardsBox.innerHTML = pulls.map((p, idx) => APEX_CARDS.renderCardHTML(p, { large: idx === 0 })).join('');
    cardsBox.querySelectorAll('.apex-card').forEach(el => {
      el.onclick = () => {
        const p = APEX_DATA.getPlayerById(el.dataset.pid);
        if (p) APEX_CARDS.openPlayerModal(p);
      };
    });

    const totalSell = pulls.reduce((s, p) => s + APEX_CARDS.getQuickSellValue(p), 0);
    document.getElementById('walkout-sell-val').textContent = totalSell.toLocaleString();
    openModal('walkout-modal');
  }

  // REFRESH UI FUNCTIONS
  function refreshTopBar() {
    const save = APEX_STORAGE.get();
    const m = calcTeamMetrics();
    const clubName = save.career ? save.career.userClub : save.profile.clubName;
    const clubLogo = save.career ? (save.career.teams[clubName]?.logo || save.profile.clubLogo) : save.profile.clubLogo;

    document.getElementById('top-manager-name').textContent = save.profile.managerName || 'المدرب';
    document.getElementById('top-club-name').textContent = clubName;
    document.getElementById('top-club-logo').src = clubLogo || APEX_DATA.makeSvgShield(clubName);
    document.getElementById('top-coins').textContent = save.coins.toLocaleString();
    document.getElementById('top-gems').textContent = save.gems.toLocaleString();

    document.getElementById('home-manager-name').textContent = save.profile.managerName || 'المدرب';
    document.getElementById('home-club-label').textContent = clubName;
    document.getElementById('home-club-logo').src = clubLogo || APEX_DATA.makeSvgShield(clubName);
    document.getElementById('home-team-ovr').textContent = m.ovr;
    document.getElementById('home-chem').textContent = m.chem;
    document.getElementById('home-club-count').textContent = save.inventory.length;
    document.getElementById('home-wins').textContent = save.stats.won;
    document.getElementById('home-trophies').textContent = save.trophies.length;

    document.getElementById('ex-coins').textContent = save.coins.toLocaleString();
    document.getElementById('ex-gems').textContent = save.gems.toLocaleString();

    // Daily status
    const today = new Date().toISOString().slice(0, 10);
    const claimed = save.lastDailyDate === today;
    document.getElementById('daily-status').textContent = claimed ? 'تم الاستلام ✓' : 'جاهزة';
    const dBtn = document.getElementById('btn-claim-daily');
    dBtn.disabled = claimed;
    dBtn.style.opacity = claimed ? '0.45' : '1';
    dBtn.textContent = claimed ? 'تم استلام مكافأة اليوم — نراك غداً ✓' : 'استلم 3,000 🪙 + 35 💎';
  }

  function renderPacksStrip() {
    const save = APEX_STORAGE.get();
    document.getElementById('club-inv-count').textContent = `${save.inventory.length} كارت`;
    const strip = document.getElementById('recent-pulls-strip');
    const recent = save.inventory.slice(0, 15).map(id => APEX_DATA.getPlayerById(id)).filter(Boolean);
    strip.innerHTML = recent.map(p => APEX_CARDS.renderCardHTML(p)).join('') || '<p class="muted-sm">افتح أول باكج عشان يظهر هنا!</p>';
    strip.querySelectorAll('.apex-card').forEach(el => {
      el.onclick = () => {
        const p = APEX_DATA.getPlayerById(el.dataset.pid);
        if (p) APEX_CARDS.openPlayerModal(p);
      };
    });
  }

  function renderSquadTab() {
    const save = APEX_STORAGE.get();
    const m = calcTeamMetrics();
    document.getElementById('squad-ovr').textContent = m.ovr;
    document.getElementById('squad-chem').textContent = m.chem;
    document.getElementById('formation-select').value = save.formation;

    const form = FORMATIONS[save.formation] || FORMATIONS['4-3-3'];
    const pitchSlots = document.getElementById('pitch-slots');
    pitchSlots.innerHTML = form.map((slot, idx) => {
      const pid = save.squadIds[idx];
      const p = pid ? APEX_DATA.getPlayerById(pid) : null;
      return `<div class="pitch-slot" style="left:${slot.x}%;top:${slot.y}%;">${APEX_CARDS.renderPitchSlotHTML(slot.pos, p, idx)}</div>`;
    }).join('');

    pitchSlots.querySelectorAll('.slot-card').forEach(el => {
      el.onclick = () => openSlotPicker(Number(el.dataset.slot));
    });

    // Club inventory list
    const q = APEX_DATA.normKey(document.getElementById('club-filter-input').value || '');
    const owned = save.inventory.map(id => APEX_DATA.getPlayerById(id)).filter(Boolean).sort((a,b) => b.ovr - a.ovr);
    document.getElementById('my-club-total').textContent = owned.length;
    const filtered = owned.filter(p => !q || APEX_DATA.normKey(p.name).includes(q) || APEX_DATA.normKey(p.club).includes(q)).slice(0, 60);

    const grid = document.getElementById('my-club-list');
    grid.innerHTML = filtered.map(p => APEX_CARDS.renderCardHTML(p)).join('');
    grid.querySelectorAll('.apex-card').forEach(el => {
      el.onclick = () => {
        const p = APEX_DATA.getPlayerById(el.dataset.pid);
        if (p) APEX_CARDS.openPlayerModal(p);
      };
    });
  }

  function openSlotPicker(slotIdx) {
    activeSlotIdx = slotIdx;
    const save = APEX_STORAGE.get();
    const slot = (FORMATIONS[save.formation] || FORMATIONS['4-3-3'])[slotIdx];
    document.getElementById('slot-modal-title').textContent = `اختر لاعب لمركز ${slot.pos}`;
    document.getElementById('slot-search').value = '';
    renderSlotPickerList(slot.pos, '');
    openModal('slot-modal');
  }

  function renderSlotPickerList(targetPos, query) {
    const save = APEX_STORAGE.get();
    const q = APEX_DATA.normKey(query);
    const owned = save.inventory.map(id => APEX_DATA.getPlayerById(id)).filter(Boolean);
    owned.sort((a, b) => {
      const aFit = a.pos === targetPos ? 2 : (posGroup(a.pos) === posGroup(targetPos) ? 1 : 0);
      const bFit = b.pos === targetPos ? 2 : (posGroup(b.pos) === posGroup(targetPos) ? 1 : 0);
      return (bFit - aFit) || (b.ovr - a.ovr);
    });
    const list = owned.filter(p => !q || APEX_DATA.normKey(p.name).includes(q)).slice(0, 50);
    const wrap = document.getElementById('slot-picker-list');
    wrap.innerHTML = list.map(p => {
      const inXI = save.squadIds.includes(p.id);
      return `
        <div class="market-row">
          <div class="mr-left">
            <div class="mr-ovr">${p.ovr}</div>
            <div class="mr-info">
              <b>${APEX_CARDS.esc(p.name)}</b>
              <small>${APEX_CARDS.esc(p.pos)} • ${APEX_CARDS.esc(p.club)} ${inXI ? '• في التشكيلة' : ''}</small>
            </div>
          </div>
          <button class="mr-btn" data-pick-pid="${APEX_CARDS.esc(p.id)}">اختيار</button>
        </div>
      `;
    }).join('');

    wrap.querySelectorAll('[data-pick-pid]').forEach(btn => {
      btn.onclick = () => {
        const pid = btn.dataset.pickPid;
        const oldIdx = save.squadIds.indexOf(pid);
        if (oldIdx >= 0) save.squadIds[oldIdx] = save.squadIds[activeSlotIdx];
        save.squadIds[activeSlotIdx] = pid;
        APEX_STORAGE.save();
        closeModal('slot-modal');
        renderSquadTab();
        refreshTopBar();
        haptic('light');
      };
    });
  }

  // QUICK MATCH & KNOCKOUT CUP LAUNCHER
  function openOpponentPicker(isCup) {
    const title = document.getElementById('opp-modal-title');
    const content = document.getElementById('opp-modal-content');
    const save = APEX_STORAGE.get();
    const myMetrics = calcTeamMetrics();
    const myScorers = save.squadIds.map(id => APEX_DATA.getPlayerById(id)).filter(Boolean).map(p => p.name);

    if (isCup) {
      title.textContent = '🏆 اختر بطولة خروج المغلوب';
      const featuredCups = [
        'uefa-champions-league', 'fifa-world-cup', 'caf-champions-league',
        'english-premier-league', 'spanish-laliga', 'saudi-pro-league',
        'egyptian-premier-league', 'copa-libertadores', 'fifa-club-world-cup'
      ];
      const comps = featuredCups.map(id => APEX_DATA.state.competitions.find(c => c.id === id)).filter(Boolean);
      content.innerHTML = `<div class="comp-grid">${comps.map(c => `
        <div class="comp-card" style="cursor:pointer;" data-cupid="${APEX_CARDS.esc(c.id)}">
          <img src="${APEX_CARDS.esc(c.logo)}" onerror="__apexCrestErr(this)"/>
          <div><b>${APEX_CARDS.esc(c.name)}</b><small>${APEX_CARDS.esc(c.region)} • جائزة 3,000 🪙 + كأس</small></div>
        </div>
      `).join('')}</div>`;
      content.querySelectorAll('[data-cupid]').forEach(el => {
        el.onclick = () => {
          const comp = comps.find(x => x.id === el.dataset.cupid);
          const elites = APEX_DATA.state.clubs.filter(c => c.priority <= 2);
          const opp = elites[Math.floor(Math.random() * Math.min(elites.length, 45))] || { name: 'Real Madrid', logo: '' };
          closeModal('opponent-modal');
          APEX_MATCH.startMatch({
            homeName: save.profile.clubName,
            awayName: opp.name,
            homeLogo: save.profile.clubLogo,
            awayLogo: opp.logo,
            homeOvr: myMetrics.ovr + Math.round(myMetrics.chem / 25),
            awayOvr: Math.max(76, myMetrics.ovr - 1 + Math.floor(Math.random() * 5)),
            homePlayers: myScorers,
            compName: `نهائي ${comp.name}`,
            compLogo: comp.logo
          }, (hg, ag) => {
            save.stats.played++;
            if (hg > ag) {
              save.stats.won++;
              save.coins += 3000; save.gems += 30;
              save.trophies.unshift({
                id: comp.id, name: comp.name, logo: comp.logo,
                club: save.profile.clubName, mode: 'بطولة الكأس',
                date: new Date().toLocaleDateString('ar-EG')
              });
              APEX_STORAGE.save();
              return `🏆 بطل ${comp.name}! المكافأة: +3,000 🪙 و +30 💎 + إضافة الكأس للخزينة!`;
            } else {
              if (hg === ag) save.stats.drawn++; else save.stats.lost++;
              save.coins += 650; save.gems += 5;
              APEX_STORAGE.save();
              return `مباراة قوية! مكافأة المشاركة: +650 🪙 و +5 💎`;
            }
          });
        };
      });
    } else {
      title.textContent = '⚔️ اختر النادي الخصم للمحاكاة';
      const elites = APEX_DATA.state.clubs.slice(0, 60);
      content.innerHTML = `<div class="club-pick-grid tall">${elites.map(c => `
        <div class="club-pick-item" data-opp="${APEX_CARDS.esc(c.name)}">
          <img src="${APEX_CARDS.esc(c.logo)}" data-cname="${APEX_CARDS.esc(c.name)}" onerror="__apexCrestErr(this)"/>
          <span>${APEX_CARDS.esc(c.name)}</span>
          <small>${APEX_CARDS.esc(c.league)}</small>
        </div>
      `).join('')}</div>`;
      content.querySelectorAll('[data-opp]').forEach(el => {
        el.onclick = () => {
          const opp = elites.find(c => c.name === el.dataset.opp);
          closeModal('opponent-modal');
          APEX_MATCH.startMatch({
            homeName: save.profile.clubName,
            awayName: opp.name,
            homeLogo: save.profile.clubLogo,
            awayLogo: opp.logo,
            homeOvr: myMetrics.ovr + Math.round(myMetrics.chem / 25),
            awayOvr: 74 + Math.floor(Math.random() * 13),
            homePlayers: myScorers,
            compName: 'مباراة محاكاة APEX XI'
          }, (hg, ag) => {
            save.stats.played++;
            let cGain = 450, gGain = 3;
            if (hg > ag) { cGain = 1500; gGain = 14; save.stats.won++; }
            else if (hg === ag) { cGain = 800; gGain = 6; save.stats.drawn++; }
            else { save.stats.lost++; }
            save.coins += cGain; save.gems += gGain;
            APEX_STORAGE.save();
            return `مكافأة المباراة: +${cGain.toLocaleString()} 🪙 و +${gGain} 💎`;
          });
        };
      });
    }
    openModal('opponent-modal');
  }

  // COMPETITIONS, TROPHIES & 81K EXPLORER
  function renderCompsTab() {
    const save = APEX_STORAGE.get();
    // 1. Trophies
    const tGrid = document.getElementById('trophy-cabinet-grid');
    if (!save.trophies.length) {
      tGrid.innerHTML = '<p class="muted-sm" style="grid-column:1/-1;">خزينة الكؤوس فاضية حالياً — العب بطولة خروج المغلوب أو اربح الدوري في المسيرة لرفع أول كأس! 🏆</p>';
    } else {
      tGrid.innerHTML = save.trophies.map(t => `
        <div class="trophy-item">
          <img src="${APEX_CARDS.esc(t.logo)}" onerror="__apexCrestErr(this)"/>
          <b>${APEX_CARDS.esc(t.name)}</b>
          <small>${APEX_CARDS.esc(t.club)} • ${APEX_CARDS.esc(t.date)}</small>
        </div>
      `).join('');
    }
    renderLeaguesList();
    renderExplorerPlayers();
    renderExplorerClubs();
  }

  function renderLeaguesList() {
    const q = APEX_DATA.normKey(document.getElementById('comp-search').value || '');
    const t = document.getElementById('comp-type').value || 'ALL';
    const list = APEX_DATA.state.competitions.filter(c =>
      (t === 'ALL' || c.type === t) && (!q || APEX_DATA.normKey(c.name).includes(q) || APEX_DATA.normKey(c.region).includes(q))
    );
    document.getElementById('comps-grid').innerHTML = list.map(c => `
      <div class="comp-card">
        <img src="${APEX_CARDS.esc(c.logo)}" loading="lazy" onerror="__apexCrestErr(this)"/>
        <div><b>${APEX_CARDS.esc(c.name)}</b><small>${APEX_CARDS.esc(c.region)}</small></div>
      </div>
    `).join('');
  }

  function renderExplorerPlayers() {
    const q = document.getElementById('exp-player-search').value || '';
    const tier = document.getElementById('exp-player-tier').value || 'ALL';
    const res = APEX_DATA.searchAllPlayers(q, tier, 'ALL', 42);
    document.getElementById('exp-player-meta').textContent = `عرض ${res.length} لاعب من إجمالي ${APEX_DATA.state.meta.total_players.toLocaleString()} لاعب بدون تكرار`;
    const grid = document.getElementById('exp-player-grid');
    grid.innerHTML = res.map(p => APEX_CARDS.renderCardHTML(p)).join('');
    grid.querySelectorAll('.apex-card').forEach(el => {
      el.onclick = () => {
        const p = APEX_DATA.getPlayerById(el.dataset.pid);
        if (p) APEX_CARDS.openPlayerModal(p);
      };
    });
  }

  function renderExplorerClubs() {
    const q = document.getElementById('exp-club-search').value || '';
    const res = APEX_DATA.searchClubs(q, 60);
    document.getElementById('exp-club-grid').innerHTML = res.map(c => `
      <div class="club-pick-item">
        <img src="${APEX_CARDS.esc(c.logo)}" loading="lazy" data-cname="${APEX_CARDS.esc(c.name)}" onerror="__apexCrestErr(this)"/>
        <span>${APEX_CARDS.esc(c.name)}</span>
        <small>${APEX_CARDS.esc(c.country)}</small>
      </div>
    `).join('');
  }

  function renderOnboardingClubs(q = '') {
    const list = APEX_DATA.searchClubs(q, 36);
    const grid = document.getElementById('onboard-club-grid');
    grid.innerHTML = list.map(c => `
      <div class="club-pick-item ${pickedOnboardClub.name === c.name ? 'selected' : ''}" data-cname="${APEX_CARDS.esc(c.name)}">
        <img src="${APEX_CARDS.esc(c.logo)}" data-cname="${APEX_CARDS.esc(c.name)}" onerror="__apexCrestErr(this)"/>
        <span>${APEX_CARDS.esc(c.name)}</span>
        <small>${APEX_CARDS.esc(c.country)}</small>
      </div>
    `).join('');
    grid.querySelectorAll('.club-pick-item').forEach(el => {
      el.onclick = () => {
        const c = list.find(x => x.name === el.dataset.cname);
        if (c) {
          pickedOnboardClub = { name: c.name, logo: c.logo };
          renderOnboardingClubs(q);
        }
      };
    });
  }

  function refreshAll() {
    refreshTopBar();
    renderPacksStrip();
    renderSquadTab();
    APEX_CAREER.render();
  }

  function bindEvents() {
    // Bottom nav & quick goto buttons
    document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => switchTab(b.dataset.tab));
    document.querySelectorAll('[data-goto]').forEach(b => b.onclick = () => switchTab(b.dataset.goto));
    document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => closeModal(b.dataset.close));

    // Packs
    document.querySelectorAll('.btn-pack').forEach(b => {
      b.onclick = () => openPack(b.dataset.pack, b.dataset.pay);
    });
    document.getElementById('btn-walkout-keep').onclick = () => {
      const save = APEX_STORAGE.get();
      let dupBonus = 0;
      currentWalkoutPlayers.forEach(p => {
        if (!save.inventory.includes(p.id)) {
          save.inventory.unshift(p.id);
        } else {
          dupBonus += APEX_CARDS.getQuickSellValue(p);
        }
      });
      if (dupBonus > 0) {
        save.coins += dupBonus;
        toast(`تم ضم الجدد وتحويل المكرر إلى +${dupBonus.toLocaleString()} 🪙!`);
      } else {
        toast('تم ضم جميع البطاقات لناديك بنجاح! ✓');
      }
      APEX_STORAGE.save();
      closeModal('walkout-modal');
      refreshAll();
    };
    document.getElementById('btn-walkout-sell').onclick = () => {
      const save = APEX_STORAGE.get();
      const val = currentWalkoutPlayers.reduce((s, p) => s + APEX_CARDS.getQuickSellValue(p), 0);
      save.coins += val;
      APEX_STORAGE.save();
      closeModal('walkout-modal');
      refreshAll();
      toast(`تم البيع السريع مقابل +${val.toLocaleString()} 🪙`);
    };

    // Exchange
    const openEx = () => { refreshTopBar(); openModal('exchange-modal'); };
    document.getElementById('btn-open-exchange').onclick = openEx;
    document.getElementById('home-btn-exchange').onclick = openEx;
    document.getElementById('packs-btn-exchange').onclick = openEx;
    document.querySelectorAll('.ex-btn').forEach(btn => {
      btn.onclick = () => {
        const save = APEX_STORAGE.get();
        const amt = Number(btn.dataset.amt);
        if (btn.dataset.ex === 'c2g') {
          if (save.coins < amt) return toast('الكوينز غير كافية!');
          const g = amt === 5000 ? 55 : 10;
          save.coins -= amt; save.gems += g;
          toast(`تم تحويل ${amt.toLocaleString()} 🪙 إلى ${g} 💎`);
        } else {
          if (save.gems < amt) return toast('الجواهر غير كافية!');
          const c = amt === 50 ? 5500 : 1000;
          save.gems -= amt; save.coins += c;
          toast(`تم تحويل ${amt} 💎 إلى ${c.toLocaleString()} 🪙`);
        }
        APEX_STORAGE.save();
        refreshTopBar();
        haptic('light');
      };
    });

    // Daily Reward
    document.getElementById('btn-claim-daily').onclick = () => {
      const save = APEX_STORAGE.get();
      const today = new Date().toISOString().slice(0, 10);
      if (save.lastDailyDate === today) return;
      save.lastDailyDate = today;
      save.coins += 3000;
      save.gems += 35;
      APEX_STORAGE.save();
      refreshTopBar();
      haptic('medium');
      toast('🎁 تم استلام 3,000 🪙 و 35 💎!');
    };

    // Squad & Match
    document.getElementById('formation-select').onchange = (e) => {
      const save = APEX_STORAGE.get();
      save.formation = e.target.value;
      APEX_STORAGE.save();
      renderSquadTab();
      refreshTopBar();
    };
    document.getElementById('btn-autopick').onclick = autoPickSquad;
    document.getElementById('club-filter-input').oninput = renderSquadTab;
    document.getElementById('slot-search').oninput = (e) => {
      const save = APEX_STORAGE.get();
      const slot = (FORMATIONS[save.formation] || FORMATIONS['4-3-3'])[activeSlotIdx];
      renderSlotPickerList(slot ? slot.pos : 'ST', e.target.value);
    };
    document.getElementById('btn-quick-match').onclick = () => openOpponentPicker(false);
    document.getElementById('btn-cup-match').onclick = () => openOpponentPicker(true);

    // Showcase Poster
    document.getElementById('btn-showcase').onclick = () => APEX_SHOWCASE.open();
    document.getElementById('home-btn-showcase').onclick = () => APEX_SHOWCASE.open();
    document.getElementById('btn-save-showcase').onclick = () => APEX_SHOWCASE.saveOrShare();

    // Settings & Profile
    const openSet = () => {
      document.getElementById('set-manager-name').value = APEX_STORAGE.get().profile.managerName || '';
      openModal('settings-modal');
    };
    document.getElementById('btn-settings').onclick = openSet;
    document.getElementById('btn-open-profile').onclick = openSet;
    document.getElementById('btn-save-profile').onclick = () => {
      const val = document.getElementById('set-manager-name').value.trim();
      if (!val) return toast('اكتب اسمك كمدرب أولاً!');
      const save = APEX_STORAGE.get();
      save.profile.managerName = val;
      APEX_STORAGE.save();
      closeModal('settings-modal');
      refreshAll();
      toast('تم تحديث اسم المدرب بنجاح ✓');
    };
    document.getElementById('btn-refresh-assets').onclick = () => {
      const save = APEX_STORAGE.get();
      save.assetsReady = false;
      APEX_STORAGE.save();
      location.reload();
    };
    document.getElementById('btn-reset-save').onclick = () => {
      if (confirm('متأكد إنك عايز تمسح كل تقدمك وتبدأ من الصفر؟')) {
        APEX_STORAGE.resetAll();
        location.reload();
      }
    };

    // Explorer Subtabs & Search
    document.querySelectorAll('[data-expsub]').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('[data-expsub]').forEach(b => b.classList.toggle('active', b === btn));
        document.querySelectorAll('.expsub-pane').forEach(p => p.classList.toggle('active', p.id === 'expsub-' + btn.dataset.expsub));
      };
    });
    document.getElementById('comp-search').oninput = renderLeaguesList;
    document.getElementById('comp-type').onchange = renderLeaguesList;
    document.getElementById('exp-player-search').oninput = renderExplorerPlayers;
    document.getElementById('exp-player-tier').onchange = renderExplorerPlayers;
    document.getElementById('exp-club-search').oninput = renderExplorerClubs;

    // Onboarding
    document.getElementById('onboard-club-search').oninput = (e) => renderOnboardingClubs(e.target.value);
    document.getElementById('btn-finish-onboard').onclick = () => {
      const nm = document.getElementById('onboard-name').value.trim();
      if (!nm) return toast('اكتب اسمك كمدرب عشان نبدأ!');
      const save = APEX_STORAGE.get();
      save.profile.managerName = nm;
      save.profile.clubName = pickedOnboardClub.name;
      save.profile.clubLogo = pickedOnboardClub.logo;
      save.onboarded = true;
      APEX_STORAGE.save();
      giveStarterSquad();
      document.getElementById('onboarding-screen').classList.remove('active');
      document.getElementById('app-shell').classList.remove('hidden');
      refreshAll();
      toast(`أهلاً يا كابتن ${nm}! استلمت فريقك و 15,000 🪙 و 150 💎 ⚡`);
    };

    APEX_MATCH.bindTactics();
    APEX_CAREER.initEvents();
  }

  async function boot() {
    const save = APEX_STORAGE.load();
    bindEvents();

    const preScreen = document.getElementById('preloader-screen');
    const bar = document.getElementById('preload-bar');
    const pctEl = document.getElementById('preload-pct');
    const stEl = document.getElementById('preload-status');

    await APEX_DATA.loadAll((stepName, status, pct, msg) => {
      bar.style.width = pct + '%';
      pctEl.textContent = pct + '%';
      stEl.textContent = msg;
      const li = document.querySelector(`#preload-steps li[data-step="${stepName}"]`);
      if (li) {
        li.classList.remove('loading', 'done');
        li.classList.add(status);
      }
    });

    // Update DB counters on Home
    document.getElementById('db-total-players').textContent = APEX_DATA.state.meta.total_players.toLocaleString();
    document.getElementById('db-total-icons').textContent = APEX_DATA.state.meta.icons_count.toLocaleString();
    document.getElementById('db-total-clubs').textContent = APEX_DATA.state.meta.clubs_count.toLocaleString();
    document.getElementById('db-total-comps').textContent = APEX_DATA.state.meta.competitions_count.toLocaleString();

    save.assetsReady = true;
    APEX_STORAGE.save();

    setTimeout(() => {
      preScreen.classList.remove('active');
      if (!save.onboarded) {
        renderOnboardingClubs('');
        document.getElementById('onboarding-screen').classList.add('active');
      } else {
        document.getElementById('app-shell').classList.remove('hidden');
        refreshAll();
      }
    }, 350);
  }

  document.addEventListener('DOMContentLoaded', boot);

  return { FORMATIONS, haptic, toast, openModal, closeModal, switchTab, calcTeamMetrics, refreshTopBar, refreshAll };
})();
