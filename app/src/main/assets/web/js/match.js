window.APEX_MATCH = (() => {
  // Multi-layer procedural pools (Buildup x Action x Finish x Crowd = tens of thousands of unique narratives before player/club/minute multiplication!)
  const BUILDUPS = [
    'تيكي تاكا سريعة من 6 تمريرات متتالية',
    'انطلاقة صاروخية في مرتدة خاطفة من منتصف الملعب',
    'ضغط عالي شرس يقطع الكرة على حدود المنطقة',
    'تمريرة بينية ساحرة تضرب مصيدة التسلل',
    'اختراق مهاري على الرواق الأيمن وعرضية مقوسة',
    'مراوغة فردية خرافية ترقّص مدافعين دفعة واحدة',
    'تحول هجومي فوري من الدفاع للهجوم بـ 3 لمسات',
    'ركلة ركنية مخادعة مرسومة من التدريبات',
    'ركلة حرة مباشرة من مسافة 23 ياردة',
    'تبديل ملعب قطري طويل يفتح المساحة تماماً',
    'جملة ثلاثية متقنة "وان-تو" على قوس المنطقة',
    'كرة مرتدة من القائم تعود في قلب منطقة الجزاء'
  ];

  const FINISHES = [
    'يسددها مدفعية في المقص العلوي لا تُصد ولا تُرد!',
    'يركنها بباطن القدم بهدوء قاتل في الزاوية البعيدة!',
    'يقابلها برأسية متقنة تسكن شباك {DEF}!',
    'يلعبها "لوب" ساحر فوق الحارس بأعصاب من حديد!',
    'يسددها على الطاير (فولي) تهز الشباك والمدرجات!',
    'يدكّها بقوة في سقف المرمى وسط صدمة دفاع {DEF}!',
    'يضعها أرضية زاحفة من تحت أقدام الحارس!',
    'يلفها مقوسة رائعة تعانق الشباك!',
    'يخطفها بلمسة قناص داخل منطقة الست ياردات!',
    'ينهيها بقدمه الضعيفة بإتقان عالمي!'
  ];

  const CHANCES = [
    'تصدي إعجازي بطرف الأصابع من حارس {DEF} يمنع هدفاً محققاً لـ {ATK}!',
    'العارضة تتعاطف مع {DEF}! قذيفة من {SCORER} ترتد بقوة للملعب!',
    'تدخل دفاعي أسطوري في اللحظة الأخيرة ينقذ {DEF} من انفراد تام!',
    'هدف ملغي لـ {ATK} بعد العودة لتقنية الـ VAR بداعي التسلل بسنتيمترات!',
    'خروج ذكي من حارس {DEF} كـ ليبرو يشتت البينية قبل وصول {SCORER}!',
    'تسديدة مقوسة من {SCORER} تمر بجوار القائم بسنتيمترات قليلة!',
    'ضغط خانق من {ATK} يحاصر {DEF} داخل منطقة الجزاء وسط هدير الجماهير!',
    'إنقاذ على خط المرمى من مدافع {DEF} يبقي النتيجة على حالها!'
  ];

  const CARDS = [
    'بطاقة صفراء مستحقة للاعب وسط {DEF} بعد تعطيل هجمة مرتدة خطيرة لـ {ATK}.',
    'إنذار شفهي وتوتر واضح في وسط الملعب بعد التحام قوي بين {ATK} و{DEF}.',
    'بطاقة صفراء لمدافع {DEF} بعد عرقلة {SCORER} على مشارف المنطقة!'
  ];

  let timer = null;
  let radarAnim = null;
  let currentTac = 'balanced';
  let speedMult = 1; // 1x, 2x, 4x
  let ballX = 170, ballY = 85, targetX = 170, targetY = 85;
  let onFinishCb = null;

  function pickProceduralGoal(atk, def, scorer) {
    const save = APEX_STORAGE.get();
    const used = save.usedComboHashes || [];
    let bIdx = 0, fIdx = 0, hash = '';
    for (let attempt = 0; attempt < 25; attempt++) {
      bIdx = Math.floor(Math.random() * BUILDUPS.length);
      fIdx = Math.floor(Math.random() * FINISHES.length);
      hash = `G_${bIdx}_${fIdx}`;
      if (!used.includes(hash)) break;
    }
    used.push(hash);
    if (used.length > 250) used.shift();
    save.usedComboHashes = used;
    const text = `${BUILDUPS[bIdx]}.. ${scorer} ${FINISHES[fIdx]}`
      .replace(/\{ATK\}/g, atk).replace(/\{DEF\}/g, def);
    return text;
  }

  function pickProceduralEvent(pool, prefix, atk, def, scorer) {
    const save = APEX_STORAGE.get();
    const used = save.usedComboHashes || [];
    let idx = 0, hash = '';
    for (let attempt = 0; attempt < 15; attempt++) {
      idx = Math.floor(Math.random() * pool.length);
      hash = `${prefix}_${idx}`;
      if (!used.includes(hash)) break;
    }
    used.push(hash);
    if (used.length > 250) used.shift();
    save.usedComboHashes = used;
    return pool[idx]
      .replace(/\{ATK\}/g, atk).replace(/\{DEF\}/g, def).replace(/\{SCORER\}/g, scorer);
  }

  function drawRadar(ctx, w, h, tick) {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#051f12' : '#062616';
      ctx.fillRect((w / 8) * i, 0, w / 8, h);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.beginPath(); ctx.moveTo(w / 2, 8); ctx.lineTo(w / 2, h - 8); ctx.stroke();
    ctx.beginPath(); ctx.arc(w / 2, h / 2, 24, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeRect(8, h / 2 - 32, 34, 64);
    ctx.strokeRect(w - 42, h / 2 - 32, 34, 64);

    ballX += (targetX - ballX) * 0.14;
    ballY += (targetY - ballY) * 0.14;

    const shift = (ballX - w / 2) * 0.28;
    const hBase = [[20,85],[68,30],[68,66],[68,104],[68,140],[126,44],[126,85],[126,126],[192,34],[192,85],[192,136]];
    const aBase = [[320,85],[272,30],[272,66],[272,104],[272,140],[214,44],[214,85],[214,126],[148,34],[148,85],[148,136]];

    hBase.forEach((pt, i) => {
      const px = i === 0 ? pt[0] : Math.max(22, Math.min(w - 22, pt[0] + shift + Math.sin(tick * 0.12 + i) * 5));
      const py = Math.max(14, Math.min(h - 14, pt[1] + Math.cos(tick * 0.1 + i) * 5));
      ctx.fillStyle = '#00e676';
      ctx.beginPath(); ctx.arc(px, py, 4.2, 0, Math.PI * 2); ctx.fill();
    });
    aBase.forEach((pt, i) => {
      const px = i === 0 ? pt[0] : Math.max(22, Math.min(w - 22, pt[0] + shift + Math.cos(tick * 0.12 + i) * 5));
      const py = Math.max(14, Math.min(h - 14, pt[1] + Math.sin(tick * 0.1 + i) * 5));
      ctx.fillStyle = '#ff3b5c';
      ctx.beginPath(); ctx.arc(px, py, 4.2, 0, Math.PI * 2); ctx.fill();
    });

    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#f5b800';
    ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(ballX, ballY, 4.8, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  }

  function startMatch(cfg, onComplete) {
    if (timer) clearInterval(timer);
    if (radarAnim) cancelAnimationFrame(radarAnim);

    onFinishCb = onComplete;
    currentTac = 'balanced';
    speedMult = 1;
    document.getElementById('btn-match-speed').textContent = '1x';
    document.querySelectorAll('.tac-btn').forEach(b => b.classList.toggle('active', b.dataset.tac === 'balanced'));

    const homeName = cfg.homeName;
    const awayName = cfg.awayName;
    const homeLogo = cfg.homeLogo || APEX_DATA.makeSvgShield(homeName);
    const awayLogo = cfg.awayLogo || APEX_DATA.makeSvgShield(awayName);
    const compName = cfg.compName || 'مباراة محاكاة';
    const compLogo = cfg.compLogo || APEX_DATA.makeSvgShield('XI');

    document.getElementById('m-comp-name').textContent = compName;
    document.getElementById('m-comp-logo').src = compLogo;
    document.getElementById('m-home-name').textContent = homeName;
    document.getElementById('m-away-name').textContent = awayName;
    document.getElementById('m-home-logo').src = homeLogo;
    document.getElementById('m-away-logo').src = awayLogo;
    document.getElementById('m-score-h').textContent = '0';
    document.getElementById('m-score-a').textContent = '0';
    document.getElementById('m-clock').textContent = "00'";
    document.getElementById('ms-poss').textContent = '50% - 50%';
    document.getElementById('ms-shots').textContent = '0 - 0';
    document.getElementById('m-end-actions').classList.add('hidden');

    const comm = document.getElementById('m-commentary');
    comm.innerHTML = `<div class="comm-line">📣 صافرة البداية! <b>${APEX_CARDS.esc(homeName)}</b> يواجه <b>${APEX_CARDS.esc(awayName)}</b> في ${APEX_CARDS.esc(compName)}.</div>`;

    APEX_APP.openModal('match-modal');
    APEX_SFX.whistle();

    const canvas = document.getElementById('radar-canvas');
    const ctx = canvas.getContext('2d');
    let tick = 0;
    const animLoop = () => {
      tick++;
      drawRadar(ctx, canvas.width, canvas.height, tick);
      radarAnim = requestAnimationFrame(animLoop);
    };
    animLoop();

    let minute = 0;
    let hGoals = 0, aGoals = 0;
    let hShots = 0, aShots = 0;
    let hPossTicks = 5, aPossTicks = 5;

    const homeOvr = cfg.homeOvr || 80;
    const awayOvr = cfg.awayOvr || 78;
    const scorersH = (cfg.homePlayers && cfg.homePlayers.length) ? cfg.homePlayers : ['المهاجم', 'الجناح الأيمن', 'صانع الألعاب'];
    const scorersA = (cfg.awayPlayers && cfg.awayPlayers.length) ? cfg.awayPlayers : ['مهاجم الخصم', 'قائد الخصم', 'نجم الوسط'];

    const addComm = (min, text, cls = '') => {
      const div = document.createElement('div');
      div.className = 'comm-line ' + cls;
      div.innerHTML = `<b>${min}'</b> — ${text}`;
      comm.prepend(div);
    };

    const stepTick = () => {
      minute += 3;
      if (minute > 90) minute = 90;
      document.getElementById('m-clock').textContent = `${minute}'`;

      let atkBonus = 0, defBonus = 0;
      if (currentTac === 'attack') { atkBonus = 0.032; defBonus = -0.022; }
      else if (currentTac === 'defensive') { atkBonus = -0.02; defBonus = 0.028; }
      else if (currentTac === 'counter') { atkBonus = 0.014; defBonus = 0.01; }

      const diff = (homeOvr - awayOvr) * 0.0042;
      const pHomeGoal = Math.max(0.022, Math.min(0.15, 0.062 + diff + atkBonus));
      const pAwayGoal = Math.max(0.02, Math.min(0.14, 0.056 - diff - defBonus));
      const r = Math.random();

      if (Math.random() < (0.5 + diff * 2.5 + (currentTac === 'attack' ? 0.06 : 0))) hPossTicks++;
      else aPossTicks++;
      const hp = Math.round((hPossTicks / (hPossTicks + aPossTicks)) * 100);
      document.getElementById('ms-poss').textContent = `${hp}% - ${100 - hp}%`;

      if (r < pHomeGoal) {
        hGoals++; hShots++;
        document.getElementById('m-score-h').textContent = String(hGoals);
        targetX = 322; targetY = 85;
        const scorer = scorersH[Math.floor(Math.random() * scorersH.length)];
        const txt = pickProceduralGoal(homeName, awayName, scorer);
        addComm(minute, `⚽ <b>جوووول!</b> ${APEX_CARDS.esc(txt)}`, 'goal');
        APEX_SFX.goal();
        APEX_APP.haptic('heavy');
      } else if (r < pHomeGoal + pAwayGoal) {
        aGoals++; aShots++;
        document.getElementById('m-score-a').textContent = String(aGoals);
        targetX = 18; targetY = 85;
        const scorer = scorersA[Math.floor(Math.random() * scorersA.length)];
        const txt = pickProceduralGoal(awayName, homeName, scorer);
        addComm(minute, `⚽ هدف لـ ${APEX_CARDS.esc(awayName)}! ${APEX_CARDS.esc(txt)}`, 'goal');
        APEX_APP.haptic('medium');
      } else if (r < pHomeGoal + pAwayGoal + 0.24) {
        const isHomeAtk = Math.random() < (0.52 + diff);
        if (isHomeAtk) hShots++; else aShots++;
        targetX = isHomeAtk ? (230 + Math.random() * 80) : (30 + Math.random() * 80);
        targetY = 22 + Math.random() * 126;
        const isCard = Math.random() < 0.16;
        const sc = isHomeAtk ? scorersH[Math.floor(Math.random() * scorersH.length)] : scorersA[Math.floor(Math.random() * scorersA.length)];
        const txt = pickProceduralEvent(isCard ? CARDS : CHANCES, isCard ? 'C' : 'E', isHomeAtk ? homeName : awayName, isHomeAtk ? awayName : homeName, sc);
        addComm(minute, APEX_CARDS.esc(txt), isCard ? 'card' : '');
      } else {
        targetX = 80 + Math.random() * 180;
        targetY = 26 + Math.random() * 118;
      }

      document.getElementById('ms-shots').textContent = `${hShots} - ${aShots}`;

      if (minute >= 90) {
        clearInterval(timer);
        timer = null;
        if (radarAnim) cancelAnimationFrame(radarAnim);
        APEX_SFX.whistle();
        addComm(90, `🏁 صافرة النهاية! ${APEX_CARDS.esc(homeName)} ${hGoals} - ${aGoals} ${APEX_CARDS.esc(awayName)}`, 'goal');
        APEX_STORAGE.save();
        const reward = onFinishCb ? onFinishCb(hGoals, aGoals) : '';
        document.getElementById('m-reward-banner').innerHTML = reward || 'انتهت المباراة!';
        document.getElementById('m-end-actions').classList.remove('hidden');
      }
    };

    const restartInterval = () => {
      if (timer) clearInterval(timer);
      const ms = speedMult === 4 ? 75 : (speedMult === 2 ? 140 : 270);
      timer = setInterval(stepTick, ms);
    };
    window.__apexMatchSpeedBump = restartInterval;
    restartInterval();
  }

  function bindTactics() {
    document.querySelectorAll('.tac-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        currentTac = btn.dataset.tac;
        document.querySelectorAll('.tac-btn').forEach(b => b.classList.toggle('active', b === btn));
        APEX_SFX.click();
        APEX_APP.haptic('light');
      });
    });
    document.getElementById('btn-match-speed').addEventListener('click', () => {
      speedMult = speedMult === 1 ? 2 : (speedMult === 2 ? 4 : 1);
      document.getElementById('btn-match-speed').textContent = speedMult + 'x';
      if (timer && window.__apexMatchSpeedBump) window.__apexMatchSpeedBump();
      APEX_SFX.click();
    });
    document.getElementById('btn-close-match').addEventListener('click', () => {
      if (timer) clearInterval(timer);
      if (radarAnim) cancelAnimationFrame(radarAnim);
      APEX_APP.closeModal('match-modal');
      APEX_APP.refreshAll();
    });
  }

  return { startMatch, bindTactics };
})();
