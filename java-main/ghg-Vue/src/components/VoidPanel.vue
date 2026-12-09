<template>
  <section class="vd">
    <!-- ================= 头部：返回 + 标题 ================= -->
    <div class="vd-head">
      <button class="vd-back" @click="emit('back')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <path d="M15 5 8 12l7 7" />
        </svg>
        返回仙门
      </button>
      <div class="vd-title">
        <h2>探险 · 域外虚空漫游</h2>
        <p>星海漂泊 · 遇人遇妖遇机缘</p>
      </div>
    </div>

    <!-- ================= 主体 ================= -->
    <div class="vd-body">
      <!-- ---------- 左：状态 / 背包 / 工坊 ---------- -->
      <div class="vd-side">
        <!-- 修行状态 -->
        <div class="vd-panel">
          <div class="vp-head"><h3>行者之身</h3><span>修为与主页同本账</span></div>
          <div class="stat-grid">
            <div class="sg-item">
              <span class="sg-label">自身境界</span>
              <span class="sg-val gold">{{ selfRealmText }}</span>
              <span class="sg-sub">境序 {{ selfIdx }} / {{ REALM_COUNT }}</span>
            </div>
            <div class="sg-item">
              <span class="sg-label">修为</span>
              <span class="sg-val">{{ cave.exp }}</span>
              <span class="sg-sub">随漫游实时增减</span>
            </div>
            <div class="sg-item">
              <span class="sg-label">道心</span>
              <span class="sg-val cyan">{{ cave.void.daoxin }}</span>
              <span class="sg-sub">虚空自成一档</span>
            </div>
            <div class="sg-item">
              <span class="sg-label">战力</span>
              <span class="sg-val">{{ cave.void.zhanli }}</span>
              <span class="sg-sub">虚空自成一档</span>
            </div>
            <div class="sg-item">
              <span class="sg-label">灵魂境界</span>
              <span class="sg-val violet">{{ soulRealm.name }}</span>
              <span class="sg-sub">最高可炼 · {{ soulRealm.note }}</span>
            </div>
            <div class="sg-item">
              <span class="sg-label">灵魂力</span>
              <span class="sg-val violet">{{ cave.void.soulPower }} / {{ soulPowerMax() }}</span>
              <span class="sg-sub">开鼎控火之本</span>
            </div>
          </div>
          <div class="lingyun-row">
            <span class="lr-label">虚空灵蕴</span>
            <div class="lr-bar"><i :style="{ width: lingyunPct + '%' }"></i></div>
            <span class="lr-val">{{ cave.void.lingyun }} / {{ VOID_MAX }}</span>
          </div>
          <div class="soul-row">
            <span class="sr-label">灵魂力</span>
            <div class="sr-bar"><i :style="{ width: soulPct + '%' }"></i></div>
            <span class="sr-val">{{ cave.void.soulPower }} / {{ soulPowerMax() }}</span>
          </div>
          <div class="soul-row insight">
            <span class="sr-label">灵魂经验</span>
            <div class="sr-bar"><i :style="{ width: soulExpPct + '%' }"></i></div>
            <span class="sr-val">
              {{ cave.void.soulExp }}<template v-if="nextSoulRealm"> / {{ soulRealm.needExp }}</template><template v-else> · 圆满</template>
            </span>
          </div>
          <p v-if="soulHurt" class="soul-hurt">⚠ 神魂受损 · 灵魂力获取减半 · 余 {{ soulHurtSec }} 秒</p>
          <p class="lr-tip">虚空灵蕴独立成档 · 每一息漂泊自复（约每分钟 +{{ REGEN_PER_MIN }}）</p>
          <p class="soul-tip">
            炼丹 / 域外机缘涨灵魂经验；经验满 + 突破材料 + 瓶颈试炼方可升境。凝神养魂只回魂力，不跳境界。
          </p>
        </div>

        <!-- 背包 -->
        <div class="vd-panel">
          <div class="vp-head"><h3>星海行囊</h3><span>虚空所得尽存于此</span></div>
          <div class="bag-grid">
            <div class="bag-item" :class="{ none: !cave.void.herb }">
              <span class="bi-ico">❀</span>
              <span class="bi-name">虚空灵草</span>
              <span class="bi-val">{{ cave.void.herb }}</span>
              <span class="bi-use">炼丹材料</span>
            </div>
            <div class="bag-item" :class="{ none: !cave.void.stone }">
              <span class="bi-ico">⛏</span>
              <span class="bi-name">星陨矿石</span>
              <span class="bi-val">{{ cave.void.stone }}</span>
              <span class="bi-use">铸器材料</span>
            </div>
            <div class="bag-item" :class="{ none: !cave.void.yujianSui }">
              <span class="bi-ico">🕮</span>
              <span class="bi-name">玉简碎片</span>
              <span class="bi-val">{{ cave.void.yujianSui }}</span>
              <span class="bi-use">道纹所刻</span>
            </div>
            <div class="bag-item" :class="{ none: !cave.void.benyuanSui }">
              <span class="bi-ico">✧</span>
              <span class="bi-name">本源碎片</span>
              <span class="bi-val">{{ cave.void.benyuanSui }}</span>
              <span class="bi-use">空涅以上方现</span>
            </div>
            <div class="bag-item" :class="{ none: !cave.void.tatianSui }">
              <span class="bi-ico">⑄</span>
              <span class="bi-name">踏天道痕碎片</span>
              <span class="bi-val">{{ cave.void.tatianSui }}</span>
              <span class="bi-use">踏天传说所遗</span>
            </div>
          </div>
        </div>

        <!-- 丹药 · 兵器囊（自用：服用 / 装备；出售去坊市） -->
        <div class="vd-panel">
          <div class="vp-head">
            <h3>丹药 · 兵器囊</h3>
            <span>自用增益 · 出售在坊市</span>
          </div>
          <div class="bag-tabs">
            <button
              class="bag-tab"
              :class="{ on: bagTab === 'pill' }"
              @click="bagTab = 'pill'"
            >丹药 <em>{{ cave.void.bagPills.reduce((n, p) => n + p.count, 0) }}</em></button>
            <button
              class="bag-tab"
              :class="{ on: bagTab === 'weapon' }"
              @click="bagTab = 'weapon'"
            >兵器 <em>{{ cave.void.bagWeapons.reduce((n, w) => n + w.count, 0) }}</em></button>
          </div>

          <!-- 丹药列表 -->
          <div v-if="bagTab === 'pill'" class="bag-inner">
            <div v-if="!cave.void.bagPills.length" class="bag-empty">囊中无丹 · 丹炉炼制可得</div>
            <div v-else class="bag-line" v-for="p in cave.void.bagPills" :key="p.id">
              <span class="bl-badge" :style="{ color: qualityInfo(p.quality).color, borderColor: qualityInfo(p.quality).color }">
                {{ qualityInfo(p.quality).name }}
              </span>
              <div class="bl-info">
                <span class="bl-name">{{ p.grade }}{{ p.name }} <i>×{{ p.count }}</i></span>
                <span class="bl-sub">售价 ◈{{ pillSellPrice(p.gradeIdx, p.quality) }} / 枚</span>
              </div>
              <button class="bl-btn" @click="bagUsePill(p)">服用</button>
            </div>
          </div>

          <!-- 兵器列表 -->
          <div v-else class="bag-inner">
            <div v-if="!cave.void.bagWeapons.length" class="bag-empty">囊中无兵 · 锻台铸器可得</div>
            <div v-else class="bag-line" v-for="w in cave.void.bagWeapons" :key="w.id">
              <span class="bl-badge" :style="{ color: qualityInfo(w.quality).color, borderColor: qualityInfo(w.quality).color }">
                {{ qualityInfo(w.quality).name }}
              </span>
              <div class="bl-info">
                <span class="bl-name">{{ weaponTierInfo(w.tier).name }}·{{ w.name }} <i>×{{ w.count }}</i></span>
                <span class="bl-sub">战力 +{{ w.power }} · 售价 ◈{{ weaponSellPrice(w.tier, w.quality) }}</span>
              </div>
              <button
                v-if="!w.equipped"
                class="bl-btn"
                @click="bagEquip(w)"
              >装备</button>
              <button v-else class="bl-btn off" @click="bagUnequip">卸下</button>
            </div>
          </div>
          <p class="bag-tip">服用丹药或装备兵器可自用增益；换灵石请至「坊市 · 出售」页签。</p>
        </div>

        <!-- 养魂 / 突破材料 -->
        <div class="vd-panel">
          <div class="vp-head"><h3>养魂灵材</h3><span>突破灵魂境界所需</span></div>
          <div class="mat-grid">
            <div
              v-for="m in SOUL_MATS"
              :key="m.key"
              class="mat-item"
              :class="{ none: !soulMatCount(m.key) }"
              :title="m.use"
            >
              <span class="mi-ico">{{ m.ico }}</span>
              <span class="mi-name">{{ m.name }}</span>
              <span class="mi-val">{{ soulMatCount(m.key) }}</span>
            </div>
          </div>
          <p class="mat-tip">域外养魂机缘可获 · 经验满 + 材料齐后于工坊冲击瓶颈试炼</p>
        </div>

        <!-- 工坊 -->
        <div class="vd-panel">
          <div class="vp-head"><h3>虚空工坊</h3><span>丹道 {{ cave.void.danExp }} · 铸器 {{ cave.void.forgeExp }}</span></div>
          <div class="work-grid">
            <button class="work-btn" @click="openAlch">
              <span class="wb-name">丹炉炼丹</span>
              <span class="wb-cost">九品丹方 · 熟练度解锁</span>
              <span class="wb-gain">成丹入囊 · 可服用可出售</span>
            </button>
            <button class="work-btn" :disabled="cave.void.stone < FORGE_COST" @click="craftForge">
              <span class="wb-name">锻台铸器</span>
              <span class="wb-cost">消耗星陨矿石 ×{{ FORGE_COST }}</span>
              <span class="wb-gain">成器入囊 · 可装备可出售</span>
            </button>
            <button class="work-btn soul" :disabled="cave.void.lingyun < MEDITATE_COST" @click="doMeditate">
              <span class="wb-name">凝神养魂</span>
              <span class="wb-cost">耗虚空灵蕴 ×{{ MEDITATE_COST }}</span>
              <span class="wb-gain">静心敛神 · 缓慢回魂力</span>
            </button>
            <button class="work-btn break" :disabled="!breakCheck.can" @click="doBreakthrough">
              <span class="wb-name">灵魂突破</span>
              <span class="wb-cost">{{ breakCheck.reason || (soulRealm.break ? soulRealm.break.trial : '已臻帝境') }}</span>
              <span class="wb-gain">经验满 + 材料齐 · 冲击{{ nextSoulRealm ? nextSoulRealm.name : '更高的灵魂境界' }}</span>
            </button>
          </div>
          <p class="work-tip">火候与熔炼皆有成败 · 失败则材料尽数损毁</p>
        </div>
      </div>

      <!-- ---------- 右：域外前行 ---------- -->
      <div class="vd-main">
        <div class="vd-panel roam-panel">
          <div class="vp-head"><h3>域外虚空</h3><span>每行一步 30 灵蕴</span></div>
          <p class="roam-desc">
            虚空无岸，星海无涯。此间漂泊，遇修士可论道，遇妖兽可搏杀，遇灵泉星矿可采撷；
            境界碾压则材料翻倍，境界悬殊则强战重创。
          </p>

          <!-- 气息提示：杀伐渐重 / 守心悟道 -->
          <p v-if="auraHint" class="aura-hint" :class="{ kill: auraKill }">{{ auraHint }}</p>

          <button class="roam-btn" @click="roam">域外前行 · 消耗虚空灵蕴 {{ ROAM_COST }}</button>
          <p class="roam-tip">
            眼前星海寂静 · 境序 {{ selfIdx }}（{{ selfRealmText }}）· 传说级存在「踏天境」极少现身
          </p>
        </div>
      </div>
    </div>

    <!-- ================= 遭遇弹窗（修士 / 妖兽 / 资源 · 三择其一） ================= -->
    <transition name="fade">
      <div v-if="enc.open" class="vd-mask" @click.self="closeEnc">
        <div class="vd-modal ev-modal">
          <p class="enc-tag">【{{ enc.kindName }}】</p>
          <p class="enc-title">{{ enc.metName }}</p>
          <p v-if="enc.enemy > 0" class="enc-realm">
            其境序 {{ enc.enemy }} · {{ enemyRealmText(enc.enemy) }}
            <template v-if="selfIdx >= enc.enemy + 2">
              <br /><b class="tag-crush">境界碾压 · 材料翻倍</b>
            </template>
            <template v-else-if="selfIdx < enc.enemy">
              <br /><b class="tag-risk">境界差距悬殊 · 强战重创</b>
            </template>
          </p>
          <p class="enc-text">{{ enc.text }}</p>
          <div class="enc-opts">
            <button
              v-for="(o, i) in enc.options"
              :key="i"
              class="enc-btn"
              @click="chooseOption(i)"
            >
              {{ o.label }}
            </button>
            <button class="enc-btn leave" @click="closeEnc">收束心神 · 离去</button>
          </div>
        </div>
      </div>
    </transition>

    <!-- ================= 结果弹窗 ================= -->
    <transition name="fade">
      <div v-if="res.open" class="vd-mask" @click.self="closeRes">
        <div class="vd-modal">
          <p class="res-tag">{{ res.tag }}</p>
          <p class="res-text">{{ res.text }}</p>
          <p v-if="res.parts.length" class="res-parts">
            <span v-for="(p, i) in res.parts" :key="i" class="res-part" :class="{ bad: p.bad }">
              {{ p.text }}
            </span>
          </p>
          <p v-if="res.hint" class="res-hint">{{ res.hint }}</p>
          <p v-if="res.extra" class="res-extra">{{ res.extra }}</p>
          <button class="res-btn" @click="closeRes">领 悟</button>
        </div>
      </div>
    </transition>

    <!-- ================= 丹炉弹窗（九品炼丹） ================= -->
    <transition name="fade">
      <div v-if="alch.open" class="vd-mask" @click.self="closeAlch">
        <div class="vd-modal alch-modal">
          <div class="alch-head">
            <p class="enc-tag">【丹炉 · 丹道十品】</p>
            <p class="alch-exp">
              丹道熟练度 <b>{{ cave.void.danExp }}</b> · 灵魂境界 <b class="violet">{{ soulRealm.name }}</b> · 灵魂力 <b class="violet">{{ cave.void.soulPower }}/{{ soulPowerMax() }}</b>
            </p>
            <p class="alch-soul-tip">灵魂境界决定炼丹上限 · 凡境一至七品 / 灵境八品赋灵 / 天境九品 / 帝境帝品</p>
            <label class="uplift-toggle" :class="{ on: uplift }">
              <input type="checkbox" v-model="uplift" />
              <span class="ut-box">✦</span>
              <span class="ut-text">升灵：额外耗大量灵魂力，品相提升；灵魂不足则炸鼎，材料尽毁</span>
            </label>
          </div>
          <div class="alch-list">
            <div
              v-for="p in PILLS"
              :key="p.grade"
              class="alch-row"
              :class="{ locked: !pillUnlocked(p) || !pillSoulUnlocked(p), poor: pillUsable(p) && (!pillAfford(p) || !pillSoulAfford(p)) }"
            >
              <div class="ar-line1">
                <span class="ar-grade">{{ p.grade }}</span>
                <span class="ar-name">{{ p.name }}</span>
                <span class="ar-rate">成丹 {{ Math.round(p.rate * 100) }}%</span>
              </div>
              <div class="ar-line2">
                <span>需熟练 {{ p.needExp }}</span>
                <span>需灵魂 {{ SOUL_REALMS[p.needSoul].name }}</span>
                <span>耗 {{ costText(p) }}</span>
              </div>
              <div class="ar-line3">
                <span v-if="!pillSoulUnlocked(p)" class="ar-lock">灵魂未至{{ SOUL_REALMS[p.needSoul].name }} · 不可开鼎</span>
                <span v-else-if="!pillUnlocked(p)" class="ar-lock">丹道未精 · 需熟练度 {{ p.needExp }}</span>
                <span v-else-if="!pillSoulAfford(p)" class="ar-lock weak">【灵魂力不足，难以控火，无法开鼎炼丹】</span>
                <button v-else class="ar-btn" :disabled="!pillAfford(p)" @click="refine(p)">
                  {{ pillAfford(p) ? (uplift ? '升灵起火 · 炼丹' : '起火炼丹') : '材料不足' }}
                </button>
              </div>
            </div>
          </div>
          <p class="alch-tip">成丹有普通 / 小成 / 大成之分 · 八品起需灵境，可赋灵引丹雷 · 升灵有炸鼎风险 · 失败则材料尽损</p>
          <button class="res-btn" @click="closeAlch">收 炉</button>
        </div>
      </div>
    </transition>

    <!-- 气泡提示 -->
    <div class="vd-toast" :class="{ show: toastShow }">{{ toastMsg }}</div>
  </section>
