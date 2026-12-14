window.APEX_SHOWCASE = (() => {
  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function loadImgSafe(url) {
    return new Promise(resolve => {
      if (!url) return resolve(null);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      const timer = setTimeout(() => resolve(null), 2200);
      img.onload = () => { clearTimeout(timer); resolve(img); };
      img.onerror = () => { clearTimeout(timer); resolve(null); };
      img.src = url;
    });
  }

  async function renderPoster() {
    const save = APEX_STORAGE.get();
    const canvas = document.getElementById('showcase-canvas');
    const ctx = canvas.getContext('2d');
    const W = 1080, H = 1440;

    // Pure AMOLED background + subtle emerald/gold aura
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);
    const g1 = ctx.createRadialGradient(540, 220, 40, 540, 220, 620);
    g1.addColorStop(0, 'rgba(0,230,118,0.18)');
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    // Outer Gold Frame
    drawRoundRect(ctx, 28, 28, W - 56, H - 56, 36);
    ctx.strokeStyle = 'rgba(245,184,0,0.45)';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Header: User's OWN Manager Name + Managed Club
    const managerName = save.profile.managerName || 'المدرب';
    const managedClub = save.career ? save.career.userClub : save.profile.clubName;
    const managedLogo = save.career ? (save.career.teams[managedClub]?.logo || save.profile.clubLogo) : save.profile.clubLogo;

    ctx.textAlign = 'right';
    ctx.fillStyle = '#00e676';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText('بطاقة المدير الفني والإنجازات • APEX XI', W - 70, 96);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 58px system-ui, sans-serif';
    ctx.fillText(managerName, W - 70, 166);

    ctx.fillStyle = '#f5b800';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText(`مدرب نادي: ${managedClub}`, W - 70, 218);

    // Draw Club Crest on left
    const crestImg = await loadImgSafe(managedLogo);
    if (crestImg) {
      try { ctx.drawImage(crestImg, 74, 76, 148, 148); } catch (_) {}
    }

    // Stats Banner
    const teamMetrics = APEX_APP.calcTeamMetrics();
    const stats = [
      { lbl: 'تقييم الفريق', val: String(teamMetrics.ovr), col: '#f5b800' },
      { lbl: 'الكيمياء', val: String(teamMetrics.chem), col: '#00d4ff' },
      { lbl: 'الانتصارات', val: String(save.stats.won), col: '#00e676' },
      { lbl: 'البطولات 🏆', val: String(save.trophies.length), col: '#ffd24d' }
    ];
    stats.forEach((st, i) => {
      const bx = 68 + i * 242;
      drawRoundRect(ctx, bx, 260, 220, 114, 22);
      ctx.fillStyle = '#0c1018';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = st.col;
      ctx.font = '900 46px system-ui, sans-serif';
      ctx.fillText(st.val, bx + 110, 318);
      ctx.fillStyle = '#8d97ab';
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.fillText(st.lbl, bx + 110, 355);
    });

    // 2D Tactical Pitch with Starting XI
    const px = 68, py = 408, pw = W - 136, ph = 740;
    drawRoundRect(ctx, px, py, pw, ph, 32);
    ctx.fillStyle = '#051c11';
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,230,118,0.45)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Pitch Lines
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 3;
    ctx.strokeRect(px + 24, py + 24, pw - 48, ph - 48);
    ctx.beginPath(); ctx.moveTo(px + 24, py + ph/2); ctx.lineTo(px + pw - 24, py + ph/2); ctx.stroke();
    ctx.beginPath(); ctx.arc(px + pw/2, py + ph/2, 85, 0, Math.PI*2); ctx.stroke();

    // Formation Badge
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(0,230,118,0.85)';
    ctx.font = '900 26px system-ui, sans-serif';
    ctx.fillText(`FORMATION ${save.formation}`, px + 36, py + 62);

    // Draw 11 Starting XI Cards on Pitch
    const form = APEX_APP.FORMATIONS[save.formation] || APEX_APP.FORMATIONS['4-3-3'];
    form.forEach((slot, idx) => {
      const pid = save.squadIds[idx];
      const p = pid ? APEX_DATA.getPlayerById(pid) : null;
      const sx = px + (slot.x / 100) * pw;
      const sy = py + (slot.y / 100) * ph;

      drawRoundRect(ctx, sx - 76, sy - 50, 152, 100, 18);
      ctx.fillStyle = '#0a0e16';
      ctx.fill();
      ctx.strokeStyle = p && (p.tier === 'icon' || p.tier === 'legendary') ? '#f5b800' : (p && p.tier === 'prime' ? '#ff3b5c' : '#00e676');
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#f5b800';
      ctx.font = '900 32px system-ui, sans-serif';
      ctx.fillText(p ? String(p.ovr) : '--', sx - 32, sy - 10);

      ctx.fillStyle = '#00e676';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillText(slot.pos, sx + 32, sy - 12);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px system-ui, sans-serif';
      const nm = p ? p.name.split(' ').slice(-1)[0].slice(0, 11) : 'فارغ';
      ctx.fillText(nm, sx, sy + 30);
    });

    // Achievements Strip
    drawRoundRect(ctx, 68, 1180, W - 136, 130, 24);
    ctx.fillStyle = '#0b0f17';
    ctx.fill();
    ctx.strokeStyle = 'rgba(245,184,0,0.28)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'right';
    ctx.fillStyle = '#f5b800';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('🏆 أبرز الإنجازات والألقاب', W - 96, 1226);

    ctx.fillStyle = '#d4dbe8';
    ctx.font = 'bold 24px system-ui, sans-serif';
    const recentT = save.trophies.slice(0, 2).map(t => `🏆 ${t.name}`).join('   •   ');
    ctx.fillText(recentT || `سجل المباريات: ${save.stats.played} مباراة • ${save.inventory.length} بطاقة في النادي`, W - 96, 1278);

    // Subtle Developer Footer
    ctx.textAlign = 'center';
    ctx.fillStyle = '#6f7a8f';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('APEX XI — Football Dynasty 27  •  تم التطوير بواسطة محمد طارق', W / 2, H - 56);
  }

  async function open() {
    APEX_APP.openModal('showcase-modal');
    await renderPoster();
  }

  function saveOrShare() {
    const canvas = document.getElementById('showcase-canvas');
    const save = APEX_STORAGE.get();
    const safeName = (save.profile.managerName || 'manager').replace(/[^a-zA-Z0-9\u0600-\u06FF_-]/g, '_');
    const fileName = `APEX_XI_${safeName}_${Date.now()}.png`;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      if (window.AndroidBridge && window.AndroidBridge.saveAndShareCard) {
        window.AndroidBridge.saveAndShareCard(dataUrl, fileName);
      } else {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = fileName;
        a.click();
        APEX_APP.toast('تم تنزيل بطاقة الإنجازات بنجاح! 📸');
      }
    } catch (e) {
      APEX_APP.toast('تعذر تصدير الصورة — جرب مرة تانية');
    }
  }

  return { open, saveOrShare };
})();
