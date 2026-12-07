<template>
  <div class="home">
    <!-- ============ 主页背景：与登录页共用同一套主视觉 ============ -->
    <div class="home-bg" aria-hidden="true">
      <!-- 登录 / 注册页的那张仙逆主视觉：底图 + 血色灵光 + 流光 + 灵烬 + 鼠标视差 -->
      <ArtBackground />
      <!-- 首页专用薄纱：只压一层轻暗，保证导航、标题与检索栏可读 -->
      <div class="home-veil"></div>
      <!-- 灵光粒子：浮尘 + 金色火星，随气息轻移 -->
      <BgParticles />
    </div>

    <!-- ================= 顶部导航栏 ================= -->
    <header class="nav">
      <div class="nav-inner">
        <!-- 品牌 -->
        <div class="logo" @click="backHome(); toast('已在仙门首页')">
          <span class="seal-mini">仙</span>
          <span class="logo-text">
            <b>仙逆</b>
            <i>XIAN&nbsp;NI</i>
          </span>
        </div>

        <!-- 主导航 -->
        <nav class="menu">
          <a
            v-for="m in menus"
            :key="m.key"
            class="menu-item"
            :class="{ active: activeMenu === m.key, external: m.href }"
            :title="m.href ? '前往腾讯视频观看《仙逆》动漫' : m.label"
            @click="goMenu(m)"
          >
            {{ m.label }}
            <svg v-if="m.href" class="ext" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M7 17 17 7" />
              <path d="M9 7h8v8" />
            </svg>
          </a>
        </nav>

        <!-- 用户区 -->
        <div class="nav-right">
          <!-- 后台管理系统入口：仅管理员权限（permission = 0）可见 -->
          <button
            v-if="isAdmin"
            class="admin-entry"
            title="前往仙门执事堂（后台管理）"
            @click="emit('admin')"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <rect x="3" y="3" width="7.5" height="9" rx="1.6" />
              <rect x="13.5" y="3" width="7.5" height="5.5" rx="1.6" />
              <rect x="13.5" y="11.5" width="7.5" height="9.5" rx="1.6" />
              <rect x="3" y="15" width="7.5" height="6" rx="1.6" />
            </svg>
            后台管理
          </button>

          <button class="icon-btn" title="搜索" @click="focusSearch">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
              <circle cx="11" cy="11" r="7" />
              <line x1="16.5" y1="16.5" x2="21" y2="21" />
            </svg>
          </button>

          <div class="user" :class="{ open: userOpen }">
            <button class="user-btn" @click="userOpen = !userOpen">
              <span class="avatar">{{ avatarText }}</span>
              <span class="uname">{{ username }}</span>
              <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            <transition name="drop">
              <div v-if="userOpen" class="dropdown">
                <div class="dd-head">
                  <span class="avatar big">{{ avatarText }}</span>
                  <div>
                    <p class="dd-name">{{ username }}</p>
                    <p class="dd-realm">{{ realmText }}</p>
                    <p class="dd-stone">◈ 灵石 {{ cave.stones }}</p>
                  </div>
                </div>
                <a class="dd-item" @click="enterCave()">我的洞府</a>
                <a class="dd-item" @click="enterBenzun()">本尊</a>
                <a class="dd-item" @click="soon('道号设置')">道号设置</a>
                <a class="dd-item" @click="enterMarket()">天宝坊市</a>
                <div class="dd-split"></div>
                <a class="dd-item danger" @click="onLogout">褪去此身 · 退出</a>
              </div>
            </transition>
          </div>
        </div>
      </div>
    </header>

    <!-- ================= 仙门首页 ================= -->
    <template v-if="view === 'home'">
      <!-- 搜索栏 -->
      <section class="search-sec">
      <p class="slogan">逆天改命 · 问道长生</p>
      <h1 class="s-title">寻你所欲，仙途无阻</h1>

      <form class="search-bar" @submit.prevent="doSearch()">
        <div class="type-select">
          <select v-model="searchType" @change="onTypeChange">
            <option value="全部">全部</option>
            <option v-for="c in topCategories" :key="c.id" :value="c.name">{{ c.name }}</option>
          </select>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>

        <input
          ref="searchInput"
          v-model="keyword"
          type="text"
          placeholder="检索功法、丹药、道友或洞天福地…"
          @keyup.enter="doSearch()"
        />

        <button type="submit" class="search-btn" :disabled="loading">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <circle cx="11" cy="11" r="7" />
            <line x1="16.5" y1="16.5" x2="21" y2="21" />
          </svg>
          {{ loading ? '检索中' : '搜 索' }}
        </button>
      </form>

      <div class="hots">
        <span class="hots-label">热搜</span>
        <button v-for="h in hots" :key="h" class="hot-chip" @click="quickSearch(h)">{{ h }}</button>
      </div>
    </section>

    <!-- ================= 分级分类导航 ================= -->
    <section class="cate-sec">
      <div class="cate-head">
        <span class="cate-label">分级分类</span>
        <button class="cate-reset" :class="{ on: !activeTopId && !activeCategoryId }" @click="resetCategory">
          全部
        </button>
      </div>

      <div class="cate-tops">
        <button
          v-for="c in topCategories"
          :key="c.id"
          class="cate-top"
          :class="{ on: activeTopId === c.id }"
          @click="pickTop(c)"
        >
          <span class="cate-ico">{{ c.icon || '·' }}</span>
          {{ c.name }}
          <em class="cate-count">{{ c.count }}</em>
        </button>
      </div>

      <transition name="fold">
        <div v-if="currentTop && currentTop.children && currentTop.children.length" class="cate-subs">
          <button
            v-for="s in currentTop.children"
            :key="s.id"
            class="cate-sub"
            :class="{ on: activeCategoryId === s.id }"
            @click="pickSub(s)"
          >
            {{ s.name }}
            <em class="cate-count">{{ s.count }}</em>
          </button>
        </div>
      </transition>
    </section>

    <!-- ================= 概览 ================= -->
    <section class="stats">
      <div class="stat" v-for="s in stats" :key="s.key || s.label">
        <span class="stat-ico">{{ s.ico }}</span>
        <div>
          <p class="stat-val">{{ s.value }}</p>
          <p class="stat-label">{{ s.label }}</p>
        </div>
      </div>
    </section>

    <!-- ================= 主体内容 ================= -->
    <section class="main-grid">
      <div class="col-left">
        <!-- 检索结果视图 -->
        <template v-if="searchResult">
          <div class="sec-head">
            <h2>检索结果</h2>
            <a @click="backToRecommend">← 返回荐读</a>
          </div>

          <div class="result-bar">
            <span class="rb-text">
              <b class="rb-kw">{{ searchResult.keyword || '全部分类' }}</b>
              <template v-if="searchResult.categoryPath"> · {{ searchResult.categoryPath }}</template>
              共 <b>{{ searchResult.total }}</b> 条
            </span>
            <div class="sorts">
              <button
                v-for="s in sorts"
                :key="s.key"
                class="sort-btn"
                :class="{ on: sortKey === s.key }"
                @click="changeSort(s.key)"
              >
                {{ s.label }}
              </button>
            </div>
          </div>

          <div v-if="searchResult.items.length" class="cards">
            <article
              v-for="c in searchResult.items"
              :key="c.id"
              class="card"
              @click="openDetail(c.id)"
            >
              <span class="card-tag">{{ c.tag || c.categoryName }}</span>
              <span v-if="c.price > 0" class="card-price">◈ {{ c.price }}</span>
              <h3>{{ c.title }}</h3>
              <p class="card-desc">{{ c.summary }}</p>
              <div class="card-foot">
                <span class="author">{{ c.categoryPath }}</span>
                <span class="hot">✦ {{ fmtHot(c.hot) }}</span>
              </div>
            </article>
          </div>
          <p v-else class="empty">
            此界暂无相符之物，道友可换个说法，或将检索范围改为「全部」再寻。
          </p>

          <div v-if="searchResult.pages > 1" class="pager">
            <button class="pg" :disabled="page <= 1" @click="goPage(page - 1)">上一页</button>
            <span class="pg-info">第 {{ page }} / {{ searchResult.pages }} 页</span>
            <button class="pg" :disabled="page >= searchResult.pages" @click="goPage(page + 1)">下一页</button>
          </div>
        </template>

        <!-- 荐读视图 -->
        <template v-else>
          <div class="sec-head">
            <h2>荐读{{ currentTop ? ' · ' + currentTop.name : '' }}</h2>
            <a @click="browseCategory">按分类浏览 →</a>
          </div>
          <div class="cards">
            <article
              v-for="c in recommendList"
              :key="c.id"
              class="card"
              @click="openDetail(c.id)"
            >
              <span class="card-tag">{{ c.tag || c.categoryName }}</span>
              <span v-if="c.price > 0" class="card-price">◈ {{ c.price }}</span>
              <h3>{{ c.title }}</h3>
              <p class="card-desc">{{ c.summary }}</p>
              <div class="card-foot">
                <span class="author">{{ c.author }}</span>
                <span class="hot">✦ {{ fmtHot(c.hot) }}</span>
              </div>
            </article>
          </div>
        </template>
      </div>

      <aside class="col-right">
        <div class="panel">
          <div class="panel-head"><h2>阅览榜</h2><span>今日</span></div>
          <ul class="rank">
            <li v-for="(r, i) in rank" :key="r.id" @click="openDetail(r.id)">
              <span class="rank-no" :class="{ top: i < 3 }">{{ i + 1 }}</span>
              <span class="rank-name">{{ r.name }}</span>
              <span class="rank-realm">{{ fmtHot(r.hot) }}</span>
            </li>
          </ul>
          <p v-if="!rank.length" class="empty small">榜上尚空</p>
        </div>

        <div class="panel">
          <div class="panel-head"><h2>宗门公告</h2><span>仙历</span></div>
          <ul class="notice">
            <li v-for="n in notices" :key="n.id">
              <span class="dot"></span>
              <p>{{ n.text }}</p>
              <span class="date">{{ n.date }}</span>
            </li>
          </ul>
          <p v-if="!notices.length" class="empty small">暂无公告</p>
        </div>
      </aside>
    </section>
    </template>

    <!-- ================= 我的洞府 / 修炼 ================= -->
    <CultivatePanel
      v-else-if="view === 'train'"
      :username="username"
      @back="backHome"
      @toast="toast"
    />

    <MarketPanel
      v-else-if="view === 'market'"
      :username="username"
      :categories="categories"
      @back="backHome"
      @open="openDetail"
      @toast="toast"
    />

    <VoidPanel
      v-else-if="view === 'void'"
      :username="username"
      @back="backHome"
      @toast="toast"
    />

    <CavePanel
      v-else
      :username="username"
      :anime-url="ANIME_URL"
      @back="backHome"
      @open="openDetail"
      @toast="toast"
      @benzun="enterBenzun"
    />

    <!-- ================= 页脚 ================= -->
    <footer class="foot">
      <span class="foot-seal">仙逆</span>
      <p>仙门立于云端 · 道友共此长生</p>
      <p class="copy">© 2026 仙逆 · 问道长生　|　国风演示项目</p>
    </footer>

    <!-- ================= 详情弹窗 ================= -->
    <transition name="fade">
      <div v-if="detail" class="mask" @click.self="closeDetail">
        <div class="detail">
          <button class="dt-close" @click="closeDetail">✕</button>
          <p class="dt-path">{{ detail.categoryPath }}</p>
          <h3 class="dt-title">{{ detail.title }}</h3>
          <p class="dt-summary">{{ detail.summary }}</p>
          <div class="dt-tags">
            <span v-for="t in detail.tags" :key="t" class="dt-tag">{{ t }}</span>
          </div>

          <!-- 功法 / 丹药战斗属性：购入后计入洞府总属性 -->
          <div v-if="detailStats.length" class="dt-stats">
            <span>战斗加成</span>
            <span v-for="s in detailStats" :key="s.key" class="dt-stat">
              {{ s.ico }} {{ s.name }} +{{ s.value }}
            </span>
            <em>购入后计入洞府总属性</em>
          </div>

          <!-- 未购入：功法 / 丹药需以灵石换取（购入按钮在下方的操作区，占原收藏之位） -->
          <div v-if="detail.locked" class="dt-locked">
            <p class="lock-ico">◈</p>
            <p class="lock-text">此{{ detail.categoryName }}乃仙门秘藏，须以灵石为聘方可开卷</p>
            <p class="lock-price">◈ {{ detail.price }} 灵石</p>
            <p class="lock-have">吾之灵石 · ◈ {{ cave.stones }}</p>
            <p class="lock-tip">灵石可于洞府签到、修炼积攒；一经购入，永久可阅</p>
          </div>
          <div v-else class="dt-body">{{ detail.content }}</div>

          <!-- 道友录：结交即得其流派功法（结交按钮置于下方操作区，占原收藏之位） -->
          <div v-if="detail.topCategory === '道友'" class="dt-friend">
            <template v-if="detail.befriended">
              <span class="friend-state">✦ 已结为道友 · 其功法已入藏书阁</span>
            </template>
            <template v-else>
              <p class="friend-tip">与其结交，可得其流派功法一门 · 每位道友仅可结交一次</p>
            </template>
            <button v-if="friendGift" class="friend-gift" @click="openGift">
              研读《{{ friendGift.title }}》 →
            </button>
          </div>

          <!-- 洞天福地：在此入定三十息，得修为七十（每处洞天每日一次） -->
          <div v-if="detail.topCategory === '洞天'" class="dt-train">
            <template v-if="isCaveTrained(detail.id)">
              <span class="train-state">✦ 今日已在此洞天入定 · 明日再来</span>
            </template>
            <template v-else>
              <p class="train-tip">
                于此洞天拂尘入定三十息，可得修为 +{{ CAVE_TRAIN_REWARD }} · 每处洞天每日仅可修炼一次
              </p>
              <button
                class="train-btn"
                :class="{ running: trainRunning }"
                @click="trainRunning ? cancelCaveTrain() : startCaveTrain()"
              >
                {{ trainRunning ? `入定中 · 余 ${trainLeft} 息（点击中止）` : '在此修炼' }}
              </button>
              <div v-if="trainRunning" class="train-bar">
                <i :style="{ width: trainPct + '%' }"></i>
              </div>
            </template>
          </div>

          <div class="dt-acts">
            <!-- 论道台：原「收藏」改称「感悟」，所悟之文仍存入洞府藏书阁 -->
            <button
              v-if="!detail.locked && detail.topCategory === '论道'"
              class="dt-act"
              :class="{ on: isFav(detail.id) }"
              @click="toggleFav(detail)"
            >
              {{ isFav(detail.id) ? '✦ 已有所悟' : '✎ 感悟此文' }}
            </button>
            <!-- 道友录：结交占用原收藏之位，不再单独收藏 -->
            <template v-else-if="detail.topCategory === '道友'">
              <button v-if="detail.befriended" class="dt-act on" disabled>✦ 已结为道友</button>
              <button v-else class="dt-act" :disabled="befriending" @click="befriendDetail">
                {{ befriending ? '论道中…' : '结为道友' }}
              </button>
            </template>
            <!-- 功法 / 丹药：原「收藏」改为「购买」，未购入即以灵石购入，已购入显示已入囊中 -->
            <template v-else-if="detail.price > 0">
              <button v-if="detail.locked" class="dt-act" :disabled="buying || cave.stones < detail.price" @click="buyDetail">
                {{
                  buying
                    ? '交易中…'
                    : cave.stones < detail.price
                      ? `灵石不足 · ◈ ${detail.price}`
                      : `◈ ${detail.price} · 灵石购入`
                }}
              </button>
              <button v-else class="dt-act on" disabled>◈ {{ detail.price }} · 已入囊中</button>
            </template>
            <!-- 其它免费内容：仍可收入藏书阁 -->
            <button
              v-else-if="!detail.locked && detail.topCategory !== '洞天'"
              class="dt-act"
              :class="{ on: isFav(detail.id) }"
              @click="toggleFav(detail)"
            >
              {{ isFav(detail.id) ? '★ 已藏于阁' : '☆ 收入藏书阁' }}
            </button>
            <button class="dt-act ghost" @click="closeDetail(); enterCave()">我的洞府 →</button>
          </div>

          <div class="dt-foot">
            <span>出处 · {{ detail.author }}</span>
            <span>热度 {{ fmtHot(detail.hot) }}</span>
            <span>查阅 {{ detail.views }}</span>
            <span v-if="detail.price > 0" class="dt-price">
              ◈ {{ detail.price }}{{ detail.locked ? '' : ' · 已入囊中' }}
            </span>
          </div>
        </div>
      </div>
    </transition>

    <!-- 气泡提示 -->
    <div class="toast" :class="{ show: toastShow }">{{ toastMsg }}</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import CavePanel from './CavePanel.vue'
