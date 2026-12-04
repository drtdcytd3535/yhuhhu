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
          </div>
          <div class="lingyun-row">
            <span class="lr-label">虚空灵蕴</span>
            <div class="lr-bar"><i :style="{ width: lingyunPct + '%' }"></i></div>
            <span class="lr-val">{{ cave.void.lingyun }} / {{ VOID_MAX }}</span>
          </div>
          <p class="lr-tip">虚空灵蕴独立成档 · 每一息漂泊自复（约每分钟 +{{ REGEN_PER_MIN }}）</p>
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

        <!-- 工坊 -->
        <div class="vd-panel">
          <div class="vp-head"><h3>虚空工坊</h3><span>材料回来即刻可用</span></div>
          <div class="work-grid">
            <button class="work-btn" :disabled="cave.void.herb < PILL_COST" @click="craftPill">
              <span class="wb-name">丹炉炼丹</span>
              <span class="wb-cost">消耗虚空灵草 ×{{ PILL_COST }}</span>
              <span class="wb-gain">成则战力 +{{ PILL_POWER }}</span>
            </button>
            <button class="work-btn" :disabled="cave.void.stone < FORGE_COST" @click="craftForge">
              <span class="wb-name">锻台铸器</span>
              <span class="wb-cost">消耗星陨矿石 ×{{ FORGE_COST }}</span>
              <span class="wb-gain">成则战力 +{{ FORGE_POWER }}</span>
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
          <button class="res-btn" @click="closeRes">领 悟</button>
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
  persistCave,
  addVoidExp
} from '../composables/useCave.js'

const emit = defineEmits(['back', 'toast'])

/* ==================== 常量 ==================== */
/** 域外前行：每次消耗虚空灵蕴 */
const ROAM_COST = 30
/** 灵蕴回复：每分钟 */
const REGEN_PER_MIN = 5
/** 丹炉：每次消耗虚空灵草 */
const PILL_COST = 3
/** 丹炉成功：战力所得 */
const PILL_POWER = 15
/** 锻台：每次消耗星陨矿石 */
const FORGE_COST = 3
/** 锻台成功：战力所得 */
const FORGE_POWER = 20
/** 工坊成功率 */
const CRAFT_RATE = 0.7
/** 踏天境（17）：传说级存在，极少概率刷出 */
const TATIAN_IDX = 17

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

/* ==================== 面板状态 ==================== */
const toastMsg = ref('')
const toastShow = ref(false)
let toastTimer = null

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

/** fx 生效（exp 走主页修为本账），返回提示文案列表 */
function applyFx(fx, mult = 1) {
  const parts = []
  for (const k of Object.keys(fx || {})) {
    let v = Math.floor(Number(fx[k]) || 0)
    if (!v) continue
    // 境界碾压：材料掉落翻倍（只乘材料，不乘修为 / 道心 / 战力）
    if (mult > 1 && k !== 'exp' && k !== 'daoxin' && k !== 'zhanli') v *= mult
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
const res = reactive({ open: false, tag: '', text: '', parts: [], hint: '' })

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

  if (isFight) cave.void.killActions++
  else if (o.kind === 'dao') cave.void.daoActions++

  if (isFight && enemy > 0) {
    if (selfIdx.value >= enemy + 2) {
      // 境界碾压：材料掉落翻倍
      parts = applyFx(o.fx, 2)
      hint = '【境界碾压】你修为高于对方，对手难以抵挡，材料尽数落入你手。'
      openResult({ tag: `${enc.metName} · 境界碾压`, text: '你境高一层如渊压顶，对方几无还手之力。' + o.text, parts, hint, bad: false })
    } else if (selfIdx.value < enemy) {
      // 强战重创：无所得，修为大损
      const loss = Math.max(30, Math.round(cave.exp * 0.15))
      addVoidExp(-loss)
      cave.void.daoxin = Math.max(0, cave.void.daoxin - 2)
      hint = '【境界差距悬殊】对方修为远高于你，强行出手风险极大，慎战！'
      openResult({
        tag: `${enc.metName} · 重创`,
        text: `你强行出手，被一击震伤，星海狼狈而退。修为 -${loss} · 道心 -2`,
        parts,
        hint,
        bad: true
      })
    } else {
      parts = applyFx(o.fx)
      openResult({ tag: `${enc.metName} · 交锋`, text: o.text, parts })
    }
  } else {
    // 论道 / 资源 / 离去
    parts = applyFx(o.fx)
    openResult({ tag: enc.metName + (isFight ? ' · 出手' : ''), text: o.text, parts })
  }

  persistCave()
  closeEnc()
}

function openResult({ tag, text, parts = [], hint = '', bad = false }) {
  res.open = true
  res.tag = tag
  res.text = text
  res.parts = parts.map((p) => ({ ...p, bad: p.bad || bad }))
  res.hint = hint
}

/* ==================== 工坊 ==================== */
function craftPill() {
  if (cave.void.herb < PILL_COST) {
    toast('虚空灵草不足 · 三株方可开炉')
    return
  }
  cave.void.herb -= PILL_COST
  if (Math.random() < CRAFT_RATE) {
    cave.void.zhanli += PILL_POWER
    persistCave()
    openResult({ tag: '丹炉 · 丹成', text: `药力缓缓化开，肉身随之变强，战力 +${PILL_POWER}。` })
  } else {
    persistCave()
    openResult({ tag: '丹炉 · 炸炉', text: '火候失衡，丹药化为飞灰，材料尽数损毁。', bad: true })
  }
}

function craftForge() {
  if (cave.void.stone < FORGE_COST) {
    toast('星陨矿石不足 · 三块方可开锻')
    return
  }
  cave.void.stone -= FORGE_COST
  if (Math.random() < CRAFT_RATE) {
    cave.void.zhanli += FORGE_POWER
    persistCave()
    openResult({ tag: '锻台 · 铸成', text: `兵器成型，锋芒内敛，战力 +${FORGE_POWER}。` })
  } else {
    persistCave()
    openResult({ tag: '锻台 · 锻毁', text: '熔炼失控，矿石尽数损毁。', bad: true })
  }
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
