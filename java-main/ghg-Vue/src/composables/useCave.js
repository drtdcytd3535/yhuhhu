import { reactive, computed, ref } from 'vue'

/* =============================================================
 * 我的洞府 · 修为 / 灵石 / 藏书阁 / 足迹 / 签到 / 修炼
 *
 * 数据分层：
 *   - 数据库 t_cave 为权威数据源（后端 /api/cave），换浏览器、清缓存都不丢
 *   - localStorage 仅为离线缓存与首屏秒开，断网也能继续玩，联网后自动补传
 *   - 境界配置取自 t_realm / t_realm_stage（/api/realms），取不到时用内置兜底
 * ============================================================= */

/* ==================== 接口地址 ==================== */
const API_CAVE = '/api/cave'
const API_REALMS = '/api/realms'
const API_CONTENT = '/api/content'

/* ==================== 内置境界配置（兜底） ==================== */

/**
 * 仙逆境界表（依原著四大步序列）
 * - segs：该境内的层次数（凝气十五层、踏天九桥，其余十重）
 * - span：该境所需修为
 * - unit：重数单位；suffix：境界后缀（前期称"期"，第二步起称"境"）
 * - step：所属大阶段，用于境界表分组
 */
const DEFAULT_REALMS = [
  // 第一步 · 凡蜕问道
  { name: '凝气', suffix: '期', unit: '层', segs: 15, span: 150, step: 'first' },
  { name: '筑基', suffix: '期', unit: '重', segs: 10, span: 160, step: 'first' },
  { name: '结丹', suffix: '期', unit: '重', segs: 10, span: 260, step: 'first' },
  { name: '元婴', suffix: '期', unit: '重', segs: 10, span: 420, step: 'first' },
  { name: '化神', suffix: '期', unit: '重', segs: 10, span: 680, step: 'first' },
  { name: '婴变', suffix: '期', unit: '重', segs: 10, span: 1100, step: 'first' },
  { name: '问鼎', suffix: '期', unit: '重', segs: 10, span: 1800, step: 'first' },
  // 过渡 · 阴虚阳实
  { name: '阴虚', suffix: '期', unit: '重', segs: 10, span: 900, step: 'bridge1' },
  { name: '阳实', suffix: '期', unit: '重', segs: 10, span: 900, step: 'bridge1' },
  // 第二步 · 规则掌控
  { name: '窥涅', suffix: '境', unit: '重', segs: 10, span: 2600, step: 'second' },
  { name: '净涅', suffix: '境', unit: '重', segs: 10, span: 3800, step: 'second' },
  { name: '碎涅', suffix: '境', unit: '重', segs: 10, span: 5200, step: 'second' },
  // 第三步 · 本源超脱
  { name: '空涅', suffix: '境', unit: '重', segs: 10, span: 7000, step: 'third' },
  { name: '空灵', suffix: '境', unit: '重', segs: 10, span: 9500, step: 'third' },
  { name: '空玄', suffix: '境', unit: '重', segs: 10, span: 13000, step: 'third' },
  { name: '空劫', suffix: '境', unit: '重', segs: 10, span: 18000, step: 'third' },
  // 第四步 · 踏天超脱
  { name: '踏天', suffix: '境', unit: '桥', segs: 9, span: 27000, step: 'fourth' }
]

/** 大阶段命名与说明，供境界表分组展示 */
const DEFAULT_STEPS = [
  { key: 'first', badge: '第一步', label: '凡蜕问道', note: '引气入体至问鼎，凡躯蜕为仙体' },
  { key: 'bridge1', badge: '过渡', label: '阴虚阳实', note: '元神吐纳元力、化元完成，方入第二步' },
  { key: 'second', badge: '第二步', label: '规则掌控', note: '窥涅天仙 · 净涅仙王 · 碎涅仙君，碎涅圆满需渡天人五衰' },
  { key: 'third', badge: '第三步', label: '本源超脱', note: '空涅仙帝至空劫大天尊，言出法随，需渡九次玄劫' },
  { key: 'fourth', badge: '第四步', label: '踏天超脱', note: '踏天九桥，一步一桥，明悟轮回真我' }
]

/** 当前生效的境界配置（数据库加载后覆盖内置值） */
export const realms = ref(DEFAULT_REALMS)
/** 当前生效的大阶段配置 */
export const STEPS = ref(DEFAULT_STEPS)
/** 境界配置来源：'db' 数据库 / 'builtin' 内置兜底 */
export const realmSource = ref('builtin')

/* ==================== 数值规则 ==================== */
/** 收录藏书阁一次的修为（五千） */
const FAV_EXP = 5000
/** 首次研读一次的修为 */
const HISTORY_EXP = 15
/** 签到灵石 */
const SIGN_STONES = 50
/** 签到修为 */
const SIGN_EXP = 10
/** 藏书阁容量上限 */
const FAVS_MAX = 50
/** 足迹保留条数 */
const HISTORY_MAX = 100
/** 每日修炼（小游戏）可得修为上限 */
export const TRAIN_LIMIT = 300
/** 灵石倍率：每日修炼所得灵石 = 所得修为 × 7 */
export const STONE_RATE = 7
/** 写入数据库的防抖间隔（毫秒） */
const PUSH_DELAY = 400

/* ==================== 天宝坊市（原商店）· 极品装备 ==================== */

/**
 * 装备目录（仙逆 / 斗破苍穹 两大原著中的极品之物）
 * - id：唯一标识，存档中只记 id
 * - from：出处，《仙逆》/《斗破苍穹》
 * - kind：类别（本命至宝 / 护甲 / 兵刃 / 异火 / 身法 …）
 * - bonus：佩戴后每日修炼所得修为加成（0.4 = +40%）
 * - stats：战斗属性加成（为「挑战宗门」准备）：
 *     atk 攻击 / def 防御 / hp 气血 / spd 身法 / crit 暴击率(%)
 *     存档只存装备 id，属性由本目录推导，无需落库
 * - price：售价（灵石）
 */
export const EQUIPS = [
  {
    id: 'xuanzhong-chi',
    name: '玄重尺',
    from: '斗破苍穹',
    kind: '兵刃',
    bonus: 0.1,
    price: 1200,
    ico: '▬',
    stats: { atk: 30, def: 8, hp: 60, spd: 0, crit: 0 },
    desc: '萧炎少年时所负黑铁重尺，重逾三千斤，一尺压下万法皆退。'
  },
  {
    id: 'sanqian-leidong',
    name: '三千雷动',
    from: '斗破苍穹',
    kind: '身法',
    bonus: 0.12,
    price: 1500,
    ico: '⇶',
    stats: { atk: 10, def: 4, hp: 30, spd: 25, crit: 5 },
    desc: '雷族秘传身法，身化雷光，一步三影，来去无痕。'
  },
  {
    id: 'nixian-jian',
    name: '逆仙剑',
    from: '仙逆',
    kind: '本命飞剑',
    bonus: 0.15,
    price: 1600,
    ico: '†',
    stats: { atk: 38, def: 2, hp: 20, spd: 6, crit: 8 },
    desc: '王林本命飞剑，剑意逆天而行，出鞘即斩因果。'
  },
  {
    id: 'ziyun-yi',
    name: '紫云翼',
    from: '斗破苍穹',
    kind: '飞行斗技',
    bonus: 0.18,
    price: 2000,
    ico: '⋀',
    stats: { atk: 16, def: 6, hp: 40, spd: 30, crit: 4 },
    desc: '以紫云凝成的双翼，振翅之间冲霄九万，斗气自生。'
  },
  {
    id: 'gushen-zhanjia',
    name: '古神战甲',
    from: '仙逆',
    kind: '护身宝甲',
    bonus: 0.22,
    price: 2400,
    ico: '⛨',
    stats: { atk: 6, def: 45, hp: 180, spd: 0, crit: 0 },
    desc: '古神一族血肉秘法所铸，甲在身则万法难侵，肉身成圣之基。'
  },
  {
    id: 'qinglian-dixinhui',
    name: '青莲地心火',
    from: '斗破苍穹',
    kind: '异火',
    bonus: 0.28,
    price: 3000,
    ico: '❀',
    stats: { atk: 42, def: 10, hp: 80, spd: 8, crit: 6 },
    desc: '异火榜第十九，生于地心青莲，火中藏莲意，可淬体炼丹。'
  },
  {
    id: 'yunluo-xinyan',
    name: '陨落心炎',
    from: '斗破苍穹',
    kind: '异火',
    bonus: 0.32,
    price: 3400,
    ico: '✹',
    stats: { atk: 50, def: 8, hp: 60, spd: 12, crit: 10 },
    desc: '异火榜第十四，自天外陨石而生的心火，无形无质，焚魂于默然。'
  },
  {
    id: 'tianni-zhu',
    name: '天逆珠',
    from: '仙逆',
    kind: '本命至宝',
    bonus: 0.4,
    price: 3600,
    ico: '◉',
    stats: { atk: 30, def: 25, hp: 150, spd: 15, crit: 8 },
    desc: '王林本命至宝，珠内自成天逆空间，可纳灵力、温养神魂、逆转一线生机。'
  },
  {
    id: 'jinglian-yaohuo',
    name: '净莲妖火',
    from: '斗破苍穹',
    kind: '异火榜第三',
    bonus: 0.5,
    price: 5600,
    ico: '✺',
    stats: { atk: 75, def: 18, hp: 120, spd: 18, crit: 15 },
    desc: '异火榜第三，妖异净莲绽放之时，万里苍穹尽作火海。'
  }
]

/**
 * 战斗属性说明（属性名 → 展示文案），挑战宗门面板可直接复用
 */
export const STAT_DEFS = [
  { key: 'atk', name: '攻击', ico: '⚔' },
  { key: 'def', name: '防御', ico: '⛨' },
  { key: 'hp', name: '气血', ico: '❤' },
  { key: 'spd', name: '身法', ico: '➤' },
  { key: 'crit', name: '暴击', ico: '✦', suffix: '%' }
]

/** 取某件装备的战斗属性（无则返回全零） */
export function equipStats(item) {
  const zero = { atk: 0, def: 0, hp: 0, spd: 0, crit: 0 }
  if (!item || !item.stats) return zero
  return { ...zero, ...item.stats }
}

/**
 * 战力评定：把一套属性折算成一个数值，供挑战宗门比对敌我强度
 * 攻击权重最高，暴击次之，气血按比例折算
 */
export function battlePower(stats) {
  const s = equipStats({ stats })
  return Math.round(s.atk * 3 + s.def * 2 + s.hp * 0.3 + s.spd * 1.5 + s.crit * 8)
}

/** 按 id 取装备定义 */
export function findEquip(id) {
  return EQUIPS.find((e) => e.id === id) || null
}

/* ==================== 域外虚空漫游 · 专属数据 ==================== */

/** 虚空灵蕴上限（每 60 秒回复 5 点） */
export const VOID_MAX = 10000

/**
 * 灵魂境界：决定最高可炼丹品（凡境 1~7 / 灵境 8 赋灵 / 天境 9 / 帝境 帝品）
 * - maxPower：该境灵魂力上限
 * - needExp：灵魂经验满此值方可尝试突破（凡境为 0，起点）
 * - break：突破到下一境的门槛（材料 + 瓶颈试炼），帝境为 null
 */
export const SOUL_REALMS = [
  { name: '凡境', maxGrade: 7, maxPower: 60, needExp: 0, note: '一品～七品', break: {
    any: [{ k: 'matYuling', n: 2 }, { k: 'matDanling', n: 1 }],
    anyLabel: '玉灵粉尘×2 或 丹灵浆×1',
    mats: [{ k: 'matFamen', n: 1 }],
    trial: '识海试炼', rate: 0.8, unlock: '八品丹 · 可赋灵'
  } },
  { name: '灵境', maxGrade: 8, maxPower: 120, needExp: 80, note: '八品 · 可赋灵', break: {
    any: [], anyLabel: '',
    mats: [{ k: 'matBenyuan', n: 3 }, { k: 'matDixin', n: 2 }],
    trial: '灵魂实体化试炼', rate: 0.6, unlock: '九品丹'
  } },
  { name: '天境', maxGrade: 9, maxPower: 200, needExp: 240, note: '九品', break: {
    any: [], anyLabel: '',
    mats: [{ k: 'matTianmu', n: 1 }, { k: 'matPutixin', n: 1 }],
    trial: '天墓问魂', rate: 0.45, unlock: '帝品丹'
  } },
  { name: '帝境', maxGrade: 10, maxPower: 320, needExp: 600, note: '帝品', break: null }
]

