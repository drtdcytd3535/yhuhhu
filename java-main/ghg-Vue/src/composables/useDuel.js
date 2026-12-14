import { reactive, computed } from 'vue'
import {
  cave,
  persistCave,
  realmBonus,
  wornStats,
  learnedStats,
  battlePower,
  weaponPower,
  realmLevelIndex,
  realmTable,
  REALM_COUNT,
  qualityInfo
} from './useCave.js'

/* =============================================================
 * 仙逆域外回合斗法（洛克式轮换 · 回合制）
 *
 * 设计要点：
 *   - 面板属性全部动态读取：境界加成 + 佩戴装备 + 已习功法/丹药 + 已装备武器 + 残页合成功法
 *   - 战力只作展示，不参与任何伤害计算
 *   - 三名修士轮换上场，出战修士阵亡扣 1 点魔力，魔力归零即战败
 *   - 斗法能量开局 10 点，神通按能耗扣除，凝神调息回复
 *   - 场地：虚空（无附加）｜古舟内部（光影盾护盾更高）｜虚空远疆（定身术可能落空）
 *   - 全程不涉及异火 / 焚决：异火只作用于炼丹铸器成功率，与斗法完全独立
 *   - 战斗只判定胜负，战利品由调用方（域外 / 古舟 / 远疆）自行结算，保证"战败不没收已得材料"
 * ============================================================= */

/* ==================== 数值配置 ==================== */
const CFG = {
  startEnergy: 10,   // 开局斗法能量
  maxEnergy: 12,     // 能量上限
  regen: 3,          // 每回合自然回复
  meditateGain: 5,   // 凝神调息回复
  defFactor: 0.6,    // 防御减伤系数
  critMul: 1.8,      // 暴击增益
  counterMul: 1.6,   // 功法克制
  resistMul: 0.4,    // 被抵抗
  shieldBase: 1.8,   // 光影盾护盾 = 防御 × 倍率
  shieldShip: 2.6,   // 古舟场地护盾倍率提升
  armorAmp: 1.3,     // 破甲：受到伤害提高
  confuseCut: 0.7,   // 幻惑：输出降低
  slowCut: 0.6,      // 迟缓：身法降低
  sameRealmAmp: 1.15 // 极境神识：同境界增伤
}

/* ==================== 场地 ==================== */
export const DUEL_FIELDS = {
  void: { key: 'void', name: '虚空', desc: '虚空无垠 · 无额外效果' },
  ship: { key: 'ship', name: '古舟内部', desc: '古舟残阵尚存 · 光影盾护盾倍率提升', shieldMul: CFG.shieldShip },
  far: { key: 'far', name: '虚空远疆', desc: '虚空流速紊乱 · 定身术有概率落空', ctrlMiss: 0.3 }
}

/* ==================== 我方神通 ==================== */
export const DUEL_SKILLS = [
  {
    key: 'canye', name: '残夜', type: '攻伐', cost: 4, prio: 1, mul: 2.2, elem: '阳', canCrit: true,
    ico: '☀',
    desc: '初阳撕裂黑夜，对残魂阴类增伤',
    text: '你催动残夜，初阳撕裂黑夜！'
  },
  {
    key: 'guangying', name: '光影盾', type: '守御', cost: 3, prio: 0, mul: CFG.shieldBase, ico: '◍',
    desc: '护盾 = 防御 × 倍率，古舟场地更高',
    text: '光影流转，护持己身！'
  },
  {
    key: 'dingshen', name: '定身术', type: '控制', cost: 4, prio: 2, mul: 0, ico: '✦',
    desc: '敌人下回合无法施展攻伐神通，远疆可能落空',
    text: '定！敌人身躯与仙力短暂凝固！'
  },
  {
    key: 'hufeng', name: '呼风', type: '持续', cost: 5, prio: 0, mul: 0.55, canCrit: true, elem: '风',
    turns: 2, ico: '≋',
    desc: '持续 2 回合，每回合造成攻击比例伤害',
    text: '白凡仙术・呼风，黑龙狂风呼啸而出！'
  }
]