import CultivatePanel from './CultivatePanel.vue'
import MarketPanel from './MarketPanel.vue'
import VoidPanel from './VoidPanel.vue'
import BgParticles from './BgParticles.vue'
import ArtBackground from './ArtBackground.vue'
import { cave, realm, initCave, clearCave, isFav, addFav, addGiftFav, removeFav, pushHistory, setStones, setExp, STAT_DEFS, contentStats, loadOwnedContent } from '../composables/useCave.js'
import { clearSect } from '../composables/useSect.js'

const props = defineProps({
  username: { type: String, default: '道友' },
  // 权限：1 默认（普通道友）/ 0 管理员；只有管理员能看到后台管理入口
  permission: { type: [Number, String], default: 1 }
})
const emit = defineEmits(['logout', 'admin', 'benzun', 'entry-fx'])

/** 是否管理员（permission = 0） */
const isAdmin = computed(() => Number(props.permission) === 0)

/* ---------------- 视图：仙门首页 / 修炼 / 我的洞府 ---------------- */
const view = ref('home')

function enterCave() {
  view.value = 'cave'
  activeMenu.value = 'mine'
  userOpen.value = false
  window.scrollTo({ top: 0 })
}

/** 本尊・古神苦修：整页切换，与后台管理系统同款跳转方式 */
function enterBenzun() {
  userOpen.value = false
  emit('benzun')
}

/** 修炼台：三课小游戏，所得修为直接入洞府账 */
function enterTrain() {
  view.value = 'train'
  activeMenu.value = 'train'
  userOpen.value = false
  window.scrollTo({ top: 0 })
}

/** 探险：域外虚空漫游，星海漂泊寻机缘 */
function enterVoid() {
  view.value = 'void'
  activeMenu.value = 'void'
  userOpen.value = false
  window.scrollTo({ top: 0 })
}

