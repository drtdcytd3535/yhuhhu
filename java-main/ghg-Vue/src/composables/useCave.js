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
    daoxin: 0,           // 虚空道心（自成一档）
    zhanli: 0,           // 虚空战力（自成一档）
    killActions: 0,      // 杀伐次数（顺恨出手 / 一战）
    daoActions: 0,       // 守心次数（论道 / 观幻）
    lastVisit: 0         // 上次离开虚空面板的毫秒时间戳（离线灵蕴回复用）
  }
}

/** 把任意一份虚空数据补齐默认字段 */
export function fillVoid(v) {
  const d = genVoid()
  if (!v || typeof v !== 'object') return d
  const out = { ...d }
  for (const k of Object.keys(d)) {
    const val = v[k]
    if (k === 'lastVisit') out[k] = Number(val) || 0
    else if (k === 'lingyun') out[k] = Math.min(VOID_MAX, Math.max(0, Math.floor(Number(val) || 0)))
    else out[k] = Math.max(0, Math.floor(Number(val) || 0))
  }
  return out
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