</template>

<script setup>
import { ref, computed, reactive, onMounted, onBeforeUnmount } from 'vue'
import {
  cave,
  realm,
  realmTable,
  REALM_COUNT,
  VOID_MAX,
  SOUL_REALMS,
  SOUL_MATS,
  MEDITATE_COST,
  soulRealmInfo,
  soulPowerMax,
  isSoulHurt,
  soulHurtLeft,
  soulMatCount,
  gainSoul,
  addSoulMat,
  meditate,
  trySoulBreakthrough,
  soulBreakCheck,
  hurtSoul,
  persistCave,
  addVoidExp,
  QUALITIES,
  WEAPON_TIERS,
  addPillToBag,
  addWeaponToBag,
  pillSellPrice,
  weaponSellPrice,
  qualityInfo,
  weaponTierInfo,
  usePill,
  equipWeapon,
  unequipWeapon
} from '../composables/useCave.js'

const emit = defineEmits(['back', 'toast'])

/* ==================== 常量 ==================== */
/** 域外前行：每次消耗虚空灵蕴 */
const ROAM_COST = 30
/** 灵蕴回复：每分钟 */
const REGEN_PER_MIN = 5
/** 锻台：每次消耗星陨矿石 */
const FORGE_COST = 3
/** 锻台成功：战力所得 */
const FORGE_POWER = 20
/** 锻台成功率（丹炉已改用九品配方各自的成丹率） */
const CRAFT_RATE = 0.7
/** 踏天境（17）：传说级存在，极少概率刷出 */
const TATIAN_IDX = 17
/** 域外漂泊：有概率汲取一缕灵魂力 */
const ROAM_SOUL_RATE = 0.18
/** 击杀妖兽：有概率获得灵魂力，修为越高所得越丰 */
const KILL_SOUL_RATE = 0.45
/** 每次域外前行撞见养魂机缘的概率 */
const SOUL_CHANCE = 0.28

/* ==================== 丹道九品配方表 ====================
 * needExp 熟练度门槛 / rate 基础成丹率 / cost 材料 / expGain 熟练度奖励
 * common / small / great 三档：修为(exp) + 战力(power) + 文案(text)
 * burst 文案用于炸炉（材料全损、熟练度不涨）
 * 成丹后再掷品相：普通 / 小成 / 大成，概率见 TIER_WEIGHT
 * ========================================================= */
const PILLS = [
  {
    grade: '一品', name: '聚灵丹', needExp: 0, rate: 0.85, expGain: 2,
    needSoul: 0, soulCost: 3, upliftCost: 20,
    cost: { herb: 2 },
    common: { exp: 12, power: 5, text: '丹香清淡，药力缓缓滋养肉身。' },
    small: { exp: 18, power: 8, text: '丹光温润，药力醇厚几分。' },
    great: { exp: 25, power: 12, text: '丹雾袅袅，一丝丹韵入体。' },
    burst: '丹火失控，灵草化为飞灰。'
  },
  {
    grade: '二品', name: '凝元丹', needExp: 20, rate: 0.78, expGain: 3,
    needSoul: 0, soulCost: 4, upliftCost: 22,
    cost: { herb: 3 },
    common: { exp: 22, power: 9, text: '元力流转，滋养经脉。' },
    small: { exp: 32, power: 13, text: '丹带微光，药力绵长。' },
    great: { exp: 45, power: 18, text: '丹香扩散，四周灵气微微汇聚。' },
    burst: '火候失衡，丹材消散。'
  },
  {
    grade: '三品', name: '固元丹', needExp: 50, rate: 0.70, expGain: 5,
    needSoul: 0, soulCost: 6, upliftCost: 25,
    cost: { herb: 4 },
    common: { exp: 35, power: 14, text: '丹光内敛，元气渐固，根基为之扎实。' },
    small: { exp: 50, power: 20, text: '丹纹隐现，元力灌体，周身筋骨齐鸣。' },
    great: { exp: 70, power: 28, text: '丹成乳白，一元之力在经脉中流转不休。' },
    burst: '炉温骤升，丹材尽数焦枯。'
  },
  {
    grade: '四品', name: '紫纹丹', needExp: 90, rate: 0.62, expGain: 7,
    needSoul: 0, soulCost: 8, upliftCost: 28,
    cost: { herb: 5 },
    common: { exp: 50, power: 22, text: '丹身泛紫，药力沉厚，肉身强度骤增。' },
    small: { exp: 75, power: 32, text: '紫纹流转，丹韵入骨，气力大幅攀升。' },
    great: { exp: 100, power: 44, text: '紫纹大盛，丹光冲霄，一股磅礴药力席卷周身。' },
    burst: '丹火反噬，紫纹崩碎，宝材成灰。'
  },
  {
    grade: '五品', name: '青冥丹', needExp: 150, rate: 0.53, expGain: 10,
    needSoul: 0, soulCost: 10, upliftCost: 32,
    cost: { herb: 6 },
    common: { exp: 70, power: 30, text: '丹色青冥，寒气入体，淬炼出一身筋骨。' },
    small: { exp: 100, power: 42, text: '丹泛幽光，青冥之气游走四肢百骸。' },
    great: { exp: 140, power: 58, text: '丹成引动一缕青冥真意，肉身几近脱胎。' },
    burst: '真火失控，青冥丹材瞬息气化。'
  },
  {
    grade: '六品', name: '玄灵丹', needExp: 230, rate: 0.44, expGain: 15,
    needSoul: 0, soulCost: 13, upliftCost: 36,
    cost: { herb: 7, benyuanSui: 1 },
    common: { exp: 95, power: 42, text: '本源入丹，玄灵之气缓缓浸润神魂。' },
    small: { exp: 135, power: 58, text: '丹含本源，玄光流转，修为战力齐涨。' },
    great: { exp: 190, power: 80, text: '玄灵大成，本源之力轰然入体，境界隐隐松动。' },
    burst: '本源暴走，丹炉剧震，灵材尽毁。'
  },
  {
    grade: '七品', name: '化涅丹', needExp: 330, rate: 0.35, expGain: 22,
    needSoul: 0, soulCost: 16, upliftCost: 40,
    cost: { herb: 8, benyuanSui: 2 },
    common: { exp: 130, power: 60, text: '丹蕴涅意，化去旧滞，气血为之一新。' },
    small: { exp: 180, power: 85, text: '涅力流转，洗髓伐骨，战力大幅跃升。' },
    great: { exp: 250, power: 115, text: '丹成涅相，一股造化之力重塑肉身。' },
    burst: '涅槃之火失控，本源碎料连同灵草尽数湮灭。'
  },
  {
    grade: '八品', name: '归虚丹', needExp: 450, rate: 0.25, expGain: 30,
    needSoul: 1, soulCost: 35, upliftCost: 50,
    cost: { herb: 10, benyuanSui: 3 },
    common: { exp: 180, power: 90, text: '丹意归虚，虚实相生，修为陡增。' },
    small: { exp: 260, power: 125, text: '丹霞内敛，虚气萦绕，一身战力几近翻倍。' },
    great: { exp: 360, power: 170, text: '归虚大成，丹出虚空共鸣，实力飞跃。' },
    burst: '虚火焚炉，本源与灵材归于虚无。'
  },
  {
    grade: '九品', name: '踏天圣丹', needExp: 600, rate: 0.12, expGain: 50,
    needSoul: 2, soulCost: 70, upliftCost: 80,
    cost: { herb: 12, benyuanSui: 4, tatianSui: 1 },
    common: { exp: 300, power: 150, text: '丹蕴大道，识海轰鸣。' },
    small: { exp: 420, power: 210, text: '丹霞升腾，道韵萦绕身躯。' },
    great: { exp: 600, power: 300, text: '丹成天地变色，虚空生香，乃是难得的九品大成丹。' },
    burst: '道力狂暴，丹炉震颤，宝材尽散。'
  },
  {
    grade: '帝品', name: '轮回帝丹', needExp: 900, rate: 0.06, expGain: 80,
    needSoul: 3, soulCost: 120, upliftCost: 120,
    cost: { herb: 16, benyuanSui: 6, tatianSui: 3 },
    common: { exp: 450, power: 220, text: '帝丹初成，轮回之力在丹田内凝成一尊虚影。' },
    small: { exp: 650, power: 320, text: '帝威浩荡，丹开一线天，你已能听见轮回的回响。' },
    great: { exp: 900, power: 450, text: '帝品大成，丹出而诸天低垂，一枚丹中藏有一方轮回。' },
    burst: '帝火倒卷，道痕崩碎，所有宝材尽归虚无。'
  }
]