/** 天宝坊市：原功法阁 + 丹阁 + 商店三处并为一市，三阁功能各自保留 */
function enterMarket() {
  view.value = 'market'
  activeMenu.value = 'market'
  userOpen.value = false
  window.scrollTo({ top: 0 })
}

function backHome() {
  // 从洞府/修炼/坊市等视图回到首页时，播一次入场特效
  const wasAway = view.value !== 'home'
  view.value = 'home'
  activeMenu.value = 'home'
  window.scrollTo({ top: 0 })
  if (wasAway) emit('entry-fx')
}

/* ---------------- 导航 ---------------- */
// 腾讯视频《仙逆》动漫 · 专辑页（入口已移入「我的洞府」页内）
const ANIME_URL = 'https://v.qq.com/x/cover/mzc00200aaogpgh.html'

const menus = [
  { key: 'home', label: '首页' },
  { key: 'market', label: '天宝坊市' },
  { key: 'cave', label: '洞天福地', type: '洞天' },
  { key: 'friend', label: '道友录', type: '道友' },
  { key: 'dao', label: '论道台', type: '论道' },
  { key: 'train', label: '修炼' },
  { key: 'void', label: '探险' },
  { key: 'mine', label: '我的洞府' },
  { key: 'benzun', label: '本尊' }
]
const activeMenu = ref('home')
const userOpen = ref(false)

function goMenu(m) {
  // 外链：新标签页打开腾讯视频《仙逆》动漫，当前仙门不受影响
  if (m.href) {
    window.open(m.href, '_blank', 'noopener,noreferrer')
    toast('正在开启腾讯视频 · 《仙逆》动漫')
    return
  }
  // 我的洞府：切到洞府视图
  if (m.key === 'mine') {
    enterCave()
    return
  }
  // 修炼：切到修炼台
  if (m.key === 'train') {
    enterTrain()
    toast('已入「修炼」 · 三课可修')
    return
  }
  // 探险：切到域外虚空漫游
  if (m.key === 'void') {
    enterVoid()
    toast('已入「探险」 · 域外虚空漫游')
    return
  }
  // 本尊：切到本尊古神苦修
  if (m.key === 'benzun') {
    enterBenzun()
    toast('已入「本尊」 · 古神苦修之地')
    return
  }
  // 天宝坊市：功法阁 / 丹阁 / 商店并为一市，切到坊市视图
  if (m.key === 'market') {
    enterMarket()
    toast('已入「天宝坊市」 · 功法丹药法宝，灵石皆可易')
    return
  }
  if (m.key === 'home') {
    backHome()
    toast('已归仙门首页')
    return
  }
  // 洞天福地 / 道友录 / 论道台 → 回到首页视图并按对应顶级分类浏览
  if (m.type) {
    const top = topCategories.value.find((c) => c.name === m.type)
    if (top) {
      view.value = 'home'
      activeMenu.value = m.key
      searchResult.value = null
      pickTop(top, false)
      loadRecommend()
      toast(`已入「${m.label}」`)
      return
    }
  }
  // 其余世界尚未开辟
  toast(`「${m.label}」此界尚未开辟`)
}

/* ---------------- 后端数据 ---------------- */
const loading = ref(false)
const stats = ref([])
const categories = ref([])
const recommend = ref([])
const rank = ref([])
const notices = ref([])
const hots = ref([])

/** 顶级分类（含子分类与数量） */
const topCategories = computed(() => categories.value)
/** 当前选中的顶级分类 */
const currentTop = computed(() => categories.value.find((c) => c.id === activeTopId.value) || null)

/* ---------------- 分类导航状态 ---------------- */
const activeTopId = ref(null)
const activeCategoryId = ref(null)

/* ---------------- 搜索状态 ---------------- */
const searchInput = ref(null)
const keyword = ref('')
const searchType = ref('全部')
const searchResult = ref(null)
const page = ref(1)
const size = 9
const sortKey = ref('hot')
const sorts = [
  { key: 'hot', label: '热度' },
  { key: 'new', label: '最新' },
  { key: 'view', label: '查阅' }
]

/** 荐读视图：选中分类时展示该分类下的内容，否则展示后端荐读 */
const recommendList = computed(() => recommend.value)

/** 统一请求封装：返回 data 字段，失败时提示 */
async function api(path) {
  try {
    const res = await fetch(path)
    if (!res.ok) throw new Error('HTTP ' + res.status)
    const body = await res.json()
    if (!body.success) {
      toast(body.message || '仙门暂无回应')
      return null
    }
    return body.data
  } catch (e) {
    toast('仙门暂时无应，请稍后再试')
    return null
  }
}

/** 拉取首页聚合数据 */
async function loadHome() {
  const data = await api('/api/home')
  if (!data) return
  stats.value = data.stats || []
  categories.value = data.categories || []
  recommend.value = data.recommended || []
  rank.value = data.rank || []
  notices.value = data.notices || []
}

/** 拉取热搜词 */
async function loadHots() {
  const data = await api('/api/search/hots?limit=6')
  if (data) hots.value = data
}

/* ---------------- 分级分类 ---------------- */
function pickTop(c, runSearch = true) {
  activeTopId.value = c.id
  activeCategoryId.value = null
  searchType.value = c.name
  if (runSearch) doSearch(true)
}

function pickSub(s) {
  activeCategoryId.value = s.id
  doSearch(true)
}

function resetCategory() {
  activeTopId.value = null
  activeCategoryId.value = null
  searchType.value = '全部'
  searchResult.value = null
  keyword.value = ''
  page.value = 1
  activeMenu.value = 'home'
}

/** 搜索栏上的大类下拉变化：同步分类导航 */
function onTypeChange() {
  activeCategoryId.value = null
  const top = topCategories.value.find((c) => c.name === searchType.value)
  activeTopId.value = top ? top.id : null
}

/** 按当前选中分类浏览 */
function browseCategory() {
  if (!activeTopId.value && !activeCategoryId.value) {
    toast('请先在上方选择一个分类')
    return
  }
  doSearch(true)
}

/* ---------------- 检索 ---------------- */
async function doSearch(ignoreKeyword = false) {
  const kw = keyword.value.trim()
  const hasCategory = !!(activeCategoryId.value || activeTopId.value)
  if (!kw && !hasCategory && !ignoreKeyword) {
    toast('请先写下欲寻之物')
    searchInput.value?.focus()
    return
  }
  if (loading.value) return

  page.value = 1
  await fetchResults()
}

async function fetchResults() {
  loading.value = true
  const params = new URLSearchParams()
  if (keyword.value.trim()) params.set('keyword', keyword.value.trim())
  if (activeCategoryId.value) {
    params.set('categoryId', String(activeCategoryId.value))
  } else if (activeTopId.value) {
    params.set('categoryId', String(activeTopId.value))
  } else if (searchType.value && searchType.value !== '全部') {
    params.set('type', searchType.value)
  }
  params.set('page', String(page.value))
  params.set('size', String(size))
  params.set('sort', sortKey.value)

  const data = await api('/api/search?' + params.toString())
  loading.value = false
  if (!data) return
  searchResult.value = data
  if (data.total === 0) {
    toast('未寻得相符之物')
  } else {
    toast(`寻得 ${data.total} 条✓`)
  }
}

function goPage(p) {
  page.value = p
  fetchResults()
}

function changeSort(k) {
  sortKey.value = k
  if (searchResult.value) fetchResults()
}

function quickSearch(w) {
  keyword.value = w
  doSearch()
}

function focusSearch() {
  // 洞府视图里没有搜索框：先回首页再聚焦
  if (view.value !== 'home') {
    backHome()
    setTimeout(() => searchInput.value?.focus(), 60)
  } else {
    searchInput.value?.focus()
  }
  toast('请输入检索之词')
}

function backToRecommend() {
  searchResult.value = null
  keyword.value = ''
  page.value = 1
  loadRecommend()
}

/** 按当前分类重新取荐读（未选分类时回到后端荐读） */
async function loadRecommend() {
  const cid = activeCategoryId.value || activeTopId.value
  if (!cid) {
    const data = await api('/api/search?sort=hot&size=6')
    if (data) recommend.value = data.items
    return
  }
  const data = await api(`/api/search?categoryId=${cid}&sort=hot&size=6`)
  if (data) recommend.value = data.items
}

/* ---------------- 详情 ---------------- */
const detail = ref(null)

/** 详情中的战斗属性（功法 / 丹药购入后计入洞府总属性） */
const detailStats = computed(() => {
  const st = contentStats(detail.value)
  return STAT_DEFS.filter((d) => st[d.key] > 0).map((d) => ({ ...d, value: st[d.key] }))
})

async function openDetail(id) {
  const data = await api(`/api/content/${id}?username=${encodeURIComponent(props.username || '')}`)
  if (!data) return
  detail.value = data
  // 换了一位道友/一卷内容，清掉上一位所授功法提示
  friendGift.value = null
  // 换了一处洞天：上一处的入定计时作废
  stopCaveTrain()
  // 洞天福地：查询今日是否已在此处修炼
  if (data.topCategory === '洞天') loadCaveTrainToday()
  // 未购入的功法 / 丹药不记足迹，购入研读后才算开卷
  if (data.locked) return
  // 记入洞府足迹：首次研读另有修为与灵石进账
  const r = pushHistory({ id: data.id, title: data.title, categoryPath: data.categoryPath })
  if (r.first) toast(`首次研读 · 修为 +${r.exp}`)
}

