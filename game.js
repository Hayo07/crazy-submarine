/* MJ 宇宙海底自由打捞 v2.2 — 区块流式加载、精确氧气卡点、67鱼雷战斗、漏氧联动、三大Boss副本与典藏藏品 */
(function (global) {
  'use strict';

  const MJData = global.MJData;
  const MJAudio = global.MJAudio;
  const MJRender = global.MJRender;
  const WORLD = MJData.WORLD;

  const SAVE_KEY = 'mj_ocean_salvage_save_v1';

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const minimapCanvas = document.getElementById('minimapCanvas');
  const minimapCtx = minimapCanvas ? minimapCanvas.getContext('2d') : null;

  // DOM 缓存
  const dom = {
    zoneBadge: document.getElementById('zoneBadge'),
    depthReadout: document.getElementById('depthReadout'),
    hpText: document.getElementById('hpText'),
    hpFill: document.getElementById('hpFill'),
    o2Text: document.getElementById('o2Text'),
    o2Fill: document.getElementById('o2Fill'),
    cargoText: document.getElementById('cargoText'),
    cargoFill: document.getElementById('cargoFill'),
    weightText: document.getElementById('weightText'),
    leakBadge: document.getElementById('leakBadge'),
    torpedoPill: document.getElementById('torpedoPill'),
    sonarPill: document.getElementById('sonarPill'),
    pressureWarn: document.getElementById('pressureWarn'),
    coinText: document.getElementById('coinText'),
    gunmuChip: document.getElementById('gunmuChip'),
    dockBar: document.getElementById('dockBar'),
    portalPromptBar: document.getElementById('portalPromptBar'),
    portalPromptText: document.getElementById('portalPromptText'),
    btnEnterPortal: document.getElementById('btnEnterPortal'),
    bossHudBar: document.getElementById('bossHudBar'),
    bossGuardRow: document.getElementById('bossGuardRow'),
    bossGuardText: document.getElementById('bossGuardText'),
    bossFightRow: document.getElementById('bossFightRow'),
    bossAvatarWrap: document.getElementById('bossAvatarWrap'),
    bossAvatarImg: document.getElementById('bossAvatarImg'),
    bossNameTitle: document.getElementById('bossNameTitle'),
    bossPhaseTag: document.getElementById('bossPhaseTag'),
    bossHpText: document.getElementById('bossHpText'),
    bossHpFill: document.getElementById('bossHpFill'),
    bossVictoryRow: document.getElementById('bossVictoryRow'),
    bossVictoryText: document.getElementById('bossVictoryText'),
    btnBossRetreat: document.getElementById('btnBossRetreat'),
    btnBossRetreat2: document.getElementById('btnBossRetreat2'),
    btnBossExitVictory: document.getElementById('btnBossExitVictory'),
    minimapTitle: document.getElementById('minimapTitle'),
    minimapChunkText: document.getElementById('minimapChunkText'),
    danmakuLayer: document.getElementById('danmakuLayer'),
    toastLayer: document.getElementById('toastLayer'),
    legendaryBanner: document.getElementById('legendaryBanner'),
    legendaryTitle: document.getElementById('legendaryTitle'),
    legendarySub: document.getElementById('legendarySub'),
    relicBanner: document.getElementById('relicBanner'),
    relicBannerMedia: document.getElementById('relicBannerMedia'),
    relicBannerTitle: document.getElementById('relicBannerTitle'),
    relicBannerQuote: document.getElementById('relicBannerQuote'),
    relicBannerEffect: document.getElementById('relicBannerEffect'),
    relicBannerLink: document.getElementById('relicBannerLink'),
    btnCloseRelicBanner: document.getElementById('btnCloseRelicBanner'),
    startOverlay: document.getElementById('startOverlay'),
    shopModal: document.getElementById('shopModal'),
    shopCoins: document.getElementById('shopCoins'),
    shopGrid: document.getElementById('shopGrid'),
    codexModal: document.getElementById('codexModal'),
    codexTabs: document.getElementById('codexTabs'),
    codexItemsSection: document.getElementById('codexItemsSection'),
    codexRelicsSection: document.getElementById('codexRelicsSection'),
    codexEnemiesSection: document.getElementById('codexEnemiesSection'),
    codexProgress: document.getElementById('codexProgress'),
    codexGunmuTotal: document.getElementById('codexGunmuTotal'),
    codexMaxDepth: document.getElementById('codexMaxDepth'),
    codexGrid: document.getElementById('codexGrid'),
    codexFilters: document.getElementById('codexFilters'),
    relicBonusBanner: document.getElementById('relicBonusBanner'),
    relicsGrid: document.getElementById('relicsGrid'),
    bossCodexGrid: document.getElementById('bossCodexGrid'),
    enemyCodexGrid: document.getElementById('enemyCodexGrid'),
    resetModal: document.getElementById('resetModal'),
    btnStartGame: document.getElementById('btnStartGame'),
    btnShop: document.getElementById('btnShop'),
    btnDockShop: document.getElementById('btnDockShop'),
    btnCodex: document.getElementById('btnCodex'),
    btnDockCodex: document.getElementById('btnDockCodex'),
    btnDanmaku: document.getElementById('btnDanmaku'),
    btnMute: document.getElementById('btnMute'),
    btnTouchToggle: document.getElementById('btnTouchToggle'),
    btnMoreMenu: document.getElementById('btnMoreMenu'),
    moreMenuPanel: document.getElementById('moreMenuPanel'),
    btnReset: document.getElementById('btnReset'),
    btnConfirmReset: document.getElementById('btnConfirmReset'),
    touchControls: document.getElementById('touchControls'),
    joystickZone: document.getElementById('joystickZone'),
    joystickBase: document.getElementById('joystickBase'),
    joystickKnob: document.getElementById('joystickKnob'),
    btnTouchClaw: document.getElementById('btnTouchClaw'),
    btnTouchTorpedo: document.getElementById('btnTouchTorpedo'),
    torpedoCdMask: document.getElementById('torpedoCdMask'),
    torpedoCdText: document.getElementById('torpedoCdText'),
    btnTouchBoost: document.getElementById('btnTouchBoost'),
    btnTouchSonar: document.getElementById('btnTouchSonar'),
    sonarCdMask: document.getElementById('sonarCdMask'),
    sonarCdText: document.getElementById('sonarCdText')
  };

  function createDefaultSave() {
    return {
      schemaVersion: 25, warpInstalled: false,
      storyFlags: {}, endingsUnlocked: [], easterEggStats: {charlie:0,ant:0,beer:0,stone:0},
      coins: 0,
      totalEarned: 0,
      upgrades: {
        oxygen: 0,
        armor: 0,
        torpedo: 0,
        reloader: 0,
        hull: 0,
        thruster: 0,
        claw: 0,
        sonar: 0,
        luck: 0,
        cargo: 0
      },
      codex: {},
      relics: {},
      parts: { warp: 0, turbine: 0, magazine: 0, ballast: 0, reactor: 0 },
      bossCodex: {},
      enemyCodex: {},
      stats: {
        gunmuHits: 0,
        dives: 0,
        maxDepth: 0,
        emergencies: 0,
        enemiesKilled: 0,
        bossesKilled: 0
      },
      settings: {
        danmaku: true,
        muted: false,
        touchControls: 'auto'
      }
    };
  }

  // 平滑兼容旧版 v1 localStorage 存档
  function loadSave() {
    const base = createDefaultSave();
    try {
      const raw = global.localStorage.getItem(SAVE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        base.warpInstalled = parsed.warpInstalled === true;
        base.coins = Number(parsed.coins) || 0;
        base.totalEarned = Number(parsed.totalEarned) || 0;
        if (parsed.upgrades) {
          Object.keys(base.upgrades).forEach(function (k) {
            const u = MJData.UPGRADES_BY_ID[k];
            const maxL = u ? u.maxLevel : 5;
            base.upgrades[k] = Math.max(0, Math.min(maxL, Number(parsed.upgrades[k]) || 0));
          });
        }
        if(parsed.storyFlags && typeof parsed.storyFlags==='object') base.storyFlags=parsed.storyFlags;
        if(Array.isArray(parsed.endingsUnlocked)) base.endingsUnlocked=parsed.endingsUnlocked.filter(x=>['peace','kick','glove'].includes(x));
        Object.keys(base.easterEggStats).forEach(k=>{base.easterEggStats[k]=Math.max(0,Number(parsed.easterEggStats && parsed.easterEggStats[k])||0);});
        if (parsed.codex && typeof parsed.codex === 'object') base.codex = parsed.codex;
        if (parsed.relics && typeof parsed.relics === 'object') base.relics = parsed.relics;
        Object.keys(base.parts).forEach(function(k){base.parts[k]=Math.max(0,Math.floor(Number(parsed.parts && parsed.parts[k])||0));});
        if((!parsed.schemaVersion || parsed.schemaVersion<21) && base.relics.hanjian && (base.relics.xuelian_core || (parsed.bossCodex && parsed.bossCodex.boss_miejianguo))){base.relics.infinity_gauntlet=true;delete base.relics.hanjian;}
        if(base.relics.xuelian_core) {base.relics.hanjian=true; delete base.relics.xuelian_core;}
        if (parsed.bossCodex && typeof parsed.bossCodex === 'object') base.bossCodex = parsed.bossCodex;
        if (parsed.enemyCodex && typeof parsed.enemyCodex === 'object') base.enemyCodex = parsed.enemyCodex;
        if (parsed.stats && typeof parsed.stats === 'object') {
          base.stats.gunmuHits = Number(parsed.stats.gunmuHits) || 0;
          base.stats.dives = Number(parsed.stats.dives) || 0;
          base.stats.maxDepth = Number(parsed.stats.maxDepth) || 0;
          base.stats.emergencies = Number(parsed.stats.emergencies) || 0;
          base.stats.enemiesKilled = Number(parsed.stats.enemiesKilled) || 0;
          base.stats.bossesKilled = Number(parsed.stats.bossesKilled) || 0;
        }
        if (parsed.settings && typeof parsed.settings === 'object') {
          base.settings.danmaku = parsed.settings.danmaku !== false;
          base.settings.muted = !!parsed.settings.muted;
          if (parsed.settings.touchControls === 'on' || parsed.settings.touchControls === 'off' || parsed.settings.touchControls === 'auto') {
            base.settings.touchControls = parsed.settings.touchControls;
          }
        }
      }
    } catch (e) {
      // 忽略隐私模式异常
    }
    return base;
  }

  let save = loadSave();

  function persistSave() {
    try {
      global.localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch (e) {
      // ignore
    }
  }

  // 计算典藏藏品永久加成
  function getRelicBonuses() {
    const hasFilter = !!save.relics.water_filter;
    const hasCore = !!save.relics.infinity_gauntlet;
    const hasHanjian = !!save.relics.hanjian;
    return {
      hasFilter: hasFilter,
      hasCore: hasCore,
      hasHanjian: hasHanjian,
      o2DrainMult: hasFilter ? 0.85 : 1.0,
      o2RegenPerSec: hasFilter ? 0.25 : 0.0,
      torpedoCdMult: hasCore ? 0.75 : 1.0,
      torpedoDmgMult: hasHanjian ? 1.18 : 1.0,
      boostO2Mult: hasCore ? 1.0 : 1.0,
      hpMaxMult: hasHanjian ? 1.20 : 1.0,
      speedMult: hasHanjian ? 1.12 : 1.0,
      noMysteryGunmu: false,
      gunmuLatiaoMult: hasCore ? 1.8 : 1.0
    };
  }

  // 分区区块管理器（ChunkManager：固定 600x350 网格，仅激活玩家周围 5x5 区块，离开休眠并保留拾取/击杀状态）
  const chunkManager = {
    map: {},
    lastChunkKey: '',
    activeKeys: [],
    currentChunk: { cx: 3, cy: 0 }
  };

  // 游戏运行时状态
  const state = {
    started: false,
    paused: false,
    mode: 'ocean', // 'ocean' | 'boss_arena'
    time: 0,
    width: global.innerWidth,
    height: global.innerHeight,
    camera: { x: -global.innerWidth / 2, y: -140, zoom: 1 },
    touchControlsActive: false,
    autoAimTarget: null,
    autoEnemyTarget: null,
    nearPortal: null,
    activeRelics: {},
    chunkStats: { currentChunk: { cx: 3, cy: 0 }, activeKeys: [], totalGenerated: 0 },
    player: {
      x: 0,
      y: 36,
      vx: 0,
      vy: 0,
      facing: 1,
      aimAngle: 0,
      boosting: false,
      invuln: 0,
      cargoCount: 0,
      emergencyAscent: false
    },
    claw: {
      state: 'idle',
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      angle: 0,
      traveled: 0,
      maxRange: 185,
      caught: null
    },
    hp: 100,
    maxHp: 100,
    hullLeakLevel: 0, // 0 正常 | 1 轻微漏氧 (<60%, +25%) | 2 严重漏氧 (<30%, +60%)
    oxygen: 100,
    maxOxygen: 100,
    depthMeters: 0,
    safeDepth: 300,
    overPressure: false,
    atDock: true,
    wasDeep: false,
    torpedoCooldown: 0,
    parryCooldown: 0, parryWindow: 0, hitStop: 0, warpCharge: 0, warpCooldown: 0,
    sonarCooldown: 0,
    cargo: [],
    cargoMax: 6,
    entities: [],
    enemies: [],
    currents: [],
    vents: [],
    torpedoes: [],
    enemyProjectiles: [],
    o2Pickups: [],
    bgFish: [],
    particles: [],
    sonarWaves: [],
    floatingTexts: [],
    bossArena: null,
    damageFlash: 0,
    screenShake: 0,
    legendaryFlash: 0,
    legendaryBannerTimer: 0,
    codexTab: 'items',
    codexFilter: 'all',
    nextEntityId: 1
  };

  const input = {
    keys: {},
    mouseScreenX: global.innerWidth / 2 + 120,
    mouseScreenY: global.innerHeight / 2,
    mouseActive: false,
    lastTouchTime: 0,
    joy: {
      active: false,
      touchId: null,
      mouseActive: false,
      x: 0,
      y: 0,
      mag: 0,
      originX: 0,
      originY: 0,
      maxRadius: 46
    },
    touchBoost: {
      active: false,
      touchId: null,
      mouseActive: false
    }
  };

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function computeCameraZoom(w, h) {
    if (w >= 960 && h >= 580) return 1.0;
    if (h > w) {
      return Math.max(0.62, Math.min(0.92, w / 540));
    }
    return Math.max(0.68, Math.min(0.95, Math.min(w / 820, h / 500)));
  }

  function screenToWorld(sx, sy) {
    const z = state.camera.zoom || 1;
    return {
      x: state.camera.x + sx / z,
      y: state.camera.y + sy / z
    };
  }

  function isTouchDevice() {
    const coarse = !!(global.matchMedia && global.matchMedia('(pointer: coarse)').matches);
    const noHover = !!(global.matchMedia && global.matchMedia('(hover: none)').matches);
    const hasTouch = ('ontouchstart' in global) || (navigator.maxTouchPoints > 0);
    if (coarse || (hasTouch && noHover)) return true;
    if (hasTouch && (state.width <= 900 || state.height <= 520)) return true;
    return false;
  }

  function updateTouchControlsVisibility() {
    let active = false;
    if (save.settings.touchControls === 'on') active = true;
    else if (save.settings.touchControls === 'off') active = false;
    else active = isTouchDevice() || state.width <= 820;

    state.touchControlsActive = active;
    document.body.classList.toggle('touch-controls-on', active);
    if (!active) resetTouchInputs();
    if (dom.btnTouchToggle) {
      if (save.settings.touchControls === 'auto') {
        dom.btnTouchToggle.textContent = active ? '🕹️ 触控: 自动(开)' : '🕹️ 触控: 自动(关)';
      } else {
        dom.btnTouchToggle.textContent = active ? '🕹️ 触控: 开' : '🕹️ 触控: 关';
      }
    }
  }

  function resetTouchInputs() {
    input.joy.active = false;
    input.joy.touchId = null;
    input.joy.mouseActive = false;
    input.joy.x = 0;
    input.joy.y = 0;
    input.joy.mag = 0;
    if (dom.joystickBase) {
      dom.joystickBase.classList.remove('active', 'floating');
      dom.joystickBase.style.left = '';
      dom.joystickBase.style.top = '';
    }
    if (dom.joystickKnob) {
      dom.joystickKnob.style.transform = 'translate3d(0px, 0px, 0px)';
    }
    input.touchBoost.active = false;
    input.touchBoost.touchId = null;
    input.touchBoost.mouseActive = false;
    if (dom.btnTouchBoost) dom.btnTouchBoost.classList.remove('active');
  }

  function updateHullLeakLevel() {
    const ratio = state.maxHp > 0 ? (state.hp / state.maxHp) : 1;
    if (ratio < 0.30) state.hullLeakLevel = 2;
    else if (ratio < 0.60) state.hullLeakLevel = 1;
    else state.hullLeakLevel = 0;
  }

  function syncUpgradesToState(refillVitals) {
    const bonuses = getRelicBonuses();
    const prevMaxHp = state.maxHp;
    state.activeRelics = {
      water_filter: bonuses.hasFilter,
      infinity_gauntlet: bonuses.hasCore,
      hanjian: bonuses.hasHanjian
    };
    state.maxOxygen = MJData.getUpgradeValue(save.upgrades, 'oxygen');
    const armorCfg = MJData.getUpgradeValue(save.upgrades, 'armor');
    state.maxHp = Math.round(armorCfg.maxHp * bonuses.hpMaxMult);
    state.safeDepth = MJData.getUpgradeValue(save.upgrades, 'hull');
    const cargoCfg = MJData.getUpgradeValue(save.upgrades, 'cargo');
    state.cargoMax = cargoCfg.slots;

    if (refillVitals) {
      state.oxygen = state.maxOxygen;
      state.hp = state.maxHp;
    } else {
      if (state.maxHp > prevMaxHp) {
        state.hp = Math.min(state.maxHp, state.hp + (state.maxHp - prevMaxHp));
      }
      state.oxygen = Math.min(state.maxOxygen, state.oxygen);
      state.hp = Math.min(state.maxHp, state.hp);
    }
    updateHullLeakLevel();
  }

  // 根据深度、幸运欧气与【罕舰】典藏加成随机挑选物品
  function rollItemForDepth(depthMeters, isMystery) {
    var weights = depthMeters < 300 ? [28,44,22,6,0,0] : depthMeters < 750 ? [20,22,34,19,4.5,0.5] : [16,10,26,30,14.5,3.5];
    var shift = Math.min(weights[0], (save.upgrades.luck||0)*0.35);
    weights[0]-=shift; weights[2]+=shift;
    if(save.relics.infinity_gauntlet) {var freed=weights[0]/2;weights[0]/=2;var extra=weights[5]*0.8;weights[5]+=extra;weights[2]+=freed-extra;}
    var roll=Math.random()*100, rarity=0;
    for(;rarity<5;rarity++){roll-=weights[rarity];if(roll<0)break;}
    if(rarity===0)return MJData.ITEMS_BY_ID.gunmu;
    if(rarity===5)return MJData.ITEMS_BY_ID.gunmu_latiao;
    var pool=MJData.ITEMS.filter(function(it){return it.rarity===rarity;});
    return pickRandom(pool);
  }

  const PARTS = {
    warp: {name:'67折跃回城核心', source:'精英怪必掉'},
    turbine: {name:'67高压涡轮核心', source:'1层深处边缘沉船箱 / 孙笑川必掉'},
    magazine: {name:'红肠军工弹舱', source:'2层浅中段巡逻怪 / 隐藏配件箱'},
    ballast: {name:'深海钛合金压舱块', source:'2层深处暗礁遗迹箱 / 冬雪莲必掉'},
    reactor: {name:'扎啤灭霸量子反应堆', source:'3层高危遗迹箱 / 精英怪 / 扎啤灭霸必掉'}
  };
  function requiredPart(id, level) {
    const survival=['oxygen','thruster','hull','armor'].indexOf(id)>=0;
    const tool=['torpedo','reloader','claw','sonar'].indexOf(id)>=0;
    if(level===3) return survival?'turbine':tool?'magazine':null;
    if(level>=4) return survival?'ballast':(tool||id==='luck')?'reactor':null;
    return null;
  }
  function createPart(key,x,y) {return {id:state.nextEntityId++,kind:'part',partId:key,itemId:'latiao',x:x,y:y,radius:23,phase:0,sonarTimer:0,collected:false};}
  function dropPart(key,x,y) {
    const ent=createPart(key,x,y); state.entities.push(ent);
    if(state.mode==='ocean') {const cc=MJData.getChunkCoords(x,y);if(chunkManager.map[cc.key])chunkManager.map[cc.key].entities.push(ent);}
  }

  function createEntityAt(x, y, forcedKind, forcedItemId) {
    const depthMeters = Math.max(10, y / WORLD.pxPerMeter);
    let kind = forcedKind;
    if (!kind) {
      const roll = Math.random();
      if (roll < 0.24) kind = 'mystery_bag';
      else if (roll < 0.37) kind = 'fake_shiny';
      else kind = 'item';
    }

    let itemDef;
    const bonuses = getRelicBonuses();
    if (forcedItemId && MJData.ITEMS_BY_ID[forcedItemId]) {
      itemDef = MJData.ITEMS_BY_ID[forcedItemId];
    } else if (kind === 'mystery_bag') {
      itemDef = rollItemForDepth(depthMeters, true);
    } else {
      itemDef = rollItemForDepth(depthMeters, false);
    }

    return {
      id: state.nextEntityId++,
      kind: kind,
      itemId: itemDef.id,
      x: x,
      y: y,
      radius: kind === 'item' ? itemDef.radius : 21,
      phase: rand(0, Math.PI * 2),
      sonarTimer: 0,
      collected: false
    };
  }

  function createEnemy(typeId, x, y, opts) {
    const def = MJData.ENEMIES_BY_ID[typeId] || MJData.ENEMIES_BY_ID.box_lunch_fish;
    const o = opts || {};
    const elite = o.elite === true || (!o.isGuard && state.mode === 'ocean' && Math.random() < MJData.ELITE_SPAWN_RATE);
    return {
      id: state.nextEntityId++,
      type: def.id, elite: elite,
      x: x,
      y: y,
      baseY: y,
      minX: o.minX != null ? o.minX : Math.max(-WORLD.halfW + 70, x - 240),
      maxX: o.maxX != null ? o.maxX : Math.min(WORLD.halfW - 70, x + 240),
      vx: (Math.random() < 0.5 ? -1 : 1) * def.speed * 0.72 * (elite ? 1.18 : 1),
      vy: 0,
      hp: def.hp * (elite ? 3 : 1),
      maxHp: def.hp * (elite ? 3 : 1),
      radius: def.radius * (elite ? 1.35 : 1),
      phase: rand(0, Math.PI * 2),
      shootTimer: rand(1.4, 3.0),
      chargeTimer: rand(2.2, 4.2),
      speechTimer: 0,
      hitFlash: 0,
      isGuard: !!o.isGuard,
      dead: false
    };
  }

  // 生成单个 600x350 区块（物资、巡逻小怪、暗流、换气泡泡泉）
  function isValidOffscreenEnemySpawn(x, y) {
    const z = state.camera.zoom || 1;
    const w = state.width / z, h = state.height / z;
    const margin = Math.max(180, 180 / z);
    const c = state.camera, p = state.player;
    return y / WORLD.pxPerMeter >= 60 &&
      (x < c.x - margin || x > c.x + w + margin || y < c.y - margin || y > c.y + h + margin) &&
      Math.hypot(x - p.x, y - p.y) >= Math.max(720, Math.hypot(w, h) / 2 + margin);
  }

  function generateChunk(cx, cy) {
    const x0 = -WORLD.halfW + cx * WORLD.chunkW;
    const x1 = x0 + WORLD.chunkW;
    const y0 = Math.max(96, cy * WORLD.chunkH);
    const y1 = Math.min(WORLD.maxY - 40, (cy + 1) * WORLD.chunkH);
    const midDepth = ((y0 + y1) * 0.5) / WORLD.pxPerMeter;
    const zone = MJData.getZoneByDepth(midDepth);

    const chunk = {
      cx: cx,
      cy: cy,
      key: cx + ',' + cy,
      entities: [],
      enemies: [],
      currents: [],
      vents: []
    };

    if (y1 <= y0 + 20) return chunk;

    // 1. 物资数量（每块 4~6 件，全海区总密度丰富但单帧只激活 5x5 区块）
    const itemCount = Math.random() < 0.5 ? 2 : 3;
    for (let i = 0; i < itemCount; i++) {
      chunk.entities.push(createEntityAt(rand(x0 + 36, x1 - 36), rand(y0 + 20, y1 - 20)));
    }

    if ((cx === 1 || cx === 5) && [3,5,9,14,16].indexOf(cy)>=0) {
      const key = cy===3 ? 'turbine' : cy===5 ? 'magazine' : cy===9 ? 'ballast' : 'reactor';
      chunk.entities.push(createPart(key,(x0+x1)/2,(y0+y1)/2));
    }

    // 2. 巡逻小怪（避开 67 补给船正下方安全出生块 cx=3, cy=0）
    if (!(cx === 3 && cy === 0)) {
      const layerPools = {
        1: ['box_lunch_fish', 'gunmu_jelly'],
        2: ['sausage_eel', 'jellyfish', 'lecturer_stone'],
        3: ['lecturer_stone', 'abyss_antman_sentry', 'void_gunmu_wraith']
      };
      const pool = layerPools[zone.layer] || layerPools[1];
      const mobCount = zone.layer === 1 ? (Math.random() < 0.65 ? 1 : 2) : (Math.random() < 0.55 ? 2 : 1);
      for (let m = 0; m < mobCount; m++) {
        if (Math.random() >= 0.6) continue;
        for (let attempt = 0; attempt < 24; attempt++) {
          const ex = rand(x0 + 60, x1 - 60), ey = rand(y0 + 40, y1 - 40);
          if (!isValidOffscreenEnemySpawn(ex, ey)) continue;
          const en = createEnemy(pickRandom(pool), ex, ey, { minX: x0 + 36, maxX: x1 - 36 });
          chunk.enemies.push(en);
          if (typeof global.MJEnemySpawnObserver === 'function') global.MJEnemySpawnObserver(en);
          break;
        }
      }
    }

    // 3. 深海暗流（第 2、3 层部分区块）
    if (zone.layer >= 2 && ((cx * 3 + cy) % 4 === 0)) {
      chunk.currents.push({
        x: (x0 + x1) * 0.5,
        y: rand(y0 + 60, y1 - 60),
        w: rand(380, 520),
        h: rand(82, 112),
        dir: ((cx + cy) % 2 === 0) ? 1 : -1,
        strength: zone.layer === 3 ? 210 : 165
      });
    }

    // 4. 间歇性海底换气泡泡泉（棋盘间隔分布 + 横向探索与Boss门路线续航！）
    const nearPortal = MJData.BOSS_PORTALS.some(function (pt) {
      return pt.x >= x0 - 450 && pt.x <= x1 + 450 && pt.y >= y0 - 160 && pt.y <= y1 + 160;
    });
    if (cy >= 1 && (((cx + cy * 2) % 4 === 0) || nearPortal)) {
      chunk.vents.push({
        id: state.nextEntityId++,
        x: rand(x0 + 110, x1 - 110),
        y: y1 - 24,
        cycleTime: rand(0, 12),
        activeDur: 7.5,
        restDur: 4.5,
        active: true
      });
    }

    return chunk;
  }

  function refreshActiveChunks(force) {
    if (state.mode !== 'ocean') return;
    const cc = MJData.getChunkCoords(state.player.x, state.player.y);
    if (!force && cc.key === chunkManager.lastChunkKey) return;

    chunkManager.lastChunkKey = cc.key;
    chunkManager.currentChunk = { cx: cc.cx, cy: cc.cy };

    // Activate 5x5; retain previously active chunks within the 7x7 buffer.
    const keys = new Set(chunkManager.activeKeys.filter(key => {
      const [x,y] = key.split(',').map(Number);
      return Math.max(Math.abs(x-cc.cx),Math.abs(y-cc.cy)) <= 3;
    }));
    for(let dy=-2;dy<=2;dy++) for(let dx=-2;dx<=2;dx++) {
      const x=cc.cx+dx,y=cc.cy+dy;
      if(x<0||x>=WORLD.chunkCols||y<0||y>=WORLD.chunkRows)continue;
      const key=x+','+y;
      if(!chunkManager.map[key])chunkManager.map[key]=generateChunk(x,y);
      keys.add(key);
    }
    const activeKeys=Array.from(keys),activeEntities=[],activeCurrents=[],activeVents=[];
    // Enemy identity remains in its spawn record to preserve kills. This independent
    // tracking list survives unloading that record; chunkKey follows actual position.
    const enemies=new Set(state.enemies.filter(en=>!en.dead && !en.isGuard &&
      (en.alert || en.chasing || en.hp<en.maxHp || Math.hypot(en.x-state.player.x,en.y-state.player.y)<1450)));
    for(const key of activeKeys){
      const ch=chunkManager.map[key];
      activeEntities.push(...ch.entities);activeCurrents.push(...ch.currents);activeVents.push(...ch.vents);
      ch.enemies.forEach(en => {
        if (en.dead || en.spawnSkipped || enemies.has(en)) return;
        if (!isValidOffscreenEnemySpawn(en.x, en.y) ||
            (!en.elite && Array.from(enemies).filter(e => !e.elite).length >= 12)) {
          en.spawnSkipped = true;
          return;
        }
        enemies.add(en);
      });
    }
    const activeEnemies=Array.from(enemies);
    activeEnemies.forEach(en=>{en.chunkKey=MJData.getChunkCoords(en.x,en.y).key;});

    chunkManager.activeKeys = activeKeys;
    state.entities = activeEntities;
    state.enemies = activeEnemies;
    state.currents = activeCurrents;
    state.vents = activeVents;
    state.chunkStats = {
      currentChunk: { cx: cc.cx, cy: cc.cy },
      activeKeys: activeKeys.slice(),
      totalGenerated: Object.keys(chunkManager.map).length
    };
  }

  function resetChunksForNextDive() {
    chunkManager.map = {};
    state.enemies = [];
    chunkManager.lastChunkKey = '';
    chunkManager.activeKeys = [];
    state.o2Pickups = [];
    state.torpedoes = [];
    state.enemyProjectiles = [];
    refreshActiveChunks(true);
  }

  function populateBgFish() {
    state.bgFish = [];
    for (let i = 0; i < 48; i++) {
      const depth = rand(35, 1180);
      state.bgFish.push({
        x: rand(-WORLD.halfW, WORLD.halfW),
        y: depth * WORLD.pxPerMeter,
        dir: Math.random() < 0.5 ? 1 : -1,
        speed: rand(18, 45),
        size: rand(7, 16),
        color: depth > 600 ? 'rgba(56, 189, 248, 0.14)' : 'rgba(12, 74, 110, 0.34)'
      });
    }
  }

  // 弹幕、提示、浮动文字、粒子
  function emitDanmaku(text, styleClass) {
    if (!save.settings.danmaku) return;
    const el = document.createElement('div');
    el.className = 'danmaku-item' + (styleClass ? ' ' + styleClass : '');
    el.textContent = text;
    const topPx = Math.floor(rand(6, 150));
    const dur = rand(7.2, 10.8);
    el.style.top = topPx + 'px';
    el.style.animationDuration = dur.toFixed(2) + 's';
    if (!styleClass) {
      const palette = ['#e0f2fe', '#fef08a', '#bae6fd', '#f9a8d4', '#a7f3d0', '#fdba74'];
      el.style.color = pickRandom(palette);
    }
    dom.danmakuLayer.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, dur * 1000 + 300);
  }

  function showToast(text, kind, durationMs) {
    const el = document.createElement('div');
    el.className = 'toast' + (kind ? ' ' + kind : '');
    el.textContent = text;
    dom.toastLayer.appendChild(el);
    while (dom.toastLayer.children.length > 3) {
      dom.toastLayer.removeChild(dom.toastLayer.firstChild);
    }
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, durationMs || 3000);
  }

  function addFloatingText(x, y, text, color, size, bold) {
    state.floatingTexts.push({
      x: x,
      y: y,
      vy: -36,
      text: text,
      color: color || '#ffffff',
      size: size || 15,
      bold: !!bold,
      alpha: 1.25
    });
  }

  function spawnParticles(x, y, count, opts) {
    const o = opts || {};
    for (let i = 0; i < count; i++) {
      const ang = rand(0, Math.PI * 2);
      const spd = rand(o.minSpeed || 30, o.maxSpeed || 140);
      state.particles.push({
        kind: o.kind || 'dot',
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd + (o.biasY || 0),
        size: rand(o.minSize || 2.5, o.maxSize || 5.5),
        color: Array.isArray(o.colors) ? pickRandom(o.colors) : (o.color || '#38bdf8'),
        alpha: 1,
        decay: rand(o.minDecay || 0.7, o.maxDecay || 1.4),
        rot: rand(0, Math.PI * 2),
        rotSpeed: rand(-6, 6)
      });
    }
  }

  function recordCodex(itemId) {
    const prev = save.codex[itemId];
    const isNew = !prev;
    if (!prev) save.codex[itemId] = { count: 1 };
    else prev.count += 1;
    return isNew;
  }

  function recordEnemyKill(enemyType) {
    save.stats.enemiesKilled += 1;
    if (!save.enemyCodex[enemyType]) save.enemyCodex[enemyType] = { kills: 1 };
    else save.enemyCodex[enemyType].kills += 1;
  }

  // 典藏藏品首杀掉落专属弹窗
  function showRelicBanner(relicDef) {
    if (!dom.relicBanner || !relicDef) return;
    dom.relicBannerTitle.textContent = '【' + relicDef.name + '】';
    dom.relicBannerQuote.textContent = '“' + (relicDef.obtainQuote || relicDef.tagline) + '”';
    dom.relicBannerEffect.textContent = '永久加成：' + relicDef.tagline;

    dom.relicBannerMedia.innerHTML = '';
    if (relicDef.image) {
      const img = document.createElement('img');
      img.src = relicDef.image;
      img.alt = relicDef.name;
      if (relicDef.cssObjPos) img.style.objectPosition = relicDef.cssObjPos;
      dom.relicBannerMedia.appendChild(img);
    } else {
      const mini = document.createElement('canvas');
      mini.width = 92;
      mini.height = 92;
      const mctx = mini.getContext('2d');
      mctx.save();
      mctx.translate(46, 46);
      MJRender.drawRelicIcon(mctx, relicDef.id, 38, state.time);
      mctx.restore();
      dom.relicBannerMedia.appendChild(mini);
    }

    if (relicDef.bilibiliUrl) {
      dom.relicBannerLink.href = relicDef.bilibiliUrl;
      dom.relicBannerLink.style.display = 'inline-flex';
    } else {
      dom.relicBannerLink.style.display = 'none';
    }

    dom.relicBanner.classList.add('visible');
  }

  function closeRelicBanner() {
    if (dom.relicBanner) dom.relicBanner.classList.remove('visible');
  }

  // 处理抓获物资
  function handleCollectedEntity(ent) {
    if(ent.kind==='part') {state.cargo.push({partId:ent.partId,name:PARTS[ent.partId].name,rarity:3,value:0,weight:1});showToast('◆ 配件装舱：'+PARTS[ent.partId].name+' · 返回67船入库','settle',4000);updateHUD();return;}
    const item = MJData.ITEMS_BY_ID[ent.itemId];
    if (!item) return;

    const fromMystery = ent.kind === 'mystery_bag' || ent.kind === 'fake_shiny';
    const isNew = recordCodex(item.id);

    if (item.isGunmu) {
      save.stats.gunmuHits += 1;
      MJAudio.playGunmu();
      const prefix = ent.kind === 'fake_shiny' ? '假发光宝物拆开竟是 ' : (ent.kind === 'mystery_bag' ? '漂流袋拆开竟是 ' : '');
      showToast(item.pickupMsg, 'gunmu', 3400);
      addFloatingText(state.player.x, state.player.y - 26, '滚木', '#cbd5e1', 16, true);
      spawnParticles(state.player.x, state.player.y, 16, {
        colors: ['#94a3b8', '#cbd5e1', '#64748b'],
        minSpeed: 30,
        maxSpeed: 110
      });
      emitDanmaku(pickRandom(item.danmaku), 'gunmu');
      persistSave();
      updateHUD();
      return;
    }

    state.cargo.push({
      id: item.id,
      name: item.name,
      rarity: item.rarity,
      value: item.value,
      weight: item.weight
    });

    const rar = MJData.RARITY[item.rarity];
    if (item.rarity === 5) {
      MJAudio.playLegendary();
      state.legendaryFlash = 2.8;
      state.legendaryBannerTimer = 3.8;
      dom.legendaryTitle.textContent = item.name + '（+' + item.value + ' 67币）';
      dom.legendarySub.textContent = item.bannerSub || item.desc;
      dom.legendaryBanner.classList.add('visible');

      spawnParticles(state.player.x, state.player.y, 68, {
        kind: 'confetti',
        colors: ['#facc15', '#ef4444', '#38bdf8', '#4ade80', '#fef08a', '#f97316'],
        minSpeed: 70,
        maxSpeed: 290,
        minSize: 4,
        maxSize: 8,
        minDecay: 0.35,
        maxDecay: 0.72
      });

      addFloatingText(state.player.x, state.player.y - 34, '★★★★★ ' + item.name + '！', '#facc15', 20, true);
      showToast('🎉 欧皇出货！【' + item.name + '】估价 ' + item.value + ' 67币！快护送回 67 补给船！', 'settle', 4500);

      const lines = item.danmaku.slice();
      if (fromMystery) emitDanmaku(pickRandom(MJData.EVENT_DANMAKU.mysteryLegendary), 'legendary');
      emitDanmaku(lines[0], 'legendary');
      setTimeout(function () { emitDanmaku(lines[1] || pickRandom(lines), 'legendary'); }, 480);
    } else {
      MJAudio.playPickup(item.rarity);
      spawnParticles(state.player.x, state.player.y, 12 + item.rarity * 4, {
        colors: [rar.color, '#ffffff', '#38bdf8'],
        minSpeed: 40,
        maxSpeed: 130
      });
      const newTag = isNew ? ' [新图鉴!]' : '';
      addFloatingText(
        state.player.x,
        state.player.y - 24,
        '+' + item.name + ' ' + rar.stars + ' (' + item.value + '币)' + newTag,
        rar.color,
        15,
        item.rarity >= 3
      );
      if (fromMystery || isNew || item.rarity >= 3) {
        showToast(
          (fromMystery ? '打开盲盒获得 ' : '打捞获得 ') + '【' + item.name + '】' + rar.stars + ' · 估价 ' + item.value + ' 币' + newTag,
          '',
          2500
        );
      }
      if (item.danmaku && (item.rarity >= 3 || Math.random() < 0.5)) {
        emitDanmaku(pickRandom(item.danmaku));
      }
    }

    persistSave();
    updateHUD();
  }

  // 结算货物
  function settleCargo(isEmergency) {
    if (state.cargo.length === 0) return 0;
    let earned = 0;
    let count = state.cargo.length;
    let hasLegendary = false;
    const deposited=[];
    state.cargo.forEach(function (c) {
      if(c.partId){save.parts[c.partId]++;deposited.push(PARTS[c.partId].name);}
      earned += c.value;
      if (c.rarity === 5) hasLegendary = true;
    });
    state.cargo = [];
    save.coins += earned;
    save.totalEarned += earned;
    save.stats.dives += 1;
    persistSave();

    if (earned > 0) {
      MJAudio.playSell();
      showToast(
        (isEmergency ? '紧急弹射保住 ' : '⚓ 67 补给船结算 ') + count + ' 件物资，入账 +' + earned + ' 67币！' + (hasLegendary ? '（含 5★ 传说！）' : ''),
        'settle',
        3800
      );
      addFloatingText(state.player.x, state.player.y - 36, '+' + earned + ' 67币！', '#4ade80', 19, true);
      if (!isEmergency) emitDanmaku(pickRandom(MJData.EVENT_DANMAKU.dockSettle));
    }
    if (state.mode === 'ocean') {
      resetChunksForNextDive();
    }
    updateHUD();
    return earned;
  }

  // 玩家受击：扣船体耐久 + 瞬间喷掉 6~12 氧气（漏氧联动！）
  function damagePlayer(rawDmg, o2LeakMin, o2LeakMax, sourceLabel, knockX, knockY, ignoreInvuln) {
    const p = state.player;
    if (p.emergencyAscent) return null;
    if (!ignoreInvuln && p.invuln > 0) return null;

    const armorCfg = MJData.getUpgradeValue(save.upgrades, 'armor');
    const blocked = state.parryWindow > 0 && sourceLabel !== '六宝石激光';
    if(blocked)parryFeedback(false);
    const hpLoss = Math.max(1, Math.round(rawDmg * (1 - armorCfg.dr) * (blocked ? 0.2 : 1)));
    const minL = Math.max(6, Math.min(12, o2LeakMin || 6));
    const maxL = Math.max(minL, Math.min(12, o2LeakMax || 12));
    const o2Loss = blocked ? 0 : Math.round(rand(minL, maxL));

    state.hp = Math.max(0, state.hp - hpLoss);
    state.oxygen = Math.max(0, state.oxygen - o2Loss);
    updateHullLeakLevel();

    p.invuln = 0.95;
    if (knockX || knockY) {
      p.vx = knockX;
      p.vy = knockY;
    }

    state.damageFlash = 0.58;
    state.screenShake = Math.max(state.screenShake, 0.32);
    MJAudio.playHullHit();

    // 喷氧冒泡特效 + 船壳火花
    spawnParticles(p.x, p.y, 16, {
      kind: 'bubble',
      color: '#f87171',
      minSpeed: 55,
      maxSpeed: 190,
      minSize: 3,
      maxSize: 6.5,
      biasY: -35
    });
    spawnParticles(p.x, p.y, 12, {
      colors: ['#ef4444', '#fb923c', '#fef08a'],
      minSpeed: 40,
      maxSpeed: 165
    });

    const prefix = sourceLabel ? (sourceLabel + ' ') : '';
    addFloatingText(p.x, p.y - 32, prefix + '-' + hpLoss + '耐久 · 漏氧-' + o2Loss, '#f87171', 15, true);

    if (state.hp <= 0) {
      triggerEmergencyEject('hp');
    } else if (state.oxygen <= 0) {
      triggerEmergencyEject('oxygen');
    }
    return { hpLoss: hpLoss, o2Loss: o2Loss };
  }

  // 氧气归零 OR 船体耐久归零触发紧急弹射
  function triggerEmergencyEject(reason) {
    if (state.player.emergencyAscent) return;
    state.warpCharge = 0; state.parryWindow = 0; state.hitStop = 0;
    state.player.emergencyAscent = true;
    closeAllModals();
    MJAudio.stopBossBgm();if(global.MJStory)MJStory.cancelVictory();
    input.keys = {};
    resetTouchInputs();
    // 若在 Boss 空间内，先切回主海域再弹射回船
    if (state.mode === 'boss_arena' && state.bossArena) {
      const ret = state.bossArena.returnPos;
      state.mode = 'ocean';
      state.bossArena = null;
      state.player.x = ret ? ret.x : 0;
      state.player.y = ret ? ret.y : 260;
      state.torpedoes = [];
      state.enemyProjectiles = [];
      state.o2Pickups = [];
      refreshActiveChunks(true);
      updateBossHud();
    }

    state.player.vx = state.player.vy = 0;
    state.player.boosting = false;
    state.nearPortal = state.autoAimTarget = state.autoEnemyTarget = null;
    state.arenaO2Timer = 0;
    state.sonarWaves = [];
    state.claw.state = 'idle';
    state.claw.caught = null;
    save.stats.emergencies += 1;
    MJAudio.playEmergency();

    let lostCount = 0;
    if (state.cargo.length > 0) {
      lostCount = Math.ceil(state.cargo.length / 2);
      for (let i = state.cargo.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = state.cargo[i];
        state.cargo[i] = state.cargo[j];
        state.cargo[j] = tmp;
      }
      state.cargo.splice(0, lostCount);
    }

    const causeText = reason === 'hp' ? '船体耐久归零' : '氧气耗尽';
    const msg = lostCount > 0
      ? '⚠️ ' + causeText + '！触发紧急弹射返回 67 补给船，损失了 ' + lostCount + ' 件未结算货物！'
      : '⚠️ ' + causeText + '！已触发紧急弹射返回 67 补给船免费满修！';
    showToast(msg, 'emergency', 5000);
    emitDanmaku(pickRandom(reason === 'hp' ? MJData.EVENT_DANMAKU.emergencyHp : MJData.EVENT_DANMAKU.emergencyO2));
    persistSave();
  }

  // ================= 67 鱼雷远程战斗系统 =================
  function findNearestEnemyTarget(maxDist) {
    const p = state.player;
    const limit = maxDist || 560;
    let best = null;
    let bestD = limit;

    if (state.mode === 'boss_arena' && state.bossArena && state.bossArena.boss && state.bossArena.boss.hp > 0) {
      const b = state.bossArena.boss;
      const d = Math.hypot(b.x - p.x, b.y - p.y);
      if (d < bestD) {
        bestD = d;
        best = b;
      }
    }

    for (let i = 0; i < state.enemies.length; i++) {
      const en = state.enemies[i];
      if (en.dead) continue;
      const d = Math.hypot(en.x - p.x, en.y - p.y);
      if (d < bestD) {
        bestD = d;
        best = en;
      }
    }
    return best;
  }

  function fireTorpedo(angleOverride) {
    if (!state.started || state.paused || state.player.emergencyAscent) return false;
    if (state.torpedoCooldown > 0) return false;

    const torpCfg = MJData.getUpgradeValue(save.upgrades, 'torpedo');
    const relCfg = MJData.getUpgradeValue(save.upgrades, 'reloader');
    const bonuses = getRelicBonuses();
    const p = state.player;

    const baseAngle = angleOverride != null ? angleOverride : p.aimAngle;
    const cooldown = torpCfg.cooldown * relCfg.cdMult * bonuses.torpedoCdMult;
    const burstDamage = Math.round(torpCfg.dmg * torpCfg.count * bonuses.torpedoDmgMult);
    const splashDmg = Math.round((torpCfg.splashDmg || 0) * bonuses.torpedoDmgMult);

    state.torpedoCooldown = cooldown;
    if (Math.abs(Math.cos(baseAngle)) > 0.15) {
      p.facing = Math.cos(baseAngle) >= 0 ? 1 : -1;
    }

    const spreads = torpCfg.count === 1 ? [0] : (torpCfg.count === 2 ? [-0.075, 0.075] : [-0.13, 0, 0.13]);
    spreads.forEach(function (off, shotIndex) {
      const ang = baseAngle + off;
      state.torpedoes.push({
        x: p.x + Math.cos(ang) * 24,
        y: p.y + Math.sin(ang) * 24,
        vx: Math.cos(ang) * relCfg.speed,
        vy: Math.sin(ang) * relCfg.speed,
        speed: relCfg.speed,
        angle: ang,
        tier: torpCfg.tier,
        dmg: Math.floor(burstDamage / torpCfg.count) + (shotIndex < burstDamage % torpCfg.count ? 1 : 0),
        splash: torpCfg.splash || 0,
        splashDmg: splashDmg,
        homing: torpCfg.homing || 0.25,
        life: 1.85
      });
    });

    MJAudio.playTorpedoShoot(torpCfg.tier);
    spawnParticles(p.x + Math.cos(baseAngle) * 24, p.y + Math.sin(baseAngle) * 24, 5, {
      kind: 'bubble',
      minSpeed: 20,
      maxSpeed: 80,
      minSize: 2,
      maxSize: 4
    });
    return true;
  }

  function fireTorpedoFromTouchButton() {
    if (!state.started || state.paused || state.player.emergencyAscent) return false;
    MJAudio.unlock();
    const target = findNearestEnemyTarget(620);
    let ang = state.player.aimAngle;
    if (target) {
      ang = Math.atan2(target.y - state.player.y, target.x - state.player.x);
      state.player.aimAngle = ang;
    } else if (input.joy.active && input.joy.mag > 0.15) {
      ang = Math.atan2(input.joy.y, input.joy.x);
      state.player.aimAngle = ang;
    }
    return fireTorpedo(ang);
  }

  function damageEnemy(en, dmg, fromSplash) {
    if (!en || en.dead) return;
    en.hp -= dmg;
    en.hitFlash = 0.18;
    if(en.elite)spawnParticles(en.x,en.y,18,{colors:['#facc15','#c084fc'],maxSpeed:220});
    addFloatingText(en.x + rand(-10, 10), en.y - en.radius - 6, '-' + dmg, fromSplash ? '#fb923c' : '#fef08a', fromSplash ? 13 : 15, true);

    if (en.hp <= 0) {
      en.dead = true;
      if(en.elite)dropPart('warp',en.x,en.y);
      const def = MJData.ENEMIES_BY_ID[en.type];
      recordEnemyKill(en.type);
      if(def && def.layer===2 && en.y/4.8<560 && Math.random()<0.35)dropPart('magazine',en.x,en.y);
      if(def && def.layer===3 && Math.random()<0.35)dropPart('reactor',en.x,en.y);
      spawnParticles(en.x, en.y, 22, {
        colors: [def ? def.color : '#f87171', '#fef08a', '#38bdf8'],
        minSpeed: 50,
        maxSpeed: 195
      });
      // 掉落补氧泡泡
      state.o2Pickups.push({
        x: en.x,
        y: en.y,
        amount: state.mode==='boss_arena' ? 45 : (def ? def.o2Drop : 16),
        radius: 14,
        phase: rand(0, Math.PI * 2),
        life: 24
      });
      // 主海域额外掉落一件随机可打捞物资
      if (state.mode === 'ocean') {
        const dropEnt = createEntityAt(en.x + rand(-18, 18), en.y + rand(-12, 12), 'item');
        const cc = MJData.getChunkCoords(dropEnt.x, dropEnt.y);
        if (chunkManager.map[cc.key]) {
          chunkManager.map[cc.key].entities.push(dropEnt);
        }
        state.entities.push(dropEnt);
        if (Math.random() < 0.35) emitDanmaku(pickRandom(MJData.EVENT_DANMAKU.enemyKill));
      } else if (state.bossArena && state.bossArena.phase === 'guards') {
        checkGuardWaveCleared();
      }
      persistSave();
    }
  }

  function damageBoss(dmg, fromSplash) {
    if (!state.bossArena || state.bossArena.phase !== 'boss' || state.bossArena.defeatStarted || !state.bossArena.boss || state.bossArena.boss.hp <= 0) return;
    const boss = state.bossArena.boss;
    const def = MJData.BOSSES_BY_ID[boss.id];
    const before=boss.hp;
    boss.hp = Math.max(0, boss.hp - dmg);
    [0.75,0.5,0.25].forEach(function(q){if(before>boss.maxHp*q && boss.hp<=boss.maxHp*q)state.o2Pickups.push({x:boss.x,y:boss.y,amount:60,radius:20,phase:0,life:40});});
    boss.hitFlash = 0.16;
    addFloatingText(boss.x + rand(-22, 22), boss.y - boss.radius - 10, '-' + dmg, fromSplash ? '#fb923c' : '#fef08a', 17, true);

    // 扎啤灭霸血量 <50% 触发二阶段狂暴！
    if (boss.id === 'boss_miejianguo' && boss.phase === 1 && boss.hp > 0 && boss.hp <= boss.maxHp * 0.5) {
      boss.phase = 2;
      boss.snapFlash = 1.2;
      state.screenShake = 0.65;
      MJAudio.playBossSpawn(state.bossArena && state.bossArena.bossId);
      showToast('🔥 扎啤灭霸进入二阶段狂暴！六宝石无限手套超载！', 'emergency', 4000);
      if (def && def.phase2Danmaku) {
        def.phase2Danmaku.forEach(function (line, i) {
          setTimeout(function () { emitDanmaku(line, 'boss'); }, i * 500);
        });
      }
      spawnParticles(boss.x, boss.y, 44, {
        colors: ['#a855f7', '#facc15', '#38bdf8', '#ef4444', '#22c55e', '#f97316'],
        minSpeed: 80,
        maxSpeed: 280
      });
    }

    if (boss.hp <= 0) {
      handleBossDefeat();
    }
    updateBossHud();
  }

  // ================= 分层 Boss 传送门与独立竞技场 =================
  function enterBossPortal(portalId) {
    const portal = MJData.BOSS_PORTALS.find(function (pt) { return pt.id === portalId || pt.bossId === portalId; });
    if (!portal) return false;
    const bossDef = MJData.BOSSES_BY_ID[portal.bossId];
    if (!bossDef) return false;

    if (state.mode !== 'ocean' || state.player.emergencyAscent) return false;
    input.keys = {};
    resetTouchInputs();
    state.arenaO2Timer=0;
    state.mode = 'boss_arena';
    state.claw.state = 'idle';
    state.claw.caught = null;
    state.torpedoes = [];
    state.enemyProjectiles = [];
    state.o2Pickups = [];
    state.entities = [];
    state.enemies = [];
    state.currents = [];
    state.vents = [];
    state.nearPortal = null;

    const arena = {
      portalId: portal.id,
      bossId: bossDef.id,
      layer: portal.layer,
      width: 1200,
      height: 760,
      returnPos: { x: portal.x + 110, y: portal.y },
      phase: 'guards', // guards | boss | victory
      boss: null,
      frostZones: [],
      lasers: [],
      shockwaves: [],
      danmakuTimer: 4.5
    };
    state.bossArena = arena;
    MJAudio.startBossBgm();

    state.player.x = 210;
    state.player.y = arena.height * 0.5;
    state.player.vx = 0;
    state.player.vy = 0;
    state.player.facing = 1;
    state.player.aimAngle = 0;

    // 刷出一波守关小怪（L1: 3 只 / L2: 4 只 / L3: 5 只）
    const wave = bossDef.guardWave;
    wave.forEach(function (enemyType, idx) {
      const gx = 680 + (idx % 2) * 180 + rand(-40, 40);
      const gy = 140 + ((idx + 0.5) / wave.length) * (arena.height - 280);
      state.enemies.push(createEnemy(enemyType, gx, gy, {
        minX: 120,
        maxX: arena.width - 120,
        isGuard: true
      }));
    });

    MJAudio.playPortalEnter();
    showToast('🌀 已进入【' + portal.name + '】！先清完 ' + wave.length + ' 只守关小怪召唤 Boss！', '', 3600);
    updateBossHud();
    updateHUD();
    return true;
  }

  function checkGuardWaveCleared() {
    if (!state.bossArena || state.bossArena.phase !== 'guards') return;
    const aliveGuards = state.enemies.filter(function (e) { return !e.dead && e.isGuard; }).length;
    updateBossHud();
    if (aliveGuards === 0) {
      spawnArenaBoss();
    }
  }

  function spawnArenaBoss() {
    const arena = state.bossArena;
    if (!arena) return;
    const def = MJData.BOSSES_BY_ID[arena.bossId];
    if (!def) return;

    arena.phase = 'boss';
    if(global.MJStory) MJStory.node('before_'+arena.layer);
    arena.boss = {
      id: def.id,
      x: arena.width - 260,
      y: arena.height * 0.5,
      vx: 0,
      vy: 0,
      hp: def.hp,
      maxHp: def.hp,
      radius: def.radius,
      phase: 1,
      hitFlash: 0,
      snapFlash: 0,
      skillTimer: 1.5,
      skillIndex: 0,
      burstQueue: []
    };

    state.screenShake = 0.65;
    MJAudio.playBossSpawn(state.bossArena && state.bossArena.bossId);
    showToast('👑 ' + def.title + '【' + def.name + '】闪亮登场！', 'emergency', 4000);
    if (def.introDanmaku) {
      def.introDanmaku.forEach(function (line, idx) {
        setTimeout(function () { emitDanmaku(line, 'boss'); }, idx * 450);
      });
    }
    spawnParticles(arena.boss.x, arena.boss.y, 40, {
      colors: [def.accent, def.auraColor, '#ffffff'],
      minSpeed: 80,
      maxSpeed: 260
    });
    updateBossHud();
  }

  function handleBossDefeat(presented) {
    const current = state.bossArena;
    if (!current || current.defeatSettled) return;
    if (!presented) {
      if (current.defeatStarted) return;
      current.defeatStarted = true;
    } else if (!current.defeatStarted || current.phase !== 'cinematic') return;
    if (!presented && global.MJStory && state.bossArena && state.bossArena.phase !== 'victory' && state.bossArena.phase !== 'cinematic') {
      const captured=state.bossArena;
      captured.phase='cinematic'; state.torpedoes=[]; state.parryWindow=0; state.hitStop=0; captured.lasers=[];captured.shockwaves=[];captured.frostZones=[];state.enemyProjectiles=[];
      MJAudio.stopBossBgm();
      MJStory.victory(captured.bossId,function(){if(state.bossArena===captured)handleBossDefeat(true);});
      return;
    }
    if (!presented && state.bossArena && state.bossArena.phase==='cinematic')return;
    const arena = state.bossArena;
    if (!arena || arena.phase === 'victory') return;
    const def = MJData.BOSSES_BY_ID[arena.bossId];
    const bx = arena.boss ? arena.boss.x : arena.width * 0.65;
    const by = arena.boss ? arena.boss.y : arena.height * 0.5;

    arena.defeatSettled = true;
    dropPart(def.layer===1?'turbine':def.layer===2?'ballast':'reactor',bx,by+40);
    MJAudio.stopBossBgm();
    arena.phase = 'victory';
    arena.boss = null;
    arena.lasers = [];
    arena.frostZones = [];
    arena.shockwaves = [];
    state.torpedoes = [];
    state.enemyProjectiles = [];
    // 清理残余召唤小弟
    state.enemies.forEach(function (e) { e.dead = true; });

    save.stats.bossesKilled += 1;
    if (!save.bossCodex[def.id]) save.bossCodex[def.id] = { kills: 1 };
    else save.bossCodex[def.id].kills += 1;


    state.screenShake = 0.7;
    spawnParticles(bx, by, 72, {
      kind: 'confetti',
      colors: ['#facc15', '#c084fc', '#38bdf8', '#4ade80', '#ef4444'],
      minSpeed: 80,
      maxSpeed: 310,
      minSize: 4,
      maxSize: 8,
      minDecay: 0.35,
      maxDecay: 0.72
    });

    // 首杀必掉典藏藏品（永久生效！）
    const firstRelic = !save.relics[def.relicId];
    const relicDef = MJData.RELICS_BY_ID[def.relicId];
    if (relicDef && !save.relics[relicDef.id]) {
      save.relics[relicDef.id] = true;
      syncUpgradesToState(false);
      if(relicDef.id==='water_filter')MJAudio.playExternal('relic_filter',()=>MJAudio.playRelicUnlock());else MJAudio.playRelicUnlock();
      showRelicBanner(relicDef);
      emitDanmaku(relicDef.obtainQuote || ('🏆 首杀解锁典藏藏品【' + relicDef.name + '】！'), 'legendary');
      setTimeout(function () {
        emitDanmaku(pickRandom(MJData.EVENT_DANMAKU.relicUnlock), 'legendary');
      }, 550);
    }

    // 掉落大补氧泡泡 / 超级补氧核心
    state.o2Pickups.push({
      x: bx - 40,
      y: by,
      amount: def.o2Reward || 50,
      radius: def.id === 'boss_miejianguo' ? 20 : 17,
      isSuper: def.id === 'boss_miejianguo',
      phase: 0,
      life: 60
    });

    // 扎啤灭霸首杀必掉，重复击败25%；常规掉落池排除滚木辣条以免叠加概率。
    if (def.alwaysDropGunmuLatiao && (firstRelic || Math.random()<0.25)) {
      state.entities.push(createEntityAt(bx + 35, by - 10, 'item', 'gunmu_latiao'));
      state.legendaryFlash = 3.0;
      emitDanmaku('🏆 击败无限手套扎啤灭霸！掉落 5★ 传说【滚木辣条】！！', 'legendary');
    }

    // 额外常规高星梗物资掉落
    const pool = MJData.ITEMS.filter(function (it) {
      return !it.isGunmu && it.id !== 'gunmu_latiao' && it.rarity >= def.lootMinRarity && it.rarity <= def.lootMaxRarity;
    });
    for (let i = 0; i < (def.lootCount || 2); i++) {
      const it = pool.length ? pickRandom(pool) : MJData.ITEMS_BY_ID.latiao;
      state.entities.push(createEntityAt(bx + rand(-90, 90), by + rand(-70, 70), 'item', it.id));
    }

    showToast('🏆 成功击败【' + def.name + '】！快抓取掉落宝物与补氧泡泡后返回主海域！', 'settle', 4800);
    persistSave();
    updateBossHud();
    updateHUD();
    if(global.MJStory) {if(arena.layer===3) MJStory.choose();else MJStory.node('after_'+arena.layer);}
  }

  function exitBossArena() {
    MJAudio.stopBossBgm();
    if(global.MJStory)MJStory.cancelVictory();
    if (state.mode !== 'boss_arena' || !state.bossArena) return;
    const won = state.bossArena.phase === 'victory';
    const ret = won ? { x: WORLD.boatX, y: WORLD.surfaceY + 28 } : state.bossArena.returnPos;
    input.keys = {};
    resetTouchInputs();
    state.mode = 'ocean';
    state.bossArena = null;
    state.claw.state = 'idle';
    state.claw.caught = null;
    state.torpedoes = [];
    state.enemyProjectiles = [];
    state.o2Pickups = [];
    state.player.x = ret ? ret.x : 0;
    state.player.y = ret ? ret.y : 260;
    state.player.vx = 0;
    state.player.vy = 0;
    refreshActiveChunks(true);
    updateBossHud();
    updateHUD();
    showToast('🌀 已安全返回主海域！', '', 2200);
  }

  function updateBossHud() {
    if (!dom.bossHudBar) return;
    if (state.mode !== 'boss_arena' || !state.bossArena) {
      dom.bossHudBar.classList.remove('visible');
      return;
    }
    const arena = state.bossArena;
    const def = MJData.BOSSES_BY_ID[arena.bossId];
    dom.bossHudBar.classList.add('visible');

    if (arena.phase === 'guards') {
      const rem = state.enemies.filter(function (e) { return !e.dead && e.isGuard; }).length;
      dom.bossGuardRow.style.display = 'flex';
      dom.bossFightRow.style.display = 'none';
      dom.bossVictoryRow.style.display = 'none';
      dom.bossGuardText.textContent = '⚔️ 清完守关小怪召唤【' + (def.shortName || def.name) + '】（剩余 ' + rem + ' 只）';
    } else if (arena.phase === 'boss' && arena.boss) {
      const b = arena.boss;
      dom.bossGuardRow.style.display = 'none';
      dom.bossFightRow.style.display = 'flex';
      dom.bossVictoryRow.style.display = 'none';
      dom.bossNameTitle.textContent = def.name;
      dom.bossPhaseTag.style.display = b.phase >= 2 ? 'inline-block' : 'none';
      dom.bossHpText.textContent = Math.ceil(b.hp) + ' / ' + b.maxHp;
      dom.bossHpFill.style.width = Math.max(0, (b.hp / b.maxHp) * 100).toFixed(1) + '%';
      if (dom.bossAvatarImg.getAttribute('data-boss') !== def.id) {
        dom.bossAvatarImg.setAttribute('data-boss', def.id);
        dom.bossAvatarImg.src = def.image;
        dom.bossAvatarImg.style.objectPosition = def.cssObjPos || '50% 20%';
      }
    } else {
      dom.bossGuardRow.style.display = 'none';
      dom.bossFightRow.style.display = 'none';
      dom.bossVictoryRow.style.display = 'flex';
      dom.bossVictoryText.textContent = '🏆 已击败【' + (def.shortName || def.name) + '】！捡完战利品点此返回';
    }
  }

  function updateBossAI(dt) {
    const arena = state.bossArena;
    if (!arena || arena.phase !== 'boss' || !arena.boss) return;
    const boss = arena.boss;
    const def = MJData.BOSSES_BY_ID[boss.id];
    const p = state.player;

    if (boss.hitFlash > 0) boss.hitFlash = Math.max(0, boss.hitFlash - dt);
    if (boss.snapFlash > 0) boss.snapFlash = Math.max(0, boss.snapFlash - dt);

    // 走位巡游（在竞技场右半/中后部灵活游走）
    const speedMult = boss.phase >= 2 ? 1.35 : 1.0;
    const targetX = arena.width * 0.68 + Math.sin(state.time * 0.9 * speedMult) * 230;
    const targetY = arena.height * 0.5 + Math.cos(state.time * 1.25 * speedMult) * 210;
    const dx = targetX - boss.x;
    const dy = targetY - boss.y;
    const dist = Math.hypot(dx, dy) || 1;
    const spd = def.speed * speedMult;
    boss.x += (dx / dist) * Math.min(dist, spd * dt);
    boss.y += (dy / dist) * Math.min(dist, spd * dt);
    boss.x = Math.max(120, Math.min(arena.width - 120, boss.x));
    boss.y = Math.max(110, Math.min(arena.height - 110, boss.y));

    // 接触碰撞检测
    if (Math.hypot(p.x - boss.x, p.y - boss.y) < boss.radius + 24) {
      const ang = Math.atan2(p.y - boss.y, p.x - boss.x);
      damagePlayer(18 + def.layer * 4, 8, 12, def.shortName || def.name, Math.cos(ang) * 340, Math.sin(ang) * 320);
    }

    // 定时刷梗弹幕
    if (state.bossArena !== arena || state.paused || arena.phase !== 'boss' || p.emergencyAscent) return;
    arena.danmakuTimer -= dt;
    if (arena.danmakuTimer <= 0 && def.battleDanmaku) {
      arena.danmakuTimer = rand(4.5, 7.0);
      emitDanmaku(pickRandom(def.battleDanmaku), 'boss');
    }

    // 延迟连发队列（如雪莲十字飞镖连射）
    for (let i = boss.burstQueue.length - 1; i >= 0; i--) {
      const item = boss.burstQueue[i];
      item.delay -= dt;
      if (item.delay <= 0) {
        item.fn();
        boss.burstQueue.splice(i, 1);
      }
    }

    // 技能施放节奏
    boss.skillTimer -= dt;
    if (boss.skillTimer > 0) return;

    const aimAng = Math.atan2(p.y - boss.y, p.x - boss.x);
    boss.skillIndex += 1;

    if (boss.id === 'boss_sun') {
      boss.skillTimer = 2.3;
      if (boss.skillIndex % 2 === 1) {
        // 丢臭鞋扇形弹幕
        MJAudio.playBossAttack('shoe');
        for (let k = -2; k <= 2; k++) {
          const a = aimAng + k * 0.22;
          state.enemyProjectiles.push({ source: boss,
            kind: 'shoe',
            x: boss.x,
            y: boss.y,
            vx: Math.cos(a) * 265,
            vy: Math.sin(a) * 265,
            radius: 11,
            dmg: 14,
            o2Min: 6,
            o2Max: 8,
            spin: k,
            life: 4.0
          });
        }
      } else {
        // 抽象带带冲击波
        MJAudio.playBossAttack('snap');
        arena.shockwaves.push({
          x: boss.x,
          y: boss.y,
          radius: boss.radius,
          maxRadius: 340,
          speed: 250,
          thickness: 12,
          color: '#4ade80',
          dmg: 17,
          o2Min: 7,
          o2Max: 9,
          hitPlayer: false
        });
      }
    } else if (boss.id === 'boss_xuelian') {
      boss.skillTimer = 2.15;
      const mod = boss.skillIndex % 3;
      if (mod === 1) {
        // 冰晶花瓣散射弹幕
        MJAudio.playBossAttack('petal');
        const count = 10;
        const offset = state.time;
        for (let k = 0; k < count; k++) {
          const a = offset + (k * Math.PI * 2) / count;
          state.enemyProjectiles.push({ source: boss,
            kind: 'petal',
            x: boss.x,
            y: boss.y,
            vx: Math.cos(a) * 235,
            vy: Math.sin(a) * 235,
            angle: a,
            radius: 10,
            dmg: 18,
            o2Min: 7,
            o2Max: 9,
            life: 4.5
          });
        }
      } else if (mod === 2) {
        // 十字飞镖三连射
        for (let b = 0; b < 3; b++) {
          boss.burstQueue.push({
            delay: b * 0.22,
            fn: function () {
              if (!arena.boss) return;
              MJAudio.playBossAttack('shuriken');
              const ang = Math.atan2(state.player.y - arena.boss.y, state.player.x - arena.boss.x);
              [-0.14, 0, 0.14].forEach(function (sp) {
                state.enemyProjectiles.push({ source: boss,
                  kind: 'shuriken',
                  x: arena.boss.x,
                  y: arena.boss.y,
                  vx: Math.cos(ang + sp) * 330,
                  vy: Math.sin(ang + sp) * 330,
                  radius: 11,
                  dmg: 20,
                  o2Min: 8,
                  o2Max: 10,
                  life: 3.6
                });
              });
            }
          });
        }
      } else {
        // 寒霜减速圈
        MJAudio.playBossAttack('frost');
        arena.frostZones.push({
          x: Math.max(120, Math.min(arena.width - 120, p.x + rand(-40, 40))),
          y: Math.max(120, Math.min(arena.height - 120, p.y + rand(-40, 40))),
          radius: 115,
          life: 5.0
        });
      }
    } else if (boss.id === 'boss_miejianguo') {
      const p2 = boss.phase >= 2;
      boss.skillTimer = p2 ? 1.7 : 2.25;
      const mod = boss.skillIndex % 3;
      if (mod === 1) {
        // 响指紫环扩散弹幕（无限手套六宝石齐闪！）
        boss.snapFlash = 1.0;
        MJAudio.playBossAttack('snap');
        state.screenShake = Math.max(state.screenShake, 0.35);
        arena.shockwaves.push({
          x: boss.x + boss.radius + 18,
          y: boss.y,
          radius: 26,
          maxRadius: p2 ? 480 : 390,
          speed: p2 ? 320 : 265,
          thickness: 14,
          color: '#e879f9',
          dmg: 22,
          o2Min: 9,
          o2Max: 11,
          hitPlayer: false
        });
        const orbCount = p2 ? 14 : 10;
        for (let k = 0; k < orbCount; k++) {
          const a = aimAng + (k * Math.PI * 2) / orbCount;
          state.enemyProjectiles.push({ source: boss,
            kind: 'snap_orb',
            x: boss.x + boss.radius + 18,
            y: boss.y,
            vx: Math.cos(a) * (p2 ? 285 : 240),
            vy: Math.sin(a) * (p2 ? 285 : 240),
            radius: 10,
            dmg: 22,
            o2Min: 9,
            o2Max: 12,
            life: 4.2
          });
        }
      } else if (mod === 2) {
        // 六宝石激光束（预警 -> 扫射）
        boss.snapFlash = 0.85;
        MJAudio.playBossAttack('laser');
        arena.lasers.push({
          x: boss.x + boss.radius + 16,
          y: boss.y,
          angle: aimAng,
          sweepSpeed: (Math.random() < 0.5 ? 1 : -1) * (p2 ? 0.36 : 0.24),
          phase: 'warn',
          timer: 0.85,
          dmg: 26,
          o2Min: 10,
          o2Max: 12
        });
      } else {
        // 召唤滚木小弟（最多同时存活 3 只）
        const aliveMinions = state.enemies.filter(function (e) { return !e.dead; }).length;
        if (aliveMinions < 3) {
          const count = Math.min(2, 3 - aliveMinions);
          for (let m = 0; m < count; m++) {
            state.enemies.push(createEnemy('void_gunmu_wraith', boss.x - 70, boss.y + (m === 0 ? -90 : 90), {
              minX: 90,
              maxX: arena.width - 90,
              isGuard: false
            }));
          }
          addFloatingText(boss.x, boss.y - boss.radius - 28, '召唤滚木小弟！', '#c084fc', 16, true);
        } else {
          // 场上有足够小弟则补一波精准响指弹
          boss.snapFlash = 0.8;
          for (let k = -2; k <= 2; k++) {
            const a = aimAng + k * 0.16;
            state.enemyProjectiles.push({ source: boss,
              kind: 'snap_orb',
              x: boss.x,
              y: boss.y,
              vx: Math.cos(a) * 300,
              vy: Math.sin(a) * 300,
              radius: 10,
              dmg: 21,
              o2Min: 9,
              o2Max: 11,
              life: 3.5
            });
          }
        }
      }
    }
  }

  // 自动寻找附近最佳抓取目标（移动端抓钩按钮辅助）
  function findAutoAimTarget() {
    const p = state.player;
    const clawCfg = MJData.getUpgradeValue(save.upgrades, 'claw');
    const maxRange = clawCfg.range * 1.12;
    const refAngle = (input.joy.active && input.joy.mag > 0.15)
      ? Math.atan2(input.joy.y, input.joy.x)
      : p.aimAngle;

    let best = null;
    let bestScore = Infinity;

    for (let i = 0; i < state.entities.length; i++) {
      const ent = state.entities[i];
      if (ent.collected) continue;
      const bobY = Math.sin(state.time * 2.2 + ent.phase) * 4;
      const dx = ent.x - p.x;
      const dy = (ent.y + bobY) - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist > maxRange) continue;
      const ang = Math.atan2(dy, dx);
      let diff = Math.abs(ang - refAngle);
      if (diff > Math.PI) diff = Math.PI * 2 - diff;
      if (diff > Math.PI * 0.58 && dist > maxRange * 0.68) continue;
      const score = dist + diff * 95;
      if (score < bestScore) {
        bestScore = score;
        best = ent;
      }
    }
    return best;
  }

  function fireClawFromTouchButton() {
    if (!state.started || state.paused || state.player.emergencyAscent) return;
    MJAudio.unlock();
    const target = findAutoAimTarget();
    if (target) {
      const bobY = Math.sin(state.time * 2.2 + target.phase) * 4;
      const dx = target.x - state.player.x;
      const dy = (target.y + bobY) - state.player.y;
      state.player.aimAngle = Math.atan2(dy, dx);
      if (Math.abs(dx) > 6) state.player.facing = dx >= 0 ? 1 : -1;
    } else if (input.joy.active && input.joy.mag > 0.15) {
      state.player.aimAngle = Math.atan2(input.joy.y, input.joy.x);
    }
    fireClaw();
  }

  // 移动端直觉点屏：轻点敌人发射 67 鱼雷，轻点物资发射抓钩！
  function handleCanvasTap(sx, sy) {
    if (!state.started || state.paused || state.player.emergencyAscent) return;
    MJAudio.unlock();
    const worldPt = screenToWorld(sx, sy);
    if(global.MJStory && MJStory.tap(worldPt)) return;
    const snapRadius = 56 / (state.camera.zoom || 1);

    // 1) 优先检测是否轻点在 Boss 或小怪身上 -> 朝敌人发射 67 鱼雷
    let tappedEnemy = null;
    let bestEd = snapRadius + 16;
    if (state.mode === 'boss_arena' && state.bossArena && state.bossArena.boss && state.bossArena.boss.hp > 0) {
      const b = state.bossArena.boss;
      const d = Math.hypot(b.x - worldPt.x, b.y - worldPt.y);
      if (d < b.radius + snapRadius) {
        tappedEnemy = b;
        bestEd = d;
      }
    }
    for (let i = 0; i < state.enemies.length; i++) {
      const en = state.enemies[i];
      if (en.dead) continue;
      const d = Math.hypot(en.x - worldPt.x, en.y - worldPt.y);
      if (d < en.radius + snapRadius && d < bestEd) {
        bestEd = d;
        tappedEnemy = en;
      }
    }
    if (tappedEnemy) {
      const ang = Math.atan2(tappedEnemy.y - state.player.y, tappedEnemy.x - state.player.x);
      state.player.aimAngle = ang;
      fireTorpedo(ang);
      return;
    }

    // 2) 否则朝物资或点击方向发射抓钩
    let targetX = worldPt.x;
    let targetY = worldPt.y;
    let nearest = null;
    let nearestDist = snapRadius;
    for (let i = 0; i < state.entities.length; i++) {
      const ent = state.entities[i];
      if (ent.collected) continue;
      const bobY = Math.sin(state.time * 2.2 + ent.phase) * 4;
      const d = Math.hypot(ent.x - worldPt.x, (ent.y + bobY) - worldPt.y);
      if (d < nearestDist) {
        nearestDist = d;
        nearest = { x: ent.x, y: ent.y + bobY };
      }
    }
    if (nearest) {
      targetX = nearest.x;
      targetY = nearest.y;
    }

    const dx = targetX - state.player.x;
    const dy = targetY - state.player.y;
    if (dx * dx + dy * dy > 4) {
      state.player.aimAngle = Math.atan2(dy, dx);
      if (Math.abs(dx) > 6) state.player.facing = dx >= 0 ? 1 : -1;
    }
    spawnParticles(targetX, targetY, 6, {
      color: '#38bdf8',
      minSpeed: 18,
      maxSpeed: 56,
      minSize: 2,
      maxSize: 3.5,
      minDecay: 1.8,
      maxDecay: 2.6
    });
    fireClaw();
  }

  function fireClaw() {
    if (!state.started || state.paused || state.player.emergencyAscent) return;
    if (state.claw.state !== 'idle') return;

    const clawCfg = MJData.getUpgradeValue(save.upgrades, 'claw');
    const p = state.player;
    const angle = p.aimAngle;

    state.claw.state = 'extending';
    state.claw.x = p.x + Math.cos(angle) * 20;
    state.claw.y = p.y + Math.sin(angle) * 20;
    state.claw.angle = angle;
    state.claw.vx = Math.cos(angle) * clawCfg.speed;
    state.claw.vy = Math.sin(angle) * clawCfg.speed;
    state.claw.traveled = 0;
    state.claw.maxRange = clawCfg.range;
    state.claw.caught = null;
    MJAudio.playClawShoot();
  }

  function triggerSonar() {
    if (!state.started || state.paused || state.player.emergencyAscent) return;
    if (state.sonarCooldown > 0) {
      showToast('📡 声呐冷却中，还需 ' + state.sonarCooldown.toFixed(1) + ' 秒', '', 1600);
      return;
    }

    const sonarCfg = MJData.getUpgradeValue(save.upgrades, 'sonar');
    state.sonarCooldown = sonarCfg.cooldown;
    MJAudio.playSonar();

    state.sonarWaves.push({
      x: state.player.x,
      y: state.player.y,
      radius: 16,
      maxRadius: sonarCfg.radius,
      alpha: 1.0
    });

    state.entities.forEach(function(e){if(e.kind==='part'&&!e.collected)e.sonarTimer=sonarCfg.duration;});
    let revealedGunmu = 0;
    let revealedRare = 0;
    state.entities.forEach(function (ent) {
      if (ent.collected) return;
      const dx = ent.x - state.player.x;
      const dy = ent.y - state.player.y;
      if (dx * dx + dy * dy <= sonarCfg.radius * sonarCfg.radius) {
        ent.sonarTimer = sonarCfg.duration;
        const def = MJData.ITEMS_BY_ID[ent.itemId];
        if (def) {
          if (def.isGunmu && ent.kind !== 'item') revealedGunmu++;
          if (def.rarity >= 4) revealedRare++;
        }
      }
    });

    let info = '📡 声呐扫描完成！';
    if (revealedRare > 0) info += ' 发现 ' + revealedRare + ' 个高星秘宝！';
    if (revealedGunmu > 0) info += ' 已标出 ' + revealedGunmu + ' 个滚木伪装！';
    showToast(info, '', 2600);
    if (Math.random() < 0.6) emitDanmaku(pickRandom(MJData.EVENT_DANMAKU.sonarPing));
  }

  function getCargoStats() {
    let weight = 0;
    let value = 0;
    for (let i = 0; i < state.cargo.length; i++) {
      weight += state.cargo[i].weight;
      value += state.cargo[i].value;
    }
    return { weight: weight, value: value };
  }

  // 主物理与战斗更新循环
  function update(dt) {
    if(state.started&&!state.paused&&!state.player.emergencyAscent)state.entities.forEach(function(e){if(e.kind==='part'&&!e.collected&&state.cargo.length<state.cargoMax&&Math.hypot(e.x-state.player.x,e.y-state.player.y)<40){e.collected=true;handleCollectedEntity(e);}});
    state.time += dt;

    if (state.damageFlash > 0) state.damageFlash = Math.max(0, state.damageFlash - dt * 1.8);
    if (state.screenShake > 0) state.screenShake = Math.max(0, state.screenShake - dt * 1.9);
    if (state.legendaryFlash > 0) state.legendaryFlash = Math.max(0, state.legendaryFlash - dt);
    if (state.legendaryBannerTimer > 0) {
      state.legendaryBannerTimer -= dt;
      if (state.legendaryBannerTimer <= 0) dom.legendaryBanner.classList.remove('visible');
    }

    if (!state.started || state.paused) return;

    if(state.hitStop>0){state.hitStop=Math.max(0,state.hitStop-dt);return;}
    state.parryWindow=Math.max(0,state.parryWindow-dt);
    state.parryCooldown=Math.max(0,state.parryCooldown-dt);
    state.warpCooldown=Math.max(0,state.warpCooldown-dt);
    if(state.warpCharge>0){state.warpCharge-=dt;if(state.warpCharge<=0){completeWarp();return;}}
    if(global.MJStory && MJStory.update(dt)) return;
    const p = state.player;
    // Combat callbacks may replace collections, enter dialogue, or leave the arena.
    // End this update transaction immediately; the next frame owns the new state.
    const frameArena = state.bossArena, frameMode = state.mode;
    const framePhase = frameArena && frameArena.phase;
    const frameEnemies = state.enemies, frameTorpedoes = state.torpedoes;
    const frameProjectiles = state.enemyProjectiles, frameAscent = p.emergencyAscent;
    const combatChanged = () => state.paused || state.mode !== frameMode ||
      state.bossArena !== frameArena || (frameArena && frameArena.phase !== framePhase) ||
      state.enemies !== frameEnemies || state.torpedoes !== frameTorpedoes ||
      state.enemyProjectiles !== frameProjectiles || p.emergencyAscent !== frameAscent;
    const clawCfg = MJData.getUpgradeValue(save.upgrades, 'claw');
    const thrusterMult = MJData.getUpgradeValue(save.upgrades, 'thruster');
    const cargoCfg = MJData.getUpgradeValue(save.upgrades, 'cargo');
    const bonuses = getRelicBonuses();

    if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);
    if (state.sonarCooldown > 0) state.sonarCooldown = Math.max(0, state.sonarCooldown - dt);
    if (state.torpedoCooldown > 0) state.torpedoCooldown = Math.max(0, state.torpedoCooldown - dt);

    // 1. 玩家移动（紧急弹射 vs 正常巡航）
    if (p.emergencyAscent) {
      const dx = WORLD.boatX - p.x;
      const dy = (WORLD.surfaceY + 26) - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 28) {
        p.x = WORLD.boatX;
        p.y = WORLD.surfaceY + 28;
        p.vx = 0;
        p.vy = 0;
        p.emergencyAscent = false;
        state.oxygen = state.maxOxygen;
        state.hp = state.maxHp;
        updateHullLeakLevel();
        settleCargo(true);
      } else {
        const spd = Math.min(780, dist / dt);
        p.x += (dx / dist) * spd * dt;
        p.y += (dy / dist) * spd * dt;
        if (Math.random() < 0.7) {
          spawnParticles(p.x, p.y + 12, 2, { kind: 'bubble', minSpeed: 10, maxSpeed: 50, biasY: 40 });
        }
      }
    } else {
      let kax = 0;
      let kay = 0;
      if (input.keys.KeyW || input.keys.ArrowUp) kay -= 1;
      if (input.keys.KeyS || input.keys.ArrowDown) kay += 1;
      if (input.keys.KeyA || input.keys.ArrowLeft) kax -= 1;
      if (input.keys.KeyD || input.keys.ArrowRight) kax += 1;
      if (kax !== 0 && kay !== 0) {
        const inv = 1 / Math.SQRT2;
        kax *= inv;
        kay *= inv;
      }

      let ax = kax + (input.joy.active ? input.joy.x : 0);
      let ay = kay + (input.joy.active ? input.joy.y : 0);
      const mag = Math.hypot(ax, ay);
      if (mag > 1) {
        ax /= mag;
        ay /= mag;
      }

      const wantsBoost = (input.keys.ShiftLeft || input.keys.ShiftRight || input.touchBoost.active) && (mag > 0.05) && state.oxygen > 2;
      p.boosting = wantsBoost;

      // 检查是否踩在东洋雪莲寒霜减速圈内
      let frostSlow = 1.0;
      if (state.mode === 'boss_arena' && state.bossArena && state.bossArena.frostZones) {
        for (let i = 0; i < state.bossArena.frostZones.length; i++) {
          const fz = state.bossArena.frostZones[i];
          if (Math.hypot(p.x - fz.x, p.y - fz.y) < fz.radius) {
            frostSlow = 0.55;
            break;
          }
        }
      }

      // 精确校准巡航速度：Lv.0 满速 = 130 px/s（下潜 300m ≈ 11 秒）
      const cStats = getCargoStats();
      const rawWeightPenalty = Math.min(0.42, cStats.weight * 0.032 * (1 - cargoCfg.dragReduce));
      const boostFactor = wantsBoost ? 1.58 : 1.0;
      const maxSpeed = WORLD.baseCruiseSpeed * thrusterMult * bonuses.speedMult * (1 - rawWeightPenalty) * boostFactor * frostSlow * (state.warpCharge>0 ? 0.65 : 1);
      const targetVx = ax * maxSpeed;
      const targetVy = ay * maxSpeed;
      const dampK = 6.5;
      const alpha = 1 - Math.exp(-dampK * dt);
      p.vx += (targetVx - p.vx) * alpha;
      p.vy += (targetVy - p.vy) * alpha;

      // 主海域深海暗流推力
      if (state.mode === 'ocean') {
        for (let i = 0; i < state.currents.length; i++) {
          const cur = state.currents[i];
          if (Math.abs(p.x - cur.x) < cur.w / 2 && Math.abs(p.y - cur.y) < cur.h / 2) {
            p.vx += cur.dir * cur.strength * dt;
          }
        }
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (state.mode === 'boss_arena' && state.bossArena) {
        const aw = state.bossArena.width;
        const ah = state.bossArena.height;
        p.x = Math.max(36, Math.min(aw - 36, p.x));
        p.y = Math.max(36, Math.min(ah - 36, p.y));
      } else {
        const halfW = WORLD.halfW - 34;
        if (p.x < -halfW) { p.x = -halfW; p.vx = 0; }
        if (p.x > halfW) { p.x = halfW; p.vx = 0; }
        if (p.y < WORLD.surfaceY + 14) { p.y = WORLD.surfaceY + 14; p.vy = Math.max(0, p.vy); }
        if (p.y > WORLD.maxY - 26) { p.y = WORLD.maxY - 26; p.vy = Math.min(0, p.vy); }
      }

      if (Math.abs(ax) > 0.1) p.facing = ax > 0 ? 1 : -1;

      if (input.mouseActive && !input.joy.active) {
        const worldM = screenToWorld(input.mouseScreenX, input.mouseScreenY);
        p.aimAngle = Math.atan2(worldM.y - p.y, worldM.x - p.x);
      } else if (mag > 0.12) {
        p.aimAngle = Math.atan2(ay, ax);
      }

      state.autoAimTarget = state.touchControlsActive ? findAutoAimTarget() : null;
      state.autoEnemyTarget = state.touchControlsActive ? findNearestEnemyTarget(620) : null;

      if ((ax !== 0 || ay !== 0) && Math.random() < (wantsBoost ? 0.65 : 0.22)) {
        state.particles.push({
          kind: 'bubble',
          x: p.x - p.facing * 30 + rand(-4, 4),
          y: p.y + rand(-6, 6),
          vx: -p.facing * rand(20, 65),
          vy: -rand(15, 45),
          size: rand(2, wantsBoost ? 5.5 : 3.6),
          alpha: 0.85,
          decay: rand(0.7, 1.3)
        });
      }

      // 船体破损持续漏氧冒泡视觉
      if (state.hullLeakLevel > 0 && Math.random() < (state.hullLeakLevel === 2 ? 0.45 : 0.18)) {
        state.particles.push({
          kind: 'bubble',
          x: p.x + rand(-14, 10),
          y: p.y + rand(-8, 8),
          vx: rand(-18, 18),
          vy: -rand(35, 70),
          size: rand(2.5, state.hullLeakLevel === 2 ? 5.5 : 3.8),
          color: state.hullLeakLevel === 2 ? '#f87171' : '#fde68a',
          alpha: 0.9,
          decay: 1.0
        });
      }
    }

    p.cargoCount = state.cargo.length;

    // 2. 区块流式切换（主海域模式下仅激活玩家周围 5x5 区块）
    if (state.mode === 'ocean') {
      refreshActiveChunks(false);
    }

    // 3. 深度、海域、水压与精确氧气消耗（含低耐久漏氧联动 + 海水过滤器加成 + 换气泡泡泉）
    if (state.mode === 'ocean') {
      state.depthMeters = Math.max(0, (p.y - WORLD.surfaceY) / WORLD.pxPerMeter);
      if (state.depthMeters > save.stats.maxDepth) {
        save.stats.maxDepth = Math.round(state.depthMeters);
      }
      if (state.depthMeters > 45) state.wasDeep = true;

      const zone = MJData.getZoneByDepth(state.depthMeters);
      state.overPressure = state.depthMeters > state.safeDepth;
      state.atDock = state.depthMeters <= WORLD.dockDepthMeters && Math.abs(p.x - WORLD.boatX) <= WORLD.dockRadiusX;

      // 检测靠近 Boss 传送门
      state.nearPortal = null;
      for (let i = 0; i < MJData.BOSS_PORTALS.length; i++) {
        const pt = MJData.BOSS_PORTALS[i];
        if (Math.hypot(p.x - pt.x, p.y - pt.y) < 135) {
          state.nearPortal = pt;
          break;
        }
      }

      if (!p.emergencyAscent) {
        if (state.atDock) {
          state.oxygen = state.maxOxygen;
          state.hp = state.maxHp;
          updateHullLeakLevel();
          if (state.cargo.length > 0) {
            settleCargo(false);
          } else if (state.wasDeep) {
            state.wasDeep = false;
            resetChunksForNextDive();
          }
        } else if (state.depthMeters <= WORLD.surfaceBreathDepth) {
          state.oxygen = Math.min(state.maxOxygen, state.oxygen + 55 * dt);
        } else {
          let drain = WORLD.baseO2Drain * zone.pressureRate * bonuses.o2DrainMult;
          if (state.hullLeakLevel === 2) drain *= 1.60;
          else if (state.hullLeakLevel === 1) drain *= 1.25;
          if (p.boosting) drain += 2.6 * bonuses.boostO2Mult;
          if (state.overPressure && state.warpCharge<=0) {
            const excess = state.depthMeters - state.safeDepth;
            drain += 2.6 + excess * 0.025;
            state.hp = Math.max(0, state.hp - (2.8 + excess * 0.014) * dt);
            updateHullLeakLevel();
          }
          const netDrain = Math.max(0, drain - bonuses.o2RegenPerSec);
          state.oxygen = Math.max(0, state.oxygen - (state.warpCharge>0 ? 0 : netDrain) * dt);
          if (state.hp <= 0) triggerEmergencyEject('hp');
          else if (state.oxygen <= 0) triggerEmergencyEject('oxygen');
        }
      }

      // 更新间歇性海底换气泡泡泉
      for (let i = 0; i < state.vents.length; i++) {
        const v = state.vents[i];
        v.cycleTime = (v.cycleTime + dt) % (v.activeDur + v.restDur);
        v.active = v.cycleTime < v.activeDur;
        if (v.active && !p.emergencyAscent) {
          if (Math.abs(p.x - v.x) < 42 && p.y <= v.y + 15 && p.y >= v.y - 145) {
            state.oxygen = Math.min(state.maxOxygen, state.oxygen + 24 * dt);
            if (Math.random() < 0.16) MJAudio.playBubble();
          }
        }
      }
    } else if (state.mode === 'boss_arena' && state.bossArena) {
      // Boss 空间内保留当前层耗氧（胜利后暂停耗氧方便捡战利品）
      state.atDock = false;
      state.overPressure = false;
      const arena = state.bossArena;
      const zone = MJData.ZONES[Math.max(0, Math.min(2, arena.layer - 1))];
      if (!p.emergencyAscent && arena.phase !== 'victory') {
        state.arenaO2Timer=(state.arenaO2Timer||0)+dt;
        if(state.arenaO2Timer>5){state.arenaO2Timer=0;state.o2Pickups.push({x:Math.max(60,Math.min(arena.width-60,state.player.x+(state.player.x<arena.width/2?100:-100))),y:Math.max(60,Math.min(arena.height-60,state.player.y)),amount:40,radius:18,phase:0,life:15});}
        let drain = WORLD.baseO2Drain * zone.pressureRate * bonuses.o2DrainMult * 0.85;
        if (state.hullLeakLevel === 2) drain *= 1.60;
        else if (state.hullLeakLevel === 1) drain *= 1.25;
        if (p.boosting) drain += 2.4 * bonuses.boostO2Mult;
        const netDrain = Math.max(0, drain - bonuses.o2RegenPerSec);
        state.oxygen = Math.max(0, state.oxygen - (state.warpCharge>0 ? 0 : netDrain) * dt);
        if (state.hp <= 0) triggerEmergencyEject('hp');
        else if (state.oxygen <= 0) triggerEmergencyEject('oxygen');
      }

      // 胜利后游入顶部返回传送门可直接离开
      if (arena.phase === 'victory' && Math.hypot(p.x - arena.width / 2, p.y - 130) < 64) {
        exitBossArena();
        return;
      }
    }

    if (combatChanged()) return;

    // 4. 更新机械抓钩
    const claw = state.claw;
    if (claw.state === 'extending') {
      const stepX = claw.vx * dt;
      const stepY = claw.vy * dt;
      claw.x += stepX;
      claw.y += stepY;
      claw.traveled += Math.hypot(stepX, stepY);

      for (let i = 0; i < state.entities.length; i++) {
        const ent = state.entities[i];
        if (ent.collected) continue;
        const bobY = Math.sin(state.time * 2.2 + ent.phase) * 4;
        const dist = Math.hypot(claw.x - ent.x, claw.y - (ent.y + bobY));
        if (dist <= ent.radius + 14) {
          const itemDef = MJData.ITEMS_BY_ID[ent.itemId];
          const knownGunmu = ent.kind === 'item' && itemDef && itemDef.isGunmu;
          if (state.cargo.length >= state.cargoMax && !knownGunmu) {
            showToast('📦 货舱已满！请先游回海面 67 补给船结算！', '', 2200);
            claw.state = 'retracting';
            break;
          }
          ent.collected = true;
          claw.caught = ent;
          claw.state = 'retracting';
          MJAudio.playClawHit();
          break;
        }
      }

      const maxBoundY = state.mode === 'boss_arena' && state.bossArena ? state.bossArena.height - 10 : WORLD.maxY - 6;
      const minBoundY = state.mode === 'boss_arena' ? 10 : WORLD.surfaceY + 4;
      if (claw.traveled >= claw.maxRange || claw.y <= minBoundY || claw.y >= maxBoundY) {
        claw.state = 'retracting';
      }
    } else if (claw.state === 'retracting') {
      const dx = p.x - claw.x;
      const dy = p.y - claw.y;
      const dist = Math.hypot(dx, dy);
      let pullSpeed = clawCfg.speed * 1.1 * clawCfg.pull;
      if (claw.caught) {
        const def = MJData.ITEMS_BY_ID[claw.caught.itemId];
        const w = def ? def.weight : 1;
        pullSpeed = (clawCfg.speed * 0.85 * clawCfg.pull) / (1 + w * 0.28);
      }
      if (dist <= pullSpeed * dt + 20) {
        if (claw.caught) {
          handleCollectedEntity(claw.caught);
          claw.caught = null;
        }
        claw.state = 'idle';
      } else {
        claw.x += (dx / dist) * pullSpeed * dt;
        claw.y += (dy / dist) * pullSpeed * dt;
        claw.angle = Math.atan2(-dy, -dx);
      }
    }

    // 5. 更新玩家 67 鱼雷（含轻微/高级追踪偏转 + 范围溅射）
    for (let i = state.torpedoes.length - 1; i >= 0; i--) {
      const tp = state.torpedoes[i];
      tp.life -= dt;
      if (tp.life <= 0) {
        state.torpedoes.splice(i, 1);
        continue;
      }

      // 追踪偏转
      const homeTarget = findNearestEnemyTarget(tp.tier >= 4 ? 520 : 300);
      if (homeTarget && tp.homing > 0) {
        const desired = Math.atan2(homeTarget.y - tp.y, homeTarget.x - tp.x);
        let diff = desired - tp.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const maxTurn = (tp.tier >= 4 ? 5.2 : 1.8) * tp.homing * dt;
        tp.angle += Math.max(-maxTurn, Math.min(maxTurn, diff));
        tp.vx = Math.cos(tp.angle) * tp.speed;
        tp.vy = Math.sin(tp.angle) * tp.speed;
      }

      tp.x += tp.vx * dt;
      tp.y += tp.vy * dt;

      if (Math.random() < 0.45) {
        state.particles.push({
          kind: 'bubble',
          x: tp.x - Math.cos(tp.angle) * 14,
          y: tp.y - Math.sin(tp.angle) * 14,
          vx: rand(-12, 12),
          vy: rand(-18, 6),
          size: rand(1.8, 3.6),
          alpha: 0.7,
          decay: 1.8
        });
      }

      let hit = false;
      // 检测命中 Boss
      if (state.mode === 'boss_arena' && state.bossArena && state.bossArena.boss && state.bossArena.boss.hp > 0) {
        const b = state.bossArena.boss;
        if (Math.hypot(tp.x - b.x, tp.y - b.y) < b.radius + 14) {
          damageBoss(tp.dmg, false);
          if (combatChanged()) return;
          hit = true;
        }
      }
      // 检测命中敌怪
      if (!hit) {
        for (let j = 0; j < state.enemies.length; j++) {
          const en = state.enemies[j];
          if (en.dead) continue;
          if (Math.hypot(tp.x - en.x, tp.y - en.y) < en.radius + 14) {
            damageEnemy(en, tp.dmg, false);
            if (combatChanged()) return;
            hit = true;
            break;
          }
        }
      }

      if (hit) {
        MJAudio.playTorpedoHit(tp.splash > 0);
        spawnParticles(tp.x, tp.y, tp.splash > 0 ? 18 : 10, {
          colors: ['#ef4444', '#facc15', '#38bdf8', '#ffffff'],
          minSpeed: 40,
          maxSpeed: tp.splash > 0 ? 210 : 140
        });
        if (tp.splash > 0) {
          state.particles.push({
            kind: 'ring',
            x: tp.x,
            y: tp.y,
            vx: 0,
            vy: 0,
            size: tp.splash * 0.65,
            color: '#fb923c',
            alpha: 0.9,
            decay: 3.2
          });
          // 溅射伤害附近其他敌人
          for (let j = 0; j < state.enemies.length; j++) {
            const en = state.enemies[j];
            if (en.dead) continue;
            const d = Math.hypot(tp.x - en.x, tp.y - en.y);
            if (d > en.radius + 14 && d <= tp.splash + en.radius) {
              damageEnemy(en, tp.splashDmg, true);
              if (combatChanged()) return;
            }
          }
        }
        state.torpedoes.splice(i, 1);
      }
    }

    // 6. 更新补氧泡泡拾取（游近自动吸附拾取）
    for (let i = state.o2Pickups.length - 1; i >= 0; i--) {
      const orb = state.o2Pickups[i];
      orb.life -= dt;
      if (orb.life <= 0) {
        state.o2Pickups.splice(i, 1);
        continue;
      }
      const d = Math.hypot(p.x - orb.x, p.y - orb.y);
      if (d < 130) {
        orb.x += ((p.x - orb.x) / (d || 1)) * 220 * dt;
        orb.y += ((p.y - orb.y) / (d || 1)) * 220 * dt;
      }
      if (d < 34) {
        const gain = orb.amount || 16;
        state.oxygen = Math.min(state.maxOxygen, state.oxygen + gain);
        MJAudio.playBubbleRefill();
        addFloatingText(p.x, p.y - 26, '+ ' + gain + ' 氧气', '#67e8f9', 15, true);
        state.o2Pickups.splice(i, 1);
      }
    }

    // 7. 更新敌怪 AI 与玩家碰撞
    for (let i = 0; i < state.enemies.length; i++) {
      const en = state.enemies[i];
      if (en.dead) continue;
      if (en.hitFlash > 0) en.hitFlash = Math.max(0, en.hitFlash - dt);
      if (en.speechTimer > 0) en.speechTimer = Math.max(0, en.speechTimer - dt);

      const def = MJData.ENEMIES_BY_ID[en.type] || MJData.ENEMIES_BY_ID.box_lunch_fish;
      const distP = Math.hypot(p.x - en.x, p.y - en.y);

      en.alert = !state.atDock && distP < 420;
      const pursuing = en.isGuard || (!state.atDock && (distP < 310 || (en.hp < en.maxHp && distP < 1450)));
      if(en.chasing && !pursuing){en.baseY=en.y;en.minX=en.x-260;en.maxX=en.x+260;}
      en.chasing = pursuing;
      const angles = {box_lunch_fish:.45,gunmu_jelly:.65,sausage_eel:.55,jellyfish:.60,lecturer_stone:.55,abyss_antman_sentry:.45,void_gunmu_wraith:.55};
      const ang = Math.atan2(p.y-en.y,p.x-en.x);
      en.recovery=Math.max(0,(en.recovery||0)-dt);
      en.stun=Math.max(0,(en.stun||0)-dt);
      if(en.dash>0){
        en.dash-=dt;en.x+=Math.cos(en.aim)*650*dt;en.y+=Math.sin(en.aim)*650*dt;
        if(Math.hypot(p.x-en.x,p.y-en.y)<en.radius+40 && state.parryWindow>0){
          en.dash=0;en.stun=1;en.x-=Math.cos(en.aim)*65;en.y-=Math.sin(en.aim)*65;
          damageEnemy(en,45,false);
          if (combatChanged()) return;
          parryFeedback(true);
        }
        if(en.dash<=0)en.recovery=.8;
      }else if(en.windup>0){
        en.windup-=dt;
        if(en.windup<=0){
          if(en.type==='sausage_eel')en.dash=.55;
          else {
            if(en.type==='abyss_antman_sentry'){en.x=en.landX;en.y=en.landY;}
            const cfg={box_lunch_fish:[1,145,'soup','#fbbf24'],gunmu_jelly:[3,115,'static','#bae6fd'],jellyfish:[2,195,'arc','#f0abfc'],lecturer_stone:[3,210,'rule','#f87171'],abyss_antman_sentry:[2,340,'needle','#ff4444'],void_gunmu_wraith:[3,65,'void','#c084fc']}[en.type];
            for(let j=0;j<cfg[0];j++){
              const offset=en.type==='gunmu_jelly'?j*Math.PI*2/3:(j-(cfg[0]-1)/2)*.26;
              const a=ang+offset;
              state.enemyProjectiles.push({kind:cfg[2],source:en,x:en.x,y:en.y,vx:Math.cos(a)*cfg[1],vy:Math.sin(a)*cfg[1],radius:8,color:cfg[3],dmg:def.damage,o2Min:def.o2LeakMin,o2Max:def.o2LeakMax,life:6,age:0,curve:(j===0?1:-1)*.35});
            }
            en.recovery=.65;
          }
          en.shootTimer=2.6;
        }
      }else if(!en.stun && !en.recovery){
        if(pursuing){
          const speed=def.speed*(distP<190?-0.35:distP>270? .75:0);
          en.vx=Math.cos(ang)*speed;en.vy=Math.sin(ang)*speed;
          en.x+=en.vx*dt;en.y+=en.vy*dt;
        }else{en.x+=en.vx*dt;if(en.x<en.minX||en.x>en.maxX)en.vx=-en.vx;en.y+=Math.sin(state.time+en.phase)*12*dt;}
        if(!state.atDock && distP<460){
          en.shootTimer-=dt;
          if(en.shootTimer<=0){en.windup=angles[en.type]||.55;en.warnDuration=en.windup;en.aim=ang;
            en.landX=en.x+Math.cos(ang)*Math.min(120,distP*.4);en.landY=en.y+Math.sin(ang)*Math.min(120,distP*.4);
          }
        }
      }
      en.cloaked=en.type==='void_gunmu_wraith' && en.shootTimer<1.3 && !en.windup && !en.recovery;
      if (state.mode === 'boss_arena' && state.bossArena) {
        en.x = Math.max(40, Math.min(state.bossArena.width - 40, en.x));
        en.y = Math.max(40, Math.min(state.bossArena.height - 40, en.y));
      }

      if(state.mode==='ocean')en.chunkKey=MJData.getChunkCoords(en.x,en.y).key;

      // 撞击玩家 -> 扣船体耐久 + 瞬喷 6~12 氧！
      if (!en.stun && !en.recovery && !p.emergencyAscent && p.invuln <= 0 && Math.hypot(p.x-en.x,p.y-en.y) < en.radius + 23) {
        const nx = (p.x - en.x) / (distP || 1);
        const ny = (p.y - en.y) / (distP || 1);
        if (en.type === 'lecturer_stone') {
          en.speechTimer = 2.6;
          MJAudio.playLecture();
          emitDanmaku(pickRandom(MJData.EVENT_DANMAKU.lecturerHit));
        } else if (en.type === 'jellyfish') {
          MJAudio.playZap();
          emitDanmaku(pickRandom(MJData.EVENT_DANMAKU.jellyHit));
        }
        damagePlayer(def.damage, def.o2LeakMin, def.o2LeakMax, def.name, nx * 340, ny * 310);
        if (combatChanged()) return;
      }
    }

    // 8. 更新 Boss AI、激光、冲击波、寒霜圈与敌方弹幕
    if (state.mode === 'boss_arena' && state.bossArena) {
      updateBossAI(dt);
      if (combatChanged()) return;
      const arena = state.bossArena;

      for (let i = arena.frostZones.length - 1; i >= 0; i--) {
        arena.frostZones[i].life -= dt;
        if (arena.frostZones[i].life <= 0) arena.frostZones.splice(i, 1);
      }

      for (let i = arena.shockwaves.length - 1; i >= 0; i--) {
        const sw = arena.shockwaves[i];
        if (sw.warning === undefined) sw.warning = 0.55;
        if (sw.warning > 0) { sw.warning -= dt; continue; }
        sw.radius += sw.speed * dt;
        if (!sw.hitPlayer && !p.emergencyAscent) {
          const d = Math.hypot(p.x - sw.x, p.y - sw.y);
          if (Math.abs(d - sw.radius) < 22) {
            sw.hitPlayer = true;
            const ang = Math.atan2(p.y - sw.y, p.x - sw.x);
            damagePlayer(sw.dmg, sw.o2Min, sw.o2Max, '冲击波', Math.cos(ang) * 320, Math.sin(ang) * 300);
            if (combatChanged()) return;
          }
        }
        if (sw.radius >= sw.maxRadius) arena.shockwaves.splice(i, 1);
      }

      for (let i = arena.lasers.length - 1; i >= 0; i--) {
        const lz = arena.lasers[i];
        lz.timer -= dt;
        if (lz.phase === 'warn') {
          if (lz.timer <= 0) {
            lz.phase = 'fire';
            lz.timer = 0.72;
            state.screenShake = Math.max(state.screenShake, 0.3);
          }
        } else {
          lz.angle += lz.sweepSpeed * dt;
          // 点到射线距离检测命中玩家
          const dx = p.x - lz.x;
          const dy = p.y - lz.y;
          const proj = dx * Math.cos(lz.angle) + dy * Math.sin(lz.angle);
          if (proj > 0 && proj < 1400) {
            const perp = Math.abs(-dx * Math.sin(lz.angle) + dy * Math.cos(lz.angle));
            if (perp < 26) {
              damagePlayer(lz.dmg, lz.o2Min, lz.o2Max, '六宝石激光', 0, 0);
              if (combatChanged()) return;
            }
          }
          if (lz.timer <= 0) arena.lasers.splice(i, 1);
        }
      }
    }

    for (let i = state.enemyProjectiles.length - 1; i >= 0; i--) {
      const pr = state.enemyProjectiles[i];
      if(!pr.friendly && state.parryWindow>0 && Math.hypot(pr.x-p.x,pr.y-p.y)<82+(pr.radius||9)) {
        pr.friendly=true;pr.kind='counter';pr.color='#67e8f9';pr.life=4;pr.dmg=35+(save.upgrades.torpedo+(MJData.UPGRADES_BY_ID.torpedo.displayBaseLevel||0))*12;
        pr.target=pr.source || (state.bossArena && state.bossArena.boss) || findNearestEnemyTarget(2000);
        parryFeedback(true);
      }
      if (pr.friendly) {
        let target = pr.target;
        if (!target || target.dead || target.hp <= 0) target = pr.target = findNearestEnemyTarget(2500);
        if (target) {
          const d = Math.hypot(target.x - pr.x, target.y - pr.y);
          const angle = Math.atan2(target.y - pr.y, target.x - pr.x);
          pr.vx = Math.cos(angle) * 820;
          pr.vy = Math.sin(angle) * 820;
          if (d < 820 * dt + (target.radius || 45)) {
            if (target === (state.bossArena && state.bossArena.boss)) {
              damageBoss(pr.dmg, false);
            } else {
              damageEnemy(target, pr.dmg, false);
            }
            if (combatChanged()) return;
            spawnParticles(target.x, target.y, 20, {colors: ['#facc15', '#67e8f9'], maxSpeed: 240});
            MJAudio.playTorpedoHit(false);
            state.enemyProjectiles.splice(i, 1);
            continue;
          }
        } else {
          pr.vx *= 0.98;
          pr.vy *= 0.98;
        }
      }
      pr.age=(pr.age||0)+dt;
      if(!pr.friendly && pr.kind==='arc'){const a=Math.atan2(pr.vy,pr.vx)+pr.curve*dt;pr.vx=Math.cos(a)*195;pr.vy=Math.sin(a)*195;}
      if(!pr.friendly && pr.kind==='void' && pr.age>=.45 && !pr.accelerated){const a=Math.atan2(p.y-pr.y,p.x-pr.x);pr.vx=Math.cos(a)*340;pr.vy=Math.sin(a)*340;pr.accelerated=true;}
      pr.life -= dt;
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      if (pr.life <= 0) {
        state.enemyProjectiles.splice(i, 1);
        continue;
      }
      if (!pr.friendly && !p.emergencyAscent && Math.hypot(p.x - pr.x, p.y - pr.y) < (pr.radius || 9) + 21) {
        damagePlayer(pr.dmg || 14, pr.o2Min || 6, pr.o2Max || 10, '弹幕命中', pr.vx * 0.55, pr.vy * 0.55);
        if (combatChanged()) return;
        // Lethal damage may discard the entire arena projectile array.
        if (p.emergencyAscent) break;
        state.enemyProjectiles.splice(i, 1);
      }
    }

    state.entities.forEach(function(ent){if(ent.kind==='part' && ent.partId==='warp' && !ent.collected && state.cargo.length<state.cargoMax && Math.hypot(ent.x-p.x,ent.y-p.y)<40){ent.collected=true;handleCollectedEntity(ent);}});
    // 9. 更新实体声呐计时、背景鱼、声呐波纹、粒子、浮动文字
    for (let i = 0; i < state.entities.length; i++) {
      if (state.entities[i].sonarTimer > 0) {
        state.entities[i].sonarTimer = Math.max(0, state.entities[i].sonarTimer - dt);
      }
    }

    if (state.mode === 'ocean') {
      for (let i = 0; i < state.bgFish.length; i++) {
        const f = state.bgFish[i];
        f.x += f.dir * f.speed * dt;
        if (f.x > WORLD.halfW + 60) f.x = -WORLD.halfW - 60;
        if (f.x < -WORLD.halfW - 60) f.x = WORLD.halfW + 60;
      }
    }

    for (let i = state.sonarWaves.length - 1; i >= 0; i--) {
      const w = state.sonarWaves[i];
      w.radius += 580 * dt;
      w.alpha = Math.max(0, 1 - w.radius / w.maxRadius);
      if (w.radius >= w.maxRadius) state.sonarWaves.splice(i, 1);
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.kind === 'bubble') pt.vy -= 18 * dt;
      else if (pt.kind === 'ring') pt.size += 120 * dt;
      else if (pt.kind === 'confetti') {
        pt.vy += 85 * dt;
        pt.vx *= 0.985;
        pt.rot += pt.rotSpeed * dt;
      } else {
        pt.vx *= 0.96;
        pt.vy *= 0.96;
      }
      pt.alpha -= pt.decay * dt;
      if (pt.alpha <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.alpha -= 0.78 * dt;
      if (ft.alpha <= 0) state.floatingTexts.splice(i, 1);
    }

    // 10. 摄像机平滑跟随
    const zoom = state.camera.zoom || 1;
    const viewW = state.width / zoom;
    const viewH = state.height / zoom;
    if (state.mode === 'boss_arena' && state.bossArena) {
      const aw = state.bossArena.width;
      const ah = state.bossArena.height;
      const tx = p.x - viewW / 2;
      const ty = p.y - viewH / 2;
      const clampedX = aw > viewW ? Math.max(-40, Math.min(aw + 40 - viewW, tx)) : (aw - viewW) / 2;
      const clampedY = ah > viewH ? Math.max(-40, Math.min(ah + 40 - viewH, ty)) : (ah - viewH) / 2;
      state.camera.x += (clampedX - state.camera.x) * Math.min(1, dt * 8);
      state.camera.y += (clampedY - state.camera.y) * Math.min(1, dt * 8);
    } else {
      const isPortraitMobile = state.touchControlsActive && state.height > state.width;
      const verticalFocus = isPortraitMobile ? 0.36 : (state.touchControlsActive ? 0.42 : 0.45);
      const minCamY = isPortraitMobile ? -385 : -180;
      const targetCamX = p.x - viewW / 2;
      const targetCamY = p.y - viewH * verticalFocus;
      const minCamX = -WORLD.halfW - 80;
      const maxCamX = WORLD.halfW + 80 - viewW;
      const clampedX = maxCamX > minCamX ? Math.max(minCamX, Math.min(maxCamX, targetCamX)) : -viewW / 2;
      const clampedY = Math.max(minCamY, Math.min(WORLD.maxY + 90 - viewH, targetCamY));
      state.camera.x += (clampedX - state.camera.x) * Math.min(1, dt * 7);
      state.camera.y += (clampedY - state.camera.y) * Math.min(1, dt * 7);
    }
  }

  // 更新 DOM HUD
  function updateHUD() {
    const pb=document.getElementById('btnTouchParry'),wb=document.getElementById('btnTouchWarp');
    if(pb){pb.classList.toggle('cooling',state.parryCooldown>0);pb.querySelector('.touch-btn-label').textContent=state.parryCooldown>0?state.parryCooldown.toFixed(1)+'s':'拼刀';}
    if(wb){wb.disabled=!save.warpInstalled || state.atDock || state.warpCooldown>0;wb.classList.toggle('ready',!wb.disabled);wb.querySelector('.touch-btn-label').textContent=state.warpCharge>0?'充能中':state.warpCooldown>0?Math.ceil(state.warpCooldown)+'s':'一键回城';}

    const compact = state.width <= 540 || state.height <= 460;
    const zone = state.mode === 'boss_arena' && state.bossArena
      ? MJData.ZONES[Math.max(0, Math.min(2, state.bossArena.layer - 1))]
      : MJData.getZoneByDepth(state.depthMeters);

    dom.zoneBadge.textContent = state.mode === 'boss_arena' ? ('Boss空间 · L' + zone.layer) : zone.name;
    dom.zoneBadge.style.borderColor = zone.accent;
    dom.depthReadout.textContent = state.mode === 'boss_arena'
      ? ('耗氧 ' + zone.pressureRate + '×')
      : (compact ? (Math.round(state.depthMeters) + 'm/' + state.safeDepth + 'm') : (Math.round(state.depthMeters) + 'm / 安全 ' + state.safeDepth + 'm'));
    dom.depthReadout.classList.toggle('danger', state.overPressure);

    // 船体耐久条（血条）
    const hpPct = Math.max(0, Math.min(100, (state.hp / state.maxHp) * 100));
    dom.hpText.textContent = Math.ceil(state.hp) + '/' + state.maxHp;
    dom.hpFill.style.width = hpPct.toFixed(1) + '%';
    dom.hpFill.classList.toggle('warn', state.hullLeakLevel === 1);
    dom.hpFill.classList.toggle('critical', state.hullLeakLevel === 2);

    // 氧气条
    const o2Pct = Math.max(0, Math.min(100, (state.oxygen / state.maxOxygen) * 100));
    dom.o2Text.textContent = Math.ceil(state.oxygen) + '/' + state.maxOxygen;
    dom.o2Fill.style.width = o2Pct.toFixed(1) + '%';
    dom.o2Fill.classList.toggle('low', o2Pct < 28);

    // 货舱条
    const cStats = getCargoStats();
    const cargoPct = Math.min(100, (state.cargo.length / state.cargoMax) * 100);
    dom.cargoText.textContent = compact
      ? (state.cargo.length + '/' + state.cargoMax + '·' + cStats.value + '币')
      : (state.cargo.length + ' / ' + state.cargoMax + ' 格 · 估价 ' + cStats.value + ' 币');
    dom.cargoFill.style.width = cargoPct.toFixed(1) + '%';
    dom.weightText.textContent = '负重: ' + cStats.weight.toFixed(1) + 't';

    // 漏氧状态标识
    if (dom.leakBadge) {
      dom.leakBadge.className = 'leak-badge' + (state.hullLeakLevel === 2 ? ' severe' : (state.hullLeakLevel === 1 ? ' mild' : ''));
      dom.leakBadge.textContent = state.hullLeakLevel === 2 ? '🚨 严重漏氧 +60%' : (state.hullLeakLevel === 1 ? '⚠️ 轻微漏氧 +25%' : '');
    }

    // 67 鱼雷冷却与等级
    const torpCfg = MJData.getUpgradeValue(save.upgrades, 'torpedo');
    const relCfg = MJData.getUpgradeValue(save.upgrades, 'reloader');
    const bonuses = getRelicBonuses();
    const maxTorpCd = torpCfg.cooldown * relCfg.cdMult * bonuses.torpedoCdMult;
    if (dom.torpedoPill) {
      dom.torpedoPill.textContent = state.torpedoCooldown > 0
        ? ('F 鱼雷 ' + state.torpedoCooldown.toFixed(1) + 's')
        : ('F 67鱼雷 Lv.' + torpCfg.tier);
      dom.torpedoPill.classList.toggle('cooling', state.torpedoCooldown > 0);
    }
    if (dom.btnTouchTorpedo) {
      dom.btnTouchTorpedo.classList.toggle('has-enemy', !!state.autoEnemyTarget && state.torpedoCooldown <= 0);
      dom.btnTouchTorpedo.classList.toggle('cooling', state.torpedoCooldown > 0);
      if (state.torpedoCooldown > 0) {
        const r = Math.max(0, Math.min(1, state.torpedoCooldown / Math.max(0.05, maxTorpCd)));
        if (dom.torpedoCdMask) dom.torpedoCdMask.style.height = (r * 100).toFixed(1) + '%';
        if (dom.torpedoCdText) dom.torpedoCdText.textContent = state.torpedoCooldown.toFixed(1) + 's';
      } else {
        if (dom.torpedoCdMask) dom.torpedoCdMask.style.height = '0%';
        if (dom.torpedoCdText) dom.torpedoCdText.textContent = '';
      }
    }

    // 声呐冷却
    const sonarCfg = MJData.getUpgradeValue(save.upgrades, 'sonar');
    if (state.sonarCooldown > 0) {
      dom.sonarPill.textContent = 'R 声呐 ' + state.sonarCooldown.toFixed(1) + 's';
      dom.sonarPill.classList.add('cooling');
      if (dom.btnTouchSonar) {
        const ratio = Math.max(0, Math.min(1, state.sonarCooldown / sonarCfg.cooldown));
        dom.btnTouchSonar.classList.add('cooling');
        if (dom.sonarCdMask) dom.sonarCdMask.style.height = (ratio * 100).toFixed(1) + '%';
        if (dom.sonarCdText) dom.sonarCdText.textContent = state.sonarCooldown.toFixed(1) + 's';
      }
    } else {
      dom.sonarPill.textContent = 'R 声呐就绪';
      dom.sonarPill.classList.remove('cooling');
      if (dom.btnTouchSonar) {
        dom.btnTouchSonar.classList.remove('cooling');
        if (dom.sonarCdMask) dom.sonarCdMask.style.height = '0%';
        if (dom.sonarCdText) dom.sonarCdText.textContent = '';
      }
    }

    if (dom.btnTouchClaw) {
      dom.btnTouchClaw.classList.toggle('busy', state.claw.state !== 'idle');
      dom.btnTouchClaw.classList.toggle('has-target', !!state.autoAimTarget && state.claw.state === 'idle');
    }
    if (dom.btnTouchBoost) {
      dom.btnTouchBoost.classList.toggle('active', input.touchBoost.active);
    }

    dom.pressureWarn.classList.toggle('visible', state.mode === 'ocean' && state.overPressure);
    dom.coinText.textContent = String(save.coins);
    dom.gunmuChip.textContent = '🪵 ' + (compact ? '' : '踩雷 ') + save.stats.gunmuHits;
    dom.dockBar.classList.toggle('visible', state.started && state.mode === 'ocean' && state.atDock && !state.paused);

    // 传送门交互条
    const showPortal = state.started && state.mode === 'ocean' && !!state.nearPortal && !state.paused && !state.atDock;
    if (dom.portalPromptBar) {
      dom.portalPromptBar.classList.toggle('visible', showPortal);
      if (showPortal && dom.portalPromptText) {
        dom.portalPromptText.textContent = '🌀 靠近【' + state.nearPortal.name + '】传送门';
      }
    }

    // 小地图标题与区块坐标
    if (dom.minimapTitle) {
      dom.minimapTitle.textContent = state.mode === 'boss_arena' ? '⚔️ 竞技场雷达' : '📡 声呐海图';
    }
    if (dom.minimapChunkText) {
      const cc = state.chunkStats.currentChunk;
      dom.minimapChunkText.textContent = state.mode === 'boss_arena' ? 'BOSS' : ('区' + cc.cx + ',' + cc.cy);
    }
  }

  // 渲染商店弹窗（10 项：新增 67 鱼雷、装填器、船体装甲）
  function renderShop() {
    dom.shopCoins.textContent = String(save.coins);
    dom.shopGrid.innerHTML = '<div class="parts-stock">Q 拼刀弹反 · R 声呐扫描 · B 一键回城（制作解锁）<br>◆ 配件仓库<br>'+Object.keys(PARTS).map(function(k){return PARTS[k].name+' × '+save.parts[k];}).join(' ｜ ')+'</div>';

    const craft=document.createElement('div');craft.className='upgrade-card';
    craft.innerHTML='<strong>⚓ 一键回城零件（67 紧急折跃器）</strong><p>1× 67折跃回城核心 + 300 67币 · 永久装配<br>B / 手机一键回城 · 1.1秒充能 · 12秒冷却<br>全部货物安全结算，免费满修满氧</p><button id="craftWarp" class="buy-btn">'+(save.warpInstalled?'已永久装配':'制作一键回城零件')+'</button>';
    dom.shopGrid.appendChild(craft);const cb=craft.querySelector('button');cb.disabled=save.warpInstalled || save.parts.warp<1 || save.coins<300;cb.onclick=craftWarp;
    MJData.UPGRADES.forEach(function (u) {
      const lvl = save.upgrades[u.id] || 0;
      const isMax = lvl >= u.maxLevel;
      const cost = isMax ? 0 : u.costs[lvl];
      const part=requiredPart(u.id,lvl+1+(u.displayBaseLevel||0));
      const missing=part && save.parts[part]<1;
      const baseDisp = u.displayBaseLevel || 0;
      const curVal = u.formatVal(u.values[lvl]);
      const nextVal = isMax ? '已满级' : u.formatVal(u.values[lvl + 1]);

      const card = document.createElement('div');
      card.className = 'upgrade-card' + (u.category === 'combat' ? ' combat-card' : '');

      let pipsHtml = '';
      for (let i = 0; i < u.maxLevel; i++) {
        pipsHtml += '<div class="pip' + (i < lvl ? ' filled' : '') + '"></div>';
      }

      card.innerHTML =
        '<div>' +
          '<div class="upgrade-top">' +
            '<span class="upgrade-name">' + u.icon + ' ' + u.name + '</span>' +
            '<span class="upgrade-lvl">Lv.' + (lvl + baseDisp) + '/' + (u.maxLevel + baseDisp) + '</span>' +
          '</div>' +
          '<div class="upgrade-pips" style="margin:7px 0;">' + pipsHtml + '</div>' +
          '<div class="upgrade-desc">' + u.desc + '</div>' +
        '</div>' +
        '<div>' +
          '<div class="upgrade-stat" style="margin-bottom:9px;">当前：' + curVal + (isMax ? '' : ' → ' + nextVal) + '</div>' +
          (!isMax && part ? '<div class="part-requirement">需 1× '+PARTS[part].name+'（已持有 '+save.parts[part]+'）· '+PARTS[part].source+'</div>' : '') +
          '<button class="buy-btn" data-upgrade="' + u.id + '"' + (isMax || missing || save.coins < cost ? ' disabled' : '') + '>' +
            (isMax ? '✨ 已升至满级' : '升级（🪙 ' + cost + ' 67币）') +
          '</button>' +
        '</div>';

      dom.shopGrid.appendChild(card);
    });

    dom.shopGrid.querySelectorAll('.buy-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if(btn.hasAttribute('data-upgrade'))buyUpgrade(btn.getAttribute('data-upgrade'));
      });
    });
  }

  function buyUpgrade(id) {
    const u = MJData.UPGRADES_BY_ID[id];
    if (!u) return;
    const lvl = save.upgrades[id] || 0;
    if (lvl >= u.maxLevel) return;
    const cost = u.costs[lvl];
    if (save.coins < cost) return;

    const part=requiredPart(id,lvl+1+(u.displayBaseLevel||0));
    if(part && save.parts[part]<1)return;
    if(part)save.parts[part]--;
    save.coins -= cost;
    save.upgrades[id] = lvl + 1;
    syncUpgradesToState(id === 'oxygen' || id === 'armor');
    persistSave();
    MJAudio.playUpgrade();
    const dispLv = lvl + 1 + (u.displayBaseLevel || 0);
    showToast('🛠️ 升级成功！' + u.name + ' → Lv.' + dispLv, 'settle', 2400);

    if (id === 'luck') {
      state.entities.forEach(function (e) {
        if (!e.collected && (e.kind === 'mystery_bag' || e.kind === 'fake_shiny')) {
          const depth = e.y / WORLD.pxPerMeter;
          e.itemId = rollItemForDepth(depth, true).id;
        }
      });
    }

    renderShop();
    updateHUD();
  }

  // 三标签图鉴渲染（物资图鉴 / 典藏藏品 / 敌怪 & Boss 图鉴）
  function renderCodex() {
    if (dom.codexTabs) {
      dom.codexTabs.querySelectorAll('.codex-tab-btn').forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-tab') === state.codexTab);
      });
    }
    dom.codexItemsSection.style.display = state.codexTab === 'items' ? 'block' : 'none';
    dom.codexRelicsSection.style.display = state.codexTab === 'relics' ? 'block' : 'none';
    dom.codexEnemiesSection.style.display = state.codexTab === 'enemies' ? 'block' : 'none';

    if (state.codexTab === 'items') renderItemsCodex();
    else if (state.codexTab === 'relics') renderRelicsCodex();
    else renderEnemiesAndBossCodex();
  }

  function renderItemsCodex() {
    const discoveredCount = MJData.ITEMS.filter(function (it) { return !!save.codex[it.id]; }).length;
    dom.codexProgress.textContent = discoveredCount + ' / ' + MJData.ITEMS.length;
    dom.codexGunmuTotal.textContent = save.stats.gunmuHits + ' 次';
    dom.codexMaxDepth.textContent = save.stats.maxDepth + 'm';
    dom.codexGrid.innerHTML = '';

    const filtered = MJData.ITEMS.filter(function (it) {
      if (state.codexFilter === '0') return it.rarity === 0;
      if (state.codexFilter === 'low') return it.rarity >= 1 && it.rarity <= 3;
      if (state.codexFilter === 'high') return it.rarity >= 4;
      return true;
    });

    filtered.forEach(function (it) {
      const entry = save.codex[it.id];
      const unlocked = !!entry;
      const rar = MJData.RARITY[it.rarity];

      const card = document.createElement('div');
      card.className = 'codex-card rarity-' + it.rarity + (unlocked ? '' : ' locked');

      const iconBox = document.createElement('div');
      iconBox.className = 'codex-icon-box';
      const mini = document.createElement('canvas');
      mini.width = 52;
      mini.height = 52;
      const mctx = mini.getContext('2d');
      mctx.save();
      mctx.translate(26, 26);
      if (!unlocked) mctx.filter = 'brightness(0.18) contrast(1.4)';
      MJRender.drawItemIcon(mctx, it.id, 22, 0.5);
      mctx.restore();
      iconBox.appendChild(mini);

      const info = document.createElement('div');
      info.className = 'codex-info';
      info.innerHTML =
        '<div class="codex-name-row">' +
          '<span class="codex-name" style="color:' + (unlocked ? rar.color : '#94a3b8') + ';">' + (unlocked ? it.name : '？？？') + '</span>' +
          '<span class="codex-stars" style="color:' + rar.color + ';background:' + rar.bg + ';">' + rar.stars + '</span>' +
        '</div>' +
        '<div class="codex-meta">价值: ' + (it.isGunmu ? '0 币 (虚无)' : it.value + ' 67币') +
          ' · 深度: ' + it.minDepth + '~' + it.maxDepth + 'm' +
          (unlocked ? ' · 已捞 ' + entry.count + ' 次' : ' · 未发现') +
        '</div>' +
        '<div class="codex-desc">' + (unlocked ? it.desc : '潜入对应深度海域，使用抓钩或声呐探索解锁该图鉴。') + '</div>';

      card.appendChild(iconBox);
      card.appendChild(info);
      dom.codexGrid.appendChild(card);
    });
  }

  function renderRelicsCodex() {
    const bonuses = getRelicBonuses();
    const ownedCount = MJData.RELICS.filter(function (r) { return !!save.relics[r.id]; }).length;
    const activeLines = [];
    if (bonuses.hasFilter) activeLines.push('🫧 耗氧 -15% + 每秒回氧 +0.25');
    if (bonuses.hasCore) activeLines.push('🚀 鱼雷冷却 -25% · 滚木率减半 · 3层滚木辣条约6%');
    if (bonuses.hasHanjian) activeLines.push('🛸 耐久上限 +20% · 航速 +12% · 鱼雷伤害 +18%');

    dom.relicBonusBanner.innerHTML =
      '<strong>🏆 典藏藏品收集进度：' + ownedCount + ' / ' + MJData.RELICS.length + '</strong><br/>' +
      (activeLines.length
        ? ('当前生效永久船体加成：<span style="color:#86efac;font-weight:700;">' + activeLines.join(' ｜ ') + '</span>')
        : '尚未解锁典藏藏品。深入各层横向深处的紫色 Boss 传送门，首杀三大 Boss 即可永久激活强力神装！');

    dom.relicsGrid.innerHTML = '';
    MJData.RELICS.forEach(function (r) {
      const owned = !!save.relics[r.id];
      const card = document.createElement('div');
      card.className = 'relic-card' + (owned ? '' : ' locked');

      const top = document.createElement('div');
      top.className = 'relic-card-top';

      const frame = document.createElement('div');
      frame.className = 'relic-icon-frame';
      if (r.image) {
        const img = document.createElement('img');
        img.src = r.image;
        img.alt = r.name;
        if (r.cssObjPos) img.style.objectPosition = r.cssObjPos;
        frame.appendChild(img);
      } else {
        const mini = document.createElement('canvas');
        mini.width = 68;
        mini.height = 68;
        const mctx = mini.getContext('2d');
        mctx.save();
        mctx.translate(34, 34);
        if (!owned) mctx.filter = 'brightness(0.28) grayscale(0.8)';
        MJRender.drawRelicIcon(mctx, r.id, 28, state.time);
        mctx.restore();
        frame.appendChild(mini);
      }

      const headInfo = document.createElement('div');
      headInfo.style.flex = '1';
      headInfo.innerHTML =
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:4px;">' +
          '<strong style="font-size:16px;color:' + (owned ? r.color : '#94a3b8') + ';">' + r.name + '</strong>' +
          '<span class="relic-status-pill ' + (owned ? 'owned' : 'missing') + '">' + (owned ? '✓ 已激活' : '未获得') + '</span>' +
        '</div>' +
        '<div style="font-size:11.5px;color:#94a3b8;">掉落出处：' + r.bossName + '</div>';

      top.appendChild(frame);
      top.appendChild(headInfo);
      card.appendChild(top);

      const eff = document.createElement('div');
      eff.className = 'relic-effect-box';
      eff.textContent = '✨ ' + r.tagline;
      card.appendChild(eff);

      const desc = document.createElement('div');
      desc.className = 'codex-desc';
      desc.textContent = r.desc;
      card.appendChild(desc);

      if (r.bilibiliUrl) {
        const link = document.createElement('a');
        link.className = 'relic-bilibili-btn';
        link.href = r.bilibiliUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = '📺 查看 B 站梗出处';
        card.appendChild(link);
      }

      dom.relicsGrid.appendChild(card);
    });
  }

  function renderEnemiesAndBossCodex() {
    // 1. 三大分层 Boss 卡片（展示真实 Boss 头像 + 可点击 B 站梗出处外链）
    dom.bossCodexGrid.innerHTML = '';
    MJData.BOSSES.forEach(function (b) {
      const kills = save.bossCodex[b.id] ? save.bossCodex[b.id].kills : 0;
      const relicDef = MJData.RELICS_BY_ID[b.relicId];
      const cropClass = b.id === 'boss_miejianguo' ? 'crop-mie' : (b.id === 'boss_xuelian' ? 'crop-xuelian' : 'crop-sun');

      const card = document.createElement('div');
      card.className = 'boss-codex-card';
      card.innerHTML =
        '<div class="boss-codex-top">' +
          '<div class="boss-codex-avatar ' + cropClass + '">' +
            '<img src="' + b.image + '" alt="' + b.name + '" />' +
          '</div>' +
          '<div style="flex:1;min-width:0;">' +
            '<div style="font-size:15px;font-weight:900;color:' + b.accent + ';">' + b.name + '</div>' +
            '<div style="font-size:11.5px;color:#c084fc;margin:2px 0;">' + b.title + '</div>' +
            '<div style="font-size:11px;color:#94a3b8;">生命: ' + b.hp + ' HP · 已击败: <strong style="color:#4ade80;">' + kills + '</strong> 次</div>' +
          '</div>' +
        '</div>' +
        '<div style="font-size:11.5px;color:#fde68a;background:rgba(168,85,247,0.16);border:1px solid rgba(192,132,252,0.32);border-radius:8px;padding:6px 8px;">' +
          '技能：' + b.skillsDesc + '<br/>首杀藏品：<strong>【' + (relicDef ? relicDef.name : '') + '】</strong>' +
        '</div>' +
        '<div class="codex-desc">' + b.desc + '</div>' +
        '<div style="margin-top:auto;">' +
          '<a class="relic-bilibili-btn" href="' + b.bilibiliUrl + '" target="_blank" rel="noopener noreferrer">📺 查看 B 站梗出处</a>' +
        '</div>';
      dom.bossCodexGrid.appendChild(card);
    });

    // 2. 海洋巡逻与守关小怪图鉴
    dom.enemyCodexGrid.innerHTML = '';
    MJData.ENEMIES.forEach(function (en) {
      const kills = save.enemyCodex[en.id] ? save.enemyCodex[en.id].kills : 0;
      const card = document.createElement('div');
      card.className = 'codex-card';

      const iconBox = document.createElement('div');
      iconBox.className = 'codex-icon-box';
      const mini = document.createElement('canvas');
      mini.width = 54;
      mini.height = 54;
      const mctx = mini.getContext('2d');
      mctx.save();
      mctx.translate(27, 27);
      MJRender.drawEnemySprite(mctx, en.id, 17, 0.5, { facing: 1 });
      mctx.restore();
      iconBox.appendChild(mini);

      const info = document.createElement('div');
      info.className = 'codex-info';
      info.innerHTML =
        '<div class="codex-name-row">' +
          '<span class="codex-name" style="color:' + en.color + ';">' + en.name + '</span>' +
          '<span class="codex-stars" style="color:#bae6fd;background:rgba(56,189,248,0.16);">第' + en.layer + '层</span>' +
        '</div>' +
        '<div class="codex-meta">生命: ' + en.hp + ' HP · 撞击漏氧 ' + en.o2LeakMin + '~' + en.o2LeakMax + ' · 已击杀 ' + kills + ' 只</div>' +
        '<div class="codex-desc">' + en.desc + '</div>';

      card.appendChild(iconBox);
      card.appendChild(info);
      dom.enemyCodexGrid.appendChild(card);
    });
  }

  function closeMoreMenu() {
    if (dom.moreMenuPanel) dom.moreMenuPanel.classList.remove('open');
  }

  function openModal(modalEl) {
    if(global.MJStory && MJStory.active) return;
    closeMoreMenu();
    resetTouchInputs();
    input.keys = {};
    state.paused = true;
    modalEl.classList.add('open');
  }

  function closeAllModals() {
    dom.shopModal.classList.remove('open');
    dom.codexModal.classList.remove('open');
    dom.resetModal.classList.remove('open');
    state.paused = !!(global.MJStory && MJStory.active);
  }

  function openShop() {
    if (!state.started) return;
    if (state.mode !== 'ocean' || (!state.atDock && state.depthMeters > 26)) {
      showToast('⚓ 请先回到海面“67 补给船”停靠区结算并购买升级！', '', 2600);
      return;
    }
    if (state.cargo.length > 0) settleCargo(false);
    renderShop();
    openModal(dom.shopModal);
  }

  function openCodex(tab) {
    if (!state.started) return;
    if (tab === 'items' || tab === 'relics' || tab === 'enemies') {
      state.codexTab = tab;
    }
    renderCodex();
    openModal(dom.codexModal);
  }

  function syncSettingsUI() {
    dom.btnDanmaku.textContent = save.settings.danmaku ? '💬 弹幕: 开' : '💬 弹幕: 关';
    dom.btnMute.textContent = save.settings.muted ? '🔇 音效: 关' : '🔊 音效: 开';
    MJAudio.setMuted(save.settings.muted);
    updateTouchControlsVisibility();
  }

  function resetAllProgress() {
    MJAudio.stopBossBgm();if(global.MJStory)MJStory.cancelVictory();
    save = createDefaultSave();
    persistSave();
    closeRelicBanner();
    syncSettingsUI();
    syncUpgradesToState(true);
    state.mode = 'ocean';
    state.bossArena = null;
    state.cargo = [];
    state.player.x = WORLD.boatX;
    state.player.y = 36;
    state.player.vx = 0;
    state.player.vy = 0;
    state.player.emergencyAscent = false;
    state.claw.state = 'idle';
    state.claw.caught = null;
    state.parryWindow=state.parryCooldown=state.hitStop=state.warpCharge=state.warpCooldown=0;
    state.sonarCooldown = 0;
    state.torpedoCooldown = 0;
    resetChunksForNextDive();
    populateBgFish();
    closeAllModals();
    updateBossHud();
    updateHUD();
    showToast('🔄 存档已清空，重新从 67 补给船启航！', '', 2800);
  }

  // 事件绑定与自适应
  function handleResize() {
    const dpr = Math.min(2, global.devicePixelRatio || 1);
    const vw = (global.visualViewport && global.visualViewport.width) ? Math.round(global.visualViewport.width) : global.innerWidth;
    const vh = (global.visualViewport && global.visualViewport.height) ? Math.round(global.visualViewport.height) : global.innerHeight;
    state.width = Math.max(240, vw || global.innerWidth);
    state.height = Math.max(240, vh || global.innerHeight);
    state.camera.zoom = computeCameraZoom(state.width, state.height);
    canvas.width = Math.floor(state.width * dpr);
    canvas.height = Math.floor(state.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    updateTouchControlsVisibility();
    if (!state.started) {
      const z = state.camera.zoom || 1;
      const isPortrait = state.touchControlsActive && state.height > state.width;
      state.camera.x = state.player.x - (state.width / z) / 2;
      state.camera.y = isPortrait ? -385 : -160;
    }
    updateHUD();
  }

  global.addEventListener('resize', handleResize);
  global.addEventListener('orientationchange', function () { setTimeout(handleResize, 120); });
  if (global.visualViewport) global.visualViewport.addEventListener('resize', handleResize);

  global.addEventListener('gesturestart', function (e) { e.preventDefault(); }, { passive: false });
  global.addEventListener('gesturechange', function (e) { e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', function (e) {
    if (e.target === canvas || (e.target && e.target.closest && e.target.closest('#touchControls, .hud-layer'))) {
      e.preventDefault();
    }
  });
  document.addEventListener('touchmove', function (e) {
    if (e.target && e.target.closest && e.target.closest('.modal-body, .start-card, .relic-banner')) return;
    e.preventDefault();
  }, { passive: false });

  global.addEventListener('blur', function () { input.keys = {}; resetTouchInputs(); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { input.keys = {}; resetTouchInputs(); }
  });

  // 左侧虚拟摇杆控制
  function getJoystickMaxRadius() {
    if (!dom.joystickBase) return 44;
    const rect = dom.joystickBase.getBoundingClientRect();
    return Math.max(32, (rect.width || 112) * 0.39);
  }

  function startJoystickAt(clientX, clientY) {
    if (!dom.joystickZone || !dom.joystickBase) return;
    const zoneRect = dom.joystickZone.getBoundingClientRect();
    const baseRect = dom.joystickBase.getBoundingClientRect();
    const baseR = (baseRect.width || 112) / 2;
    const localX = Math.max(baseR + 4, Math.min(zoneRect.width - baseR - 4, clientX - zoneRect.left));
    const localY = Math.max(baseR + 4, Math.min(zoneRect.height - baseR - 4, clientY - zoneRect.top));

    dom.joystickBase.classList.add('active', 'floating');
    dom.joystickBase.style.left = (localX - baseR) + 'px';
    dom.joystickBase.style.top = (localY - baseR) + 'px';

    input.joy.active = true;
    input.joy.originX = zoneRect.left + localX;
    input.joy.originY = zoneRect.top + localY;
    input.joy.maxRadius = getJoystickMaxRadius();
    input.mouseActive = false;
    updateJoystickMove(clientX, clientY);
  }

  function updateJoystickMove(clientX, clientY) {
    if (!input.joy.active) return;
    const dx = clientX - input.joy.originX;
    const dy = clientY - input.joy.originY;
    const dist = Math.hypot(dx, dy);
    const maxR = input.joy.maxRadius || 44;
    const clamped = Math.min(dist, maxR);
    const angle = Math.atan2(dy, dx);
    const offsetX = dist > 0.001 ? Math.cos(angle) * clamped : 0;
    const offsetY = dist > 0.001 ? Math.sin(angle) * clamped : 0;

    if (dom.joystickKnob) {
      dom.joystickKnob.style.transform = 'translate3d(' + offsetX.toFixed(1) + 'px, ' + offsetY.toFixed(1) + 'px, 0px)';
    }

    const deadzone = 6;
    if (dist <= deadzone) {
      input.joy.x = 0; input.joy.y = 0; input.joy.mag = 0;
    } else {
      const ratio = Math.min(1, (dist - deadzone) / Math.max(1, maxR - deadzone));
      input.joy.x = Math.cos(angle) * ratio;
      input.joy.y = Math.sin(angle) * ratio;
      input.joy.mag = ratio;
    }
  }

  function endJoystick() {
    input.joy.active = false;
    input.joy.touchId = null;
    input.joy.mouseActive = false;
    input.joy.x = 0; input.joy.y = 0; input.joy.mag = 0;
    if (dom.joystickBase) {
      dom.joystickBase.classList.remove('active', 'floating');
      dom.joystickBase.style.left = '';
      dom.joystickBase.style.top = '';
    }
    if (dom.joystickKnob) dom.joystickKnob.style.transform = 'translate3d(0px, 0px, 0px)';
  }

  if (dom.joystickZone) {
    dom.joystickZone.addEventListener('touchstart', function (e) {
      if (!state.started || state.paused) return;
      input.lastTouchTime = Date.now();
      MJAudio.unlock();
      e.preventDefault(); e.stopPropagation();
      if (input.joy.touchId !== null) return;
      const t = e.changedTouches[0];
      if (!t) return;
      input.joy.touchId = t.identifier;
      startJoystickAt(t.clientX, t.clientY);
    }, { passive: false });

    dom.joystickZone.addEventListener('touchmove', function (e) {
      if (input.joy.touchId === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === input.joy.touchId) {
          e.preventDefault(); e.stopPropagation();
          updateJoystickMove(t.clientX, t.clientY);
          break;
        }
      }
    }, { passive: false });

    function handleJoyTouchEnd(e) {
      if (input.joy.touchId === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === input.joy.touchId) {
          e.preventDefault(); e.stopPropagation();
          endJoystick();
          break;
        }
      }
    }
    dom.joystickZone.addEventListener('touchend', handleJoyTouchEnd, { passive: false });
    dom.joystickZone.addEventListener('touchcancel', handleJoyTouchEnd, { passive: false });

    dom.joystickZone.addEventListener('mousedown', function (e) {
      if (e.button !== 0 || Date.now() - input.lastTouchTime < 500) return;
      if (!state.started || state.paused) return;
      MJAudio.unlock();
      e.preventDefault(); e.stopPropagation();
      input.joy.mouseActive = true;
      startJoystickAt(e.clientX, e.clientY);
    });

    global.addEventListener('mousemove', function (e) {
      if (!input.joy.mouseActive) return;
      updateJoystickMove(e.clientX, e.clientY);
    });

    global.addEventListener('mouseup', function () {
      if (input.joy.mouseActive) endJoystick();
      if (input.touchBoost.mouseActive) {
        input.touchBoost.mouseActive = false;
        input.touchBoost.active = false;
        if (dom.btnTouchBoost) dom.btnTouchBoost.classList.remove('active');
      }
    });
  }

  // 右侧四触控按键绑定（抓钩、红色67鱼雷、冲刺、声呐）
  function bindTapTouchButton(btnEl, actionFn) {
    if (!btnEl) return;
    btnEl.addEventListener('touchstart', function (e) {
      input.lastTouchTime = Date.now();
      MJAudio.unlock();
      e.preventDefault(); e.stopPropagation();
      btnEl.classList.add('pressed');
      actionFn();
    }, { passive: false });
    btnEl.addEventListener('touchend', function (e) {
      e.preventDefault(); e.stopPropagation();
      btnEl.classList.remove('pressed');
    }, { passive: false });
    btnEl.addEventListener('touchcancel', function () {
      btnEl.classList.remove('pressed');
    }, { passive: false });
    btnEl.addEventListener('mousedown', function (e) {
      if (e.button !== 0 || Date.now() - input.lastTouchTime < 500) return;
      MJAudio.unlock();
      e.preventDefault(); e.stopPropagation();
      actionFn();
    });
  }

  bindTapTouchButton(dom.btnTouchClaw, fireClawFromTouchButton);
  bindTapTouchButton(dom.btnTouchTorpedo, fireTorpedoFromTouchButton);
  bindTapTouchButton(dom.btnTouchSonar, triggerSonar);
  bindTapTouchButton(document.getElementById('btnTouchParry'), triggerParry);
  bindTapTouchButton(document.getElementById('btnTouchWarp'), triggerWarp);

  if (dom.btnTouchBoost) {
    dom.btnTouchBoost.addEventListener('touchstart', function (e) {
      input.lastTouchTime = Date.now();
      MJAudio.unlock();
      e.preventDefault(); e.stopPropagation();
      const t = e.changedTouches[0];
      if (!t) return;
      input.touchBoost.touchId = t.identifier;
      input.touchBoost.active = true;
      dom.btnTouchBoost.classList.add('active');
    }, { passive: false });

    function handleBoostTouchEnd(e) {
      if (input.touchBoost.touchId === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === input.touchBoost.touchId) {
          e.preventDefault(); e.stopPropagation();
          input.touchBoost.touchId = null;
          input.touchBoost.active = false;
          dom.btnTouchBoost.classList.remove('active');
          break;
        }
      }
    }
    dom.btnTouchBoost.addEventListener('touchend', handleBoostTouchEnd, { passive: false });
    dom.btnTouchBoost.addEventListener('touchcancel', handleBoostTouchEnd, { passive: false });
    dom.btnTouchBoost.addEventListener('mousedown', function (e) {
      if (e.button !== 0 || Date.now() - input.lastTouchTime < 500) return;
      MJAudio.unlock();
      e.preventDefault(); e.stopPropagation();
      input.touchBoost.mouseActive = true;
      input.touchBoost.active = true;
      dom.btnTouchBoost.classList.add('active');
    });
  }

  // PC 键鼠事件（新增 F / 右键发射 67 鱼雷，E 靠近传送门进 Boss 空间）
  global.addEventListener('keydown', function (e) {
    input.keys[e.code] = true;

    if (!state.started) {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        startGame();
      }
      return;
    }

    if (e.code === 'Escape') {
      closeAllModals();
      closeRelicBanner();
      return;
    }

    if (e.code === 'KeyE') {
      e.preventDefault();
      if (dom.shopModal.classList.contains('open')) {
        closeAllModals();
      } else if (state.mode === 'ocean' && state.nearPortal && !state.paused) {
        enterBossPortal(state.nearPortal.id);
      } else {
        openShop();
      }
    } else if (e.code === 'KeyC') {
      e.preventDefault();
      if (dom.codexModal.classList.contains('open')) closeAllModals();
      else openCodex();
    } else if (e.code === 'KeyR' && !state.paused) {
      e.preventDefault();
      triggerSonar();
    } else if (e.code === 'KeyQ' && !e.repeat && !state.paused) {
      e.preventDefault(); triggerParry();
    } else if (e.code === 'KeyB' && !e.repeat && !state.paused) {
      e.preventDefault(); triggerWarp();
    } else if (e.code === 'KeyF' && !state.paused) {
      e.preventDefault();
      fireTorpedo();
    } else if (e.code === 'Space' && !state.paused) {
      e.preventDefault();
      fireClaw();
    }
  });

  global.addEventListener('keyup', function (e) {
    input.keys[e.code] = false;
  });

  canvas.addEventListener('mousemove', function (e) {
    if (Date.now() - input.lastTouchTime < 500) return;
    input.mouseScreenX = e.clientX;
    input.mouseScreenY = e.clientY;
    input.mouseActive = true;
  });

  canvas.addEventListener('mousedown', function (e) {
    if (Date.now() - input.lastTouchTime < 500) return;
    if (!state.started || state.paused) return;
    closeMoreMenu();
    MJAudio.unlock();
    input.mouseScreenX = e.clientX;
    input.mouseScreenY = e.clientY;
    input.mouseActive = true;
    const worldM = screenToWorld(input.mouseScreenX, input.mouseScreenY);
    state.player.aimAngle = Math.atan2(worldM.y - state.player.y, worldM.x - state.player.x);
    if (e.button === 0) {
      if(global.MJStory && MJStory.tap(worldM)) return;
      fireClaw();
    } else if (e.button === 2) {
      e.preventDefault();
      fireTorpedo();
    }
  });

  canvas.addEventListener('touchstart', function (e) {
    input.lastTouchTime = Date.now();
    if (!state.started || state.paused) return;
    closeMoreMenu();
    MJAudio.unlock();
    e.preventDefault();
    const t = e.changedTouches[0];
    if (!t) return;
    handleCanvasTap(t.clientX, t.clientY);
  }, { passive: false });

  function startGame() {
    if (state.started) return;
    state.started = true;
    if(global.MJStory) MJStory.node('prologue');
    dom.startOverlay.classList.add('hidden');
    MJAudio.unlock();
    MJAudio.playBubble();
    emitDanmaku('欢迎来到 MJ 宇宙海底打捞 v2.2！按 F / 右键发射 67 鱼雷，挑战三大 Boss！');
    updateHUD();
  }

  dom.btnStartGame.addEventListener('click', startGame);
  dom.btnShop.addEventListener('click', openShop);
  dom.btnDockShop.addEventListener('click', openShop);
  dom.btnCodex.addEventListener('click', function () { openCodex(); });
  dom.btnDockCodex.addEventListener('click', function () { openCodex(); });
  if (dom.btnEnterPortal) {
    dom.btnEnterPortal.addEventListener('click', function () {
      if (state.nearPortal) enterBossPortal(state.nearPortal.id);
    });
  }
  if (dom.btnBossRetreat) dom.btnBossRetreat.addEventListener('click', exitBossArena);
  if (dom.btnBossRetreat2) dom.btnBossRetreat2.addEventListener('click', exitBossArena);
  if (dom.btnBossExitVictory) dom.btnBossExitVictory.addEventListener('click', exitBossArena);
  if (dom.btnCloseRelicBanner) dom.btnCloseRelicBanner.addEventListener('click', closeRelicBanner);

  if (dom.btnMoreMenu && dom.moreMenuPanel) {
    dom.btnMoreMenu.addEventListener('click', function (e) {
      e.stopPropagation();
      dom.moreMenuPanel.classList.toggle('open');
    });
    document.addEventListener('click', function (e) {
      if (!dom.moreMenuPanel.classList.contains('open')) return;
      if (!e.target.closest || !e.target.closest('#moreMenuPanel, #btnMoreMenu')) closeMoreMenu();
    });
  }

  if (dom.btnTouchToggle) {
    dom.btnTouchToggle.addEventListener('click', function () {
      save.settings.touchControls = state.touchControlsActive ? 'off' : 'on';
      persistSave();
      syncSettingsUI();
      showToast(state.touchControlsActive ? '🕹️ 已开启虚拟摇杆与四触控按键' : '⌨️ 已隐藏虚拟触控按钮', '', 1800);
    });
  }

  dom.btnDanmaku.addEventListener('click', function () {
    save.settings.danmaku = !save.settings.danmaku;
    if (!save.settings.danmaku) dom.danmakuLayer.innerHTML = '';
    persistSave();
    syncSettingsUI();
  });

  dom.btnMute.addEventListener('click', function () {
    save.settings.muted = !save.settings.muted;
    persistSave();
    syncSettingsUI();
  });

  dom.btnReset.addEventListener('click', function () { openModal(dom.resetModal); });
  dom.btnConfirmReset.addEventListener('click', resetAllProgress);

  document.querySelectorAll('[data-close]').forEach(function (btn) {
    btn.addEventListener('click', closeAllModals);
  });

  [dom.shopModal, dom.codexModal, dom.resetModal].forEach(function (backdrop) {
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeAllModals();
    });
  });

  if (dom.codexTabs) {
    dom.codexTabs.addEventListener('click', function (e) {
      const btn = e.target.closest('.codex-tab-btn');
      if (!btn) return;
      state.codexTab = btn.getAttribute('data-tab') || 'items';
      renderCodex();
    });
  }

  dom.codexFilters.addEventListener('click', function (e) {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    state.codexFilter = btn.getAttribute('data-filter') || 'all';
    dom.codexFilters.querySelectorAll('.filter-btn').forEach(function (b) {
      b.classList.toggle('active', b === btn);
    });
    renderCodex();
  });


  function triggerParry(){
    if(!state.started||state.paused||state.atDock||state.player.emergencyAscent||state.parryCooldown>0)return false;
    state.parryWindow=0.32;state.parryCooldown=0.85*(1-Math.min(0.12,save.upgrades.reloader*0.025));MJAudio.unlock();return true;
  }
  function parryFeedback(perfect){
    MJAudio.playParry();state.hitStop=0.05;state.screenShake=Math.max(state.screenShake,0.17);
    spawnParticles(state.player.x,state.player.y,22,{colors:['#facc15','#fff7cc','#67e8f9'],maxSpeed:280});
    if(perfect){state.parryCooldown*=0.25;state.oxygen=Math.min(state.maxOxygen,state.oxygen+4);}
    if(!state.lastParryText || state.time-state.lastParryText>0.12){addFloatingText(state.player.x,state.player.y-55,perfect?'拼刀弹反!':'格挡!','#fde68a',20,true);state.lastParryText=state.time;}
  }
  function craftWarp(){if(!state.atDock||save.warpInstalled||save.parts.warp<1||save.coins<300)return false;save.parts.warp--;save.coins-=300;save.warpInstalled=true;persistSave();renderShop();updateHUD();return true;}
  function triggerWarp(){
    if(!state.started||state.paused||!save.warpInstalled||state.atDock||state.player.emergencyAscent||state.warpCooldown>0)return false;
    if(state.warpCharge>0){state.warpCharge=0;return false;}
    state.warpCharge=1.1;MJAudio.playSonar();return true;
  }
  function completeWarp(){
    MJAudio.stopBossBgm();if(global.MJStory)MJStory.cancelVictory();
    state.mode='ocean';state.bossArena=null;state.enemyProjectiles=[];state.torpedoes=[];state.o2Pickups=[];
    state.claw.state='idle';state.claw.caught=null;state.nearPortal=null;state.autoEnemyTarget=null;
    state.player.x=WORLD.boatX;state.player.y=WORLD.surfaceY+28;state.player.vx=state.player.vy=0;
    state.hp=state.maxHp;state.oxygen=state.maxOxygen;state.atDock=true;state.overPressure=false;state.warpCharge=0;state.warpCooldown=12;
    updateHullLeakLevel();settleCargo(false);refreshActiveChunks(true);updateBossHud();updateHUD();MJAudio.playPortalEnter();
  }
  function spawnEliteNearPlayer(enemyId){const en=createEnemy(enemyId,state.player.x+180,state.player.y,{elite:true});const cc=MJData.getChunkCoords(en.x,en.y);en.chunkKey=cc.key;if(chunkManager.map[cc.key])chunkManager.map[cc.key].enemies.push(en);state.enemies.push(en);return en;}

  // 暴露调试与自动化验收接口
  global.MJGame = {
    triggerParry:triggerParry, triggerWarp:triggerWarp, craftWarp:craftWarp, spawnEliteNearPlayer:spawnEliteNearPlayer,
    rollItemForDepth: rollItemForDepth, createEntityAt:createEntityAt, generateChunk:generateChunk, createPart:createPart, requiredPart:requiredPart, syncUpgrades:syncUpgradesToState,
    state: state,
    persistSave: persistSave,
    pauseStory: function(){resetTouchInputs();input.keys={};state.paused=true;},
    getSave: function () { return save; },
    getRelicBonuses: getRelicBonuses,
    getChunkStats: function () { return state.chunkStats; },
    startGame: startGame,
    fireClaw: fireClaw,
    fireClawFromTouchButton: fireClawFromTouchButton,
    fireTorpedo: fireTorpedo,
    fireTorpedoFromTouchButton: fireTorpedoFromTouchButton,
    handleCanvasTap: handleCanvasTap,
    triggerSonar: triggerSonar,
    settleCargo: settleCargo,
    buyUpgrade: buyUpgrade,
    openShop: openShop,
    openCodex: openCodex,
    closeAllModals: closeAllModals,
    closeRelicBanner: closeRelicBanner,
    enterBossPortal: enterBossPortal,
    exitBossArena: exitBossArena,
    damagePlayer: damagePlayer,
    damageEnemy: damageEnemy,
    damageBoss: damageBoss,
    handleCollectedEntity: handleCollectedEntity,
    triggerEmergencyEject: triggerEmergencyEject,
    resetAllProgress: resetAllProgress,
    refreshActiveChunks: refreshActiveChunks,
    updateStep: update,
    screenToWorld: screenToWorld,
    isTouchControlsActive: function () { return state.touchControlsActive; },
    setTouchControlsMode: function (mode) {
      if (mode === 'auto' || mode === 'on' || mode === 'off') {
        save.settings.touchControls = mode;
        persistSave();
        syncSettingsUI();
      }
    }
  };

  // 初始化并启动主循环
  handleResize();
  syncSettingsUI();
  syncUpgradesToState(true);
  resetChunksForNextDive();
  populateBgFish();
  updateBossHud();
  updateHUD();

  let lastTs = performance.now();
  let hudTick = 0;

  function loop(now) {
    // Keep scheduling independent of update/render success. Errors remain visible.
    global.requestAnimationFrame(loop);
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;

    update(dt);
    MJRender.renderGame(ctx, state, state.width, state.height);
    if (minimapCtx && minimapCanvas) {
      MJRender.renderMinimap(minimapCtx, state, minimapCanvas.width, minimapCanvas.height);
    }

    hudTick += dt;
    if (hudTick >= 0.08) {
      hudTick = 0;
      updateHUD();
      if (state.mode === 'boss_arena') updateBossHud();
    }

  }

  global.requestAnimationFrame(loop);
})(window);