/** 成丹后品相判定权重：普通 65% / 小成 25% / 大成 10% */
const TIER_WEIGHT = [
  { key: 'common', min: 0, max: 0.65 },
  { key: 'small', min: 0.65, max: 0.90 },
  { key: 'great', min: 0.90, max: 1 }
]
/** 品相顺序与名称（升灵在此序列上提升一级；灵丹为赋灵后的大成丹） */
const TIER_ORDER = ['common', 'small', 'great']
const TIER_NAME = { common: '普通', small: '小成', great: '大成', spirit: '灵丹' }

/** 品相 → 物品品质（普通/良品/上品/极品）；灵丹为极品 */
function pillQuality(tier, spirit) {
  if (spirit) return 'best'
  return ({ common: 'common', small: 'good', great: 'fine' })[tier] || 'common'
}

/** 铸器产出武器名（按档位取一组） */
const WEAPON_NAMES = {
  normal: ['铁剑', '青铜刀', '梨花枪', '柳叶匕'],
  fali: ['玄铁重剑', '青锋法剑', '赤炎刀', '寒月枪'],
  lingqi: ['灵霄剑', '万钧锤', '碧落弓', '游龙枪'],
  fabao: ['诛仙剑', '太虚轮', '太极图', '山河鼎']
}
/** 铸器档位：随铸器熟练度提升，高档概率增大 */
function rollWeaponTier() {
  const e = cave.void.forgeExp
  const r = Math.random()
  if (e < 10) return 'normal'
  if (e < 30) return r < 0.7 ? 'normal' : 'fali'
  if (e < 60) return r < 0.25 ? 'normal' : r < 0.75 ? 'fali' : 'lingqi'
  return r < 0.1 ? 'fali' : r < 0.6 ? 'lingqi' : 'fabao'
}
/** 铸器品质：随熟练度略微提升高品质概率 */
function rollQuality() {
  const r = Math.random()
  const bonus = Math.min(0.15, cave.void.forgeExp * 0.002)
  if (r < 0.55 - bonus) return 'common'
  if (r < 0.82 - bonus * 0.3) return 'good'
  if (r < 0.96) return 'fine'
  return 'best'
}

/* ==================== 灵魂境界展示 ==================== */
const soulRealm = computed(() => soulRealmInfo())
const soulPct = computed(() =>
  Math.min(100, Math.round((cave.void.soulPower / soulPowerMax()) * 100))
)
const nextSoulRealm = computed(() => SOUL_REALMS[cave.void.soulRealm + 1] || null)
const soulExpPct = computed(() => {
  const cur = SOUL_REALMS[cave.void.soulRealm]
  if (!cur.needExp) return 100
  return Math.min(100, Math.max(0, Math.round((cave.void.soulExp / cur.needExp) * 100)))
})
const soulHurt = computed(() => isSoulHurt())
const soulHurtSec = computed(() => soulHurtLeft())
const breakCheck = computed(() => soulBreakCheck())

/* ==================== 境界序号 ==================== */
/** 自身境界序号（1～17，沿用主页境界）：按修为取当前境，踏天圆满取末境 */
const selfIdx = computed(() => {
  const i = realmTable.value.findIndex((r) => r.status === 'current')
  return i >= 0 ? i + 1 : REALM_COUNT.value
})

const selfRealmText = computed(() => {
  const r = realm.value
  return `${r.name}${r.suffix}第 ${r.level} ${r.unit}`
})

/** 敌方境界名（1～17） */
function enemyRealmText(idx) {
  // 面板不直接引 realms 表，避免 db 配置差异；此处用主页同源的 realmTable 推名
  const list = realmTable.value
  const r = list[idx - 1]
  return r ? `${r.name}${r.suffix}` : `境序 ${idx}`
}

/* ==================== 遭遇事件池（凝气 → 踏天，凡 17 境） ====================
 * 每境三择：论道（守心）/ 出手（杀伐）/ 离去（或遁走）
 * fx：daoxin 道心 / zhanli 战力 / exp 修为 / herb 灵草 / stone 矿石 /
 *     yujianSui 玉简碎片 / benyuanSui 本源碎片 / tatianSui 踏天道痕碎片
 * fightGap：境界不足则重创的战类选项
 * ============================================================= */
const ENCOUNTERS = [
  {
    xiushi: '虚空漂泊散修', yaoshou: '虚空星虫 · 幽影小妖',
    text: '虚空之中，一名凝气散修独自漂流，见你到来，神色戒备。',
    options: [
      { label: '论道交换', kind: 'dao', text: '二人于星尘间坐而论道，各有所悟。', fx: { daoxin: 3, stone: 1 } },
      { label: '出手拿下', kind: 'fight', text: '一战而下，缴获随身之物。', fx: { zhanli: 8, daoxin: -1, herb: 1, stone: 1 } },
      { label: '拱手离去', kind: 'leave', text: '各不相犯，你拱手作别，没入星海。', fx: {} }
    ]
  },
  {
    xiushi: '虚空独行修士', yaoshou: '虚空幽狼',
    text: '筑基修士踏星而行，孤身穿梭茫茫星海。',
    options: [
      { label: '论道交换', kind: 'dao', text: '互换修行心得，道途各自清明。', fx: { daoxin: 4, stone: 1 } },
      { label: '出手拿下', kind: 'fight', text: '拳脚相加，终将其逼退，有所缴获。', fx: { zhanli: 11, daoxin: -1, herb: 1, stone: 1 } },
      { label: '避让离开', kind: 'leave', text: '井水不犯河水，你悄然避让。', fx: {} }
    ]
  },
  {
    xiushi: '结丹真人', yaoshou: '星渊巨蟒',
    text: '金丹灵光在黑暗虚空流转，此人常年穿梭星海寻机缘。',
    options: [
      { label: '论道交换', kind: 'dao', text: '金丹大道倾囊相授，你听得入神。', fx: { daoxin: 5, stone: 2 } },
      { label: '交手夺宝', kind: 'fight', text: '一场恶战，宝物易主。', fx: { zhanli: 15, daoxin: -2, herb: 2, stone: 2 } },
      { label: '遁走', kind: 'leave', text: '金丹威压不小，你遁光远走，平安脱身。', fx: { exp: -5 } }
    ]
  },
  {
    xiushi: '元婴老祖', yaoshou: '虚空铁甲凶兽',
    text: '元婴蛰伏，他在虚空漂泊漫长岁月，见过无数星陨。',
    options: [
      { label: '结伴论道', kind: 'dao', text: '老祖见多识广，一席话胜读万卷。', fx: { daoxin: 6, stone: 2 } },
      { label: '搏杀争宝', kind: 'fight', text: '元婴之威撼动星尘，胜负终分。', fx: { zhanli: 20, daoxin: -2, herb: 2, stone: 2 } },
      { label: '遁走', kind: 'leave', text: '不敢造次，你急遁而走，甩开追势。', fx: { exp: -8 } }
    ]
  },
  {
    xiushi: '化神大能', yaoshou: '寂灭凶禽',
    text: '他走过化凡，意境铺开，黑暗虚空随之心神起伏。',
    options: [
      { label: '静心论道', kind: 'dao', text: '意境如潮，你静心承接，悟得一二。', fx: { daoxin: 7, stone: 2 } },
      { label: '力战', kind: 'fight', gap: true, text: '化神意境压顶，你全力一搏。', fx: { zhanli: 26, daoxin: -3, herb: 3, stone: 2 } },
      { label: '退避', kind: 'leave', text: '意境之威难撄其锋，你退避三舍，心境反有所得。', fx: { exp: -15, daoxin: 1 } }
    ]
  },
  {
    xiushi: '婴变修士', yaoshou: '太古遗兽',
    text: '仙力荡漾，仙躯强横，在无垠虚空已是一方强者。',
    options: [
      { label: '以道相交', kind: 'dao', text: '仙人之道可望不可即，你记于心中。', fx: { daoxin: 8, stone: 3 } },
      { label: '死战', kind: 'fight', gap: true, text: '生死一线，你拼死相搏。', fx: { zhanli: 32, daoxin: -4, herb: 3, stone: 3 } },
      { label: '远遁', kind: 'leave', text: '仙躯强横，不宜力敌，你远遁千里。', fx: { exp: -20 } }
    ]
  },
  {
    xiushi: '问鼎大能', yaoshou: '星域巨兽',
    text: '问鼎之晶沉浮，元力微微震荡，搅动四周星尘。',
    options: [
      { label: '论道感悟', kind: 'dao', text: '问鼎之论玄奥，你录于玉简。', fx: { daoxin: 10, yujianSui: 1, stone: 3 } },
      { label: '搏命一战', kind: 'fight', gap: true, text: '元力震荡如渊，你搏命一战。', fx: { zhanli: 40, daoxin: -5, herb: 3, stone: 3 } },
      { label: '远遁', kind: 'leave', text: '星尘为障，你借势远遁。', fx: { exp: -30 } }
    ]
  },
  {
    xiushi: '阴虚修士', yaoshou: '虚念妖',
    text: '他正处在阴虚之境，元神吞吐元力，气息飘忽不定。',
    options: [
      { label: '论道感悟', kind: 'dao', text: '元神吞吐之法，你有所感悟。', fx: { daoxin: 11, yujianSui: 1, stone: 3 } },
      { label: '一战', kind: 'fight', gap: true, text: '气息飘忽难锁，你仍执意一战。', fx: { zhanli: 45, daoxin: -5, herb: 3, stone: 3 } },
      { label: '远遁', kind: 'leave', text: '虚念难缠，你远遁避之。', fx: { exp: -25 } }
    ]
  },
  {
    xiushi: '阳实修士', yaoshou: '幻海妖',
    text: '阳实圆满，元力凝实，半只脚踏入涅境。',
    options: [
      { label: '论道感悟', kind: 'dao', text: '半步涅境之论，你录于玉简。', fx: { daoxin: 12, yujianSui: 1, stone: 3 } },
      { label: '一战', kind: 'fight', gap: true, text: '元力凝实如山，你迎难而上。', fx: { zhanli: 52, daoxin: -6, herb: 4, stone: 3 } },
      { label: '远遁', kind: 'leave', text: '涅境之威初显，你借幻海迷障远遁。', fx: { exp: -30 } }
    ]
  },
  {
    xiushi: '窥涅仙修', yaoshou: '神魂幻妖',
    text: '此人触摸天地规则，周遭虚空微微震颤。',
    options: [
      { label: '观其道', kind: 'dao', text: '规则之力初显，你静观其道。', fx: { daoxin: 13, yujianSui: 1 } },
      { label: '斩除', kind: 'fight', gap: true, text: '你拔剑斩向规则之力笼罩之影。', fx: { zhanli: 60, daoxin: -6, stone: 4 } },
      { label: '看破幻象脱身', kind: 'leave', text: '幻象千重，你看破而不执，从容脱身。', fx: { daoxin: 5 } }
    ]
  },
  {
    xiushi: '净涅仙修', yaoshou: '规则妖灵',
    text: '净涅之力流转，他已经掌握、净化天地规则。',
    options: [
      { label: '论道', kind: 'dao', text: '净化规则之论，你刻于玉简。', fx: { daoxin: 15, yujianSui: 2 } },
      { label: '一战', kind: 'fight', gap: true, text: '规则之力护体，你强攻其锋。', fx: { zhanli: 72, daoxin: -7, herb: 4, stone: 4 } },
      { label: '远遁', kind: 'leave', text: '净涅之力难撄，你破空远遁。', fx: { exp: -40 } }
    ]
  },
  {
    xiushi: '碎涅仙君', yaoshou: '星域太古凶妖',
    text: '碎涅成型，可自创神通，一念撼动星辰。',
    options: [
      { label: '论道', kind: 'dao', text: '自创神通之道，你录于玉简。', fx: { daoxin: 17, yujianSui: 2 } },
      { label: '一战', kind: 'fight', gap: true, text: '一念撼星，你以身相抗。', fx: { zhanli: 85, daoxin: -7, herb: 4, stone: 5 } },
      { label: '远遁', kind: 'leave', text: '星辰为柄，你不敢久留，远遁而去。', fx: { exp: -50 } }
    ]
  },
  {
    xiushi: '空涅修士', yaoshou: '本源妖',
    text: '元力化为涅力，触摸本源，威压笼罩大片虚空。',
    options: [
      { label: '论道', kind: 'dao', text: '本源之论，你拾得一枚本源碎片为记。', fx: { daoxin: 20, benyuanSui: 1 } },
      { label: '一战', kind: 'fight', gap: true, text: '本源威压如海，你奋起一战。', fx: { zhanli: 100, daoxin: -8, herb: 5, stone: 5 } },
      { label: '远遁', kind: 'leave', text: '本源之威笼罩八方，你撕裂虚空远遁。', fx: { exp: -60 } }
    ]
  },
  {
    xiushi: '空灵修士', yaoshou: '内天地妖物',
    text: '体内开辟内天地，言出法随，自成一方星域。',
    options: [
      { label: '论道', kind: 'dao', text: '内天地之论精深，你拾得一枚本源碎片。', fx: { daoxin: 23, benyuanSui: 1 } },
      { label: '一战', kind: 'fight', gap: true, text: '言出法随，你闯入其星域死战。', fx: { zhanli: 120, daoxin: -9, herb: 5, stone: 5 } },
      { label: '远遁', kind: 'leave', text: '自成星域即自成牢笼，你抢在闭合前远遁。', fx: { exp: -70 } }
    ]
  },
  {
    xiushi: '空玄修士', yaoshou: '虚本源凶兽',
    text: '明悟虚本源，身经玄劫，大道在握。',
    options: [
      { label: '论道', kind: 'dao', text: '虚本源之论浩瀚，你拾得两枚本源碎片。', fx: { daoxin: 26, benyuanSui: 2 } },
      { label: '一战', kind: 'fight', gap: true, text: '玄劫余威未散，你执意一战。', fx: { zhanli: 145, daoxin: -9, herb: 6, stone: 6 } },
      { label: '远遁', kind: 'leave', text: '大道在握者不可力敌，你远遁万里。', fx: { exp: -80 } }
    ]
  },
  {
    xiushi: '大天尊', yaoshou: '尊级古妖',
    text: '空劫巅峰，天尊之威，星海为之寂静。',
    options: [
      { label: '论道', kind: 'dao', text: '天尊论道，字字如星，你拾得两枚本源碎片。', fx: { daoxin: 30, benyuanSui: 2 } },
      { label: '一战', kind: 'fight', gap: true, text: '星海寂静之下，杀机暗涌，你迎威而战。', fx: { zhanli: 180, daoxin: -10, herb: 6, stone: 6 } },
      { label: '远遁', kind: 'leave', text: '天尊之威不可仰视，你借星海寂静远遁。', fx: { exp: -100 } }
    ]
  },
  {
    xiushi: '踏天行者', yaoshou: '超脱之妖',
    text: '踏天九桥已过，执掌轮回，大道在其一念之间。',
    options: [
      { label: '静心问道', kind: 'dao', text: '踏天之道只可仰望，你静心问道，得道痕一片。', fx: { daoxin: 50, tatianSui: 1 } },
      { label: '执意争锋', kind: 'fight', gap: true, text: '轮回之下，你执意争锋，道心经受大考。', fx: { zhanli: 300, daoxin: -15, tatianSui: 2 } },
      { label: '恭敬退避', kind: 'leave', text: '你躬身一礼，恭敬退避，大道在其一念，你心有所感。', fx: { daoxin: 10 } }
    ]
  }
]

