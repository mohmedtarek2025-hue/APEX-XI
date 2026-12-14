window.APEX_MATCH = (() => {
  const SCENARIOS = [
    { id: 'sc_tiki', type: 'goal', side: 'atk', text: 'تيكي تاكا مذهلة من 5 تمريرات متتالية تفتح دفاع {DEF} و{SCORER} يحطها في الزاوية البعيدة!' },
    { id: 'sc_counter', type: 'goal', side: 'atk', text: 'هجمة مرتدة صاروخية! {SCORER} ينطلق من نص الملعب وينفرد بالحارس ويسجل هدف عالمي لـ {ATK}!' },
    { id: 'sc_longshot', type: 'goal', side: 'atk', text: 'تسديدة مدفعية من خارج المنطقة بأقدام {SCORER} تسكن المقص العلوي لمرمى {DEF}!' },
    { id: 'sc_header', type: 'goal', side: 'atk', text: 'عرضية متقنة على القائم البعيد وارتقاء خرافي من {SCORER} برأسية لا تُصد في شباك {DEF}!' },
    { id: 'sc_dribble', type: 'goal', side: 'atk', text: 'مراوغة فردية ساحرة! {SCORER} يرقّص مدافعين ويضع الكرة بهدوء داخل شباك {DEF}!' },
    { id: 'sc_freekick', type: 'goal', side: 'atk', text: 'ركلة حرة مباشرة من 24 ياردة.. {SCORER} يلف الكرة فوق الحائط البشري — جوووول للتاريخ!' },
    { id: 'sc_penalty', type: 'goal', side: 'atk', text: 'ضربة جزاء بعد عرقلة داخل المنطقة! {SCORER} يتقدم بثقة ويسجلها بقوة في سقف المرمى!' },
    { id: 'sc_tapin', type: 'goal', side: 'atk', text: 'اختراق من الجبهة اليمنى وتمريرة عرضية أرضية يتابعها {SCORER} بلمسة واحدة داخل الشباك!' },
    { id: 'sc_volley', type: 'goal', side: 'atk', text: 'كرة مرتدة من الدفاع يقابلها {SCORER} على الطاير (فولي) صاروخية تهز المدرجات!' },
    { id: 'sc_chip', type: 'goal', side: 'atk', text: 'انفراد تام والحارس يخرج.. {SCORER} يركنها "لوب" فوق الحارس بأعصاب من حديد!' },
    { id: 'sc_nearpost', type: 'goal', side: 'atk', text: 'ضغط عالي يقطع الكرة في منطقة {DEF} و{SCORER} يسددها خاطفة في الزاوية الضيقة!' },
    { id: 'sc_corner', type: 'goal', side: 'atk', text: 'ركنية مقوسة تسبب ارتباك في دفاع {DEF} و{SCORER} يخطفها بقدمه داخل المرمى!' },
    { id: 'sc_save1', type: 'chance', text: 'يا رباااه! تصدي إعجازي من حارس {DEF} يمنع هدفاً محققاً لـ {ATK} من مسافة قريبة!' },
    { id: 'sc_post', type: 'chance', text: 'العارضة تتعاطف مع {DEF}! تسديدة صاروخية من {ATK} ترتد من القائم!' },
    { id: 'sc_tackle', type: 'chance', text: 'تدخل دفاعي أسطوري في اللحظة الأخيرة ينقذ مرمى {DEF} من انفراد خطير!' },
    { id: 'sc_offside', type: 'chance', text: 'هدف ملغي لـ {ATK} بعد العودة لتقنية الـ VAR بداعي التسلل بسنتيمترات!' },
    { id: 'sc_yellow', type: 'card', text: 'بطاقة صفراء مستحقة للاعب وسط {DEF} بعد إيقاف هجمة مرتدة واعدة لـ {ATK}.' },
    { id: 'sc_press', type: 'chance', text: 'ضغط شرس من {ATK} يحاصر {DEF} في ثلث ملعبهم وسط تشجيع جنوني من الجماهير!' },
    { id: 'sc_midbattle', type: 'chance', text: 'صراع تكتيكي ناري في خط الوسط بين {ATK} و{DEF} مع التحامات قوية على كل كرة.' },
    { id: 'sc_gk_sweep', type: 'chance', text: 'خروج ذكي من حارس {DEF} كـ ليبرو يشتت التمريرة البينية قبل وصول مهاجم {ATK}.' }
  ];

  let timer = null;
  let radarAnim = null;
  let currentTac = 'balanced';
  let ballX = 170, ballY = 95, targetX = 170, targetY = 95;
  let onFinishCb = null;

  function pickUniqueScenario(typeFilter) {
    const save = APEX_STORAGE.get();
    const used = save.usedScenarios || [];
    const pool = SCENARIOS.filter(s => s.type === typeFilter);
    let fresh = pool.filter(s => !used.includes(s.id));
    if (!fresh.length) {
      // Clear only scenarios of this type from exclusion memory so rotation stays fresh!
      save.usedScenarios = used.filter(id => !pool.some(p => p.id === id));
      fresh = pool;
    }
    const chosen = fresh[Math.floor(Math.random() * fresh.length)];
    save.usedScenarios.push(chosen.id);
    if (save.usedScenarios.length > 45) save.usedScenarios.shift();
    APEX_STORAGE.save();
    return chosen;
  }

  function drawRadar(ctx, w, h, tick) {
    ctx.clearRect(0, 0, w, h);
    // Pitch stripes
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#051f12' : '#062616';
      ctx.fillRect((w / 8) * i, 0, w / 8, h);
    }
    // Pitch markings
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.beginPath(); ctx.moveTo(w / 2, 8); ctx.lineTo(w / 2, h - 8); ctx.stroke();
    ctx.beginPath(); ctx.arc(w / 2, h / 2, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeRect(8, h / 2 - 36, 36, 72);
    ctx.strokeRect(w - 44, h / 2 - 36, 36, 72);

    // Move ball smoothly toward target
    ballX += (targetX - ballX) * 0.12;
    ballY += (targetY - ballY) * 0.12;

    // Draw 11 Home dots (Emerald) & 11 Away dots (Gold/Red) shifting dynamically with ballX
    const shift = (ballX - w / 2) * 0.28;
    const hBase = [[22,95],[70,35],[70,75],[70,115],[70,155],[130,50],[130,95],[130,140],[195,40],[195,95],[195,150]];
    const aBase = [[318,95],[270,35],[270,75],[270,115],[270,155],[210,50],[210,95],[210,140],[145,40],[145,95],[145,150]];

    hBase.forEach((pt, i) => {
      const px = i === 0 ? pt[0] : Math.max(24, Math.min(w - 24, pt[0] + shift + Math.sin(tick * 0.12 + i) * 5));
      const py = Math.max(16, Math.min(h - 16, pt[1] + Math.cos(tick * 0.1 + i) * 6));
      ctx.fillStyle = '#00e676';
      ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill();
    });
    aBase.forEach((pt, i) => {
      const px = i === 0 ? pt[0] : Math.max(24, Math.min(w - 24, pt[0] + shift + Math.cos(tick * 0.12 + i) * 5));
      const py = Math.max(16, Math.min(h - 16, pt[1] + Math.sin(tick * 0.1 + i) * 6));
      ctx.fillStyle = '#ff3b5c';
      ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill();
    });

    // Ball
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#f5b800';
    ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(ballX, ballY, 5, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  }

  function startMatch(cfg, onComplete) {
    if (timer) clearInterval(timer);
    if (radarAnim) cancelAnimationFrame(radarAnim);

    onFinishCb = onComplete;
    currentTac = 'balanced';
    document.querySelectorAll('.tac-btn').forEach(b => b.classList.toggle('active', b.dataset.tac === 'balanced'));

    const homeName = cfg.homeName;
    const awayName = cfg.awayName;
    const homeLogo = cfg.homeLogo || APEX_DATA.makeSvgShield(homeName);
    const awayLogo = cfg.awayLogo || APEX_DATA.makeSvgShield(awayName);
    const compName = cfg.compName || 'مباراة استعراضية';
    const compLogo = cfg.compLogo || APEX_DATA.makeSvgShield('CUP');

    document.getElementById('m-comp-name').textContent = compName;
    document.getElementById('m-comp-logo').src = compLogo;
    document.getElementById('m-home-name').textContent = homeName;
    document.getElementById('m-away-name').textContent = awayName;
    document.getElementById('m-home-logo').src = homeLogo;
    document.getElementById('m-away-logo').src = awayLogo;
    document.getElementById('m-score-h').textContent = '0';
    document.getElementById('m-score-a').textContent = '0';
    document.getElementById('m-clock').textContent = "00'";
    document.getElementById('m-end-actions').classList.add('hidden');

    const comm = document.getElementById('m-commentary');
    comm.innerHTML = `<div class="comm-line">📣 صافرة البداية! مواجهة قوية بين <b>${APEX_CARDS.esc(homeName)}</b> و <b>${APEX_CARDS.esc(awayName)}</b> في ${APEX_CARDS.esc(compName)}.</div>`;

    APEX_APP.openModal('match-modal');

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
    const homeOvr = cfg.homeOvr || 80;
    const awayOvr = cfg.awayOvr || 78;
    const scorersH = (cfg.homePlayers && cfg.homePlayers.length) ? cfg.homePlayers : ['المهاجم الأساسي', 'صانع الألعاب', 'الجناح الأيمن'];
    const scorersA = (cfg.awayPlayers && cfg.awayPlayers.length) ? cfg.awayPlayers : ['نجم الخصم', 'مهاجم الخصم', 'قائد الخصم'];

    const addComm = (min, text, cls = '') => {
      const div = document.createElement('div');
      div.className = 'comm-line ' + cls;
      div.innerHTML = `<b>${min}'</b> — ${text}`;
      comm.prepend(div);
    };

    timer = setInterval(() => {
      minute += 3;
      if (minute > 90) minute = 90;
      document.getElementById('m-clock').textContent = `${minute}'`;

      // Tactic modifiers
      let atkBonus = 0, defBonus = 0;
      if (currentTac === 'attack') { atkBonus = 0.035; defBonus = -0.025; }
      else if (currentTac === 'defensive') { atkBonus = -0.02; defBonus = 0.03; }
      else if (currentTac === 'counter') { atkBonus = 0.015; defBonus = 0.01; }

      const diff = (homeOvr - awayOvr) * 0.0045;
      const pHomeGoal = Math.max(0.025, Math.min(0.16, 0.068 + diff + atkBonus));
      const pAwayGoal = Math.max(0.02, Math.min(0.15, 0.058 - diff - defBonus));
      const r = Math.random();

      if (r < pHomeGoal) {
        hGoals++;
        document.getElementById('m-score-h').textContent = String(hGoals);
        targetX = 322; targetY = 95;
        const sc = pickUniqueScenario('goal');
        const scorer = scorersH[Math.floor(Math.random() * scorersH.length)];
        const txt = sc.text.replace(/\{ATK\}/g, homeName).replace(/\{DEF\}/g, awayName).replace(/\{SCORER\}/g, scorer);
        addComm(minute, `⚽ <b>جوووول!</b> ${APEX_CARDS.esc(txt)}`, 'goal');
        APEX_APP.haptic('heavy');
      } else if (r < pHomeGoal + pAwayGoal) {
        aGoals++;
        document.getElementById('m-score-a').textContent = String(aGoals);
        targetX = 18; targetY = 95;
        const sc = pickUniqueScenario('goal');
        const scorer = scorersA[Math.floor(Math.random() * scorersA.length)];
        const txt = sc.text.replace(/\{ATK\}/g, awayName).replace(/\{DEF\}/g, homeName).replace(/\{SCORER\}/g, scorer);
        addComm(minute, `⚽ هدف لـ ${APEX_CARDS.esc(awayName)}! ${APEX_CARDS.esc(txt)}`, 'goal');
        APEX_APP.haptic('medium');
      } else if (r < pHomeGoal + pAwayGoal + 0.22) {
        const isHomeAtk = Math.random() < (0.52 + diff);
        targetX = isHomeAtk ? (230 + Math.random() * 80) : (30 + Math.random() * 80);
        targetY = 25 + Math.random() * 140;
        const sc = pickUniqueScenario(Math.random() < 0.18 ? 'card' : 'chance');
        const txt = sc.text
          .replace(/\{ATK\}/g, isHomeAtk ? homeName : awayName)
          .replace(/\{DEF\}/g, isHomeAtk ? awayName : homeName);
        addComm(minute, APEX_CARDS.esc(txt), sc.type === 'card' ? 'card' : '');
      } else {
        targetX = 80 + Math.random() * 180;
        targetY = 30 + Math.random() * 130;
      }

      if (minute >= 90) {
        clearInterval(timer);
        timer = null;
        if (radarAnim) cancelAnimationFrame(radarAnim);
        addComm(90, `🏁 صافرة النهاية! ${APEX_CARDS.esc(homeName)} ${hGoals} - ${aGoals} ${APEX_CARDS.esc(awayName)}`, 'goal');
        const reward = onFinishCb ? onFinishCb(hGoals, aGoals) : '';
        document.getElementById('m-reward-banner').innerHTML = reward || 'انتهت المباراة!';
        document.getElementById('m-end-actions').classList.remove('hidden');
      }
    }, 260);
  }

  function bindTactics() {
    document.querySelectorAll('.tac-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        currentTac = btn.dataset.tac;
        document.querySelectorAll('.tac-btn').forEach(b => b.classList.toggle('active', b === btn));
        APEX_APP.haptic('light');
      });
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
