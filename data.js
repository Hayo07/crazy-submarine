/* MJ 宇宙海底自由打捞 v2.0 — 数据配置、大地图区块参数、氧气卡点公式、装备、Boss与典藏藏品 */
(function (global) {
  'use strict';
  const ELITE_SPAWN_RATE = 0.0004;

  /*
   * ================= Lv.0 氧气消耗与深度像素精确换算验算 =================
   * 1) 初始最大氧气 = 100，基础耗氧 = 2.6 氧/秒（第 1 层倍率 1.0x）
   * 2) 初始巡航速度 = 130 px/s（水下阻尼系数 k = 6.5，加速起步时间损失 ≈ 1/6.5 ≈ 0.15s）
   * 3) 世界比例 pxPerMeter = 4.8 px/m：
   *    - 第 1 层底 300m = 1440 px（离开 8m 海面呼吸区 y=38.4px 后净垂直距离 = 1401.6 px）
   *    - 全速垂直下潜至 300m 底部耗时 = (1401.6 + 130/6.5) / 130 ≈ 10.94s ≈ 11.0 秒
   *    - 往返验算：下潜 11s (~28.6 氧) + 底部逛/抓 2~3 件物资/打 1~2 只怪约 14s (~36.4 氧)
   *               + 返航 11s (~28.6 氧) ≈ 93.6 / 100 氧（刚好卡死在第 1 层往返，留 ~6% 紧张容错）
   *    - 不升级耐压/氧气硬下第 2 层（>300m）：立即触发 1.7x 水压倍率 (4.42 氧/秒) + 超水压惩罚，必断氧！
   * =======================================================================
   */
  const WORLD = {
    width: 4200,           // 大地图左右海域宽度 (-2100 ~ +2100)
    surfaceY: 0,           // 海面 Y 坐标
    maxDepthMeters: 1300,  // 最大深度（米）
    pxPerMeter: 4.8,       // 1 米 = 4.8 像素 (300m=1440px, 750m=3600px, 1300m=6240px)
    baseCruiseSpeed: 130,  // Lv.0 初始巡航速度 (px/s)
    baseO2Drain: 2.6,      // Lv.0 第 1 层基础耗氧速率 (氧/秒)
    surfaceBreathDepth: 8, // 8m 以内海面呼吸区（超过此深度开始耗氧）
    boatX: 0,              // 67 补给船位置
    dockRadiusX: 220,      // 补给船水平停靠范围
    dockDepthMeters: 20,   // 停靠允许最大水深（米）
    // 分区区块流式加载参数（7列 x 18行 = 126 个区块，仅激活玩家周围 3x3 区块）
    chunkW: 600,
    chunkH: 350,
    chunkCols: 7,          // 7 * 600 = 4200px
    chunkRows: 18          // 18 * 350 = 6300px (覆盖 0 ~ 6240px)
  };
  WORLD.maxY = WORLD.maxDepthMeters * WORLD.pxPerMeter;
  WORLD.halfW = WORLD.width / 2;

  const RARITY = {
    0: { name: '滚木', stars: '0★', color: '#94a3b8', bg: 'rgba(148,163,184,0.18)', glow: '#64748b' },
    1: { name: '普通', stars: '★', color: '#cbd5e1', bg: 'rgba(203,213,225,0.18)', glow: '#94a3b8' },
    2: { name: '精良', stars: '★★', color: '#38bdf8', bg: 'rgba(56,189,248,0.2)', glow: '#0ea5e9' },
    3: { name: '稀有', stars: '★★★', color: '#c084fc', bg: 'rgba(192,132,252,0.22)', glow: '#a855f7' },
    4: { name: '史诗', stars: '★★★★', color: '#fb923c', bg: 'rgba(251,146,60,0.24)', glow: '#f97316' },
    5: { name: '传说', stars: '★★★★★', color: '#facc15', bg: 'rgba(250,204,21,0.28)', glow: '#eab308' }
  };

  // 3 大深度分层与水压耗氧阶梯
  const ZONES = [
    {
      id: 'shallow',
      layer: 1,
      name: '浅海 67 码头',
      subtitle: '滚木遍地 · 孙笑川抽象领地',
      minDepth: 0,
      maxDepth: 300,
      topColor: '#1696c9',
      bottomColor: '#0c5c8a',
      accent: '#38bdf8',
      pressureRate: 1.0,
      hazardText: '耗氧 1.0× · 浅海巡逻怪与假滚木'
    },
    {
      id: 'xuelian_band',
      layer: 2,
      name: '雪莲寒流带',
      subtitle: '高压寒流 · 东洋雪莲冰宫盘踞',
      minDepth: 300,
      maxDepth: 750,
      topColor: '#0c5c8a',
      bottomColor: '#0a2554',
      accent: '#a5f3fc',
      pressureRate: 1.7,
      hazardText: '耗氧 1.7× · 寒流暗流 · 电水母与讲解石'
    },
    {
      id: 'abyss',
      layer: 3,
      name: '幽渊滚木海沟',
      subtitle: '终极高压 · 无限手套扎啤灭霸镇守',
      minDepth: 750,
      maxDepth: 1300,
      topColor: '#0a2554',
      bottomColor: '#040714',
      accent: '#facc15',
      pressureRate: 2.6,
      hazardText: '耗氧 2.6× · 精英深渊怪 · 5★传说高爆区'
    }
  ];

  // 横向探索特色地标（让 4200px 大海域横向探索充满发现感）
  const LANDMARKS = [
    {
      id: 'shipwreck_67',
      type: 'shipwreck',
      name: '67号浅海沉船',
      x: -1120,
      depth: 185,
      layer: 1,
      color: '#38bdf8'
    },
    {
      id: 'container_reef',
      type: 'containers',
      name: '67废旧集装箱礁',
      x: 1180,
      depth: 215,
      layer: 1,
      color: '#f59e0b'
    },
    {
      id: 'coral_canyon',
      type: 'coral_canyon',
      name: '冰霜珊瑚峡谷',
      x: -1240,
      depth: 500,
      layer: 2,
      color: '#67e8f9'
    },
    {
      id: 'stone_ruins',
      type: 'stone_ruins',
      name: '讲解石古代遗址',
      x: 1160,
      depth: 560,
      layer: 2,
      color: '#fb923c'
    },
    {
      id: 'abyss_bones_west',
      type: 'leviathan_bones',
      name: '幽渊巨骸·西渊',
      x: -1120,
      depth: 1020,
      layer: 3,
      color: '#c084fc'
    },
    {
      id: 'abyss_bones_east',
      type: 'leviathan_bones',
      name: '幽渊巨骸·东沟',
      x: 1320,
      depth: 1090,
      layer: 3,
      color: '#facc15'
    }
  ];

  // 3 座固定分层 Boss 传送门（位于每层横向深处，小地图醒目标记）
  const BOSS_PORTALS = [
    {
      id: 'portal_l1',
      layer: 1,
      bossId: 'boss_sun',
      name: '孙笑川 · 抽象带带空间',
      shortName: 'L1 孙笑川',
      x: -1620,
      depth: 230,
      color: '#a855f7',
      accent: '#facc15'
    },
    {
      id: 'portal_l2',
      layer: 2,
      bossId: 'boss_xuelian',
      name: '东洋雪莲 · 寒流冰宫',
      shortName: 'L2 东洋雪莲',
      x: 1640,
      depth: 590,
      color: '#38bdf8',
      accent: '#e0f2fe'
    },
    {
      id: 'portal_l3',
      layer: 3,
      bossId: 'boss_miejianguo',
      name: '扎啤灭霸 · 无限手套终极殿',
      shortName: 'L3 扎啤灭霸',
      x: -1620,
      depth: 1130,
      color: '#c084fc',
      accent: '#facc15'
    }
  ];
  BOSS_PORTALS.forEach(function (pt) {
    pt.y = pt.depth * WORLD.pxPerMeter;
  });

  // 3 件 Boss 首杀必掉典藏藏品（永久生效船体/战斗/欧气加成）
  const RELICS = [
    {
      id: 'water_filter',
      name: '海水过滤器',
      bossId: 'boss_sun',
      bossName: '第 1 层 Boss · 孙笑川',
      color: '#38bdf8',
      image: 'assets/relic_filter.jpg',
      crop: { x: 0.0, y: 0.08, w: 1.0, h: 0.56 },
      cssObjPos: '50% 40%',
      bilibiliUrl: 'https://www.bilibili.com/video/BV1Ta1TzeEZS/',
      obtainQuote: '我已经打捞到海水过滤器了！',
      tagline: '永久耗氧速率 -15%，且每秒自动过滤回氧 +0.25 氧/s',
      shortBonus: '耗氧 -15% · 回氧 +0.25/s',
      desc: '我已经打捞到海水过滤器了！从抽象大师兄身上缴获的金蓝电解净水黑科技，直接把东海咸水过滤成甘甜氧气，彻底解放深潜续航！',
      effects: {
        o2DrainMult: 0.85,
        o2RegenPerSec: 0.25
      }
    },
    {
      id: 'hanjian', image:'assets/relic_hanjian.jpg', name: '罕舰', bossId: 'boss_xuelian', bossName: '第2层 · 冬雪莲', color: '#67e8f9',
      tagline: '航速 +12% · 耐久 +20% · 鱼雷伤害 +18%', shortBonus: '航速 +12% · 耐久 +20% · 鱼雷 +18%', desc: '来自深海的科幻外星战舰，永久强化潜艇。',
      effects: {speedMult: 1.12, hpMaxMult: 1.20, torpedoDmgMult: 1.18}
    }, {
      id: 'infinity_gauntlet', name: '无限手套', bossId: 'boss_miejianguo', bossName: '第3层 · 扎啤灭霸', color: '#facc15',
      tagline: '鱼雷冷却 -25% · 滚木率减半 · 第3层滚木辣条约6%', shortBonus: '冷却 -25% · 滚木减半', desc: '经典金辉六宝石无限手套，永久改变深海命运。',
      effects: {torpedoCdMult: 0.75, gunmuLatiaoMult: 1.8}
    }
  ];

  const RELICS_BY_ID = {};
  RELICS.forEach(function (r) {
    RELICS_BY_ID[r.id] = r;
  });

  // 海洋小怪与 Boss 守关小怪定义
  const ENEMIES = [
    {
      id: 'box_lunch_fish',
      name: '暴躁67盒饭鱼',
      layer: 1,
      hp: 40,
      speed: 78,
      radius: 20,
      damage: 11,
      o2LeakMin: 6,
      o2LeakMax: 8,
      scoreCoins: 12,
      o2Drop: 14,
      color: '#fb923c',
      ai: 'patrol_chase',
      desc: '吃了 67 码头隔夜盒饭变异的暴躁大鱼，见船就撞，撞完还会震漏你的氧气管。'
    },
    {
      id: 'gunmu_jelly',
      name: '漂浮滚木水母',
      layer: 1,
      hp: 50,
      speed: 54,
      radius: 22,
      damage: 13,
      o2LeakMin: 7,
      o2LeakMax: 9,
      scoreCoins: 15,
      o2Drop: 16,
      color: '#cbd5e1',
      ai: 'bob_patrol',
      desc: '伞盖里装满纯度 100% 空气滚木的奇异水母，挨一下不仅掉船体耐久还会喷泡泡漏氧。'
    },
    {
      id: 'sausage_eel',
      name: '红肠冲锋鳗',
      layer: 2,
      hp: 88,
      speed: 118,
      radius: 21,
      damage: 17,
      o2LeakMin: 8,
      o2LeakMax: 10,
      scoreCoins: 28,
      o2Drop: 20,
      color: '#ef4444',
      ai: 'charger',
      desc: '形似巨型红肠的高速寒流鳗鱼，锁定潜艇后会猛然加速冲锋，务必提前用 67 鱼雷点射！'
    },
    {
      id: 'jellyfish',
      name: '高压电水母',
      layer: 2,
      hp: 76,
      speed: 64,
      radius: 23,
      damage: 16,
      o2LeakMin: 8,
      o2LeakMax: 11,
      scoreCoins: 26,
      o2Drop: 20,
      color: '#ec4899',
      ai: 'shooter_light',
      desc: '雪莲寒流带的带电巡逻水母，浑身滋啦放电，偶尔还会发射微型电球干扰潜艇。'
    },
    {
      id: 'lecturer_stone',
      name: '讲解石巡逻员',
      layer: 2,
      hp: 115,
      speed: 82,
      radius: 24,
      damage: 20,
      o2LeakMin: 9,
      o2LeakMax: 12,
      scoreCoins: 38,
      o2Drop: 24,
      color: '#94a3b8',
      ai: 'patrol_chase',
      desc: '铁面无私的深海巡逻石碑，嘴里念叨着“不许浪费食物！”，撞到即扣耐久并喷氧。'
    },
    {
      id: 'abyss_antman_sentry',
      name: '深渊蚁人哨兵',
      layer: 3,
      hp: 150,
      speed: 106,
      radius: 22,
      damage: 22,
      o2LeakMin: 9,
      o2LeakMax: 12,
      scoreCoins: 54,
      o2Drop: 26,
      color: '#f87171',
      ai: 'shooter_heavy',
      desc: '身着量子潜水甲的深渊哨兵，机动灵活并会点射红色量子光弹，击败常爆高星好货。'
    },
    {
      id: 'void_gunmu_wraith',
      name: '虚空滚木幽灵',
      layer: 3,
      hp: 175,
      speed: 92,
      radius: 25,
      damage: 24,
      o2LeakMin: 10,
      o2LeakMax: 12,
      scoreCoins: 64,
      o2Drop: 30,
      color: '#a855f7',
      ai: 'shooter_heavy',
      desc: '由无数海底滚木怨念汇聚而成的深渊幽灵，会喷射虚空滚木弹幕，是扎啤灭霸的忠实爪牙。'
    }
  ];

  const ENEMIES_BY_ID = {};
  ENEMIES.forEach(function (e) {
    ENEMIES_BY_ID[e.id] = e;
  });

  // 3 位恶搞分层 Boss 定义（绑定真实梗图素材与 B 站出处链接）
  const BOSSES = [
    {
      id: 'boss_sun',
      layer: 1,
      name: '孙笑川',
      title: '第 1 层 Boss · 抽象带带大师兄',
      hp: 600,
      radius: 46,
      speed: 95,
      image: 'assets/boss_sun.png',
      // 源图 241x484 竖图：取上半身与标志性抱臂头像区
      crop: { x: 0.0, y: 0.02, w: 1.0, h: 0.50 },
      cssObjPos: '50% 14%',
      bilibiliUrl: 'https://www.bilibili.com/video/BV122yzzJEy1/',
      accent: '#facc15',
      auraColor: '#22c55e',
      relicId: 'water_filter',
      guardWave: ['box_lunch_fish', 'gunmu_jelly', 'box_lunch_fish'],
      o2Reward: 48,
      lootMinRarity: 2,
      lootMaxRarity: 3,
      lootCount: 3,
      skillsDesc: '丢臭鞋扇形弹幕 · 抽象带带冲击波 · 全屏抽象梗弹幕',
      desc: '浅海 67 码头深处的抽象霸主！脚踏绿草蓝天降临海底，一言不合就朝潜艇狂丢臭鞋和带带冲击波。',
      introDanmaku: [
        '警告！第 1 层 Boss【孙笑川】闪亮登场！！',
        '带带大师兄：海底谁在捞我东西？给我站住！',
        '抽象圣体降临浅海，小心臭鞋弹幕！'
      ],
      battleDanmaku: [
        '这波啊，这波是大师兄亲自丢鞋！',
        '带带冲击波来了！快按冲刺走位！',
        '别笑！你笑一下我再丢三只臭鞋！',
        '海底抽象教父，名不虚传！'
      ]
    },
    {
      id: 'boss_xuelian',
      layer: 2,
      name: '东洋雪莲',
      title: '第 2 层 Boss · 寒流冬雪莲',
      hp: 1700,
      radius: 50,
      speed: 112,
      image: 'assets/boss_xuelian.jpg',
      // 源图 705x442 横图：居中裁取面部与雪莲头饰，避开底部字幕条
      crop: { x: 0.14, y: 0.0, w: 0.68, h: 0.84 },
      cssObjPos: '48% 18%',
      bilibiliUrl: 'https://www.bilibili.com/video/BV1iW4y1W7nW/',
      accent: '#67e8f9',
      auraColor: '#38bdf8',
      relicId: 'hanjian',
      guardWave: ['sausage_eel', 'jellyfish', 'lecturer_stone', 'sausage_eel'],
      o2Reward: 68,
      lootMinRarity: 3,
      lootMaxRarity: 4,
      lootCount: 3,
      skillsDesc: '冰晶花瓣散射弹幕 · 十字飞镖连射 · 寒霜减速圈',
      desc: '盘踞在雪莲寒流带冰宫的神秘冬雪莲，头戴蓝白雪莲发饰，出招狠辣华丽，还会放出寒霜领域减速潜艇。',
      introDanmaku: [
        '警告！第 2 层 Boss【东洋雪莲】现身寒流冰宫！！',
        '东洋雪莲：你爹都不认识了是吧？',
        '极寒警报！小心冰晶花瓣与十字飞镖连射！'
      ],
      battleDanmaku: [
        '你爹都不认识了是吧！',
        '冰晶花瓣散射！找缝隙钻过去！',
        '寒霜减速圈展开了，别踩进冰阵里！',
        '十字飞镖三连发，走位走位！'
      ]
    },
    {
      id: 'boss_miejianguo',
      layer: 3,
      name: '扎啤灭霸（最终威力无限手套）',
      shortName: '无限手套扎啤灭霸',
      title: '第 3 层最终 Boss · 紫薯无限响指王',
      hp: 3900,
      radius: 56,
      speed: 122,
      image: 'assets/boss_miejianguo.png',
      // 源图 213x205：精准裁掉底部约 18% 的 B 站播放量/弹幕数条与右上角多余字，聚焦紫薯老头头像
      crop: { x: 0.09, y: 0.0, w: 0.80, h: 0.80 },
      cssObjPos: '49% 12%',
      bilibiliUrl: 'https://www.bilibili.com/video/BV174486nEYB/',
      accent: '#facc15',
      auraColor: '#a855f7',
      hasGauntlet: true,
      // 预留自定义无限手套贴图自动换图口（默认使用漫威经典金辉六宝石无限手套矢量绘制）
      gauntletOptionalImage: 'assets/infinity_gauntlet.png',
      relicId: 'infinity_gauntlet',
      guardWave: ['lecturer_stone', 'abyss_antman_sentry', 'void_gunmu_wraith', 'abyss_antman_sentry', 'void_gunmu_wraith'],
      o2Reward: 100,
      lootMinRarity: 4,
      lootMaxRarity: 5,
      lootCount: 2,
      alwaysDropGunmuLatiao: true,
      skillsDesc: '六宝石激光束 · 响指紫环扩散弹幕 · 召唤滚木小弟 · <50%血二阶段狂暴',
      desc: '幽渊海沟最深处的终极支配者！紫薯老头佩戴闪耀六宝石的无限手套，一旦狂暴就会狂打响指试图把整片海域化作滚木！',
      introDanmaku: [
        '终极警报！！第 3 层最终 Boss【带有无限手套的扎啤灭霸】降临！！',
        '扎啤灭霸：打个响指，让你一船好货全变滚木！',
        '六颗梗宝石已全部充能，准备迎战终极响指！'
      ],
      battleDanmaku: [
        '六宝石激光蓄能！快躲开紫色瞄准线！',
        '啪！响指紫环扩散弹幕来了！',
        '滚木小弟们，给我拦住这艘 MJ 潜艇！',
        '无限手套发威了！全员拉响最高警报！'
      ],
      phase2Danmaku: [
        '⚠️ 扎啤灭霸进入二阶段狂暴！！六宝石超载全开！！',
        '扎啤灭霸：没有人能从我的无限手套下带走滚木辣条！'
      ]
    }
  ];

  const BOSSES_BY_ID = {};
  BOSSES.forEach(function (b) {
    BOSSES_BY_ID[b.id] = b;
  });

  // MJ 宇宙全物资图鉴池 (14 种物品：0星滚木 ~ 5星滚木辣条/深海蚁人)
  const ITEMS = [
    {
      id: 'gunmu',
      name: '滚木',
      rarity: 0,
      value: 0,
      weight: 0,
      minDepth: 0,
      maxDepth: 1300,
      spawnWeight: 18,
      radius: 19,
      isGunmu: true,
      desc: '滚木',
      pickupMsg: '滚木',
      danmaku: ['滚木']
    },
    {
      id: 'box_lunch',
      name: '67盒饭残渣',
      rarity: 1,
      value: 18,
      weight: 1.0,
      minDepth: 15,
      maxDepth: 360,
      spawnWeight: 22,
      radius: 18,
      desc: '67号码头昨晚遗落的神秘盒饭，汤汁已与东海融为一体，勉强能卖点回收费。',
      danmaku: ['67盒饭泡发版，香迷糊了', '讲解石看了都说不能浪费']
    },
    {
      id: 'old_bottle',
      name: '旧水瓶',
      rarity: 1,
      value: 15,
      weight: 0.7,
      minDepth: 10,
      maxDepth: 320,
      spawnWeight: 24,
      radius: 16,
      desc: '漂了半个世纪的经典塑料水瓶，瓶盖上隐约刻着“谢谢惠顾（滚木）”。',
      danmaku: ['海底环保卫士启动！', '蚊子腿也是67币']
    },
    {
      id: 'antman_footprint',
      name: '失踪蚁人的足迹',
      rarity: 1,
      value: 28,
      weight: 0.6,
      minDepth: 40,
      maxDepth: 480,
      spawnWeight: 16,
      radius: 17,
      desc: '哦对了，蚁人去哪了？海底细沙上留着一串用放大镜才能看清的微观脚印。',
      danmaku: ['哦对了，蚁人去哪了？', '线索+1，蚁人绝对还在海里！']
    },
    {
      id: 'latiao',
      name: '辣条',
      rarity: 2,
      value: 58,
      weight: 1.1,
      minDepth: 30,
      maxDepth: 650,
      spawnWeight: 22,
      radius: 20,
      desc: '校园硬通货基础款，红油浓郁、包装抗压，解馋又保值！',
      danmaku: ['经典辣条！稳稳入账', '校园硬通货，海底也保值', '红油辣条，香到水母都回头']
    },
    {
      id: 'coupon_67',
      name: '67餐厅优惠券',
      rarity: 2,
      value: 48,
      weight: 0.5,
      minDepth: 25,
      maxDepth: 540,
      spawnWeight: 18,
      radius: 18,
      desc: '“满67立减6.7”，在海水里泡了半年字迹依然清晰，重量极轻性价比拉满。',
      danmaku: ['67餐厅神券到手！', '轻飘飘还能卖钱，爽！']
    },
    {
      id: 'yili_milk',
      name: '伊利牛奶（两箱）',
      rarity: 3,
      value: 145,
      weight: 2.8,
      minDepth: 220,
      maxDepth: 920,
      spawnWeight: 15,
      radius: 24,
      desc: '沉甸甸的两整箱伊利牛奶——两箱才勉强能跟一包滚木辣条碰一碰。',
      danmaku: ['两箱伊利牛奶！就是有点压舱', '伊利牛奶两箱，勉强对标半包滚木辣条']
    },
    {
      id: 'mystery_sausage',
      name: '神秘红肠',
      rarity: 3,
      value: 120,
      weight: 1.5,
      minDepth: 210,
      maxDepth: 820,
      spawnWeight: 17,
      radius: 21,
      desc: '寒流带特产真空防水红肠，浓郁蒜香经常把红肠冲锋鳗和电水母吸引过来。',
      danmaku: ['红肠到手，配牛奶绝了！', '海底特产红肠，真材实料']
    },
    {
      id: 'mj_web_can',
      name: 'MJ蛛丝罐',
      rarity: 3,
      value: 165,
      weight: 1.3,
      minDepth: 270,
      maxDepth: 980,
      spawnWeight: 13,
      radius: 19,
      desc: '爱慕杰同款高弹蛛丝发射罐，据说连机械抓钩看了都自愧不如。',
      danmaku: ['MJ同款蛛丝罐！含金量飙升', '这玩意拿去换装备肯定值钱']
    },
    {
      id: 'combo_gift',
      name: '随心配秘宝（牛奶+红肠礼盒）',
      rarity: 4,
      value: 310,
      weight: 3.0,
      minDepth: 480,
      maxDepth: 1220,
      spawnWeight: 11,
      radius: 25,
      desc: 'MJ宇宙豪华随心配礼盒，左手牛奶右手红肠，体面人的深海下午茶。',
      danmaku: ['随心配礼盒出货！！', '牛奶+红肠双拼，血赚一笔！']
    },
    {
      id: 'thanos_glove',
      name: '扎啤灭霸的手套残片',
      rarity: 4,
      value: 360,
      weight: 2.3,
      minDepth: 540,
      maxDepth: 1280,
      spawnWeight: 9,
      radius: 23,
      desc: '传说打一个响指就会把半片海域的宝物变成滚木的禁忌残片，收藏价值极高。',
      danmaku: ['扎啤灭霸手套残片！千万别打响指！', '别把全海变滚木啊喂！']
    },
    {
      id: 'stone_scoreboard',
      name: '讲解石的评分板',
      rarity: 4,
      value: 335,
      weight: 2.0,
      minDepth: 520,
      maxDepth: 1220,
      spawnWeight: 10,
      radius: 23,
      desc: '上面用醒目红字写着“不许浪费食物，扣十分！”，讲解石正在寒流带气急败坏地找它。',
      danmaku: ['把讲解石的评分板都顺走了哈哈！', '这下谁来给我扣分？']
    },
    {
      id: 'gunmu_latiao',
      name: '滚木辣条',
      rarity: 5,
      value: 888,
      weight: 1.4,
      minDepth: 680,
      maxDepth: 1300,
      spawnWeight: 6.5,
      radius: 24,
      isLegendary: true,
      desc: 'MJ宇宙终极硬通货！伊利牛奶要两箱，滚木辣条只要一包，含金量不用多说！',
      bannerSub: '伊利牛奶要两箱，滚木辣条只要一包，含金量不用多说！',
      danmaku: [
        '伊利牛奶要两箱，滚木辣条只要一包，含金量不用多说！',
        '别告老师了，请你吃滚木辣条！',
        '★★★★★ 滚木辣条出货！全场起立！！',
        '欧皇附体！一包滚木辣条直接财富自由！',
        '67船长连夜鸣笛庆祝：滚木辣条归位！'
      ]
    },
    {
      id: 'abyss_antman',
      name: '深海躲藏的蚁人',
      rarity: 5,
      value: 760,
      weight: 0.9,
      minDepth: 840,
      maxDepth: 1300,
      spawnWeight: 4.5,
      radius: 22,
      isLegendary: true,
      desc: '找了一整季，原来蚁人一直穿着微型潜水服躲在马里亚纳海沟！',
      bannerSub: '找了一整季，原来蚁人躲在马里亚纳海沟！',
      danmaku: [
        '破案了！找了一整季的蚁人居然在幽渊海沟！',
        '哦对了，蚁人终于被捞上来了！',
        '★★★★★ 彩蛋传说：深海蚁人归队！'
      ]
    }
  ];

  const ITEMS_BY_ID = {};
  ITEMS.forEach(function (item) {
    ITEMS_BY_ID[item.id] = item;
  });

  // 升级商店配置（10 项：涵盖氧气、耐压、推进、抓钩、声呐、欧气、货舱 + 67鱼雷、装填器、船体装甲）
  const UPGRADES = [
    {
      id: 'oxygen',
      name: '氧气瓶容量',
      icon: '🫧',
      category: 'survival',
      desc: '大幅提升最大氧气储备，突破第 1 层卡点进军寒流带与海沟',
      maxLevel: 5,
      costs: [80, 190, 380, 720, 1250],
      values: [100, 145, 195, 255, 320, 390],
      formatVal: function (v) { return v + ' 氧'; }
    },
    {
      id: 'armor',
      name: '船体装甲',
      icon: '❤️',
      category: 'combat',
      desc: '提升船体耐久上限与减伤率，减少低血量漏氧风险',
      maxLevel: 5,
      costs: [95, 220, 430, 790, 1360],
      values: [
        { maxHp: 100, dr: 0.00 },
        { maxHp: 130, dr: 0.08 },
        { maxHp: 165, dr: 0.16 },
        { maxHp: 205, dr: 0.24 },
        { maxHp: 255, dr: 0.32 },
        { maxHp: 310, dr: 0.40 }
      ],
      formatVal: function (v) { return v.maxHp + ' 耐久 / 减伤' + Math.round(v.dr * 100) + '%'; }
    },
    {
      id: 'torpedo',
      name: '67 鱼雷等级',
      icon: '🚀',
      category: 'combat',
      desc: 'Lv.1单发 → Lv.2双联装 → Lv.3红肠爆裂溅射 → Lv.4追踪滚木 → Lv.5随心配三连发',
      maxLevel: 4, // 0..4 对应显示 Lv.1 ~ Lv.5
      displayBaseLevel: 1,
      costs: [110, 260, 520, 980],
      values: [
        { tier: 1, label: '单发鱼雷', count: 1, dmg: 18, cooldown: 0.85, splash: 0, splashDmg: 0, homing: 0.25 },
        { tier: 2, label: '双联装', count: 2, dmg: 14, cooldown: 0.76, splash: 0, splashDmg: 0, homing: 0.32 },
        { tier: 3, label: '红肠爆裂', count: 2, dmg: 21, cooldown: 0.66, splash: 78, splashDmg: 8, homing: 0.40 },
        { tier: 4, label: '追踪滚木', count: 2, dmg: 29, cooldown: 0.56, splash: 92, splashDmg: 8, homing: 0.85 },
        { tier: 5, label: '随心配三连发', count: 3, dmg: 25.333333333333332, cooldown: 0.45, splash: 105, splashDmg: 8, homing: 0.95 }
      ],
      formatVal: function (v) {
        const burst = v.count * v.dmg;
        return v.label + ' (' + burst + '伤/' + v.cooldown.toFixed(2) + 's)';
      }
    },
    {
      id: 'reloader',
      name: '鱼雷装填器',
      icon: '⚙️',
      category: 'combat',
      desc: '进一步缩减 67 鱼雷冷却时间并提升弹体巡航速度',
      maxLevel: 5,
      costs: [85, 200, 390, 720, 1220],
      values: [
        { cdMult: 1.00, speed: 470 },
        { cdMult: 0.92, speed: 520 },
        { cdMult: 0.84, speed: 575 },
        { cdMult: 0.76, speed: 635 },
        { cdMult: 0.68, speed: 700 },
        { cdMult: 0.60, speed: 770 }
      ],
      formatVal: function (v) { return '冷却x' + v.cdMult.toFixed(2) + ' · 弹速' + v.speed; }
    },
    {
      id: 'hull',
      name: '耐压船壳',
      icon: '🛡️',
      category: 'survival',
      desc: '解锁更深海域额定安全深度，防止超水压持续掉血与剧烈耗氧',
      maxLevel: 5,
      costs: [110, 260, 520, 920, 1500],
      values: [300, 520, 760, 1000, 1200, 1400],
      formatVal: function (v) { return '安全 ' + v + 'm'; }
    },
    {
      id: 'thruster',
      name: '推进器速度',
      icon: '⚡',
      category: 'mobility',
      desc: '提升巡航速度与冲刺加速效率（初始 130 px/s）',
      maxLevel: 5,
      costs: [90, 210, 420, 780, 1300],
      values: [1.0, 1.22, 1.44, 1.68, 1.94, 2.22],
      formatVal: function (v) { return Math.round(WORLD.baseCruiseSpeed * v) + ' px/s'; }
    },
    {
      id: 'claw',
      name: '抓钩射程与拉力',
      icon: '🪝',
      category: 'salvage',
      desc: '增长机械抓钩射程、出钩速度与重物拉回力',
      maxLevel: 5,
      costs: [85, 200, 400, 740, 1280],
      values: [
        { range: 185, speed: 580, pull: 1.0 },
        { range: 230, speed: 670, pull: 1.25 },
        { range: 280, speed: 770, pull: 1.5 },
        { range: 335, speed: 880, pull: 1.8 },
        { range: 395, speed: 1000, pull: 2.15 },
        { range: 460, speed: 1140, pull: 2.55 }
      ],
      formatVal: function (v) { return v.range + 'px / ' + Math.round(v.pull * 100) + '%拉力'; }
    },
    {
      id: 'sonar',
      name: '声呐范围与冷却',
      icon: '📡',
      category: 'salvage',
      desc: '扩大 R 声呐识破“滚木”伪装与扫描高星物资的范围',
      maxLevel: 5,
      costs: [75, 180, 360, 680, 1180],
      values: [
        { radius: 360, cooldown: 8.5, duration: 7.0 },
        { radius: 460, cooldown: 7.2, duration: 8.5 },
        { radius: 570, cooldown: 6.0, duration: 10.0 },
        { radius: 690, cooldown: 4.9, duration: 12.0 },
        { radius: 830, cooldown: 3.9, duration: 14.0 },
        { radius: 980, cooldown: 3.0, duration: 16.5 }
      ],
      formatVal: function (v) { return v.radius + 'px / ' + v.cooldown.toFixed(1) + 's'; }
    },
    {
      id: 'luck',
      name: '幸运欧气',
      icon: '🍀',
      category: 'salvage',
      desc: '每级将滚木率降低0.35个百分点，转为2星物资；不增加高星概率。',
      maxLevel: 5,
      costs: [120, 280, 560, 980, 1680],
      values: [
        { reduction: 0.00 },
        { reduction: 0.35 },
        { reduction: 0.70 },
        { reduction: 1.05 },
        { reduction: 1.40 },
        { reduction: 1.75 }
      ],
      formatVal: function (v) { return '滚木率 -' + v.reduction.toFixed(2) + '个百分点'; }
    },
    {
      id: 'cargo',
      name: '货舱扩容',
      icon: '📦',
      category: 'salvage',
      desc: '扩大单趟货舱上限，同时减轻载货负重减速',
      maxLevel: 5,
      costs: [95, 220, 440, 820, 1400],
      values: [
        { slots: 6, dragReduce: 0.0 },
        { slots: 8, dragReduce: 0.14 },
        { slots: 10, dragReduce: 0.26 },
        { slots: 12, dragReduce: 0.38 },
        { slots: 14, dragReduce: 0.5 },
        { slots: 16, dragReduce: 0.62 }
      ],
      formatVal: function (v) { return v.slots + ' 格货舱'; }
    }
  ];

  UPGRADES.forEach(function(u) {
    u.costs = u.costs.map(function(v,i){return Math.round(v * (i < 2 ? 1 : 1.7 + (i-2)*0.4));});
    if(u.id === 'torpedo') u.values.forEach(function(v,i){v.dmg=[18,28,42,58,76][i]/v.count;v.splashDmg=0;v.cooldown=[0.85,0.79,0.72,0.65,0.58][i];});
  });
  const UPGRADES_BY_ID = {};
  UPGRADES.forEach(function (u) {
    UPGRADES_BY_ID[u.id] = u;
  });

  const EVENT_DANMAKU = {
    dockSettle: [
      '67 补给船收货成功！船体免费满修！',
      '满载而归，今天吃点好的！',
      '平安上岸，一包没丢就是胜利！'
    ],
    emergencyO2: [
      '氧气耗尽！差点全变成滚木了！',
      '贪深海的下场，紧急弹射保命要紧！',
      '货丢了一半，还好人上来了！'
    ],
    emergencyHp: [
      '船壳破成筛子啦！紧急弹射回 67 船维修！',
      '挨打漏氧直接寄了！快升级船体装甲和 67 鱼雷！',
      '留得潜艇在，不怕没辣条捞！'
    ],
    lecturerHit: [
      '讲解石：不许浪费食物！！',
      '完蛋，被讲解石贴脸扣分还震漏氧气了！',
      '快用 67 鱼雷轰飞讲解石！'
    ],
    jellyHit: [
      '滋啦！被电水母麻住漏氧了！',
      '好麻！水母这放电直接把氧气管震漏！'
    ],
    sonarPing: [
      '声呐全开！看看哪个袋子里藏着滚木！',
      '滴——扫一扫，避雷滚木狙击传说！'
    ],
    mysteryLegendary: [
      '盲盒出滚木辣条？！欧皇吃我一矛！',
      '盲盒奇迹！这含金量直接拉满！'
    ],
    enemyKill: [
      '67 鱼雷正中靶心！顺手吃口补氧泡泡！',
      '清理障碍！顺便爆出一件海底好货！'
    ],
    relicUnlock: [
      '🏆 典藏藏品永久激活！潜艇战力史诗级飙升！',
      '这件 Boss 典藏藏品含金量拉满！！'
    ]
  };

  function getZoneByDepth(depthMeters) {
    for (let i = 0; i < ZONES.length; i++) {
      if (depthMeters < ZONES[i].maxDepth || i === ZONES.length - 1) {
        return ZONES[i];
      }
    }
    return ZONES[0];
  }

  function getUpgradeValue(levels, id) {
    const u = UPGRADES_BY_ID[id];
    if (!u) return null;
    const lvl = Math.max(0, Math.min(u.maxLevel, levels[id] || 0));
    return u.values[lvl];
  }

  function getChunkCoords(x, y) {
    const cx = Math.max(0, Math.min(WORLD.chunkCols - 1, Math.floor((x + WORLD.halfW) / WORLD.chunkW)));
    const cy = Math.max(0, Math.min(WORLD.chunkRows - 1, Math.floor(Math.max(0, y) / WORLD.chunkH)));
    return { cx: cx, cy: cy, key: cx + ',' + cy };
  }

  global.MJData = {
    ELITE_SPAWN_RATE: ELITE_SPAWN_RATE,
    WORLD: WORLD,
    RARITY: RARITY,
    ZONES: ZONES,
    LANDMARKS: LANDMARKS,
    BOSS_PORTALS: BOSS_PORTALS,
    RELICS: RELICS,
    RELICS_BY_ID: RELICS_BY_ID,
    ENEMIES: ENEMIES,
    ENEMIES_BY_ID: ENEMIES_BY_ID,
    BOSSES: BOSSES,
    BOSSES_BY_ID: BOSSES_BY_ID,
    ITEMS: ITEMS,
    ITEMS_BY_ID: ITEMS_BY_ID,
    UPGRADES: UPGRADES,
    UPGRADES_BY_ID: UPGRADES_BY_ID,
    EVENT_DANMAKU: EVENT_DANMAKU,
    getZoneByDepth: getZoneByDepth,
    getUpgradeValue: getUpgradeValue,
    getChunkCoords: getChunkCoords
  };
})(window);