/* ==================== 虚空资源事件池（无人无妖） ==================== */
const RESOURCE_EVENTS = [
  {
    name: '虚空灵泉', kindName: '灵机',
    text: '虚空裂隙涌出一缕灵气，一簇灵草在虚无之中生长。',
    options: [{ label: '采摘灵草', kind: 'dao', text: '灵草离隙而生，你小心采撷。', fx: { herb: 3 } }]
  },
  {
    name: '星陨飘矿', kindName: '灵机',
    text: '一块破碎星骸从远处飘来，上面附着星陨矿石。',
    options: [{ label: '开采矿石', kind: 'dao', text: '星骸之上矿石点点，你尽数敲下。', fx: { stone: 3 } }]
  },
  {
    name: '寂灭幻念', kindName: '幻境',
    text: '寂灭之力在虚空凝结幻象，勾起你心底旧怨。',
    options: [
      { label: '顺恨出手', kind: 'fight', text: '幻象应手而碎，戾气反哺己身。', fx: { zhanli: 18, daoxin: -4, stone: 1 } },
      { label: '凝神观幻', kind: 'dao', text: '幻起幻灭皆不执，你观至幻散，心湖澄澈。', fx: { daoxin: 7, herb: 1 } }
    ]
  },
  {
    name: '虚空古碑', kindName: '道痕',
    text: '一块无字古碑静静漂浮在星海，刻印着久远道痕。',
    options: [{ label: '驻足参悟', kind: 'dao', text: '道痕无声，你驻足良久，有所悟。', fx: { daoxin: 6 } }]
  },
  {
    name: '虚空罡潮', kindName: '凶潮',
    text: '席卷星海的寂灭罡风呼啸而来。',
    options: [{ label: '硬扛淬炼', kind: 'dao', text: '罡风割体如刀，你硬扛而过，道躯为之一炼。', fx: { exp: 15 } }]
  }
]

/* ==================== 养魂机缘事件池（灵魂经验主要来源） ====================
 * fx 支持：soulExp 灵魂经验 / soulPower 灵魂力 / mat:xxx 养魂材料
 * risk：{ chance 成功率, failText 失败文案, failFx 失败效果 }；失败可能神魂受创
 * extra：命中时展示的弹窗短句
 * ============================================================= */
const SOUL_EVENTS = [
  {
    name: '玉灵粉尘', kindName: '养魂奇物',
    text: '一缕莹白粉尘自星尘间浮起，触之识海微震——竟是养魂至宝玉灵粉尘。',
    options: [
      { label: '炼化粉尘', kind: 'soul', text: '你敛神炼化，粉尘没入识海。',
        fx: { soulExp: 16, 'mat:matYuling': 1 }, extra: '【炼化玉灵粉尘，识海震动，灵魂向着灵境靠近】' },
      { label: '收起备用', kind: 'soul', text: '你将粉尘收入囊中，留待突破之用。',
        fx: { 'mat:matYuling': 2 }, extra: '【玉灵粉尘入囊，可作突破灵境之资】' }
    ]
  },
  {
    name: '地心魂髓', kindName: '养魂奇物',
    text: '一滴湛蓝魂髓悬浮虚空，内里魂气翻涌，乃是地心所凝的养魂精髓。',
    options: [
      { label: '炼化魂髓', kind: 'soul', text: '魂髓入喉，识海如被清泉涤荡。',
        fx: { soulExp: 22, soulPower: 10, 'mat:matDixin': 1 }, extra: '【地心魂髓入体，识海清明，灵魂经验大涨】' },
      { label: '小心封存', kind: 'soul', text: '你以玉匣封存魂髓，留作日后突破天境。',
        fx: { 'mat:matDixin': 1 } }
    ]
  },
  {
    name: '魂婴果', kindName: '养魂奇物',
    text: '一枚晶莹若婴的灵果挂在虚无枝头，果香入鼻，神魂为之一振。',
    options: [
      { label: '服食魂婴果', kind: 'soul', text: '灵果化液，滋养识海。',
        fx: { soulExp: 28, soulPower: 12 }, extra: '【魂婴果入腹，魂婴低鸣，灵魂飞速壮大】' },
      { label: '摘取留用', kind: 'soul', text: '你摘下灵果妥善收好。', fx: { 'mat:matHunying': 1 } }
    ]
  },
  {
    name: '菩提心', kindName: '养魂奇物',
    text: '虚空深处一点金光凝结成心形，传闻是菩提悟道所遗，可稳固神魂。',
    options: [
      { label: '参悟菩提心', kind: 'soul', text: '你以神魂贴合金心，万念俱寂。',
        fx: { soulExp: 34, soulPower: 15, 'mat:matPutixin': 1 }, extra: '【菩提心映照识海，万念澄明，灵魂几近实体】' },
      { label: '收取金心', kind: 'soul', text: '你收起菩提心，作为帝境突破的底蕴。', fx: { 'mat:matPutixin': 1 } }
    ]
  },
  {
    name: '养魂涎', kindName: '养魂奇物',
    text: '一缕黏稠的乳白浆液自虚空渗出，温润养魂，是难得的养魂涎。',
    options: [
      { label: '抹入识海', kind: 'soul', text: '养魂涎渗入眉心，神魂舒泰。',
        fx: { soulExp: 18, soulPower: 8 }, extra: '【养魂涎滋养识海，魂力缓缓充盈】' },
      { label: '收起备用', kind: 'soul', text: '你以玉瓶盛装养魂涎。', fx: { 'mat:matYanghun': 1 } }
    ]
  },
  {
    name: '残魂本源', kindName: '魂念',
    text: '一缕残魂在虚空游离，本源纯净，却残留执念。炼化可得大补，亦有被魂念侵蚀之险。',
    options: [
      { label: '炼化残魂', kind: 'soul', text: '你张开了识海，裹住这缕残魂本源……',
        fx: { soulExp: 30, soulPower: 16, 'mat:matBenyuan': 1 },
        risk: { chance: 0.7, failText: '残魂执念骤然反噬，神魂遭凶念侵蚀！', failHurt: true, failFx: {} },
        extra: '【吞噬残魂本源，魂力暴涨，识海隐隐躁动】' },
      { label: '静心超度', kind: 'dao', text: '你诵念清心诀，助残魂散去，心性反有所得。', fx: { daoxin: 8, soulExp: 8 } }
    ]
  },
  {
    name: '凶魂咆哮', kindName: '凶险',
    text: '一头凶魂扑面而来，魂气暴戾。强行吞噬可令魂力暴涨，但神魂受创之险极大。',
    options: [
      { label: '强行吞噬凶魂', kind: 'soul', text: '你张口吞下这缕凶魂，魂力陡然暴涨！',
        fx: { soulExp: 24, soulPower: 30 },
        risk: { chance: 0.5, failText: '凶念入识，神魂遭创！', failHurt: true, failFx: {} },
        extra: '【吞噬残魂本源，魂力暴涨，识海隐隐躁动】' },
      { label: '避其锋芒', kind: 'leave', text: '凶魂暴戾难近，你悄然退开。', fx: {} }
    ]
  },
  {
    name: '远古识海遗迹', kindName: '奇遇',
    text: '一片古老识海遗迹浮现星海，无数灵魂道痕沉浮，乃是千载难逢的大机缘。',
    options: [
      { label: '闯入遗迹', kind: 'soul', text: '你踏入遗迹，灵魂道痕尽数灌入识海。',
        fx: { soulExp: 45, soulPower: 20, 'mat:matFamen': 1, 'mat:matYuling': 2 },
        risk: { chance: 0.75, failText: '识海道痕过于驳杂，神魂受创！', failHurt: true, failFx: {} },
        extra: '【远古识海遗迹现世，灵魂传承入体，境界指日可待】' },
      { label: '外围拾遗', kind: 'soul', text: '你在遗迹外围拾得些许遗物。', fx: { soulExp: 12, 'mat:matYuling': 1 } }
    ]
  },
  {
    name: '灵魂试炼', kindName: '奇遇',
    text: '一道虚影现身：“过我灵魂试炼，可获大赐。” 试炼之中，神魂将受考验。',
    options: [
      { label: '踏入试炼', kind: 'soul', text: '你闭目踏入试炼幻境，神魂经受层层磨砺。',
        fx: { soulExp: 40, soulPower: 12, 'mat:matDanling': 1 },
        risk: { chance: 0.65, failText: '试炼未能通过，神魂受创！', failHurt: true, failFx: {} },
        extra: '【灵魂试炼通过，神魂淬炼，灵魂经验大涨】' },
      { label: '不敢冒险', kind: 'leave', text: '你自知神魂未稳，暂且退去。', fx: {} }
    ]
  },
  {
    name: '天墓之魂', kindName: '稀有大机缘',
    text: '星海尽头，一座天墓若隐若现，一缕至强魂念自墓中飘出——天墓之魂，帝境突破的顶级本源！',
    options: [
      { label: '夺取天墓之魂', kind: 'soul', text: '你倾尽神魂，向那天墓之魂抓去……',
        fx: { soulExp: 60, soulPower: 25, 'mat:matTianmu': 1 },
        risk: { chance: 0.4, failText: '天墓之魂反噬，神魂几近崩裂！', failHurt: true, failFx: { soulExp: -15 } },
        extra: '【天墓之魂入手，稀有大机缘，帝境可期！】' }
    ]
  }
]

