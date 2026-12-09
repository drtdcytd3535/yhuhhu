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

/** 稀有判定：售价 ≥ 此值出售时需二次确认（默认 800 灵石） */
export const RARE_SELL_THRESHOLD = 800

/** 灵石可购材料：灵草 / 星陨矿石 / 养魂灵材（键名对应 cave.void / soulMats） */
export const STORE_MATERIALS = [
  { key: 'herb', name: '虚空灵草', ico: '❧', price: 5, where: 'void', note: '炼丹材料' },
  { key: 'stone', name: '星陨矿石', ico: '◆', price: 8, where: 'void', note: '铸器材料' },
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
    yujianSui: 0,        // 玉简碎片
    benyuanSui: 0,       // 本源碎片（本源碎料｜高阶丹用）
    tatianSui: 0,        // 踏天道痕碎片（踏天道痕｜仅九品丹用）
    danExp: 0,           // 丹道熟练度｜解锁丹方（成功炼制才增长）
    forgeExp: 0,         // 铸器熟练度｜成功铸器增长，决定武器售价
    bagPills: [],        // 背包丹药 [{ id, name, grade, gradeIdx, quality, count }]
    bagWeapons: [],      // 背包武器 [{ id, name, tier, quality, power, count, equipped }]
    equippedWeaponId: '',// 当前装备的背包武器 id（出售前须卸下）
    soulRealm: 0,        // 灵魂境界索引 0凡境 1灵境 2天境 3帝境（须先于 soulPower 解析）
    soulPower: 0,        // 灵魂力｜日常消耗与积累，开鼎控火之本
    soulExp: 0,          // 灵魂经验｜涨进度条，满 + 材料 + 试炼方可突破
    soulHurtUntil: 0,    // 神魂受损截止时间戳；未过时灵魂力获取减半
    soulMats: {},        // 养魂 / 突破材料（见 SOUL_MATS）
    daoxin: 0,           // 虚空道心（自成一档）
    zhanli: 0,           // 虚空战力（自成一档）
    killActions: 0,      // 杀伐次数（顺恨出手 / 一战）
    daoActions: 0,       // 守心次数（论道 / 观幻）
    lastVisit: 0         // 上次离开虚空面板的毫秒时间戳（离线灵蕴回复用）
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
      out[k] = arr.filter((x) => x && typeof x === 'object' && x.name).map((x) => ({
        id: String(x.id || `${x.name}_${x.tier || ''}_${x.quality || ''}`),
        name: String(x.name),
        tier: WEAPON_TIERS.some((w) => w.key === x.tier) ? x.tier : 'normal',
        quality: QUALITIES.some((q) => q.key === x.quality) ? x.quality : 'common',
        power: Math.max(0, Math.floor(Number(x.power) || 0)),
        count: Math.max(0, Math.floor(Number(x.count) || 0)),
        equipped: !!x.equipped
      })).filter((x) => x.count > 0)
    } else if (k === 'equippedWeaponId') {
      out[k] = typeof val === 'string' ? val : ''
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
    void: { ...cave.void },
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
  cave.void = fillVoid(s.void)
  cave.savedAt = Number(s.savedAt) || 0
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
    Object.keys(cave.void).some((k) => k !== 'lastVisit' && cave.void[k] !== genVoid()[k])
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

    if (!remote) {
      // 库里没有：把本地已有数据（旧版本存档）迁进去，下次打开直接读库
      if (hasLocalData()) await pushToServer(true)
      return
    }
    if (remoteTime > localTime) {
      // 云端更新：采用云端
      applyState(remote)
      cave.cloud = true
      writeLocal()
    } else if (localTime > remoteTime) {
      // 本地更新：上传覆盖
      await pushToServer()
    } else if (hasLocalData() && Number(cave.exp) > Number(remote.exp)) {
      // 时间戳相同（旧数据无时间戳）：修为更高者为准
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
/** 武器售价：档位基础价 × 品质系数 */
export function weaponSellPrice(tier, quality) {
  return sellPrice(weaponTierInfo(tier).base, quality)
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

/** 武器入包（同名同档位同品质堆叠，战力按档位×品质计）；返回该物品引用 */
export function addWeaponToBag({ name, tier = 'normal', quality = 'common', count = 1 }) {
  const q = QUALITIES.some((x) => x.key === quality) ? quality : 'common'
  const t = WEAPON_TIERS.some((w) => w.key === tier) ? tier : 'normal'
  const power = Math.max(1, Math.round(weaponTierInfo(t).power * qualityInfo(q).mul))
  const id = `${name}_${t}_${q}`
  const found = cave.void.bagWeapons.find((p) => p.id === id)
  if (found) found.count += count
  else cave.void.bagWeapons.push({ id, name, tier: t, quality: q, power, count, equipped: false })
  persist()
  return cave.void.bagWeapons.find((p) => p.id === id)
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
  const price = weaponSellPrice(w.tier, w.quality)
  w.count -= 1
  if (w.count <= 0) cave.void.bagWeapons = cave.void.bagWeapons.filter((x) => x.id !== id)
  cave.stones += price
  persist()
  const tierName = weaponTierInfo(w.tier).name
  const unit = w.tier === 'fabao' ? '一件' : '一柄'
  return {
    ok: true,
    price,
    rare: price >= RARE_SELL_THRESHOLD,
    msg: `【售出${tierName}${w.name}${unit}，获得 ${price} 灵石】`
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
  cave.void.zhanli += w.power
  persist()
  return { ok: true, msg: `已装备${weaponTierInfo(w.tier).name}「${w.name}」· 战力 +${w.power}` }
}

/** 卸下当前武器（silent=true 时不返回提示，供装备替换内部调用） */
export function unequipWeapon(silent = false) {
  const id = cave.void.equippedWeaponId
  if (!id) return silent ? { ok: false } : { ok: false, msg: '当前未装备武器' }
  const w = cave.void.bagWeapons.find((x) => x.id === id)
  if (w) {
    w.equipped = false
    cave.void.zhanli = Math.max(0, cave.void.zhanli - w.power)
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
