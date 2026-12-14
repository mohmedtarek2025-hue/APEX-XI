window.APEX_CAREER = (() => {
  const PLAYABLE_LEAGUES = [
    { key: 'LaLiga', label: 'الدوري الإسباني', country: 'Spain', compId: 'spanish-laliga' },
    { key: 'Premier League', label: 'الدوري الإنجليزي', country: 'England', compId: 'english-premier-league' },
    { key: 'Serie A', label: 'الدوري الإيطالي', country: 'Italy', compId: 'italian-serie-a' },
    { key: 'Bundesliga', label: 'الدوري الألماني', country: 'Germany', compId: 'german-bundesliga' },
    { key: 'Ligue 1', label: 'الدوري الفرنسي', country: 'France', compId: 'french-ligue-1' },
    { key: 'Saudi Pro League', label: 'دوري روشن السعودي', country: 'Saudi Arabia', compId: 'saudi-pro-league' },
    { key: 'Egyptian Premier League', label: 'الدوري المصري الممتاز', country: 'Egypt', compId: 'egyptian-premier-league' },
    { key: 'MLS', label: 'الدوري الأمريكي MLS', country: 'USA', compId: 'major-league-soccer-mls' },
    { key: 'Serie A', label: 'الدوري البرازيلي', country: 'Brazil', compId: 'brazilian-serie-a' }
  ];

  let selectedLeagueIdx = 0;

  function getCompLogo(compId) {
    const c = APEX_DATA.state.competitions.find(x => x.id === compId);
    return c ? c.logo : APEX_DATA.makeSvgShield('LG');
  }

  function getLeagueClubs(leagueObj) {
    const ln = APEX_DATA.normKey(leagueObj.key);
    const cn = APEX_DATA.normKey(leagueObj.country);
    const list = APEX_DATA.state.clubs.filter(c =>
      APEX_DATA.normKey(c.league) === ln && APEX_DATA.normKey(c.country) === cn
    );
    return list.slice(0, 12); // Fast, exciting 12-team league (22 rounds home & away or 11 rounds)
  }

  function buildClubRoster(clubName) {
    const cn = APEX_DATA.normKey(clubName);
    const matched = [];
    for (let i = 0; i < APEX_DATA.state.core.length; i++) {
      const p = APEX_DATA.state.core[i];
      if (p.tier === 'icon' || p.tier === 'prime') continue;
      if (APEX_DATA.normKey(p.club) === cn) {
        matched.push(p.id);
        if (matched.length >= 16) break;
      }
    }
    // Fill missing positional slots realistically from core players matching league strength
    const needed = ['GK','CB','CB','LB','RB','CDM','CM','CAM','LW','RW','ST'];
    const havePos = new Set(matched.map(id => (APEX_DATA.getPlayerById(id) || {}).pos));
    for (const pos of needed) {
      if (!havePos.has(pos) && matched.length < 15) {
        const pool = APEX_DATA.state.core.filter(p => p.pos === pos && p.ovr >= 70 && p.ovr <= 81 && !matched.includes(p.id));
        if (pool.length) {
          const pick = pool[Math.floor(Math.random() * Math.min(pool.length, 60))];
          matched.push(pick.id);
        }
      }
    }
    while (matched.length < 14) {
      const pick = APEX_DATA.randomFromTier('rare');
      if (pick && !matched.includes(pick.id)) matched.push(pick.id);
    }
    return matched;
  }

  function calcSquadOvr(ids) {
    const players = ids.map(id => APEX_DATA.getPlayerById(id)).filter(Boolean).sort((a, b) => b.ovr - a.ovr).slice(0, 11);
    if (!players.length) return 75;
    return Math.round(players.reduce((s, p) => s + p.ovr, 0) / players.length);
  }

  function playerPriceM(p) {
    // Realistic market valuation in € Millions
    const o = p.ovr || 70;
    if (o >= 91) return 145;
    if (o >= 89) return 110;
    if (o >= 87) return 82;
    if (o >= 85) return 60;
    if (o >= 83) return 42;
    if (o >= 80) return 26;
    if (o >= 77) return 15;
    if (o >= 74) return 8;
    return 4;
  }

  function generateSchedule(clubNames) {
    // Round-robin schedule (Berger tables)
    const teams = clubNames.slice();
    if (teams.length % 2 !== 0) teams.push('BYE');
    const n = teams.length;
    const rounds = [];
    for (let r = 0; r < n - 1; r++) {
      const fixtures = [];
      for (let i = 0; i < n / 2; i++) {
        const t1 = teams[i];
        const t2 = teams[n - 1 - i];
        if (t1 !== 'BYE' && t2 !== 'BYE') {
          fixtures.push(r % 2 === 0 ? [t1, t2] : [t2, t1]);
        }
      }
      rounds.push(fixtures);
      teams.splice(1, 0, teams.pop());
    }
    return rounds;
  }

  function startCareer(leagueObj, chosenClub) {
    const leagueClubs = getLeagueClubs(leagueObj);
    if (!leagueClubs.some(c => c.name === chosenClub.name)) {
      leagueClubs[leagueClubs.length - 1] = chosenClub;
    }

    const teams = {};
    leagueClubs.forEach(c => {
      const roster = buildClubRoster(c.name);
      const ovr = calcSquadOvr(roster);
      const budget = Math.max(25, Math.round((ovr - 62) * 7.5));
      teams[c.name] = {
        name: c.name,
        logo: c.logo,
        roster,
        ovr,
        budget,
        played: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0
      };
    });

    const schedule = generateSchedule(leagueClubs.map(c => c.name));
    const save = APEX_STORAGE.get();
    save.career = {
      season: 1,
      leagueName: leagueObj.label,
      leagueKey: leagueObj.key,
      compId: leagueObj.compId,
      compLogo: getCompLogo(leagueObj.compId),
      userClub: chosenClub.name,
      round: 0,
      schedule,
      teams,
      news: [
        { text: `🚨 رسمياً: تعيين ${save.profile.managerName || 'المدرب'} مديراً فنياً لنادي ${chosenClub.name} في ${leagueObj.label}!`, round: 0 }
      ]
    };
    APEX_STORAGE.save();
    APEX_APP.toast(`بدأت مسيرتك مع ${chosenClub.name}! 🏟️`);
    render();
  }

  // SMART GAP-DRIVEN AI TRANSFER ENGINE (انتقالات حسب نواقص كل فريق فقط!)
  function runSmartAITransfers(count = 4) {
    const save = APEX_STORAGE.get();
    const car = save.career;
    if (!car) return;

    const aiClubs = Object.values(car.teams).filter(t => t.name !== car.userClub);
    const allOwnedIds = new Set();
    Object.values(car.teams).forEach(t => t.roster.forEach(id => allOwnedIds.add(id)));

    const posGroups = {
      GK: { label: 'حراسة المرمى (GK)', positions: ['GK'], target: 1 },
      DEF: { label: 'خط الدفاع (CB/LB/RB)', positions: ['CB','LB','RB'], target: 4 },
      MID: { label: 'خط الوسط (CDM/CM/CAM)', positions: ['CDM','CM','CAM'], target: 4 },
      FWD: { label: 'خط الهجوم (ST/LW/RW)', positions: ['ST','LW','RW'], target: 3 }
    };

    const shuffled = aiClubs.sort(() => Math.random() - 0.5).slice(0, count);
    let signings = 0;

    shuffled.forEach(club => {
      const players = club.roster.map(id => APEX_DATA.getPlayerById(id)).filter(Boolean);
      // Detect the weakest positional group (lowest average OVR or missing depth)
      let weakestGroup = 'FWD';
      let weakestScore = 999;

      for (const [gKey, gInfo] of Object.entries(posGroups)) {
        const gp = players.filter(p => gInfo.positions.includes(p.pos));
        const avg = gp.length ? (gp.reduce((s, p) => s + p.ovr, 0) / gp.length) : 50;
        const depthPenalty = gp.length < gInfo.target ? (gInfo.target - gp.length) * 8 : 0;
        const score = avg - depthPenalty;
        if (score < weakestScore) {
          weakestScore = score;
          weakestGroup = gKey;
        }
      }

      const need = posGroups[weakestGroup];
      // Find a realistic target in that exact positional group within club budget & level
      const minOvr = Math.max(70, club.ovr - 4);
      const maxOvr = Math.min(89, club.ovr + 4);
      const candidates = APEX_DATA.state.core.filter(p =>
        p.tier !== 'icon' && p.tier !== 'prime' &&
        need.positions.includes(p.pos) &&
        p.ovr >= minOvr && p.ovr <= maxOvr &&
        !allOwnedIds.has(p.id) &&
        playerPriceM(p) <= club.budget
      );

      if (candidates.length) {
        const pick = candidates[Math.floor(Math.random() * Math.min(candidates.length, 35))];
        const fee = playerPriceM(pick);
        club.budget = Math.max(5, club.budget - fee);
        club.roster.push(pick.id);
        allOwnedIds.add(pick.id);
        // Keep roster tight: drop lowest-OVR surplus player if > 18
        if (club.roster.length > 18) {
          const sorted = club.roster.map(id => APEX_DATA.getPlayerById(id)).filter(Boolean).sort((a,b) => a.ovr - b.ovr);
          const rm = sorted[0];
          club.roster = club.roster.filter(id => id !== rm.id);
        }
        club.ovr = calcSquadOvr(club.roster);
        car.news.unshift({
          text: `🔄 ${club.name} يتعاقد مع ${pick.name} (${pick.pos} • OVR ${pick.ovr}) من ${pick.club} مقابل €${fee}M لتدعيم ${need.label}.`,
          round: car.round + 1
        });
        signings++;
      }
    });

    if (car.news.length > 35) car.news = car.news.slice(0, 35);
    APEX_STORAGE.save();
    return signings;
  }

  function buyPlayer(playerId) {
    const save = APEX_STORAGE.get();
    const car = save.career;
    if (!car) return;
    const club = car.teams[car.userClub];
    const p = APEX_DATA.getPlayerById(playerId);
    if (!p) return;
    if (club.roster.includes(p.id)) {
      APEX_APP.toast(`${p.name} موجود بالفعل في تشكيلتك!`);
      return;
    }
    const fee = playerPriceM(p);
    if (club.budget < fee) {
      APEX_APP.toast(`الميزانية غير كافية! محتاج €${fee}M ومتاح €${club.budget}M`);
      return;
    }
    // Remove from any rival club in this league if they own him
    Object.values(car.teams).forEach(t => {
      if (t.name !== club.name && t.roster.includes(p.id)) {
        t.roster = t.roster.filter(id => id !== p.id);
        t.budget += fee;
        t.ovr = calcSquadOvr(t.roster);
      }
    });
    club.budget -= fee;
    club.roster.unshift(p.id);
    club.ovr = calcSquadOvr(club.roster);
    car.news.unshift({
      text: `💣 صفقة مدوية! ${club.name} بقيادة ${save.profile.managerName} يضم ${p.name} (${p.pos} • ${p.ovr}) قادماً من ${p.club} مقابل €${fee}M!`,
      round: car.round + 1
    });
    APEX_STORAGE.save();
    APEX_APP.haptic('medium');
    APEX_APP.toast(`مبروك! ${p.name} انضم لـ ${club.name} ✍️`);
    render();
  }

  function recordResult(tHome, tAway, gh, ga) {
    tHome.played++; tAway.played++;
    tHome.gf += gh; tHome.ga += ga;
    tAway.gf += ga; tAway.ga += gh;
    if (gh > ga) { tHome.w++; tHome.pts += 3; tAway.l++; }
    else if (ga > gh) { tAway.w++; tAway.pts += 3; tHome.l++; }
    else { tHome.d++; tAway.d++; tHome.pts += 1; tAway.pts += 1; }
  }

  function getSortedTable(car) {
    return Object.values(car.teams).sort((a, b) =>
      (b.pts - a.pts) || ((b.gf - b.ga) - (a.gf - a.ga)) || (b.gf - a.gf)
    );
  }

  function finishRound(userGoals, oppGoals, userIsHome) {
    const save = APEX_STORAGE.get();
    const car = save.career;
    const fixtures = car.schedule[car.round];
    if (!fixtures) return;

    fixtures.forEach(([hName, aName]) => {
      const th = car.teams[hName];
      const ta = car.teams[aName];
      if (!th || !ta) return;
      if (hName === car.userClub || aName === car.userClub) {
        const gh = userIsHome ? userGoals : oppGoals;
        const ga = userIsHome ? oppGoals : userGoals;
        recordResult(th, ta, gh, ga);
      } else {
        // Realistic strength-based AI match simulation
        const diff = (th.ovr - ta.ovr) * 0.04;
        const gh = Math.max(0, Math.round(Math.random() * 2.4 + Math.max(0, diff)));
        const ga = Math.max(0, Math.round(Math.random() * 2.1 + Math.max(0, -diff)));
        recordResult(th, ta, gh, ga);
      }
    });

    car.round++;
    // Run gap-driven AI transfers every 3 matchdays
    if (car.round % 3 === 0) runSmartAITransfers(3);

    // Check End of Season!
    if (car.round >= car.schedule.length) {
      const table = getSortedTable(car);
      const champ = table[0];
      const userRank = table.findIndex(t => t.name === car.userClub) + 1;
      const uClub = car.teams[car.userClub];

      if (champ.name === car.userClub) {
        save.trophies.unshift({
          id: car.compId,
          name: `${car.leagueName} — الموسم ${car.season}`,
          logo: car.compLogo,
          club: car.userClub,
          mode: 'المسيرة',
          date: new Date().toLocaleDateString('ar-EG')
        });
        uClub.budget += 70;
        save.coins += 6000;
        save.gems += 60;
        car.news.unshift({ text: `🏆 بطل الدوري! ${car.userClub} بقيادة ${save.profile.managerName} يتوج بلقب ${car.leagueName} للموسم ${car.season}!`, round: car.round });
        APEX_APP.toast(`🏆 مبروك! تُوّجت بلقب ${car.leagueName} (+6,000 🪙 +60 💎)`);
      } else {
        uClub.budget += Math.max(20, 55 - userRank * 3);
        car.news.unshift({ text: `🏁 نهاية الموسم ${car.season}: ${champ.name} بطلاً للدوري، و${car.userClub} أنهى في المركز #${userRank}.`, round: car.round });
        APEX_APP.toast(`انتهى الموسم ${car.season} في المركز #${userRank} — تم تجديد الميزانية!`);
      }

      // Start Next Season + Youth Academy Regen!
      car.season++;
      car.round = 0;
      Object.values(car.teams).forEach(t => {
        t.played = 0; t.w = 0; t.d = 0; t.l = 0; t.gf = 0; t.ga = 0; t.pts = 0;
      });
      car.schedule = generateSchedule(Object.keys(car.teams));
      runSmartAITransfers(5);
    }

    APEX_STORAGE.save();
  }

  function playCurrentRound(quickSim = false) {
    const save = APEX_STORAGE.get();
    const car = save.career;
    if (!car) return;
    const fixtures = car.schedule[car.round];
    if (!fixtures) return;
    const myFix = fixtures.find(f => f[0] === car.userClub || f[1] === car.userClub);
    if (!myFix) {
      finishRound(0, 0, true);
      render();
      return;
    }
    const isHome = myFix[0] === car.userClub;
    const myTeam = car.teams[car.userClub];
    const oppTeam = car.teams[isHome ? myFix[1] : myFix[0]];

    if (quickSim) {
      const diff = (myTeam.ovr - oppTeam.ovr) * 0.045;
      const ug = Math.max(0, Math.round(Math.random() * 2.5 + Math.max(0, diff)));
      const og = Math.max(0, Math.round(Math.random() * 2.1 + Math.max(0, -diff)));
      finishRound(ug, og, isHome);
      APEX_APP.toast(`النتيجة: ${myTeam.name} ${ug} - ${og} ${oppTeam.name}`);
      render();
      APEX_APP.refreshTopBar();
      return;
    }

    const myScorers = myTeam.roster.map(id => APEX_DATA.getPlayerById(id)).filter(Boolean).slice(0, 6).map(p => p.name);
    const oppScorers = oppTeam.roster.map(id => APEX_DATA.getPlayerById(id)).filter(Boolean).slice(0, 6).map(p => p.name);

    APEX_MATCH.startMatch({
      homeName: myTeam.name,
      awayName: oppTeam.name,
      homeLogo: myTeam.logo,
      awayLogo: oppTeam.logo,
      homeOvr: myTeam.ovr,
      awayOvr: oppTeam.ovr,
      homePlayers: myScorers,
      awayPlayers: oppScorers,
      compName: `${car.leagueName} — الجولة ${car.round + 1}`,
      compLogo: car.compLogo
    }, (ug, og) => {
      finishRound(ug, og, isHome);
      const s = APEX_STORAGE.get();
      let cGain = 450, gGain = 3;
      if (ug > og) { cGain = 1400; gGain = 12; s.stats.won++; }
      else if (ug === og) { cGain = 750; gGain = 5; s.stats.drawn++; }
      else { s.stats.lost++; }
      s.stats.played++;
      s.coins += cGain; s.gems += gGain;
      APEX_STORAGE.save();
      render();
      return `مكافأة الجولة: +${cGain.toLocaleString()} 🪙 و +${gGain} 💎`;
    });
  }

  function renderSetup() {
    const chips = document.getElementById('career-league-chips');
    chips.innerHTML = PLAYABLE_LEAGUES.map((lg, idx) => `
      <button class="league-chip ${idx === selectedLeagueIdx ? 'active' : ''}" data-lgidx="${idx}">
        <img src="${APEX_CARDS.esc(getCompLogo(lg.compId))}" onerror="__apexCrestErr(this)" alt=""/>
        <span>${APEX_CARDS.esc(lg.label)}</span>
      </button>
    `).join('');

    chips.querySelectorAll('.league-chip').forEach(btn => {
      btn.onclick = () => {
        selectedLeagueIdx = Number(btn.dataset.lgidx);
        renderSetup();
      };
    });

    const lg = PLAYABLE_LEAGUES[selectedLeagueIdx];
    const clubs = getLeagueClubs(lg);
    const grid = document.getElementById('career-club-picker');
    grid.innerHTML = clubs.map(c => `
      <div class="club-pick-item" data-cname="${APEX_CARDS.esc(c.name)}">
        <img src="${APEX_CARDS.esc(c.logo)}" data-cname="${APEX_CARDS.esc(c.name)}" onerror="__apexCrestErr(this)" alt=""/>
        <span>${APEX_CARDS.esc(c.name)}</span>
        <small>${APEX_CARDS.esc(c.country)}</small>
      </div>
    `).join('');

    grid.querySelectorAll('.club-pick-item').forEach(item => {
      item.onclick = () => {
        const club = clubs.find(c => c.name === item.dataset.cname);
        if (club) startCareer(lg, club);
      };
    });
  }

  function renderMarket() {
    const save = APEX_STORAGE.get();
    const car = save.career;
    if (!car) return;
    const q = document.getElementById('market-search').value || '';
    const pos = document.getElementById('market-pos').value || 'ALL';
    const list = APEX_DATA.searchAllPlayers(q, 'ALL', pos, 40).filter(p => p.tier !== 'icon');
    const club = car.teams[car.userClub];

    const wrap = document.getElementById('market-results');
    wrap.innerHTML = list.map(p => {
      const fee = playerPriceM(p);
      const owned = club.roster.includes(p.id);
      return `
        <div class="market-row">
          <div class="mr-left" data-open-pid="${APEX_CARDS.esc(p.id)}">
            <div class="mr-ovr">${p.ovr}</div>
            <div class="mr-info">
              <b>${APEX_CARDS.esc(p.name)}</b>
              <small>${APEX_CARDS.esc(p.pos)} • ${APEX_CARDS.esc(p.club)} • ${APEX_CARDS.esc(p.nation)}</small>
            </div>
          </div>
          <button class="mr-btn" data-buy="${APEX_CARDS.esc(p.id)}" ${owned ? 'disabled style="opacity:.4"' : ''}>
            ${owned ? 'في فريقك' : `شراء €${fee}M`}
          </button>
        </div>
      `;
    }).join('') || '<p class="muted-sm">لا توجد نتائج مطابقة.</p>';

    wrap.querySelectorAll('[data-buy]').forEach(b => {
      b.onclick = () => buyPlayer(b.dataset.buy);
    });
    wrap.querySelectorAll('[data-open-pid]').forEach(el => {
      el.onclick = () => {
        const p = APEX_DATA.getPlayerById(el.dataset.openPid);
        if (p) APEX_CARDS.openPlayerModal(p, club.roster.includes(p.id) ? club.name : '');
      };
    });
  }

  function render() {
    const save = APEX_STORAGE.get();
    const car = save.career;
    const setupEl = document.getElementById('career-setup-view');
    const activeEl = document.getElementById('career-active-view');

    if (!car) {
      setupEl.classList.remove('hidden');
      activeEl.classList.add('hidden');
      renderSetup();
      return;
    }

    setupEl.classList.add('hidden');
    activeEl.classList.remove('hidden');

    const myTeam = car.teams[car.userClub];
    const table = getSortedTable(car);
    const rank = table.findIndex(t => t.name === car.userClub) + 1;

    document.getElementById('car-club-logo').src = myTeam.logo || APEX_DATA.makeSvgShield(myTeam.name);
    document.getElementById('car-league-logo').src = car.compLogo;
    document.getElementById('car-league-name').textContent = car.leagueName;
    document.getElementById('car-season').textContent = car.season;
    document.getElementById('car-club-name').textContent = myTeam.name;
    document.getElementById('car-manager-name').textContent = save.profile.managerName || 'المدرب';
    document.getElementById('car-rank').textContent = `#${rank}`;
    document.getElementById('car-budget').textContent = `€${myTeam.budget}M`;
    document.getElementById('car-round').textContent = car.round + 1;
    document.getElementById('car-total-rounds').textContent = car.schedule.length;
    document.getElementById('car-squad-ovr').textContent = `OVR ${myTeam.ovr}`;

    // Next fixture
    const fixtures = car.schedule[car.round] || [];
    const myFix = fixtures.find(f => f[0] === car.userClub || f[1] === car.userClub);
    if (myFix) {
      const th = car.teams[myFix[0]];
      const ta = car.teams[myFix[1]];
      document.getElementById('nf-home-name').textContent = th.name;
      document.getElementById('nf-away-name').textContent = ta.name;
      document.getElementById('nf-home-logo').src = th.logo;
      document.getElementById('nf-away-logo').src = ta.logo;
    }

    // Table
    document.getElementById('car-table-body').innerHTML = table.map((t, idx) => `
      <tr class="${t.name === car.userClub ? 'user-row' : ''}">
        <td>${idx + 1}</td>
        <td><div class="lt-club"><img src="${APEX_CARDS.esc(t.logo)}" onerror="__apexCrestErr(this)"/> <span>${APEX_CARDS.esc(t.name)}</span></div></td>
        <td>${t.played}</td><td>${t.w}</td><td>${t.d}</td><td>${t.l}</td>
        <td>${t.gf - t.ga}</td><td><b>${t.pts}</b></td>
      </tr>
    `).join('');

    // Career Squad with Dual-Club Display!
    const sqGrid = document.getElementById('car-squad-grid');
    const players = myTeam.roster.map(id => APEX_DATA.getPlayerById(id)).filter(Boolean).sort((a,b) => b.ovr - a.ovr);
    sqGrid.innerHTML = players.map(p => APEX_CARDS.renderCardHTML(p, { careerClub: myTeam.name })).join('');
    sqGrid.querySelectorAll('.apex-card').forEach(card => {
      card.onclick = () => {
        const p = APEX_DATA.getPlayerById(card.dataset.pid);
        if (p) APEX_CARDS.openPlayerModal(p, myTeam.name);
      };
    });

    // News Feed
    document.getElementById('car-news-feed').innerHTML = (car.news || []).map(n => `
      <div class="news-item">
        ${APEX_CARDS.esc(n.text)}
        <small>الجولة ${n.round}</small>
      </div>
    `).join('');

    renderMarket();
  }

  function initEvents() {
    document.querySelectorAll('[data-carsub]').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('[data-carsub]').forEach(b => b.classList.toggle('active', b === btn));
        document.querySelectorAll('.carsub-pane').forEach(p => p.classList.toggle('active', p.id === 'carsub-' + btn.dataset.carsub));
      };
    });
    document.getElementById('btn-car-play').onclick = () => playCurrentRound(false);
    document.getElementById('btn-car-sim').onclick = () => playCurrentRound(true);
    document.getElementById('btn-car-reset').onclick = () => {
      const s = APEX_STORAGE.get();
      s.career = null;
      APEX_STORAGE.save();
      render();
    };
    document.getElementById('btn-trigger-ai-window').onclick = () => {
      const n = runSmartAITransfers(5);
      render();
      APEX_APP.toast(`تم إتمام ${n} صفقات ذكية بين الأندية حسب نواقصها! 📰`);
    };
    document.getElementById('market-search').oninput = renderMarket;
    document.getElementById('market-pos').onchange = renderMarket;
  }

  return { render, initEvents };
})();
