<template>
  <section class="bz">
    <!-- ================= 本尊专属背景：真容特写（等比铺满 + 暗纱护字） ================= -->
    <div class="bz-bg" aria-hidden="true">
      <img class="bz-bg-img" :src="benzunBg" alt="" />
      <i class="bz-bg-veil"></i>
    </div>

    <!-- ================= 入场特效：本尊睁眼片段（动画 GIF 全屏播放） ================= -->
    <transition name="wk-fade">
      <div v-if="waking" class="bz-wake" aria-hidden="true">
        <img
          ref="wakeGifEl"
          class="wk-gif"
          :src="benzunWakeGif"
          alt=""
          @load="onWakeGifLoad"
        />
        <i class="wk-edge"></i>
      </div>
    </transition>

    <!-- ================= 头部：返回 + 标题 ================= -->
    <div class="bz-head">
      <button class="bz-back" @click="emit('back')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <path d="M15 5 8 12l7 7" />
        </svg>
        返回仙门
      </button>
      <div class="bz-title">
        <h2>本尊 · 古神苦修</h2>
        <p>分身历凡尘 · 本尊炼真身</p>
      </div>
    </div>

    <!-- ================= 页面简介（顶部） ================= -->
    <div class="bz-panel bz-intro">
      <p class="intro-text">
        本尊隐于虚空，苦修古神肉身，逆修大道，沉淀修为，静待突破之机。
      </p>
    </div>

    <!-- ================= 主体：左状态操作 + 右侧常驻短句 ================= -->
    <div class="bz-body">
      <div class="bz-main">
        <!-- ---------- 本尊状态 ---------- -->
        <div class="bz-panel bz-status">
          <div class="st-row">
            <div class="st-left">
              <p class="st-label">本尊境界</p>
              <p class="st-realm">{{ realmName }}</p>
              <p class="st-level">{{ atTop ? '古神之巅 · 不可再进' : `第 ${b.state.level + 1} 重 · 共 ${GOD_REALMS.length} 重` }}</p>
            </div>
            <div class="st-right">
              <p class="st-exp">◆ {{ b.state.exp }}</p>
              <p class="st-exp-label">本尊修为</p>
            </div>
          </div>
          <div class="st-mid">
            <div class="st-bar">
              <i :style="{ width: pct + '%' }" :class="{ glow: canBreak }"></i>
            </div>
            <p class="st-tip">
              {{
                atTop
                  ? '肉身已臻至极 · 苦修不止'
                  : canBreak
                    ? `修为已足 · 可尝试冲击「${GOD_REALMS[b.state.level + 1].name}」`
                    : `距冲击「${GOD_REALMS[b.state.level + 1].name}」尚需 ${GOD_REALMS[b.state.level + 1].need - b.state.exp} 修为`
              }}
            </p>
          </div>
          <!-- 奇缘积淀：道心 / 古神底蕴 / 执念 / 妖元 / 玉简碎片 -->
          <div class="st-extra">
            <span class="ex-chip">道心 {{ b.state.stats.daoxin }}</span>
            <span class="ex-chip gold">古神底蕴 {{ b.state.stats.guyuan }}</span>
            <span class="ex-chip danger">执念 {{ b.state.stats.zhonian }}</span>
            <span class="ex-chip">妖元 {{ b.state.stats.yaoyuan }}</span>
            <span class="ex-chip jade">玉简碎片 {{ b.state.events.items.yujianSui }}</span>
          </div>
        </div>

        <!-- ---------- 苦修三课 ---------- -->
        <div class="bz-panel bz-acts">
          <div class="panel-head">
            <h3>苦修三课</h3>
            <span class="panel-count">吐纳养身 · 感悟养道 · 突破搏命</span>
          </div>
          <div class="act-grid">
            <button class="act-btn" :disabled="cooling" @click="onBreath">
              <span class="act-ico">▚</span>
              <span class="act-name">▫️静坐吐纳</span>
              <span class="act-desc">引虚空灵气淬炼肉身</span>
            </button>
            <button class="act-btn" :disabled="cooling" @click="onDao">
              <span class="act-ico">☯</span>
              <span class="act-name">▫️感悟道则</span>
              <span class="act-desc">参悟天地法理逆修大道</span>
            </button>
            <button
              class="act-btn break"
              :class="{ ready: canBreak }"
              :disabled="cooling"
              @click="onBreak"
            >
              <span class="act-ico">⚡</span>
              <span class="act-name">▫️尝试突破</span>
              <span class="act-desc">{{ canBreak ? '修为已足 · 一搏古神境' : '修为未足 · 不可强闯' }}</span>
            </button>
          </div>
        </div>

        <!-- ---------- 星域古图（点星球进入修炼） ---------- -->
        <div class="bz-panel bz-map-panel">
          <div class="panel-head">
            <h3>星域古图</h3>
            <span class="panel-count">点星球进入修炼 · 每星灵蕴一万 · 奇遇之星一探便定</span>
          </div>
          <div class="map-wrap">
            <img class="map-bg" :src="nebulaBg" alt="" aria-hidden="true" />
            <div class="map-veil" aria-hidden="true"></div>
            <svg class="starmap" viewBox="0 0 800 400" role="img" aria-label="仙逆星域图">
              <!-- 星轨 -->
              <ellipse cx="400" cy="200" rx="150" ry="80" fill="none" stroke="rgba(111, 233, 255, 0.16)" stroke-dasharray="3 6" />
              <ellipse cx="400" cy="200" rx="260" ry="130" fill="none" stroke="rgba(111, 233, 255, 0.13)" stroke-dasharray="3 6" />
              <ellipse cx="400" cy="200" rx="360" ry="175" fill="none" stroke="rgba(111, 233, 255, 0.1)" stroke-dasharray="3 6" />

              <!-- 远处散星 -->
              <circle cx="90" cy="60" r="1.4" fill="rgba(233, 238, 251, 0.55)" />
              <circle cx="160" cy="330" r="1.2" fill="rgba(233, 238, 251, 0.45)" />
              <circle cx="330" cy="40" r="1.5" fill="rgba(233, 238, 251, 0.5)" />
              <circle cx="470" cy="60" r="1.1" fill="rgba(233, 238, 251, 0.45)" />
              <circle cx="620" cy="50" r="1.4" fill="rgba(233, 238, 251, 0.55)" />
              <circle cx="730" cy="120" r="1.2" fill="rgba(233, 238, 251, 0.45)" />
              <circle cx="760" cy="250" r="1.4" fill="rgba(233, 238, 251, 0.5)" />
              <circle cx="120" cy="220" r="1.1" fill="rgba(233, 238, 251, 0.4)" />
              <circle cx="60" cy="300" r="1.3" fill="rgba(233, 238, 251, 0.45)" />
              <circle cx="710" cy="360" r="1.2" fill="rgba(233, 238, 251, 0.45)" />

              <!-- 星球：十四星一图，贴图 + 光晕，点入弹出星域面板 -->
              <g
                v-for="p in STARS"
                :key="p.id"
                class="planet"
                :class="starClass(p)"
                :title="p.name + ' · ' + p.tag"
                @click="onStar(p)"
              >
                <defs>
                  <clipPath :id="'pc-' + p.id">
                    <circle :cx="p.x" :cy="p.y" :r="p.r * 1.52" />
                  </clipPath>
                </defs>
                <!-- 星球本色光晕（两层） -->
                <circle :cx="p.x" :cy="p.y" :r="p.r * 2.4" :fill="p.hue" opacity="0.14" />
                <circle :cx="p.x" :cy="p.y" :r="p.r * 1.85" :fill="p.hue" opacity="0.22" />
                <!-- 本色光核 + 轮廓亮边：暗调星球也始终明亮 -->
                <circle :cx="p.x" :cy="p.y" :r="p.r * 1.12" :fill="p.hue" opacity="0.34" />
                <circle
                  :cx="p.x"
                  :cy="p.y"
                  :r="p.r * 1.46"
                  fill="none"
                  :stroke="p.hue"
                  stroke-width="0.9"
                  opacity="0.42"
                />
                <!-- 秘境深探已解锁：星球外圈浮一层淡淡的暗金光纹 -->
                <circle
                  v-if="secretUnlocked(p)"
                  class="p-secret-ring"
                  :cx="p.x"
                  :cy="p.y"
                  :r="p.r * 2.1"
                  fill="none"
                  stroke="#c9a46a"
                  stroke-width="1"
                  stroke-dasharray="4 7"
                  opacity="0.75"
                />
                <!-- 星球贴图：黑底融入星空，圆形裁切去除图外水印区 -->
                <image
                  class="p-img"
                  :href="p.img"
                  :x="p.x - p.r * 1.7"
                  :y="p.y - p.r * 1.7"
                  :width="p.r * 3.4"
                  :height="p.r * 3.4"
                  :clip-path="`url(#pc-${p.id})`"
                  preserveAspectRatio="xMidYMid slice"
                />
                <text class="p-name" :x="p.x" :y="p.y + p.r + 18">{{ p.name }}</text>
                <text class="p-left" :x="p.x" :y="p.y + p.r + 31">{{ starLeftText(p) }}</text>
              </g>
            </svg>
          </div>

          <!-- ---------- 底部图例 ---------- -->
          <div class="map-legend">
            <span class="lg"><i style="background: #6fe9ff"></i>🔵 下界灵星</span>
            <span class="lg"><i style="background: #ffd76a"></i>🟡 中界灵星</span>
            <span class="lg"><i style="background: #ff9a4d"></i>🟠 上界灵星</span>
            <span class="lg"><i style="background: #ffe27a"></i>🌟 古神之地</span>
            <span class="lg"><i style="background: #8affc4"></i>🟢 奇遇之星</span>
            <span class="lg-tip">
              点星球进入修炼，每星灵蕴一万；奇遇之星一探便定；灵蕴偏低星光黯淡，耗尽则微光熄灭、不可修行与寻踪
            </span>
          </div>
        </div>
      </div>

      <!-- ---------- 侧边常驻短句 ---------- -->
      <aside class="bz-side">
        <div class="bz-panel side-quotes">
          <div class="panel-head">
            <h3>本尊箴言</h3>
            <span class="panel-count">常驻</span>
          </div>
          <ul class="quotes">
            <li v-for="(q, i) in QUOTES" :key="i" :class="{ on: quoteIdx === i }">
              <span class="q-no">{{ i + 1 }}</span>
              <p>{{ q }}</p>
            </li>
          </ul>
        </div>
      </aside>
    </div>

    <!-- ================= 弹窗提示 ================= -->
    <transition name="fade">
      <div v-if="modal.show" class="bz-mask" @click.self="closeModal">
        <div class="bz-modal">
          <p class="modal-title">【{{ modal.title }}】</p>
          <p class="modal-text">{{ modal.text }}</p>
          <button class="modal-btn" @click="closeModal">领 悟</button>
        </div>
      </div>
    </transition>

    <!-- ================= 星域面板（星球名称 + 类型 + 当前灵蕴 · 三按钮 + 离去） ================= -->
    <transition name="fade">
      <div v-if="pc.star" class="bz-mask" @click.self="closeChoice">
        <div class="bz-modal ev-modal">
          <p class="ev-tag">【{{ pc.star.tag }}】</p>
          <p class="modal-title">{{ pc.star.name }}</p>
          <!-- 专属开场简介：点开星球第一眼展示 -->
          <p class="ev-desc">{{ pc.star.intro }}</p>
          <p v-if="pc.egg" class="ev-egg">❖ 此星与你本源相连，古神之力呼应本尊 ❖</p>
          <p v-if="pc.hint" class="ev-hint">{{ pc.hint }}</p>
          <p class="pc-left">
            {{ isDrained(pc.star) ? '此星灵蕴已尽 · 星光熄灭，无法修行与寻踪' : `此星灵蕴尚余 ${starLeft(pc.star)}` }}
          </p>
          <div class="ev-opts">
            <button class="ev-btn" :disabled="starLeft(pc.star) < SIT_COST" @click="doSit">
              静坐吐纳 · 消耗灵蕴 {{ SIT_COST }}
            </button>
            <button class="ev-btn" :disabled="starLeft(pc.star) < TREK_COST" @click="doTrek">
              星域寻踪 · 消耗灵蕴 {{ TREK_COST }}
            </button>
            <button
              v-if="pc.star.secret"
              class="ev-btn secret-btn"
              :class="{ ready: secretUnlocked(pc.star) }"
              :disabled="!secretUnlocked(pc.star) || starLeft(pc.star) < SECRET_COST"
              @click="doSecret"
            >
              {{
                secretUnlocked(pc.star)
                  ? `秘境深探 · 消耗灵蕴 ${SECRET_COST}`
                  : `秘境深探 · 再寻踪 ${SECRET_UNLOCK_COUNT - exploreCount(pc.star)} 次解锁`
              }}
            </button>
            <button class="ev-btn ev-btn-leave" @click="closeChoice">离去</button>
          </div>
        </div>
      </div>
    </transition>

    <!-- ================= 星域寻踪 / 秘境深探 事件弹窗 ================= -->
    <transition name="fade">
      <div v-if="adv.star" class="bz-mask" @click.self="closeAdv">
        <div class="bz-modal ev-modal">
          <p class="ev-tag">【{{ adv.title }}】</p>
          <p class="modal-title">{{ adv.star.name }}</p>
          <p class="ev-desc">{{ adv.star.intro }}</p>

          <!-- 抉择类事件：两念之间，一念定夺 -->
          <div v-if="adv.event && !adv.result" class="ev-opts">
            <p class="pc-left">{{ adv.event.prompt }}</p>
            <button
              v-for="(o, i) in adv.event.options"
              :key="i"
              class="ev-btn"
              @click="chooseAdvOption(i)"
            >
              {{ o.label }}
            </button>
          </div>

          <!-- 机缘 / 凶险 / 抉择已定：结果 -->
          <template v-else-if="adv.result">
            <p class="ev-result">
              <b class="xp-type" :class="'xp-' + adv.result.cls">{{ adv.result.type }}</b>
              <br />
              {{ adv.result.text }}
            </p>
            <button class="modal-btn" @click="closeAdv">领 悟</button>
          </template>
        </div>
      </div>
    </transition>
  </section>