/* ---------------- 洞天福地：在此修炼（三十息 · +70 修为） ---------------- */
/** 每次入定所得修为，与后端 CaveTrainController.REWARD 保持一致 */
const CAVE_TRAIN_REWARD = 70
/** 入定时长（秒），与后端 SECONDS 保持一致 */
const CAVE_TRAIN_SECONDS = 30

const trainRunning = ref(false)
const trainLeft = ref(CAVE_TRAIN_SECONDS)
/** 今日已入定的洞天内容 id（字符串，便于与 detail.id 比较） */
const caveTrainedIds = ref([])

/** 入定进度 0~100 */
const trainPct = computed(() => {
  const done = CAVE_TRAIN_SECONDS - trainLeft.value
  return Math.max(0, Math.min(100, (done / CAVE_TRAIN_SECONDS) * 100))
})

function isCaveTrained(id) {
  return id == null ? false : caveTrainedIds.value.includes(String(id))
}

let caveTrainTimer = null

/** 拉取今日已修炼的洞天列表（跨设备也一致，以数据库为准） */
async function loadCaveTrainToday() {
  try {
    const res = await fetch(`/api/cave/train/today?username=${encodeURIComponent(props.username || '')}`)
    const body = await res.json().catch(() => null)
    if (body?.success) {
      caveTrainedIds.value = (body.data?.ids || []).map(String)
    }
  } catch {
    /* 后端未启动时保持原状态 */
  }
}

/** 停止计时（不发奖励），用于关闭弹窗 / 切换内容 */
function stopCaveTrain() {
  if (caveTrainTimer) {
    clearInterval(caveTrainTimer)
    caveTrainTimer = null
  }
  trainRunning.value = false
  trainLeft.value = CAVE_TRAIN_SECONDS
}

function startCaveTrain() {
  const d = detail.value
  if (!d || d.topCategory !== '洞天' || trainRunning.value) return
  if (isCaveTrained(d.id)) {
    toast('今日已在此洞天修炼，明日再来')
    return
  }
  trainRunning.value = true
  trainLeft.value = CAVE_TRAIN_SECONDS
  clearInterval(caveTrainTimer)
  caveTrainTimer = setInterval(() => {
    trainLeft.value -= 1
    if (trainLeft.value <= 0) {
      clearInterval(caveTrainTimer)
      caveTrainTimer = null
      finishCaveTrain()
    }
  }, 1000)
}

/** 中途起身：作废本次入定 */
function cancelCaveTrain() {
  if (!trainRunning.value) return
  stopCaveTrain()
  toast('已起身离定 · 此番无功')
}

/** 三十息圆满：交后端结算，修为以云端为准 */
async function finishCaveTrain() {
  const d = detail.value
  trainRunning.value = false
  if (!d) return
  try {
    const res = await fetch(
      `/api/cave/train?username=${encodeURIComponent(props.username || '')}&contentId=${d.id}`,
      { method: 'POST' }
    )
    const body = await res.json().catch(() => null)
    if (!body?.success) {
      toast(body?.message || '此番入定未成，请稍后再试')
      loadCaveTrainToday()
      return
    }
    const r = body.data || {}
    // 修为由后端累加，返回累计值，同步回洞府
    if (r.exp != null) setExp(r.exp)
    caveTrainedIds.value = Array.from(new Set([...caveTrainedIds.value, String(d.id)]))
    const rw = r.reward ?? CAVE_TRAIN_REWARD
    const cur = realm.value
    toast(`${d.title} · 入定三十息，修为 +${rw}（${cur.name}${cur.suffix}第 ${cur.level} ${cur.unit}）`)
  } catch {
    toast('仙门暂时无应，请稍后再试')
  }
}

/* ---------------- 道友录：结交即得其功法 ---------------- */
const befriending = ref(false)
const friendGift = ref(null)

async function befriendDetail() {
  const d = detail.value
  if (!d || d.topCategory !== '道友' || d.befriended || befriending.value) return
  befriending.value = true
  try {
    const res = await fetch(`/api/friend/${d.id}/befriend?username=${encodeURIComponent(props.username || '')}`, {
      method: 'POST'
    })
    const body = await res.json().catch(() => null)
    if (!body?.success) {
      toast(body?.message || '结交未成，请稍后再试')
      return
    }
    const r = body.data
    d.befriended = true
    friendGift.value = r?.gift || null
    if (r?.gift) {
      // 所得功法入藏书阁，点「研读」可直接开卷
      const add = addGiftFav(r.gift)
      // 道友所授功法同样计入洞府总属性
      loadOwnedContent(props.username)
      toast(r.msg + (add.ok ? ' · 已收入藏书阁' : ''))
    } else {
      toast(r?.msg || '已结为道友')
    }
  } catch {
    toast('仙门暂时无应，请稍后再试')
  } finally {
    befriending.value = false
  }
}

function openGift() {
  if (friendGift.value?.id) openDetail(friendGift.value.id)
}

/* ---------------- 灵石购入（功法 / 丹药） ---------------- */
const buying = ref(false)

async function buyDetail() {
  const d = detail.value
  if (!d || !d.locked || buying.value) return
  buying.value = true
  try {
    const res = await fetch(`/api/content/${d.id}/buy?username=${encodeURIComponent(props.username || '')}`, {
      method: 'POST'
    })
    const body = await res.json().catch(() => null)
    if (body?.success) {
      // 以云端结算后的余额为准，同步洞府灵石
      if (body.data?.stones != null) setStones(body.data.stones)
      // 购入所得修为：后端已累加到 t_cave.exp，这里同步回洞府
      if (body.data?.exp != null) setExp(body.data.exp)
      // 秘卷已入囊中：刷新已得功法丹药，洞府总属性即时生效
      loadOwnedContent(props.username)
      const id = d.id
      detail.value = null
      await openDetail(id)
      // 提示放最后，避免被「首次研读」的轻提示覆盖
      toast(body.message || '灵石已付，秘卷归你')
    } else {
      toast(body?.message || '灵石不足，交易未成')
    }
  } catch {
    toast('仙门暂时无应，请稍后再试')
  } finally {
    buying.value = false
  }
}

function closeDetail() {
  stopCaveTrain()
  detail.value = null
}

/* ---------------- 展示辅助 ---------------- */
const avatarText = computed(() => (props.username || '道').charAt(0))
/** 境界取自洞府修为，随研读、签到、收录藏书同步增长 */
const realmText = computed(() => `${realm.value.name}境 · 第 ${realm.value.level} 重`)

/* ---------------- 洞府：藏书收录 / 论道感悟 ---------------- */
function toggleFav(item) {
  if (!item || item.id == null) return
  // 论道台称「感悟」，底层仍是藏书阁那一份存档（t_cave.favs_json）
  const insight = item.topCategory === '论道'
  if (isFav(item.id)) {
    removeFav(item.id)
    toast(insight ? '已散此悟' : '已移出藏书阁')
    return
  }
  const r = addFav(item)
  if (!r.ok) {
    toast(r.msg)
    return
  }
  toast(insight ? `感悟已录 · 修为 +${r.exp}` : `已收入藏书阁 · 修为 +${r.exp}`)
}

/** 热度千分位化简写：98000 → 9.8万 */
function fmtHot(n) {
  const v = Number(n || 0)
  if (v >= 10000) return (v / 10000).toFixed(1).replace(/\.0$/, '') + '万'
  return String(v)
}

/* ---------------- 提示 ---------------- */
const toastMsg = ref('')
const toastShow = ref(false)
let toastTimer

function toast(msg) {
  toastMsg.value = msg
  toastShow.value = true
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toastShow.value = false), 2000)
}

function soon(name) {
  toast(`「${name}」正在开辟之中`)
}

/* ---------------- 退出 ---------------- */
function onLogout() {
  userOpen.value = false
  emit('logout')
}

/* ---------------- 全局点击收起下拉 / ESC 关弹窗 ---------------- */
function onDocClick(e) {
  if (!e.target.closest('.user')) userOpen.value = false
}

function onKeydown(e) {
  if (e.key === 'Escape') {
    if (detail.value) closeDetail()
    else userOpen.value = false
  }
}

onMounted(async () => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKeydown)
  // 进入首页后允许纵向滚动
  document.body.classList.add('page-scroll')
  // 开辟（或载入）此道号的洞府
  initCave(props.username)
  // 开发态预览入口：?preview=cave 直达洞府、?preview=train 直达修炼台，仅开发环境生效
  if (import.meta.env.DEV) {
    const preview = new URLSearchParams(location.search).get('preview')
    if (preview === 'cave') view.value = 'cave'
    if (preview === 'market') {
      view.value = 'market'
      activeMenu.value = 'market'
    }
    if (preview === 'train') {
      view.value = 'train'
      activeMenu.value = 'train'
    }
    if (preview === 'void') {
      view.value = 'void'
      activeMenu.value = 'void'
    }
  }
  await Promise.all([loadHome(), loadHots()])
  toast(`✦ ${props.username} 道友，仙门已开 ✦`)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKeydown)
  clearTimeout(toastTimer)
  // 洞天入定计时器随页面卸载作废
  if (caveTrainTimer) {
    clearInterval(caveTrainTimer)
    caveTrainTimer = null
  }
  document.body.classList.remove('page-scroll')
  // 登出后仅清空内存态（数据库存档保留，换号登录不串数据）
  clearCave()
  clearSect()
})
</script>

