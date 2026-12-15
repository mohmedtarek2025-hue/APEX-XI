window.APEX_CARDS = (() => {
  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
  }

  function getPhotoMeta(p) {
    if (p.realPhoto) {
      return { src: p.realPhoto, isCrop: false, fallbackFc: p.fcId ? `https://fifaindex.com/og/player/${p.fcId}.png?game=27` : '' };
    }
    if (p.fcId) {
      return { src: `https://fifaindex.com/og/player/${p.fcId}.png?game=27`, isCrop: true, fallbackFc: '' };
    }
    return { src: APEX_DATA.makeSvgFace(p.name, p.pos), isCrop: false, fallbackFc: '' };
  }

  window.__apexImgErr = function(img) {
    const step = img.dataset.errStep || '0';
    if (step === '0' && img.dataset.fc) {
      img.dataset.errStep = '1';
      img.classList.add('fc-crop');
      img.src = img.dataset.fc;
      return;
    }
    img.onerror = null;
    img.classList.remove('fc-crop');
    img.src = APEX_DATA.makeSvgFace(img.dataset.pname || 'P', img.dataset.ppos || '');
  };

  window.__apexCrestErr = function(img) {
    img.onerror = null;
    img.src = APEX_DATA.makeSvgShield(img.dataset.cname || 'XI');
  };

  function renderCardHTML(p, opts = {}) {
    const large = opts.large ? ' large' : '';
    const careerClub = opts.careerClub || '';
    const pm = getPhotoMeta(p);
    const displayClub = careerClub || p.club;
    const crestUrl = APEX_DATA.getClubLogo(displayClub) || APEX_DATA.makeSvgShield(displayClub);
    const tagHTML = p.primeTag ? `<div class="card-tag-strip">${esc(p.primeTag)}</div>` : '';
    const dualHTML = (careerClub && careerClub !== p.club)
      ? `<div class="card-dual-club">الأصل: ${esc(p.club)}</div>`
      : '';

    return `
      <div class="apex-card tier-${p.tier}${large}" data-pid="${esc(p.id)}" data-cclub="${esc(careerClub)}">
        <div class="card-photo-box">
          <img src="${esc(pm.src)}" class="${pm.isCrop ? 'fc-crop' : ''}" loading="lazy"
               data-fc="${esc(pm.fallbackFc)}" data-pname="${esc(p.name)}" data-ppos="${esc(p.pos)}"
               onerror="__apexImgErr(this)" alt="" />
        </div>
        <div class="card-fade"></div>
        <div class="card-top-badge">
          <span class="card-ovr">${p.ovr}</span>
          <span class="card-pos">${esc(p.pos)}</span>
        </div>
        <img class="card-crest" src="${esc(crestUrl)}" data-cname="${esc(displayClub)}" onerror="__apexCrestErr(this)" alt="" />
        ${tagHTML}
        <div class="card-bottom">
          <div class="card-name">${esc(p.name)}</div>
          <div class="card-club">${esc(displayClub)}</div>
          ${dualHTML}
        </div>
      </div>
    `;
  }

  function renderPitchSlotHTML(slotPos, p, slotIdx) {
    if (!p) {
      return `
        <div class="slot-card empty" data-slot="${slotIdx}">
          <div class="slot-pos">${esc(slotPos)}</div>
          <div class="slot-name">+ إضافة</div>
        </div>
      `;
    }
    const pm = getPhotoMeta(p);
    const shortName = p.name.split(' ').slice(-1)[0];
    return `
      <div class="slot-card tier-${p.tier}" data-slot="${slotIdx}">
        <div class="slot-head">
          <span class="slot-ovr">${p.ovr}</span>
          <span class="slot-pos">${esc(slotPos)}</span>
        </div>
        <div class="slot-avatar">
          <img src="${esc(pm.src)}" class="${pm.isCrop ? 'fc-crop' : ''}"
               data-fc="${esc(pm.fallbackFc)}" data-pname="${esc(p.name)}" data-ppos="${esc(p.pos)}"
               onerror="__apexImgErr(this)" alt="" />
        </div>
        <div class="slot-name">${esc(shortName)}</div>
      </div>
    `;
  }

  function getQuickSellValue(p) {
    if (p.tier === 'icon') return 4500;
    if (p.tier === 'prime') return 4000;
    if (p.tier === 'legendary') return 2000;
    if (p.tier === 'rare') return 600;
    return 180;
  }

  function openPlayerModal(p, careerClub = '', canSellInCareer = false) {
    const body = document.getElementById('player-modal-body');
    const st = APEX_DATA.getPlayerStats(p);
    const originLogo = APEX_DATA.getClubLogo(p.club) || APEX_DATA.makeSvgShield(p.club);
    const activeClub = careerClub || p.club;
    const activeLogo = APEX_DATA.getClubLogo(activeClub) || APEX_DATA.makeSvgShield(activeClub);
    const tierNames = { common: 'عام (Common)', rare: 'نادر (Rare)', legendary: 'أسطوري (Legendary)', prime: 'برايم تاريخي (Prime)', icon: 'أسطورة خالدة (Icon)' };

    const sellVal = getQuickSellValue(p);
    const save = APEX_STORAGE.get();
    const isOwnedUT = !canSellInCareer && save.inventory.includes(p.id);
    const careerFee = APEX_CAREER.playerPriceM ? Math.max(2, Math.round(APEX_CAREER.playerPriceM(p) * 0.85)) : 10;

    body.innerHTML = `
      <div class="pd-wrap">
        ${renderCardHTML(p, { large: true, careerClub })}
        <div style="text-align:center;">
          <span class="pill-gold">${tierNames[p.tier] || p.tier}</span>
          <span class="pill-emerald" style="margin-right:6px;">${esc(p.nation)}</span>
        </div>
        <div class="pd-clubs-box">
          <div class="pd-club-row">
            <span style="color:var(--muted);">النادي الأصلي (في الحقيقة)</span>
            <span class="pd-club-val"><img src="${esc(originLogo)}" data-cname="${esc(p.club)}" onerror="__apexCrestErr(this)"/> ${esc(p.club)}</span>
          </div>
          <div class="pd-club-row">
            <span style="color:var(--emerald);">النادي الحالي (في المسيرة)</span>
            <span class="pd-club-val"><img src="${esc(activeLogo)}" data-cname="${esc(activeClub)}" onerror="__apexCrestErr(this)"/> ${esc(activeClub)}</span>
          </div>
        </div>
        <div class="pd-stats">
          <div class="pd-stat"><b>${st.PAC}</b><span>${st.labels[0]}</span></div>
          <div class="pd-stat"><b>${st.SHO}</b><span>${st.labels[1]}</span></div>
          <div class="pd-stat"><b>${st.PAS}</b><span>${st.labels[2]}</span></div>
          <div class="pd-stat"><b>${st.DRI}</b><span>${st.labels[3]}</span></div>
          <div class="pd-stat"><b>${st.DEF}</b><span>${st.labels[4]}</span></div>
          <div class="pd-stat"><b>${st.PHY}</b><span>${st.labels[5]}</span></div>
        </div>
        ${isOwnedUT ? `<button class="btn-danger btn-full" id="btn-pd-sell">بيع البطاقة السريع (+${sellVal.toLocaleString()} 🪙)</button>` : ''}
        ${canSellInCareer ? `<button class="btn-danger btn-full" id="btn-pd-career-sell">بيع اللاعب في الميركاتو (+€${careerFee}M للميزانية)</button>` : ''}
      </div>
    `;

    const sellBtn = document.getElementById('btn-pd-sell');
    if (sellBtn) {
      sellBtn.onclick = () => {
        const s = APEX_STORAGE.get();
        if (s.inventory.length <= 11) {
          APEX_APP.toast('لا يمكن البيع — يجب أن تحتفظ بـ 11 لاعب على الأقل!');
          return;
        }
        const idx = s.inventory.indexOf(p.id);
        if (idx >= 0) {
          s.inventory.splice(idx, 1);
          s.squadIds = s.squadIds.map(sid => sid === p.id ? null : sid);
          s.coins += sellVal;
          APEX_STORAGE.save();
          APEX_APP.closeModal('player-modal');
          APEX_APP.refreshAll();
          APEX_APP.toast(`تم بيع ${p.name} مقابل ${sellVal.toLocaleString()} 🪙`);
        }
      };
    }

    const carSellBtn = document.getElementById('btn-pd-career-sell');
    if (carSellBtn) {
      carSellBtn.onclick = () => {
        APEX_CAREER.sellPlayer(p.id, careerFee);
        APEX_APP.closeModal('player-modal');
      };
    }

    APEX_APP.openModal('player-modal');
  }

  return { esc, renderCardHTML, renderPitchSlotHTML, openPlayerModal, getQuickSellValue, getPhotoMeta };
})();