</template>

<script setup>
import { computed, reactive, ref, onMounted, onBeforeUnmount } from 'vue'
import imgZhuque from '../assets/planets/zhuque.png'
import imgTianyun from '../assets/planets/tianyun.png'
import imgLuotian from '../assets/planets/luotian.png'
import imgQinggang from '../assets/planets/qinggang.png'
import imgXiaoyue from '../assets/planets/xiaoyue.png'
import imgYouming from '../assets/planets/youming.png'
import imgLihuo from '../assets/planets/lihuo.png'
import imgYunshen from '../assets/planets/yunshen.png'
import imgGushen from '../assets/planets/gushen.png'
import nebulaBg from '../assets/planets/nebula-bg.png'
import benzunBg from '../assets/planets/benzun-bg.jpg'
import benzunWakeGif from '../assets/planets/benzun-wake.gif'

const props = defineProps({
  username: { type: String, default: '道友' }
})

const emit = defineEmits(['back', 'toast'])

/* =============================================================
 * 本尊・古神苦修
 * 与洞府修为各自独立：本尊修为只在这里增长，
 * 按道号存于 localStorage，换号互不串档
 * ============================================================= */

/* ---------------- 古神九重境界 ---------------- */
/** 每重所需本尊修为（突破时一次性消耗） */
const GOD_REALMS = [
  { name: '古神初醒', need: 100 },
  { name: '肉身铸骨', need: 200 },
  { name: '血髓淬炼', need: 350 },
  { name: '神纹初现', need: 550 },
  { name: '骨纹大成', need: 800 },
  { name: '血脉返祖', need: 1100 },
  { name: '古神之躯', need: 1500 },
  { name: '万劫不磨', need: 2000 },
  { name: '不朽真身', need: 2600 }
]

/* ---------------- 侧边常驻短句 ---------------- */
const QUOTES = [
  '本尊炼肉身，分身历凡尘',
  '顺为凡，逆则仙，只在心中一念间',
  '古神之路，磨难不绝',
  '吾之古神道，不从天道',
  '万法皆逆，肉身称雄',
  '肉身不灭，大道不绝',
  '不求天怜，只修己身'
]

/* =============================================================
 * 星域古图：仙逆诸星，点星球进入其中修炼
 * 每颗星球灵蕴固定一万，入星后每三秒修为 +50，
 * 灵蕴耗尽即「枯竭」，永久不可再修；余量随道号存入 localStorage
 * ============================================================= */

/** 星域类别：0 奇遇之星 / 1 下界灵星 / 2 中界灵星 / 3 上界灵星 / 4 古神之地 */
const CAT_NAME = { 0: '奇遇之星', 1: '下界灵星', 2: '中界灵星', 3: '上界灵星', 4: '古神之地' }

/* ---------------- 星域玩法消耗 ---------------- */
/** 静坐吐纳：每次消耗灵蕴 */
const SIT_COST = 6
/** 静坐吐纳：每次稳定所得修为 */
const SIT_GAIN = 15
/** 星域寻踪：每次消耗灵蕴 */
const TREK_COST = 22
/** 秘境深探：每次消耗灵蕴 */
const SECRET_COST = 75
/** 秘境深探解锁条件：此星完成 N 次星域寻踪 */
const SECRET_UNLOCK_COUNT = 3