<style scoped>
.home {
  position: relative;
  z-index: 3;
  min-height: 100%;
  padding-bottom: 40px;
}

/* ================= 主页背景 ================= */
/* 固定铺满视口，内含登录页同款主视觉组件 ArtBackground。
 * 底图、灵光、流光、灵烬全部复用那一份，改图只需改 assets/hhh.jpg */
.home-bg {
  position: fixed;
  inset: 0;
  z-index: -1; /* 落在 .home 内容之下，但仍在本层叠上下文内，盖住旧的星野/远山 */
  overflow: hidden;
  pointer-events: none;
  background: #05060c;
}

/* 登录页里 ArtBackground 是 fixed 全屏；放进本层后改成铺满这一层即可 */
.home-bg :deep(.art-bg) {
  position: absolute;
  inset: 0;
  z-index: 0;
}

.home-bg :deep(.bg-particles) {
  z-index: 2;
}

/* 首页专用薄纱：叠在登录页自带暗角之上，只补导航与英雄区的一点压暗，
 * 比原来的整块深色纱罩轻得多，主视觉仍看得清 */
.home-veil {
  position: absolute;
  inset: 0;
  z-index: 1;
  background:
    linear-gradient(
      180deg,
      rgba(5, 6, 12, 0.7) 0%,
      rgba(5, 6, 12, 0.26) 118px,
      rgba(5, 6, 12, 0.2) 52%,
      rgba(5, 6, 12, 0.58) 100%
    ),
    radial-gradient(98% 78% at 50% 36%, rgba(5, 6, 12, 0.02), rgba(5, 6, 12, 0.3));
}

/* ================= 导航栏 ================= */
.nav {
  position: sticky;
  top: 0;
  z-index: 20;
  background: linear-gradient(180deg, rgba(8, 9, 22, 0.92), rgba(8, 9, 22, 0.62));
  border-bottom: 1px solid rgba(111, 233, 255, 0.16);
  backdrop-filter: blur(14px);
}

.nav-inner {
  max-width: 1240px;
  margin: 0 auto;
  height: 68px;
  padding: 0 24px;
  display: flex;
  align-items: center;
  gap: 28px;
}

/* 品牌 */
.logo {
  display: flex;
  align-items: center;
  gap: 11px;
  cursor: pointer;
  user-select: none;
  flex-shrink: 0;
}

.seal-mini {
  width: 38px;
  height: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  font-family: var(--font-display);
  font-size: 22px;
  color: var(--gold);
  background: linear-gradient(160deg, rgba(232, 198, 107, 0.2), rgba(111, 233, 255, 0.08));
  border: 1px solid rgba(232, 198, 107, 0.45);
  box-shadow: 0 0 18px rgba(232, 198, 107, 0.25);
}

.logo-text {
  display: flex;
  flex-direction: column;
  line-height: 1.1;
}

.logo-text b {
  font-family: var(--font-display);
  font-size: 24px;
  letter-spacing: 5px;
  color: #fff;
  font-weight: 400;
  text-shadow: 0 0 16px rgba(111, 233, 255, 0.5);
}

.logo-text i {
  font-style: normal;
  font-size: 9px;
  letter-spacing: 3px;
  color: rgba(233, 238, 251, 0.42);
}

/* 菜单 */
.menu {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 1;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}

.menu::-webkit-scrollbar {
  display: none;
}

.menu-item {
  position: relative;
  padding: 8px 14px;
  font-size: 15px;
  letter-spacing: 2px;
  color: rgba(233, 238, 251, 0.72);
  border-radius: 9px;
  cursor: pointer;
  white-space: nowrap;
  transition: 0.22s;
}

.menu-item:hover {
  color: var(--cyan);
  background: rgba(111, 233, 255, 0.07);
}

.menu-item.active {
  color: var(--gold);
}

.menu-item.active::after {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 1px;
  width: 18px;
  height: 2px;
  border-radius: 2px;
  transform: translateX(-50%);
  background: linear-gradient(90deg, var(--gold), var(--cyan));
  box-shadow: 0 0 10px rgba(232, 198, 107, 0.8);
}

/* 外链菜单项（动漫 → 腾讯视频） */
.menu-item.external {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: rgba(232, 198, 107, 0.9);
  border: 1px solid rgba(232, 198, 107, 0.28);
  background: rgba(232, 198, 107, 0.06);
  padding: 7px 12px;
}