/* ==================== 面板状态 ==================== */
const toastMsg = ref('')
const toastShow = ref(false)
let toastTimer = null

/** 丹药 / 武器背包当前页签 */
const bagTab = ref('pill')

/** 服用丹药 / 装备武器（自用，与坊市出售分开） */
function bagUsePill(p) { toast(usePill(p.id).msg) }
function bagEquip(w) { toast(equipWeapon(w.id).msg) }
function bagUnequip() { toast(unequipWeapon().msg) }

function toast(msg) {
  toastMsg.value = msg
  toastShow.value = true
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toastShow.value = false), 2600)
}

const lingyunPct = computed(() =>
  Math.min(100, Math.round((cave.void.lingyun / VOID_MAX) * 100))
)

/** 气息状态：杀伐渐重 / 守心悟道 */
const auraKill = computed(() => cave.void.killActions >= 3 && cave.void.killActions > cave.void.daoActions)
const auraPeace = computed(() => cave.void.daoActions >= 3 && cave.void.daoActions > cave.void.killActions)
const auraHint = computed(() => {
  if (auraKill.value) return '【杀伐渐重】你屡次出手杀伐，虚空之中的凶物更容易被你的气息吸引。'
  if (auraPeace.value) return '【守心悟道】你多次静心论道，心神平和，凶物不愿靠近。'
  return ''
})

/* ==================== 灵蕴回复：离线 + 在线 ==================== */
let regenTimer = null

/** 每分钟回复灵蕴，并记录 lastVisit 供离线结算 */
function regen(minutes) {
  if (cave.void.lingyun >= VOID_MAX) return
  cave.void.lingyun = Math.min(VOID_MAX, cave.void.lingyun + Math.max(0, minutes) * REGEN_PER_MIN)
  persistCave()
}

onMounted(() => {
  // 离线回复：按上次离开至今的时长结算
  const last = Number(cave.void.lastVisit) || 0
  if (last > 0) {
    const mins = Math.floor((Date.now() - last) / 60000)
    if (mins > 0) {
      const before = cave.void.lingyun
      regen(mins)
      if (cave.void.lingyun > before) {
        toast(`星海涵养 · 虚空灵蕴自复 +${cave.void.lingyun - before}`)
      }
    }
  }
  cave.void.lastVisit = Date.now()
  persistCave()
  regenTimer = setInterval(() => {
    regen(1)
    cave.void.lastVisit = Date.now()
  }, 60000)
})

onBeforeUnmount(() => {
  clearInterval(regenTimer)
  cave.void.lastVisit = Date.now()
  persistCave()
})

/* ==================== fx 生效 ==================== */
const FX_NAME = {
  daoxin: '道心',
  zhanli: '战力',
  exp: '修为',
  herb: '虚空灵草',
  stone: '星陨矿石',
  yujianSui: '玉简碎片',
  benyuanSui: '本源碎片',
  tatianSui: '踏天道痕碎片'
}

/** 养魂材料 key → 名称 */
function matName(k) {
  const def = SOUL_MATS.find((m) => m.key === k.replace('mat:', ''))
  return def ? def.name : k
}

/** fx 生效（exp 走主页修为本账），返回提示文案列表 */
function applyFx(fx, mult = 1) {
  const parts = []
  for (const k of Object.keys(fx || {})) {
    let v = Math.floor(Number(fx[k]) || 0)
    if (!v) continue
    // 灵魂字段与材料不吃境界碾压翻倍
    const isSoulKey = k.startsWith('mat:') || k === 'soulExp' || k === 'soulPower'
    if (k === 'soulExp' || k === 'soulPower') {
      const got = gainSoul(k === 'soulPower' ? v : 0, k === 'soulExp' ? v : 0)
      const real = k === 'soulPower' ? got.power : got.exp
      if (real) parts.push({ text: `${FX_NAME[k] || (k === 'soulExp' ? '灵魂经验' : '灵魂力')} ${real > 0 ? '+' + real : real}`, bad: real < 0 })
      continue
    }
    if (k.startsWith('mat:')) {
      addSoulMat(k.replace('mat:', ''), v)
      parts.push({ text: `${matName(k)} ${v > 0 ? '+' + v : v}`, bad: v < 0 })
      continue
    }
    // 境界碾压：材料掉落翻倍（只乘材料，不乘修为 / 道心 / 战力）
    if (mult > 1 && k !== 'exp' && k !== 'daoxin' && k !== 'zhanli' && !isSoulKey) v *= mult
    if (k === 'exp') {
      addVoidExp(v)
    } else {
      cave.void[k] += v
    }
    parts.push({ text: `${FX_NAME[k]} ${v > 0 ? '+' + v : v}`, bad: v < 0 })
  }
  return parts
}

/* ==================== 域外前行 ==================== */
const enc = reactive({ open: false, encounter: null, kindName: '', metName: '', metType: '', enemy: 0, text: '', options: [] })
const res = reactive({ open: false, tag: '', text: '', parts: [], hint: '', extra: '' })
/** 丹炉弹窗 */
const alch = reactive({ open: false })
/** 是否在炼丹时尝试升灵（额外耗灵魂力，有炸鼎风险） */
const uplift = ref(false)

function openAlch() { alch.open = true }
function closeAlch() { alch.open = false }

/** 丹方是否已解锁（丹道熟练度达标） */
function pillUnlocked(p) { return cave.void.danExp >= p.needExp }
/** 灵魂境界是否够炼此丹（八品灵境 / 九品天境 / 帝品帝境） */
function pillSoulUnlocked(p) { return cave.void.soulRealm >= p.needSoul }
/** 开鼎灵魂力是否足够 */
function pillSoulAfford(p) { return cave.void.soulPower >= p.soulCost }
/** 门槛全过（熟练度 + 灵魂境界） */
function pillUsable(p) { return pillUnlocked(p) && pillSoulUnlocked(p) }
/** 材料是否充足 */
function pillAfford(p) {
  return cave.void.herb >= (p.cost.herb || 0)
    && cave.void.benyuanSui >= (p.cost.benyuanSui || 0)
    && cave.void.tatianSui >= (p.cost.tatianSui || 0)
}
/** 材料 + 灵魂力消耗文案 */
function costText(p) {
  const parts = []
  if (p.cost.herb) parts.push(`灵草×${p.cost.herb}`)
  if (p.cost.benyuanSui) parts.push(`本源碎料×${p.cost.benyuanSui}`)
  if (p.cost.tatianSui) parts.push(`踏天道痕×${p.cost.tatianSui}`)
  parts.push(`灵魂力×${p.soulCost}`)
  if (uplift.value) parts.push(`升灵再耗×${p.upliftCost}`)
  return parts.join(' · ')
}
/** 成丹后掷品相 */
function rollTier() {
  const r = Math.random()
  return (TIER_WEIGHT.find((t) => r >= t.min && r < t.max) || TIER_WEIGHT[0]).key
}

function closeEnc() {
  enc.open = false
  enc.encounter = null
}

function closeRes() {
  res.open = false
  res.tag = ''
  res.text = ''
  res.parts = []
  res.hint = ''
  res.extra = ''
}

/** 掷敌方境界：以自身境界为中心漂移；踏天境（17）极少概率刷出 */
function rollEnemy() {
  if (Math.random() < 0.02) return TATIAN_IDX
  const delta = Math.floor(Math.random() * 6) - 3 // -3 ~ +2
  return Math.min(TATIAN_IDX - 1, Math.max(1, selfIdx.value + delta))
}

/** 域外前行：消耗灵蕴 30，掷一次虚空遭遇 */
function roam() {
  if (cave.void.lingyun < ROAM_COST) {
    openResult({ tag: '虚空', text: '虚空灵气枯竭，无法继续漂泊。' })
    return
  }
  cave.void.lingyun -= ROAM_COST
  persistCave()

  // 养魂机缘：约 28% 概率撞见养魂奇物 / 残魂 / 奇遇（灵魂经验主要来源）
  if (Math.random() < SOUL_CHANCE) {
    const ev = SOUL_EVENTS[Math.floor(Math.random() * SOUL_EVENTS.length)]
    enc.open = true
    enc.encounter = ev
    enc.kindName = `养魂机缘 · ${ev.kindName}`
    enc.metName = ev.name
    enc.metType = 'soul'
    enc.enemy = 0
    enc.text = ev.text
    enc.options = ev.options
    return
  }

  // 杀伐渐重：凶物更易现身（遇人遇妖概率 0.7 → 0.85）；守心悟道：凶物不愿靠近（→ 0.55）
  const hostileRate = auraKill.value ? 0.85 : auraPeace.value ? 0.55 : 0.7

  if (Math.random() < hostileRate) {
    const enemy = rollEnemy()
    const data = ENCOUNTERS[enemy - 1]
    // 修士 / 妖兽各半：同一境遇，两般面孔
    const metType = Math.random() < 0.5 ? '修士' : '妖兽'
    enc.open = true
    enc.encounter = data
    enc.kindName = `虚空遭遇 · ${enemyRealmText(enemy)}`
    enc.metName = metType === '修士' ? data.xiushi : data.yaoshou
    enc.metType = metType
    enc.enemy = enemy
    enc.text = data.text
    enc.options = data.options
  } else {
    const ev = RESOURCE_EVENTS[Math.floor(Math.random() * RESOURCE_EVENTS.length)]
    enc.open = true
    enc.encounter = ev
    enc.kindName = `虚空资源 · ${ev.kindName}`
    enc.metName = ev.name
    enc.metType = ''
    enc.enemy = 0
    enc.text = ev.text
    enc.options = ev.options
  }
}

/**
 * 三择其一：
 * - 论道：稳定所得，守心次数 +1
 * - 出手：杀伐次数 +1；高于敌人 2 阶及以上 → 境界碾压材料翻倍；
 *         低于敌人 → 强战重创，无所得修为大损
 * - 离去：按选项结算（部分遁走耗修为）
 */