/** 星球目录：cat 决定星域类别与寻踪概率倾斜；secret 可开秘境深探；luck 奇遇之星一探便定 */
const STARS = [
  { id: 'qinglan', name: '青岚星', cat: 0, tag: '凡星 · 奇遇之星', luck: true, x: 95, y: 190, r: 10, hue: '#8affc4', img: imgQinggang, intro: '星风柔和，常生莫名道念，适合静心观悟本心。' },
  { id: 'zhuque', name: '朱雀星', cat: 1, tag: '下界灵星', x: 170, y: 140, r: 10, hue: '#ff7a59', img: imgZhuque, intro: '岁月悠长，无数修士在此起落，处处藏着旧怨残念。' },
  { id: 'tianyun', name: '天运星', cat: 1, tag: '下界灵星', x: 300, y: 90, r: 8, hue: '#6fe9ff', img: imgTianyun, intro: '星道流转不定，机缘飘忽，福祸往往只在一念之间。' },
  { id: 'youming', name: '幽冥星', cat: 1, tag: '下界灵星', x: 240, y: 262, r: 11, hue: '#9b8cff', img: imgYouming, intro: '幽雾常年不散，沉睡着无数久远逝去的残魂。' },
  { id: 'manhuang', name: '蛮荒妖星', cat: 1, tag: '下界灵星 · 妖星', x: 180, y: 348, r: 10, hue: '#ff6a8a', img: imgYouming, intro: '妖气浩荡，万兽嘶吼，野性之力在星壤间翻涌。' },
  { id: 'lihuo', name: '离火星', cat: 3, tag: '上界灵星', x: 390, y: 300, r: 10, hue: '#ff9a4d', img: imgLihuo, intro: '烈焰亘古不息，火气灼心，杀伐之气萦绕四方。' },
  { id: 'luotian', name: '罗天星', cat: 2, tag: '中界灵星', x: 430, y: 150, r: 12, hue: '#ffd76a', img: imgLuotian, intro: '曾经繁盛的星域，如今灵气渐衰，只剩零星遗迹。' },
  { id: 'duanxu', name: '断墟星', cat: 4, tag: '古遗迹 · 古神之地', secret: true, x: 485, y: 352, r: 10, hue: '#f2df9e', img: imgLuotian, intro: '万古战场残垣，深埋古神时代的破碎秘辛。' },
  { id: 'yunshen', name: '陨神星', cat: 3, tag: '上界灵星', x: 540, y: 268, r: 12, hue: '#ff6a8a', img: imgYunshen, intro: '无数修士陨落于此，不散杀念长久盘旋。' },
  { id: 'guyuanxing', name: '古神残星', cat: 4, tag: '古神之地 · 本尊专属', secret: true, x: 585, y: 38, r: 11, hue: '#ffe27a', img: imgGushen, intro: '古神碎裂星辰，与你的本源隐隐共鸣。' },
  { id: 'qinggang', name: '青罡星', cat: 0, tag: '奇遇之星', luck: true, x: 560, y: 100, r: 9, hue: '#7dff9e', img: imgQinggang, intro: '罡风呼啸，磨砺心神，最容易生出全新道悟。' },
  { id: 'xiaoyue', name: '啸月星', cat: 1, tag: '下界灵星', x: 650, y: 180, r: 8, hue: '#b8a6ff', img: imgXiaoyue, intro: '月华万古长明，清冷孤寂，常有故人残念浮现。' },
  { id: 'gushen', name: '古神星', cat: 4, tag: '古神之地', secret: true, x: 680, y: 318, r: 15, hue: '#ffd76a', img: imgGushen, intro: '古神沉眠之地，威压沉沉，秘藏无数。' },
  { id: 'jimie', name: '域外寂灭星', cat: 1, tag: '下界灵星 · 高危', secret: true, x: 748, y: 292, r: 11, hue: '#8a7dff', img: imgXiaoyue, intro: '寂灭之力弥漫，万物归于沉寂，踏入便是险地。' }
]

/** 每颗星球可修炼的灵蕴总量（固定一万） */
const PLANET_TOTAL = 10000

/* =============================================================
 * 星域寻踪：事件池（按星域类别倾斜概率）
 * 机缘类（灵草 / 残念感悟 / 玉简碎片）、抉择类（顺念杀伐 / 观而不执）、
 * 凶险类（禁制灵蕴流失 / 戾气伤道心）；古神之地与域外寂灭星有专属事件
 * fx 字段：exp 修为 / daoxin 道心 / guyuan 古神底蕴 / zhonian 执念 / yaoyuan 妖元 / yujianSui 玉简碎片
 * lingyun 字段：额外流失的此星灵蕴
 * ============================================================= */

/** 类别寻踪权重：机缘 / 抉择 / 凶险（按序判定） */
const TREK_WEIGHTS = {
  0: [0.6, 0.25, 0.15], // 奇遇之星：更易出道心感悟
  1: [0.42, 0.33, 0.25], // 下界灵星：机缘均衡
  2: [0.45, 0.3, 0.25], // 中界灵星
  3: [0.3, 0.5, 0.2], // 上界灵星：更易出现杀念、极境诱惑抉择
  4: [0.45, 0.25, 0.3] // 古神之地：多见古神道痕与古神残念
}

/** 机缘类事件池（通用） */
const TREK_FORTUNE = [
  { type: '机缘', text: '石缝间寻得灵草，收为己用，修为 + 7', fx: { exp: 7 } },
  { type: '机缘', text: '一缕久远残念流转，你从中感悟，道心 + 3', fx: { daoxin: 3 } },
  { type: '机缘', text: '寻到玉简碎片，其上刻着模糊道痕，玉简碎片 + 1', fx: { yujianSui: 1 } }
]

/** 机缘类事件池（奇遇之星：道心感悟更盛） */
const TREK_FORTUNE_LUCK = [
  { type: '机缘', text: '道心感悟：星风拂过，久悬之惑豁然开朗，道心 + 5', fx: { daoxin: 5 } },
  { type: '机缘', text: '石缝间寻得灵草，收为己用，修为 + 7', fx: { exp: 7 } },
  { type: '机缘', text: '寻到玉简碎片，其上刻着模糊道痕，玉简碎片 + 1', fx: { yujianSui: 1 } }
]

/** 机缘类事件池（古神之地：古神道痕） */
const TREK_FORTUNE_GOD = [
  { type: '机缘', text: '触摸古神道痕，亘古神韵入体，古神底蕴 + 8', fx: { guyuan: 8 } },
  { type: '机缘', text: '古神道痕映照本心，你从中感悟，道心 + 4', fx: { daoxin: 4 } },
  { type: '机缘', text: '寻到玉简碎片，其上刻着古神道文，玉简碎片 + 1', fx: { yujianSui: 1 } }
]

/** 机缘类事件池（域外寂灭星：寂灭之力，风险更高） */
const TREK_FORTUNE_JIMIE = [
  { type: '机缘', text: '于寂灭中炼化一缕寂灭之力，修为 + 10', fx: { exp: 10 } },
  { type: '机缘', text: '星核深处拾得玉简碎片，其上寂灭道文隐现，玉简碎片 + 1', fx: { yujianSui: 1 } }
]

/** 抉择类事件（通用）：幻象浮现，旧念翻涌 */
const TREK_CHOICE = {
  prompt: '幻象浮现，旧念翻涌。',
  options: [
    { label: '顺念杀伐', text: '顺念杀伐，戾气裹身，修为 + 14，道心 - 3', fx: { exp: 14, daoxin: -3 }, record: 'shun' },
    { label: '观而不执', text: '观而不执，心湖澄澈，道心 + 6', fx: { daoxin: 6 }, record: 'shou' }
  ]
}

/** 抉择类事件（域外寂灭星：风险奖励差距更大） */
const TREK_CHOICE_JIMIE = {
  prompt: '幻象浮现，旧念翻涌，寂灭之力在幻象尽头低语。',
  options: [
    { label: '顺念杀伐', text: '顺念杀伐，寂灭助力，修为 + 28，道心 - 5', fx: { exp: 28, daoxin: -5 }, record: 'shun' },
    { label: '观而不执', text: '观而不执，寂灭不侵，道心 + 8', fx: { daoxin: 8 }, record: 'shou' }
  ]
}

/** 凶险类事件池（通用） */
const TREK_PERIL = [
  { type: '凶险', text: '不慎触到隐匿禁制，灵蕴额外流失一截', lingyun: 12 },
  { type: '凶险', text: '星间戾气侵入心神，心神动荡，道心 - 2', fx: { daoxin: -2 } }
]

/** 凶险类事件池（古神之地：古神残念） */
const TREK_PERIL_GOD = [
  { type: '凶险', text: '古神残念侵染心神，久久不散，道心 - 4', fx: { daoxin: -4 } },
  { type: '凶险', text: '不慎触到隐匿禁制，灵蕴额外流失一截', lingyun: 14 },
  { type: '凶险', text: '狂暴神息冲撞道基，修为 - 6', fx: { exp: -6 } }
]

/** 凶险类事件池（域外寂灭星：更高危） */
const TREK_PERIL_JIMIE = [
  { type: '凶险', text: '不慎触到隐匿禁制，灵蕴额外流失一截', lingyun: 18 },
  { type: '凶险', text: '寂灭之力蚀骨，万物沉寂压心，道心 - 4', fx: { daoxin: -4 } },
  { type: '凶险', text: '寂灭之气侵入道基，修为 - 8', fx: { exp: -8 } }
]