/** 养魂材料 / 突破材料目录（存于 cave.void，随存档落库） */
export const SOUL_MATS = [
  { key: 'matYuling', name: '玉灵粉尘', ico: '✧', use: '炼化涨经验 · 突破灵境' },
  { key: 'matDanling', name: '丹灵浆', ico: '◈', use: '突破灵境' },
  { key: 'matFamen', name: '灵魂修炼法门', ico: '▤', use: '突破灵境所需' },
  { key: 'matHunying', name: '魂婴果', ico: '❀', use: '炼化 · 大量灵魂经验' },
  { key: 'matYanghun', name: '养魂涎', ico: '◍', use: '炼化 · 灵魂经验' },
  { key: 'matPutixin', name: '菩提心', ico: '✺', use: '炼化 · 突破帝境' },
  { key: 'matDixin', name: '地心魂髓', ico: '◆', use: '炼化 · 突破天境' },
  { key: 'matBenyuan', name: '纯净灵魂本源', ico: '◉', use: '炼化 · 突破天境' },
  { key: 'matTianmu', name: '天墓之魂', ico: '☯', use: '稀有大机缘 · 突破帝境' }
]

/** 凝神养魂：每次消耗少量虚空灵蕴，缓慢回魂力（不会涨经验、不会跳境界） */
export const MEDITATE_COST = 10
/** 神魂受损持续时间（毫秒）：期间灵魂力获取减半 */
export const SOUL_HURT_MS = 10 * 60 * 1000

/* ==================== 物品品质 · 售价 · 背包 ==================== */
/**
 * 物品品质：普通 / 良品 / 上品 / 极品（丹药与武器通用）
 * - mul：售价系数（基础价 × mul）
 */
export const QUALITIES = [
  { key: 'common', name: '普通', mul: 1, color: '#b6c0d8' },
  { key: 'good', name: '良品', mul: 1.2, color: '#7fe0a6' },
  { key: 'fine', name: '上品', mul: 1.5, color: '#6fb8ff' },
  { key: 'best', name: '极品', mul: 2, color: '#ffcf6b' }
]
export function qualityInfo(key) {
  return QUALITIES.find((q) => q.key === key) || QUALITIES[0]
}

/** 丹药基础售价（灵石）：索引 = 品级-1，帝品单列 */
export const PILL_BASE_PRICE = [10, 30, 80, 200, 500, 1200, 3000, 8000, 20000, 50000]
export const PILL_GRADES = ['一品', '二品', '三品', '四品', '五品', '六品', '七品', '八品', '九品', '帝品']

/** 武器档位基础售价（灵石）：普通 / 法器 / 灵器 / 法宝 */
export const WEAPON_TIERS = [
  { key: 'normal', name: '普通', base: 50, power: 5 },
  { key: 'fali', name: '法器', base: 300, power: 20 },
  { key: 'lingqi', name: '灵器', base: 1500, power: 60 },
  { key: 'fabao', name: '法宝', base: 6000, power: 180 }
]
export function weaponTierInfo(key) {
  return WEAPON_TIERS.find((w) => w.key === key) || WEAPON_TIERS[0]
}

/* ==================== 神兵淬炼（域外锻台 · 统一升级规则） ====================
 * 铸出的每一柄神兵默认 0 级 + 随机品质，可装备 / 淬炼 / 出售。
 * 淬炼：矿石 + 灵石，成功率随等级递减；失败灵石扣半、矿石全耗、等级不变；
 *       成功战力与售价同步上涨、品质保留；满 5 级为巅峰。
 * 售价 = 当前等级基础价 × 品质系数；战力按售价换算 × 品质系数。
 * ========================================================================= */
/** 12 把主角神兵：name 名 / from 出处 / tier 档次(决定消耗) / prices 0–5 级基础价 */
export const GOD_WEAPONS = [
  { name: '玄重尺',     from: '斗破・萧炎',         tier: 'mid',  prices: [1600, 2400, 3200, 4800, 7200, 12000] },
  { name: '噬魂棒',     from: '诛仙・张小凡',       tier: 'high', prices: [6200, 9000, 13000, 19000, 28000, 45000] },
  { name: '随便',       from: '魔道祖师・魏无羡',   tier: 'low',  prices: [320, 480, 650, 950, 1400, 2300] },
  { name: '青竹蜂云剑', from: '凡人修仙传・韩立',   tier: 'mid',  prices: [1500, 2200, 3100, 4500, 6800, 11000] },
  { name: '初一',       from: '剑来・陈平安',       tier: 'high', prices: [5800, 8500, 12000, 17500, 26000, 42000] },
  { name: '霸王绝刀',   from: '一世之尊・孟奇',     tier: 'high', prices: [7000, 10000, 14500, 21000, 31000, 50000] },
  { name: '黑金古刀',   from: '盗墓笔记・张起灵',   tier: 'low',  prices: [280, 420, 580, 850, 1250, 2000] },
  { name: '长生剑',     from: '七种武器・白玉京',   tier: 'low',  prices: [60, 90, 130, 190, 280, 450] },
  { name: '紫电锤',     from: '完美世界・石昊',     tier: 'mid',  prices: [1650, 2450, 3350, 4900, 7300, 11800] },
  { name: '北凉刀',     from: '雪中悍刀行・徐凤年', tier: 'low',  prices: [340, 510, 700, 1000, 1500, 2400] },
  { name: '残雪神枪',   from: '星辰变・秦羽',       tier: 'high', prices: [6000, 8800, 12500, 18500, 27500, 44000] },
  { name: '万物母气鼎', from: '遮天・叶凡',         tier: 'high', prices: [6600, 9600, 13800, 20500, 30000, 48000] }
]
export function godWeaponInfo(name) {
  return GOD_WEAPONS.find((w) => w.name === name) || null
}
/** 是否为可淬炼神兵（旧档铸器不是神兵，只能装备/出售，不显示淬炼） */
export function isGodWeapon(w) {
  return !!(w && godWeaponInfo(w.name))
}

/** 神兵等级上限 */
export const WEAPON_MAX_LEVEL = 5
/** 升级成功率：索引 = 当前等级（0→1 … 4→5），全武器共用 */
export const FORGE_RATES = [0.9, 0.8, 0.65, 0.5, 0.35]
/** 战力换算基数：当前等级基础价 ÷ 此值 × 品质系数 = 装备战力 */
const POWER_PRICE_DIVISOR = 25

/** 淬炼矿石（材料铺可购；key 对应 cave.void 字段） */
export const FORGE_ORES = [
  { key: 'oreTie',      name: '陨铁',     ico: '⛏', price: 15,  where: 'void', note: '淬炼矿石 · 一阶' },
  { key: 'oreTieJing',  name: '陨铁精',   ico: '◆', price: 60,  where: 'void', note: '淬炼矿石 · 二阶(低档)' },
  { key: 'oreXuanJing', name: '玄铁精',   ico: '◈', price: 60,  where: 'void', note: '淬炼矿石 · 二阶(中高档)' },
  { key: 'oreTianWai',  name: '天外玄铁', ico: '✦', price: 200, where: 'void', note: '淬炼矿石 · 三阶' }
]
export function forgeOreName(key) {
  const o = FORGE_ORES.find((x) => x.key === key)
  return o ? o.name : key
}

/** 升级消耗表：档次 → [0→1,1→2,2→3,3→4,4→5]，每项 { ore 矿石key, count 数量, stones 灵石 } */
export const FORGE_COSTS = {
  low: [
    { ore: 'oreTie',      count: 2, stones: 300 },
    { ore: 'oreTie',      count: 3, stones: 700 },
    { ore: 'oreTieJing',  count: 2, stones: 1800 },
    { ore: 'oreTieJing',  count: 4, stones: 4000 },
    { ore: 'oreTianWai',  count: 3, stones: 8000 }
  ],
  mid: [
    { ore: 'oreTie',      count: 3, stones: 500 },
    { ore: 'oreTie',      count: 5, stones: 1200 },
    { ore: 'oreXuanJing', count: 4, stones: 3000 },
    { ore: 'oreXuanJing', count: 6, stones: 6000 },
    { ore: 'oreTianWai',  count: 5, stones: 12000 }
  ],
  high: [
    { ore: 'oreTie',      count: 4, stones: 800 },
    { ore: 'oreTie',      count: 6, stones: 1800 },
    { ore: 'oreXuanJing', count: 5, stones: 4500 },
    { ore: 'oreXuanJing', count: 8, stones: 9000 },
    { ore: 'oreTianWai',  count: 6, stones: 18000 }
  ]
}

/** 等级钳制到 0–5 */
export function clampWeaponLevel(v) {
  return Math.min(WEAPON_MAX_LEVEL, Math.max(0, Math.floor(Number(v) || 0)))
}

/* ==================== 异火系统（斗破苍穹异火榜 · 全 23 种） ====================
 * 炼丹/锻造时只烧一朵异火（不叠加），榜位越高加成越强。
 * 每朵异火有独立成功率加成 refineBonus（小数，0.12 = +12%），
 * 未选 / 选凡火则为 0。selectedFire 记录本次所选异火排名（0 = 凡火）。
 * 顶级异火（1–5）炼高品丹另有「丹韵加成」；低品火炼高品丹提示心火不足。
 * ========================================================================= */
/** 异火加成档位（保留供图鉴分组展示，炼丹/锻造改用每朵独立 refineBonus） */
export const YIHUO_TIER_BONUS = { top: 0.05, upper: 0.03, normal: 0.015 }
/** 顶级异火炼高品丹的额外丹韵加成（百分点，小数） */
export const DANYUN_BONUS = 0.03
/** 成功率封顶：95%（留 5% 容错） */
export const SUCCESS_CAP = 0.95
/** 本次所选炉火排名：0 = 凡火 / 1–23 = 对应异火（内存态，重进重置为凡火） */
export const selectedFire = ref(0)

/** 异火榜全表：rank 排名 / name 名 / color 色 / tier 档 / refineBonus 独立加成 / tip 本火特色 / desc 简介 / ico 符号 */
export const YIHUO = [
  { rank: 1,  name: '帝炎',       color: '绚丽多彩', hex: '#ffd76a', tier: 'top',    refineBonus: 0.12, tip: '万火之祖，炼丹成功率最高，丹成自带异象', ico: '✺', desc: '异火之祖，融合二十二种异火而成，万火之王（集齐其余二十二朵凝练）' },
  { rank: 2,  name: '虚无吞炎',   color: '黑色',     hex: '#8a5cff', tier: 'top',    refineBonus: 0.10, tip: '吞火为用，可炼化狂暴药材', ico: '◉', desc: '生于虚无，吞天噬地，可吞噬万物归己' },
  { rank: 3,  name: '净莲妖火',   color: '乳白/粉红', hex: '#ff9ec4', tier: 'top',   refineBonus: 0.10, tip: '净化药力，丹成杂质最少', ico: '❀', desc: '火莲形态，可净化肉体、灵魂、斗气为虚无' },
  { rank: 4,  name: '金帝焚天炎', color: '金色',     hex: '#ffcf5c', tier: 'top',    refineBonus: 0.09, tip: '烈火煅药，药力凝厚', ico: '✦', desc: '古族传承之火，连斗气都能焚烧成虚无' },
  { rank: 5,  name: '生灵之焱',   color: '绿色',     hex: '#7cff8a', tier: 'top',    refineBonus: 0.09, tip: '催熟药材，降低丹爆风险', ico: '❧', desc: '长寿之火，主生命之力，可催熟药材' },
  { rank: 6,  name: '八荒破灭焱', color: '淡黑色',   hex: '#9aa0b8', tier: 'upper',  refineBonus: 0.07, tip: '霸道火性，适合攻伐类丹药', ico: '♨', desc: '炎族顶级异火，可化火焰双翼，霸道绝伦' },
  { rank: 7,  name: '九幽金祖火', color: '金色',     hex: '#e8b84b', tier: 'upper',  refineBonus: 0.07, tip: '金火相合，丹药成色上佳', ico: '✦', desc: '与火山石焰相融可抗衡金帝焚天炎' },
  { rank: 8,  name: '红莲业火',   color: '深红色',   hex: '#ff5b4a', tier: 'upper',  refineBonus: 0.06, tip: '业火炼药，丹香浓烈', ico: '❁', desc: '火苗蹿起结成一道道红莲之状' },
  { rank: 9,  name: '三千焱炎火', color: '紫黑/纯黑', hex: '#7b4dff', tier: 'upper', refineBonus: 0.06, tip: '星火温养，丹成恢复力加成', ico: '♨', desc: '成形于星空，吸星辰之力，号称不死体' },
  { rank: 10, name: '九幽风炎',   color: '黑色',     hex: '#5570a8', tier: 'upper',  refineBonus: 0.05, tip: '风火交融，适合轻灵丹药', ico: '◈', desc: '生于极阴深渊，风罡最烈之地，风声扰人心神' },
  { rank: 11, name: '骨灵冷火',   color: '森白色',   hex: '#cfeaff', tier: 'upper',  refineBonus: 0.05, tip: '寒火相配，利于凝练冷性丹药', ico: '❄', desc: '极寒与极热交融，百年日月交替方现' },
  { rank: 12, name: '九龙雷罡火', color: '银色',     hex: '#d6e4ff', tier: 'upper',  refineBonus: 0.05, tip: '龙威镇火，丹火不易失控', ico: '⚡', desc: '火中穿梭九条银色火龙，龙威震慑灵魂' },
  { rank: 13, name: '龟灵地火',   color: '褐色',     hex: '#b98a52', tier: 'normal', refineBonus: 0.04, tip: '地火沉稳，小火慢炼', ico: '◆', desc: '形如巨龟，浑身布满尖锐火刺' },
  { rank: 14, name: '陨落心炎',   color: '无色/乳白', hex: '#efe8d6', tier: 'normal', refineBonus: 0.04, tip: '心火淬炼，丹药药力绵长', ico: '◇', desc: '火由心生，淬气炼骨，号称修炼作弊器' },
  { rank: 15, name: '海心焰',     color: '深蓝色',   hex: '#4a86ff', tier: 'normal', refineBonus: 0.04, tip: '水属性火，调和药性', ico: '≈', desc: '火焰如水波扩散，淡淡涟漪荡漾' },
  { rank: 16, name: '火云水炎',   color: '赤青交织', hex: '#48c9b0', tier: 'normal', refineBonus: 0.04, tip: '水火相济，适合复杂丹方', ico: '♨', desc: '炎族长老所掌，水火相济之炎' },
  { rank: 17, name: '火山石焰',   color: '暗红色',   hex: '#c0563e', tier: 'normal', refineBonus: 0.03, tip: '火山余火，温养丹药', ico: '◆', desc: '可与九幽金祖火融合出新型异火' },
  { rank: 18, name: '风怒龙炎',   color: '土黄色',   hex: '#d9ac46', tier: 'normal', refineBonus: 0.03, tip: '风火暴烈，炼普通丹药尚可', ico: '龙', desc: '生于沙漠风眼，风与火合一，如火龙咆哮' },
  { rank: 19, name: '青莲地心火', color: '纯青/暗青', hex: '#3fc8a8', tier: 'normal', refineBonus: 0.03, tip: '地心青莲火，丹香清冽', ico: '❀', desc: '生于地心熔岩，千年成莲，青莲座共生地火莲子' },
  { rank: 20, name: '幽冥毒火',   color: '绿色',     hex: '#7fd63a', tier: 'normal', refineBonus: 0.03, tip: '毒火炼药，仅限特定丹药', ico: '☠', desc: '上古毒泽所化，沾染星火便身中剧毒' },
  { rank: 21, name: '阴阳双炎',   color: '黑白',     hex: '#a8a8c8', tier: 'normal', refineBonus: 0.03, tip: '阴阳调和，药性平衡', ico: '☯', desc: '一黑一白缠绕如双鱼，阳火救人，阴火杀人' },
  { rank: 22, name: '万兽灵火',   color: '红色',     hex: '#ff6b5b', tier: 'normal', refineBonus: 0.02, tip: '兽魂之火，增益肉身类丹药', ico: '✹', desc: '万兽之魂与血脉凝结，火中隐现万兽模样' },
  { rank: 23, name: '玄黄炎',     color: '深黄色',   hex: '#caa23e', tier: 'normal', refineBonus: 0.02, tip: '玄黄凡火，加成有限', ico: '◈', desc: '古帝洞府异火广场所得，双帝之战中召唤而出' }
]
export function yihuoInfo(rank) {
  return YIHUO.find((f) => f.rank === Number(rank)) || null
}
/** 单朵异火的独立炼丹/锻造加成百分点（小数） */
export function yihuoBonusOf(rank) {
  const f = yihuoInfo(rank)
  return f ? f.refineBonus : 0
}