.menu-item.external:hover {
  color: #1a1023;
  background: linear-gradient(100deg, var(--gold), #ffe9a8 60%, var(--cyan));
  border-color: transparent;
  box-shadow:
    0 8px 22px rgba(232, 198, 107, 0.35),
    0 0 16px rgba(111, 233, 255, 0.25);
}

.menu-item .ext {
  width: 12px;
  height: 12px;
  opacity: 0.85;
  transition: 0.22s;
}

.menu-item.external:hover .ext {
  transform: translate(1px, -1px);
}

/* 用户区 */
.nav-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

/* 后台管理入口 */
.admin-entry {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 13px;
  border-radius: 10px;
  border: 1px solid rgba(232, 198, 107, 0.32);
  background: rgba(232, 198, 107, 0.07);
  color: rgba(232, 198, 107, 0.92);
  font-family: inherit;
  font-size: 14px;
  letter-spacing: 2px;
  white-space: nowrap;
  cursor: pointer;
  transition: 0.22s;
}

.admin-entry svg {
  width: 15px;
  height: 15px;
}

.admin-entry:hover {
  color: #1a1023;
  background: linear-gradient(100deg, var(--gold), #ffe9a8 60%, var(--cyan));
  border-color: transparent;
  box-shadow:
    0 8px 22px rgba(232, 198, 107, 0.32),
    0 0 16px rgba(111, 233, 255, 0.25);
}


.icon-btn {
  width: 38px;
  height: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  border: 1px solid rgba(160, 190, 230, 0.22);
  background: rgba(255, 255, 255, 0.04);
  color: rgba(233, 238, 251, 0.7);
  cursor: pointer;
  transition: 0.22s;
}

.icon-btn svg {
  width: 19px;
  height: 19px;
}

.icon-btn:hover {
  color: var(--cyan);
  border-color: rgba(111, 233, 255, 0.5);
  box-shadow: 0 0 16px rgba(111, 233, 255, 0.25);
}

.user {
  position: relative;
}

.user-btn {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 5px 12px 5px 5px;
  border-radius: 30px;
  border: 1px solid rgba(160, 190, 230, 0.22);
  background: rgba(255, 255, 255, 0.04);
  color: #e9eefb;
  font-family: inherit;
  font-size: 14px;
  letter-spacing: 1px;
  cursor: pointer;
  transition: 0.22s;
}

.user-btn:hover,
.user.open .user-btn {
  border-color: rgba(232, 198, 107, 0.6);
  box-shadow: 0 0 18px rgba(232, 198, 107, 0.22);
}

.avatar {
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-family: var(--font-display);
  font-size: 15px;
  color: #1a1023;
  background: linear-gradient(140deg, var(--gold), #ffe9a8 60%, var(--cyan));
  box-shadow: 0 0 12px rgba(232, 198, 107, 0.45);
}

.avatar.big {
  width: 40px;
  height: 40px;
  font-size: 20px;
}

.uname {
  max-width: 110px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chev {
  width: 14px;
  height: 14px;
  color: rgba(233, 238, 251, 0.5);
}

/* 下拉 */
.dropdown {
  position: absolute;
  right: 0;
  top: calc(100% + 10px);
  width: 210px;
  padding: 10px;
  border-radius: 14px;
  background: linear-gradient(160deg, rgba(20, 22, 46, 0.97), rgba(8, 9, 22, 0.98));
  border: 1px solid rgba(111, 233, 255, 0.25);
  box-shadow: 0 18px 50px rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(14px);
}

.dd-head {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 6px 6px 12px;
  border-bottom: 1px solid rgba(160, 190, 230, 0.14);
  margin-bottom: 6px;
}

.dd-name {
  font-size: 15px;
  color: #fff;
  letter-spacing: 1px;
}

.dd-realm {
  margin-top: 3px;
  font-size: 12px;
  color: rgba(233, 238, 251, 0.5);
}

.dd-stone {
  margin-top: 3px;
  font-size: 12px;
  letter-spacing: 1px;
  color: var(--gold);
}

.dd-item {
  display: block;
  padding: 9px 10px;
  border-radius: 9px;
  font-size: 14px;
  letter-spacing: 1px;
  color: rgba(233, 238, 251, 0.78);
  cursor: pointer;
  transition: 0.2s;
}

.dd-item:hover {
  color: var(--cyan);
  background: rgba(111, 233, 255, 0.08);
}

.dd-item.danger {
  color: rgba(255, 150, 150, 0.9);
}

.dd-item.danger:hover {
  background: rgba(255, 120, 120, 0.1);
  color: #ff9b9b;
}

.dd-split {
  height: 1px;
  margin: 6px 4px;
  background: rgba(160, 190, 230, 0.14);
}

.drop-enter-active,
.drop-leave-active {
  transition: 0.22s;
}

.drop-enter-from,
.drop-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* ================= 搜索区 ================= */
.search-sec {
  max-width: 1240px;
  margin: 0 auto;
  padding: 74px 24px 34px;
  text-align: center;
}

.slogan {
  font-size: 14px;
  letter-spacing: 10px;
  color: rgba(232, 198, 107, 0.85);
  margin-bottom: 16px;
}

.s-title {
  font-family: var(--font-display);
  font-size: 46px;
  font-weight: 400;
  letter-spacing: 8px;
  color: #fff;
  text-shadow:
    0 0 26px rgba(111, 233, 255, 0.45),
    0 0 60px rgba(232, 198, 107, 0.3);
  margin-bottom: 34px;
}

.search-bar {
  max-width: 740px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  border-radius: 16px;
  background: linear-gradient(160deg, rgba(20, 22, 46, 0.72), rgba(8, 9, 22, 0.78));
  border: 1px solid rgba(111, 233, 255, 0.28);
  box-shadow:
    0 18px 50px rgba(0, 0, 0, 0.5),
    inset 0 0 26px rgba(58, 42, 107, 0.28);
  backdrop-filter: blur(14px);
  transition: 0.28s;
}

.search-bar:focus-within {
  border-color: var(--cyan);
  box-shadow:
    0 0 0 3px rgba(111, 233, 255, 0.14),
    0 18px 60px rgba(0, 0, 0, 0.55),
    0 0 34px rgba(111, 233, 255, 0.25);
}

.type-select {
  position: relative;
  flex-shrink: 0;
}

.type-select select {
  appearance: none;
  padding: 12px 34px 12px 16px;
  border: none;
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.05);
  color: rgba(232, 198, 107, 0.95);
  font-family: inherit;
  font-size: 15px;
  letter-spacing: 2px;
  cursor: pointer;
  outline: none;
}

.type-select select option {
  background: #0b0c1c;
  color: #e9eefb;
}

.type-select svg {
  position: absolute;
  right: 12px;
  top: 50%;
  width: 14px;
  height: 14px;
  transform: translateY(-50%);
  color: rgba(232, 198, 107, 0.75);
  pointer-events: none;
}

.search-bar input {
  flex: 1;
  min-width: 0;
  padding: 12px 6px;
  border: none;
  background: transparent;
  color: #fff;
  font-family: inherit;
  font-size: 16px;
  letter-spacing: 1px;
  outline: none;
}

.search-bar input::placeholder {
  color: rgba(233, 238, 251, 0.4);
}

.search-btn {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 26px;
  border: none;
  border-radius: 11px;
  font-family: inherit;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 4px;
  color: #1a1023;
  background: linear-gradient(100deg, var(--gold), #ffe9a8 55%, var(--cyan));
  box-shadow:
    0 8px 26px rgba(232, 198, 107, 0.32),
    0 0 16px rgba(111, 233, 255, 0.28);
  cursor: pointer;
  transition: 0.25s;
}

.search-btn svg {
  width: 18px;
  height: 18px;
}

.search-btn:hover {
  transform: translateY(-2px);
  box-shadow:
    0 14px 36px rgba(232, 198, 107, 0.45),
    0 0 24px rgba(111, 233, 255, 0.42);
}

.search-btn:active {
  transform: translateY(0);
}

.search-btn:disabled {
  opacity: 0.72;
  cursor: wait;
  transform: none;
}

.hots {
  max-width: 740px;
  margin: 20px auto 0;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
}

.hots-label {
  font-size: 13px;
  letter-spacing: 3px;
  color: rgba(232, 198, 107, 0.7);
}

.hot-chip {
  padding: 6px 14px;
  border-radius: 20px;
  border: 1px solid rgba(160, 190, 230, 0.22);
  background: rgba(255, 255, 255, 0.035);
  color: rgba(233, 238, 251, 0.7);
  font-family: inherit;
  font-size: 13px;
  letter-spacing: 1px;
  cursor: pointer;
  transition: 0.22s;
}

.hot-chip:hover {
  color: var(--cyan);
  border-color: rgba(111, 233, 255, 0.55);
  background: rgba(111, 233, 255, 0.08);
  box-shadow: 0 0 16px rgba(111, 233, 255, 0.22);
}

/* ================= 分级分类导航 ================= */
.cate-sec {
  max-width: 1240px;
  margin: 0 auto 46px;
  padding: 18px 22px 20px;
  border-radius: 16px;
  background: linear-gradient(160deg, rgba(20, 22, 46, 0.6), rgba(8, 9, 22, 0.66));
  border: 1px solid rgba(111, 233, 255, 0.18);
  box-shadow: inset 0 0 26px rgba(58, 42, 107, 0.22);
  backdrop-filter: blur(10px);
}

.cate-head {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 14px;
}

.cate-label {
  font-size: 13px;
  letter-spacing: 4px;
  color: rgba(232, 198, 107, 0.8);
}

.cate-reset {
  padding: 3px 12px;
  border-radius: 20px;
  border: 1px solid rgba(160, 190, 230, 0.22);
  background: rgba(255, 255, 255, 0.035);
  color: rgba(233, 238, 251, 0.68);
  font-family: inherit;
  font-size: 12px;
  letter-spacing: 1px;
  cursor: pointer;
  transition: 0.22s;
}

.cate-reset:hover,
.cate-reset.on {
  color: #1a1023;
  background: linear-gradient(100deg, var(--gold), #ffe9a8 60%, var(--cyan));
  border-color: transparent;
}

.cate-tops {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.cate-top {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 16px;
  border-radius: 11px;
  border: 1px solid rgba(160, 190, 230, 0.2);
  background: rgba(255, 255, 255, 0.035);
  color: rgba(233, 238, 251, 0.82);
  font-family: inherit;
  font-size: 14px;
  letter-spacing: 2px;
  cursor: pointer;
  transition: 0.24s;
}

.cate-top:hover {
  border-color: rgba(111, 233, 255, 0.5);
  color: var(--cyan);
  box-shadow: 0 0 16px rgba(111, 233, 255, 0.2);
}

.cate-top.on {
  color: #1a1023;
  background: linear-gradient(100deg, var(--gold), #ffe9a8 60%, var(--cyan));
  border-color: transparent;
  box-shadow:
    0 8px 22px rgba(232, 198, 107, 0.32),
    0 0 16px rgba(111, 233, 255, 0.25);
}

.cate-ico {
  font-size: 15px;
}

.cate-count {
  font-style: normal;
  font-size: 11px;
  padding: 1px 7px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.1);
  color: inherit;
  opacity: 0.85;
}

.cate-top.on .cate-count {
  background: rgba(26, 16, 35, 0.18);
  color: #1a1023;
  opacity: 1;
}

/* 子分类 */
.cate-subs {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed rgba(160, 190, 230, 0.16);
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.cate-sub {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 13px;
  border-radius: 20px;
  border: 1px solid rgba(160, 190, 230, 0.18);
  background: rgba(255, 255, 255, 0.03);
  color: rgba(233, 238, 251, 0.7);
  font-family: inherit;
  font-size: 13px;
  letter-spacing: 1px;
  cursor: pointer;
  transition: 0.22s;
}

.cate-sub:hover {
  color: var(--cyan);
  border-color: rgba(111, 233, 255, 0.5);
  background: rgba(111, 233, 255, 0.08);
}

.cate-sub.on {
  color: #1a1023;
  background: linear-gradient(100deg, var(--cyan), #b9f4ff 70%);
  border-color: transparent;
  box-shadow: 0 0 16px rgba(111, 233, 255, 0.3);
}

.fold-enter-active,
.fold-leave-active {
  transition: 0.24s;
}

.fold-enter-from,
.fold-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

/* ================= 概览 ================= */
.stats {
  max-width: 1240px;
  margin: 0 auto 56px;
  padding: 0 24px;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.stat {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 20px;
  border-radius: 14px;
  background: linear-gradient(160deg, rgba(20, 22, 46, 0.6), rgba(8, 9, 22, 0.66));
  border: 1px solid rgba(111, 233, 255, 0.18);
  box-shadow: inset 0 0 24px rgba(58, 42, 107, 0.22);
  backdrop-filter: blur(10px);
  transition: 0.25s;
}

.stat:hover {
  border-color: rgba(232, 198, 107, 0.45);
  transform: translateY(-2px);
}

.stat-ico {
  font-size: 20px;
  color: var(--gold);
  text-shadow: 0 0 14px rgba(232, 198, 107, 0.6);
}

.stat-val {
  font-family: var(--font-display);
  font-size: 22px;
  color: #fff;
  letter-spacing: 2px;
}

.stat-label {
  margin-top: 3px;
  font-size: 12px;
  letter-spacing: 2px;
  color: rgba(233, 238, 251, 0.5);
}

/* ================= 主体 ================= */
.main-grid {
  max-width: 1240px;
  margin: 0 auto;
  padding: 0 24px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 24px;
  align-items: start;
}

.sec-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 18px;
}

.sec-head h2 {
  position: relative;
  padding-left: 14px;
  font-size: 20px;
  font-weight: 400;
  letter-spacing: 5px;
  color: var(--gold);
}

.sec-head h2::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  width: 3px;
  height: 18px;
  border-radius: 2px;
  transform: translateY(-50%);
  background: linear-gradient(180deg, var(--gold), var(--cyan));
  box-shadow: 0 0 10px rgba(111, 233, 255, 0.7);
}

.sec-head a {
  font-size: 13px;
  letter-spacing: 1px;
  color: rgba(111, 233, 255, 0.8);
  cursor: pointer;
}

.sec-head a:hover {
  text-decoration: underline;
}

/* 结果信息条 */
.result-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin: -6px 0 16px;
  padding: 10px 14px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid rgba(160, 190, 230, 0.14);
  font-size: 13px;
  color: rgba(233, 238, 251, 0.66);
}

.rb-kw {
  color: var(--cyan);
}

.rb-text b {
  color: var(--gold);
}

.sorts {
  display: flex;
  gap: 6px;
}

.sort-btn {
  padding: 4px 12px;
  border-radius: 20px;
  border: 1px solid rgba(160, 190, 230, 0.2);
  background: transparent;
  color: rgba(233, 238, 251, 0.65);
  font-family: inherit;
  font-size: 12px;
  letter-spacing: 1px;
  cursor: pointer;
  transition: 0.22s;
}

.sort-btn:hover {
  color: var(--cyan);
  border-color: rgba(111, 233, 255, 0.5);
}

.sort-btn.on {
  color: #1a1023;
  background: linear-gradient(100deg, var(--gold), #ffe9a8 60%, var(--cyan));
  border-color: transparent;
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
}

.card {
  position: relative;
  padding: 22px 20px 18px;
  border-radius: 16px;
  background: linear-gradient(160deg, rgba(20, 22, 46, 0.62), rgba(8, 9, 22, 0.7));
  border: 1px solid rgba(111, 233, 255, 0.18);
  box-shadow: inset 0 0 26px rgba(58, 42, 107, 0.24);
  backdrop-filter: blur(10px);
  cursor: pointer;
  overflow: hidden;
  transition: 0.28s;
}

.card::after {
  content: '';
  position: absolute;
  top: -60%;
  right: -40%;
  width: 130px;
  height: 130px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(232, 198, 107, 0.14), transparent 70%);
  opacity: 0;
  transition: 0.35s;
}

.card:hover {
  transform: translateY(-4px);
  border-color: rgba(232, 198, 107, 0.5);
  box-shadow:
    0 18px 44px rgba(0, 0, 0, 0.5),
    inset 0 0 30px rgba(58, 42, 107, 0.3);
}

.card:hover::after {
  opacity: 1;
}

.card-tag {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 11px;
  letter-spacing: 2px;
  color: var(--cyan);
  background: rgba(111, 233, 255, 0.1);
  border: 1px solid rgba(111, 233, 255, 0.3);
}

/* 卡片右上角：灵石售价（功法 / 丹药需购入） */
.card-price {
  position: absolute;
  top: 18px;
  right: 18px;
  padding: 2px 9px;
  border-radius: 20px;
  font-size: 11px;
  letter-spacing: 1px;
  color: var(--gold);
  background: rgba(232, 198, 107, 0.12);
  border: 1px solid rgba(232, 198, 107, 0.45);
}

.card h3 {
  margin: 14px 0 10px;
  font-family: var(--font-display);
  font-size: 21px;
  font-weight: 400;
  letter-spacing: 3px;
  color: #fff;
}

.card-desc {
  font-size: 13px;
  line-height: 1.75;
  color: rgba(233, 238, 251, 0.6);
  min-height: 44px;
}

.card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid rgba(160, 190, 230, 0.12);
  font-size: 12px;
  letter-spacing: 1px;
}

.author {
  color: rgba(233, 238, 251, 0.5);
  max-width: 62%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hot {
  color: rgba(232, 198, 107, 0.9);
}

/* 空态与分页 */
.empty {
  padding: 40px 0;
  text-align: center;
  font-size: 14px;
  letter-spacing: 2px;
  color: rgba(233, 238, 251, 0.45);
}

.empty.small {
  padding: 14px 0;
  font-size: 12px;
}

.pager {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  margin-top: 24px;
}

.pg {
  padding: 7px 18px;
  border-radius: 10px;
  border: 1px solid rgba(160, 190, 230, 0.24);
  background: rgba(255, 255, 255, 0.04);
  color: rgba(233, 238, 251, 0.78);
  font-family: inherit;
  font-size: 13px;
  letter-spacing: 1px;
  cursor: pointer;
  transition: 0.22s;
}

.pg:hover:not(:disabled) {
  color: var(--cyan);
  border-color: rgba(111, 233, 255, 0.5);
  box-shadow: 0 0 14px rgba(111, 233, 255, 0.22);
}

.pg:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.pg-info {
  font-size: 13px;
  color: rgba(233, 238, 251, 0.55);
  letter-spacing: 1px;
}

/* 侧栏 */
.col-right {
  display: flex;
  flex-direction: column;
  gap: 20px;
  position: sticky;
  top: 88px;
}

.panel {
  padding: 20px;
  border-radius: 16px;
  background: linear-gradient(160deg, rgba(20, 22, 46, 0.62), rgba(8, 9, 22, 0.7));
  border: 1px solid rgba(111, 233, 255, 0.18);
  box-shadow: inset 0 0 26px rgba(58, 42, 107, 0.24);
  backdrop-filter: blur(10px);
}

.panel-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 14px;
}

.panel-head h2 {
  position: relative;
  padding-left: 12px;
  font-size: 17px;
  font-weight: 400;
  letter-spacing: 4px;
  color: var(--gold);
}

.panel-head h2::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  width: 3px;
  height: 15px;
  border-radius: 2px;
  transform: translateY(-50%);
  background: linear-gradient(180deg, var(--gold), var(--cyan));
}

.panel-head span {
  font-size: 11px;
  letter-spacing: 2px;
  color: rgba(233, 238, 251, 0.4);
}

.rank {
  list-style: none;
}

.rank li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 6px;
  border-radius: 9px;
  font-size: 14px;
  transition: 0.2s;
  cursor: pointer;
}

.rank li:hover {
  background: rgba(111, 233, 255, 0.07);
}

.rank li + li {
  border-top: 1px solid rgba(160, 190, 230, 0.09);
}

.rank-no {
  width: 22px;
  height: 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  font-size: 12px;
  color: rgba(233, 238, 251, 0.55);
  background: rgba(255, 255, 255, 0.06);
}

.rank-no.top {
  color: #1a1023;
  background: linear-gradient(140deg, var(--gold), #ffe9a8);
  box-shadow: 0 0 12px rgba(232, 198, 107, 0.5);
}

.rank-name {
  flex: 1;
  color: #e9eefb;
  letter-spacing: 1px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rank-realm {
  font-size: 12px;
  color: rgba(111, 233, 255, 0.85);
}

.notice {
  list-style: none;
}

.notice li {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 10px 4px;
  font-size: 13px;
  line-height: 1.7;
  color: rgba(233, 238, 251, 0.68);
  cursor: pointer;
  transition: 0.2s;
}

.notice li:hover {
  color: rgba(111, 233, 255, 0.95);
}

.notice li + li {
  border-top: 1px solid rgba(160, 190, 230, 0.09);
}

.notice .dot {
  flex-shrink: 0;
  width: 5px;
  height: 5px;
  margin-top: 8px;
  border-radius: 50%;
  background: var(--gold);
  box-shadow: 0 0 8px rgba(232, 198, 107, 0.8);
}

.notice p {
  flex: 1;
}

.notice .date {
  flex-shrink: 0;
  font-size: 11px;
  color: rgba(233, 238, 251, 0.38);
}

/* ================= 详情弹窗 ================= */
.mask {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(3, 4, 10, 0.72);
  backdrop-filter: blur(6px);
}

.detail {
  position: relative;
  width: min(620px, 100%);
  max-height: 82vh;
  overflow-y: auto;
  padding: 34px 32px 26px;
  border-radius: 20px;
  background: linear-gradient(160deg, rgba(20, 22, 46, 0.98), rgba(8, 9, 22, 0.99));
  border: 1px solid rgba(232, 198, 107, 0.35);
  box-shadow:
    0 30px 80px rgba(0, 0, 0, 0.7),
    inset 0 0 40px rgba(58, 42, 107, 0.3);
}

.dt-close {
  position: absolute;
  right: 16px;
  top: 14px;
  width: 32px;
  height: 32px;
  border-radius: 9px;
  border: 1px solid rgba(160, 190, 230, 0.22);
  background: rgba(255, 255, 255, 0.04);
  color: rgba(233, 238, 251, 0.7);
  font-size: 14px;
  cursor: pointer;
  transition: 0.2s;
}

.dt-close:hover {
  color: #ff9b9b;
  border-color: rgba(255, 150, 150, 0.5);
}

.dt-path {
  font-size: 12px;
  letter-spacing: 3px;
  color: rgba(111, 233, 255, 0.85);
  margin-bottom: 12px;
}

.dt-title {
  font-family: var(--font-display);
  font-size: 32px;
  font-weight: 400;
  letter-spacing: 4px;
  color: #fff;
  text-shadow: 0 0 24px rgba(232, 198, 107, 0.35);
}

.dt-summary {
  margin-top: 12px;
  font-size: 14px;
  line-height: 1.9;
  color: rgba(233, 238, 251, 0.72);
}

.dt-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 16px 0 18px;
}

/* 功法 / 丹药战斗属性 */
.dt-stats {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 10px;
  margin: -6px 0 16px;
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(232, 198, 107, 0.07);
  border: 1px solid rgba(232, 198, 107, 0.24);
  font-size: 12px;
  color: rgba(233, 238, 251, 0.6);
}
.dt-stat {
  padding: 2px 9px;
  border-radius: 6px;
  color: var(--gold);
  background: rgba(232, 198, 107, 0.12);
  border: 1px solid rgba(232, 198, 107, 0.3);
}
.dt-stats em {
  margin-left: auto;
  font-style: normal;
  font-size: 11px;
  color: rgba(233, 238, 251, 0.4);
}

.dt-tag {
  padding: 3px 11px;
  border-radius: 20px;
  font-size: 11px;
  letter-spacing: 1px;
  color: var(--cyan);
  background: rgba(111, 233, 255, 0.09);
  border: 1px solid rgba(111, 233, 255, 0.3);
}

.dt-body {
  padding: 16px 18px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid rgba(160, 190, 230, 0.14);
  font-size: 14px;
  line-height: 2;
  color: rgba(233, 238, 251, 0.86);
  white-space: pre-wrap;
}

/* 详情弹窗：功法 / 丹药未购入时的灵石门槛 */
.dt-locked {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 30px 18px 24px;
  border-radius: 12px;
  border: 1px dashed rgba(232, 198, 107, 0.4);
  background:
    radial-gradient(ellipse at 50% 0%, rgba(232, 198, 107, 0.09), transparent 65%),
    rgba(255, 255, 255, 0.02);
  text-align: center;
}

.lock-ico {
  font-size: 30px;
  color: var(--gold);
  text-shadow: 0 0 16px rgba(232, 198, 107, 0.55);
  animation: lockFloat 2.6s ease-in-out infinite;
}

@keyframes lockFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}

.lock-text { font-size: 14px; color: rgba(233, 238, 251, 0.8); letter-spacing: 1px; }

.lock-price {
  font-family: var(--font-display);
  font-size: 24px;
  color: var(--cyan);
  text-shadow: 0 0 12px rgba(111, 233, 255, 0.45);
}

.lock-have { font-size: 12px; color: #8fa0c8; }

.lock-tip { margin-top: 4px; font-size: 11px; color: #6f7a9c; letter-spacing: 1px; }

/* 详情弹窗：道友录结交 */
.dt-friend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-top: 14px;
  padding: 14px 16px;
  border-radius: 12px;
  border: 1px dashed rgba(111, 233, 255, 0.32);
  background: rgba(111, 233, 255, 0.05);
}

.friend-tip {
  flex: 1;
  min-width: 180px;
  font-size: 12px;
  color: #9fb0d6;
  letter-spacing: 1px;
}

.friend-state { flex: 1; font-size: 13px; color: var(--cyan); letter-spacing: 1px; }

.friend-gift {
  padding: 6px 16px;
  border-radius: 999px;
  border: 1px solid rgba(232, 198, 107, 0.5);
  background: rgba(232, 198, 107, 0.1);
  color: var(--gold);
  font-family: inherit;
  font-size: 13px;
  letter-spacing: 1px;
  cursor: pointer;
  transition: 0.22s;
}
.friend-gift:hover { background: rgba(232, 198, 107, 0.22); }

/* 详情弹窗：洞天福地入定（三十息 · +70 修为） */
.dt-train {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  margin-top: 14px;
  padding: 14px 16px;
  border-radius: 12px;
  border: 1px dashed rgba(111, 233, 255, 0.32);
  background: radial-gradient(circle at 18% 0%, rgba(111, 233, 255, 0.12), rgba(111, 233, 255, 0.02));
}

.train-tip {
  font-size: 12px;
  line-height: 1.7;
  color: #9fb0d6;
  letter-spacing: 1px;
}

.train-state { font-size: 13px; color: var(--cyan); letter-spacing: 1px; }

.train-btn {
  padding: 8px 24px;
  border-radius: 999px;
  border: 1px solid rgba(111, 233, 255, 0.6);
  background: linear-gradient(135deg, rgba(111, 233, 255, 0.18), rgba(111, 233, 255, 0.06));
  color: var(--cyan);
  font-family: inherit;
  font-size: 14px;
  letter-spacing: 2px;
  cursor: pointer;
  transition: 0.22s;
}
.train-btn:hover { background: rgba(111, 233, 255, 0.28); transform: scale(1.04); }

/* 入定中：转为金色微光，提示可点击中止 */
.train-btn.running {
  border-color: rgba(232, 198, 107, 0.6);
  background: linear-gradient(135deg, rgba(232, 198, 107, 0.2), rgba(232, 198, 107, 0.06));
  color: var(--gold);
  animation: caveBreath 2.4s ease-in-out infinite;
}

.train-bar {
  width: 100%;
  height: 4px;
  border-radius: 999px;
  overflow: hidden;
  background: rgba(111, 233, 255, 0.12);
  box-shadow: inset 0 0 8px rgba(0, 0, 0, 0.4);
}

.train-bar i {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--cyan), var(--gold));
  box-shadow: 0 0 10px rgba(111, 233, 255, 0.6);
  transition: width 1s linear;
}

@keyframes caveBreath {
  0%, 100% { box-shadow: 0 0 0 rgba(232, 198, 107, 0); }
  50% { box-shadow: 0 0 16px rgba(232, 198, 107, 0.45); }
}

/* 详情弹窗操作：收入藏书阁 / 前往洞府 */
.dt-acts {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 16px;
}

.dt-act {
  padding: 9px 18px;
  border-radius: 11px;
  border: 1px solid rgba(232, 198, 107, 0.4);
  background: rgba(232, 198, 107, 0.1);
  color: var(--gold);
  font-family: inherit;
  font-size: 13px;
  letter-spacing: 2px;
  cursor: pointer;
  transition: 0.22s;
}

.dt-act:hover {
  background: rgba(232, 198, 107, 0.2);
  box-shadow: 0 0 16px rgba(232, 198, 107, 0.3);
}

.dt-act.on {
  color: #1a1023;
  background: linear-gradient(100deg, var(--gold), #ffe9a8 60%, var(--cyan));
  border-color: transparent;
}

/* 已结交 / 已购入：保持金色高亮但不响应点击；灵石不足等未达成态则置灰 */
.dt-act:disabled { cursor: default; opacity: 0.92; }
.dt-act:disabled:not(.on) { opacity: 0.5; }
.dt-act:disabled:hover { box-shadow: none; }

.dt-act.ghost {
  border-color: rgba(111, 233, 255, 0.4);
  background: rgba(111, 233, 255, 0.08);
  color: var(--cyan);
}

.dt-act.ghost:hover {
  background: rgba(111, 233, 255, 0.16);
  box-shadow: 0 0 16px rgba(111, 233, 255, 0.28);
}

.dt-foot {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid rgba(160, 190, 230, 0.14);
  font-size: 12px;
  letter-spacing: 1px;
  color: rgba(233, 238, 251, 0.5);
}

/* 详情页脚：灵石售价 / 已购标记 */
.dt-price { color: var(--cyan); }

.fade-enter-active,
.fade-leave-active {
  transition: 0.24s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* ================= 页脚 ================= */
.foot {
  max-width: 1240px;
  margin: 64px auto 0;
  padding: 34px 24px 0;
  border-top: 1px solid rgba(160, 190, 230, 0.13);
  text-align: center;
}

.foot-seal {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  margin-bottom: 14px;
  border-radius: 9px;
  font-family: var(--font-display);
  font-size: 19px;
  color: var(--gold);
  background: rgba(232, 198, 107, 0.1);
  border: 1px solid rgba(232, 198, 107, 0.4);
}

.foot p {
  font-size: 13px;
  letter-spacing: 3px;
  color: rgba(233, 238, 251, 0.5);
}

.copy {
  margin-top: 8px;
  font-size: 12px !important;
  letter-spacing: 1px !important;
  color: rgba(233, 238, 251, 0.3) !important;
}

/* ================= 提示 ================= */
.toast {
  position: fixed;
  top: 84px;
  left: 50%;
  z-index: 60;
  padding: 12px 22px;
  border-radius: 10px;
  background: rgba(8, 9, 22, 0.94);
  border: 1px solid var(--cyan);
  color: var(--cyan);
  letter-spacing: 2px;
  box-shadow: 0 0 24px rgba(111, 233, 255, 0.3);
  opacity: 0;
  transform: translateX(-50%) translateY(-14px);
  transition: 0.32s;
  pointer-events: none;
}

.toast.show {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

/* ================= 响应式 ================= */
@media (max-width: 1080px) {
  .main-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .col-right {
    position: static;
  }
  .stats {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 720px) {
  .nav-inner {
    height: auto;
    padding: 12px 16px;
    flex-wrap: wrap;
    gap: 12px;
  }
  .menu {
    order: 3;
    width: 100%;
    flex: none;
  }
  .search-sec {
    padding: 44px 16px 24px;
  }
  .s-title {
    font-size: 30px;
    letter-spacing: 5px;
  }
  .search-bar {
    flex-wrap: wrap;
  }
  .search-bar input {
    order: 3;
    width: 100%;
    flex: none;
    padding: 10px 8px 4px;
  }
  .search-btn {
    flex: 1;
    justify-content: center;
  }
  .cate-sec {
    margin: 0 16px 34px;
    padding: 14px 16px 16px;
  }
  .stats {
    padding: 0 16px;
    gap: 12px;
  }
  .main-grid {
    padding: 0 16px;
  }
  .dt-title {
    font-size: 24px;
  }
  /* 窄屏竖向裁切较多，主体再往上提一点（与登录页同一张图，裁切策略一致） */
  .home-bg :deep(.art-img) {
    object-position: 50% 30%;
  }
}
</style>