/* =============================================================
 * 秘境深探：限古神残星 / 古神星 / 断墟星 / 域外寂灭星
 * 解锁条件：此星完成 3 次星域寻踪；消耗灵蕴 75，高风险高回报
 * ============================================================= */

/** 古神三颗的秘境事件池：古神残魂 / 远古道痕 / 完整玉简 / 古神印记 / 戾气侵染 */
const SECRET_EVENTS_GOD = [
  { type: '秘缘', text: '古神残魂苏醒低语，授你远古道痕，古神底蕴 + 15', fx: { guyuan: 15 } },
  { type: '秘缘', text: '秘境深处寻得完整玉简，其上古神道文流转，玉简碎片 + 5', fx: { yujianSui: 5 } },
  { type: '秘缘', text: '夺得一枚古神印记，神纹烙入道躯，古神底蕴 + 18，执念 + 4', fx: { guyuan: 18, zhonian: 4 } },
  { type: '凶险', text: '古神戾气侵染，道心动摇，道心 - 5，修为 - 6', fx: { daoxin: -5, exp: -6 } }
]

/** 域外寂灭星秘境抉择：以身承载寂灭之力（大收益大代价）或静心抵御 */
const SECRET_CHOICE_JIMIE = {
  prompt: '寂灭之力如潮涌来，可承载，可抵御。',
  options: [
    {
      label: '以身承载寂灭之力',
      text: '以身承载寂灭之力，险死还生，修为 + 60，执念 + 8，道心 - 4',
      fx: { exp: 60, zhonian: 8, daoxin: -4 },
      record: 'shun'
    },
    { label: '静心抵御，顺势参悟', text: '静心抵御，于寂灭中悟出守御之道，道心 + 10', fx: { daoxin: 10 }, record: 'shou' }
  ]
}

/* =============================================================
 * 开辟诸星：每星灵蕴皆为固定一万
 * ============================================================= */

/** 开辟诸星：每星灵蕴皆为固定一万 */
function genPlanets() {
  const o = {}
  for (const p of STARS) {
    o[p.id] = { total: PLANET_TOTAL, left: PLANET_TOTAL }
  }
  return o
}

/** 某星是否已枯竭（不可再修） */
function isDrained(p) {
  const st = b.state.planets[p.id]
  return !st || st.left <= 0
}

/** 此星灵蕴余量 */
function starLeft(p) {
  const st = b.state.planets[p.id]
  return st ? st.left : 0
}

/** 灵蕴视觉状态：0 充足（光亮饱满）/ 1 偏低（星光黯淡）/ 2 耗尽（微光熄灭） */
function starLingyunState(p) {
  const left = starLeft(p)
  if (left <= 0) return 2
  return left < PLANET_TOTAL * 0.3 ? 1 : 0
}

/** 星球样式：奇遇之星 / 本尊专属呼吸 / 灵蕴状态视觉联动 */
function starClass(p) {
  const s = starLingyunState(p)
  return {
    luck: p.luck,
    god: p.id === 'guyuanxing',
    dim: s === 1,
    dark: s === 2
  }
}

/** 星球下方文字 */
function starLeftText(p) {
  return starLingyunState(p) === 2 ? '灵蕴已尽' : `灵蕴 ${starLeft(p)}`
}

/** 此星已完成的星域寻踪次数 */
function exploreCount(p) {
  return safeNum(b.state.events.explores[p.id])
}

/** 此星是否已解锁秘境深探（完成 3 次星域寻踪） */
function secretUnlocked(p) {
  return exploreCount(p) >= SECRET_UNLOCK_COUNT
}

const quoteIdx = ref(0)
let quoteTimer = null

/* ---------------- 入场特效：睁眼片段 GIF ---------------- */
/** GIF 原始时长：14 帧 × 100ms = 1400ms，按图片原本时长只播一轮 */
const WAKE_GIF_MS = 1400
/** true 时显示睁眼特效层，进入本尊页播放一次 */
const waking = ref(true)
const wakeGifEl = ref(null)
let wakeTimer = null
let wakeFallback = null

/** GIF 加载完成后才开始计时，避免 3.2MB 大图慢加载时片段被截断 */
function onWakeGifLoad() {
  if (wakeTimer) return
  clearTimeout(wakeFallback)
  wakeTimer = setTimeout(() => {
    waking.value = false
  }, WAKE_GIF_MS)
}

/* ---------------- 存档（数据库权威 + 本地缓存） ---------------- */
/* 数据分层与洞府同款：
 *   - 数据库 t_benzun 为权威数据源（后端 /api/benzun），换浏览器、清缓存都不丢
 *   - localStorage 仅为离线缓存与首屏秒开，断网也能继续修炼，联网后自动补传
 */
const KEY_PREFIX = 'xianni_benzun_'
const API_BENZUN = '/api/benzun'
/** 写入数据库的防抖间隔（毫秒），修炼三秒一息，不宜过于频繁 */
const PUSH_DELAY = 800

function storageKey() {
  return KEY_PREFIX + (props.username || 'guest')
}

/** 奇缘积淀（奇遇抉择所得）：道心 / 古神底蕴 / 执念 / 妖元 */
function genStats() {
  return { daoxin: 0, guyuan: 0, zhonian: 0, yaoyuan: 0 }
}

/** 星域行迹：explores 各星寻踪次数 / record 各星抉择（顺恨 shun · 守心 shou）/ items 玉简碎片 */
function genEvents() {
  return { explores: {}, record: {}, items: { yujianSui: 0 } }
}

/** 存档字段安全取整 */
function safeNum(v) {
  return Math.floor(Number(v) || 0)
}

const b = reactive({
  // exp 本尊修为 / level 当前第几重（0 起）/ planets 各星灵蕴余量
  // stats 奇缘积淀 / events 星域行迹（寻踪次数 · 抉择记录 · 玉简碎片）
  state: { exp: 0, level: 0, planets: genPlanets(), stats: genStats(), events: genEvents() }
})

/** 最后修改时间戳（毫秒），用于与数据库比对新旧 */
let savedAt = 0
/** 是否已与数据库同步过 */
let synced = false

/** 把一份存档（本地缓存或云端返回）写进内存状态，星球灵蕴只认「一万制」 */
function applyState(s) {
  if (!s) return
  b.state.exp = Math.max(0, Math.floor(Number(s.exp) || 0))
  b.state.level = Math.max(0, Math.min(GOD_REALMS.length - 1, Math.floor(Number(s.level) || 0)))
  // 星球灵蕴：仅保留同为「一万制」的余量，其余（含旧随机档）一律重开为一万
  const saved = s.planets && typeof s.planets === 'object' ? s.planets : {}
  const fresh = genPlanets()
  const merged = {}
  for (const p of STARS) {
    const sv = saved[p.id]
    if (sv && Number(sv.total) === PLANET_TOTAL && Number(sv.left) >= 0) {
      merged[p.id] = { total: PLANET_TOTAL, left: Math.min(Number(sv.left), PLANET_TOTAL) }
    } else {
      merged[p.id] = fresh[p.id]
    }
  }
  b.state.planets = merged
  // 奇缘积淀与星域行迹（缺省则从零再积）
  const svStats = s.stats && typeof s.stats === 'object' ? s.stats : {}
  b.state.stats = {
    daoxin: safeNum(svStats.daoxin),
    guyuan: safeNum(svStats.guyuan),
    zhonian: safeNum(svStats.zhonian),
    yaoyuan: safeNum(svStats.yaoyuan)
  }
  // 星域行迹与旧版奇遇探明记录（旧档结构不同则从零再积）
  const svEv = s.events && typeof s.events === 'object' ? s.events : {}
  const svItems = svEv.items && typeof svEv.items === 'object' ? svEv.items : {}
  b.state.events = {
    explores: svEv.explores && typeof svEv.explores === 'object' ? svEv.explores : {},
    record: svEv.record && typeof svEv.record === 'object' ? svEv.record : {},
    items: { yujianSui: safeNum(svItems.yujianSui) }
  }
  savedAt = Math.max(savedAt, Math.floor(Number(s.savedAt) || 0))
}

/** 读本地缓存（首屏秒开），有档返回 true */
function loadLocal() {
  try {
    const raw = localStorage.getItem(storageKey())
    if (raw) {
      applyState(JSON.parse(raw) || {})
      return true
    }
  } catch {
    /* 档案损坏则从零再修 */
  }
  return false
}

/** 页面挂载时的载入入口：先读本地缓存避免白屏 */
function loadState() {
  loadLocal()
}

/** 本地是否有值得保留的数据（用于旧档迁移进数据库） */
function hasLocalData() {
  if (b.state.exp > 0) return true
  for (const id in b.state.planets) {
    const st = b.state.planets[id]
    if (st && Number(st.left) < PLANET_TOTAL) return true
  }
  for (const k in b.state.stats) {
    if (safeNum(b.state.stats[k]) > 0) return true
  }
  return (
    Object.keys(b.state.events.explores).length > 0 ||
    Object.keys(b.state.events.record).length > 0 ||
    safeNum(b.state.events.items.yujianSui) > 0
  )
}