/** 已收异火数量（0–23） */
export function yihuoCount() {
  return (cave.void.yihuo || []).length
}
/** 是否已收某朵 */
export function hasYihuo(rank) {
  return (cave.void.yihuo || []).includes(Number(rank))
}
/** 帝炎是否已凝练（已收第 1 朵） */
export function diyanReady() {
  return hasYihuo(1)
}
/** 除帝炎外已收数量（用于判断是否可凝练） */
export function yihuoCountExceptDiyan() {
  return (cave.void.yihuo || []).filter((r) => r !== 1).length
}
/**
 * 选择本次炉火：只能选凡火(0) 或已收录的异火。
 * @returns {{ok:boolean, rank:number, msg:string}}
 */
export function selectFire(rank) {
  const r = Math.floor(Number(rank) || 0)
  if (r === 0) { selectedFire.value = 0; return { ok: true, rank: 0, msg: '本次以凡火开炉' } }
  if (!yihuoInfo(r)) return { ok: false, rank: r, msg: '异火排名无效' }
  if (!hasYihuo(r)) return { ok: false, rank: r, msg: '此异火尚未收录，不可选用' }
  selectedFire.value = r
  const info = yihuoInfo(r)
  return { ok: true, rank: r, msg: `本次以【${info.name}】为炉火，炼丹 +${Math.round(info.refineBonus * 100)}%` }
}
/** 当前所选炉火信息（凡火返回 null） */
export function currentFireInfo() {
  return selectedFire.value ? yihuoInfo(selectedFire.value) : null
}
/** 当前所选炉火的加成百分点（凡火为 0）：炼丹与锻造共用此值 */
export function selectedFireBonus() {
  const f = currentFireInfo()
  return f ? f.refineBonus : 0
}
/**
 * 本次炼丹/锻造加成：所选异火加成（+ 顶级火炼高品丹的丹韵加成）。
 * @param {object} pill 可选，传入丹药对象时启用丹韵/心火判定
 */
export function refineBonusFor(pill) {
  const f = currentFireInfo()
  if (!f) return 0
  let bonus = f.refineBonus
  // 丹韵加成：顶级异火（1–5）炼高品丹（七品及以上，needExp>=330）
  if (f.tier === 'top' && pill && (pill.needExp || 0) >= 330) bonus += DANYUN_BONUS
  return bonus
}
/** 是否顶级异火炼高品丹（用于展示丹韵加成） */
export function hasDanyun(pill) {
  const f = currentFireInfo()
  return !!(f && f.tier === 'top' && pill && (pill.needExp || 0) >= 330)
}
/** 是否心火不足：低品火（13–23）或凡火炼高品丹（七品及以上） */
export function isWeakFire(pill) {
  if (!pill || (pill.needExp || 0) < 330) return false
  const r = selectedFire.value
  return r === 0 || r >= 13
}
/** 当前异火总加成（百分点，小数）：兼容旧展示口径，返回所选炉火加成 */
export function yihuoBonus() {
  return selectedFireBonus()
}
/** 最终成功率 = 基础 + 本次炉火加成（含丹韵），封顶 95% */
export function bonusRate(base, pill) {
  return Math.min(SUCCESS_CAP, (Number(base) || 0) + refineBonusFor(pill))
}
/** 是否集齐全部 23 种 */
export function yihuoAll() {
  return yihuoCount() >= YIHUO.length
}

/* ==================== 焚决系统（斗帝功法 · 只增幅收服异火） ====================
 * 焚决等级只提升「收服异火」概率，绝不改变异火本身的炼丹/锻造成功率加成。
 * 状态平铺存于 void.fenjueLearned / void.fenjueLevel，随 void_json 自动落库。
 * ========================================================================= */
/** 焚决等级表：bonus 为收服异火的额外加成（小数），cond 为升级条件文案 */
export const FENJUE_LEVELS = [
  { level: 0,  grade: '未习得',       bonus: 0,    cond: '未获得焚决' },
  { level: 1,  grade: '黄阶低级',     bonus: 0.15, cond: '完成焚决任务，初次习得' },
  { level: 2,  grade: '黄阶中级',     bonus: 0.18, cond: '吞噬兽火 / 低级火材', needCount: 1 },
  { level: 3,  grade: '玄阶中级',     bonus: 0.21, cond: '吞噬青莲地心火', need: 19 },
  { level: 4,  grade: '地阶低级',     bonus: 0.24, cond: '吞噬陨落心炎', need: 14 },
  { level: 5,  grade: '地阶高级',     bonus: 0.27, cond: '吞噬三千焱炎火', need: 9 },
  { level: 6,  grade: '准天阶',       bonus: 0.30, cond: '吞噬骨灵冷火', need: 11 },
  { level: 7,  grade: '天阶低级',     bonus: 0.33, cond: '吞噬海心焰', need: 15 },
  { level: 8,  grade: '准天阶高级',   bonus: 0.36, cond: '吞噬净莲妖火', need: 3 },
  { level: 9,  grade: '帝火雏形',     bonus: 0.39, cond: '集齐多种高阶异火本源（5 种高阶异火）', highCount: 5 },
  { level: 10, grade: '帝炎',         bonus: 0.40, cond: '万火归一，焚决圆满（集齐 23 朵异火）', all: true }
]
/** 每朵异火的「基础收服概率」（排名越靠前越难收；帝炎由凝练产生，不参与收服） */
export const FIRE_CATCH_BASE = Object.fromEntries(
  YIHUO.filter((f) => f.rank !== 1).map((f) => [f.rank, Math.max(0.25, 0.85 - f.rank * 0.025)])
)
/** 某朵异火的基础收服概率（小数） */
export function fireCatchBase(rank) {
  return FIRE_CATCH_BASE[Number(rank)] ?? 0
}
/** 是否已习得焚决 */
export function hasFenjue() {
  return Number(cave.void.fenjueLearned) === 1
}
/** 当前焚决等级（0–10，越界钳制） */
export function fenjueLevel() {
  return Math.min(10, Math.max(0, Math.floor(Number(cave.void.fenjueLevel) || 0)))
}
/** 当前焚决等级配置 */
export function fenjueInfo() {
  return FENJUE_LEVELS[fenjueLevel()]
}
/** 下一级配置（满级返回 null） */
export function fenjueNext() {
  const n = fenjueLevel() + 1
  return n <= 10 ? FENJUE_LEVELS[n] : null
}
/** 当前焚决的收服异火加成（小数）；未习得恒为 0 */
export function fenjueBonus() {
  return hasFenjue() ? FENJUE_LEVELS[fenjueLevel()].bonus : 0
}
/** 最终收服概率 = 基础概率 + 焚决加成，封顶 100% */
export function fireFinalChance(rank) {
  return Math.min(1, fireCatchBase(rank) + fenjueBonus())
}
/** 习得焚决（焚决任务）：未习得 → 1 级黄阶低级 */
export function learnFenjue() {
  if (hasFenjue()) return { ok: false, level: fenjueLevel(), msg: '焚决早已习得' }
  cave.void.fenjueLearned = 1
  cave.void.fenjueLevel = 1
  persist()
  return { ok: true, level: 1, msg: '你习得斗帝功法【焚决】，收服异火概率获得增幅！' }
}
/** 焚决升级判定：按已收异火逐级检查，可连升；返回本次升到的等级（无变化返回 0） */
export function checkFenjueUpgrade() {
  if (!hasFenjue()) return 0
  const start = fenjueLevel()
  if (start >= 10) return 0
  let lv = start
  for (let next = lv + 1; next <= 10; next++) {
    const def = FENJUE_LEVELS[next]
    let ok = false
    if (def.all) ok = yihuoAll()
    else if (def.highCount) ok = YIHUO.filter((f) => f.rank >= 2 && f.rank <= 12 && hasYihuo(f.rank)).length >= def.highCount
    else if (def.need) ok = hasYihuo(def.need)
    else if (def.needCount) ok = yihuoCount() >= def.needCount
    if (ok) lv = next
    else break
  }
  if (lv !== start) {
    cave.void.fenjueLevel = lv
    persist()
  }
  return lv === start ? 0 : lv
}

/**
 * 收录一朵异火：已收则忽略；收录第 2–23 朵，若已集齐其余 22 朵则自动凝练帝炎。
 * @returns {{ok:boolean, rank:number, name:string, new:boolean, diyan:boolean, msg:string}}
 */
export function gainYihuo(rank) {
  const r = Math.floor(Number(rank) || 0)
  const info = yihuoInfo(r)
  if (!info) return { ok: false, rank: r, name: '', new: false, diyan: false, msg: '异火排名无效' }
  const list = cave.void.yihuo || (cave.void.yihuo = [])
  if (list.includes(r)) return { ok: false, rank: r, name: info.name, new: false, diyan: false, msg: '此异火已在火库中' }

  list.push(r)
  list.sort((a, b) => a - b)
  persist()

  // 集齐除帝炎外的 22 朵 → 自动凝练帝炎（排名 1）
  let diyan = false
  if (r !== 1 && !list.includes(1) && yihuoCountExceptDiyan() >= YIHUO.length - 1) {
    list.push(1)
    list.sort((a, b) => a - b)
    diyan = true
    persist()
  }
  // 收服/凝练后检查焚决是否随之升级（只影响收服概率，不改异火丹/锻加成）
  const fenjueUp = checkFenjueUpgrade()
  const msg = diyan
    ? '【异火榜第一・帝炎】凝练而成，二十二火归一，万火俯首！'
    : `【异火榜第${r}・${info.name}】被你纳入火库，丹火与锻火皆得温养。`
  return { ok: true, rank: r, name: info.name, new: true, diyan, fenjueUp, msg }
}