/** 后期解锁替换神通池（暂以文案展示，后续可挂到境界解锁） */
export const DUEL_SKILL_POOL_LATER = {
  攻伐: ['寂灭指', '翻天印', '因果印', '道化黄泉'],
  守御: ['杀戮仙诀', '缩地成寸'],
  控制: ['阴月有晴', '役灵印'],
  召唤: ['撒豆成兵']
}

/* ==================== 敌方神通 ==================== */
const ENEMY_SKILLS = [
  { key: 'jimie', name: '寂灭指', type: 'atk', cost: 4, prio: 1, mul: 1.9, debuff: { key: 'armor', turns: 2 }, text: '敌手一指点落，寂灭之意崩裂虚空！' },
  { key: 'yiling', name: '役灵印', type: 'atk', cost: 3, prio: 2, mul: 0.7, debuff: { key: 'seal', turns: 2 }, text: '役灵印压下，你元神一滞，经脉被封！' },
  { key: 'yinyue', name: '阴月有晴', type: 'atk', cost: 3, prio: 0, mul: 1.2, debuff: { key: 'confuse', turns: 2 }, text: '阴月横空，你的攻伐之意被生生压落。' },
  { key: 'huti', name: '残念护体', type: 'shield', cost: 3, prio: 0, mul: 1.5, text: '敌手周身残念翻涌，凝成一层护罩。' },
  { key: 'shiling', name: '噬灵', type: 'atk', cost: 3, prio: 0, mul: 0.8, debuff: { key: 'dot', turns: 3, val: 0.5 }, text: '一缕噬灵之力钻入你体内，悄然啃噬气血。' }
]

/* ==================== 敌人种类 ==================== */
const ENEMY_KINDS = {
  xiushi: { name: '游荡修士', mul: 1.0, flee: 0.62, elem: '人' },
  yaoshou: { name: '虚空妖兽', mul: 1.06, flee: 0.6, elem: '兽' },
  canhun: { name: '虚空残魂', mul: 1.12, flee: 0.2, elem: '阴' },
  yishou: { name: '异兽残念', mul: 1.16, flee: 0.24, elem: '兽' },
  qiling: { name: '古舟器灵', mul: 1.24, flee: 0.15, elem: '灵' },
  boss: { name: '强敌', mul: 1.32, flee: 0.15, elem: '阴' }
}

/* ==================== 状态 / 相克 ==================== */
const ST_NAME = {
  shield: '护盾',
  amp: '增伤',
  dot: '噬灵',
  slow: '迟缓',
  armor: '破甲',
  seal: '封脉',
  bind: '定身',
  confuse: '幻惑',
  suppress: '压制'
}

/** 相克：阳克阴、风克兽、印克人、阴克阳 */
const COUNTER = { 阳: ['阴'], 风: ['兽'], 印: ['人'], 阴: ['阳'] }

function elemMul(atkElem, defElem) {
  if (!atkElem || !defElem) return 1
  if ((COUNTER[atkElem] || []).includes(defElem)) return CFG.counterMul
  if ((COUNTER[defElem] || []).includes(atkElem)) return CFG.resistMul
  return 1
}

/** 空地状态对象 */
function emptySt() {
  return { amp: 0, dot: 0, dotVal: 0, slow: 0, armor: 0, seal: 0, bind: 0, confuse: 0, suppress: 0 }
}

/**
 * 回合斗法引擎
 * @param {{ gongfaPowerOf?: (name: string) => number }} ctx 残页合成功法的战力查询（由面板注入，避免重复维护功法池）
 */