/** 当前存档快照（用于本地缓存与提交数据库） */
function snapshot() {
  return {
    username: props.username || 'guest',
    exp: b.state.exp,
    level: b.state.level,
    planets: b.state.planets,
    stats: b.state.stats,
    events: b.state.events,
    savedAt
  }
}

/** 写本地缓存（离线可用） */
function writeLocal() {
  try {
    localStorage.setItem(storageKey(), JSON.stringify(snapshot()))
  } catch {
    /* 隐私模式忽略 */
  }
}

/* ==================== 数据库同步 ==================== */

let pushTimer = null
let pushing = false
let pushAgain = false

/** 防抖推送：本地改完稍等片刻再落库，避免修炼计时刷库 */
function schedulePush() {
  if (typeof fetch !== 'function') return
  clearTimeout(pushTimer)
  pushTimer = setTimeout(() => pushToServer(), PUSH_DELAY)
}

/** 立即把当前存档写入数据库；失败则静默，待下次改动重试 */
async function pushToServer(force = false) {
  if (typeof fetch !== 'function') return
  if (pushing) {
    pushAgain = true
    return
  }
  // 未产生过任何进度的空档不落库，防止把云端好档覆盖成零
  if (savedAt === 0 && !hasLocalData()) return
  if (force) savedAt = Date.now()
  const at = savedAt
  const name = props.username || 'guest'
  pushing = true
  try {
    const res = await fetch(`${API_BENZUN}/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(snapshot()),
      // keepalive：关闭/刷新页面的瞬间也能把请求发完，避免最后一次操作丢失
      keepalive: true
    })
    const json = await res.json().catch(() => null)
    if (json?.success) {
      synced = true
      const r = json.data
      // 云端记录更新（例如另开过页面）：以云端为准，避免互相覆盖
      if (r?.newer && r.state && Number(r.state.savedAt || 0) > at && name === props.username) {
        applyState(r.state)
        writeLocal()
      }
    } else {
      synced = false
    }
  } catch {
    synced = false
  } finally {
    pushing = false
    if (pushAgain) {
      pushAgain = false
      schedulePush()
    }
  }
}

/** 从数据库拉取存档并按新旧合并 */
async function pullFromServer() {
  if (typeof fetch !== 'function') return
  const name = props.username || 'guest'
  try {
    const res = await fetch(`${API_BENZUN}?username=${encodeURIComponent(name)}`)
    const json = await res.json().catch(() => null)
    if (!json?.success || name !== props.username) return
    const remote = json.data?.state || null
    const remoteTime = Number(remote?.savedAt || 0)
    const localTime = savedAt

    if (!remote) {
      // 库里没有：把本地已有数据（旧版本存档）迁进去，下次打开直接读库
      if (hasLocalData()) await pushToServer(true)
      return
    }
    if (remoteTime > localTime) {
      // 云端更新：采用云端
      applyState(remote)
      writeLocal()
    } else if (localTime > remoteTime) {
      // 本地更新：上传覆盖
      await pushToServer()
    } else if (hasLocalData() && b.state.exp > (Number(remote.exp) || 0)) {
      // 时间戳相同（旧档无时间戳）：修为更高者为准
      await pushToServer(true)
    } else {
      applyState(remote)
      writeLocal()
    }
    synced = true
  } catch {
    synced = false
  }
}

/** 离开页面 / 切后台时，把没来得及推送的改动立即落库 */
function flushOnLeave() {
  if (!(props.username || 'guest')) return
  if (pushTimer) {
    clearTimeout(pushTimer)
    pushTimer = null
  }
  pushToServer(true)
}

function saveState() {
  savedAt = Date.now()
  writeLocal()
  schedulePush()
}

onMounted(() => {
  loadState()
  // 与数据库对齐：云端有档读云端，旧本地档自动迁移入库
  pullFromServer()
  // 关闭 / 刷新 / 切走页面时立即落库，避免最后几息的修为丢失
  window.addEventListener('pagehide', flushOnLeave)
  window.addEventListener('beforeunload', flushOnLeave)
  // 进入本尊页后允许纵向滚动（与首页同款 page-scroll，星图内容超出视口可上下滑动）
  document.body.classList.add('page-scroll')
  window.scrollTo({ top: 0 })
  // 箴言随机轮换：四息一换，且不与当前重复，如本尊低语
  quoteTimer = setInterval(() => {
    if (QUOTES.length <= 1) return
    let next
    do {
      next = Math.floor(Math.random() * QUOTES.length)
    } while (next === quoteIdx.value)
    quoteIdx.value = next
  }, 4000)
  // 入场特效：按 GIF 原始时长（1.4s / 一轮）播放后散去，从图片加载完成起算
  // 命中缓存时 load 可能已触发，这里补一次 complete 检查；加载异常则 8s 兜底强制散去
  if (wakeGifEl.value?.complete && wakeGifEl.value?.naturalWidth) {
    onWakeGifLoad()
  }
  wakeFallback = setTimeout(() => {
    if (!wakeTimer) waking.value = false
  }, 8000)
})

onBeforeUnmount(() => {
  clearTimeout(wakeTimer)
  clearTimeout(wakeFallback)
  clearInterval(quoteTimer)
  clearTimeout(coolTimer)
  // 离开页面前把未落库的改动推上去
  flushOnLeave()
  window.removeEventListener('pagehide', flushOnLeave)
  window.removeEventListener('beforeunload', flushOnLeave)
  // 离开本尊页即恢复登录页的固定不滚动（首页挂载时会重新挂上 page-scroll）
  document.body.classList.remove('page-scroll')
})

/* ---------------- 状态推导 ---------------- */
const atTop = computed(() => b.state.level >= GOD_REALMS.length - 1)
const realmName = computed(() => GOD_REALMS[b.state.level].name)
/** 突破所需：当前重数的 need（圆满后进入下一重则清零重计） */
const need = computed(() => GOD_REALMS[b.state.level].need)
const pct = computed(() => Math.min(100, Math.round((b.state.exp / need.value) * 100)))
const canBreak = computed(() => !atTop.value && b.state.exp >= need.value)

/* ---------------- 冷却：防连点 ---------------- */
const cooling = ref(false)
let coolTimer = null

function withCool(ms, fn) {
  if (cooling.value) return
  cooling.value = true
  coolTimer = setTimeout(() => {
    cooling.value = false
    coolTimer = null
  }, ms)
  fn()
}

/* ---------------- 弹窗提示 ---------------- */
const modal = reactive({ show: false, title: '', text: '' })
let modalTimer = null

function openModal(title, text) {
  modal.title = title
  modal.text = text
  modal.show = true
  clearTimeout(modalTimer)
  modalTimer = setTimeout(closeModal, 3600)
}

function closeModal() {
  modal.show = false
  clearTimeout(modalTimer)
  modalTimer = null
}

/* ---------------- 苦修三课 ---------------- */
/** 静坐吐纳：灵气入体则小有所得，灵气稀薄则收获甚微 */
function onBreath() {
  withCool(2000, () => {
    const rich = Math.random() > 0.3
    const gain = rich ? 8 + Math.floor(Math.random() * 8) : 1
    b.state.exp += gain
    saveState()
    openModal(
      '静坐吐纳',
      rich ? '灵气入体流转，本尊修为缓缓提升。' : '灵气稀薄，此番吐纳收获甚微。'
    )
    if (rich) emit('toast', `本尊修为 +${gain}`)
  })
}

/** 感悟道则：参悟得法则修为微长，否则无果 */
function onDao() {
  withCool(4000, () => {
    const hit = Math.random() > 0.4
    const gain = hit ? 20 + Math.floor(Math.random() * 15) : 0
    if (gain > 0) {
      b.state.exp += gain
      saveState()
    }
    openModal(
      '感悟道则',
      hit ? '参悟天地法理，修为微长，道心稍定。' : '道则玄妙难寻，本次感悟无果。'
    )
    if (hit) emit('toast', `本尊修为 +${gain}`)
  })
}

/* ---------------- 星域古图 · 点星球弹出星域面板 ---------------- */
/** 奇缘积淀各项名称（用于提示） */
const FX_NAME = {
  exp: '本尊修为',
  daoxin: '道心',
  guyuan: '古神底蕴',
  zhonian: '执念',
  yaoyuan: '妖元',
  yujianSui: '玉简碎片'
}

/* ---------------- 星域面板（星球名称 + 类型 + 灵蕴 + 三按钮） ---------------- */
const pc = reactive({ star: null, egg: false, hint: '' })

/** 点星球：弹出星域面板（专属开场简介 + 抉择余韵提示 + 本源彩蛋） */
function onStar(p) {
  pc.star = p
  // 专属彩蛋：古神残星偶尔呼应本源
  pc.egg = p.id === 'guyuanxing' && Math.random() < 0.4
  // 抉择余韵：昔日顺恨 / 守心留下的印记
  const rec = b.state.events.record[p.id]
  pc.hint =
    rec === 'shun' ? '此地尚有你昔日杀伐余韵' : rec === 'shou' ? '此地留有你静心悟道的印记' : ''
}

function closeChoice() {
  pc.star = null
  pc.egg = false
  pc.hint = ''
}

/* ---------------- ① 静坐吐纳（原挂机修行）：消耗灵蕴 6，稳定拿修为 ---------------- */
function doSit() {
  const p = pc.star
  if (!p) return
  const st = b.state.planets[p.id]
  if (!st || st.left < SIT_COST) {
    emit('toast', '此星灵气枯竭，无法静修。')
    return
  }
  withCool(900, () => {
    st.left -= SIT_COST
    b.state.exp += SIT_GAIN
    saveState()
    emit('toast', `星力缓缓入体，你静心修行，修为稳步上涨。本尊修为 +${SIT_GAIN}`)
  })
}

/* ---------------- ② 星域寻踪（探险主玩法）：消耗灵蕴 22 ---------------- */
/** 事件弹窗状态：star 当前星 / title 弹窗标签 / event 抉择类事件 / result 随机事件结果 */
const adv = reactive({ star: null, title: '', event: null, result: null })

/** 事件类型标色：机缘绿 / 抉择紫 / 凶险红 */
function resultCls(ev) {
  if (ev.type === '机缘' || ev.type === '秘缘') return 0
  return ev.type === '抉择' ? 1 : 2
}

/** 统一生效 fx（修为 / 奇缘积淀 / 玉简碎片），返回提示文案 */
function applyFx(fx) {
  if (!fx) return []
  const parts = []
  for (const k of Object.keys(fx)) {
    const v = safeNum(fx[k])
    if (!v) continue
    if (k === 'exp') {
      b.state.exp = Math.max(0, b.state.exp + v)
    } else if (k === 'yujianSui') {
      b.state.events.items.yujianSui += v
    } else {
      b.state.stats[k] = (b.state.stats[k] || 0) + v
    }
    parts.push(`${FX_NAME[k]} ${v > 0 ? '+' + v : v}`)
  }
  return parts
}

/** 随机事件即刻生效并入档，弹窗切到结果态 */
function applyTrekResult(p, hit) {
  const parts = applyFx(hit.fx)
  if (hit.lingyun) {
    const st = b.state.planets[p.id]
    st.left = Math.max(0, st.left - hit.lingyun)
    parts.push(`此星灵蕴 -${hit.lingyun}`)
  }
  adv.result = { type: hit.type, text: hit.text, cls: resultCls(hit) }
  saveState()
  if (parts.length) emit('toast', parts.join(' · '))
}

/** 消耗灵蕴发起寻踪：记录次数后按星域类别倾斜随机事件 */
function doTrek() {
  const p = pc.star
  if (!p) return
  const st = b.state.planets[p.id]
  if (!st || st.left < TREK_COST) {
    emit('toast', '此星灵蕴不足 · 难以寻踪')
    return
  }
  withCool(600, () => {
    st.left -= TREK_COST
    b.state.events.explores[p.id] = exploreCount(p) + 1
    closeChoice()
    adv.star = p
    adv.title = '星域寻踪'
    adv.event = null
    adv.result = null
    // 奇遇之星一探便定：第一次寻踪固定为道心感悟机缘，不会随机刷烂事件
    if (p.luck && exploreCount(p) <= 1) {
      applyTrekResult(p, TREK_FORTUNE_LUCK[0])
      return
    }
    const [wf, wc] = TREK_WEIGHTS[p.cat]
    const r = Math.random()
    if (r < wf) {
      const pool = p.id === 'jimie'
        ? TREK_FORTUNE_JIMIE
        : p.cat === 4
          ? TREK_FORTUNE_GOD
          : p.luck
            ? TREK_FORTUNE_LUCK
            : TREK_FORTUNE
      applyTrekResult(p, pool[Math.floor(Math.random() * pool.length)])
    } else if (r < wf + wc) {
      adv.event = p.id === 'jimie' ? TREK_CHOICE_JIMIE : TREK_CHOICE
    } else {
      const pool = p.id === 'jimie'
        ? TREK_PERIL_JIMIE
        : p.cat === 4
          ? TREK_PERIL_GOD
          : TREK_PERIL
      applyTrekResult(p, pool[Math.floor(Math.random() * pool.length)])
    }
  })
}

/** 抉择类事件：选定一念，生效并存档抉择记录（顺恨 / 守心） */
function chooseAdvOption(i) {
  const ev = adv.event
  if (!ev || !adv.star || adv.result) return
  const o = ev.options[i]
  const parts = applyFx(o.fx)
  if (o.record) {
    b.state.events.record[adv.star.id] = o.record
  }
  adv.result = { type: '抉择', text: o.text, cls: 1 }
  saveState()
  if (parts.length) emit('toast', parts.join(' · '))
}

/* ---------------- ③ 秘境深探（限定星球）：消耗灵蕴 75，高风险高回报 ---------------- */
function doSecret() {
  const p = pc.star
  if (!p || !p.secret || !secretUnlocked(p)) return
  const st = b.state.planets[p.id]
  if (!st || st.left < SECRET_COST) {
    emit('toast', '此星灵蕴不足 · 无法深探秘境')
    return
  }
  withCool(600, () => {
    st.left -= SECRET_COST
    b.state.events.explores[p.id] = exploreCount(p) + 1
    closeChoice()
    adv.star = p
    adv.title = '秘境深探'
    adv.event = null
    adv.result = null
    if (p.id === 'jimie') {
      // 域外寂灭星：寂灭之力抉择，风险奖励差距更大
      adv.event = SECRET_CHOICE_JIMIE
    } else {
      // 古神三颗：古神残魂 / 远古道痕 / 完整玉简 / 古神印记 / 戾气侵染
      const hit = SECRET_EVENTS_GOD[Math.floor(Math.random() * SECRET_EVENTS_GOD.length)]
      // 专属彩蛋：古神残星偶尔呼应本源
      if (p.id === 'guyuanxing' && Math.random() < 0.5) {
        applyTrekResult(p, { ...hit, text: `此星与你本源相连，古神之力呼应本尊。${hit.text}` })
      } else {
        applyTrekResult(p, hit)
      }
    }
  })
}

function closeAdv() {
  adv.star = null
  adv.title = ''
  adv.event = null
  adv.result = null
}

/** 尝试突破：修为足够方可一搏；成则踏入新境，败则道心动摇折损修为 */function onBreak() {
  if (atTop.value) {
    emit('toast', '肉身已臻古神之巅 · 何须再破')
    return
  }
  if (!canBreak.value) {
    emit('toast', `修为未足 · 尚需 ${need.value - b.state.exp} 修为方可冲击`)
    return
  }
  withCool(2500, () => {
    if (Math.random() < 0.45) {
      // 突破成功：消耗本次所需修为，踏入全新境界
      b.state.exp -= need.value
      b.state.level += 1
      saveState()
      openModal('突破成功', '逆道破障！本尊成功踏入全新境界！')
      emit('toast', `本尊已入「${realmName.value}」`)
    } else {
      // 突破失败：道心动摇，折损三成修为
      const lost = Math.max(1, Math.floor(b.state.exp * 0.3))
      b.state.exp -= lost
      saveState()
      openModal('突破失败', '道心动摇，突破受阻，损耗部分修为。')
      emit('toast', `突破受阻 · 本尊修为 -${lost}`)
    }
  })
}
</script>

<style scoped>
.bz {
  position: relative;
  z-index: 3;
  max-width: 1080px;
  margin: 0 auto;
  padding: 26px 24px 40px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* ---------- 本尊专属背景：真容特写 ---------- */
/* fixed 铺满视口，object-fit: cover 严格按原图比例缩放裁切，绝不拉伸变形；
   -1 层压在面板内容之下、全局星尘之上；暗纱渐变保证文字可读 */
.bz-bg {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
}

/* 宽幅横图（2000×825）：铺满整屏，object-fit: cover 严格按原图比例缩放，只裁不拉伸；
   焦点居中，保证真容与火焰环绕都在视口内 */
.bz-bg-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center center;
  opacity: 0.7;
}

/* 暗纱只做轻压：整屏都要看得见背景，同时保证面板文字可读 */
.bz-bg-veil {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(78% 62% at 50% 42%, rgba(5, 6, 12, 0.16) 0%, rgba(5, 6, 12, 0.44) 100%),
    linear-gradient(180deg, rgba(5, 6, 12, 0.14) 0%, rgba(5, 6, 12, 0.22) 42%, rgba(5, 6, 12, 0.78) 100%);
}

/* ---------- 入场特效：闭眼 → 睁眼 ---------- */
/* 真容从一条眼缝（clip-path inset）缓缓睁开铺满全屏，金色神光沿眼缝乍现；
   特效层 pointer-events:none 不挡操作，2.4s 后整体淡去露出真身页面 */
.bz-wake {
  position: fixed;
  inset: 0;
  z-index: 30;
  overflow: hidden;
  pointer-events: none;
  display: grid;
  place-items: center;
}

/* 入场特效：睁眼片段 GIF 全屏播放（等比 cover，绝不拉伸） */
.wk-gif {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 42%;
  animation: wk-in 0.3s ease both;
}

@keyframes wk-in {
  from {
    opacity: 0;
    filter: brightness(0.2);
  }
  to {
    opacity: 1;
    filter: brightness(1);
  }
}

/* 边缘暗角：让片段与页面夜色衔接更自然 */
.wk-edge {
  position: absolute;
  inset: 0;
  background: radial-gradient(120% 100% at 50% 50%, rgba(5, 6, 12, 0) 62%, rgba(5, 6, 12, 0.55) 100%);
}

/* 特效层整体淡去 */
.wk-fade-leave-active {
  transition: opacity 0.55s ease;
}

.wk-fade-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .wk-gif {
    animation-duration: 0.01s;
  }
}

/* ---------- 头部 ---------- */
.bz-head {
  display: flex;
  align-items: center;
  gap: 18px;
}

.bz-back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border-radius: 10px;
  border: 1px solid rgba(111, 233, 255, 0.28);
  background: rgba(111, 233, 255, 0.07);
  color: rgba(111, 233, 255, 0.92);
  font-family: inherit;
  font-size: 14px;
  letter-spacing: 2px;
  cursor: pointer;
  transition: 0.22s;
}

.bz-back svg {
  width: 15px;
  height: 15px;
}

.bz-back:hover {
  color: #1a1023;
  background: linear-gradient(100deg, var(--cyan), #b8f4ff 70%, var(--gold));
  border-color: transparent;
}

.bz-title h2 {
  font-family: var(--font-display);
  font-size: 34px;
  letter-spacing: 6px;
  color: var(--gold);
  text-shadow: 0 0 20px rgba(232, 198, 107, 0.45);
}

.bz-title p {
  margin-top: 4px;
  font-size: 13px;
  letter-spacing: 3px;
  color: rgba(233, 238, 251, 0.6);
}

/* ---------- 面板通用 ---------- */
.bz-panel {
  position: relative;
  padding: 20px 20px 18px;
  border-radius: 16px;
  background: linear-gradient(160deg, rgba(20, 22, 46, 0.62), rgba(8, 9, 22, 0.7));
  border: 1px solid rgba(111, 233, 255, 0.18);
  box-shadow: inset 0 0 26px rgba(58, 42, 107, 0.24);
  backdrop-filter: blur(10px);
}

.panel-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}

.panel-head h3 {
  margin-right: auto;
  font-family: var(--font-display);
  font-size: 21px;
  letter-spacing: 4px;
  color: var(--gold);
}

.panel-count {
  font-size: 12px;
  letter-spacing: 2px;
  color: rgba(233, 238, 251, 0.5);
}

/* ---------- 页面简介 ---------- */
.bz-intro {
  padding: 16px 20px;
}

.intro-text {
  font-size: 14px;
  letter-spacing: 2px;
  line-height: 1.8;
  color: rgba(233, 238, 251, 0.78);
  text-align: center;
}

.intro-text::before,
.intro-text::after {
  content: '❖';
  margin: 0 12px;
  font-size: 11px;
  color: rgba(232, 198, 107, 0.6);
}

/* ---------- 主体布局：左主右侧 ---------- */
.bz-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  gap: 18px;
  align-items: start;
}

.bz-main {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* ---------- 本尊状态 ---------- */
.st-row {
  display: flex;
  align-items: flex-start;
  gap: 20px;
}

.st-left {
  flex: 1;
}

.st-label {
  font-size: 12px;
  letter-spacing: 3px;
  color: rgba(233, 238, 251, 0.5);
}

.st-realm {
  margin-top: 6px;
  font-family: var(--font-display);
  font-size: 30px;
  letter-spacing: 4px;
  color: #fff;
  text-shadow: 0 0 18px rgba(111, 233, 255, 0.5);
}

.st-level {
  margin-top: 6px;
  font-size: 13px;
  letter-spacing: 2px;
  color: rgba(111, 233, 255, 0.85);
}

.st-right {
  text-align: right;
}

.st-exp {
  font-family: var(--font-display);
  font-size: 26px;
  letter-spacing: 2px;
  color: var(--gold);
}

.st-exp-label {
  margin-top: 4px;
  font-size: 12px;
  letter-spacing: 3px;
  color: rgba(233, 238, 251, 0.5);
}

.st-mid {
  margin-top: 16px;
}

.st-bar {
  height: 8px;
  border-radius: 6px;
  background: rgba(8, 9, 22, 0.8);
  border: 1px solid rgba(111, 233, 255, 0.2);
  overflow: hidden;
}

.st-bar i {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, var(--cyan), var(--gold));
  transition: width 0.5s ease;
}

/* 修为已足：进度条泛起古神金芒 */
.st-bar i.glow {
  animation: barGlow 1.6s ease-in-out infinite;
}

@keyframes barGlow {
  0%,
  100% {
    box-shadow: 0 0 6px rgba(232, 198, 107, 0.5);
  }
  50% {
    box-shadow: 0 0 16px rgba(232, 198, 107, 0.95);
  }
}

.st-tip {
  margin-top: 8px;
  font-size: 12px;
  letter-spacing: 1px;
  color: rgba(233, 238, 251, 0.6);
}

/* ---------- 奇缘积淀 ---------- */
.st-extra {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}

.ex-chip {
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 12px;
  letter-spacing: 1px;
  color: rgba(111, 233, 255, 0.92);
  background: rgba(111, 233, 255, 0.08);
  border: 1px solid rgba(111, 233, 255, 0.28);
}

.ex-chip.gold {
  color: #ffe9a8;
  background: rgba(232, 198, 107, 0.1);
  border-color: rgba(232, 198, 107, 0.4);
}

.ex-chip.danger {
  color: #ff9ab0;
  background: rgba(255, 106, 138, 0.08);
  border-color: rgba(255, 106, 138, 0.35);
}

/* ---------- 苦修三课 ---------- */
.act-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.act-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px 12px 16px;
  border-radius: 14px;
  border: 1px solid rgba(111, 233, 255, 0.24);
  background: linear-gradient(160deg, rgba(58, 42, 107, 0.3), rgba(8, 9, 22, 0.55));
  color: #e9eefb;
  font-family: inherit;
  cursor: pointer;
  transition: 0.24s;
}

.act-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  border-color: rgba(232, 198, 107, 0.55);
  box-shadow: 0 0 22px rgba(232, 198, 107, 0.18);
}

.act-btn:disabled {
  opacity: 0.5;
  cursor: wait;
}

.act-ico {
  font-size: 24px;
  color: var(--cyan);
  text-shadow: 0 0 14px rgba(111, 233, 255, 0.6);
}

.act-name {
  font-size: 15px;
  letter-spacing: 2px;
  color: var(--gold);
}

.act-desc {
  font-size: 12px;
  letter-spacing: 1px;
  color: rgba(233, 238, 251, 0.55);
}

/* 突破按钮：修为已足时金光常亮 */
.act-btn.break {
  border-color: rgba(232, 198, 107, 0.28);
}

.act-btn.break.ready {
  border-color: rgba(232, 198, 107, 0.7);
  background: linear-gradient(160deg, rgba(232, 198, 107, 0.16), rgba(8, 9, 22, 0.55));
  box-shadow: 0 0 20px rgba(232, 198, 107, 0.22);
}

.act-btn.break.ready .act-ico {
  color: var(--gold);
  text-shadow: 0 0 16px rgba(232, 198, 107, 0.8);
}

/* ---------- 星域古图 ---------- */
.map-wrap {
  position: relative;
  border-radius: 12px;
  border: 1px solid rgba(111, 233, 255, 0.16);
  background: #05060f;
  overflow: hidden;
}

/* 星域背景图：放大左上对齐，右下（原图水印区）被裁出视野 */
.map-bg {
  position: absolute;
  inset: 0;
  width: 116%;
  height: 116%;
  object-fit: cover;
  object-position: left top;
  pointer-events: none;
}

/* 星图薄纱：压暗四角、突出星球，同时进一步淡化边缘 */
.map-veil {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(120% 110% at 50% 45%, rgba(5, 6, 15, 0) 42%, rgba(5, 6, 15, 0.55) 100%),
    linear-gradient(to bottom, rgba(5, 6, 15, 0.14), rgba(5, 6, 15, 0));
  pointer-events: none;
}

.starmap {
  position: relative;
  display: block;
  width: 100%;
  height: auto;
}

.planet {
  cursor: pointer;
}

/* 星球贴图：黑底以滤色融入星空 */
.p-img {
  mix-blend-mode: screen;
  transition: filter 0.22s, opacity 0.22s;
  filter: saturate(1.08) brightness(1.12);
}

.planet:hover .p-img {
  filter: brightness(1.3) saturate(1.15);
}

/* ---------- 星球状态视觉联动 ---------- */
/* 灵蕴偏低：星光黯淡 */
.planet.dim .p-img {
  filter: saturate(0.7) brightness(0.72);
}

/* 灵蕴耗尽：星球微光熄灭，不可修行探险 */
.planet.dark .p-img {
  filter: saturate(0.15) brightness(0.32) grayscale(0.6);
}

.planet.dark .p-left {
  fill: rgba(233, 238, 251, 0.4);
}

/* 秘境深探已解锁：星球外圈淡淡的暗金光纹缓缓流转 */
.p-secret-ring {
  transform-box: fill-box;
  transform-origin: center;
  animation: ringSpin 14s linear infinite;
}

@keyframes ringSpin {
  to {
    transform: rotate(360deg);
  }
}

.p-name {
  text-anchor: middle;
  font-size: 12px;
  letter-spacing: 1px;
  fill: rgba(233, 238, 251, 0.92);
  paint-order: stroke;
  stroke: rgba(5, 6, 15, 0.8);
  stroke-width: 2.5px;
}

.p-left {
  text-anchor: middle;
  font-size: 10px;
  fill: rgba(232, 198, 107, 0.85);
  paint-order: stroke;
  stroke: rgba(5, 6, 15, 0.8);
  stroke-width: 2px;
}

/* 奇遇之星：标签用青绿色区分 */
.planet.luck .p-left {
  fill: rgba(138, 255, 196, 0.9);
}

/* 奇遇之星基础提亮：青岚、青罡贴近星图暗角，避免被背景薄纱压得过暗 */
.planet.luck .p-img {
  filter: brightness(1.5) saturate(1.3);
}

.planet.luck:hover .p-img {
  filter: brightness(1.7) saturate(1.4);
}

/* 古神残星：在本就明亮的基础上做金色呼吸 */
.planet.god .p-img {
  animation: godBreath 3.2s ease-in-out infinite;
}

@keyframes godBreath {
  0%,
  100% {
    filter: brightness(1.4) saturate(1.25);
  }

  50% {
    filter: brightness(1.8) saturate(1.4);
  }
}

.map-legend {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 12px;
}

.lg {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  letter-spacing: 1px;
  color: rgba(233, 238, 251, 0.6);
}

.lg i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  box-shadow: 0 0 6px rgba(255, 255, 255, 0.35);
}

.lg-tip {
  margin-left: auto;
  font-size: 11px;
  letter-spacing: 1px;
  color: rgba(233, 238, 251, 0.35);
}

@media (max-width: 620px) {
  .lg-tip {
    margin-left: 0;
  }
}

/* ---------- 侧边常驻短句 ---------- */
.quotes {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.quotes li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 12px;
  border-radius: 10px;
  background: rgba(8, 9, 22, 0.45);
  border: 1px solid rgba(111, 233, 255, 0.1);
  transition: 0.5s;
}

.quotes li.on {
  border-color: rgba(232, 198, 107, 0.5);
  background: rgba(58, 42, 107, 0.3);
  box-shadow: 0 0 16px rgba(232, 198, 107, 0.12);
}

.q-no {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  font-size: 11px;
  color: var(--gold);
  background: rgba(232, 198, 107, 0.12);
  border: 1px solid rgba(232, 198, 107, 0.35);
}

.quotes p {
  font-size: 13px;
  letter-spacing: 1px;
  line-height: 1.7;
  color: rgba(233, 238, 251, 0.75);
}

.quotes li.on p {
  color: var(--gold);
}

/* ---------- 弹窗提示 ---------- */
.bz-mask {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: grid;
  place-items: center;
  background: rgba(4, 5, 12, 0.66);
  backdrop-filter: blur(4px);
}

.bz-modal {
  width: min(420px, calc(100vw - 48px));
  padding: 30px 26px 22px;
  border-radius: 18px;
  background: linear-gradient(160deg, rgba(24, 26, 54, 0.97), rgba(8, 9, 22, 0.98));
  border: 1px solid rgba(232, 198, 107, 0.5);
  box-shadow:
    0 22px 60px rgba(0, 0, 0, 0.65),
    0 0 34px rgba(232, 198, 107, 0.18),
    inset 0 0 30px rgba(58, 42, 107, 0.3);
  text-align: center;
}

.modal-title {
  font-family: var(--font-display);
  font-size: 22px;
  letter-spacing: 4px;
  color: var(--gold);
  text-shadow: 0 0 18px rgba(232, 198, 107, 0.5);
}

.modal-text {
  margin-top: 14px;
  font-size: 14px;
  letter-spacing: 1.5px;
  line-height: 1.9;
  color: rgba(233, 238, 251, 0.85);
}

.modal-btn {
  margin-top: 20px;
  padding: 9px 30px;
  border-radius: 10px;
  border: 1px solid rgba(232, 198, 107, 0.45);
  background: rgba(232, 198, 107, 0.12);
  color: var(--gold);
  font-family: inherit;
  font-size: 14px;
  letter-spacing: 4px;
  cursor: pointer;
  transition: 0.22s;
}

.modal-btn:hover {
  color: #1a1023;
  background: linear-gradient(100deg, var(--gold), #ffe9a8 60%, var(--cyan));
  border-color: transparent;
}

/* ---------- 奇遇抉择弹窗 ---------- */
.ev-modal {
  width: min(480px, calc(100vw - 48px));
}

.ev-tag {
  font-size: 12px;
  letter-spacing: 3px;
  color: rgba(111, 233, 255, 0.85);
}

.ev-desc {
  margin-top: 12px;
  padding: 12px 14px;
  border-radius: 10px;
  background: rgba(8, 9, 22, 0.55);
  border: 1px solid rgba(111, 233, 255, 0.14);
  font-size: 13px;
  letter-spacing: 1.5px;
  line-height: 1.9;
  color: rgba(233, 238, 251, 0.75);
}

.ev-opts {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 16px;
}

.ev-btn {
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

.ev-btn:hover {
  transform: translateY(-1px);
  border-color: rgba(232, 198, 107, 0.6);
  color: var(--gold);
  box-shadow: 0 0 20px rgba(232, 198, 107, 0.18);
}

.ev-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
  border-color: rgba(111, 233, 255, 0.18);
  color: rgba(233, 238, 251, 0.5);
}

.ev-btn-leave {
  border-color: rgba(111, 233, 255, 0.22);
  color: rgba(233, 238, 251, 0.7);
}

.ev-btn-leave:hover {
  border-color: rgba(111, 233, 255, 0.5);
  color: rgba(111, 233, 255, 0.95);
  box-shadow: 0 0 16px rgba(111, 233, 255, 0.15);
}

.pc-left {
  margin-top: 12px;
  font-size: 12px;
  letter-spacing: 1px;
  color: rgba(232, 198, 107, 0.85);
}

.ev-result {
  margin-top: 16px;
  font-size: 14px;
  letter-spacing: 1.5px;
  line-height: 1.9;
  color: var(--gold);
}

/* ---------- 探星寻缘：事件类型标（机缘绿 / 残念紫 / 险情红） ---------- */
.xp-type {
  display: inline-block;
  margin-bottom: 6px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  letter-spacing: 2px;
  border: 1px solid;
}

.xp-type.xp-0 {
  color: #7dff9e;
  border-color: rgba(125, 255, 158, 0.45);
  background: rgba(125, 255, 158, 0.08);
}

.xp-type.xp-1 {
  color: #b8a6ff;
  border-color: rgba(184, 166, 255, 0.45);
  background: rgba(184, 166, 255, 0.08);
}

.xp-type.xp-2 {
  color: #ff6a8a;
  border-color: rgba(255, 106, 138, 0.45);
  background: rgba(255, 106, 138, 0.08);
}

/* ---------- 星域面板专属：本源彩蛋 / 抉择余韵 / 秘境按钮 ---------- */
.ev-egg {
  margin-top: 12px;
  font-size: 13px;
  letter-spacing: 1.5px;
  color: #ffe9a8;
  text-shadow: 0 0 12px rgba(232, 198, 107, 0.55);
}

.ev-hint {
  margin-top: 10px;
  font-size: 12px;
  letter-spacing: 1.5px;
  color: rgba(184, 166, 255, 0.85);
  font-style: italic;
}

.ev-btn.secret-btn {
  border-color: rgba(201, 164, 106, 0.35);
  color: rgba(233, 238, 251, 0.6);
}

.ev-btn.secret-btn.ready {
  border-color: rgba(201, 164, 106, 0.75);
  background: linear-gradient(160deg, rgba(201, 164, 106, 0.18), rgba(8, 9, 22, 0.6));
  color: #f2df9e;
  box-shadow: 0 0 18px rgba(201, 164, 106, 0.22);
}

.ex-chip.jade {
  color: #a8f0cd;
  background: rgba(138, 255, 196, 0.08);
  border-color: rgba(138, 255, 196, 0.35);
}

.fade-enter-active,
.fade-leave-active {
  transition: 0.25s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* ---------- 响应式 ---------- */
@media (max-width: 860px) {
  .bz-body {
    grid-template-columns: 1fr;
  }

  .act-grid {
    grid-template-columns: 1fr;
  }
}
</style>