/** 异火恒古尺：由玄重尺集齐 23 朵异火进化而来（传世至宝，售价 5×，战力 2.5×） */
export const EVOLVED_NAME = '异火恒古尺'
export const EVOLVED_POWER_MUL = 2.5
export const EVOLVED_PRICE_MUL = 5
/** 该武器是否为异火恒古尺（传世至宝） */
export function isEvolved(w) {
  return !!(w && w.evolved === true)
}
/**
 * 玄重尺进化为异火恒古尺：条件 = 持有玄重尺 + 集齐 23 朵异火。
 * @param {string} id 背包中玄重尺的 id
 * @returns {{ok:boolean, msg:string, name:string, power:number, price:number, missing:number}}
 */
export function evolveWeapon(id) {
  const w = cave.void.bagWeapons.find((x) => x.id === id)
  if (!w) return { ok: false, msg: '此物不在囊中', name: '', power: 0, price: 0, missing: YIHUO.length - yihuoCount() }
  if (isEvolved(w)) return { ok: false, msg: '异火恒古尺已至圆满，无需再淬。', name: EVOLVED_NAME, power: 0, price: 0, missing: 0 }
  if (w.name !== '玄重尺') return { ok: false, msg: '唯玄重尺可承万火，蜕为恒古', name: '', power: 0, price: 0, missing: 0 }
  const missing = YIHUO.length - yihuoCount()
  if (missing > 0) {
    return { ok: false, msg: `异火尚未聚齐，玄重尺无法蜕化，还差 ${missing} 种异火。`, name: '', power: 0, price: 0, missing }
  }
  const wasEquipped = !!(w.equipped || cave.void.equippedWeaponId === id)
  const oldPower = weaponPower(w)
  if (wasEquipped) unequipWeapon(true)
  // 从原堆叠移除一柄，生成传世至宝
  w.count -= 1
  if (w.count <= 0) cave.void.bagWeapons = cave.void.bagWeapons.filter((x) => x.id !== id)
  const power = Math.max(1, Math.round(oldPower * EVOLVED_POWER_MUL))
  const price = Math.floor(weaponBasePrice(w) * EVOLVED_PRICE_MUL * qualityInfo(w.quality).mul)
  const nw = {
    id: `${EVOLVED_NAME}_${w.tier}_${w.quality}_L${w.level}_E`,
    name: EVOLVED_NAME, from: w.from, tier: w.tier, quality: w.quality, level: w.level,
    power, count: 1, equipped: false, evolved: true, evolvePrice: price
  }
  cave.void.bagWeapons.push(nw)
  if (wasEquipped) {
    nw.equipped = true
    cave.void.equippedWeaponId = nw.id
    cave.void.zhanli += power
  }
  persist()
  return {
    ok: true,
    msg: '二十三朵异火齐齐轰鸣，玄重尺被万火包裹，尺身蜕变为恒古之色 ——异火恒古尺现世！',
    name: EVOLVED_NAME, power, price, missing: 0
  }
}

/** 稀有判定：售价 ≥ 此值出售时需二次确认（默认 800 灵石） */
export const RARE_SELL_THRESHOLD = 800

/** 灵石可购材料：灵草 / 星陨矿石 / 养魂灵材（键名对应 cave.void / soulMats） */
export const STORE_MATERIALS = [
  { key: 'herb', name: '虚空灵草', ico: '❧', price: 5, where: 'void', note: '炼丹材料' },
  { key: 'stone', name: '星陨矿石', ico: '◆', price: 8, where: 'void', note: '铸器材料' },
  { key: 'oreTie', name: '陨铁', ico: '⛏', price: 15, where: 'void', note: '淬炼矿石·一阶' },
  { key: 'oreTieJing', name: '陨铁精', ico: '◆', price: 60, where: 'void', note: '淬炼矿石·二阶(低档)' },
  { key: 'oreXuanJing', name: '玄铁精', ico: '◈', price: 60, where: 'void', note: '淬炼矿石·二阶(中高档)' },
  { key: 'oreTianWai', name: '天外玄铁', ico: '✦', price: 200, where: 'void', note: '淬炼矿石·三阶' },
  { key: 'benyuanSui', name: '本源碎料', ico: '◈', price: 40, where: 'void', note: '高阶丹材' },
  { key: 'tatianSui', name: '踏天道痕', ico: '✦', price: 150, where: 'void', note: '九品/帝品丹材' },
  { key: 'matYuling', name: '玉灵粉尘', ico: '✧', price: 30, where: 'soul', note: '养魂 · 突破灵境' },
  { key: 'matDanling', name: '丹灵浆', ico: '◈', price: 45, where: 'soul', note: '突破灵境' },
  { key: 'matFamen', name: '灵魂修炼法门', ico: '▤', price: 60, where: 'soul', note: '突破灵境所需' },
  { key: 'matHunying', name: '魂婴果', ico: '❀', price: 50, where: 'soul', note: '大量灵魂经验' },
  { key: 'matYanghun', name: '养魂涎', ico: '◍', price: 25, where: 'soul', note: '灵魂经验' },
  { key: 'matDixin', name: '地心魂髓', ico: '◆', price: 90, where: 'soul', note: '突破天境' },
  { key: 'matBenyuan', name: '纯净灵魂本源', ico: '◉', price: 80, where: 'soul', note: '突破天境' },
  { key: 'matPutixin', name: '菩提心', ico: '✺', price: 180, where: 'soul', note: '突破帝境' },
  { key: 'matTianmu', name: '天墓之魂', ico: '☯', price: 600, where: 'soul', note: '稀有大机缘' }
]

/** 单件售价：基础价 × 品质系数，向下取整 */
export function sellPrice(base, qualityKey) {
  return Math.floor(base * qualityInfo(qualityKey).mul)
}

/** 虚空数据默认值（不与星球灵蕴共用，独立成档） */
export function genVoid() {
  return {
    lingyun: VOID_MAX,   // 虚空灵蕴
    herb: 0,             // 虚空灵草｜炼丹材料
    stone: 0,            // 星陨矿石｜铸器材料
    oreTie: 0,           // 陨铁｜淬炼矿石一阶
    oreTieJing: 0,       // 陨铁精｜淬炼矿石二阶(低档)
    oreXuanJing: 0,      // 玄铁精｜淬炼矿石二阶(中高档)
    oreTianWai: 0,       // 天外玄铁｜淬炼矿石三阶
    yujianSui: 0,        // 玉简碎片
    benyuanSui: 0,       // 本源碎片（本源碎料｜高阶丹用）
    tatianSui: 0,        // 踏天道痕碎片（踏天道痕｜仅九品丹用）
    danExp: 0,           // 丹道熟练度｜解锁丹方（成功炼制才增长）
    forgeExp: 0,         // 铸器熟练度｜成功铸器增长，决定武器售价
    bagPills: [],        // 背包丹药 [{ id, name, grade, gradeIdx, quality, count }]
    bagWeapons: [],      // 背包武器 [{ id, name, tier, quality, power, count, equipped, evolved }]
    equippedWeaponId: '',// 当前装备的背包武器 id（出售前须卸下）
    yihuo: [],           // 异火图鉴：已收录异火排名数组（1–23，帝炎=1 由凝练产生）
    soulRealm: 0,        // 灵魂境界索引 0凡境 1灵境 2天境 3帝境（须先于 soulPower 解析）
    soulPower: 0,        // 灵魂力｜日常消耗与积累，开鼎控火之本
    soulExp: 0,          // 灵魂经验｜涨进度条，满 + 材料 + 试炼方可突破
    soulHurtUntil: 0,    // 神魂受损截止时间戳；未过时灵魂力获取减半
    soulMats: {},        // 养魂 / 突破材料（见 SOUL_MATS）
    daoxin: 0,           // 虚空道心（自成一档）
    zhanli: 0,           // 虚空战力（自成一档）
    killActions: 0,      // 杀伐次数（顺恨出手 / 一战）
    daoActions: 0,       // 守心次数（论道 / 观幻）
    fenjueLearned: 0,    // 焚决是否习得：0 未习得 / 1 已习得（斗帝功法，增幅收服异火）
    fenjueLevel: 0,      // 焚决等级 0–10（只提升收服异火概率，不改异火丹/锻加成）
    lastVisit: 0,        // 上次离开虚空面板的毫秒时间戳（离线灵蕴回复用）

    // ===== 虚空古舟遗骸奇遇（独立奇遇，随 void_json 落库，不产异火）=====
    shipState: 0,        // 古舟状态：0 未遇见 / 1 甲板 / 2 内舱 / 3 主控室 / 4 探索完毕
    shipDone: false,     // 本次奇遇是否结束（防止重复刷）
    gongfaPage: 0,       // 功法残页数量（6 张合成功法）
    chartPiece: 0,       // 航图碎片数量（5 块合成古星图）
    hasStarChart: false, // 是否拥有古星图（解锁新域外路线）
    mergedGongfa: [],    // 已合成功法名列表（避免重复获取）
    zhouTong: 0,         // 舟船古铜｜高阶铸器材料
    zhouHeSui: 0,        // 舟核碎片｜高阶铸器材料
    zhuQiPei: 0,         // 铸器胚材｜铸器材料

    // ===== 虚空远疆（古星图解锁后的新域外路线，无异火）=====
    yuanjiangCd: 0,      // 远疆探索冷却截止时间戳（毫秒）；> now 时不可进入
    yuanjiangCount: 0,   // 远疆累计探索次数
    daoJade: 0,          // 道纹玉屑｜铸器辅料，成品武器额外 +战力
    beastBone: 0,        // 兽骨｜高阶铸器材料
    beastCore: 0,        // 兽核｜高阶铸器材料
    danfangUnlock: 0     // 高阶丹方解锁计数（提升丹道熟练度以解锁高品级丹方）
  }
}

/** 把任意一份虚空数据补齐默认字段（旧档缺灵魂力字段时从零再积） */
export function fillVoid(v) {
  const d = genVoid()
  if (!v || typeof v !== 'object') return d
  const out = { ...d }
  for (const k of Object.keys(d)) {
    const val = v[k]
    if (k === 'lastVisit' || k === 'soulHurtUntil') out[k] = Number(val) || 0
    else if (k === 'lingyun') out[k] = Math.min(VOID_MAX, Math.max(0, Math.floor(Number(val) || 0)))
    else if (k === 'bagPills') {
      const arr = Array.isArray(val) ? val : []
      out[k] = arr.filter((x) => x && typeof x === 'object' && x.name).map((x) => ({
        id: String(x.id || `${x.name}_${x.grade || ''}_${x.quality || ''}`),
        name: String(x.name),
        grade: String(x.grade || ''),
        gradeIdx: Math.min(9, Math.max(0, Math.floor(Number(x.gradeIdx) || 0))),
        quality: QUALITIES.some((q) => q.key === x.quality) ? x.quality : 'common',
        count: Math.max(0, Math.floor(Number(x.count) || 0))
      })).filter((x) => x.count > 0)
    } else if (k === 'bagWeapons') {
      const arr = Array.isArray(val) ? val : []
      out[k] = arr.filter((x) => x && typeof x === 'object' && x.name).map((x) => {
        const name = String(x.name)
        const info = godWeaponInfo(name)
        const level = info ? clampWeaponLevel(x.level) : 0
        const quality = QUALITIES.some((q) => q.key === x.quality) ? x.quality : 'common'
        const tier = info ? info.tier : (WEAPON_TIERS.some((w) => w.key === x.tier) ? x.tier : 'normal')
        const from = String(x.from || (info ? info.from : ''))
        const evolved = x.evolved === true && name === EVOLVED_NAME
        const evolvePrice = Math.max(0, Math.floor(Number(x.evolvePrice) || 0))
        const daoBonus = Math.max(0, Math.floor(Number(x.daoBonus) || 0)) // 道纹玉屑铸器附加战力
        const power = evolved
          ? Math.max(0, Math.floor(Number(x.power) || 0))
          : info
            ? weaponPowerOf(name, tier, level, quality)
            : Math.max(0, Math.floor(Number(x.power) || 0))
        return {
          id: String(x.id || `${name}_${tier}_${quality}${info ? '_L' + level : ''}`),
          name, from, tier, quality, level, power, daoBonus,
          count: Math.max(0, Math.floor(Number(x.count) || 0)),
          equipped: !!x.equipped,
          ...(evolved ? { evolved: true, evolvePrice } : {})
        }
      }).filter((x) => x.count > 0)
    } else if (k === 'equippedWeaponId') {
      out[k] = typeof val === 'string' ? val : ''
    } else if (k === 'yihuo') {
      const arr = Array.isArray(val) ? val : []
      const set = new Set()
      for (const x of arr) {
        const n = Math.floor(Number(x) || 0)
        if (n >= 1 && n <= YIHUO.length) set.add(n)
      }
      out[k] = [...set].sort((a, b) => a - b)
    } else if (k === 'soulRealm') {
      out[k] = Math.min(SOUL_REALMS.length - 1, Math.max(0, Math.floor(Number(val) || 0)))
    } else if (k === 'soulPower') {
      out[k] = Math.min(SOUL_REALMS[out.soulRealm].maxPower, Math.max(0, Math.floor(Number(val) || 0)))
    } else if (k === 'soulExp') {
      // 旧档曾用 soulInsight 存进度，迁移过来
      const legacy = v.soulExp != null ? v.soulExp : v.soulInsight
      out[k] = Math.max(0, Math.floor(Number(legacy) || 0))
    } else if (k === 'soulMats') {
      const m = val && typeof val === 'object' ? val : {}
      const clean = {}
      for (const def of SOUL_MATS) clean[def.key] = Math.max(0, Math.floor(Number(m[def.key]) || 0))
      out[k] = clean
    } else if (k === 'shipDone' || k === 'hasStarChart') {
      out[k] = val === true || val === 1 || val === 'true'
    } else if (k === 'mergedGongfa') {
      const arr = Array.isArray(val) ? val : []
      out[k] = [...new Set(arr.filter((x) => typeof x === 'string' && x).map(String))]
    } else if (k === 'shipState') {
      out[k] = Math.min(4, Math.max(0, Math.floor(Number(val) || 0)))
    } else out[k] = Math.max(0, Math.floor(Number(val) || 0))
  }
  return out
}