export function useDuel(ctx = {}) {
  const gongfaPowerOf = typeof ctx.gongfaPowerOf === 'function' ? ctx.gongfaPowerOf : () => 0

  /* ==================== 动态面板属性 ==================== */
  /** 自身境界序号（1～17，与域外面板同源） */
  const selfIdx = computed(() => {
    const i = realmTable.value.findIndex((r) => r.status === 'current')
    return i >= 0 ? i + 1 : REALM_COUNT.value
  })

  /** 已装备背包武器 */
  const equippedWeapon = computed(
    () => cave.void.bagWeapons.find((w) => w.id === cave.void.equippedWeaponId) || null
  )

  /** 残页合成功法累计战力 */
  const mergedGongfaPower = computed(() => {
    let sum = 0
    for (const name of cave.void.mergedGongfa || []) sum += Number(gongfaPowerOf(name)) || 0
    return sum
  })

  /**
   * 动态面板属性：境界 + 装备 + 功法/丹药 + 武器 + 合成功法
   * 战力仅作展示，不参与伤害计算
   */
  const playerStats = computed(() => {
    const rb = realmBonus.value
    const worn = wornStats.value
    const learned = learnedStats.value
    const wPow = equippedWeapon.value ? weaponPower(equippedWeapon.value) : 0
    const gPow = mergedGongfaPower.value
    const atk = Math.round(16 + rb.atk + worn.atk + learned.atk + wPow * 0.9 + gPow * 0.5)
    const def = Math.round(8 + rb.def + worn.def + learned.def + wPow * 0.15 + gPow * 0.2)
    const hp = Math.round(180 + rb.hp + worn.hp + learned.hp + wPow * 1.6 + gPow * 1.2)
    const spd = Math.round(8 + rb.spd + worn.spd + learned.spd)
    const crit = Math.min(60, +(3 + worn.crit + learned.crit).toFixed(1))
    return { atk, def, hp, spd, crit, power: battlePower({ atk, def, hp, spd, crit }) }
  })

  /* ==================== 战斗状态 ==================== */
  const duel = reactive({
    open: false,
    field: 'void',
    fieldName: '虚空',
    fieldDesc: '',
    round: 1,
    energy: CFG.startEnergy,
    maxEnergy: CFG.maxEnergy,
    magic: 3,
    members: [],
    active: 0,
    enemy: { name: '', hp: 0, maxHp: 0, atk: 0, def: 0, spd: 0, crit: 0, shield: 0, st: emptySt(), buffs: [] },
    log: [],
    sub: '',            // '' | switch | pill
    busy: false,
    over: false,
    result: '',         // win | lose | flee
    resultText: '',
    stats: { atk: 0, def: 0, hp: 0, spd: 0, crit: 0, power: 0 },
    enemyNext: null
  })

  /** 结算回调（不进入响应式） */
  let cbs = { win: null, lose: null, flee: null }

  const active = () => duel.members[duel.active] || duel.members[0]

  function pushLog(text, cls = '') {
    duel.log.push({ text, cls })
    if (duel.log.length > 80) duel.log.splice(0, duel.log.length - 80)
  }

  /* ==================== 阵容构建 ==================== */
  function mainName() {
    const n = cave.username
    return n && n !== '道友' ? n : '本尊'
  }

  function buildMembers() {
    const s = playerStats.value
    const roster = [
      { id: 'main', name: mainName(), mod: 1, entry: '', entryName: '极境神识' },
      { id: 'clone', name: '元婴分身', mod: 0.9, entry: 'energy', entryName: '登场 · 斗法能量 +2' },
      { id: 'puppet', name: '古神傀儡', mod: 0.95, entry: 'shield', entryName: '登场 · 残躯为盾' }
    ]
    return roster.map((r) => {
      const maxHp = Math.max(60, Math.round(s.hp * r.mod))
      return {
        ...r,
        maxHp,
        hp: maxHp,
        atk: Math.round(s.atk * r.mod),
        def: Math.round(s.def * r.mod),
        spd: s.spd,
        crit: s.crit,
        shield: 0,
        st: emptySt(),
        alive: true
      }
    })
  }

  /* ==================== 敌人构建 ==================== */
  function realmNameOf(idx) {
    const r = realmTable.value[idx - 1]
    return r ? `${r.name}${r.suffix}` : `境序 ${idx}`
  }

  function buildEnemy({ enemyIdx = selfIdx.value, kind = 'xiushi', name = '' } = {}) {
    const lvl = Math.max(1, realmLevelIndex.value)
    const kd = ENEMY_KINDS[kind] || ENEMY_KINDS.xiushi
    const gap = enemyIdx - selfIdx.value
    const gapMul = Math.min(2.2, Math.pow(1.13, gap))
    const maxHp = Math.max(40, Math.round((90 + lvl * 14) * gapMul * kd.mul))
    return {
      name: name || kd.name,
      kind,
      kindName: kd.name,
      elem: kd.elem,
      realmIdx: enemyIdx,
      realmName: realmNameOf(enemyIdx),
      hp: maxHp,
      maxHp,
      atk: Math.round((16 + lvl * 2.4) * gapMul * kd.mul),
      def: Math.round((5 + lvl * 0.8) * (1 + gap * 0.05)),
      spd: Math.round(6 + lvl * 0.25 + gap * 1.2),
      crit: Math.min(45, 4 + gap),
      shield: 0,
      energy: 10,
      st: emptySt()
    }
  }

  /* ==================== 开局 ==================== */
  /**
   * 开启一场斗法
   * @param {{ enemyIdx?:number, kind?:string, name?:string, field?:'void'|'ship'|'far',
   *           onWin?:Function, onLose?:Function, onFlee?:Function }} opts
   */
  function openDuel(opts = {}) {
    const f = DUEL_FIELDS[opts.field] || DUEL_FIELDS.void
    duel.field = f.key
    duel.fieldName = f.name
    duel.fieldDesc = f.desc
    duel.round = 1
    duel.energy = CFG.startEnergy
    duel.maxEnergy = CFG.maxEnergy
    duel.members = buildMembers()
    duel.active = 0
    duel.magic = duel.members.length
    duel.enemy = buildEnemy(opts)
    duel.stats = { ...playerStats.value }
    duel.log = []
    duel.sub = ''
    duel.busy = false
    duel.over = false
    duel.result = ''
    duel.resultText = ''
    duel.enemyNext = pickEnemySkill()
    duel.open = true
    cbs = { win: opts.onWin || null, lose: opts.onLose || null, flee: opts.onFlee || null }
    pushLog(`【${duel.enemy.realmName} · ${duel.enemy.name}】拦在身前，斗法一触即发。`, 'sys')
    pushLog(`场地【${f.name}】· ${f.desc}`, 'sys')
  }

  function closeDuel() {
    duel.open = false
    duel.sub = ''
    duel.over = false
  }

  /* ==================== 状态工具 ==================== */
  function activeSpd() {
    const a = active()
    return a.st.slow > 0 ? a.spd * CFG.slowCut : a.spd
  }

  function enemySpd() {
    const e = duel.enemy
    return e.st.slow > 0 ? e.spd * CFG.slowCut : e.spd
  }

  function costOf(sk) {
    const a = active()
    return sk.cost + (a.st.suppress > 0 ? 2 : 0)
  }

  function canUse(sk) {
    const a = active()
    if (a.st.seal > 0 && costOf(sk) >= 4) return false
    if (a.st.bind > 0 && sk.type === '攻伐') return false
    return duel.energy >= costOf(sk)
  }

  function hasBench() {
    return duel.members.some((m, i) => i !== duel.active && m.alive)
  }

  /** 状态展示（模板用） */
  function stChips(side) {
    const st = side.st || {}
    const out = {}
    for (const k of Object.keys(ST_NAME)) {
      if (k === 'shield') continue
      if (st[k] > 0) out[k] = `${ST_NAME[k]}${st[k] > 1 ? ' ' + st[k] + '回合' : ''}`
    }
    return out
  }

  function hpPct(side) {
    if (!side || !side.maxHp) return 0
    return Math.max(0, Math.round((side.hp / side.maxHp) * 100))
  }

  /* ==================== 伤害结算 ==================== */
  function hit(target, dmg) {
    let rest = dmg
    if (target.shield > 0) {
      const absorbed = Math.min(target.shield, rest)
      target.shield -= absorbed
      rest -= absorbed
      if (absorbed > 0) pushLog(`残念护盾抵挡 ${absorbed} 点伤害`, 'sys')
    }
    target.hp = Math.max(0, target.hp - rest)
    return rest
  }

  /** 我方伤害计算 */
  function calcPlayerDamage(sk) {
    const a = active()
    const e = duel.enemy
    let atkVal = a.atk
    if (a.st.confuse > 0) atkVal *= CFG.confuseCut
    // 极境神识：同境界对战伤害提升
    if (e.realmIdx === selfIdx.value) atkVal *= CFG.sameRealmAmp
    let dmg = Math.max(1, atkVal * sk.mul - e.def * CFG.defFactor)
    const em = elemMul(sk.elem, e.elem)
    dmg *= em
    if (e.st.armor > 0) dmg *= CFG.armorAmp
    if (a.st.amp > 0) dmg *= 1.25
    let crit = false
    if (sk.canCrit && Math.random() * 100 < a.crit) {
      crit = true
      dmg *= CFG.critMul
    }
    return { dmg: Math.max(1, Math.round(dmg)), crit, em }
  }

  /** 敌方伤害计算 */
  function calcEnemyDamage(sk) {
    const a = active()
    const e = duel.enemy
    let atkVal = e.atk
    if (e.st.confuse > 0) atkVal *= CFG.confuseCut
    let dmg = Math.max(1, atkVal * sk.mul - a.def * CFG.defFactor)
    const em = elemMul(e.elem, '人')
    dmg *= em
    if (a.st.armor > 0) dmg *= CFG.armorAmp
    if (e.st.amp > 0) dmg *= 1.25
    let crit = false
    if (Math.random() * 100 < e.crit) {
      crit = true
      dmg *= CFG.critMul
    }
    return { dmg: Math.max(1, Math.round(dmg)), crit }
  }

  function addSt(side, key, turns) {
    if (!key || !turns) return
    side.st[key] = Math.max(Number(side.st[key]) || 0, turns)
  }

  /* ==================== 我方出手 ==================== */
  function usePlayerSkill(sk) {
    const a = active()
    const e = duel.enemy
    duel.energy = Math.max(0, duel.energy - costOf(sk))
    pushLog(`你 · ${sk.text}`)

    if (sk.type === '守御') {
      const f = DUEL_FIELDS[duel.field] || DUEL_FIELDS.void
      const mul = f.shieldMul || CFG.shieldBase
      let shield = Math.round(a.def * mul)
      if (a.st.confuse > 0) shield = Math.round(shield * 0.85)
      a.shield += shield
      pushLog(`护盾凝成 · 抵挡 ${shield} 点伤害`, 'good')
      return
    }

    if (sk.type === '控制') {
      const f = DUEL_FIELDS[duel.field] || DUEL_FIELDS.void
      if (f.ctrlMiss && Math.random() < f.ctrlMiss) {
        pushLog('虚空流速紊乱，定身之力被冲散，此术落空！', 'bad')
      } else {
        addSt(e, 'bind', 2)
        pushLog('敌手身躯与仙力凝固，下一回合难以施展攻伐神通。', 'good')
      }
      return
    }

    if (sk.type === '持续') {
      const { dmg, crit, em } = calcPlayerDamage(sk)
      const real = hit(e, dmg)
      pushLog(
        `呼风卷过，${crit ? '暴击！' : ''}造成 ${real} 点伤害` + (em > 1 ? '（属性克制）' : em < 1 ? '（被抵抗）' : ''),
        'good'
      )
      e.st.dot = Math.max(e.st.dot, sk.turns || 2)
      e.st.dotVal = Math.round(a.atk * sk.mul)
      pushLog(`狂风盘踞敌身，将连续 ${sk.turns || 2} 回合侵蚀气血。`, 'good')
      return
    }

    // 攻伐神通
    const { dmg, crit, em } = calcPlayerDamage(sk)
    const real = hit(e, dmg)
    pushLog(
      `${sk.name}轰落，${crit ? '暴击！' : ''}造成 ${real} 点伤害` + (em > 1 ? '（属性克制 · 阴类受创）' : em < 1 ? '（被抵抗）' : ''),
      'good'
    )
  }

  /* ==================== 敌方出手 ==================== */
  function pickEnemySkill() {
    const e = duel.enemy
    if (!e || !e.maxHp) return ENEMY_SKILLS[0]
    const pool = ENEMY_SKILLS.filter((s) => s.cost <= (e.energy == null ? 10 : e.energy))
    if (!pool.length) {
      return { key: 'wait', name: '凝息', type: 'wait', cost: 0, prio: 0, mul: 0, text: '敌手凝息吐纳，暂缓攻势。' }
    }
    const hpRate = e.hp / e.maxHp
    const weights = pool.map((s) => {
      if (s.type === 'shield') return hpRate < 0.45 && e.shield <= 0 ? 7 : 1
      if (s.key === 'jimie') return 4.2
      if (s.key === 'yiling') return 2.6
      if (s.key === 'shiling') return actHpRate() > 0.5 ? 2.2 : 1.2
      return 2.8
    })
    const total = weights.reduce((x, y) => x + y, 0)
    let r = Math.random() * total
    for (let i = 0; i < pool.length; i++) {
      r -= weights[i]
      if (r <= 0) return pool[i]
    }
    return pool[pool.length - 1]
  }

  function actHpRate() {
    const a = active()
    return a.maxHp ? a.hp / a.maxHp : 1
  }

  function enemyTurn(sk) {
    const a = active()
    const e = duel.enemy
    if (!sk) sk = pickEnemySkill()
    e.energy = Math.max(0, (e.energy == null ? 10 : e.energy) - (sk.cost || 0))

    // 定身：无法施展攻伐神通
    if (e.st.bind > 0 && sk.type === 'atk') {
      e.st.bind = 0
      pushLog('敌手被定身之力所缚，攻伐神通生生散于虚空。', 'good')
      return
    }
    if (e.st.seal > 0 && (sk.cost || 0) >= 4) {
      pushLog('敌手经脉不畅，强术未能成形。', 'good')
      return
    }

    pushLog(`${e.name} · ${sk.text}`, 'bad')

    if (sk.type === 'shield') {
      const shield = Math.round(e.def * (sk.mul || 1.5))
      e.shield += shield
      pushLog(`敌手残念化盾 · 抵挡 ${shield} 点伤害`, 'bad')
      return
    }
    if (sk.type === 'wait') return

    const { dmg, crit } = calcEnemyDamage(sk)
    a.shield = a.shield || 0
    let rest = dmg
    if (a.shield > 0) {
      const absorbed = Math.min(a.shield, rest)
      a.shield -= absorbed
      rest -= absorbed
      if (absorbed > 0) pushLog(`护盾抵挡 ${absorbed} 点伤害`, 'sys')
    }
    a.hp = Math.max(0, a.hp - rest)
    pushLog(`你受到 ${rest} 点伤害` + (crit ? '（暴击！）' : ''), 'bad')

    if (sk.debuff) {
      // 梦道术：被控制时概率挣脱，反给敌人附加幻惑
      const isCtrl = ['seal', 'confuse', 'bind', 'suppress'].includes(sk.debuff.key)
      if (isCtrl && Math.random() < 0.35) {
        addSt(e, 'confuse', 2)
        pushLog('梦道术自行挣脱！反将一缕幻惑种入敌手识海。', 'good')
      } else if (sk.debuff.key === 'dot') {
        addSt(a, 'dot', sk.debuff.turns)
        a.st.dotVal = Math.round(e.atk * (sk.debuff.val || 0.5))
        pushLog(`噬灵之力盘踞体内，将持续 ${sk.debuff.turns} 回合侵蚀气血。`, 'bad')
      } else {
        addSt(a, sk.debuff.key, sk.debuff.turns)
        pushLog(`你被附加【${ST_NAME[sk.debuff.key]}】${sk.debuff.turns} 回合。`, 'bad')
      }
    }
  }

  /* ==================== 阵亡 / 轮换 ==================== */
  function handleDeath() {
    const a = active()
    if (a.hp > 0 || !a.alive) return false
    a.alive = false
    a.hp = 0
    duel.magic = Math.max(0, duel.magic - 1)
    pushLog(`${a.name}气血耗尽，倒地不起 · 魔力 -1（余 ${duel.magic}）`, 'bad')
    if (duel.magic <= 0) {
      finish('lose')
      return true
    }
    const next = duel.members.findIndex((m) => m.alive)
    if (next < 0) {
      finish('lose')
      return true
    }
    duel.active = next
    entryPassive(duel.members[next])
    return false
  }

  function entryPassive(m) {
    pushLog(`${m.name}接替出战！`, 'sys')
    if (m.entry === 'energy') {
      duel.energy = Math.min(duel.maxEnergy, duel.energy + 2)
      pushLog('登场被动 · 分身归位，斗法能量 +2', 'good')
    } else if (m.entry === 'shield') {
      const shield = Math.round(m.def * 1.5)
      m.shield += shield
      pushLog(`登场被动 · 古神残躯为盾，护盾 +${shield}`, 'good')
    }
  }

  function checkEnd() {
    if (duel.over) return true
    if (duel.enemy.hp <= 0) {
      finish('win')
      return true
    }
    return handleDeath()
  }

  /* ==================== 回合收束 ==================== */
  function afterRound() {
    const a = active()
    const e = duel.enemy

    // 噬灵（回合结束扣血）
    if (e.st.dot > 0) {
      const d = Math.max(1, e.st.dotVal || 1)
      e.hp = Math.max(0, e.hp - d)
      pushLog(`狂风仍在侵蚀，${e.name}气血 -${d}`, 'good')
      e.st.dot -= 1
      if (e.st.dot <= 0) e.st.dotVal = 0
    }
    if (a.st.dot > 0) {
      const d = Math.max(1, a.st.dotVal || 1)
      let rest = d
      if (a.shield > 0) {
        const absorbed = Math.min(a.shield, rest)
        a.shield -= absorbed
        rest -= absorbed
      }
      a.hp = Math.max(0, a.hp - rest)
      pushLog(`噬灵侵蚀气血 -${rest}`, 'bad')
      a.st.dot -= 1
      if (a.st.dot <= 0) a.st.dotVal = 0
    }

    // 状态回合数递减
    for (const k of ['amp', 'slow', 'armor', 'seal', 'confuse', 'suppress', 'bind']) {
      if (a.st[k] > 0) a.st[k] -= 1
    }
    for (const k of ['amp', 'slow', 'armor', 'seal', 'confuse', 'suppress', 'bind']) {
      if (e.st[k] > 0) e.st[k] -= 1
    }

    // 能量自然回复
    duel.energy = Math.min(duel.maxEnergy, duel.energy + CFG.regen)
    e.energy = Math.min(CFG.maxEnergy, (e.energy == null ? 0 : e.energy) + CFG.regen)
    duel.round += 1
    duel.enemyNext = pickEnemySkill()

    if (checkEnd()) return
    duel.busy = false
  }

  /* ==================== 结算 ==================== */
  function finish(result) {
    if (duel.over) return
    duel.over = true
    duel.busy = true
    duel.result = result
    if (result === 'win') {
      duel.resultText = '敌手气血压尽，斗法得胜。'
      pushLog('敌手气血压尽，斗法得胜！', 'good')
    } else if (result === 'lose') {
      duel.resultText = '魔力耗尽，此战告负。已拾取的资源不会丢失。'
      pushLog('魔力耗尽，此战告负。', 'bad')
    } else {
      duel.resultText = '你借着最后一线空隙脱身而去。'
      pushLog('你借着最后一线空隙脱身而去。', 'sys')
    }
    const cb = result === 'win' ? cbs.win : result === 'lose' ? cbs.lose : cbs.flee
    if (typeof cb === 'function') setTimeout(() => { try { cb() } catch (err) { console.error(err) } }, 0)
  }

  /* ==================== 对外操作 ==================== */
  /** 释放神通 */
  function duelAct(key) {
    if (duel.busy || duel.over) return
    const sk = DUEL_SKILLS.find((s) => s.key === key)
    if (!sk) return
    if (!canUse(sk)) {
      pushLog('斗法能量不足或经脉受制，此神通暂不可用。', 'sys')
      return
    }
    duel.sub = ''
    const enemySk = duel.enemyNext || pickEnemySkill()
    const pPrio = sk.prio
    const ePrio = enemySk.prio || 0
    let playerFirst
    if (pPrio !== ePrio) playerFirst = pPrio > ePrio
    else if (activeSpd() !== enemySpd()) playerFirst = activeSpd() > enemySpd()
    else playerFirst = Math.random() < 0.5

    pushLog(`—— 第 ${duel.round} 回合 ——`, 'sys')
    const beforeId = active().id

    if (playerFirst) {
      usePlayerSkill(sk)
      if (checkEnd()) return
      enemyTurn(enemySk)
      if (checkEnd()) return
      if (active().id !== beforeId) pushLog('仓促轮换，未能再行出手。', 'sys')
    } else {
      enemyTurn(enemySk)
      if (checkEnd()) return
      if (active().id !== beforeId) {
        pushLog('你刚接替上场，尚未来得及出手。', 'sys')
      } else {
        usePlayerSkill(sk)
        if (checkEnd()) return
      }
    }
    afterRound()
  }

  /** 凝神调息：本回合不攻击，回复斗法能量 */
  function duelMeditate() {
    if (duel.busy || duel.over) return
    duel.sub = ''
    const enemySk = duel.enemyNext || pickEnemySkill()
    pushLog(`—— 第 ${duel.round} 回合 ——`, 'sys')
    pushLog('你凝神调息，收束一身灵力。', 'sys')
    duel.energy = Math.min(duel.maxEnergy, duel.energy + CFG.meditateGain)
    pushLog(`斗法能量 +${CFG.meditateGain}`, 'good')
    const beforeId = active().id
    enemyTurn(enemySk)
    if (checkEnd()) return
    if (active().id !== beforeId) pushLog('轮换仓促，气息未稳。', 'sys')
    afterRound()
  }

  /** 轮换修士 */
  function duelSwitch(idx) {
    if (duel.busy || duel.over) return
    const m = duel.members[idx]
    if (!m || !m.alive || idx === duel.active) return
    duel.sub = ''
    const enemySk = duel.enemyNext || pickEnemySkill()
    pushLog(`—— 第 ${duel.round} 回合 ——`, 'sys')
    duel.active = idx
    entryPassive(m)
    enemyTurn(enemySk)
    if (checkEnd()) return
    afterRound()
  }

  /** 战斗内服用丹药：回气血、清负面 */
  function duelPill(id) {
    if (duel.busy || duel.over) return
    const p = cave.void.bagPills.find((x) => x.id === id)
    if (!p || p.count <= 0) return
    const a = active()
    const g = Math.max(1, Number(p.gradeIdx) + 1)
    const mul = qualityInfo(p.quality).mul
    const heal = Math.round((60 + g * 55) * mul)
    p.count -= 1
    if (p.count <= 0) cave.void.bagPills = cave.void.bagPills.filter((x) => x.id !== id)
    persistCave()

    duel.sub = ''
    const enemySk = duel.enemyNext || pickEnemySkill()
    pushLog(`—— 第 ${duel.round} 回合 ——`, 'sys')
    const real = Math.min(heal, a.maxHp - a.hp)
    a.hp += real
    pushLog(`你服下${p.grade || ''}${p.name}，气血 +${real}`, 'good')

    // 品级越高，可清除的负面状态越多
    const clearN = g >= 6 ? 9 : g >= 3 ? 1 : 0
    let cleared = 0
    for (const k of ['dot', 'slow', 'armor', 'seal', 'confuse', 'suppress']) {
      if (cleared >= clearN) break
      if (a.st[k] > 0) {
        a.st[k] = 0
        cleared += 1
        pushLog(`丹力化开，【${ST_NAME[k]}】解除`, 'good')
      }
    }

    const beforeId = active().id
    enemyTurn(enemySk)
    if (checkEnd()) return
    if (active().id !== beforeId) pushLog('丹力未尽，人已换阵。', 'sys')
    afterRound()
  }

  /** 尝试遁走 */
  function duelFlee() {
    if (duel.busy || duel.over) return
    const kd = ENEMY_KINDS[duel.enemy.kind] || ENEMY_KINDS.xiushi
    let rate = kd.flee
    // 身法压制更容易脱身
    rate += Math.min(0.18, Math.max(-0.15, (activeSpd() - enemySpd()) * 0.008))
    rate = Math.max(0.08, Math.min(0.85, rate))
    duel.sub = ''
    pushLog('你寻隙而走……', 'sys')
    if (Math.random() < rate) {
      pushLog('遁光一闪，你成功脱离战圈。', 'good')
      finish('flee')
      return
    }
    pushLog('对方紧追不舍，遁走失败！', 'bad')
    const enemySk = duel.enemyNext || pickEnemySkill()
    enemyTurn(enemySk)
    if (checkEnd()) return
    afterRound()
  }

  return {
    duel,
    playerStats,
    selfIdx,
    openDuel,
    closeDuel,
    duelAct,
    duelMeditate,
    duelSwitch,
    duelPill,
    duelFlee,
    duelCan: canUse,
    duelHasBench: hasBench,
    duelHpPct: hpPct,
    duelStChips: stChips,
    duelSkills: DUEL_SKILLS
  }
}