function chooseOption(i) {
  const o = enc.options[i]
  if (!o || !enc.encounter) return
  let hint = ''
  let parts = []
  const enemy = enc.enemy
  const isFight = o.kind === 'fight'
  const crushed = isFight && enemy > 0 && selfIdx.value >= enemy + 2
  const wounded = isFight && enemy > 0 && selfIdx.value < enemy

  if (isFight) cave.void.killActions++
  else if (o.kind === 'dao') cave.void.daoActions++

  /* 养魂机缘：结算 fx（含灵魂经验 / 材料），并按 risk 判定是否神魂受创 */
  if (o.kind === 'soul') {
    const parts = applyFx(o.fx)
    let text = o.text
    let extra = o.extra || ''
    if (o.risk) {
      if (Math.random() < o.risk.chance) {
        parts.push(...applyFx(o.risk.failFx || {}))
      } else {
        if (o.risk.failHurt) {
          hurtSoul()
          text += ' ' + o.risk.failText
          extra = '【神魂遭凶念侵蚀，灵魂力受损，需静养恢复】'
        }
      }
    }
    persistCave()
    openResult({ tag: `养魂机缘 · ${enc.metName}`, text, parts, extra, bad: false })
    closeEnc()
    return
  }

  /* 域外所得灵魂力：击杀妖兽概率较高、论道 / 资源概率较低；重创则一无所获 */
  let soulParts = []
  let soulExtra = ''
  if (!wounded) {
    const killedYaoshou = isFight && enc.metType === '妖兽' && enemy > 0
    const rate = killedYaoshou ? KILL_SOUL_RATE : ROAM_SOUL_RATE
    if (Math.random() < rate) {
      const want = killedYaoshou
        ? 4 + Math.floor(Math.random() * (3 + cave.void.soulRealm * 3))
        : 1 + Math.floor(Math.random() * 3)
      const got = gainSoul(want, killedYaoshou ? 2 + cave.void.soulRealm : 1)
      if (got.power > 0) soulParts.push({ text: `灵魂力 +${got.power}` })
      if (got.exp > 0) soulParts.push({ text: `灵魂经验 +${got.exp}` })
    }
  }

  if (crushed) {
    // 境界碾压：材料掉落翻倍
    parts = applyFx(o.fx, 2)
    hint = '【境界碾压】你修为高于对方，对手难以抵挡，材料尽数落入你手。'
    openResult({
      tag: `${enc.metName} · 境界碾压`,
      text: '你境高一层如渊压顶，对方几无还手之力。' + o.text,
      parts: [...parts, ...soulParts], hint, extra: soulExtra, bad: false
    })
  } else if (wounded) {
    // 强战重创：无所得，修为大损
    const loss = Math.max(30, Math.round(cave.exp * 0.15))
    addVoidExp(-loss)
    cave.void.daoxin = Math.max(0, cave.void.daoxin - 2)
    hint = '【境界差距悬殊】对方修为远高于你，强行出手风险极大，慎战！'
    openResult({
      tag: `${enc.metName} · 重创`,
      text: `你强行出手，被一击震伤，星海狼狈而退。修为 -${loss} · 道心 -2`,
      parts, hint, bad: true
    })
  } else {
    // 交锋 / 论道 / 资源 / 离去
    parts = applyFx(o.fx)
    openResult({
      tag: enc.metName + (isFight ? ' · 出手' : ''),
      text: o.text,
      parts: [...parts, ...soulParts],
      extra: soulExtra
    })
  }

  persistCave()
  closeEnc()
}

function openResult({ tag, text, parts = [], hint = '', extra = '', bad = false }) {
  res.open = true
  res.tag = tag
  res.text = text
  res.parts = parts.map((p) => ({ ...p, bad: p.bad || bad }))
  res.hint = hint
  res.extra = extra
}

/* ==================== 工坊 · 丹炉 ==================== */
/**
 * 炼制一炉：
 * 1. 灵魂境界 / 熟练度 / 灵魂力 / 材料四重门槛，灵魂力不足直接不能开鼎
 * 2. 扣材料与灵魂力（八品起为大量）→ 成丹率判定
 * 3. 勾选升灵：再耗大量灵魂力，品相提升，失败则炸鼎材料尽毁
 * 4. 八品起灵魂境界达标有机会赋灵、触发丹雷；九品需天境，帝品需帝境
 * 5. 结算修为 / 战力 / 熟练度，并弹出灵魂相关短句
 */
function refine(p) {
  // 门槛：灵魂境界 → 熟练度 → 灵魂力 → 材料
  if (!pillSoulUnlocked(p)) {
    toast(`灵魂未至${SOUL_REALMS[p.needSoul].name} · 不可开鼎炼制${p.grade}丹`)
    return
  }
  if (!pillUnlocked(p)) {
    toast(`丹道未精 · 需熟练度 ${p.needExp}`)
    return
  }
  if (!pillSoulAfford(p)) {
    toast('【灵魂力不足，难以控火，无法开鼎炼丹】')
    return
  }
  if (!pillAfford(p)) {
    toast('炼丹材料不足')
    return
  }

  const willUplift = uplift.value
  const needSoul = p.soulCost + (willUplift ? p.upliftCost : 0)

  // 升灵需额外大量灵魂力：灵魂不足则强开丹炉，神魂一散，炸鼎材料尽毁
  if (cave.void.soulPower < needSoul) {
    cave.void.soulPower = 0
    cave.void.herb -= (p.cost.herb || 0)
    cave.void.benyuanSui -= (p.cost.benyuanSui || 0)
    cave.void.tatianSui -= (p.cost.tatianSui || 0)
    persistCave()
    openResult({
      tag: `丹炉 · ${p.name} · 炸鼎`,
      text: `【灵魂力不足，难以控火，无法开鼎炼丹】升灵尚需灵魂力 ${p.upliftCost}，你强开丹炉，神魂一散，丹炉轰然炸裂！`,
      hint: '材料尽数损毁 · 丹道熟练度不涨',
      bad: true
    })
    return
  }

  // 1) 扣材料与灵魂力
  cave.void.herb -= (p.cost.herb || 0)
  cave.void.benyuanSui -= (p.cost.benyuanSui || 0)
  cave.void.tatianSui -= (p.cost.tatianSui || 0)
  cave.void.soulPower = Math.max(0, cave.void.soulPower - needSoul)

  // 2) 成丹率判定：炸炉则丹火反噬，扣灵魂力，严重时神魂受损
  if (Math.random() >= p.rate) {
    const backlash = 3 + p.needSoul * 4 + Math.floor(Math.random() * 4)
    cave.void.soulPower = Math.max(0, cave.void.soulPower - backlash)
    const damaged = Math.random() < 0.2 + p.needSoul * 0.12
    if (damaged) hurtSoul()
    persistCave()
    openResult({
      tag: `丹炉 · ${p.name} · 炸炉`,
      text: p.burst,
      hint: `灵魂力 -${needSoul} · 丹火反噬灵魂力 -${backlash}${damaged ? ' · 神魂受损，灵魂力获取减半' : ''} · 材料尽损`,
      extra: damaged ? '【神魂遭凶念侵蚀，灵魂力受损，需静养恢复】' : '',
      bad: true
    })
    return
  }

  // 3) 品相判定
  let tier = rollTier()
  let uplifted = false
  let spirit = false

  // 4) 升灵：额外耗大量灵魂力，有风险（失败炸鼎、材料损毁）
  if (willUplift) {
    const chance = Math.min(0.9, 0.55 + Math.max(0, cave.void.soulRealm - 1) * 0.1)
    if (Math.random() < chance) {
      const idx = TIER_ORDER.indexOf(tier)
      if (idx >= 0 && idx < TIER_ORDER.length - 1) tier = TIER_ORDER[idx + 1]
      uplifted = true
    } else {
      persistCave()
      openResult({
        tag: `丹炉 · ${p.name} · 升灵失败 · 炸鼎`,
        text: '神魂不济，丹火骤然反噬，丹炉轰然炸裂！',
        hint: `额外耗灵魂力 ${p.upliftCost} · 材料尽数损毁 · 丹道熟练度不涨`,
        bad: true
      })
      return
    }
  }

  // 5) 八品起赋灵：灵魂境界达标，消耗大量灵魂力，有机会炼出带灵性的丹、触发丹雷
  if (p.needSoul >= 1) {
    const chance = Math.min(0.9, 0.3 + (cave.void.soulRealm - p.needSoul) * 0.15 + (uplifted ? 0.2 : 0))
    if (Math.random() < chance) {
      spirit = true
      // 赋灵亦提一品相（大成封顶），灵性另给药力加成
      const idx = TIER_ORDER.indexOf(tier)
      if (idx >= 0 && idx < TIER_ORDER.length - 1) tier = TIER_ORDER[idx + 1]
    }
  }

  const base = p[tier] || p.great
  const tierName = TIER_NAME[tier] + (spirit ? ' · 带灵' : '')
  // 品相 → 物品品质：普通/小成/大成/灵丹 → 普通/良品/上品/极品
  const quality = pillQuality(tier, spirit)
  const gradeIdx = PILLS.indexOf(p)

  // 6) 结算：丹药入背包（修为 / 战力改由「服用」时获得，出售与自用分开）
  //    炼丹历练本身仍给灵魂经验与丹道熟练度（品级越高给得越多）
  const soulExpGain = 2 + p.needSoul * 4 + (tier === 'great' ? 3 : tier === 'small' ? 1 : 0)
  cave.void.soulExp += soulExpGain
  cave.void.danExp += p.expGain
  addPillToBag({ name: p.name, grade: p.grade, gradeIdx, quality, count: 1 })
  persistCave()

  // 7) 弹窗短句：丹雷 / 丹成异象 + 灵魂稳固控火
  let extra = ''
  if (spirit) {
    extra = '【丹雷降世】丹药灵性已成，天降丹雷，虚空为之震颤！'
  } else if (tier === 'great') {
    extra = '【丹成异象】大成丹现世，虚空灵气为之汇聚。'
  } else if (tier === 'small') {
    extra = '【丹香弥漫】丹成小成，药力远胜寻常。'
  }
  const hint = '【灵魂稳固，凝神控火，药力缓缓交融】'
    + (uplifted ? ' 升灵成功，丹药品相提升。' : ' 丹道熟练度上涨。')

  openResult({
    tag: `丹炉 · ${p.grade}${p.name} · ${tierName}`,
    text: spirit ? `${base.text} 丹雷淬炼之下，丹中自有灵性流转，丹药已收入囊中。` : `${base.text} 丹药已收入囊中。`,
    parts: [
      { text: `${p.grade}${p.name}×1 · ${qualityInfo(quality).name}` },
      { text: `丹道熟练度 +${p.expGain}` },
      { text: `灵魂经验 +${soulExpGain}` },
      { text: `灵魂力 -${needSoul}`, bad: true }
    ],
    hint: hint + ' 丹火淬炼神魂，你的灵魂得到磨砺。丹药可服用增益，亦可于坊市出售。',
    extra
  })
}

function craftForge() {
  if (cave.void.stone < FORGE_COST) {
    toast('星陨矿石不足 · 三块方可开锻')
    return
  }
  cave.void.stone -= FORGE_COST
  if (Math.random() < CRAFT_RATE) {
    // 铸器产出武器实体入包：档位随铸器熟练度提升，战力改由「装备」时获得
    const tier = rollWeaponTier()
    const quality = rollQuality()
    const names = WEAPON_NAMES[tier]
    const name = names[Math.floor(Math.random() * names.length)]
    const w = addWeaponToBag({ name, tier, quality, count: 1 })
    cave.void.forgeExp += 1
    persistCave()
    const tierName = weaponTierInfo(tier).name
    openResult({
      tag: `锻台 · ${tierName}铸成`,
      text: `炉火纯青，一柄${qualityInfo(quality).name}${tierName}「${name}」成型，锋芒内敛，已收入囊中。`,
      parts: [
        { text: `${tierName}「${name}」×1 · ${qualityInfo(quality).name}` },
        { text: `装备战力 +${w.power}` },
        { text: '铸器熟练度 +1' }
      ],
      hint: '武器可装备提升战力，亦可于坊市出售换取灵石。'
    })
  } else {
    persistCave()
    openResult({ tag: '锻台 · 锻毁', text: '熔炼失控，矿石尽数损毁。', bad: true })
  }
}

/** 凝神养魂：耗少量灵蕴，缓慢回魂力；不涨经验、不跳境界 */
function doMeditate() {
  const r = meditate()
  toast(r.msg)
}

/** 瓶颈试炼：经验满 + 材料齐，冲击下一灵魂境界 */
function doBreakthrough() {
  const r = trySoulBreakthrough()
  openResult({
    tag: r.ok ? `灵魂突破 · ${r.broke}` : `瓶颈试炼 · ${r.trial || '未成'}`,
    text: r.msg,
    extra: r.ok && r.broke === '灵境'
      ? '【灵魂踏入灵境，可尝试赋予丹药灵性！】'
      : '',
    bad: !r.ok
  })
}
</script>