/* ==================== 灵魂力 · 获取 / 经验 / 突破 ==================== */

/** 当前灵魂境界配置 */
export function soulRealmInfo() {
  const i = Math.min(SOUL_REALMS.length - 1, Math.max(0, Math.floor(Number(cave.void.soulRealm) || 0)))
  return { ...SOUL_REALMS[i], index: i }
}

/** 灵魂力上限（随境界提升） */
export function soulPowerMax() {
  return soulRealmInfo().maxPower
}

/** 是否处于神魂受损（灵魂力获取减半） */
export function isSoulHurt() {
  return Date.now() < Number(cave.void.soulHurtUntil || 0)
}

/** 神魂受损剩余秒数 */
export function soulHurtLeft() {
  return Math.max(0, Math.ceil((Number(cave.void.soulHurtUntil || 0) - Date.now()) / 1000))
}

/**
 * 灵魂力入账（受限当前境界上限）；神魂受损期间所得减半
 * @returns {number} 实际入账量
 */
function putSoulPower(amount) {
  let p = Math.max(0, Math.floor(Number(amount) || 0))
  if (p <= 0) return 0
  if (isSoulHurt()) p = Math.floor(p / 2)
  const got = Math.min(soulPowerMax() - cave.void.soulPower, p)
  cave.void.soulPower += got
  return got
}

/** 神魂受创：设定受损截止，灵魂力获取减半一段时间 */
export function hurtSoul() {
  cave.void.soulHurtUntil = Date.now() + SOUL_HURT_MS
  persist()
}

/**
 * 域外所得灵魂力 + 灵魂经验入账（经验不再自动破境）
 * @returns {{power:number, exp:number}}
 */
export function gainSoul(power = 0, exp = 0) {
  const e = Math.max(0, Math.floor(Number(exp) || 0))
  const got = putSoulPower(power)
  cave.void.soulExp += e
  persist()
  return { power: got, exp: e }
}

/** 加养魂 / 突破材料 */
export function addSoulMat(key, amount = 1) {
  if (!SOUL_MATS.some((m) => m.key === key)) return 0
  const n = Math.max(0, Math.floor(Number(amount) || 0))
  if (!n) return 0
  if (!cave.void.soulMats || typeof cave.void.soulMats !== 'object') cave.void.soulMats = {}
  cave.void.soulMats[key] = (cave.void.soulMats[key] || 0) + n
  persist()
  return n
}

/** 取某材料数量 */
export function soulMatCount(key) {
  return Math.max(0, Math.floor(Number(cave.void.soulMats?.[key]) || 0))
}

/** 凝神养魂：耗少量灵蕴，缓慢回魂力；不涨经验、不跳境界 */
export function meditate() {
  if (cave.void.lingyun < MEDITATE_COST) {
    return { ok: false, msg: '虚空灵蕴不足，无法凝神养魂' }
  }
  cave.void.lingyun -= MEDITATE_COST
  const idx = cave.void.soulRealm
  const power = putSoulPower(4 + idx * 2)
  persist()
  return {
    ok: true,
    power,
    msg: power > 0 ? `静心敛神，滋养识海，魂力缓缓增长 · 灵魂力 +${power}` : '灵魂力已圆满，无需再养'
  }
}

/**
 * 突破条件检查：灵魂经验满 + 材料齐
 * @returns {{can:boolean, reason:string, need:object|null}}
 */
export function soulBreakCheck() {
  const info = soulRealmInfo()
  const need = info.break
  if (!need) return { can: false, reason: '灵魂已臻帝境，无可再进', need: null }
  if (cave.void.soulExp < info.needExp) {
    return { can: false, reason: `灵魂经验未满 · 尚需 ${info.needExp - cave.void.soulExp}`, need }
  }
  const anyOk = !need.any.length || need.any.some((r) => soulMatCount(r.k) >= r.n)
  if (!anyOk) return { can: false, reason: `缺突破材料 · ${need.anyLabel}`, need }
  for (const r of need.mats) {
    if (soulMatCount(r.k) < r.n) {
      const def = SOUL_MATS.find((m) => m.key === r.k)
      return { can: false, reason: `缺${def ? def.name : r.k} ×${r.n}`, need }
    }
  }
  return { can: true, reason: '', need }
}

/**
 * 瓶颈试炼：经验满且材料齐方可冲击下一境；失败则材料折损、神魂受创
 * @returns {{ok:boolean, broke:string, trial:string, msg:string}}
 */
export function trySoulBreakthrough() {
  const check = soulBreakCheck()
  if (!check.can) return { ok: false, broke: '', trial: '', msg: check.reason }
  const need = check.need
  const before = soulRealmInfo()
  // 消耗材料：any 组扣第一份满足的，其余固定材料照扣
  if (need.any.length) {
    const use = need.any.find((r) => soulMatCount(r.k) >= r.n)
    cave.void.soulMats[use.k] -= use.n
  }
  for (const r of need.mats) cave.void.soulMats[r.k] -= r.n

  if (Math.random() > need.rate) {
    hurtSoul()
    persist()
    return {
      ok: false, broke: '', trial: need.trial,
      msg: `【${need.trial}失败】识海翻涌，神魂受创，材料折损，灵魂力获取减半。`
    }
  }

  cave.void.soulRealm++
  cave.void.soulExp = Math.max(0, cave.void.soulExp - before.needExp)
  cave.void.soulPower = SOUL_REALMS[cave.void.soulRealm].maxPower
  persist()
  return {
    ok: true, broke: SOUL_REALMS[cave.void.soulRealm].name, trial: need.trial,
    msg: `【${need.trial}成】灵魂踏入${SOUL_REALMS[cave.void.soulRealm].name}，${need.unlock}！`
  }
}

/** 洞府全局状态 */
export const cave = reactive({
  username: '道友',
  exp: 0,
  stones: 0,
  favs: [],      // 藏书阁：{ id, title, categoryPath, createdAt }
  history: [],   // 足迹：{ id, title, categoryPath, readAt }
  equips: [],    // 已购装备 id 列表
  equipped: '',  // 当前佩戴的装备 id，'' 表示未佩戴
  signDate: '',  // 最近签到日期 yyyy-mm-dd
  trainDate: '', // 最近修炼日期 yyyy-mm-dd
  trainExp: 0,   // 当日修炼（小游戏）已得修为
  void: genVoid(), // 域外虚空漫游：灵蕴 / 材料 / 道心 / 战力
  savedAt: 0,    // 最后修改时间戳（毫秒），用于与数据库比对新旧
  synced: false, // 是否已与数据库同步过
  cloud: false   // true 本轮数据来自云端
})

/** 当前境界：{ name, suffix, unit, level, segs } */
export const realm = computed(() => {
  const list = realms.value
  let base = 0
  for (const r of list) {
    if (cave.exp < base + r.span) {
      const ratio = (cave.exp - base) / r.span
      const level = Math.min(r.segs, Math.floor(ratio * r.segs) + 1)
      return { name: r.name, suffix: r.suffix, unit: r.unit, level, segs: r.segs }
    }
    base += r.span
  }
  const last = list[list.length - 1] || DEFAULT_REALMS[DEFAULT_REALMS.length - 1]
  return { name: last.name, suffix: last.suffix, unit: last.unit, level: last.segs, segs: last.segs }
})

/** 当前境界内进度 0~1（用于修为条宽度） */
export const realmProgress = computed(() => {
  let base = 0
  for (const r of realms.value) {
    if (cave.exp < base + r.span) return (cave.exp - base) / r.span
    base += r.span
  }
  return 1
})

/** 距下一境圆满所需修为：{ name, need }；踏天九桥圆满后为 null */
export const nextRealm = computed(() => {
  let base = 0
  for (const r of realms.value) {
    if (cave.exp < base + r.span) {
      return {
        name: r.name,
        suffix: r.suffix,
        unit: r.unit,
        need: base + r.span - cave.exp
      }
    }
    base += r.span
  }
  return null
})

/**
 * 境界阶序总览：每境的修为区间、每重所需、当前所处位置
 * status: 'done' 已渡 / 'current' 当前所在 / 'future' 未至
 */
export const realmTable = computed(() => {
  const at = realm.value
  const rows = []
  let base = 0
  for (const r of realms.value) {
    const from = base
    const to = base + r.span
    const isCurrent = r.name === at.name
    const done = !isCurrent && cave.exp >= to
    rows.push({
      name: r.name,
      suffix: r.suffix,
      unit: r.unit,
      segs: r.segs,
      step: r.step,
      from,
      to,
      span: r.span,
      perLevel: Math.round(r.span / r.segs),
      status: isCurrent ? 'current' : done ? 'done' : 'future',
      level: isCurrent ? at.level : done ? r.segs : 0,
      progress: isCurrent
        ? Math.min(1, Math.max(0, (cave.exp - from) / r.span))
        : done
          ? 1
          : 0
    })
    base = to
  }
  return rows
})

/** 十七境圆满所需累计修为 */
export const REALM_TOTAL = computed(() => realms.value.reduce((s, r) => s + r.span, 0))

/** 境界总数 */
export const REALM_COUNT = computed(() => realms.value.length)

/* ==================== 境界加成：晋升境界即涨战力 ==================== */

/** 当前所处的全局重序（1 起）：已圆满诸境重数之和 + 本境第几重 */
export const realmLevelIndex = computed(() => {
  let done = 0
  for (const r of realmTable.value) {
    if (r.status === 'done') done += r.segs
    else if (r.status === 'current') return done + r.level
  }
  return done
})

/** 已破的完整大境数（当前境不计） */
export const realmCleared = computed(
  () => realmTable.value.filter((r) => r.status === 'done').length
)

/**
 * 境界加成：每精进一重，根基随之增厚；每破一大境，另有一笔大道馈赠。
 * 只由「境界 / 重数」决定，境界晋升即自动涨战力，无需额外存档。
 * 洞府面板与宗门挑战共用此加成，口径一致。
 */
export const realmBonus = computed(() => {
  const idx = Math.max(0, realmLevelIndex.value - 1)
  const cleared = realmCleared.value
  return {
    atk: idx * 2 + cleared * 6,
    def: idx * 1 + cleared * 3,
    hp: idx * 10 + cleared * 30,
    spd: Math.floor(idx / 4) + cleared * 2,
    crit: Math.floor(idx / 10) * 0.5 + cleared * 0.5
  }
})

/* ==================== 装备加成 ==================== */

/** 当前佩戴的装备定义；未佩戴为 null */
export const equippedItem = computed(() => (cave.equipped ? findEquip(cave.equipped) : null))

/** 佩戴装备带来的修为加成（0.4 = +40%，未佩戴为 0） */
export function expBonus() {
  const it = equippedItem.value
  return it ? it.bonus : 0
}

/** 当前佩戴装备的全部 id（现为单件，将来若扩多栏位只需改这里） */
export const equippedIds = computed(() => (cave.equipped ? [cave.equipped] : []))

/**
 * 佩戴装备的战斗属性汇总（攻/防/气血/身法/暴击）
 * 挑战宗门的敌我强度计算直接以这份为准
 */
export const wornStats = computed(() => {
  const sum = { atk: 0, def: 0, hp: 0, spd: 0, crit: 0 }
  for (const id of equippedIds.value) {
    const st = equipStats(findEquip(id))
    sum.atk += st.atk
    sum.def += st.def
    sum.hp += st.hp
    sum.spd += st.spd
    sum.crit += st.crit
  }
  return sum
})

/** 佩戴装备的总战力（未佩戴为 0），挑战宗门用此判定可否应战 */
export const wornPower = computed(() => battlePower(wornStats.value))

/* ==================== 已得功法 / 丹药的属性 ==================== */

/**
 * 道号已得的功法 / 丹药列表（灵石购入 + 道友赠予），由后端 /api/content/owned 返回。
 * 属性存在内容表里，此处只做汇总，不写入洞府存档，换设备登录同样能取回。
 */
export const ownedContent = ref([])

/** 从一卷功法/丹药中取出战斗属性（字段缺失按 0 计） */
export function contentStats(item) {
  const zero = { atk: 0, def: 0, hp: 0, spd: 0, crit: 0 }
  if (!item) return zero
  return {
    atk: Number(item.atk) || 0,
    def: Number(item.def) || 0,
    hp: Number(item.hp) || 0,
    spd: Number(item.spd) || 0,
    crit: Number(item.crit) || 0
  }
}

