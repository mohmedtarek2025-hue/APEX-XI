window.APEX_CAREER = (() => {
  const PLAYABLE_LEAGUES = [
    { key: 'LaLiga', label: 'الدوري الإسباني', country: 'Spain', compId: 'spanish-laliga' },
    { key: 'Premier League', label: 'الدوري الإنجليزي', country: 'England', compId: 'english-premier-league' },
    { key: 'Serie A', label: 'الدوري الإيطالي', country: 'Italy', compId: 'italian-serie-a' },
    { key: 'Bundesliga', label: 'الدوري الألماني', country: 'Germany', compId: 'german-bundesliga' },
    { key: 'Ligue 1', label: 'الدوري الفرنسي', country: 'France', compId: 'french-ligue-1' },
    { key: 'Egyptian Premier League', label: 'الدوري المصري الممتاز', country: 'Egypt', compId: 'egyptian-premier-league' },
    { key: 'Saudi Pro League', label: 'دوري روشن السعودي', country: 'Saudi Arabia', compId: 'saudi-pro-league' },
    { key: 'Botola Pro', label: 'البطولة المغربية', country: 'Morocco', compId: 'moroccan-botola-pro' },
    { key: 'Eredivisie', label: 'الدوري الهولندي', country: 'Netherlands', compId: 'dutch-eredivisie' },
    { key: 'Primeira Liga', label: 'الدوري البرتغالي', country: 'Portugal', compId: 'portuguese-primeira-liga' },
    { key: 'Super Lig', label: 'الدوري التركي', country: 'Turkey', compId: 'turkish-super-lig' },
    { key: 'Serie A', label: 'الدوري البرازيلي', country: 'Brazil', compId: 'brazilian-serie-a' }
  ];

  let selectedLeagueIdx = 0;

  function getCompLogo(compId) {
    const c = APEX_DATA.state.competitions.find(x => x.id === compId);
    return c ? c.logo : APEX_DATA.makeSvgShield('LG');
  }

  // FULL REAL LEAGUE CLUBS — EXACT SOURCE PRIORITY SO SAUDI=18 & MOROCCO=16 WITH ZERO DUPLICATES!
  function getLeagueClubs(leagueObj) {
    const ln = APEX_DATA.normKey(leagueObj.key);
    const cn = APEX_DATA.normKey(leagueObj.country);
    const p1 = APEX_DATA.state.clubs.filter(c =>
      c.priority === 1 &&
      APEX_DATA.normKey(c.league) === ln &&
      APEX_DATA.normKey(c.country) === cn
    );
    if (p1.length >= 12) return p1;
    const p2 = APEX_DATA.state.clubs.filter(c =>
      c.priority === 2 &&
      APEX_DATA.normKey(c.league) === ln &&
      APEX_DATA.normKey(c.country) === cn
    );
    return p2.length ? p2 : p1;
  }

  function buildClubRoster(clubName) {
    const cn = APEX_DATA.normKey(clubName);
    const matched = [];
    for (let i = 0; i < APEX_DATA.state.core.length; i++) {
      const p = APEX_DATA.state.core[i];
      if (p.tier === 'icon' || p.tier === 'prime') continue;
      if (APEX_DATA.normKey(p.club) === cn) {
        matched.push(p.id);
        if (matched.length >= 18) break;
      }
    }
    const needed = ['GK','CB','CB','LB','RB','CDM','CM','CAM','LW','RW','ST'];
    const havePos = new Set(matched.map(id => (APEX_DATA.getPlayerById(id) || {}).pos));
    for (const pos of needed) {
      if (!havePos.has(pos) && matched.length < 15) {
        const pool = APEX_DATA.state.core.filter(p => p.pos === pos && p.ovr >= 69 && p.ovr <= 79 && !matched.includes(p.id));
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

  // FULL DOUBLE ROUND-ROBIN (Home & Away: 38 rounds for 20 teams, 34 rounds for 18 teams!)
  function generateFullSchedule(clubNames) {
    const teams = clubNames.slice();
    if (teams.length % 2 !== 0) teams.push('BYE');
    const n = teams.length;
    const firstHalf = [];
    for (let r = 0; r < n - 1; r++) {
      const fixtures = [];
      for (let i = 0; i < n / 2; i++) {
        const t1 = teams[i];
        const t2 = teams[n - 1 - i];
        if (t1 !== 'BYE' && t2 !== 'BYE') {
          fixtures.push(r % 2 === 0 ? [t1, t2] : [t2, t1]);
        }
      }
      firstHalf.push(fixtures);
      teams.splice(1, 0, teams.pop());
    }
    const secondHalf = firstHalf.map(round => round.map(([h, a]) => [a, h]));
    return [...firstHalf, ...secondHalf];
  }

  function startCareer(leagueObj, chosenClub) {
    const leagueClubs = getLeagueClubs(leagueObj);
    if (!leagueClubs.some(c => c.name === chosenClub.name)) leagueClubs.push(chosenClub);

    const teams = {};
    leagueClubs.forEach(c => {
      const roster = buildClubRoster(c.name);
      const ovr = calcSquadOvr(roster);
      const budget = Math.max(20, Math.round((ovr - 62) * 7.5));
      teams[c.name] = {
        name: c.name, logo: c.logo, roster, ovr, budget,
        played: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0
      };
    });

    const schedule = generateFullSchedule(leagueClubs.map(c => c.name));
    const save = APEX_STORAGE.get();
    save.career = {
      season: 1,
      leagueName: leagueObj.label,
      leagueKey: leagueObj.key,
      compId: leagueObj.compId,
      compLogo: getCompLogo(leagueObj.compId),
      userClub: chosenClub.name,
      round: 0,
      playedManually: 0, // Tracks actual 2D played matches to block Quick-Sim Pack Coin exploits!
      schedule,
      teams,
      news: [
        { text: `🚨 رسمياً: تعيين ${save.profile.managerName || 'المدرب'} مديراً فنياً لنادي ${chosenClub.name} في ${leagueObj.label} (${leagueClubs.length} نادي • ${schedule.length} جولة)!`, round: 0 }
      ]
    };
    APEX_STORAGE.save();
    APEX_SFX.click();
    APEX_APP.toast(`بدأت مسيرتك مع ${chosenClub.name} (${schedule.length} جولة ذهاب وإياب)! 🏟️`);
    render();
  }

  // SMART GAP-DRIVEN AI TRANSFERS
  function runSmartAITransfers(count = 4) {
    const save = APEX_STORAGE.get();
    const car = save.career;
    if (!car) return 0;

    const aiClubs = Object.values(car.teams).filter(t => t.name !== car.userClub);
    const allOwnedIds = new Set();
    Object.values(car.teams).forEach(t => t.roster.forEach(id => allOwnedIds.add(id)));

    const posGroups = {
      GK:  { label: 'حراسة المرمى (GK)', positions: ['GK'], target: 1 },
      DEF: { label: 'خط الدفاع', positions: ['CB','LB','RB'], target: 4 },
      MID: { label: 'خط الوسط', positions: ['CDM','CM','CAM'], target: 4 },
      FWD: { label: 'خط الهجوم', positions: ['ST','LW','RW'], target: 3 }
    };

    const shuffled = aiClubs.sort(() => Math.random() - 0.5).slice(0, count);
    let signings = 0;

    shuffled.forEach(club => {
      const players = club.roster.map(id => APEX_DATA.getPlayerById(id)).filter(Boolean);
      let weakestGroup = 'FWD', weakestScore = 999;

      for (const [gKey, gInfo] of Object.entries(posGroups)) {
        const gp = players.filter(p => gInfo.positions.includes(p.pos));
        const avg = gp.length ? (gp.reduce((s, p) => s + p.ovr, 0) / gp.length) : 50;
        const depthPenalty = gp.length < gInfo.target ? (gInfo.target - gp.length) * 8 : 0;
        const score = avg - depthPenalty;
        if (score < weakestScore) { weakestScore = score; weakestGroup = gKey; }
      }

      const need = posGroups[weakestGroup];
      const minOvr = Math.max(68, club.ovr - 4);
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
        if (club.roster.length > 20) {
          const sorted = club.roster.map(id => APEX_DATA.getPlayerById(id)).filter(Boolean).sort((a,b) => a.ovr - b.ovr);
          club.roster = club.roster.filter(id => id !== sorted[0].id);
        }
        club.ovr = calcSquadOvr(club.roster);
        car.news.unshift({
          text: `🔄 ${club.name} يضم ${pick.name} (${pick.pos} • ${pick.ovr}) من ${pick.club} مقابل €${fee}M لتدعيم ${need.label}.`,
          round: car.round + 1
        });
        signings++;
      }
    });

    if (car.news.length > 40) car.news = car.news.slice(0, 40);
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
    if (club.roster.includes(p.id)) return APEX_APP.toast(`${p.name} موجود بالفعل في تشكيلتك!`);

    const fee = playerPriceM(p);
    if (club.budget < fee) return APEX_APP.toast(`ميزانية النادي غير كافية! محتاج €${fee}M ومتاح €${club.budget}M`);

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
      text: `💣 صفقة كبرى! ${club.name} بقيادة ${save.profile.managerName} يتعاقد مع ${p.name} (${p.pos} • ${p.ovr}) من ${p.club} مقابل €${fee}M!`,
      round: car.round + 1
    });
    APEX_STORAGE.save();
    APEX_SFX.click();
    APEX_APP.haptic('medium');
    APEX_APP.toast(`تم التعاقد مع ${p.name} ✍️`);
    render();
  }

  function sellPlayer(playerId, fee) {
    const save = APEX_STORAGE.get();
    const car = save.career;
    if (!car) return;
    const club = car.teams[car.userClub];
    if (club.roster.length <= 12) return APEX_APP.toast('لا يمكن البيع — يجب الإبقاء على 12 لاعب على الأقل!');
    const p = APEX_DATA.getPlayerById(playerId);
    club.roster = club.roster.filter(id => id !== playerId);
    club.budget += fee;
    club.ovr = calcSquadOvr(club.roster);
    car.news.unshift({
      text: `💰 ${club.name} يبيع ${p ? p.name : 'لاعب'} مقابل €${fee}M لتعزيز الميزانية.`,
      round: car.round + 1
    });
    APEX_STORAGE.save();
    APEX_APP.toast(`تم البيع بنجاح (+€${fee}M لميزانية النادي)`);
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

  function finishRound(userGoals, oppGoals, userIsHome, wasPlayedManually) {
    const save = APEX_STORAGE.get();
    const car = save.career;
    const fixtures = car.schedule[car.round];
    if (!fixtures) return;

    if (wasPlayedManually) car.playedManually = (car.playedManually || 0) + 1;

    fixtures.forEach(([hName, aName]) => {
      const th = car.teams[hName];
      const ta = car.teams[aName];
      if (!th || !ta) return;
      if (hName === car.userClub || aName === car.userClub) {
        const gh = userIsHome ? userGoals : oppGoals;
        const ga = userIsHome ? oppGoals : userGoals;
        recordResult(th, ta, gh, ga);
      } else {
        const diff = (th.ovr - ta.ovr) * 0.04;
        const gh = Math.max(0, Math.round(Math.random() * 2.3 + Math.max(0, diff)));
        const ga = Math.max(0, Math.round(Math.random() * 2.0 + Math.max(0, -diff)));
        recordResult(th, ta, gh, ga);
      }
    });

    car.round++;
    if (car.round % 5 === 0) runSmartAITransfers(4);

    // END OF FULL SEASON
    if (car.round >= car.schedule.length) {
      const table = getSortedTable(car);
      const champ = table[0];
      const userRank = table.findIndex(t => t.name === car.userClub) + 1;
      const uClub = car.teams[car.userClub];
      const minRequiredManual = Math.ceil(car.schedule.length * 0.4);
      const earnedPackBonus = (car.playedManually || 0) >= minRequiredManual;

      if (champ.name === car.userClub) {
        save.trophies.unshift({
          id: car.compId,
          name: `${car.leagueName} — الموسم ${car.season}`,
          logo: car.compLogo,
          club: car.userClub,
          mode: 'المسيرة',
          date: new Date().toLocaleDateString('ar-EG')
        });
        uClub.budget += 80;
        if (earnedPackBonus) {
          save.coins += 4500;
          save.gems += 40;
          APEX_APP.toast(`🏆 بطل ${car.leagueName}! مكافأة اللعب: +4,500 🪙 و +40 💎 و +€80M!`);
        } else {
          APEX_APP.toast(`🏆 بطل ${car.leagueName}! (+€80M للميزانية — العب ≥40% من الموسم 2D لفتح مكافأة الباكجات)`);
        }
        car.news.unshift({ text: `🏆 بطل الدوري! ${car.userClub} يتوج بلقب ${car.leagueName} (الموسم ${car.season})!`, round: car.round });
      } else {
        uClub.budget += Math.max(20, 60 - userRank * 2);
        car.news.unshift({ text: `🏁 نهاية الموسم ${car.season}: ${champ.name} بطلاً، و${car.userClub} أنهى #${userRank}.`, round: car.round });
        APEX_APP.toast(`انتهى الموسم ${car.season} في المركز #${userRank} — تم تجديد ميزانية النادي!`);
      }

      // Start Next Season
      car.season++;
      car.round = 0;
      car.playedManually = 0;
      Object.values(car.teams).forEach(t => {
        t.played = 0; t.w = 0; t.d = 0; t.l = 0; t.gf = 0; t.ga = 0; t.pts = 0;
      });
      car.schedule = generateFullSchedule(Object.keys(car.teams));
      runSmartAITransfers(6);
    }

    APEX_STORAGE.save();
  }

  let simLock = false;
  function playCurrentRound(quickSim = false) {
    const save = APEX_STORAGE.get();
    const car = save.career;
    if (!car) return;
    const fixtures = car.schedule[car.round];
    if (!fixtures) return;
    const myFix = fixtures.find(f => f[0] === car.userClub || f[1] === car.userClub);
    if (!myFix) {
      finishRound(0, 0, true, false);
      render();
      return;
    }
    const isHome = myFix[0] === car.userClub;
    const myTeam = car.teams[car.userClub];
    const oppTeam = car.teams[isHome ? myFix[1] : myFix[0]];

    if (quickSim) {
      if (simLock) return;
      simLock = true;
      setTimeout(() => { simLock = false; }, 350);
      const diff = (myTeam.ovr - oppTeam.ovr) * 0.045;
      const ug = Math.max(0, Math.round(Math.random() * 2.4 + Math.max(0, diff)));
      const og = Math.max(0, Math.round(Math.random() * 2.1 + Math.max(0, -diff)));
      finishRound(ug, og, isHome, false);
      // ZERO pack coins/gems from quick sim! Only club morale & league table progress
      APEX_APP.toast(`نتيجة الجولة: ${myTeam.name} ${ug} - ${og} ${oppTeam.name}`);
      render();
      APEX_APP.refreshTopBar();
      return;
    }

    const myScorers = myTeam.roster.map(id => APEX_DATA.getPlayerById(id)).filter(Boolean).slice(0, 7).map(p => p.name);
    const oppScorers = oppTeam.roster.map(id => APEX_DATA.getPlayerById(id)).filter(Boolean).slice(0, 7).map(p => p.name);

    APEX_MATCH.startMatch({
      homeName: myTeam.name, awayName: oppTeam.name,
      homeLogo: myTeam.logo, awayLogo: oppTeam.logo,
      homeOvr: myTeam.ovr, awayOvr: oppTeam.ovr,
      homePlayers: myScorers, awayPlayers: oppScorers,
      compName: `${car.leagueName} — الجولة ${car.round + 1}/${car.schedule.length}`,
      compLogo: car.compLogo
    }, (ug, og) => {
      finishRound(ug, og, isHome, true);
      const s = APEX_STORAGE.get();
      let cGain = 250, gGain = 2;
      if (ug > og) { cGain = 900; gGain = 8; s.stats.won++; }
      else if (ug === og) { cGain = 450; gGain = 3; s.stats.drawn++; }
      else { s.stats.lost++; }
      s.stats.played++;
      s.coins += cGain; s.gems += gGain;
      APEX_STORAGE.save();
      render();
      return `مكافأة اللعب 2D: +${cGain.toLocaleString()} 🪙 و +${gGain} 💎`;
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
    document.getElementById('career-league-count').textContent = clubs.length;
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
    const list = APEX_DATA.searchAllPlayers(q, 'ALL', pos, 40).filter(p => p.tier !== 'icon' && p.tier !== 'prime');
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
            ${owned ? 'في فريقك' : `€${fee}M`}
          </button>
        </div>
      `;
    }).join('') || '<p class="muted-sm">لا توجد نتائج مطابقة.</p>';

    wrap.querySelectorAll('[data-buy]').forEach(b => { b.onclick = () => buyPlayer(b.dataset.buy); });
    wrap.querySelectorAll('[data-open-pid]').forEach(el => {
      el.onclick = () => {
        const p = APEX_DATA.getPlayerById(el.dataset.openPid);
        if (p) APEX_CARDS.openPlayerModal(p, club.roster.includes(p.id) ? club.name : '', club.roster.includes(p.id));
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
    document.getElementById('car-played-ratio').textContent = `مباريات 2D: ${car.playedManually || 0}`;
    document.getElementById('car-squad-ovr').textContent = `OVR ${myTeam.ovr}`;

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

    document.getElementById('car-table-body').innerHTML = table.map((t, idx) => `
      <tr class="${t.name === car.userClub ? 'user-row' : ''}">
        <td>${idx + 1}</td>
        <td><div class="lt-club"><img src="${APEX_CARDS.esc(t.logo)}" onerror="__apexCrestErr(this)"/> <span>${APEX_CARDS.esc(t.name)}</span></div></td>
        <td>${t.played}</td><td>${t.w}</td><td>${t.d}</td><td>${t.l}</td>
        <td>${t.gf - t.ga}</td><td><b>${t.pts}</b></td>
      </tr>
    `).join('');

    const sqGrid = document.getElementById('car-squad-grid');
    const players = myTeam.roster.map(id => APEX_DATA.getPlayerById(id)).filter(Boolean).sort((a,b) => b.ovr - a.ovr);
    sqGrid.innerHTML = players.map(p => APEX_CARDS.renderCardHTML(p, { careerClub: myTeam.name })).join('');
    sqGrid.querySelectorAll('.apex-card').forEach(card => {
      card.onclick = () => {
        const p = APEX_DATA.getPlayerById(card.dataset.pid);
        if (p) APEX_CARDS.openPlayerModal(p, myTeam.name, true);
      };
    });

    document.getElementById('car-news-feed').innerHTML = (car.news || []).map(n => `
      <div class="news-item">${APEX_CARDS.esc(n.text)}<small>الجولة ${n.round}</small></div>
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
      APEX_APP.toast(`تم إتمام ${n} صفقات ذكية بين أندية الدوري! 📰`);
    };
    document.getElementById('market-search').oninput = renderMarket;
    document.getElementById('market-pos').onchange = renderMarket;
  }

  return { render, initEvents, sellPlayer, playerPriceM };
})();