<style scoped>
/* ==================== 页面骨架（星海暗调 · 与本尊面板同源） ==================== */
.vd {
  min-height: 100vh;
  padding: 26px clamp(16px, 4vw, 48px) 48px;
  background:
    radial-gradient(1200px 500px at 78% -8%, rgba(58, 42, 107, 0.4), transparent 60%),
    radial-gradient(900px 420px at 12% 108%, rgba(111, 233, 255, 0.12), transparent 60%),
    linear-gradient(165deg, #0b0d1e 0%, #10121f 55%, #090a16 100%);
  color: rgba(233, 238, 251, 0.88);
}

/* ---------- 头部 ---------- */
.vd-head {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-bottom: 22px;
}

.vd-back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 16px;
  border-radius: 10px;
  border: 1px solid rgba(232, 198, 107, 0.4);
  background: rgba(232, 198, 107, 0.1);
  color: var(--gold, #e8c66b);
  font-family: inherit;
  font-size: 13px;
  letter-spacing: 2px;
  cursor: pointer;
  transition: 0.22s;
}

.vd-back:hover {
  color: #1a1023;
  background: linear-gradient(100deg, var(--gold, #e8c66b), #ffe9a8 60%, var(--cyan, #6fe9ff));
  border-color: transparent;
}

.vd-back svg {
  width: 15px;
  height: 15px;
}

.vd-title h2 {
  font-family: var(--font-display, inherit);
  font-size: 22px;
  letter-spacing: 4px;
  color: var(--gold, #e8c66b);
  text-shadow: 0 0 16px rgba(232, 198, 107, 0.4);
}

.vd-title p {
  margin-top: 3px;
  font-size: 12px;
  letter-spacing: 3px;
  color: rgba(233, 238, 251, 0.5);
}

/* ---------- 主体 ---------- */
.vd-body {
  display: grid;
  grid-template-columns: 340px 1fr;
  gap: 18px;
  align-items: start;
}

.vd-side {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.vd-panel {
  padding: 18px 18px 16px;
  border-radius: 16px;
  background: linear-gradient(160deg, rgba(24, 26, 54, 0.72), rgba(8, 9, 22, 0.85));
  border: 1px solid rgba(111, 233, 255, 0.16);
  box-shadow: inset 0 0 24px rgba(58, 42, 107, 0.18);
}

.vp-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 14px;
}

.vp-head h3 {
  font-family: var(--font-display, inherit);
  font-size: 16px;
  letter-spacing: 3px;
  color: var(--gold, #e8c66b);
}

.vp-head span {
  font-size: 11px;
  letter-spacing: 1px;
  color: rgba(233, 238, 251, 0.45);
}

/* ---------- 行者之身 ---------- */
.stat-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.sg-item {
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(8, 9, 22, 0.5);
  border: 1px solid rgba(111, 233, 255, 0.12);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sg-label {
  font-size: 11px;
  letter-spacing: 2px;
  color: rgba(233, 238, 251, 0.5);
}

.sg-val {
  font-size: 17px;
  font-weight: 600;
  letter-spacing: 1px;
  color: rgba(233, 238, 251, 0.92);
}

.sg-val.gold {
  color: var(--gold, #e8c66b);
}

.sg-val.cyan {
  color: var(--cyan, #6fe9ff);
}

.sg-val.violet {
  color: #c9a6ff;
}

.sg-sub {
  font-size: 10px;
  color: rgba(233, 238, 251, 0.38);
}

.lingyun-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 14px;
}

.lr-label {
  flex-shrink: 0;
  font-size: 12px;
  letter-spacing: 1px;
  color: rgba(138, 255, 196, 0.85);
}

.lr-bar {
  flex: 1;
  height: 8px;
  border-radius: 999px;
  background: rgba(8, 9, 22, 0.7);
  border: 1px solid rgba(138, 255, 196, 0.2);
  overflow: hidden;
}

.lr-bar i {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #4de3a1, #8affc4);
  box-shadow: 0 0 10px rgba(138, 255, 196, 0.55);
  transition: width 0.4s;
}

.lr-val {
  flex-shrink: 0;
  font-size: 12px;
  color: rgba(233, 238, 251, 0.75);
}

.lr-tip {
  margin-top: 8px;
  font-size: 11px;
  letter-spacing: 1px;
  color: rgba(233, 238, 251, 0.4);
}

/* ---------- 灵魂力 / 灵魂感悟 ---------- */
.soul-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
}

.sr-label {
  flex-shrink: 0;
  font-size: 12px;
  letter-spacing: 1px;
  color: #c9a6ff;
}

.sr-bar {
  flex: 1;
  height: 8px;
  border-radius: 999px;
  background: rgba(8, 9, 22, 0.7);
  border: 1px solid rgba(184, 166, 255, 0.22);
  overflow: hidden;
}

.sr-bar i {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #8f6bd8, #d5bcff);
  box-shadow: 0 0 10px rgba(184, 166, 255, 0.5);
  transition: width 0.4s;
}

.soul-row.insight .sr-bar i {
  background: linear-gradient(90deg, #6d8ad8, #a9d4ff);
  box-shadow: 0 0 10px rgba(111, 233, 255, 0.45);
}

.sr-val {
  flex-shrink: 0;
  font-size: 12px;
  color: rgba(233, 238, 251, 0.75);
}

.soul-tip {
  margin-top: 8px;
  font-size: 11px;
  letter-spacing: 1px;
  line-height: 1.7;
  color: rgba(201, 166, 255, 0.65);
}

.soul-hurt {
  margin-top: 9px;
  padding: 6px 9px;
  border-radius: 8px;
  font-size: 11px;
  letter-spacing: 1px;
  color: #ff9fb4;
  background: rgba(255, 90, 120, 0.1);
  border: 1px solid rgba(255, 90, 120, 0.35);
}

/* ---------- 养魂材料 ---------- */
.mat-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.mat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 9px 4px;
  border-radius: 10px;
  background: linear-gradient(160deg, rgba(184, 166, 255, 0.1), rgba(8, 9, 22, 0.55));
  border: 1px solid rgba(184, 166, 255, 0.22);
  cursor: help;
}

.mat-item.none {
  opacity: 0.38;
  filter: grayscale(0.6);
}

.mi-ico {
  font-size: 20px;
  line-height: 1;
  color: #d9c8ff;
}

.mi-name {
  font-size: 10px;
  letter-spacing: 0.5px;
  color: rgba(233, 238, 251, 0.72);
  text-align: center;
}

.mi-val {
  font-size: 13px;
  font-weight: 600;
  color: #c9a6ff;
}

.mat-tip {
  margin-top: 9px;
  font-size: 10px;
  letter-spacing: 1px;
  line-height: 1.6;
  color: rgba(233, 238, 251, 0.38);
}

/* ---------- 丹药 · 兵器囊 ---------- */
.bag-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
}
.bag-tab {
  flex: 1;
  padding: 7px 10px;
  border: 1px solid var(--mist);
  border-radius: 9px;
  background: rgba(8, 9, 22, 0.5);
  color: #9aa6c8;
  font-family: inherit;
  font-size: 13px;
  letter-spacing: 2px;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s, background 0.2s;
}
.bag-tab em {
  font-style: normal;
  font-size: 11px;
  opacity: 0.75;
}
.bag-tab:hover { border-color: rgba(111, 233, 255, 0.45); color: #cfe6f5; }
.bag-tab.on {
  border-color: rgba(232, 198, 107, 0.7);
  color: var(--gold, #e8c66b);
  background: rgba(232, 198, 107, 0.1);
}

.bag-inner {
  display: flex;
  flex-direction: column;
  gap: 7px;
  max-height: 210px;
  overflow-y: auto;
  padding-right: 2px;
}
.bag-inner::-webkit-scrollbar { width: 5px; }
.bag-inner::-webkit-scrollbar-thumb { background: rgba(111, 233, 255, 0.25); border-radius: 4px; }

.bag-empty {
  padding: 16px 0;
  text-align: center;
  font-size: 11px;
  letter-spacing: 1px;
  color: rgba(233, 238, 251, 0.38);
}

.bag-line {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 9px;
  padding: 8px 10px;
  border-radius: 9px;
  background: rgba(8, 9, 22, 0.5);
  border: 1px solid rgba(111, 233, 255, 0.12);
}
.bl-badge {
  flex-shrink: 0;
  padding: 2px 7px;
  border: 1px solid;
  border-radius: 999px;
  font-size: 10px;
  letter-spacing: 1px;
}
.bl-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.bl-name {
  font-size: 12px;
  color: #f0e4c4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.bl-name i { font-style: normal; color: #8fa; font-size: 11px; }
.bl-sub { font-size: 10px; letter-spacing: 0.5px; color: #7d89ad; }
.bl-btn {
  flex-shrink: 0;
  padding: 5px 11px;
  border: 1px solid rgba(232, 198, 107, 0.5);
  border-radius: 999px;
  background: rgba(232, 198, 107, 0.08);
  color: var(--gold, #e8c66b);
  font-family: inherit;
  font-size: 11px;
  letter-spacing: 1px;
  cursor: pointer;
  transition: background 0.2s, color 0.2s, border-color 0.2s;
}
.bl-btn:hover { background: rgba(232, 198, 107, 0.22); }
.bl-btn.off { border-color: rgba(224, 140, 140, 0.5); color: #e0a0a0; background: rgba(224, 140, 140, 0.08); }
.bl-btn.off:hover { background: rgba(224, 140, 140, 0.2); }

.bag-tip {
  margin-top: 8px;
  font-size: 10px;
  letter-spacing: 0.5px;
  line-height: 1.6;
  color: rgba(233, 238, 251, 0.38);
}

/* ---------- 背包 ---------- */
.bag-grid {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.bag-item {
  display: grid;
  grid-template-columns: 26px 1fr auto auto;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  border-radius: 10px;
  background: rgba(8, 9, 22, 0.5);
  border: 1px solid rgba(111, 233, 255, 0.12);
  transition: 0.2s;
}

.bag-item.none {
  opacity: 0.5;
}

.bi-ico {
  text-align: center;
  color: var(--gold, #e8c66b);
  font-size: 14px;
}

.bi-name {
  font-size: 13px;
  letter-spacing: 1px;
}

.bi-val {
  font-size: 15px;
  font-weight: 600;
  color: var(--gold, #e8c66b);
}

.bi-use {
  font-size: 10px;
  color: rgba(233, 238, 251, 0.38);
}

/* ---------- 工坊 ---------- */
.work-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.work-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 13px 10px;
  border-radius: 11px;
  border: 1px solid rgba(201, 164, 106, 0.4);
  background: linear-gradient(160deg, rgba(201, 164, 106, 0.12), rgba(8, 9, 22, 0.6));
  color: #f2df9e;
  font-family: inherit;
  cursor: pointer;
  transition: 0.22s;
}

.work-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 0 18px rgba(201, 164, 106, 0.2);
  border-color: rgba(201, 164, 106, 0.7);
}

.work-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.work-btn.soul {
  grid-column: 1 / -1;
  border-color: rgba(184, 166, 255, 0.45);
  background: linear-gradient(160deg, rgba(184, 166, 255, 0.14), rgba(8, 9, 22, 0.6));
  color: #d9c8ff;
}

.work-btn.soul:hover:not(:disabled) {
  border-color: rgba(184, 166, 255, 0.8);
  box-shadow: 0 0 18px rgba(184, 166, 255, 0.25);
}

.work-btn.soul .wb-gain {
  color: #c9a6ff;
}

.work-btn.break {
  grid-column: 1 / -1;
  border-color: rgba(232, 198, 107, 0.5);
  background: linear-gradient(160deg, rgba(232, 198, 107, 0.14), rgba(8, 9, 22, 0.6));
  color: #f2d98a;
}

.work-btn.break:hover:not(:disabled) {
  border-color: var(--gold, #e8c66b);
  box-shadow: 0 0 18px rgba(232, 198, 107, 0.3);
}

.work-btn.break .wb-cost {
  color: rgba(242, 217, 138, 0.85);
}

.work-btn.break .wb-gain {
  color: #e8c66b;
}

.wb-name {
  font-size: 14px;
  letter-spacing: 2px;
}

.wb-cost {
  font-size: 11px;
  color: rgba(233, 238, 251, 0.55);
}

.wb-gain {
  font-size: 11px;
  color: rgba(138, 255, 196, 0.8);
}

.work-tip {
  margin-top: 10px;
  font-size: 11px;
  letter-spacing: 1px;
  color: rgba(255, 106, 138, 0.55);
  text-align: center;
}

/* ---------- 域外前行 ---------- */
.roam-panel {
  display: flex;
  flex-direction: column;
  align-items: stretch;
}

.roam-desc {
  font-size: 13px;
  letter-spacing: 1.5px;
  line-height: 2;
  color: rgba(233, 238, 251, 0.72);
}

.aura-hint {
  margin-top: 12px;
  padding: 10px 14px;
  border-radius: 10px;
  font-size: 12px;
  letter-spacing: 1.5px;
  line-height: 1.8;
  background: rgba(125, 255, 158, 0.07);
  border: 1px solid rgba(125, 255, 158, 0.3);
  color: rgba(138, 255, 196, 0.9);
}

.aura-hint.kill {
  background: rgba(255, 106, 138, 0.07);
  border-color: rgba(255, 106, 138, 0.3);
  color: rgba(255, 140, 165, 0.9);
}

.roam-btn {
  margin-top: 16px;
  padding: 14px 22px;
  border-radius: 12px;
  border: 1px solid rgba(232, 198, 107, 0.55);
  background: linear-gradient(100deg, rgba(232, 198, 107, 0.18), rgba(58, 42, 107, 0.35));
  color: var(--gold, #e8c66b);
  font-family: inherit;
  font-size: 16px;
  letter-spacing: 4px;
  cursor: pointer;
  transition: 0.22s;
}

.roam-btn:hover {
  transform: translateY(-1px);
  color: #1a1023;
  background: linear-gradient(100deg, var(--gold, #e8c66b), #ffe9a8 55%, var(--cyan, #6fe9ff));
  box-shadow: 0 6px 26px rgba(232, 198, 107, 0.28);
  border-color: transparent;
}

.roam-tip {
  margin-top: 12px;
  text-align: center;
  font-size: 12px;
  letter-spacing: 1px;
  color: rgba(233, 238, 251, 0.45);
}

/* ---------- 弹窗 ---------- */
.vd-mask {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: grid;
  place-items: center;
  background: rgba(4, 5, 12, 0.68);
  backdrop-filter: blur(4px);
}

.vd-modal {
  width: min(440px, calc(100vw - 44px));
  padding: 28px 24px 22px;
  border-radius: 18px;
  background: linear-gradient(160deg, rgba(24, 26, 54, 0.97), rgba(8, 9, 22, 0.98));
  border: 1px solid rgba(232, 198, 107, 0.5);
  box-shadow: 0 22px 60px rgba(0, 0, 0, 0.65), 0 0 34px rgba(232, 198, 107, 0.16);
  text-align: center;
}

.ev-modal {
  width: min(480px, calc(100vw - 44px));
}

.enc-tag {
  font-size: 12px;
  letter-spacing: 3px;
  color: rgba(111, 233, 255, 0.85);
}

.enc-title {
  margin-top: 8px;
  font-family: var(--font-display, inherit);
  font-size: 22px;
  letter-spacing: 4px;
  color: var(--gold, #e8c66b);
  text-shadow: 0 0 16px rgba(232, 198, 107, 0.4);
}

.enc-realm {
  margin-top: 8px;
  font-size: 12px;
  letter-spacing: 1px;
  color: rgba(233, 238, 251, 0.55);
  line-height: 1.8;
}

.tag-crush {
  color: #8affc4;
}

.tag-risk {
  color: #ff6a8a;
}

.enc-text {
  margin-top: 12px;
  padding: 12px 14px;
  border-radius: 10px;
  background: rgba(8, 9, 22, 0.55);
  border: 1px solid rgba(111, 233, 255, 0.14);
  font-size: 13px;
  letter-spacing: 1.5px;
  line-height: 1.9;
  color: rgba(233, 238, 251, 0.78);
}

.enc-opts {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 16px;
}

.enc-btn {
  padding: 12px 16px;
  border-radius: 11px;
  border: 1px solid rgba(111, 233, 255, 0.3);
  background: linear-gradient(160deg, rgba(58, 42, 107, 0.32), rgba(8, 9, 22, 0.6));
  color: #e9eefb;
  font-family: inherit;
  font-size: 14px;
  letter-spacing: 2px;
  cursor: pointer;
  transition: 0.22s;
}

.enc-btn:hover {
  transform: translateY(-1px);
  border-color: rgba(232, 198, 107, 0.6);
  color: var(--gold, #e8c66b);
  box-shadow: 0 0 20px rgba(232, 198, 107, 0.18);
}

.enc-btn.leave {
  border-color: rgba(111, 233, 255, 0.22);
  color: rgba(233, 238, 251, 0.7);
}

.enc-btn.leave:hover {
  border-color: rgba(111, 233, 255, 0.5);
  color: rgba(111, 233, 255, 0.95);
  box-shadow: 0 0 16px rgba(111, 233, 255, 0.15);
}

/* ---------- 结果 ---------- */
.res-tag {
  font-size: 12px;
  letter-spacing: 3px;
  color: rgba(111, 233, 255, 0.85);
}

.res-text {
  margin-top: 14px;
  font-size: 14px;
  letter-spacing: 1.5px;
  line-height: 1.9;
  color: rgba(233, 238, 251, 0.88);
}

.res-parts {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 14px;
}

.res-part {
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 12px;
  letter-spacing: 1px;
  color: #8affc4;
  background: rgba(125, 255, 158, 0.08);
  border: 1px solid rgba(125, 255, 158, 0.35);
}

.res-part.bad {
  color: #ff6a8a;
  background: rgba(255, 106, 138, 0.08);
  border-color: rgba(255, 106, 138, 0.35);
}

.res-hint {
  margin-top: 14px;
  font-size: 12px;
  letter-spacing: 1px;
  line-height: 1.8;
  color: rgba(184, 166, 255, 0.85);
  font-style: italic;
}

.res-btn {
  margin-top: 20px;
  padding: 9px 30px;
  border-radius: 10px;
  border: 1px solid rgba(232, 198, 107, 0.45);
  background: rgba(232, 198, 107, 0.12);
  color: var(--gold, #e8c66b);
  font-family: inherit;
  font-size: 14px;
  letter-spacing: 4px;
  cursor: pointer;
  transition: 0.22s;
}

.res-btn:hover {
  color: #1a1023;
  background: linear-gradient(100deg, var(--gold, #e8c66b), #ffe9a8 60%, var(--cyan, #6fe9ff));
  border-color: transparent;
}

/* ---------- 丹炉弹窗 ---------- */
.alch-modal {
  width: min(560px, calc(100vw - 40px));
  max-height: min(86vh, 880px);
  overflow-y: auto;
}

.alch-head .alch-exp {
  margin-top: 6px;
  font-size: 12px;
  letter-spacing: 1px;
  color: rgba(233, 238, 251, 0.6);
}

.alch-head .alch-exp b {
  font-size: 15px;
  color: #8affc4;
}

.alch-head .alch-exp b.violet {
  color: #c9a6ff;
}

.alch-soul-tip {
  margin-top: 7px;
  font-size: 11px;
  letter-spacing: 1px;
  line-height: 1.7;
  color: rgba(201, 166, 255, 0.7);
}

.uplift-toggle {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: 12px;
  padding: 9px 12px;
  border-radius: 10px;
  border: 1px solid rgba(184, 166, 255, 0.25);
  background: rgba(184, 166, 255, 0.06);
  text-align: left;
  cursor: pointer;
  transition: 0.2s;
}

.uplift-toggle.on {
  border-color: rgba(232, 198, 107, 0.55);
  background: rgba(232, 198, 107, 0.1);
}

.uplift-toggle input {
  display: none;
}

.ut-box {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  display: grid;
  place-items: center;
  border-radius: 6px;
  border: 1px solid rgba(184, 166, 255, 0.5);
  font-size: 12px;
  color: rgba(201, 166, 255, 0.5);
}

.uplift-toggle.on .ut-box {
  border-color: var(--gold, #e8c66b);
  color: var(--gold, #e8c66b);
  box-shadow: 0 0 12px rgba(232, 198, 107, 0.35);
}

.ut-text {
  font-size: 11px;
  letter-spacing: 1px;
  line-height: 1.7;
  color: rgba(233, 238, 251, 0.72);
}

.alch-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 14px;
  text-align: left;
}

.alch-row {
  padding: 10px 13px;
  border-radius: 11px;
  background: rgba(8, 9, 22, 0.5);
  border: 1px solid rgba(232, 198, 107, 0.28);
  transition: 0.2s;
}

.alch-row.locked {
  opacity: 0.5;
  border-color: rgba(111, 233, 255, 0.14);
}

.alch-row.poor {
  border-color: rgba(255, 106, 138, 0.3);
}

.ar-line1 {
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.ar-grade {
  font-family: var(--font-display, inherit);
  font-size: 14px;
  letter-spacing: 2px;
  color: var(--gold, #e8c66b);
}

.ar-name {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 2px;
  color: rgba(233, 238, 251, 0.92);
}

.ar-rate {
  margin-left: auto;
  font-size: 11px;
  color: rgba(138, 255, 196, 0.85);
}

.ar-line2 {
  display: flex;
  gap: 16px;
  margin-top: 5px;
  font-size: 11px;
  color: rgba(233, 238, 251, 0.5);
}

.ar-line3 {
  margin-top: 9px;
}

.ar-lock {
  font-size: 11px;
  letter-spacing: 1px;
  color: rgba(111, 233, 255, 0.75);
}

.ar-lock.weak {
  color: #ff9fb4;
}

.ar-btn {
  width: 100%;
  padding: 8px 0;
  border-radius: 9px;
  border: 1px solid rgba(232, 198, 107, 0.5);
  background: linear-gradient(100deg, rgba(232, 198, 107, 0.16), rgba(58, 42, 107, 0.35));
  color: var(--gold, #e8c66b);
  font-family: inherit;
  font-size: 13px;
  letter-spacing: 3px;
  cursor: pointer;
  transition: 0.2s;
}

.ar-btn:hover:not(:disabled) {
  color: #1a1023;
  background: linear-gradient(100deg, var(--gold, #e8c66b), #ffe9a8 55%, var(--cyan, #6fe9ff));
  border-color: transparent;
}

.ar-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.alch-tip {
  margin-top: 14px;
  font-size: 11px;
  letter-spacing: 1px;
  line-height: 1.8;
  color: rgba(255, 106, 138, 0.6);
  text-align: center;
}

/* ---------- 丹成异象提示 ---------- */
.res-extra {
  margin-top: 10px;
  padding: 9px 14px;
  border-radius: 10px;
  font-size: 12px;
  letter-spacing: 1px;
  line-height: 1.8;
  background: linear-gradient(100deg, rgba(232, 198, 107, 0.16), rgba(184, 166, 255, 0.14));
  border: 1px solid rgba(232, 198, 107, 0.45);
  color: var(--gold, #e8c66b);
  text-shadow: 0 0 12px rgba(232, 198, 107, 0.35);
}

/* ---------- 气泡提示 ---------- */
.vd-toast {
  position: fixed;
  left: 50%;
  bottom: 44px;
  transform: translate(-50%, 16px);
  z-index: 60;
  padding: 11px 24px;
  border-radius: 999px;
  background: rgba(10, 12, 26, 0.92);
  border: 1px solid rgba(232, 198, 107, 0.45);
  color: var(--gold, #e8c66b);
  font-size: 13px;
  letter-spacing: 1.5px;
  opacity: 0;
  pointer-events: none;
  transition: 0.3s;
}

.vd-toast.show {
  opacity: 1;
  transform: translate(-50%, 0);
}

/* ---------- 过渡 ---------- */
.fade-enter-active,
.fade-leave-active {
  transition: 0.25s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* ---------- 响应式 ---------- */
@media (max-width: 900px) {
  .vd-body {
    grid-template-columns: 1fr;
  }
}
</style>