/** 已购功法 / 丹药的战斗属性合计（未载入时为全 0） */
export const learnedStats = computed(() => {
  const sum = { atk: 0, def: 0, hp: 0, spd: 0, crit: 0 }
  for (const c of ownedContent.value || []) {
    const st = contentStats(c)
    sum.atk += st.atk
    sum.def += st.def
    sum.hp += st.hp
    sum.spd += st.spd
    sum.crit += st.crit
  }
  return sum
})

/** 拉取某道号已得的功法 / 丹药（含属性），失败则保留空列表，不影响离线体验 */
export async function loadOwnedContent(username) {
  const name = username || cave.username
  if (typeof fetch !== 'function' || !name || name === '道友') {
    ownedContent.value = []
    return
  }
  try {
    const res = await fetch(`${API_CONTENT}/owned?username=${encodeURIComponent(name)}`)
    const body = await res.json().catch(() => null)
    ownedContent.value = body?.success && Array.isArray(body.data) ? body.data : []
  } catch {
    /* 后端未启动或断网：总属性只展示底子与装备，不影响其它玩法 */
    ownedContent.value = []
  }
}

/* ==================== 工具 ==================== */

/** 今日日期 yyyy-mm-dd */
function today() {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

/** 某道号的本地缓存键 */
function storageKey(name) {
  return `xianni_cave_${name || 'guest'}`
}

/** 当前存档快照（用于本地缓存与提交数据库） */
function snapshot() {
  return {
    username: cave.username,
    exp: cave.exp,
    stones: cave.stones,
    favs: cave.favs,
    history: cave.history,
    equips: cave.equips,
    equipped: cave.equipped,
    signDate: cave.signDate,
    trainDate: cave.trainDate,
    trainExp: cave.trainExp,
    // 后端 CaveState 的字段名是 voidData（Java 不能用 void 作标识符），
    // 旧版本本地缓存写的是 void，读档时两种键都兼容。
    voidData: { ...cave.void },
    savedAt: cave.savedAt
  }
}

/** 把一份存档写进内存状态 */
function applyState(s) {
  if (!s) return
  cave.exp = Number(s.exp) || 0
  cave.stones = Number(s.stones) || 0
  cave.favs = Array.isArray(s.favs) ? s.favs : []
  cave.history = Array.isArray(s.history) ? s.history : []
  // 装备：与服务端已有记录取并集，避免旧版本无此字段时把已购宝物清空
  const remoteEquips = Array.isArray(s.equips) ? s.equips : []
  cave.equips = Array.from(new Set([...cave.equips, ...remoteEquips]))
  if (typeof s.equipped === 'string' && cave.equips.includes(s.equipped)) {
    cave.equipped = s.equipped
  } else if (cave.equipped && !cave.equips.includes(cave.equipped)) {
    cave.equipped = ''
  }
  cave.signDate = typeof s.signDate === 'string' ? s.signDate : ''
  cave.trainDate = typeof s.trainDate === 'string' ? s.trainDate : ''
  cave.trainExp = Number(s.trainExp) || 0
  // 域外虚空漫游：与默认结构合并，旧档缺失字段从零再积
  // 云端返回 voidData；旧版本 localStorage 缓存写的是 void，两种键都要读
  cave.void = fillVoid(s.voidData ?? s.void)
  cave.savedAt = Number(s.savedAt) || 0
}

/**
 * 虚空存档是否有实际进度（忽略 lastVisit / soulHurtUntil 两个纯时间戳）
 * 用于判断「旧版本本地探险数据是否因字段名不匹配而没能落库」
 */
function voidHasProgress(v) {
  if (!v || typeof v !== 'object') return false
  const d = genVoid()
  return Object.keys(d).some((k) => {
    if (k === 'lastVisit' || k === 'soulHurtUntil') return false
    const a = v[k]
    const b = d[k]
    // 旧档缺失的新字段（如 fenjueLearned/fenjueLevel）不算作进度证据，避免误判空档
    if (a === undefined || a === null) return false
    if (b && typeof b === 'object') return JSON.stringify(a ?? {}) !== JSON.stringify(b)
    return Number(a) !== Number(b)
  })
}

/** 本地是否有值得保留的数据（用于判断是否要迁到数据库） */
function hasLocalData() {
  return (
    cave.exp > 0 ||
    cave.stones > 0 ||
    cave.favs.length > 0 ||
    cave.history.length > 0 ||
    cave.equips.length > 0 ||
    !!cave.signDate ||
    voidHasProgress(cave.void)
  )
}

/** 写本地缓存（离线可用） */
function writeLocal() {
  try {
    localStorage.setItem(storageKey(cave.username), JSON.stringify(snapshot()))
  } catch {
    /* 隐私模式忽略 */
  }
}

/** 读本地缓存；旧版本数据无 savedAt，视为待迁移 */
function readLocal() {
  try {
    const raw = localStorage.getItem(storageKey(cave.username))
    const saved = raw ? JSON.parse(raw) : null
    if (!saved) return null
    applyState(saved)
    return saved
  } catch {
    return null
  }
}

/* ==================== 数据库同步 ==================== */

let pushTimer = null
let pushing = false
let pushAgain = false

/** 防抖推送：本地改完稍等片刻再落库，避免连点刷库 */
function schedulePush() {
  if (typeof fetch !== 'function') return
  clearTimeout(pushTimer)
  pushTimer = setTimeout(() => pushToServer(), PUSH_DELAY)
}

/** 立即把当前存档写入数据库；失败则静默重试于下次改动
 *  @param {boolean} force 是否强制刷新最后修改时间
 *  @param {object|null} override 明确要提交的快照（登出清理前使用，见 clearCave）；
 *         传入时绕过内存态，直接提交这份快照
 */
async function pushToServer(force = false, override = null) {
  if (typeof fetch !== 'function') return
  if (pushing) {
    pushAgain = true
    return
  }
  // 登出清空内存后遗留的定时推送不再落库：
  // 否则空档（修为 0 / 藏书阁空）会以更新的时间戳把云端好档覆盖成零
  if (!override && cave.savedAt === 0 && !hasLocalData()) return
  if (force && !override) cave.savedAt = Date.now()
  const state = override || snapshot()
  const at = Number(state.savedAt || 0)
  const name = state.username
  pushing = true
  try {
    const res = await fetch(`${API_CAVE}/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state),
      // keepalive：关闭/刷新页面的瞬间也能把请求发完，避免最后一次操作丢失
      keepalive: true
    })
    const json = await res.json().catch(() => null)
    if (json?.success) {
      cave.synced = true
      const r = json.data
      // 云端记录更新（例如另开过页面）：以云端为准，避免互相覆盖
      if (r?.newer && r.state && Number(r.state.savedAt || 0) > at && name === cave.username) {
        applyState(r.state)
        writeLocal()
      }
    } else {
      cave.synced = false
    }
  } catch {
    cave.synced = false
  } finally {
    pushing = false
    if (pushAgain) {
      pushAgain = false
      schedulePush()
    }
  }
}

/** 登出 / 换号前的最终落库：绕开防抖与在途合并，把清空前的最后快照直接提交 */
async function pushFinalState(state) {
  if (typeof fetch !== 'function' || !state) return
  try {
    const res = await fetch(`${API_CAVE}/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state),
      keepalive: true
    })
    const json = await res.json().catch(() => null)
    if (json?.success) cave.synced = true
  } catch {
    /* 断网时本地缓存仍在，下次登录会按时间戳合并 */
  }
}

/** 从数据库拉取存档并按新旧合并 */
async function pullFromServer() {
  if (typeof fetch !== 'function') return
  const name = cave.username
  try {
    const res = await fetch(`${API_CAVE}?username=${encodeURIComponent(name)}`)
    const json = await res.json().catch(() => null)
    if (!json?.success || name !== cave.username) return
    const remote = json.data?.state || null
    const remoteTime = Number(remote?.savedAt || 0)
    const localTime = Number(cave.savedAt || 0)
    // 旧版本前端把探险数据写成 void，后端只认 voidData，导致云端 void_json 一直是 {}。
    // 读档时若发现「本地有探险进度、云端没有」，就用本地探险数据补齐并回写云端。
    const localVoid = cave.void ? { ...cave.void } : null
    const keepLocalVoid = hasLocalData() && voidHasProgress(localVoid)
            && !voidHasProgress(remote?.voidData ?? remote?.void)

    if (!remote) {
      // 库里没有：把本地已有数据（旧版本存档）迁进去，下次打开直接读库
      if (hasLocalData()) await pushToServer(true)
      return
    }
    // 空档恢复：本地缓存若被意外写空（误触重置 / 异常登出 / HMR 冷启动），
    // 而云端仍存有完整进度，则无条件以云端为准。不能只按时间戳判断——
    // 空档的时间戳往往比云端好档还新，否则本地空档赖着不走、云端好档又因
    // 时间戳较旧被拒，表现为"存档凭空消失"。后端已有空档保护，云端好档不会丢。
    const remoteHasData = Number(remote.exp) > 0 || Number(remote.stones) > 0
      || (Array.isArray(remote.history) && remote.history.length > 0)
      || (Array.isArray(remote.equips) && remote.equips.length > 0)
      || (Array.isArray(remote.favs) && remote.favs.length > 0)
      || !!remote.signDate || Number(remote.trainExp) > 0
      || voidHasProgress(remote.voidData ?? remote.void)
    if (!hasLocalData() && remoteHasData) {
      applyState(remote)
      cave.cloud = true
      writeLocal()
      cave.synced = true
      return
    }
    if (remoteTime > localTime) {
      // 云端更新：采用云端（但旧档缺探险数据时保留本地探险进度）
      applyState(remote)
      if (keepLocalVoid) cave.void = fillVoid(localVoid)
      cave.cloud = !keepLocalVoid
      if (keepLocalVoid) await pushToServer(true)
      else writeLocal()
    } else if (localTime > remoteTime) {
      // 本地更新：上传覆盖
      await pushToServer()
    } else if (hasLocalData() && Number(cave.exp) > Number(remote.exp)) {
      // 时间戳相同（旧数据无时间戳）：修为更高者为准
      await pushToServer(true)
    } else if (keepLocalVoid) {
      // 时间戳相同但云端缺探险数据：合并本地探险进度后补传
      applyState(remote)
      cave.void = fillVoid(localVoid)
      await pushToServer(true)
    } else {
      applyState(remote)
      cave.cloud = true
      writeLocal()
    }
    cave.synced = true
  } catch {
    cave.synced = false
  }
}

/** 从数据库加载境界配置；失败则沿用内置配置 */
export async function loadRealms() {
  if (typeof fetch !== 'function') return
  try {
    const res = await fetch(API_REALMS)
    const json = await res.json().catch(() => null)
    const d = json?.data
    if (json?.success && Array.isArray(d?.realms) && d.realms.length) {
      realms.value = d.realms.map((r) => ({
        name: r.name,
        suffix: r.suffix || '境',
        unit: r.unit || '重',
        segs: Number(r.segs) || 10,
        span: Number(r.span) || 0,
        step: r.step || 'first'
      }))
      if (Array.isArray(d.stages) && d.stages.length) STEPS.value = d.stages
      realmSource.value = 'db'
    }
  } catch {
    /* 后端未启动：沿用内置配置 */
  }
}

/* ==================== 持久化入口 ==================== */

/** 持久化：先落本地缓存（立刻生效），再防抖推数据库 */
function persist() {
  // 空档保护：内存被清空后（登出 / 开发热更新重载）savedAt=0 且无任何进度时，
  // 不再写本地缓存。否则空档会以更新的时间戳压过数据库好档，下次启动被误当成
  // "最新存档"，表现为进度凭空消失。
  if (cave.savedAt === 0 && !hasLocalData()) return
  cave.savedAt = Date.now()
  writeLocal()
  schedulePush()
}

/* 关闭 / 刷新 / 切走页面时，把没来得及推送的改动立即落库（keepalive 保证请求发得出去） */
if (typeof window !== 'undefined' && typeof fetch === 'function') {
  const flushOnLeave = () => {
    if (!cave.username) return
    if (pushTimer) {
      clearTimeout(pushTimer)
      pushTimer = null
    }
    pushToServer(true)
  }
  window.addEventListener('pagehide', flushOnLeave)
  window.addEventListener('beforeunload', flushOnLeave)
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flushOnLeave()
    })
  }
}

/**
 * 开辟（或载入）某道号的洞府
 * 同步先读本地缓存避免白屏，随后异步与数据库合并
 */
export async function initCave(username) {
  cave.username = username || '道友'
  cave.cloud = false
  readLocal()
  await Promise.all([loadRealms(), pullFromServer(), loadOwnedContent(username)])
}

/**
 * 离开洞府（登出 / 换号）：仅清空内存与本地缓存
 * 数据库存档保留，下次同名道号登录仍能读回
 */
