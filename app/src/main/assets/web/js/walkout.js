window.APEX_WALKOUT = (() => {
  let timers = [];
  let activePlayer = null;

  const THEME = {
    common:    { col: '#9aa8c4', glow: 'rgba(154,168,196,0.28)', title: 'بطاقة لاعب عام', final: '🎴 انضم لاعب جديد!' },
    rare:      { col: '#00d4ff', glow: 'rgba(0,212,255,0.34)',   title: '✨ نجم نادر — RARE!', final: '⚡ نجم نادر جديد!' },
    legendary: { col: '#f5b800', glow: 'rgba(245,184,0,0.42)',   title: '⚡ WALKOUT أسطوري!', final: '⭐ WALKOUT — نجم أسطوري!' },
    prime:     { col: '#ff3b5c', glow: 'rgba(255,59,92,0.46)',   title: '🔥 PRIME FLASHBACK WALKOUT!', final: '🔥 بطاقة برايم تاريخية!' },
    icon:      { col: '#ffe28a', glow: 'rgba(255,226,138,0.52)', title: '👑 ICON WALKOUT — أسطورة خالدة!', final: '👑 أسطورة خالدة — ICON!' }
  };

  function clearTimers() {
    timers.forEach(t => clearTimeout(t));
    timers = [];
  }

  function slamContent(boxEl, html, subEl, subText) {
    boxEl.classList.remove('slam');
    void boxEl.offsetWidth;
    boxEl.innerHTML = html;
    boxEl.classList.add('slam');
    subEl.textContent = subText;
    APEX_SFX.slam();
    APEX_APP.haptic('medium');
  }

  function showFinalReveal() {
    clearTimers();
    if (!activePlayer) return;
    const p = activePlayer;
    const th = THEME[p.tier] || THEME.common;
    const isMega = p.tier === 'icon' || p.tier === 'prime' || p.tier === 'legendary';

    document.getElementById('wo-teaser-stage').classList.add('hidden');
    document.getElementById('btn-wo-skip').classList.add('hidden');
    const finalStage = document.getElementById('wo-final-stage');
    finalStage.classList.remove('hidden');

    document.getElementById('wo-final-banner').textContent = th.final;
    const holder = document.getElementById('wo-card-holder');
    holder.innerHTML = APEX_CARDS.renderCardHTML(p, { large: true });
    holder.querySelector('.apex-card').onclick = () => APEX_CARDS.openPlayerModal(p);

    const save = APEX_STORAGE.get();
    const isDup = save.inventory.includes(p.id);
    const dupEl = document.getElementById('wo-dup-badge');
    const keepBtn = document.getElementById('btn-walkout-keep');
    const sellVal = APEX_CARDS.getQuickSellValue(p);
    document.getElementById('walkout-sell-val').textContent = sellVal.toLocaleString();

    if (isDup) {
      dupEl.classList.remove('hidden');
      keepBtn.textContent = `تحويل المكرر إلى +${sellVal.toLocaleString()} 🪙`;
    } else {
      dupEl.classList.add('hidden');
      keepBtn.textContent = 'ضم البطاقة للنادي ✓';
    }

    APEX_SFX.walkoutBurst(isMega);
    APEX_APP.haptic(isMega ? 'walkout' : 'medium');
  }

  function play(player) {
    clearTimers();
    activePlayer = player;
    const th = THEME[player.tier] || THEME.common;
    const modal = document.getElementById('walkout-modal');
    modal.style.setProperty('--wo-col', th.col);
    modal.style.setProperty('--wo-glow', th.glow);

    document.getElementById('wo-teaser-stage').classList.remove('hidden');
    document.getElementById('wo-final-stage').classList.add('hidden');
    document.getElementById('btn-wo-skip').classList.remove('hidden');

    const rarityEl = document.getElementById('wo-rarity-label');
    const boxEl = document.getElementById('wo-reveal-box');
    const subEl = document.getElementById('wo-reveal-sub');

    rarityEl.textContent = th.title;
    boxEl.innerHTML = '⚡';
    subEl.textContent = 'فتح الباكج...';
    modal.classList.add('active');

    APEX_SFX.riser();
    APEX_APP.haptic('light');

    const isWalkout = (player.tier === 'legendary' || player.tier === 'prime' || player.tier === 'icon');
    const stepMs = isWalkout ? 720 : 500;

    // Stage 1: Nationality Reveal
    timers.push(setTimeout(() => {
      slamContent(boxEl, `🌍 ${APEX_CARDS.esc(player.nation)}`, subEl, 'الجنسية');
    }, 520));

    // Stage 2: Position Reveal
    timers.push(setTimeout(() => {
      slamContent(boxEl, `<span style="font-size:64px;color:${th.col}">${APEX_CARDS.esc(player.pos)}</span>`, subEl, 'المركز في الملعب');
    }, 520 + stepMs));

    // Stage 3: Club Crest Reveal
    timers.push(setTimeout(() => {
      const crest = APEX_DATA.getClubLogo(player.club) || APEX_DATA.makeSvgShield(player.club);
      slamContent(
        boxEl,
        `<img class="wo-crest-big" src="${APEX_CARDS.esc(crest)}" data-cname="${APEX_CARDS.esc(player.club)}" onerror="__apexCrestErr(this)"/>`,
        subEl,
        player.club
      );
    }, 520 + stepMs * 2));

    // Stage 4: FULL CARD WALKOUT EXPLOSION!
    timers.push(setTimeout(() => {
      showFinalReveal();
    }, 520 + stepMs * 3 + 120));
  }

  function bindEvents() {
    document.getElementById('btn-wo-skip').onclick = () => showFinalReveal();

    document.getElementById('btn-walkout-keep').onclick = () => {
      if (!activePlayer) return;
      const save = APEX_STORAGE.get();
      const sellVal = APEX_CARDS.getQuickSellValue(activePlayer);
      if (!save.inventory.includes(activePlayer.id)) {
        save.inventory.unshift(activePlayer.id);
        APEX_APP.toast(`تم ضم ${activePlayer.name} (${activePlayer.ovr}) لناديك! ✓`);
      } else {
        save.coins += sellVal;
        APEX_APP.toast(`بطاقة مكررة — استلمت +${sellVal.toLocaleString()} 🪙!`);
      }
      APEX_STORAGE.save();
      document.getElementById('walkout-modal').classList.remove('active');
      activePlayer = null;
      APEX_APP.refreshAll();
    };

    document.getElementById('btn-walkout-sell').onclick = () => {
      if (!activePlayer) return;
      const save = APEX_STORAGE.get();
      const sellVal = APEX_CARDS.getQuickSellValue(activePlayer);
      save.coins += sellVal;
      APEX_STORAGE.save();
      document.getElementById('walkout-modal').classList.remove('active');
      APEX_APP.toast(`بيع سريع: +${sellVal.toLocaleString()} 🪙`);
      activePlayer = null;
      APEX_APP.refreshAll();
    };
  }

  return { play, bindEvents };
})();
