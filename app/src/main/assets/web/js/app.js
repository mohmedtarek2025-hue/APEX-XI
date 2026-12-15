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

  // STRICT CONTINENT & COUNTRY MATCHING FOR CUPS (NO MORE MAN CITY IN CAF CHAMPIONS LEAGUE!)
  const CUP_DEFS = [
    { id: 'uefa-champions-league', title: 'دوري أبطال أوروبا', filter: c => c.priority === 1 && c.region === 'Europe' && ['Spain','England','Italy','Germany','France','Portugal','Netherlands'].includes(c.country), ovrMin: 81, ovrMax: 89, rewardC: 3200, rewardG: 32 },
    { id: 'caf-champions-league', title: 'دوري أبطال أفريقيا', filter: c => c.priority <= 2 && c.region === 'Africa', ovrMin: 74, ovrMax: 82, rewardC: 2600, rewardG: 26 },
    { id: 'afc-champions-league-elite', title: 'دوري أبطال آسيا للنخبة', filter: c => c.priority <= 2 && c.region === 'Asia', ovrMin: 75, ovrMax: 84, rewardC: 2800, rewardG: 28 },
    { id: 'arab-club-champions-cup', title: 'البطولة العربية للأندية', filter: c => c.priority <= 2 && ['Egypt','Saudi Arabia','Morocco','Tunisia','Algeria','UAE','Qatar','Iraq','Jordan'].includes(c.country), ovrMin: 74, ovrMax: 83, rewardC: 2600, rewardG: 26 },
    { id: 'copa-libertadores', title: 'كوبا ليبرتادوريس', filter: c => c.priority === 1 && c.region === 'South America', ovrMin: 76, ovrMax: 84, rewardC: 2700, rewardG: 27 },
    { id: 'egypt-cup', title: 'كأس مصر', filter: c => c.country === 'Egypt', ovrMin: 72, ovrMax: 80, rewardC: 2200, rewardG: 22 },
    { id: 'saudi-king-s-cup', title: 'كأس الملك السعودي', filter: c => c.country === 'Saudi Arabia', ovrMin: 75, ovrMax: 84, rewardC: 2500, rewardG: 25 },
    { id: 'copa-del-rey', title: 'كأس ملك إسبانيا', filter: c => c.priority === 1 && c.country === 'Spain', ovrMin: 78, ovrMax: 88, rewardC: 2800, rewardG: 28 },
    { id: 'english-fa-cup', title: 'كأس الاتحاد الإنجليزي', filter: c => c.priority === 1 && c.country === 'England', ovrMin: 78, ovrMax: 88, rewardC: 2800, rewardG: 28 },
    { id: 'fifa-club-world-cup', title: 'كأس العالم للأندية', filter: c => c.priority <= 2 && ['Europe','South America','Africa','Asia','North America'].includes(c.region), ovrMin: 79, ovrMax: 89, rewardC: 3800, rewardG: 38 }
  ];

  let activeSlotIdx = -1;
  let pickedOnboardClub = { name: 'Barcelona', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/83.png' };

  function haptic(type = 'light') {
    if (window.AndroidBridge && window.AndroidBridge.haptic) window.AndroidBridge.haptic(type);
  }

  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
  }

  function openModal(id) { document.getElementById(id).classList.add('active'); }
  function closeModal(id) { document.getElementById(id).classList.remove('active'); }

  window.handleAndroidBack = function() {
    if (document.getElementById('walkout-modal').classList.contains('active')) return true;
    const openModals = Array.from(document.querySelectorAll('.modal-backdrop.active'));
    if (openModals.length) {
      const top = openModals[openModals.length - 1];
      if (top.id !== 'match-modal') top.classList.remove('active');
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
    APEX_SFX.click();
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
    return { ovr: count ? Math.round(ovrSum / count) : 0, chem: Math.min(100, chem), count };
  }

  function autoPickSquad() {
    const save = APEX_STORAGE.get();
    const form = FORMATIONS[save.formation] || FORMATIONS['4-3-3'];
    const owned = save.inventory.map(id => APEX_DATA.getPlayerById(id)).filter(Boolean).sort((a,b) => b.ovr - a.ovr);
    const used = new Set();
    const newSquad = Array(11).fill(null);

    form.forEach((slot, i) => {
      const p = owned.find(x => !used.has(x.id) && x.pos === slot.pos);
      if (p) { newSquad[i] = p.id; used.add(p.id); }
    });
    form.forEach((slot, i) => {
      if (newSquad[i]) return;
      const p = owned.find(x => !used.has(x.id) && posGroup(x.pos) === posGroup(slot.pos));
      if (p) { newSquad[i] = p.id; used.add(p.id); }
    });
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
      const tier = idx >= 9 ? 'rare' : 'common';
      const pool = APEX_DATA.state.core.filter(p => p.pos === pos && p.tier === tier);
      const pick = pool.length ? pool[Math.floor(Math.random() * Math.min(pool.length, 80))] : APEX_DATA.randomFromTier(tier);
      if (pick && !save.inventory.includes(pick.id)) save.inventory.push(pick.id);
    });
    const star = APEX_DATA.randomFromTier('rare');
    if (star && !save.inventory.includes(star.id)) save.inventory.unshift(star.id);
    APEX_STORAGE.save();
    autoPickSquad();
  }

  // SINGLE HERO CARD PACK OPENING WITH FULL CINEMATIC WALKOUT!
  function openPack(packType, payMethod) {
    const save = APEX_STORAGE.get();
    const PRICES = {
      common:    { coins: 800,   gems: 10 },
      rare:      { coins: 2500,  gems: 25 },
      legendary: { coins: 7500,  gems: 70 },
      prime:     { coins: 14000, gems: 135 }
    };
    const cost = PRICES[packType][payMethod];
    if (payMethod === 'coins') {
      if (save.coins < cost) return toast(`الكوينز مش كفاية! محتاج ${cost.toLocaleString()} 🪙`);
      save.coins -= cost;
    } else {
      if (save.gems < cost) return toast(`الجواهر مش كفاية! محتاج ${cost} 💎`);
      save.gems -= cost;
    }

    let tier = 'common';
    const r = Math.random();
    if (packType === 'common') {
      tier = r < 0.02 ? 'legendary' : (r < 0.22 ? 'rare' : 'common');
    } else if (packType === 'rare') {
      tier = r < 0.025 ? 'icon' : (r < 0.05 ? 'prime' : (r < 0.29 ? 'legendary' : 'rare'));
    } else if (packType === 'legendary') {
      tier = r < 0.16 ? 'icon' : (r < 0.30 ? 'prime' : 'legendary');
    } else {
      tier = r < 0.38 ? 'prime' : 'icon';
    }

    const player = APEX_DATA.randomFromTier(tier);
    APEX_STORAGE.save();
    refreshTopBar();
    APEX_WALKOUT.play(player);
  }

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
    document.getElementById('btn-sound').textContent = save.soundOn ? '🔊' : '🔇';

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

    const today = new Date().toISOString().slice(0, 10);
    const claimed = save.lastDailyDate === today;
    document.getElementById('daily-status').textContent = claimed ? 'تم الاستلام ✓' : 'جاهزة';
    const dBtn = document.getElementById('btn-claim-daily');
    dBtn.disabled = claimed;
    dBtn.style.opacity = claimed ? '0.45' : '1';
    dBtn.textContent = claimed ? 'تم استلام مكافأة اليوم — نراك غداً ✓' : 'استلم 2,000 🪙 + 20 💎';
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
        APEX_SFX.click();
      };
    });
  }

  // REAL 3-STAGE CONTINENTAL & DOMESTIC KNOCKOUT CUPS!
  function playCupStage() {
    const save = APEX_STORAGE.get();
    const cup = save.activeCup;
    if (!cup) return;
    const stages = ['ربع النهائي', 'نصف النهائي', 'النهائي 🏆'];
    const opp = cup.opponents[cup.stage];
    const myMetrics = calcTeamMetrics();
    const myScorers = save.squadIds.map(id => APEX_DATA.getPlayerById(id)).filter(Boolean).map(p => p.name);
    const oppOvr = cup.ovrMin + cup.stage * 2 + Math.floor(Math.random() * 3);

    closeModal('opponent-modal');
    APEX_MATCH.startMatch({
      homeName: save.profile.clubName, awayName: opp.name,
      homeLogo: save.profile.clubLogo, awayLogo: opp.logo,
      homeOvr: myMetrics.ovr + Math.round(myMetrics.chem / 25),
      awayOvr: Math.min(cup.ovrMax, oppOvr),
      homePlayers: myScorers,
      compName: `${cup.title} — ${stages[cup.stage]}`,
      compLogo: cup.logo
    }, (hg, ag) => {
      save.stats.played++;
      // If knockout draw, decide on penalties cleanly!
      let won = hg > ag;
      let penNote = '';
      if (hg === ag) {
        won = Math.random() < 0.55;
        penNote = won ? ' (فوز بركلات الترجيح 5-4!)' : ' (خسارة بركلات الترجيح 4-5)';
      }
      if (won) {
        save.stats.won++;
        if (cup.stage === 2) {
          // CHAMPION!
          save.coins += cup.rewardC;
          save.gems += cup.rewardG;
          save.trophies.unshift({
            id: cup.id, name: cup.title, logo: cup.logo,
            club: save.profile.clubName, mode: 'بطولة قارية',
            date: new Date().toLocaleDateString('ar-EG')
          });
          save.activeCup = null;
          APEX_STORAGE.save();
          return `🏆 بطل ${cup.title}!${penNote} المكافأة: +${cup.rewardC.toLocaleString()} 🪙 و +${cup.rewardG} 💎!`;
        } else {
          cup.stage++;
          save.coins += 750; save.gems += 6;
          APEX_STORAGE.save();
          return `✅ تأهلت لـ ${stages[cup.stage]}!${penNote} (+750 🪙 +6 💎)`;
        }
      } else {
        save.stats.lost++;
        save.coins += 350;
        save.activeCup = null;
        APEX_STORAGE.save();
        return `❌ ودّعت البطولة من ${stages[cup.stage]}${penNote} — مكافأة المشاركة: +350 🪙`;
      }
    });
  }

  function openOpponentPicker(isCup) {
    const title = document.getElementById('opp-modal-title');
    const content = document.getElementById('opp-modal-content');
    const save = APEX_STORAGE.get();
    const myMetrics = calcTeamMetrics();
    const myScorers = save.squadIds.map(id => APEX_DATA.getPlayerById(id)).filter(Boolean).map(p => p.name);

    if (isCup) {
      if (save.activeCup) {
        const cup = save.activeCup;
        const stages = ['ربع النهائي', 'نصف النهائي', 'النهائي 🏆'];
        const nextOpp = cup.opponents[cup.stage];
        title.textContent = `🏆 ${cup.title}`;
        content.innerHTML = `
          <div class="cup-stage-card">
            <img src="${APEX_CARDS.esc(cup.logo)}" style="width:52px;height:52px;object-fit:contain;margin-bottom:6px;" onerror="__apexCrestErr(this)"/>
            <div><span class="cup-stage-pill">${stages[cup.stage]}</span></div>
            <div class="nf-teams" style="margin:10px 0;">
              <div class="nf-team"><img class="nf-crest" src="${APEX_CARDS.esc(save.profile.clubLogo)}"/><span>${APEX_CARDS.esc(save.profile.clubName)}</span></div>
              <div class="nf-vs">VS</div>
              <div class="nf-team"><img class="nf-crest" src="${APEX_CARDS.esc(nextOpp.logo)}"/><span>${APEX_CARDS.esc(nextOpp.name)}</span></div>
            </div>
            <small class="muted-sm">خصم حقيقي من نفس القارة/البطولة (${APEX_CARDS.esc(nextOpp.country)})</small>
            <button id="btn-play-cup-stage" class="btn-gold btn-lg" style="margin-top:8px;">⚔️ العب ${stages[cup.stage]} الآن</button>
            <button id="btn-abandon-cup" class="btn-danger btn-full" style="margin-top:7px;">انسحاب واختيار بطولة أخرى</button>
          </div>
        `;
        document.getElementById('btn-play-cup-stage').onclick = playCupStage;
        document.getElementById('btn-abandon-cup').onclick = () => {
          save.activeCup = null; APEX_STORAGE.save(); openOpponentPicker(true);
        };
        openModal('opponent-modal');
        return;
      }

      title.textContent = '🏆 اختر بطولة (3 أدوار خروج مغلوب)';
      content.innerHTML = `<div class="comp-grid">${CUP_DEFS.map(def => {
        const comp = APEX_DATA.state.competitions.find(c => c.id === def.id);
        const logo = comp ? comp.logo : APEX_DATA.makeSvgShield('CUP');
        return `
          <div class="comp-card" style="cursor:pointer;" data-cupdef="${def.id}">
            <img src="${APEX_CARDS.esc(logo)}" onerror="__apexCrestErr(this)"/>
            <div><b>${APEX_CARDS.esc(def.title)}</b><small>جائزة البطل: ${def.rewardC.toLocaleString()} 🪙 + ${def.rewardG} 💎</small></div>
          </div>
        `;
      }).join('')}</div>`;

      content.querySelectorAll('[data-cupdef]').forEach(el => {
        el.onclick = () => {
          const def = CUP_DEFS.find(d => d.id === el.dataset.cupdef);
          const comp = APEX_DATA.state.competitions.find(c => c.id === def.id);
          const eligible = APEX_DATA.state.clubs.filter(c => def.filter(c) && APEX_DATA.normKey(c.name) !== APEX_DATA.normKey(save.profile.clubName));
          const picked = eligible.sort(() => Math.random() - 0.5).slice(0, 3);
          if (picked.length < 3) return toast('لا توجد أندية كافية لهذه البطولة!');
          save.activeCup = {
            id: def.id, title: def.title,
            logo: comp ? comp.logo : APEX_DATA.makeSvgShield('CUP'),
            stage: 0, ovrMin: def.ovrMin, ovrMax: def.ovrMax,
            rewardC: def.rewardC, rewardG: def.rewardG,
            opponents: picked.map(c => ({ name: c.name, logo: c.logo, country: c.country }))
          };
          APEX_STORAGE.save();
          openOpponentPicker(true);
        };
      });
    } else {
      title.textContent = '⚔️ اختر النادي الخصم للمحاكاة 2D';
      const elites = APEX_DATA.state.clubs.filter(c => c.priority <= 2).slice(0, 90);
      content.innerHTML = `<div class="club-pick-grid tall">${elites.map(c => `
        <div class="club-pick-item" data-opp="${APEX_CARDS.esc(c.name)}">
          <img src="${APEX_CARDS.esc(c.logo)}" data-cname="${APEX_CARDS.esc(c.name)}" onerror="__apexCrestErr(this)"/>
          <span>${APEX_CARDS.esc(c.name)}</span>
          <small>${APEX_CARDS.esc(c.country)}</small>
        </div>
      `).join('')}</div>`;
      content.querySelectorAll('[data-opp]').forEach(el => {
        el.onclick = () => {
          const opp = elites.find(c => c.name === el.dataset.opp);
          closeModal('opponent-modal');
          APEX_MATCH.startMatch({
            homeName: save.profile.clubName, awayName: opp.name,
            homeLogo: save.profile.clubLogo, awayLogo: opp.logo,
            homeOvr: myMetrics.ovr + Math.round(myMetrics.chem / 25),
            awayOvr: 74 + Math.floor(Math.random() * 12),
            homePlayers: myScorers,
            compName: 'مباراة محاكاة APEX XI'
          }, (hg, ag) => {
            save.stats.played++;
            let cGain = 300, gGain = 2;
            if (hg > ag) {
              save.stats.won++; save.stats.winStreak = (save.stats.winStreak || 0) + 1;
              const streakBonus = Math.min(400, (save.stats.winStreak - 1) * 100);
              cGain = 1000 + streakBonus; gGain = 9;
            } else if (hg === ag) {
              save.stats.drawn++; save.stats.winStreak = 0; cGain = 500; gGain = 4;
            } else {
              save.stats.lost++; save.stats.winStreak = 0;
            }
            save.coins += cGain; save.gems += gGain;
            APEX_STORAGE.save();
            return `مكافأة المباراة: +${cGain.toLocaleString()} 🪙 و +${gGain} 💎`;
          });
        };
      });
    }
    openModal('opponent-modal');
  }

  function renderCompsTab() {
    const save = APEX_STORAGE.get();
    const tGrid = document.getElementById('trophy-cabinet-grid');
    if (!save.trophies.length) {
      tGrid.innerHTML = '<p class="muted-sm" style="grid-column:1/-1;">خزينة الكؤوس فاضية حالياً — العب بطولة قارية أو اربح الدوري في المسيرة لرفع أول كأس! 🏆</p>';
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
    document.getElementById('exp-player-meta').textContent = `عرض ${res.length} من إجمالي ${APEX_DATA.state.meta.total_players.toLocaleString()} لاعب بدون تكرار`;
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
        if (c) { pickedOnboardClub = { name: c.name, logo: c.logo }; renderOnboardingClubs(q); }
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
    document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => switchTab(b.dataset.tab));
    document.querySelectorAll('[data-goto]').forEach(b => b.onclick = () => switchTab(b.dataset.goto));
    document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => closeModal(b.dataset.close));

    document.getElementById('btn-skip-cache').onclick = () => APEX_DATA.skipCacheNow();

    document.getElementById('btn-sound').onclick = () => {
      const s = APEX_STORAGE.get();
      s.soundOn = !s.soundOn;
      APEX_STORAGE.save();
      refreshTopBar();
      toast(s.soundOn ? 'تم تشغيل المؤثرات الصوتية 🔊' : 'تم كتم الصوت 🔇');
    };

    document.querySelectorAll('.btn-pack').forEach(b => {
      b.onclick = () => openPack(b.dataset.pack, b.dataset.pay);
    });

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
        APEX_STORAGE.save(); refreshTopBar(); APEX_SFX.click();
      };
    });

    document.getElementById('btn-claim-daily').onclick = () => {
      const save = APEX_STORAGE.get();
      const today = new Date().toISOString().slice(0, 10);
      if (save.lastDailyDate === today) return;
      save.lastDailyDate = today;
      save.coins += 2000; save.gems += 20;
      APEX_STORAGE.save(); refreshTopBar(); APEX_SFX.goal(); haptic('medium');
      toast('🎁 تم استلام 2,000 🪙 و 20 💎!');
    };

    document.getElementById('formation-select').onchange = (e) => {
      const save = APEX_STORAGE.get();
      save.formation = e.target.value;
      APEX_STORAGE.save(); renderSquadTab(); refreshTopBar();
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

    document.getElementById('btn-showcase').onclick = () => APEX_SHOWCASE.open();
    document.getElementById('home-btn-showcase').onclick = () => APEX_SHOWCASE.open();
    document.getElementById('btn-save-showcase').onclick = () => APEX_SHOWCASE.saveOrShare();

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
      APEX_STORAGE.save(); closeModal('settings-modal'); refreshAll();
      toast('تم تحديث اسم المدرب ✓');
    };
    document.getElementById('btn-refresh-assets').onclick = () => {
      const save = APEX_STORAGE.get();
      save.assetsReady = false;
      APEX_STORAGE.save();
      location.reload();
    };
    document.getElementById('btn-reset-save').onclick = () => {
      if (confirm('متأكد إنك عايز تمسح كل تقدمك وتبدأ من الصفر؟')) {
        APEX_STORAGE.resetAll(); location.reload();
      }
    };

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
      toast(`أهلاً يا كابتن ${nm}! استلمت تشكيلتك و 6,000 🪙 و 60 💎 ⚡`);
    };

    APEX_WALKOUT.bindEvents();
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
    const detEl = document.getElementById('preload-detail');

    await APEX_DATA.loadAll((stepName, status, pct, msg, detail) => {
      bar.style.width = pct + '%';
      pctEl.textContent = pct + '%';
      stEl.textContent = msg;
      if (detail) detEl.textContent = detail;
      const li = document.querySelector(`#preload-steps li[data-step="${stepName}"]`);
      if (li) { li.classList.remove('loading', 'done'); li.classList.add(status); }
    }, !save.assetsReady);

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
        if (save.inventory.length < 11) giveStarterSquad();
        document.getElementById('app-shell').classList.remove('hidden');
        refreshAll();
      }
    }, 300);
  }

  document.addEventListener('DOMContentLoaded', boot);

  return { FORMATIONS, haptic, toast, openModal, closeModal, switchTab, calcTeamMetrics, refreshTopBar, refreshAll };
})();