export function clearCave() {
  clearTimeout(pushTimer)
  // 还有未落库的改动：先取「清空前」的最后快照直接提交（pushFinalState 不看内存态），
  // 防止清空后的空档在后续重试中把云端好档覆盖成零
  if (cave.savedAt > 0 && hasLocalData()) pushFinalState(snapshot())
  pushAgain = false
  cave.exp = 0
  cave.stones = 0
  cave.favs = []
  cave.history = []
  cave.equips = []
  cave.equipped = ''
  cave.signDate = ''
  cave.trainDate = ''
  cave.trainExp = 0
  cave.void = genVoid()
  cave.savedAt = 0
  cave.synced = false
  cave.cloud = false
  ownedContent.value = []
}

/** 重置洞府：清空内存、本地缓存，并删除数据库中此道号的一切记录
 *  （洞府存档 / 已购功法丹药 / 结交道友 / 宗门进度 / 洞天入定），恢复到刚注册状态，不可恢复 */
export async function resetCave() {
  clearTimeout(pushTimer)
  pushAgain = false
  const name = cave.username
  cave.exp = 0
  cave.stones = 0
  cave.favs = []
  cave.history = []
  cave.equips = []
  cave.equipped = ''
  cave.signDate = ''
  cave.trainDate = ''
  cave.trainExp = 0
  cave.void = genVoid()
  cave.savedAt = 0
  try {
    localStorage.removeItem(storageKey(name))
  } catch {
    /* 忽略 */
  }
  if (typeof fetch === 'function') {
    try {
      await fetch(`${API_CAVE}?username=${encodeURIComponent(name)}`, { method: 'DELETE' })
    } catch {
      /* 断网时本地已清空，下次改动会重新写库 */
    }
  }
}

/* ==================== 藏书阁 / 足迹 ==================== */

/** 是否已收录某内容 */
export function isFav(id) {
  return id == null ? false : cave.favs.some((f) => String(f.id) === String(id))
}

/** 收录进藏书阁：+5000 修为 */
export function addFav(item) {
  if (!item || item.id == null) return { ok: false, exp: 0, msg: '内容无效' }
  if (isFav(item.id)) return { ok: false, exp: 0, msg: '已在藏书阁中' }
  if (cave.favs.length >= FAVS_MAX) return { ok: false, exp: 0, msg: '藏书阁已满' }
  cave.favs = [
    { id: item.id, title: item.title || '无题', categoryPath: item.categoryPath || '', createdAt: Date.now() },
    ...cave.favs
  ]
  cave.exp += FAV_EXP
  persist()
  return { ok: true, exp: FAV_EXP, msg: '已收入藏书阁' }
}

/** 移出藏书阁 */
export function removeFav(id) {
  if (id != null) {
    cave.favs = cave.favs.filter((f) => String(f.id) !== String(id))
    persist()
  }
}

/**
 * 结交道友所得功法：收入藏书阁（不另计修为，功法本身已在服务端解锁）
 * 藏书阁已满时不入阁，但功法仍可研读
 */
export function addGiftFav(item) {
  if (!item || item.id == null) return { ok: false, msg: '功法无效' }
  if (isFav(item.id)) return { ok: true, msg: '已在藏书阁中' }
  if (cave.favs.length >= FAVS_MAX) return { ok: true, msg: '藏书阁已满，功法仍可研读' }
  cave.favs = [
    { id: item.id, title: item.title || '无题', categoryPath: item.categoryPath || '', createdAt: Date.now() },
    ...cave.favs
  ]
  persist()
  return { ok: true, msg: '功法已收入藏书阁' }
}

/** 记录研读足迹：首次 +15 修为，重读不加分 */
export function pushHistory(item) {
  if (!item || item.id == null) return { first: false, exp: 0, msg: '' }
  if (cave.history.some((h) => String(h.id) === String(item.id))) {
    return { first: false, exp: 0, msg: '重读旧卷' }
  }
  cave.history = [
    { id: item.id, title: item.title || '无题', categoryPath: item.categoryPath || '', readAt: Date.now() },
    ...cave.history
  ]
  if (cave.history.length > HISTORY_MAX) cave.history.length = HISTORY_MAX
  cave.exp += HISTORY_EXP
  persist()
  return { first: true, exp: HISTORY_EXP, msg: '首次研读' }
}

/* ==================== 签到 ==================== */

/** 今日是否已签到 */
export function isSignedToday() {
  return cave.signDate === today()
}

/** 签到：+50 灵石 / +10 修为，每日一次 */
export function sign() {
  if (isSignedToday()) {
    return { ok: false, stones: 0, exp: 0, msg: '今日已签到，明日再来' }
  }
  cave.signDate = today()
  cave.stones += SIGN_STONES
  cave.exp += SIGN_EXP
  persist()
  return { ok: true, stones: SIGN_STONES, exp: SIGN_EXP, msg: `签到成功 · 灵石 +${SIGN_STONES}` }
}

/* =============================================================
 * 修炼 · 小游戏所得修为
 * 每日上限 TRAIN_LIMIT，跨日自动重置当日计数
 * ============================================================= */

/** 今日修炼尚可得的修为 */
export function trainRemaining() {
  if (cave.trainDate !== today()) return TRAIN_LIMIT
  return Math.max(0, TRAIN_LIMIT - cave.trainExp)
}

/**
 * 修炼结算：按今日剩余额度入账修为
 * 佩戴装备会提升所得修为；灵石按「本次修为 × 7」结算，且灵石不受每日修为上限约束
 * （修为封顶后继续修炼仍可得灵石）
 * @param {number} amount 本次应得修为（未含法宝加成）
 * @returns {{ok:boolean, exp:number, stones:number, bonus:number, capped:boolean, left:number, levelUp:boolean, powerGain:number, realm:object, msg:string}}
 */
export function addTrainExp(amount) {
  const bonus = expBonus()
  const want = Math.max(0, Math.floor((Number(amount) || 0) * (1 + bonus)))
  if (cave.trainDate !== today()) {
    cave.trainDate = today()
    cave.trainExp = 0
  }
  const left = Math.max(0, TRAIN_LIMIT - cave.trainExp)
  const real = Math.min(want, left)

  // 灵石按「本次应得修为」结算：不随每日修为上限缩水，也不设上限
  const stones = want * STONE_RATE

  if (real <= 0) {
    const capped = left <= 0
    if (stones > 0) {
      // 修为已封顶，灵石照发
      cave.stones += stones
      persist()
    }
    return {
      ok: stones > 0,
      exp: 0,
      stones,
      bonus,
      capped,
      left,
      levelUp: false,
      realm: realm.value,
      msg: stones > 0
        ? `今日修为已满 · 灵石 +${stones}（灵石不设上限）`
        : capped
          ? '今日修炼已满，明日再续'
          : '此番未得修为，且再入定一试'
    }
  }

  const before = realm.value
  const powerBefore = battlePower(realmBonus.value)
  cave.exp += real
  cave.trainExp += real
  cave.stones += stones
  persist()
  const after = realm.value
  const brokeThrough = after.name !== before.name
  const levelUp = brokeThrough || after.level !== before.level
  // 境界晋升带来的战力增量（境界加成随重数/大境递增）
  const powerGain = battlePower(realmBonus.value) - powerBefore
  const powerText = powerGain > 0 ? ` · 战力 +${powerGain}` : ''

  return {
    ok: true,
    exp: real,
    stones,
    bonus,
    capped: real < want,
    left: Math.max(0, TRAIN_LIMIT - cave.trainExp),
    levelUp,
    powerGain,
    realm: after,
    msg: brokeThrough
      ? `修为 +${real} · 灵石 +${stones}${powerText} · 破境至${after.name}${after.suffix}第 ${after.level} ${after.unit}`
      : levelUp
        ? `修为 +${real} · 灵石 +${stones}${powerText} · ${after.name}${after.suffix}第 ${after.level} ${after.unit}`
        : `修为 +${real} · 灵石 +${stones}`
  }
}

/** 灵石入账（签到 / 活动等玩法所得，不受每日修为上限约束） */
export function addStones(amount) {
  const n = Math.max(0, Math.floor(Number(amount) || 0))
  if (n <= 0) return 0
  cave.stones += n
  persist()
  return n
}

/** 灵石按服务端结算结果同步（坊市购入功法 / 丹药后以云端余额为准） */
export function setStones(value) {
  const n = Math.max(0, Math.floor(Number(value) || 0))
  cave.stones = n
  persist()
  return n
}

/** 修为按服务端结算结果同步（洞天入定所得由后端入账，返回累计修为） */
export function setExp(value) {
  const n = Math.max(0, Math.floor(Number(value) || 0))
  cave.exp = n
  persist()
  return n
}

/* ==================== 天宝坊市（原商店）· 购买与佩戴 ==================== */

/** 是否已拥有某装备 */
export function hasEquip(id) {
  return cave.equips.includes(id)
}

/** 是否正佩戴某装备 */
export function isEquipped(id) {
  return cave.equipped === id
}

/**
 * 以灵石购得装备
 * @returns {{ok:boolean, msg:string}}
 */
export function buyEquip(item) {
  if (!item || !item.id) return { ok: false, msg: '此物不在册中' }
  if (hasEquip(item.id)) return { ok: false, msg: `「${item.name}」已在囊中` }
  if (cave.stones < item.price) {
    return { ok: false, msg: `灵石不足 · 尚差 ${item.price - cave.stones}` }
  }
  cave.stones -= item.price
  cave.equips = [...cave.equips, item.id]
  persist()
  return { ok: true, msg: `得「${item.name}」· 灵石 -${item.price}` }
}

/** 佩戴装备（须已拥有，同一时刻仅佩一件） */
export function equipItem(id) {
  const it = findEquip(id)
  if (!it) return { ok: false, msg: '此物不在册中' }
  if (!hasEquip(id)) return { ok: false, msg: `尚未购得「${it.name}」` }
  cave.equipped = id
  persist()
  return { ok: true, msg: `已佩「${it.name}」· 修炼加成 +${Math.round(it.bonus * 100)}%` }
}

/** 卸下当前装备 */
export function unequipItem() {
  if (!cave.equipped) return { ok: false, msg: '当前未佩法宝' }
  cave.equipped = ''
  persist()
  return { ok: true, msg: '已卸下法宝' }
}

/* ==================== 域外虚空漫游 · 入账与持久化 ==================== */

/** 虚空玩法改动后的统一落库入口（本地缓存即刻生效，防抖推数据库） */
export function persistCave() {
  persist()
}

/**
 * 虚空漫游修为入账：直接计入洞府累计修为（与主页修为同一本账），
 * 不受每日修炼上限约束；负数（遁走损耗）向下保底为 0
 * @returns {number} 实际增减后的累计修为
 */
export function addVoidExp(amount) {
  const n = Math.floor(Number(amount) || 0)
  cave.exp = Math.max(0, cave.exp + n)
  persist()
  return cave.exp
}

/* ==================== 背包 · 丹药 / 武器 / 售卖 ==================== */

/** 丹药售价：品级基础价 × 品质系数 */
export function pillSellPrice(gradeIdx, quality) {
  const base = PILL_BASE_PRICE[Math.min(PILL_BASE_PRICE.length - 1, Math.max(0, Number(gradeIdx) || 0))]
  return sellPrice(base, quality)
}
/**
 * 武器当前等级的基础价：神兵取价格表对应等级，旧档武器回退旧档位基础价
 * @param {object} w 背包武器对象
 */
export function weaponBasePrice(w) {
  const info = godWeaponInfo(w && w.name)
  if (info) {
    const lv = clampWeaponLevel(w.level)
    return info.prices[lv]
  }
  return weaponTierInfo(w && w.tier).base
}

/** 武器售价：异火恒古尺按 evolution 定价；其余按当前等级基础价 × 品质系数 */
export function weaponSellPrice(w) {
  if (isEvolved(w)) return Math.max(0, Math.floor(Number(w.evolvePrice) || 0))
  return sellPrice(weaponBasePrice(w), w.quality)
}

/** 武器当前战力：神兵按当前基础价换算 × 品质系数；旧档沿用已存 power */
export function weaponPower(w) {
  const daoBonus = Math.max(0, Math.floor(Number(w && w.daoBonus) || 0))
  if (isGodWeapon(w)) {
    return Math.max(1, Math.round(weaponBasePrice(w) / POWER_PRICE_DIVISOR * qualityInfo(w.quality).mul)) + daoBonus
  }
  return Math.max(0, Math.floor(Number(w && w.power) || 0)) + daoBonus
}

/** 神兵战力计算（供 fillVoid 重载使用，字段尚未成形时按给定参数算） */
export function weaponPowerOf(name, tier, level, quality) {
  const info = godWeaponInfo(name)
  const base = info ? info.prices[clampWeaponLevel(level)] : weaponTierInfo(tier).base
  return Math.max(1, Math.round(base / POWER_PRICE_DIVISOR * qualityInfo(quality).mul))
}

