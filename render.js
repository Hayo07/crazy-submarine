/* MJ 宇宙海底自由打捞 v2.0 — Canvas 2D 矢量与 Boss 真实梗图渲染器 + 声呐小地图 */
(function (global) {
  'use strict';

  // 预加载真实素材（仅用 drawImage 绘制相对路径，绝不调用 getImageData/toDataURL，双击 file:// 零 CORS 报错）
  const assetImages = {};
  const optionalImages = {};

  function preloadImage(key, src, targetMap) {
    const img = new Image();
    const record = { img: img, loaded: false, failed: false, src: src };
    img.onload = function () {
      record.loaded = img.naturalWidth > 0;
    };
    img.onerror = function () {
      record.failed = true;
    };
    img.src = src;
    targetMap[key] = record;
    return record;
  }

  function initAssets() {
    const MJData = global.MJData;
    if (!MJData) return;
    MJData.BOSSES.forEach(function (b) {
      const custom=global.CUSTOM_ASSETS && global.CUSTOM_ASSETS.images[b.id];
      if(custom){b.image=custom.src;b.crop=custom.crop;b.displayMode=custom.mode;}
      if (b.image) preloadImage(b.id, b.image, assetImages);
    });
    MJData.RELICS.forEach(function (r) {
      const custom=global.CUSTOM_ASSETS && global.CUSTOM_ASSETS.images['relic_'+r.id];
      if(custom) r.image=custom.src;
      if (r.image) preloadImage('relic_' + r.id, r.image, assetImages);
    });
    // 预留自定义换图口：若外部配置了 window.MJ_CUSTOM_ASSETS = { relic_hanjian: 'assets/relic_hanjian.png', infinity_gauntlet: 'assets/infinity_gauntlet.png' } 则自动无缝替换
    if (global.MJ_CUSTOM_ASSETS && typeof global.MJ_CUSTOM_ASSETS === 'object') {
      Object.keys(global.MJ_CUSTOM_ASSETS).forEach(function (k) {
        if (global.MJ_CUSTOM_ASSETS[k]) {
          preloadImage(k, global.MJ_CUSTOM_ASSETS[k], optionalImages);
        }
      });
    }
  }

  function registerOptionalAsset(key, src) {
    if (!key || !src) return null;
    return preloadImage(key, src, optionalImages);
  }

  function isImgReady(rec) {
    return !!(rec && rec.img && rec.img.complete && rec.img.naturalWidth > 0 && !rec.failed);
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  // 绘制单个 MJ 宇宙物资矢量图标
  function drawItemIcon(ctx, itemId, size, time) {
    const t = time || 0;
    const s = size / 24;
    ctx.save();
    ctx.scale(s, s);

    switch (itemId) {
      case 'gunmu': {
        ctx.save();
        ctx.rotate(Math.sin(t * 2) * 0.08);
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.85)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        roundRectPath(ctx, -17, -10, 34, 20, 9);
        ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.ellipse(-11, 0, 5, 9, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(226, 232, 240, 0.28)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.7)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        ctx.restore();
        break;
      }
      case 'box_lunch': {
        roundRectPath(ctx, -16, -11, 32, 22, 4);
        ctx.fillStyle = '#e2e8f0';
        ctx.fill();
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(-13, -8, 12, 16);
        ctx.fillStyle = '#fb923c';
        ctx.fillRect(1, -8, 12, 7);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(1, 1, 12, 7);
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('67', -7, 0);
        break;
      }
      case 'old_bottle': {
        ctx.rotate(-0.35);
        roundRectPath(ctx, -8, -12, 16, 25, 5);
        ctx.fillStyle = 'rgba(186, 230, 253, 0.65)';
        ctx.fill();
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        roundRectPath(ctx, -4, -17, 8, 5, 2);
        ctx.fillStyle = '#38bdf8';
        ctx.fill();
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(-8, -3, 16, 7);
        break;
      }
      case 'antman_footprint': {
        ctx.beginPath();
        ctx.arc(-2, -2, 13, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.fill();
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(8, 8);
        ctx.lineTo(17, 17);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.fillStyle = '#f87171';
        ctx.beginPath();
        ctx.ellipse(-4, -5, 3.2, 5, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(2, 2, 2.5, 4, -0.2, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'latiao': {
        ctx.rotate(-0.14);
        roundRectPath(ctx, -17, -11, 34, 22, 3);
        const grad = ctx.createLinearGradient(-17, -11, 17, 11);
        grad.addColorStop(0, '#ef4444');
        grad.addColorStop(0.5, '#f97316');
        grad.addColorStop(1, '#dc2626');
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-17, -11, 4, 22);
        ctx.fillRect(13, -11, 4, 22);
        ctx.fillStyle = '#fff7ed';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('辣条', 0, 1);
        break;
      }
      case 'coupon_67': {
        ctx.rotate(0.1);
        roundRectPath(ctx, -18, -11, 36, 22, 3);
        ctx.fillStyle = '#38bdf8';
        ctx.fill();
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([3, 2]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('67券', 0, 0);
        break;
      }
      case 'yili_milk': {
        roundRectPath(ctx, -14, -15, 22, 18, 2);
        ctx.fillStyle = '#e0f2fe';
        ctx.fill();
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        roundRectPath(ctx, -8, -4, 24, 19, 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
        ctx.strokeStyle = '#0369a1';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(-8, -4, 24, 6);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(-8, 10, 24, 3);
        ctx.fillStyle = '#0369a1';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('牛奶x2', 4, 6);
        break;
      }
      case 'mystery_sausage': {
        ctx.rotate(-0.45);
        roundRectPath(ctx, -18, -7, 36, 14, 7);
        const sg = ctx.createLinearGradient(0, -7, 0, 7);
        sg.addColorStop(0, '#f87171');
        sg.addColorStop(0.5, '#b91c1c');
        sg.addColorStop(1, '#7f1d1d');
        ctx.fillStyle = sg;
        ctx.fill();
        ctx.strokeStyle = '#fecaca';
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-16, -5, 2.5, 10);
        ctx.fillRect(13.5, -5, 2.5, 10);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        roundRectPath(ctx, -10, -4.5, 20, 3, 1.5);
        ctx.fill();
        break;
      }
      case 'mj_web_can': {
        roundRectPath(ctx, -10, -14, 20, 28, 4);
        const cg = ctx.createLinearGradient(-10, 0, 10, 0);
        cg.addColorStop(0, '#dc2626');
        cg.addColorStop(0.5, '#ef4444');
        cg.addColorStop(1, '#991b1b');
        ctx.fillStyle = cg;
        ctx.fill();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(-4, -18, 8, 4);
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-10, -4); ctx.lineTo(10, 4);
        ctx.moveTo(-10, 4); ctx.lineTo(10, -4);
        ctx.moveTo(0, -10); ctx.lineTo(0, 10);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('MJ', 0, 1);
        break;
      }
      case 'combo_gift': {
        roundRectPath(ctx, -17, -14, 34, 28, 4);
        const lg = ctx.createLinearGradient(-17, -14, 17, 14);
        lg.addColorStop(0, '#fb923c');
        lg.addColorStop(1, '#c2410c');
        ctx.fillStyle = lg;
        ctx.fill();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-3, -14, 6, 28);
        ctx.fillRect(-17, -3, 34, 6);
        ctx.beginPath();
        ctx.ellipse(-6, -15, 6, 3.5, -0.3, 0, Math.PI * 2);
        ctx.ellipse(6, -15, 6, 3.5, 0.3, 0, Math.PI * 2);
        ctx.fillStyle = '#fde047';
        ctx.fill();
        break;
      }
      case 'thanos_glove': {
        drawInfinityGauntlet(ctx, 0, 0, 18, t, 0);
        break;
      }
      case 'stone_scoreboard': {
        roundRectPath(ctx, -15, -16, 30, 32, 3);
        ctx.fillStyle = '#475569';
        ctx.fill();
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.stroke();
        roundRectPath(ctx, -6, -19, 12, 6, 2);
        ctx.fillStyle = '#f97316';
        ctx.fill();
        ctx.fillStyle = '#f87171';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('-10分', 0, -2);
        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 7px sans-serif';
        ctx.fillText('勿浪费', 0, 9);
        break;
      }
      case 'gunmu_latiao': {
        const pulse = 1 + Math.sin(t * 6) * 0.06;
        ctx.scale(pulse, pulse);
        ctx.save();
        ctx.rotate(t * 1.4);
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.7)';
        ctx.lineWidth = 1.6;
        for (let i = 0; i < 8; i++) {
          ctx.rotate(Math.PI / 4);
          ctx.beginPath();
          ctx.moveTo(14, 0);
          ctx.lineTo(22, 0);
          ctx.stroke();
        }
        ctx.restore();
        roundRectPath(ctx, -18, -12, 36, 24, 4);
        const gl = ctx.createLinearGradient(-18, -12, 18, 12);
        gl.addColorStop(0, '#facc15');
        gl.addColorStop(0.35, '#ef4444');
        gl.addColorStop(0.68, '#f59e0b');
        gl.addColorStop(1, '#fef08a');
        ctx.fillStyle = gl;
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(-18, -12, 4, 24);
        ctx.fillRect(14, -12, 4, 24);
        ctx.beginPath();
        ctx.moveTo(-7, -12); ctx.lineTo(-5, -18); ctx.lineTo(0, -14); ctx.lineTo(5, -18); ctx.lineTo(7, -12);
        ctx.closePath();
        ctx.fillStyle = '#facc15';
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('滚木辣条', 0, 1);
        break;
      }
      case 'abyss_antman': {
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.fill();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 1, 11, 0, Math.PI * 2);
        ctx.fillStyle = '#dc2626';
        ctx.fill();
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#f87171';
        ctx.beginPath();
        ctx.ellipse(-4, -1, 3.2, 2.1, -0.2, 0, Math.PI * 2);
        ctx.ellipse(4, -1, 3.2, 2.1, 0.2, 0, Math.PI * 2);
        ctx.fill();
        roundRectPath(ctx, -5, 4, 10, 6, 2);
        ctx.fillStyle = '#94a3b8';
        ctx.fill();
        break;
      }
      default: {
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fillStyle = '#38bdf8';
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // 绘制漫威经典金辉六宝石无限手套（支持 optionalImages.infinity_gauntlet 自动换图）
  function drawInfinityGauntlet(ctx, x, y, radius, time, snapFlash) {
    const t = time || 0;
    const flash = Math.max(0, snapFlash || 0);
    ctx.save();
    ctx.translate(x, y);

    const opt = optionalImages.infinity_gauntlet;
    if (isImgReady(opt)) {
      const sz = radius * 2.2;
      ctx.drawImage(opt.img, -sz / 2, -sz / 2, sz, sz);
      ctx.restore();
      return;
    }

    const s = radius / 26;
    ctx.scale(s, s);
    if (flash > 0) {
      ctx.rotate(-0.22 * Math.sin(flash * Math.PI));
    }

    // 响指/充能背光
    const auraR = 30 + Math.sin(t * 6) * 4 + flash * 18;
    const ag = ctx.createRadialGradient(0, -2, 4, 0, -2, auraR);
    ag.addColorStop(0, flash > 0 ? 'rgba(254, 240, 138, 0.95)' : 'rgba(250, 204, 21, 0.48)');
    ag.addColorStop(0.55, flash > 0 ? 'rgba(168, 85, 247, 0.65)' : 'rgba(168, 85, 247, 0.22)');
    ag.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(0, -2, auraR, 0, Math.PI * 2);
    ctx.fill();

    // 金辉金属渐变
    const goldGrad = ctx.createLinearGradient(-16, -24, 18, 24);
    goldGrad.addColorStop(0, '#fef08a');
    goldGrad.addColorStop(0.35, '#f59e0b');
    goldGrad.addColorStop(0.7, '#b45309');
    goldGrad.addColorStop(1, '#fde047');

    // 四指护甲
    const fingerX = [-12, -4, 4, 12];
    const fingerH = [14, 17, 16, 13];
    for (let i = 0; i < 4; i++) {
      roundRectPath(ctx, fingerX[i] - 3.6, -12 - fingerH[i], 7.2, fingerH[i] + 4, 3.4);
      ctx.fillStyle = goldGrad;
      ctx.fill();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // 拇指护甲
    ctx.save();
    ctx.translate(-15, 2);
    ctx.rotate(-0.55);
    roundRectPath(ctx, -4, -12, 8, 15, 3.8);
    ctx.fillStyle = goldGrad;
    ctx.fill();
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    // 手背主甲与腕部护筒
    ctx.beginPath();
    ctx.moveTo(-16, -11);
    ctx.lineTo(16, -11);
    ctx.lineTo(14, 8);
    ctx.lineTo(12, 23);
    ctx.lineTo(-12, 23);
    ctx.lineTo(-14, 8);
    ctx.closePath();
    ctx.fillStyle = goldGrad;
    ctx.fill();
    ctx.strokeStyle = '#fef9c3';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // 腕部雕纹环
    ctx.fillStyle = '#92400e';
    ctx.fillRect(-13, 12, 26, 3.2);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-12, 16, 24, 2);

    // 六颗无限宝石：力量紫 / 空间蓝 / 现实红 / 灵魂橙 / 时间绿 / 心灵黄
    const stones = [
      { x: -11.5, y: -9.5, r: 3.1, c: '#a855f7', glow: '#e879f9' }, // 力量紫
      { x: -4.0,  y: -10.5, r: 3.1, c: '#38bdf8', glow: '#bae6fd' }, // 空间蓝
      { x: 4.0,   y: -10.5, r: 3.1, c: '#ef4444', glow: '#fca5a5' }, // 现实红
      { x: 11.5,  y: -9.5, r: 3.1, c: '#f97316', glow: '#fdba74' }, // 灵魂橙
      { x: -16.5, y: -2.0, r: 3.2, c: '#22c55e', glow: '#86efac' }, // 时间绿（拇指）
      { x: 0.0,   y: 0.8,  r: 5.0, c: '#facc15', glow: '#fef9c3' }  // 心灵黄（手背中央大宝石）
    ];

    stones.forEach(function (st, idx) {
      const pulse = 0.82 + Math.sin(t * 7 + idx * 1.1) * 0.2 + flash * 0.9;
      ctx.save();
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r * (1.7 + flash * 0.9), 0, Math.PI * 2);
      ctx.fillStyle = st.glow;
      ctx.globalAlpha = Math.min(0.95, 0.32 * pulse + flash * 0.5);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fillStyle = st.c;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();
    });

    // 响指时六色光芒爆闪射线
    if (flash > 0.05) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, flash);
      const colors = ['#a855f7', '#38bdf8', '#ef4444', '#f97316', '#22c55e', '#facc15'];
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3 + t * 5;
        ctx.strokeStyle = colors[i];
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * 8, Math.sin(ang) * 8);
        ctx.lineTo(Math.cos(ang) * (28 + flash * 26), Math.sin(ang) * (28 + flash * 26));
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  // 绘制【罕舰】科幻外星战舰/星际母舰造型（深空银紫装甲、发光反重力推进环、能量主炮）
  function drawHanjianBattleship(ctx, size, time) {
    const t = time || 0;
    const opt = optionalImages.relic_hanjian || assetImages.relic_hanjian;
    if (isImgReady(opt)) {
      ctx.save();
      ctx.drawImage(opt.img, -size, -size, size * 2, size * 2);
      ctx.restore();
      return;
    }

    const s = size / 28;
    ctx.save();
    ctx.scale(s, s);

    // 星际光环与反重力推进环
    const hover = Math.sin(t * 3.5) * 1.5;
    ctx.translate(0, hover);

    const halo = ctx.createRadialGradient(0, 0, 5, 0, 0, 29);
    halo.addColorStop(0, 'rgba(192, 132, 252, 0.55)');
    halo.addColorStop(0.55, 'rgba(56, 189, 248, 0.25)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 29, 0, Math.PI * 2);
    ctx.fill();

    // 外环发光反重力推进环
    ctx.save();
    ctx.rotate(-0.18);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 4, 24, 7.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(232, 121, 249, 0.85)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 4]);
    ctx.lineDashOffset = -t * 24;
    ctx.beginPath();
    ctx.ellipse(0, 4, 20, 5.8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 侧翼能量翼板
    ctx.beginPath();
    ctx.moveTo(-24, 3);
    ctx.lineTo(-10, -10);
    ctx.lineTo(10, -10);
    ctx.lineTo(24, 3);
    ctx.lineTo(14, 10);
    ctx.lineTo(-14, 10);
    ctx.closePath();
    const wingGrad = ctx.createLinearGradient(-24, -10, 24, 12);
    wingGrad.addColorStop(0, '#4c1d95');
    wingGrad.addColorStop(0.5, '#cbd5e1');
    wingGrad.addColorStop(1, '#581c87');
    ctx.fillStyle = wingGrad;
    ctx.fill();
    ctx.strokeStyle = '#e9d5ff';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // 星际母舰尖锐银紫主舰体
    ctx.beginPath();
    ctx.moveTo(27, 0);
    ctx.lineTo(8, -11);
    ctx.lineTo(-16, -9);
    ctx.lineTo(-23, 0);
    ctx.lineTo(-16, 9);
    ctx.lineTo(8, 11);
    ctx.closePath();
    const hullGrad = ctx.createLinearGradient(-22, -11, 26, 11);
    hullGrad.addColorStop(0, '#6d28d9');
    hullGrad.addColorStop(0.35, '#e2e8f0');
    hullGrad.addColorStop(0.7, '#a855f7');
    hullGrad.addColorStop(1, '#fef08a');
    ctx.fillStyle = hullGrad;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 舰桥能量穹顶
    ctx.beginPath();
    ctx.ellipse(1, -3, 8.5, 4.8, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // 前端能量主炮充能光球
    const cannonPulse = 3.2 + Math.sin(t * 10) * 1.1;
    ctx.beginPath();
    ctx.arc(25, 0, cannonPulse, 0, Math.PI * 2);
    ctx.fillStyle = '#fef08a';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(25, 0, cannonPulse * 1.9, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
    ctx.fill();

    // 尾部双离子尾焰
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(-22, -4);
    ctx.lineTo(-30 - Math.sin(t * 25) * 3, -2);
    ctx.lineTo(-22, 0);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.lineTo(-30 - Math.cos(t * 25) * 3, 2);
    ctx.lineTo(-22, 4);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // 绘制典藏藏品图标（用于 Canvas 缩略图与世界掉落）
  function drawRelicIcon(ctx, relicId, size, time) {
    const t = time || 0;
    ctx.save();
    if (relicId === 'hanjian') {
      drawHanjianBattleship(ctx, size, t);
    } else if(relicId==='infinity_gauntlet'){drawInfinityGauntlet(ctx,0,0,size,t,0);
    } else if (relicId === 'water_filter') {
      const rec = assetImages.relic_water_filter;
      if (isImgReady(rec)) {
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI * 2);
        ctx.clip();
        const iw = rec.img.naturalWidth;
        const ih = rec.img.naturalHeight;
        ctx.drawImage(rec.img, 0, ih * 0.06, iw, ih * 0.62, -size, -size, size * 2, size * 2);
      } else {
        const s = size / 24;
        ctx.scale(s, s);
        roundRectPath(ctx, -12, -18, 24, 36, 6);
        ctx.fillStyle = '#0284c7';
        ctx.fill();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-8, -12, 16, 14);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('过滤', 0, 12);
      }
    }
    ctx.restore();
  }

  function drawMysteryBag(ctx, size, time, revealedItem) {
    const s = size / 24;
    ctx.save();
    ctx.scale(s, s);
    ctx.rotate(Math.sin(time * 2.4) * 0.1);
    ctx.beginPath();
    ctx.moveTo(-10, -12);
    ctx.quadraticCurveTo(-18, 2, -13, 14);
    ctx.quadraticCurveTo(0, 18, 13, 14);
    ctx.quadraticCurveTo(18, 2, 10, -12);
    ctx.closePath();
    const bg = ctx.createLinearGradient(-14, -12, 14, 16);
    bg.addColorStop(0, '#6366f1');
    bg.addColorStop(1, '#312e81');
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = revealedItem ? (revealedItem.isGunmu ? '#94a3b8' : '#facc15') : '#a5b4fc';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, -12); ctx.lineTo(-11, -18); ctx.lineTo(0, -14); ctx.lineTo(11, -18); ctx.lineTo(8, -12);
    ctx.closePath();
    ctx.fillStyle = '#818cf8';
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-9, -13, 18, 3);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', 0, 3);
    ctx.restore();
  }

  function drawFakeShiny(ctx, size, time) {
    const s = size / 24;
    ctx.save();
    ctx.scale(s, s);
    const pulse = 0.85 + Math.sin(time * 5.5) * 0.18;
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 22 * pulse);
    g.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
    g.addColorStop(0.45, 'rgba(250, 204, 21, 0.5)');
    g.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 22 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate(time * 1.1);
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? 15 * pulse : 5;
      const a = (i * Math.PI) / 4;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 绘制海洋巡逻小怪 / Boss 守关小怪（含图鉴缩略图复用）
  function drawEnemySprite(ctx, enemyType, radius, time, opts) {
    const o = opts || {};
    const t = time || 0;
    const r = radius || 22;
    const phase = o.phase || 0;
    const facing = o.facing != null ? o.facing : 1;

    ctx.save();
    if (o.hitFlash > 0) {
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 14;
    }

    switch (enemyType) {
      case 'box_lunch_fish': {
        ctx.scale(facing, 1);
        // 尾鳍
        const wag = Math.sin(t * 10 + phase) * 5;
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(-r * 0.7, 0);
        ctx.lineTo(-r * 1.35, -r * 0.55 + wag);
        ctx.lineTo(-r * 1.35, r * 0.55 + wag);
        ctx.closePath();
        ctx.fill();
        // 鱼身
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.95, r * 0.72, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#fb923c';
        ctx.fill();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        // 67 盒饭头盔
        roundRectPath(ctx, -r * 0.55, -r * 0.92, r * 1.15, r * 0.55, 4);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = '#dc2626';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('67', 0, -r * 0.55);
        // 暴躁眉眼
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(r * 0.42, -2, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(r * 0.48, -2, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#7f1d1d';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(r * 0.18, -9);
        ctx.lineTo(r * 0.62, -5);
        ctx.stroke();
        break;
      }

      case 'gunmu_jelly': {
        const pulse = Math.sin(t * 4 + phase);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(i * 5, 2);
          ctx.quadraticCurveTo(i * 6 + Math.sin(t * 4 + i + phase) * 6, 15, i * 4, 24 + pulse * 3);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(0, 2, r * (0.95 + pulse * 0.06), Math.PI, 0);
        ctx.closePath();
        ctx.fillStyle = 'rgba(203, 213, 225, 0.55)';
        ctx.fill();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        
        break;
      }

      case 'sausage_eel': {
        ctx.scale(facing, 1);
        const wave = Math.sin(t * 12 + phase) * 4;
        ctx.strokeStyle = '#b91c1c';
        ctx.lineWidth = r * 0.72;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-r * 1.15, wave);
        ctx.quadraticCurveTo(-r * 0.3, -wave, r * 0.85, 0);
        ctx.stroke();
        ctx.strokeStyle = '#fca5a5';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-r * 0.9, wave - 2);
        ctx.quadraticCurveTo(-r * 0.2, -wave - 2, r * 0.65, -2);
        ctx.stroke();
        // 金色扎口
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-r * 1.05, wave - 5, 3.5, 10);
        ctx.fillRect(r * 0.35, -6, 3.5, 12);
        // 凶恶红眼
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(r * 0.72, -3, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.arc(r * 0.76, -3, 1.8, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'jellyfish': {
        const pulse = Math.sin(t * 4.5 + phase);
        if (Math.sin(t * 7 + phase) > 0.35) {
          ctx.strokeStyle = 'rgba(103, 232, 249, 0.75)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(0, 0, r + 8, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.strokeStyle = '#f472b6';
        ctx.lineWidth = 2.2;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(i * 5, 2);
          ctx.quadraticCurveTo(i * 6 + Math.sin(t * 5 + i + phase) * 7, 14, i * 4, 24 + pulse * 3);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(0, 2, r * (0.95 + pulse * 0.08), Math.PI, 0);
        ctx.closePath();
        const jg = ctx.createRadialGradient(0, -6, 2, 0, 0, r);
        jg.addColorStop(0, '#fbcfe8');
        jg.addColorStop(0.55, '#ec4899');
        jg.addColorStop(1, '#7e22ce');
        ctx.fillStyle = jg;
        ctx.fill();
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        break;
      }

      case 'lecturer_stone': {
        const tilt = Math.sin(t * 2.5 + phase) * 0.08;
        ctx.rotate(tilt);
        roundRectPath(ctx, -r * 0.88, -r * 1.12, r * 1.76, r * 2.24, 8);
        const sg = ctx.createLinearGradient(-r, -r, r, r);
        sg.addColorStop(0, '#94a3b8');
        sg.addColorStop(0.5, '#64748b');
        sg.addColorStop(1, '#334155');
        ctx.fillStyle = sg;
        ctx.fill();
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-11, -9); ctx.lineTo(-3, -5);
        ctx.moveTo(11, -9); ctx.lineTo(3, -5);
        ctx.stroke();
        ctx.fillStyle = '#f87171';
        ctx.beginPath();
        ctx.arc(-6.5, -1, 3.2, 0, Math.PI * 2);
        ctx.arc(6.5, -1, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-8, 10); ctx.lineTo(8, 10);
        ctx.stroke();
        break;
      }

      case 'abyss_antman_sentry': {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fillStyle = '#991b1b';
        ctx.fill();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        // 量子发光护目镜
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.ellipse(-6, -3, 5, 3, -0.2, 0, Math.PI * 2);
        ctx.ellipse(6, -3, 5, 3, 0.2, 0, Math.PI * 2);
        ctx.fill();
        // 呼吸器与肩炮
        roundRectPath(ctx, -7, 4, 14, 7, 3);
        ctx.fillStyle = '#64748b';
        ctx.fill();
        ctx.fillStyle = '#f87171';
        ctx.fillRect(-r - 4, -4, 6, 8);
        ctx.fillRect(r - 2, -4, 6, 8);
        break;
      }

      case 'void_gunmu_wraith': {
        const hover = Math.sin(t * 5 + phase) * 3;
        ctx.translate(0, hover);
        ctx.beginPath();
        ctx.arc(0, -4, r * 0.88, Math.PI, 0);
        ctx.lineTo(r * 0.9, r * 0.95);
        ctx.lineTo(r * 0.3, r * 0.6);
        ctx.lineTo(0, r * 1.0);
        ctx.lineTo(-r * 0.3, r * 0.6);
        ctx.lineTo(-r * 0.9, r * 0.95);
        ctx.closePath();
        const wg = ctx.createLinearGradient(0, -r, 0, r);
        wg.addColorStop(0, '#581c87');
        wg.addColorStop(1, '#0f172a');
        ctx.fillStyle = wg;
        ctx.fill();
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2;
        ctx.stroke();
        // 幽灵紫眼
        ctx.fillStyle = '#f0abfc';
        ctx.beginPath();
        ctx.arc(-6, -4, 3.6, 0, Math.PI * 2);
        ctx.arc(6, -4, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e9d5ff';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        
        break;
      }

      default: {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fillStyle = '#ef4444';
        ctx.fill();
      }
    }

    ctx.restore();
  }

  // 绘制 Boss（真实梗图圆形徽章 + 发光 Boss 光环 + 灭建国六宝石无限手套 + 矢量回退）
  function drawBoss(ctx, boss, time) {
    const def = global.MJData.BOSSES_BY_ID[boss.id];
    if (!def) return;
    const r = boss.radius;
    const bob = Math.sin(time * 2.8) * 6;
    const bx = boss.x;
    const by = boss.y + bob;

    ctx.save();
    ctx.translate(bx, by);

    if(def.displayMode==='cutout' && isImgReady(assetImages[boss.id])) {
      const img=assetImages[boss.id].img, c=def.crop||{x:0,y:0,w:1,h:1};
      ctx.drawImage(img,img.naturalWidth*c.x,img.naturalHeight*c.y,img.naturalWidth*c.w,img.naturalHeight*c.h,-r,-r,r*2,r*2);
      if(def.hasGauntlet)drawInfinityGauntlet(ctx,r+22,8,27,time,boss.snapFlash||0);
      drawSonarTag(ctx,0,-r-22,def.name,def.accent);ctx.restore();return;
    }
    // 1. 发光 Boss 光环（二阶段狂暴加倍闪耀）
    const enraged = boss.phase >= 2;
    const pulse = 1 + Math.sin(time * (enraged ? 9 : 4.5)) * 0.08;
    const auraR = (r + 30) * pulse;
    const ag = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, auraR);
    ag.addColorStop(0, enraged ? 'rgba(250, 204, 21, 0.72)' : 'rgba(192, 132, 252, 0.55)');
    ag.addColorStop(0.6, enraged ? 'rgba(168, 85, 247, 0.42)' : 'rgba(56, 189, 248, 0.25)');
    ag.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, Math.PI * 2);
    ctx.fill();

    // 外圈旋转符文光环
    ctx.save();
    ctx.rotate(time * (enraged ? 2.2 : 0.9));
    ctx.strokeStyle = enraged ? '#facc15' : def.accent;
    ctx.lineWidth = enraged ? 3.2 : 2.2;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, r + 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 2. 圆形徽章裁剪绘制真实 Boss 梗图（加载前或失败自动矢量回退）
    const rec = assetImages[boss.id];
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = '#1e1b4b';
    ctx.fill();
    ctx.clip();

    if (isImgReady(rec)) {
      const iw = rec.img.naturalWidth;
      const ih = rec.img.naturalHeight;
      const crop = def.crop || { x: 0, y: 0, w: 1, h: 1 };
      const sx = Math.floor(iw * crop.x);
      const sy = Math.floor(ih * crop.y);
      const sw = Math.max(1, Math.floor(iw * crop.w));
      const sh = Math.max(1, Math.floor(ih * crop.h));
      ctx.drawImage(rec.img, sx, sy, sw, sh, -r, -r, r * 2, r * 2);
    } else {
      // 矢量回退徽章
      const fg = ctx.createRadialGradient(0, -10, 6, 0, 0, r);
      fg.addColorStop(0, def.accent);
      fg.addColorStop(1, '#312e81');
      ctx.fillStyle = fg;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(def.shortName || def.name, 0, 0);
    }

    const veil=ctx.createRadialGradient(0,0,r*0.32,0,0,r);
    veil.addColorStop(0,'rgba(3,35,53,0.04)');veil.addColorStop(0.62,'rgba(4,40,60,0.18)');veil.addColorStop(1,'rgba(3,16,36,0.94)');ctx.fillStyle=veil;ctx.fillRect(-r,-r,r*2,r*2);
    // 受击白闪覆盖
    if (boss.hitFlash > 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, ' + Math.min(0.65, boss.hitFlash * 4) + ')';
      ctx.fillRect(-r, -r, r * 2, r * 2);
    }
    ctx.restore();

    // 徽章鎏金边框
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = enraged ? '#fef08a' : def.accent;
    ctx.lineWidth = enraged ? 4.5 : 3.5;
    ctx.stroke();

    // 3. 灭建国专属：身旁炫酷发光【六宝石无限手套】！
    if (def.hasGauntlet) {
      const gx = r + 26 + Math.cos(time * 3.5) * 4;
      const gy = 8 + Math.sin(time * 4.2) * 7 - (boss.snapFlash > 0 ? 16 : 0);
      drawInfinityGauntlet(ctx, gx, gy, 27, time, boss.snapFlash || 0);
    }

    // 4. 头顶称号小标
    drawSonarTag(ctx, 0, -r - 22, (enraged ? '🔥 ' : '👑 ') + def.name, enraged ? '#facc15' : def.accent);

    ctx.restore();
  }

  // 主场景渲染函数（支持主海域 + Boss 独立竞技场双模式）
  function renderGame(ctx, state, width, height) {
    const MJData = global.MJData;
    const WORLD = MJData.WORLD;
    const ZONES = MJData.ZONES;
    const cam = state.camera;
    const zoom = (cam && cam.zoom) ? cam.zoom : 1;
    const viewW = width / zoom;
    const viewH = height / zoom;
    const time = state.time;

    ctx.save();

    // 震屏偏移
    let shakeX = 0;
    let shakeY = 0;
    if (state.screenShake > 0) {
      const mag = Math.min(14, state.screenShake * 18);
      shakeX = (Math.random() - 0.5) * mag;
      shakeY = (Math.random() - 0.5) * mag;
    }

    if (state.mode === 'boss_arena' && state.bossArena) {
      renderBossArena(ctx, state, width, height, shakeX, shakeY);
    } else {
      renderMainOcean(ctx, state, width, height, viewW, viewH, zoom, shakeX, shakeY, WORLD, ZONES, MJData, time);
    }

    // 全屏受击漏氧红闪
    if (state.damageFlash > 0) {
      ctx.fillStyle = 'rgba(220, 38, 38, ' + Math.min(0.42, state.damageFlash * 0.75) + ')';
      ctx.fillRect(0, 0, width, height);
    }

    // 严重破损漏氧（耐久 < 30%）边缘红闪警示
    if (state.hullLeakLevel === 2) {
      const a = 0.14 + Math.abs(Math.sin(time * 7)) * 0.2;
      ctx.strokeStyle = 'rgba(239, 68, 68, ' + a + ')';
      ctx.lineWidth = 14;
      ctx.strokeRect(0, 0, width, height);
    }

    // 超水压警报闪烁
    if (state.mode === 'ocean' && state.overPressure) {
      const warnA = 0.14 + Math.abs(Math.sin(time * 6)) * 0.18;
      ctx.strokeStyle = 'rgba(249, 115, 22, ' + warnA + ')';
      ctx.lineWidth = 18;
      ctx.strokeRect(0, 0, width, height);
    }

    // ★★★★★ 传说出货全屏金色光芒 + 放射线！
    if (state.legendaryFlash > 0) {
      const lf = Math.min(1, state.legendaryFlash);
      ctx.save();
      const lg = ctx.createRadialGradient(width / 2, height / 2, 20, width / 2, height / 2, Math.max(width, height) * 0.65);
      lg.addColorStop(0, 'rgba(254, 240, 138, ' + (lf * 0.42) + ')');
      lg.addColorStop(0.55, 'rgba(250, 204, 21, ' + (lf * 0.18) + ')');
      lg.addColorStop(1, 'rgba(234, 179, 8, 0)');
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, width, height);

      ctx.translate(width / 2, height / 2);
      ctx.rotate(time * 0.6);
      ctx.fillStyle = 'rgba(254, 240, 138, ' + (lf * 0.13) + ')';
      for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(width, -24);
        ctx.lineTo(width, 24);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    if (state.mode === 'ocean') {
      drawHudGuides(ctx, state, width, height);
    }

    ctx.restore();
  }

  function renderMainOcean(ctx, state, width, height, viewW, viewH, zoom, shakeX, shakeY, WORLD, ZONES, MJData, time) {
    const cam = state.camera;
    const surfaceScreenY = (WORLD.surfaceY - cam.y) * zoom;
    const maxScreenY = (WORLD.maxY - cam.y) * zoom;

    // 1. 海上天空与三层深海渐变
    if (surfaceScreenY > 0) {
      const skyGrad = ctx.createLinearGradient(0, 0, 0, Math.min(height, surfaceScreenY + 20));
      skyGrad.addColorStop(0, '#0c4a6e');
      skyGrad.addColorStop(0.6, '#0284c7');
      skyGrad.addColorStop(1, '#7dd3fc');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, Math.min(height, surfaceScreenY + 20));
    }

    const waterTop = Math.max(0, surfaceScreenY);
    if (waterTop < height) {
      const waterGrad = ctx.createLinearGradient(0, surfaceScreenY, 0, maxScreenY);
      waterGrad.addColorStop(0.0, '#1aa3d4');
      waterGrad.addColorStop(0.23, '#0d5e8c');
      waterGrad.addColorStop(0.58, '#092754');
      waterGrad.addColorStop(1.0, '#030612');
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, waterTop, width, height - waterTop);
    }

    // 2. 浅海阳光光束
    if (cam.y < 1600) {
      const rayAlpha = Math.max(0, 1 - cam.y / 1600) * 0.15;
      ctx.save();
      for (let i = -3; i <= 5; i++) {
        const baseX = i * 320 * zoom - ((cam.x * 0.35 * zoom) % (320 * zoom)) + Math.sin(time * 0.4 + i) * 35 * zoom;
        const rayGrad = ctx.createLinearGradient(baseX, surfaceScreenY, baseX + 180 * zoom, surfaceScreenY + 860 * zoom);
        rayGrad.addColorStop(0, 'rgba(186, 230, 253, ' + rayAlpha + ')');
        rayGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(baseX - 36 * zoom, Math.max(0, surfaceScreenY));
        ctx.lineTo(baseX + 46 * zoom, Math.max(0, surfaceScreenY));
        ctx.lineTo(baseX + 260 * zoom, surfaceScreenY + 900 * zoom);
        ctx.lineTo(baseX + 80 * zoom, surfaceScreenY + 900 * zoom);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 世界坐标系
    ctx.save();
    ctx.translate(shakeX, shakeY);
    ctx.scale(zoom, zoom);
    ctx.translate(-cam.x, -cam.y);

    // 3. 3 大深度分界线
    ZONES.forEach(function (z, idx) {
      if (idx > 0) {
        const lineY = z.minDepth * WORLD.pxPerMeter;
        if (lineY > cam.y - 120 && lineY < cam.y + viewH + 120) {
          ctx.save();
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
          ctx.setLineDash([14, 10]);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-WORLD.halfW, lineY);
          ctx.lineTo(WORLD.halfW, lineY);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = z.accent;
          ctx.font = 'bold 14px sans-serif';
          ctx.fillText('▼ ' + z.name + ' (' + z.minDepth + 'm · 耗氧 ' + z.pressureRate + '×) — ' + z.subtitle, cam.x + 24, lineY - 10);
          ctx.restore();
        }
      }
    });

    // 左右边界光墙
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-WORLD.halfW, 0); ctx.lineTo(-WORLD.halfW, WORLD.maxY);
    ctx.moveTo(WORLD.halfW, 0); ctx.lineTo(WORLD.halfW, WORLD.maxY);
    ctx.stroke();

    // 1300m 海底泥沙地形
    if (WORLD.maxY < cam.y + viewH + 200) {
      ctx.fillStyle = '#070b1a';
      ctx.beginPath();
      ctx.moveTo(-WORLD.halfW - 400, WORLD.maxY + 300);
      for (let bx = -WORLD.halfW - 200; bx <= WORLD.halfW + 200; bx += 80) {
        const by = WORLD.maxY - 14 + Math.sin(bx * 0.012) * 18;
        ctx.lineTo(bx, by);
      }
      ctx.lineTo(WORLD.halfW + 400, WORLD.maxY + 300);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.3)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // 4. 横向探索特色地标（视口剔除）
    MJData.LANDMARKS.forEach(function (lm) {
      const ly = lm.depth * WORLD.pxPerMeter;
      if (lm.x < cam.x - 320 || lm.x > cam.x + viewW + 320 || ly < cam.y - 260 || ly > cam.y + viewH + 260) return;
      drawLandmark(ctx, lm, ly, time);
    });

    // 5. 远景鱼群剪影
    state.bgFish.forEach(function (f) {
      if (f.x < cam.x - 60 || f.x > cam.x + viewW + 60 || f.y < cam.y - 60 || f.y > cam.y + viewH + 60) return;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.scale(f.dir, 1);
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, f.size, f.size * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-f.size * 0.85, 0);
      ctx.lineTo(-f.size * 1.55, -f.size * 0.5);
      ctx.lineTo(-f.size * 1.55, f.size * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    // 6. 活跃区块暗流
    state.currents.forEach(function (cur) {
      if (cur.x + cur.w < cam.x - 80 || cur.x - cur.w > cam.x + viewW + 80 || cur.y + cur.h < cam.y - 80 || cur.y - cur.h > cam.y + viewH + 80) return;
      ctx.save();
      const grad = ctx.createLinearGradient(cur.x - cur.w / 2, cur.y, cur.x + cur.w / 2, cur.y);
      grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.16)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = grad;
      roundRectPath(ctx, cur.x - cur.w / 2, cur.y - cur.h / 2, cur.w, cur.h, cur.h / 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.42)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const phase = ((time * 130 + i * 95) % cur.w) - cur.w / 2;
        const lx = cur.x + phase * (cur.dir >= 0 ? 1 : -1);
        const ly = cur.y + (i - 1.5) * (cur.h * 0.2);
        ctx.beginPath();
        ctx.moveTo(lx - 18 * cur.dir, ly);
        ctx.lineTo(lx + 18 * cur.dir, ly);
        ctx.lineTo(lx + 10 * cur.dir, ly - 5);
        ctx.moveTo(lx + 18 * cur.dir, ly);
        ctx.lineTo(lx + 10 * cur.dir, ly + 5);
        ctx.stroke();
      }
      ctx.restore();
    });

    // 7. 间歇性海底换气泡泡泉（活跃区块内 + 视口剔除）
    state.vents.forEach(function (vent) {
      if (vent.x < cam.x - 100 || vent.x > cam.x + viewW + 100 || vent.y < cam.y - 220 || vent.y > cam.y + viewH + 100) return;
      drawBubbleVent(ctx, vent, time);
    });

    // 8. 3 座分层 Boss 传送门（视口剔除）
    MJData.BOSS_PORTALS.forEach(function (portal) {
      if (portal.x < cam.x - 160 || portal.x > cam.x + viewW + 160 || portal.y < cam.y - 160 || portal.y > cam.y + viewH + 160) return;
      drawBossPortal(ctx, portal, time, state.nearPortal && state.nearPortal.id === portal.id);
    });

    // 9. 67 补给船
    if (cam.y < 420) {
      drawSupplyBoat(ctx, WORLD.boatX, WORLD.surfaceY, time, state.atDock, !!state.touchControlsActive);
    }

    // 10. 物资实体、补氧泡泡、巡逻小怪、67鱼雷、弹幕、抓钩、潜艇
    drawCommonWorldEntities(ctx, state, cam, viewW, viewH, time);

    // 11. 海面波浪
    if (cam.y < 260) {
      drawSurfaceWaves(ctx, cam.x - 100, cam.x + viewW + 100, WORLD.surfaceY, time);
    }

    ctx.restore();

    // 12. 深海暗角压迫感
    const abyssFactor = Math.max(0, Math.min(0.62, (state.depthMeters - 360) / 950));
    if (abyssFactor > 0.02) {
      const vig = ctx.createRadialGradient(
        width / 2, height / 2, Math.min(width, height) * 0.28,
        width / 2, height / 2, Math.max(width, height) * 0.72
      );
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, 'rgba(2, 6, 23, ' + abyssFactor + ')');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);
    }
  }

  function renderBossArena(ctx, state, width, height, shakeX, shakeY) {
    const arena = state.bossArena;
    const bossDef = global.MJData.BOSSES_BY_ID[arena.bossId];
    const cam = state.camera;
    const zoom = (cam && cam.zoom) ? cam.zoom : 1;
    const viewW = width / zoom;
    const viewH = height / zoom;
    const time = state.time;

    // 竞技场主题背景渐变
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    if (arena.bossId === 'boss_sun') {
      bg.addColorStop(0, '#0b3a4a');
      bg.addColorStop(0.55, '#0c2f3a');
      bg.addColorStop(1, '#08201e');
    } else if (arena.bossId === 'boss_xuelian') {
      bg.addColorStop(0, '#0a2947');
      bg.addColorStop(0.55, '#0f1742');
      bg.addColorStop(1, '#040b24');
    } else {
      bg.addColorStop(0, '#1e0b36');
      bg.addColorStop(0.55, '#110726');
      bg.addColorStop(1, '#04030d');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.translate(shakeX, shakeY);
    ctx.scale(zoom, zoom);
    ctx.translate(-cam.x, -cam.y);

    // 竞技场背景装饰网格与能量墙
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx <= arena.width; gx += 100) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, arena.height); ctx.stroke();
    }
    for (let gy = 0; gy <= arena.height; gy += 100) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(arena.width, gy); ctx.stroke();
    }
    // 竞技场边界发光力场
    ctx.strokeStyle = bossDef ? bossDef.accent : '#c084fc';
    ctx.lineWidth = 5;
    roundRectPath(ctx, 4, 4, arena.width - 8, arena.height - 8, 18);
    ctx.stroke();
    ctx.restore();

    // 寒霜减速圈（东洋雪莲）
    if (arena.frostZones) {
      arena.frostZones.forEach(function (fz) {
        ctx.save();
        const a = Math.min(1, fz.life / 0.8);
        const grad = ctx.createRadialGradient(fz.x, fz.y, 10, fz.x, fz.y, fz.radius);
        grad.addColorStop(0, 'rgba(186, 230, 253, ' + (0.32 * a) + ')');
        grad.addColorStop(0.75, 'rgba(56, 189, 248, ' + (0.22 * a) + ')');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(fz.x, fz.y, fz.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(125, 211, 252, ' + (0.75 * a) + ')';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(fz.x, fz.y, fz.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      });
    }

    // 灭建国六宝石激光束（预警线 + 正式激光）
    if (arena.lasers) {
      arena.lasers.forEach(function (lz) {
        ctx.save();
        const ex = lz.x + Math.cos(lz.angle) * 1400;
        const ey = lz.y + Math.sin(lz.angle) * 1400;
        if (lz.phase === 'warn') {
          ctx.strokeStyle = 'rgba(248, 113, 113, ' + (0.4 + Math.sin(time * 24) * 0.3) + ')';
          ctx.lineWidth = 4;
          ctx.setLineDash([12, 8]);
          ctx.beginPath();
          ctx.moveTo(lz.x, lz.y);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          // 六宝石彩色外晕 + 亮金白核心
          ctx.strokeStyle = 'rgba(168, 85, 247, 0.55)';
          ctx.lineWidth = 34;
          ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(lz.x, lz.y); ctx.lineTo(ex, ey); ctx.stroke();

          ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
          ctx.lineWidth = 16;
          ctx.beginPath(); ctx.moveTo(lz.x, lz.y); ctx.lineTo(ex, ey); ctx.stroke();

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(lz.x, lz.y); ctx.lineTo(ex, ey); ctx.stroke();
        }
        ctx.restore();
      });
    }

    // 孙笑川冲击波 / 灭建国响指紫环
    if (arena.shockwaves) {
      arena.shockwaves.forEach(function (sw) {
        ctx.save();
        ctx.strokeStyle = sw.color || '#c084fc';
        ctx.globalAlpha = Math.max(0, 1 - sw.radius / sw.maxRadius);
        if (sw.warning > 0) { ctx.setLineDash([10, 8]); ctx.globalAlpha = 0.55 + Math.sin(time * 22) * 0.3; }
        ctx.lineWidth = sw.warning > 0 ? 3 : (sw.thickness || 10);
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });
    }

    // 击败 Boss 后的返回传送门
    if (arena.phase === 'victory') {
      drawBossPortal(ctx, {
        x: arena.width / 2,
        y: 130,
        name: '返回主海域',
        color: '#22c55e',
        accent: '#facc15'
      }, time, true);
    }

    // 通用实体、小怪、鱼雷、弹幕、潜艇
    drawCommonWorldEntities(ctx, state, cam, viewW, viewH, time);

    // 绘制当前 Boss
    if (arena.boss && arena.boss.hp > 0) {
      drawBoss(ctx, arena.boss, time);
    }

    ctx.restore();
  }

  function drawCommonWorldEntities(ctx, state, cam, viewW, viewH, time) {
    const MJData = global.MJData;

    // 物资实体
    state.entities.forEach(function (ent) {
      if (ent.collected) return;
      if (ent.x < cam.x - 80 || ent.x > cam.x + viewW + 80 || ent.y < cam.y - 80 || ent.y > cam.y + viewH + 80) return;
      const bobY = Math.sin(time * 2.2 + ent.phase) * 4;
      ctx.save();
      ctx.translate(ent.x, ent.y + bobY);

      const itemDef = MJData.ITEMS_BY_ID[ent.itemId];
      const revealed = ent.sonarTimer > 0;

      if(ent.kind==='part') {
        ctx.shadowColor='#22d3ee';ctx.shadowBlur=15+8*Math.sin(time*4);ctx.fillStyle='#153b4e';ctx.strokeStyle='#facc15';ctx.lineWidth=3;
        ctx.fillRect(-20,-17,40,34);ctx.strokeRect(-20,-17,40,34);ctx.fillStyle='#facc15';ctx.font='bold 22px sans-serif';ctx.textAlign='center';ctx.fillText('◆',0,8);ctx.shadowBlur=0;
        if(ent.partId==='warp'){ctx.strokeStyle='#c084fc';ctx.shadowColor='#c084fc';ctx.shadowBlur=18;ctx.beginPath();ctx.arc(0,0,30+Math.sin(time*4)*3,0,Math.PI*2);ctx.stroke();ctx.shadowBlur=0;}drawSonarTag(ctx,0,-38,ent.partId==='warp'?'67折跃回城核心':'核心配件箱','#fde68a');
      } else if (ent.kind === 'item' && itemDef) {
        const rar = MJData.RARITY[itemDef.rarity];
        if (itemDef.rarity >= 3) {
          const glowR = ent.radius + 12 + Math.sin(time * 4 + ent.phase) * 3;
          const g = ctx.createRadialGradient(0, 0, 4, 0, 0, glowR);
          g.addColorStop(0, itemDef.rarity === 5 ? 'rgba(250, 204, 21, 0.55)' : 'rgba(192, 132, 252, 0.35)');
          g.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, glowR, 0, Math.PI * 2);
          ctx.fill();
        }
        drawItemIcon(ctx, ent.itemId, ent.radius * 1.15, time + ent.phase);
        if (itemDef.rarity === 5 || revealed) {
          ctx.fillStyle = rar.color;
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(itemDef.isGunmu ? '滚木' : rar.stars + ' ' + itemDef.name, 0, -ent.radius - 10);
        }
      } else if (ent.kind === 'mystery_bag') {
        drawMysteryBag(ctx, ent.radius * 1.15, time + ent.phase, revealed ? itemDef : null);
        if (revealed && itemDef) {
          const isG = !!itemDef.isGunmu;
          const tag = isG ? '滚木' : (MJData.RARITY[itemDef.rarity].stars + ' ' + itemDef.name);
          drawSonarTag(ctx, 0, -ent.radius - 14, tag, isG ? '#f87171' : MJData.RARITY[itemDef.rarity].color);
        }
      } else if (ent.kind === 'fake_shiny') {
        drawFakeShiny(ctx, ent.radius * 1.2, time + ent.phase);
        if (revealed && itemDef) {
          const isG = !!itemDef.isGunmu;
          const tag = isG ? '滚木' : ('✨ 真宝物：' + itemDef.name);
          drawSonarTag(ctx, 0, -ent.radius - 14, tag, isG ? '#f87171' : '#facc15');
        }
      }

      if (state.touchControlsActive && state.autoAimTarget === ent && state.claw.state === 'idle') {
        ctx.save();
        ctx.rotate(time * 2.2);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, ent.radius + 9 + Math.sin(time * 7) * 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      ctx.restore();
    });

    // 掉落补氧泡泡
    state.o2Pickups.forEach(function (orb) {
      if (orb.x < cam.x - 60 || orb.x > cam.x + viewW + 60 || orb.y < cam.y - 60 || orb.y > cam.y + viewH + 60) return;
      ctx.save();
      ctx.translate(orb.x, orb.y + Math.sin(time * 4 + orb.phase) * 4);
      const r = orb.radius || 14;
      const g = ctx.createRadialGradient(-3, -4, 2, 0, 0, r + 6);
      g.addColorStop(0, orb.isSuper ? '#fef9c3' : '#e0f2fe');
      g.addColorStop(0.55, orb.isSuper ? 'rgba(250, 204, 21, 0.85)' : 'rgba(56, 189, 248, 0.85)');
      g.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 9.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('O₂', 0, 0.5);
      ctx.restore();
    });

    // 敌怪（巡逻怪 + Boss 守关怪）
    state.enemies.forEach(function (en) {
      if (en.dead) return;
      const margin = Math.max(120, en.radius + 60);
      if (en.x < cam.x - margin || en.x > cam.x + viewW + margin || en.y < cam.y - margin || en.y > cam.y + viewH + margin) return;
      ctx.save();
      ctx.translate(en.x, en.y);
      if(en.windup>0){
        const colors={box_lunch_fish:'#fbbf24',gunmu_jelly:'#bae6fd',jellyfish:'#f0abfc',void_gunmu_wraith:'#c084fc'};
        ctx.strokeStyle=colors[en.type]||'#ff5555';ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=3;
        ctx.beginPath();ctx.arc(0,0,en.radius+8+8*(1-en.windup/en.warnDuration),0,Math.PI*2);ctx.stroke();
        if(en.type==='sausage_eel'){ctx.setLineDash([10,8]);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(en.aim)*360,Math.sin(en.aim)*360);ctx.stroke();ctx.setLineDash([]);}
        if(en.type==='lecturer_stone'){ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,110,en.aim-.4,en.aim+.4);ctx.closePath();ctx.globalAlpha=.25;ctx.fill();ctx.globalAlpha=1;ctx.stroke();}
        if(en.type==='abyss_antman_sentry'){ctx.globalAlpha=.35;ctx.beginPath();ctx.arc(en.landX-en.x,en.landY-en.y,en.radius+14,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;ctx.stroke();}
      }
      if(en.cloaked)ctx.globalAlpha=.28;
      if(en.type==='box_lunch_fish' && en.windup>0)ctx.scale(1.12,1.12);
      if(en.stun||en.recovery)ctx.translate(Math.sin(time*45)*2,0);
      drawEnemySprite(ctx, en.type, en.radius, time, {
        phase: en.phase,
        facing: en.vx >= 0 ? 1 : -1,
        hitFlash: en.hitFlash
      });

      if(en.elite){
        ctx.save();ctx.shadowBlur=16;
        ['#facc15','#c084fc'].forEach(function(c,k){ctx.strokeStyle=c;ctx.shadowColor=c;ctx.lineWidth=2;ctx.beginPath();
          for(let j=0;j<=48;j++){const a=j/48*Math.PI*2;const r=en.radius+9+k*7+Math.sin(j*2+time*18)*3;const x=Math.cos(a)*r,y=Math.sin(a)*r;if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();});
        ctx.fillStyle='#fde68a';ctx.shadowColor='#facc15';ctx.beginPath();ctx.moveTo(-10,-en.radius-22);ctx.lineTo(-13,-en.radius-35);ctx.lineTo(-5,-en.radius-29);ctx.lineTo(0,-en.radius-40);ctx.lineTo(5,-en.radius-29);ctx.lineTo(13,-en.radius-35);ctx.lineTo(10,-en.radius-22);ctx.closePath();ctx.fill();ctx.restore();
      }
      // 敌怪迷你血条
      if (en.hp < en.maxHp) {
        const bw = 38;
        const pct = Math.max(0, en.hp / en.maxHp);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(-bw / 2, -en.radius - 15, bw, 5);
        ctx.fillStyle = pct > 0.4 ? '#ef4444' : '#facc15';
        ctx.fillRect(-bw / 2, -en.radius - 15, bw * pct, 5);
      }

      if (en.speechTimer > 0 && en.type === 'lecturer_stone') {
        
      }

      // 移动端 67 鱼雷自动瞄准锁定红圈
      if (state.touchControlsActive && state.autoEnemyTarget === en) {
        ctx.save();
        ctx.rotate(-time * 3);
        ctx.strokeStyle = 'rgba(248, 113, 113, 0.9)';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, en.radius + 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      ctx.restore();
    });

    // 玩家 67 鱼雷
    state.torpedoes.forEach(function (tp) {
      ctx.save();
      ctx.translate(tp.x, tp.y);
      ctx.rotate(tp.angle);
      // 尾焰
      ctx.fillStyle = tp.tier >= 4 ? '#c084fc' : '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(-14, -4);
      ctx.lineTo(-24 - Math.random() * 7, 0);
      ctx.lineTo(-14, 4);
      ctx.closePath();
      ctx.fill();
      // 弹体
      roundRectPath(ctx, -14, -6.5, 28, 13, 6.5);
      const tg = ctx.createLinearGradient(-14, -6, 14, 6);
      if (tp.tier >= 5) {
        tg.addColorStop(0, '#facc15');
        tg.addColorStop(0.5, '#ef4444');
        tg.addColorStop(1, '#fef08a');
      } else if (tp.tier >= 3) {
        tg.addColorStop(0, '#dc2626');
        tg.addColorStop(1, '#fb923c');
      } else {
        tg.addColorStop(0, '#b91c1c');
        tg.addColorStop(1, '#f87171');
      }
      ctx.fillStyle = tg;
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      // 醒目 67 弹体标识
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('67', 0, 0.5);
      ctx.restore();
    });

    // 敌方 / Boss 弹幕
    state.enemyProjectiles.forEach(function (pr) {
      ctx.save();
      ctx.translate(pr.x, pr.y);
      if(pr.friendly){ctx.strokeStyle='#facc15';ctx.lineWidth=3;ctx.fillStyle='#67e8f9';ctx.shadowColor='#38bdf8';ctx.shadowBlur=14;ctx.beginPath();ctx.arc(0,0,9,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();const a=Math.atan2(pr.vy,pr.vx);ctx.moveTo(0,0);ctx.lineTo(-Math.cos(a)*28,-Math.sin(a)*28);ctx.stroke();} else if (['soup','static','arc','rule','needle','void'].includes(pr.kind)) {
        ctx.rotate(Math.atan2(pr.vy,pr.vx));ctx.fillStyle=pr.color;ctx.strokeStyle='#ffffff';ctx.lineWidth=1.5;
        ctx.beginPath();ctx.ellipse(0,0,pr.kind==='needle'?17:9,pr.kind==='needle'?3:8,0,0,Math.PI*2);ctx.fill();ctx.stroke();
        ctx.beginPath();ctx.moveTo(-12,-5);ctx.lineTo(-20,0);ctx.lineTo(-12,5);ctx.stroke();
        if(pr.kind==='static'||pr.kind==='void'){ctx.beginPath();ctx.arc(0,0,13+Math.sin(time*12)*2,0,Math.PI*2);ctx.stroke();}
        ctx.fillStyle='#fff9';ctx.beginPath();ctx.arc(2,-3,3,0,Math.PI*2);ctx.fill();
      } else if (pr.kind === 'shoe') {
        // 孙笑川臭鞋弹幕
        ctx.rotate(time * 9 + (pr.spin || 0));
        roundRectPath(ctx, -12, -6, 24, 12, 4);
        ctx.fillStyle = '#78350f';
        ctx.fill();
        ctx.strokeStyle = '#a3e635';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(-10, 3, 20, 3);
        ctx.fillStyle = '#bef264';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('臭鞋', 0, -8);
      } else if (pr.kind === 'petal') {
        // 东洋雪莲冰晶花瓣
        ctx.rotate(pr.angle || time * 5);
        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.quadraticCurveTo(0, -8, -10, 0);
        ctx.quadraticCurveTo(0, 8, 12, 0);
        ctx.fillStyle = '#bae6fd';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.3;
        ctx.stroke();
      } else if (pr.kind === 'shuriken') {
        // 东洋雪莲十字飞镖
        ctx.rotate(time * 14);
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.4;
        for (let k = 0; k < 4; k++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(0, 0); ctx.lineTo(4, -4); ctx.lineTo(14, 0); ctx.lineTo(4, 4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      } else if (pr.kind === 'snap_orb') {
        // 灭建国紫金响指能量弹
        const g = ctx.createRadialGradient(0, 0, 2, 0, 0, pr.radius + 5);
        g.addColorStop(0, '#fef08a');
        g.addColorStop(0.5, '#a855f7');
        g.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, pr.radius + 5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = pr.color || '#f87171';
        ctx.beginPath();
        ctx.arc(0, 0, pr.radius || 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      ctx.restore();
    });

    // 声呐扩散波纹
    state.sonarWaves.forEach(function (w) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(34, 211, 238, ' + (w.alpha * 0.85) + ')';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w.x, w.y, Math.max(0, w.radius - 14), 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(103, 232, 249, ' + (w.alpha * 0.35) + ')';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    });

    if(global.MJStory) MJStory.draw(ctx,state);
    // 机械抓钩
    drawClaw(ctx, state.player, state.claw, time);

    // 玩家潜水器（含低耐久裂纹与漏氧表现 + 罕舰光环）
    if(state.parryWindow>0 || state.warpCharge>0){
      ctx.save();ctx.translate(state.player.x,state.player.y);ctx.shadowBlur=22;
      if(state.parryWindow>0){ctx.rotate(state.player.aimAngle+(.32-state.parryWindow)*9);['#fff7cc','#facc15'].forEach(function(c,k){ctx.strokeStyle=c;ctx.shadowColor=c;ctx.lineWidth=7-k*3;ctx.beginPath();ctx.arc(0,0,65+k*10,-2.5,2.5);ctx.stroke();});}
      if(state.warpCharge>0){const t=1-state.warpCharge/1.1;ctx.strokeStyle='#67e8f9';ctx.shadowColor='#38bdf8';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,45+t*50,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#fde68a';ctx.beginPath();ctx.arc(0,0,52,-Math.PI/2,-Math.PI/2+t*Math.PI*2);ctx.stroke();}
      ctx.restore();
    }
    drawSubmarine(ctx, state.player, state.depthMeters, time, state.hullLeakLevel, !!(state.activeRelics && state.activeRelics.hanjian));

    // 粒子
    state.particles.forEach(function (p) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      if (p.kind === 'bubble') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.strokeStyle = p.color || 'rgba(224, 242, 254, 0.85)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = 'rgba(186, 230, 253, 0.25)';
        ctx.fill();
      } else if (p.kind === 'ring') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.strokeStyle = p.color || '#fb923c';
        ctx.lineWidth = 3;
        ctx.stroke();
      } else if (p.kind === 'confetti') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot || 0);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size, -p.size * 0.45, p.size * 2, p.size * 0.9);
      } else {
        ctx.fillStyle = p.color || '#38bdf8';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // 世界浮动文字
    state.floatingTexts.forEach(function (ft) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, ft.alpha));
      ctx.font = (ft.bold ? 'bold ' : '') + (ft.size || 15) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(2, 6, 23, 0.85)';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color || '#ffffff';
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    });
  }

  function drawLandmark(ctx, lm, y, time) {
    ctx.save();
    ctx.translate(lm.x, y);
    ctx.globalAlpha = 0.55;

    if (lm.type === 'shipwreck') {
      ctx.rotate(-0.14);
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-120, 0); ctx.lineTo(130, -10); ctx.lineTo(95, 42); ctx.lineTo(-95, 42);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#334155';
      ctx.fillRect(-50, -34, 66, 32);
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('67号沉船', 0, 20);
    } else if (lm.type === 'containers') {
      const colors = ['#b45309', '#0369a1', '#991b1b'];
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = colors[i];
        roundRectPath(ctx, -70 + i * 48, -10 - (i % 2) * 26, 46, 26, 3);
        ctx.fill();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    } else if (lm.type === 'coral_canyon') {
      for (let i = -2; i <= 2; i++) {
        ctx.strokeStyle = i % 2 === 0 ? '#67e8f9' : '#f472b6';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(i * 42, 48);
        ctx.quadraticCurveTo(i * 46 + Math.sin(time + i) * 6, -15, i * 38, -48 - Math.abs(i) * 8);
        ctx.stroke();
      }
    } else if (lm.type === 'stone_ruins') {
      for (let i = -1; i <= 1; i++) {
        roundRectPath(ctx, i * 62 - 18, -50, 36, 95, 5);
        ctx.fillStyle = '#334155';
        ctx.fill();
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
    } else if (lm.type === 'leviathan_bones') {
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
      ctx.lineWidth = 6;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.arc(i * 34, 10, 48 - Math.abs(i) * 4, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      }
    }

    ctx.globalAlpha = 0.85;
    ctx.fillStyle = lm.color || '#bae6fd';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('◆ ' + lm.name, 0, -64);
    ctx.restore();
  }

  function drawBubbleVent(ctx, vent, time) {
    ctx.save();
    ctx.translate(vent.x, vent.y);

    // 喷口岩石底座
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = vent.active ? '#38bdf8' : '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-26, 14);
    ctx.lineTo(-14, -12);
    ctx.lineTo(14, -12);
    ctx.lineTo(26, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (vent.active) {
      // 上升换气泡泡柱
      const colH = 140;
      const g = ctx.createLinearGradient(0, -10, 0, -colH);
      g.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
      g.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(-18, -colH, 36, colH - 8);

      for (let i = 0; i < 6; i++) {
        const py = -12 - ((time * 95 + i * 24) % colH);
        const px = Math.sin(time * 5 + i * 2) * 10;
        ctx.beginPath();
        ctx.arc(px, py, 3.5 + (i % 3), 0, Math.PI * 2);
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      drawSonarTag(ctx, 0, -colH - 12, '🫧 换气泡泡泉 (+O₂)', '#67e8f9');
    } else {
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('气泡泉蓄气中...', 0, -20);
    }

    ctx.restore();
  }

  function drawBossPortal(ctx, portal, time, isNear) {
    ctx.save();
    ctx.translate(portal.x, portal.y);
    const pulse = 1 + Math.sin(time * 4) * 0.08;
    const r = 56 * pulse;

    const g = ctx.createRadialGradient(0, 0, 8, 0, 0, r + 24);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
    g.addColorStop(0.35, portal.color || '#a855f7');
    g.addColorStop(0.75, 'rgba(88, 28, 135, 0.45)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r + 24, 0, Math.PI * 2);
    ctx.fill();

    // 旋涡光环
    ctx.save();
    ctx.rotate(time * 2.2);
    ctx.strokeStyle = portal.accent || '#facc15';
    ctx.lineWidth = isNear ? 4 : 2.8;
    ctx.setLineDash([16, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(-time * 4.4);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 中心 Boss 缩略头像
    const rec = portal.bossId ? assetImages[portal.bossId] : null;
    if (isImgReady(rec)) {
      const def = global.MJData.BOSSES_BY_ID[portal.bossId];
      const crop = (def && def.crop) || { x: 0, y: 0, w: 1, h: 1 };
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(
        rec.img,
        rec.img.naturalWidth * crop.x,
        rec.img.naturalHeight * crop.y,
        rec.img.naturalWidth * crop.w,
        rec.img.naturalHeight * crop.h,
        -24, -24, 48, 48
      );
      ctx.restore();
    }

    drawSonarTag(ctx, 0, -r - 18, '🌀 ' + portal.name, isNear ? '#fef08a' : '#e9d5ff');
    ctx.restore();
  }

  function drawSonarTag(ctx, x, y, text, color) {
    ctx.save();
    ctx.font = 'bold 11px sans-serif';
    const w = ctx.measureText(text).width + 14;
    roundRectPath(ctx, x - w / 2, y - 10, w, 19, 6);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawSupplyBoat(ctx, bx, surfaceY, time, atDock, touchMode) {
    const bob = Math.sin(time * 2.1) * 4;
    ctx.save();
    ctx.translate(bx, surfaceY + bob);

    ctx.save();
    const dockGrad = ctx.createRadialGradient(0, 48, 10, 0, 48, 170);
    dockGrad.addColorStop(0, atDock ? 'rgba(74, 222, 128, 0.34)' : 'rgba(56, 189, 248, 0.22)');
    dockGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = dockGrad;
    ctx.beginPath();
    ctx.arc(0, 48, 170, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(-112, -4); ctx.lineTo(118, -4); ctx.lineTo(96, 26); ctx.lineTo(-92, 26);
    ctx.closePath();
    ctx.fillStyle = '#1e293b';
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-94, 15, 190, 9);

    roundRectPath(ctx, -64, -44, 92, 40, 6);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.stroke();

    roundRectPath(ctx, -50, -34, 64, 16, 4);
    ctx.fillStyle = '#0ea5e9';
    ctx.fill();

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(48, -4); ctx.lineTo(74, -52); ctx.lineTo(106, -34);
    ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('67 补给船', -16, -54);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('67', -66, 12);

    ctx.fillStyle = atDock ? '#4ade80' : '#bae6fd';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(
      atDock ? (touchMode ? '✓ 已停靠：满修满氧结算 · 点击商店升级' : '✓ 已停靠：满修满氧结算 · 按 E 开商店') : '▲ 靠近此处满修补氧结算',
      0,
      56
    );
    ctx.restore();
  }

  function drawSurfaceWaves(ctx, startX, endX, surfaceY, time) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(startX, surfaceY + 40);
    for (let x = startX; x <= endX; x += 28) {
      const y = surfaceY + Math.sin(x * 0.02 + time * 2.5) * 5 + Math.cos(x * 0.011 - time * 1.6) * 3;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(endX, surfaceY + 40);
    ctx.closePath();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.fill();

    ctx.beginPath();
    for (let x = startX; x <= endX; x += 28) {
      const y = surfaceY + Math.sin(x * 0.02 + time * 2.5) * 5 + Math.cos(x * 0.011 - time * 1.6) * 3;
      if (x === startX) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }

  function drawSubmarine(ctx, p, depthMeters, time, hullLeakLevel, hasHanjian) {
    ctx.save();
    ctx.translate(p.x, p.y);

    // 装备【罕舰】外星战舰光环加成特效
    if (hasHanjian) {
      ctx.save();
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -time * 28;
      ctx.beginPath();
      ctx.ellipse(0, 2, 38, 24, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // 探照灯体积光束
    const lightAlpha = Math.min(0.42, 0.1 + depthMeters / 1600);
    ctx.save();
    ctx.rotate(p.aimAngle);
    const beamGrad = ctx.createRadialGradient(22, 0, 6, 165, 0, 210);
    beamGrad.addColorStop(0, 'rgba(254, 249, 195, ' + lightAlpha + ')');
    beamGrad.addColorStop(1, 'rgba(254, 249, 195, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(16, -6); ctx.lineTo(240, -76); ctx.lineTo(240, 76); ctx.lineTo(16, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    if (p.invuln > 0 && Math.floor(time * 18) % 2 === 0) {
      ctx.globalAlpha = 0.55;
    }

    const facing = p.facing >= 0 ? 1 : -1;
    const tilt = Math.max(-0.28, Math.min(0.28, p.vy * 0.0014 * facing));
    ctx.scale(facing, 1);
    ctx.rotate(tilt);

    if (p.boosting) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.78)';
      ctx.beginPath();
      ctx.moveTo(-30, -7);
      ctx.lineTo(-52 - Math.random() * 14, 0);
      ctx.lineTo(-30, 7);
      ctx.closePath();
      ctx.fill();
    }

    const propH = 11 + Math.sin(time * (p.boosting ? 45 : 22)) * 4;
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-34, -propH, 6, propH * 2);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(-30, -5, 7, 10);

    ctx.fillStyle = hasHanjian ? '#a855f7' : '#f59e0b';
    roundRectPath(ctx, -10, -24, 16, 10, 4);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-2, -24); ctx.lineTo(-2, -31);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-2, -32, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();

    // 潜艇主体
    ctx.beginPath();
    ctx.ellipse(0, 0, 29, 18, 0, 0, Math.PI * 2);
    const bodyGrad = ctx.createLinearGradient(0, -18, 0, 18);
    if (hasHanjian) {
      bodyGrad.addColorStop(0, '#e9d5ff');
      bodyGrad.addColorStop(0.5, '#9333ea');
      bodyGrad.addColorStop(1, '#3b0764');
    } else {
      bodyGrad.addColorStop(0, '#fde047');
      bodyGrad.addColorStop(0.55, '#f59e0b');
      bodyGrad.addColorStop(1, '#b45309');
    }
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.strokeStyle = hullLeakLevel === 2 ? '#f87171' : '#fef08a';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 底部 67 鱼雷发射管
    roundRectPath(ctx, 2, 12, 18, 6, 2.5);
    ctx.fillStyle = '#dc2626';
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1;
    ctx.stroke();

    // 船壳破损裂纹（低耐久漏氧可视化）
    if (hullLeakLevel >= 1) {
      ctx.strokeStyle = hullLeakLevel === 2 ? '#ef4444' : '#0f172a';
      ctx.lineWidth = hullLeakLevel === 2 ? 2.2 : 1.6;
      ctx.beginPath();
      ctx.moveTo(-14, -8); ctx.lineTo(-6, -2); ctx.lineTo(-10, 5);
      if (hullLeakLevel === 2) {
        ctx.moveTo(-6, -2); ctx.lineTo(1, 3);
        ctx.moveTo(-20, 2); ctx.lineTo(-13, 8);
      }
      ctx.stroke();
    }

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-20, 4, 22, 5);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MJ', -8, -3);


    ctx.beginPath();
    ctx.arc(13, -1, 12, 0, Math.PI * 2);
    const glassGrad = ctx.createRadialGradient(16, -5, 2, 13, -1, 13);
    glassGrad.addColorStop(0, '#e0f2fe');
    glassGrad.addColorStop(0.6, '#0284c7');
    glassGrad.addColorStop(1, '#0c4a6e');
    ctx.fillStyle = glassGrad;
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(13, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(10, -3, 8, 3);
    if(global.MJStory) MJStory.portrait(ctx,'pilot_rocket',1,-13,24,24,true);

    if (p.cargoCount > 0) {
      roundRectPath(ctx, -18, 14, 18, 9, 3);
      ctx.fillStyle = '#334155';
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 8px sans-serif';
      ctx.fillText(String(p.cargoCount), -9, 21);
    }

    ctx.restore();
  }

  function drawClaw(ctx, p, claw, time) {
    if (claw.state === 'idle') return;
    ctx.save();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y + 4);
    ctx.lineTo(claw.x, claw.y);
    ctx.stroke();

    ctx.translate(claw.x, claw.y);
    ctx.rotate(claw.angle);

    if (claw.caught) {
      ctx.save();
      ctx.rotate(-claw.angle);
      if (claw.caught.kind === 'item') {
        drawItemIcon(ctx, claw.caught.itemId, claw.caught.radius * 1.15, time);
      } else if (claw.caught.kind === 'mystery_bag') {
        drawMysteryBag(ctx, claw.caught.radius * 1.15, time, null);
      } else {
        drawFakeShiny(ctx, claw.caught.radius * 1.2, time);
      }
      ctx.restore();
    }

    const openAngle = claw.caught ? 0.25 : 0.62;
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(-openAngle) * 14, Math.sin(-openAngle) * 14);
    ctx.lineTo(Math.cos(-openAngle * 0.25) * 20, Math.sin(-openAngle * 0.25) * 12);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(openAngle) * 14, Math.sin(openAngle) * 14);
    ctx.lineTo(Math.cos(openAngle * 0.25) * 20, Math.sin(openAngle * 0.25) * 12);
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHudGuides(ctx, state, width, height) {
    const WORLD = global.MJData.WORLD;
    const cam = state.camera;
    const zoom = (cam && cam.zoom) ? cam.zoom : 1;
    const topSafe = state.touchControlsActive ? 124 : 82;
    const bottomSafe = state.touchControlsActive ? 190 : 54;

    const lowO2 = state.oxygen / state.maxOxygen < 0.35;
    const lowHp = state.hp / state.maxHp < 0.35;
    const fullCargo = state.cargo.length >= state.cargoMax;
    if ((lowO2 || lowHp || fullCargo) && state.depthMeters > 26) {
      const targetScreenX = (WORLD.boatX - cam.x) * zoom;
      const targetScreenY = (WORLD.surfaceY - cam.y) * zoom;
      const angle = Math.atan2(targetScreenY - height / 2, targetScreenX - width / 2);
      const padX = Math.min(82, width * 0.22);
      const gx = Math.max(padX, Math.min(width - padX, width / 2 + Math.cos(angle) * (width * 0.36)));
      const gy = Math.max(topSafe, Math.min(height - bottomSafe, height / 2 + Math.sin(angle) * (height * 0.34)));

      ctx.save();
      ctx.translate(gx, gy);
      const label = lowO2 ? '▲ 氧气告急！回 67 船' : (lowHp ? '▲ 船体严重破损！回船修补' : '▲ 货舱已满！回船结算');
      const col = (lowO2 || lowHp) ? '#f87171' : '#4ade80';
      drawSonarTag(ctx, 0, 0, label, col);
      ctx.restore();
    }

    state.entities.forEach(function (ent) {
      if (ent.collected || ent.sonarTimer <= 0) return;
      const def = global.MJData.ITEMS_BY_ID[ent.itemId];
      if (!def || def.rarity < 4) return;
      const sx = (ent.x - cam.x) * zoom;
      const sy = (ent.y - cam.y) * zoom;
      if (sx >= 24 && sx <= width - 24 && sy >= 24 && sy <= height - 24) return;
      const ang = Math.atan2(sy - height / 2, sx - width / 2);
      const rx = Math.max(36, Math.min(width - 36, width / 2 + Math.cos(ang) * (width / 2 - 42)));
      const ry = Math.max(topSafe, Math.min(height - bottomSafe, height / 2 + Math.sin(ang) * (height / 2 - 58)));
      ctx.save();
      ctx.translate(rx, ry);
      ctx.fillStyle = def.rarity === 5 ? '#facc15' : '#fb923c';
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(def.rarity === 5 ? '5★传说' : '4★秘宝', 0, -11);
      ctx.restore();
    });
  }

  // 渲染声呐迷你地图
  function renderMinimap(mctx, state, mw, mh) {
    if (!mctx) return;
    const MJData = global.MJData;
    const WORLD = MJData.WORLD;
    const time = state.time;

    mctx.clearRect(0, 0, mw, mh);

    if (state.mode === 'boss_arena' && state.bossArena) {
      const arena = state.bossArena;
      mctx.fillStyle = '#120829';
      mctx.fillRect(0, 0, mw, mh);
      mctx.strokeStyle = 'rgba(192, 132, 252, 0.45)';
      mctx.lineWidth = 1.5;
      mctx.strokeRect(2, 2, mw - 4, mh - 4);

      const sx = function (wx) { return 4 + (wx / arena.width) * (mw - 8); };
      const sy = function (wy) { return 4 + (wy / arena.height) * (mh - 8); };

      // 补氧泡泡
      mctx.fillStyle = '#38bdf8';
      state.o2Pickups.forEach(function (o) {
        mctx.beginPath(); mctx.arc(sx(o.x), sy(o.y), 2.2, 0, Math.PI * 2); mctx.fill();
      });
      // 小怪
      mctx.fillStyle = '#f87171';
      state.enemies.forEach(function (en) {
        if (en.dead) return;
        mctx.beginPath(); mctx.arc(sx(en.x), sy(en.y), 2.6, 0, Math.PI * 2); mctx.fill();
      });
      // Boss
      if (arena.boss && arena.boss.hp > 0) {
        mctx.fillStyle = '#e879f9';
        mctx.beginPath(); mctx.arc(sx(arena.boss.x), sy(arena.boss.y), 5.2, 0, Math.PI * 2); mctx.fill();
        mctx.strokeStyle = '#facc15';
        mctx.lineWidth = 1.4;
        mctx.stroke();
      }
      // 玩家
      mctx.fillStyle = '#facc15';
      mctx.beginPath(); mctx.arc(sx(state.player.x), sy(state.player.y), 3.4, 0, Math.PI * 2); mctx.fill();
      return;
    }

    // 主海域模式：4200px × 6240px 全图声呐
    const bg = mctx.createLinearGradient(0, 0, 0, mh);
    bg.addColorStop(0, '#0a3354');
    bg.addColorStop(0.25, '#082547');
    bg.addColorStop(0.58, '#071738');
    bg.addColorStop(1, '#020617');
    mctx.fillStyle = bg;
    mctx.fillRect(0, 0, mw, mh);

    const mapX = function (wx) { return ((wx + WORLD.halfW) / WORLD.width) * mw; };
    const mapY = function (wy) { return (Math.max(0, Math.min(WORLD.maxY, wy)) / WORLD.maxY) * mh; };

    // 3 条深度分层线（300m, 750m）
    mctx.strokeStyle = 'rgba(125, 211, 252, 0.35)';
    mctx.lineWidth = 1;
    mctx.setLineDash([3, 3]);
    [300, 750].forEach(function (dm) {
      const ly = mapY(dm * WORLD.pxPerMeter);
      mctx.beginPath(); mctx.moveTo(0, ly); mctx.lineTo(mw, ly); mctx.stroke();
    });
    mctx.setLineDash([]);

    // 活跃 3x3 区块高亮框
    if (state.chunkStats && state.chunkStats.currentChunk) {
      const cc = state.chunkStats.currentChunk;
      const minCx = Math.max(0, cc.cx - 1);
      const maxCx = Math.min(WORLD.chunkCols - 1, cc.cx + 1);
      const minCy = Math.max(0, cc.cy - 1);
      const maxCy = Math.min(WORLD.chunkRows - 1, cc.cy + 1);
      const rx = (minCx / WORLD.chunkCols) * mw;
      const ry = ((minCy * WORLD.chunkH) / WORLD.maxY) * mh;
      const rw = ((maxCx - minCx + 1) / WORLD.chunkCols) * mw;
      const rh = (((maxCy - minCy + 1) * WORLD.chunkH) / WORLD.maxY) * mh;
      mctx.fillStyle = 'rgba(56, 189, 248, 0.12)';
      mctx.fillRect(rx, ry, rw, rh);
      mctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      mctx.lineWidth = 1;
      mctx.strokeRect(rx, ry, rw, rh);
    }

    // 换气泡泡泉（青点）
    state.vents.forEach(function (v) {
      mctx.fillStyle = v.active ? '#67e8f9' : 'rgba(103, 232, 249, 0.35)';
      mctx.beginPath(); mctx.arc(mapX(v.x), mapY(v.y), 1.8, 0, Math.PI * 2); mctx.fill();
    });

    // 声呐扫描出的高星物资（金点）
    state.entities.forEach(function (ent) {
      if (ent.collected || ent.sonarTimer <= 0) return;
      const def = MJData.ITEMS_BY_ID[ent.itemId];
      if (!def || def.rarity < 4) return;
      mctx.fillStyle = def.rarity === 5 ? '#facc15' : '#fb923c';
      mctx.beginPath(); mctx.arc(mapX(ent.x), mapY(ent.y), 2.3, 0, Math.PI * 2); mctx.fill();
    });

    // 活跃区块小怪（红点）
    mctx.fillStyle = '#f87171';
    state.enemies.forEach(function (en) {
      if (en.dead) return;
      mctx.beginPath(); mctx.arc(mapX(en.x), mapY(en.y), 2.0, 0, Math.PI * 2); mctx.fill();
    });

    // 3 座 Boss 传送门（紫色旋涡脉冲标记）
    const curZone = MJData.getZoneByDepth(state.depthMeters);
    MJData.BOSS_PORTALS.forEach(function (pt) {
      const px = mapX(pt.x);
      const py = mapY(pt.y);
      const isCurLayer = curZone && curZone.layer === pt.layer;
      const pulseR = (isCurLayer ? 4.4 : 3.2) + Math.sin(time * 5 + pt.layer) * 0.9;
      mctx.beginPath();
      mctx.arc(px, py, pulseR, 0, Math.PI * 2);
      mctx.strokeStyle = isCurLayer ? '#f0abfc' : 'rgba(192, 132, 252, 0.65)';
      mctx.lineWidth = isCurLayer ? 1.8 : 1.1;
      mctx.stroke();
      mctx.fillStyle = '#a855f7';
      mctx.beginPath();
      mctx.arc(px, py, 2.2, 0, Math.PI * 2);
      mctx.fill();
    });

    // 67 补给船方向标（顶部中央绿色三角）
    const bx = mapX(WORLD.boatX);
    mctx.fillStyle = '#4ade80';
    mctx.beginPath();
    mctx.moveTo(bx, 2);
    mctx.lineTo(bx - 5, 8);
    mctx.lineTo(bx + 5, 8);
    mctx.closePath();
    mctx.fill();

    // 玩家位置（亮黄白点 + 光圈）
    const plx = mapX(state.player.x);
    const ply = mapY(state.player.y);
    mctx.beginPath();
    mctx.arc(plx, ply, 5.2, 0, Math.PI * 2);
    mctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
    mctx.fill();
    mctx.beginPath();
    mctx.arc(plx, ply, 2.8, 0, Math.PI * 2);
    mctx.fillStyle = '#fef08a';
    mctx.fill();
    mctx.strokeStyle = '#ffffff';
    mctx.lineWidth = 1;
    mctx.stroke();
  }

  initAssets();

  global.MJRender = {
    assetImages: assetImages,
    optionalImages: optionalImages,
    registerOptionalAsset: registerOptionalAsset,
    drawItemIcon: drawItemIcon,
    drawRelicIcon: drawRelicIcon,
    drawHanjianBattleship: drawHanjianBattleship,
    drawInfinityGauntlet: drawInfinityGauntlet,
    drawEnemySprite: drawEnemySprite,
    drawMysteryBag: drawMysteryBag,
    drawFakeShiny: drawFakeShiny,
    renderGame: renderGame,
    renderMinimap: renderMinimap
  };
})(window);