/** 丹药入包（同名同品级同品质堆叠）；返回该物品引用 */
export function addPillToBag({ name, grade, gradeIdx, quality = 'common', count = 1 }) {
  const q = QUALITIES.some((x) => x.key === quality) ? quality : 'common'
  const id = `${name}_${grade || ''}_${q}`
  const found = cave.void.bagPills.find((p) => p.id === id)
  if (found) found.count += count
  else cave.void.bagPills.push({ id, name, grade: grade || '', gradeIdx: Number(gradeIdx) || 0, quality: q, count })
  persist()
  return cave.void.bagPills.find((p) => p.id === id)
}

/** 武器入包（同名同档同品质同等级堆叠）；返回该物品引用 */
export function addWeaponToBag({ name, from = '', tier = 'normal', quality = 'common', level = 0, count = 1 }) {
  const q = QUALITIES.some((x) => x.key === quality) ? quality : 'common'
  const info = godWeaponInfo(name)
  // 神兵的档次/出处/等级以清单为权威，避免旧档脏数据
  const t = info ? info.tier : (WEAPON_TIERS.some((w) => w.key === tier) ? tier : 'normal')
  const f = from || (info ? info.from : '')
  const lv = info ? clampWeaponLevel(level) : 0
  const id = `${name}_${t}_${q}${info ? '_L' + lv : ''}`
  const power = weaponPowerOf(name, t, lv, q)
  const found = cave.void.bagWeapons.find((p) => p.id === id)
  if (found) found.count += count
  else cave.void.bagWeapons.push({ id, name, from: f, tier: t, quality: q, level: lv, power, count, equipped: false })
  persist()
  return cave.void.bagWeapons.find((p) => p.id === id)
}

/**
 * 以道纹玉屑铭刻武器：消耗 1 块，为该武器附加固定战力（可叠加）。
 * @returns {{ok:boolean, bonus:number, msg:string}}
 */
export function engraveDaoJade(id) {
  if ((cave.void.daoJade || 0) < 1) return { ok: false, bonus: 0, msg: '无道纹玉屑可铭刻' }
  const w = cave.void.bagWeapons.find((p) => p.id === id)
  if (!w) return { ok: false, bonus: 0, msg: '武器不在囊中' }
  const add = 8 + Math.floor(Math.random() * 6) // 每件 +8~13 战力（小幅）
  cave.void.daoJade -= 1
  w.daoBonus = Math.max(0, Math.floor(Number(w.daoBonus) || 0)) + add
  w.power = Math.max(0, Math.floor(Number(w.power) || 0)) + add
  persist()
  return { ok: true, bonus: add, msg: `道纹玉屑铭刻成功 · 战力 +${add}` }
}

/**
 * 使用高阶丹方：提升丹道熟练度以解锁更高品级丹方炼制。
 * @returns {{ok:boolean, added:number, grade:string}}
 */
export function useDanfang() {
  // 每方提升 40 点丹道熟练度（九品需 600、帝品需 900），可累积解锁更高品级
  const add = 40
  cave.void.danfangUnlock = Math.max(0, Math.floor(Number(cave.void.danfangUnlock) || 0)) + 1
  cave.void.danExp = Math.max(0, Math.floor(Number(cave.void.danExp) || 0)) + add
  persist()
  const exp = cave.void.danExp
  let grade = '九品踏天圣丹'
  if (exp >= 900) grade = '帝品轮回帝丹'
  else if (exp >= 600) grade = '九品踏天圣丹'
  else if (exp >= 450) grade = '八品归虚丹'
  return { ok: true, added: add, grade }
}

/**
 * 出售丹药（一次一枚）
 * @returns {{ok:boolean, msg:string, rare:boolean, price:number}}
 */
export function sellPill(id) {
  const p = cave.void.bagPills.find((x) => x.id === id)
  if (!p) return { ok: false, msg: '此丹不在囊中', rare: false, price: 0 }
  const price = pillSellPrice(p.gradeIdx, p.quality)
  p.count -= 1
  if (p.count <= 0) cave.void.bagPills = cave.void.bagPills.filter((x) => x.id !== id)
  cave.stones += price
  persist()
  return {
    ok: true,
    price,
    rare: price >= RARE_SELL_THRESHOLD,
    msg: `【售出${p.grade}${p.name}一枚，获得 ${price} 灵石】`
  }
}

/**
 * 出售武器（一次一柄）；已装备须先卸下
 * @returns {{ok:boolean, msg:string, rare:boolean, price:number}}
 */
export function sellWeapon(id) {
  const w = cave.void.bagWeapons.find((x) => x.id === id)
  if (!w) return { ok: false, msg: '此物不在囊中', rare: false, price: 0 }
  if (w.equipped || cave.void.equippedWeaponId === id) {
    return { ok: false, msg: '此物已装备，请先卸下再出售', rare: false, price: 0 }
  }
  const price = weaponSellPrice(w)
  w.count -= 1
  if (w.count <= 0) cave.void.bagWeapons = cave.void.bagWeapons.filter((x) => x.id !== id)
  cave.stones += price
  persist()
  const lvName = isEvolved(w) ? '' : isGodWeapon(w) ? `· ${w.level}级` : ''
  const tierName = isEvolved(w) ? '传世至宝' : isGodWeapon(w) ? '神兵' : weaponTierInfo(w.tier).name
  return {
    ok: true,
    price,
    rare: price >= RARE_SELL_THRESHOLD,
    msg: `【售出${tierName}「${w.name}」${lvName}，获得 ${price} 灵石】`
  }
}

/* ==================== 神兵淬炼 · 统一升级规则 ==================== */
/**
 * 淬炼当前与挑战目标武器（一次淬炼一柄；按堆叠扣 1 柄再入 1 柄升级后的）
 * 成功：矿石耗尽 + 灵石全扣 + 等级+1 + 战力/售价同步上涨，品质保留
 * 失败：灵石扣一半 + 矿石耗尽，等级不变
 * 满级：不做任何消耗，返回巅峰提示
 * @returns {{ok:boolean, success:boolean, full:boolean, msg:string, name:string,
 *            level:number, rate:number, cost:object, lost:number, powerBefore:number,
 *            powerAfter:number, priceBefore:number, priceAfter:number}}
 */
export function refineWeapon(id) {
  const w = cave.void.bagWeapons.find((x) => x.id === id)
  if (!w) return { ok: false, success: false, full: false, msg: '此物不在囊中' }
  if (!isGodWeapon(w)) return { ok: false, success: false, full: false, msg: '此物非主角神兵，不可淬炼' }

  const level = w.level
  if (level >= WEAPON_MAX_LEVEL) {
    return {
      ok: false, success: false, full: true,
      msg: `【${w.name}】已至巅峰之境，威能圆满，不可再淬炼。`,
      name: w.name, level
    }
  }

  const cost = FORGE_COSTS[w.tier] ? FORGE_COSTS[w.tier][level] : null
  if (!cost) return { ok: false, success: false, full: false, msg: '淬炼配置缺失' }

  const oreName = forgeOreName(cost.ore)
  const haveOre = cave.void[cost.ore] || 0
  if (haveOre < cost.count) {
    return {
      ok: false, success: false, full: false,
      msg: `【${oreName}】不足 · 淬炼需 ${cost.count} 枚，现有 ${haveOre} 枚`,
      name: w.name, level, rate: bonusRate(FORGE_RATES[level]), cost
    }
  }
  if (cave.stones < cost.stones) {
    return {
      ok: false, success: false, full: false,
      msg: `灵石不足 · 淬炼需 ◈${cost.stones}，囊中仅 ◈${cave.stones}`,
      name: w.name, level, rate: bonusRate(FORGE_RATES[level]), cost
    }
  }

  // 本炉火锻造加成（单朵），封顶 95%
  const rate = bonusRate(FORGE_RATES[level])
  const powerBefore = weaponPower(w)
  const priceBefore = weaponSellPrice(w)
  const wasEquipped = !!(w.equipped || cave.void.equippedWeaponId === id)
  const quality = w.quality
  const name = w.name
  const from = w.from
  const tier = w.tier

  // 矿石无论成败全部消耗
  cave.void[cost.ore] = haveOre - cost.count
  // 从堆叠移除一柄
  w.count -= 1
  if (w.count <= 0) cave.void.bagWeapons = cave.void.bagWeapons.filter((x) => x.id !== id)

  if (Math.random() < rate) {
    // 成功：灵石全额扣除，等级 +1
    cave.stones -= cost.stones
    if (wasEquipped) unequipWeapon(true)
    const nw = addWeaponToBag({ name, from, tier, quality, level: level + 1, count: 1 })
    if (wasEquipped) equipWeapon(nw.id)
    persist()
    return {
      ok: true, success: true, full: false,
      msg: `【${name}】震颤轰鸣，锋芒暴涨，淬炼成功！`,
      name, level: nw.level, rate, cost,
      powerBefore, powerAfter: weaponPower(nw),
      priceBefore, priceAfter: weaponSellPrice(nw),
      stonesCost: cost.stones, oreCost: { name: oreName, count: cost.count },
      lost: 0
    }
  }

  // 失败：灵石扣一半（向下取整），等级不变
  const lost = Math.floor(cost.stones / 2)
  cave.stones -= lost
  persist()
  return {
    ok: true, success: false, full: false,
    msg: `【${name}】淬炼失败，火光散尽，部分材料消散，等级未变。`,
    name, level, rate, cost,
    powerBefore, powerAfter: powerBefore,
    priceBefore, priceAfter: priceBefore,
    stonesCost: lost, oreCost: { name: oreName, count: cost.count },
    lost
  }
}

/**
 * 服用丹药（自用 vs 出售分开）：加修为、战力、回灵魂力
 * @returns {{ok:boolean, msg:string, exp:number, power:number, soul:number}}
 */
export function usePill(id) {
  const p = cave.void.bagPills.find((x) => x.id === id)
  if (!p) return { ok: false, msg: '此丹不在囊中', exp: 0, power: 0, soul: 0 }
  const g = Math.max(1, Number(p.gradeIdx) + 1)
  const mul = qualityInfo(p.quality).mul
  const exp = Math.round((g * 20 + 10) * mul)
  const power = Math.round(g * 3 * mul)
  const soul = Math.round((g * 4 + 4) * mul)
  p.count -= 1
  if (p.count <= 0) cave.void.bagPills = cave.void.bagPills.filter((x) => x.id !== id)
  cave.void.zhanli += power
  gainSoul(soul, 0)
  addVoidExp(exp)
  return {
    ok: true, exp, power, soul,
    msg: `服下${p.grade}${p.name}，药力化开 · 修为 +${exp} · 战力 +${power} · 灵魂力 +${soul}`
  }
}

/** 装备背包武器：同一时刻仅一件，战力即时计入虚空战力 */
export function equipWeapon(id) {
  const w = cave.void.bagWeapons.find((x) => x.id === id)
  if (!w) return { ok: false, msg: '此物不在囊中' }
  if (cave.void.equippedWeaponId === id) return { ok: false, msg: '此物已装备' }
  // 先卸下旧武器（扣回其战力）
  unequipWeapon(true)
  w.equipped = true
  cave.void.equippedWeaponId = id
  const power = weaponPower(w)
  w.power = power
  cave.void.zhanli += power
  persist()
  const lvName = isGodWeapon(w) ? `· ${w.level}级` : ''
  return { ok: true, msg: `已装备「${w.name}」${lvName} · 战力 +${power}` }
}

/** 卸下当前武器（silent=true 时不返回提示，供装备替换内部调用） */
export function unequipWeapon(silent = false) {
  const id = cave.void.equippedWeaponId
  if (!id) return silent ? { ok: false } : { ok: false, msg: '当前未装备武器' }
  const w = cave.void.bagWeapons.find((x) => x.id === id)
  if (w) {
    w.equipped = false
    cave.void.zhanli = Math.max(0, cave.void.zhanli - weaponPower(w))
  }
  cave.void.equippedWeaponId = ''
  persist()
  return { ok: true, msg: '已卸下武器 · 战力回落' }
}

/** 用灵石购买材料（灵草 / 矿石 / 养魂灵材），一次一份 */
export function buyMaterial(key, count = 1) {
  const m = STORE_MATERIALS.find((x) => x.key === key)
  if (!m) return { ok: false, msg: '此物不在货架' }
  const n = Math.max(1, Math.floor(Number(count) || 1))
  const cost = m.price * n
  if (cave.stones < cost) {
    return { ok: false, msg: '【灵石不足，无法购买】' }
  }
  cave.stones -= cost
  if (m.where === 'soul') cave.void.soulMats[key] = (cave.void.soulMats[key] || 0) + n
  else cave.void[key] = (cave.void[key] || 0) + n
  persist()
  return { ok: true, msg: `购入${m.name}×${n} · 灵石 -${cost}` }
}

/** 灵石静修：花灵石回灵魂力（不涨经验、不跳境界） */
export const STONE_MEDITATE_COST = 30
export function meditateWithStones() {
  if (cave.stones < STONE_MEDITATE_COST) {
    return { ok: false, msg: '【灵石不足，无法购买】' }
  }
  cave.stones -= STONE_MEDITATE_COST
  const got = gainSoul(20, 0)
  return { ok: true, power: got.power, msg: `【静心敛神，滋养识海，魂力缓缓增长】灵魂力 +${got.power} · 灵石 -${STONE_MEDITATE_COST}` }
}
