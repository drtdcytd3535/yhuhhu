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
          <div class="ore-grid">
            <div v-for="o in FORGE_ORES" :key="o.key" class="ore-item" :class="{ none: !cave.void[o.key] }" :title="o.note">
              <span class="oi-ico">{{ o.ico }}</span>
              <span class="oi-name">{{ o.name }}</span>
              <span class="oi-val">{{ cave.void[o.key] }}</span>
            </div>
          </div>
          <p class="ore-tip">淬炼矿石 · 坊市材料铺可购</p>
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
                <span class="bl-name">
                  {{ isEvolved(w) ? '传世至宝' : isGodWeapon(w) ? '神兵' : weaponTierInfo(w.tier).name }}·{{ w.name }}
                  <em v-if="isGodWeapon(w)" class="bl-lv" :class="{ peak: w.level >= WEAPON_MAX_LEVEL }">{{ w.level >= WEAPON_MAX_LEVEL ? '巅峰' : w.level + '级' }}</em>
                  <em v-if="isEvolved(w)" class="bl-lv evolved">万火</em>
                  <i>×{{ w.count }}</i>
                </span>
                <span class="bl-sub">{{ w.from ? w.from + ' · ' : '' }}战力 +{{ weaponPower(w) }} · 售价 ◈{{ weaponSellPrice(w) }}</span>
              </div>
              <div class="bl-acts">
                <button
                  v-if="!w.equipped"
                  class="bl-btn"
                  @click="bagEquip(w)"
                >装备</button>
                <button v-else class="bl-btn off" @click="bagUnequip">卸下</button>
                <button
                  v-if="isGodWeapon(w)"
                  class="bl-btn refine"
                  :class="{ peak: w.level >= WEAPON_MAX_LEVEL }"
                  :disabled="w.level >= WEAPON_MAX_LEVEL"
                  @click="openRefine(w)"
                >{{ w.level >= WEAPON_MAX_LEVEL ? '巅峰' : '淬炼' }}</button>
                <button
                  v-if="w.name === '玄重尺' && yihuoAll()"
                  class="bl-btn evolve"
                  @click="doEvolve"
                >进化·恒古尺</button>
              </div>
            </div>
          </div>
          <p class="bag-tip">神兵可装备、可淬炼升级、可于坊市出售；淬炼需矿石与灵石，等级越高越易失败。</p>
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

      </div>

      <!-- ---------- 右：域外前行 + 虚空工坊 ---------- -->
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

        <!-- 工坊：炼丹 / 铸器 / 养魂 / 突破，随域外一体呈现 -->
        <div class="vd-panel">
          <div class="vp-head"><h3>虚空工坊</h3><span>丹道 {{ cave.void.danExp }} · 铸器 {{ cave.void.forgeExp }}</span></div>
          <div class="work-grid">
            <button class="work-btn" @click="openAlch">
              <span class="wb-name">丹炉炼丹</span>
              <span class="wb-cost">九品丹方 · 熟练度解锁</span>
              <span class="wb-gain">成丹入囊 · 可服用可出售</span>
            </button>
            <button class="work-btn" :disabled="cave.void.stone < FORGE_COST" @click="openFirePick('craft', null)">
              <span class="wb-name">锻台铸器</span>
              <span class="wb-cost">消耗星陨矿石 ×{{ FORGE_COST }}</span>
              <span class="wb-gain">随机神兵 · 可装备可淬炼可出售</span>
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
          <!-- 异火图鉴入口 -->
          <button class="yihuo-entry" :class="{ full: yihuoAll() }" @click="openYihuoBook">
            <span class="ye-flame">🔥</span>
            <span class="ye-main">
              <span class="ye-name">异火图鉴 · 万火之册</span>
              <span class="ye-progress">已收 {{ yihuoCount() }} / {{ YIHUO.length }} · 当前炉火【{{ fireCurName }}】丹/锻 +{{ Math.round(selectedFireBonus() * 100) }}%</span>
              <span class="ye-bar"><i :style="{ width: yihuoPct + '%' }"></i></span>
            </span>
            <span class="ye-go">{{ yihuoAll() ? '万火归一' : '查看' }} ›</span>
          </button>
          <p class="work-tip">火候与熔炼皆有成败 · 失败则材料尽数损毁 · 异火加持丹火锻火</p>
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
              :class="{ 'fire-btn': o.kind === 'yihuo' }"
              @click="chooseOption(i)"
            >
              {{ o.label }}
              <em v-if="o.kind === 'yihuo'" class="enc-btn-sub">灵魂力 -{{ o.soulCost }} · 收服率 {{ Math.round(o.chance * 100) }}%<span v-if="o.chanceBonus > 0">（基础 {{ Math.round(o.chanceBase * 100) }}% + 焚决 {{ Math.round(o.chanceBonus * 100) }}%）</span></em>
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
            <h3 class="alch-title">丹炉 <span class="at-dot">·</span> 丹道十品</h3>
            <div class="alch-stats">
              <div class="as-item">
                <span class="as-label">丹道熟练度</span>
                <span class="as-value">{{ cave.void.danExp }}</span>
              </div>
              <div class="as-item">
                <span class="as-label">灵魂境界</span>
                <span class="as-value violet">{{ soulRealm.name }}</span>
              </div>
              <div class="as-item">
                <span class="as-label">灵魂力</span>
                <span class="as-value violet">{{ cave.void.soulPower }} / {{ soulPowerMax() }}</span>
                <span class="as-bar"><i :style="{ width: soulPowerPct + '%' }"></i></span>
              </div>
            </div>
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
              :class="[pillState(p), gradeTone(p), { high: isHighGrade(p) }]"
            >
              <div class="ar-line1">
                <span class="ar-grade">{{ p.grade }}</span>
                <span class="ar-name">{{ p.name }}</span>
                <span
                  v-if="currentFireInfo()"
                  class="ar-firemark"
                  :style="{ color: currentFireInfo().hex, textShadow: '0 0 9px ' + currentFireInfo().hex }"
                  :title="'本炉火：' + currentFireInfo().name"
                >{{ currentFireInfo().ico }}</span>
                <span class="ar-rate">成丹率 {{ Math.round(bonusRate(p.rate, p) * 100) }}%<em v-if="selectedFireBonus() > 0" class="ar-firebonus"> +火</em><em v-if="hasDanyun(p)" class="ar-danyun"> 丹韵</em></span>
              </div>
              <div class="ar-line2">
                <span v-for="(c, i) in costParts(p)" :key="i" class="ar-cost">{{ c }}</span>
              </div>
              <div class="ar-line3">
                <button
                  class="ar-btn"
                  :class="pillState(p)"
                  :disabled="pillState(p) !== 'ready'"
                  @click="openFirePick('pill', p)"
                >{{ pillBtnText(p) }}</button>
              </div>
            </div>
          </div>
          <p class="alch-soul-tip">灵魂境界决定炼丹上限 · 凡境一至七品 / 灵境八品赋灵 / 天境九品 / 帝境帝品</p>
          <p class="alch-tip">成丹有普通 / 小成 / 大成之分 · 升灵有炸鼎风险 · 失败则材料尽损</p>
          <button class="res-btn" @click="closeAlch">收 炉</button>
        </div>
      </div>
    </transition>

    <!-- ================= 神兵淬炼弹窗 ================= -->
    <transition name="fade">
      <div v-if="forge.open" class="vd-mask" @click.self="closeForge">
        <div class="vd-modal forge-modal">
          <div class="forge-head">
            <h3 class="forge-title">锻台 <span class="at-dot">·</span> 神兵淬炼</h3>
            <p class="forge-sub">铸出即 0 级 · 淬炼升级涨战力涨售价 · 满 5 级为巅峰</p>
          </div>

          <template v-if="forgeTarget">
            <!-- 神兵概览 -->
            <div class="forge-weapon">
              <div class="fw-badge" :style="{ color: qualityInfo(forgeTarget.quality).color, borderColor: qualityInfo(forgeTarget.quality).color }">
                {{ qualityInfo(forgeTarget.quality).name }}
              </div>
              <div class="fw-main">
                <span class="fw-name">{{ forgeTarget.name }}</span>
                <span class="fw-from">{{ forgeTarget.from }} · {{ forgeTarget.level }}级</span>
              </div>
            </div>

            <!-- 满级巅峰 -->
            <div v-if="forgeIsPeak" class="forge-peak">
              <p class="fp-mark">巅 峰</p>
              <p class="fp-text">【{{ forgeTarget.name }}】已至巅峰之境，威能圆满，不可再淬炼。</p>
              <button class="forge-btn" @click="closeForge">收 手</button>
            </div>

            <template v-else>
              <!-- 升级前后对比 -->
              <div class="forge-compare">
                <div class="fc-col">
                  <span class="fc-label">当前 {{ forgeTarget.level }} 级</span>
                  <span class="fc-power">战力 +{{ weaponPower(forgeTarget) }}</span>
                  <span class="fc-price">售价 ◈{{ weaponSellPrice(forgeTarget) }}</span>
                </div>
                <span class="fc-arrow">⟶</span>
                <div class="fc-col next">
                  <span class="fc-label">升至 {{ forgeTarget.level + 1 }} 级</span>
                  <span class="fc-power">战力 {{ forgeBaseNextPower }}↑</span>
                  <span class="fc-price">售价 ◈{{ forgeBaseNextPrice }}</span>
                </div>
              </div>

              <!-- 本炉火 -->
              <div class="forge-fire">
                <span class="ff-label">本炉火</span>
                <button class="ff-pick" @click="openFirePick('forge', null)">
                  <span v-if="currentFireInfo()" class="ff-ico" :style="{ color: currentFireInfo().hex, textShadow: '0 0 8px ' + currentFireInfo().hex }">{{ currentFireInfo().ico }}</span>
                  <b :style="currentFireInfo() ? { color: currentFireInfo().hex } : {}">{{ fireCurName }}</b>
                  <em v-if="selectedFireBonus() > 0">+{{ Math.round(selectedFireBonus() * 100) }}%</em>
                  <span class="ff-change">换火 ▸</span>
                </button>
              </div>

              <!-- 成功率 -->
              <div class="forge-rate">
                <span class="fr-label">淬炼成功率</span>
                <span class="fr-val">{{ Math.round(forgeRate * 100) }}%</span>
                <span class="fr-bar"><i :style="{ width: (forgeRate * 100) + '%' }"></i></span>
              </div>

              <!-- 消耗 -->
              <div v-if="forgeCost" class="forge-cost">
                <span class="fcost-title">淬炼消耗</span>
                <div class="fcost-row">
                  <span class="fcost-item" :class="{ lack: (cave.void[forgeCost.ore] || 0) < forgeCost.count }">
                    {{ forgeOreName(forgeCost.ore) }} ×{{ forgeCost.count }} <em>（持 {{ cave.void[forgeCost.ore] || 0 }}）</em>
                  </span>
                  <span class="fcost-item" :class="{ lack: cave.stones < forgeCost.stones }">
                    灵石 ◈{{ forgeCost.stones }} <em>（持 {{ cave.stones }}）</em>
                  </span>
                </div>
                <p class="fcost-note">失败则灵石折半扣除、矿石尽数消散，等级不变 · 品质「{{ qualityInfo(forgeTarget.quality).name }}」永久保留</p>
              </div>

              <button
                class="forge-btn"
                :class="{ disabled: !forgeCanAfford }"
                :disabled="!forgeCanAfford"
                @click="openFirePick('forge', null)"
              >{{ forgeCanAfford ? '开 炉 淬 炼' : '材料 / 灵石不足' }}</button>
            </template>
          </template>
        </div>
      </div>
    </transition>

    <!-- ================= 选火面板（炼丹 / 淬炼 / 铸器 共用） ================= -->
    <transition name="fade">
      <div v-if="firePick.open" class="vd-mask fp-mask" @click.self="closeFirePick">
        <div class="vd-modal fp-modal">
          <div class="fp-head">
            <h3 class="fp-title">择 <span class="at-dot">·</span> 本 炉 之 火</h3>
            <p class="fp-sub">同一时间只烧一朵异火 · 不叠加 · 榜位越高加成越强（封顶 {{ Math.round(SUCCESS_CAP * 100) }}%）</p>
          </div>

          <div class="fp-body">
            <!-- 帝炎：置顶 · 金框 -->
            <div
              class="fp-featured"
              :class="{ owned: fireDiyanOwned, locked: !fireDiyanOwned, sel: selectedFire === 1 }"
              @click="pickFire(1)"
            >
              <span class="fpf-crown">帝</span>
              <span class="fpf-ico" :style="{ color: fireDiyan.hex, textShadow: '0 0 14px ' + fireDiyan.hex }">{{ fireDiyan.ico }}</span>
              <span class="fpf-info">
                <b class="fpf-name">帝炎 <em>异火榜第一</em></b>
                <small class="fpf-tip">{{ fireDiyanOwned ? fireDiyan.tip : '帝炎待凝 · 需先集齐其余二十二种异火' }}</small>
              </span>
              <span class="fpf-bonus">+{{ Math.round(fireDiyan.refineBonus * 100) }}%</span>
              <span class="fpf-status">{{ fireDiyanOwned ? '已收录' : '未收录 · 锁定' }}</span>
            </div>

            <!-- 分组 -->
            <div v-for="g in firePickGroups" :key="g.key" class="fp-group">
              <div class="fp-group-title"><i :style="{ background: g.color }"></i>{{ g.label }}</div>
              <div class="fp-grid">
                <div
                  v-for="f in g.fires" :key="f.rank"
                  class="fp-card"
                  :class="['tier-' + f.tier, { owned: canSelectFire(f), locked: !canSelectFire(f), sel: selectedFire === f.rank }]"
                  @click="pickFire(f.rank)"
                >
                  <span class="fpc-ico" :style="{ color: f.hex, textShadow: '0 0 10px ' + f.hex }">{{ f.ico }}</span>
                  <span class="fpc-name">{{ f.name }}</span>
                  <span class="fpc-bonus">+{{ Math.round(f.refineBonus * 100) }}%</span>
                  <span class="fpc-status">{{ canSelectFire(f) ? '已收录' : '未收录 · 锁定' }}</span>
                  <span class="fpc-tip">{{ canSelectFire(f) ? f.tip : '尚未收录 · 暂不可用' }}</span>
                </div>
              </div>
            </div>

            <!-- 凡火 -->
            <div class="fp-group">
              <div class="fp-group-title"><i style="background: #7a7f96"></i>凡火</div>
              <div class="fp-grid">
                <div class="fp-card fp-common" :class="{ sel: selectedFire === 0 }" @click="pickFire(0)">
                  <span class="fpc-ico">♨</span>
                  <span class="fpc-name">凡火</span>
                  <span class="fpc-bonus">+0%</span>
                  <span class="fpc-status">无额外加成</span>
                  <span class="fpc-tip">普通丹火 · 无额外加成</span>
                </div>
              </div>
            </div>
          </div>

          <div class="fp-footer">
            <p class="fp-confirm">
              本次以 <b :style="{ color: fireCurColor }">【{{ fireCurName }}】</b> 为炉火，{{ firePick.mode === 'pill' ? '炼丹' : '淬炼' }}成功率
              <b class="green">+{{ Math.round(fireCurBonus * 100) }}%</b>，最终 <b class="green">{{ fireFinalRate }}%</b>，是否开炉？
            </p>
            <p v-if="fireDanyun" class="fp-danyun">丹韵加成已生效 · 顶级异火驾驭高品丹，丹成自带异象。</p>
            <p v-if="fireWeak" class="fp-weak">此火性尚弱，炼此高阶丹药恐有不稳，成功率偏低。</p>
            <div class="fp-actions">
              <button class="fp-cancel" @click="closeFirePick">再 想 想</button>
              <button class="fp-ok" @click="confirmFirePick">确 认 开 炉</button>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <!-- ================= 异火图鉴弹窗 ================= -->
    <transition name="fade">
      <div v-if="yihuoBook.open" class="vd-mask" @click.self="closeYihuoBook">
        <div class="vd-modal yihuo-modal">
          <div class="yh-head">
            <h3 class="yh-title"><span class="yh-fire">🔥</span> 异火图鉴 <span class="yh-sub">· 斗破异火榜</span></h3>
            <p class="yh-count">已收 <b>{{ yihuoCount() }}</b> / {{ YIHUO.length }} <span class="yh-pct">{{ yihuoPct }}%</span></p>
            <span class="yh-bar"><i :style="{ width: yihuoPct + '%' }"></i></span>
            <p class="yh-bonus">本炉火【{{ fireCurName }}】· 炼丹/锻造 <b>+{{ Math.round(selectedFireBonus() * 100) }}%</b><em>（单朵加成，封顶 {{ Math.round(SUCCESS_CAP * 100) }}%）</em></p>
          </div>

          <!-- 焚决 · 斗帝功法（只增幅收服异火，不改异火丹/锻加成） -->
          <div class="fj-panel">
            <div class="fj-top">
              <span class="fj-sigil">焚</span>
              <div class="fj-meta">
                <span class="fj-name">焚决 · {{ hasFenjue() ? fenjueInfo().grade : '未习得' }}</span>
                <span class="fj-desc">斗帝功法 · 只增幅收服异火，不改异火丹/锻加成</span>
              </div>
              <button v-if="!hasFenjue()" class="fj-learn" @click="doLearnFenjue">习得焚决</button>
              <span v-else class="fj-badge">收服 +{{ Math.round(fenjueBonus() * 100) }}%</span>
            </div>
            <div class="fj-lvbar"><i v-for="n in 10" :key="n" class="fj-seg" :class="{ on: n <= fenjueLevel() }"></i></div>
            <p class="fj-state">焚决等级 {{ fenjueLevel() }} / 10<template v-if="hasFenjue()"> · 收服异火加成 <b>+{{ Math.round(fenjueBonus() * 100) }}%</b></template></p>
            <p v-if="fenjueNext()" class="fj-next">下一层【{{ fenjueNext().grade }} · +{{ Math.round(fenjueNext().bonus * 100) }}%】条件：{{ fenjueNext().cond }}</p>
            <p v-else class="fj-max">焚决圆满 · 万火臣服，收服异火增幅抵达上限（+40%）</p>
          </div>

          <div class="yh-grid">
            <div
              v-for="f in YIHUO"
              :key="f.rank"
              class="yh-card"
              :class="[ 'tier-' + f.tier, { owned: bookHas(f.rank), locked: f.rank === 1 && !diyanReady() } ]"
            >
              <template v-if="bookHas(f.rank)">
                <span class="yhc-rank">第 {{ f.rank }}</span>
                <span class="yhc-ico">{{ f.ico }}</span>
                <span class="yhc-name">{{ f.name }}</span>
                <span class="yhc-color">{{ f.color }}</span>
                <span class="yhc-desc">{{ f.desc }}</span>
                <span class="yhc-bonus">丹/锻 +{{ Math.round(yihuoBonusOfLocal(f.rank) * 100) }}%</span>
                <span class="yhc-ok">已入火库 · 温养丹火锻火</span>
              </template>
              <template v-else-if="f.rank === 1 && !diyanReady()">
                <span class="yhc-rank">第 1</span>
                <span class="yhc-ico lock">锁</span>
                <span class="yhc-name">帝炎</span>
                <span class="yhc-locked-tip">帝炎待凝 · 需先集齐其余二十二种异火</span>
              </template>
              <template v-else>
                <span class="yhc-rank">第 {{ f.rank }} ?</span>
                <span class="yhc-ico unknown">?</span>
                <span class="yhc-name unknown">未知异火</span>
                <span class="yhc-desc">异火尚存于天地，有待机缘。</span>
              </template>
            </div>
          </div>

          <div class="yh-evolve">
            <template v-if="yihuoAll()">
              <p class="yhe-ready">二十三朵异火已齐 · 玄重尺可蜕为「异火恒古尺」</p>
              <button class="yhe-btn" :disabled="!xuanzhiItems.length" @click="doEvolve">
                {{ xuanzhiItems.length ? '引万火 · 进化恒古尺' : '背包中须持有玄重尺' }}
              </button>
            </template>
            <template v-else-if="hasEvolved">
              <p class="yhe-ready">异火恒古尺已至圆满，无需再淬。</p>
            </template>
            <template v-else>
              <p class="yhe-lack">异火尚未聚齐，玄重尺无法蜕化，还差 {{ YIHUO.length - yihuoCount() }} 种异火。</p>
            </template>
          </div>
          <button class="res-btn" @click="closeYihuoBook">合 上册 页</button>
        </div>
      </div>
    </transition>

    <!-- ================= 全屏异火特效 ================= -->
    <transition name="fxfade">
      <div v-if="fireFx.show" class="yh-fx" :class="'fx-' + fireFx.kind" aria-hidden="true">
        <div class="yhfx-flames"></div>
        <div class="yhfx-glow"></div>
        <div class="yhfx-content">
          <span class="yhfx-seal">{{ fireFx.lines[0] }}</span>
          <p class="yhfx-title">{{ fireFx.title }}</p>
          <p class="yhfx-sub">{{ fireFx.sub }}</p>
          <span class="yhfx-seal">{{ fireFx.lines[1] }}</span>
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
  GOD_WEAPONS,
  WEAPON_MAX_LEVEL,
  FORGE_RATES,
  FORGE_COSTS,
  FORGE_ORES,
  forgeOreName,
  godWeaponInfo,
  isGodWeapon,
  // 异火系统
  YIHUO,
  SUCCESS_CAP,
  selectedFire,
  selectFire,
  currentFireInfo,
  selectedFireBonus,
  refineBonusFor,
  hasDanyun,
  isWeakFire,
  yihuoInfo,
  yihuoCount,
  yihuoCountExceptDiyan,
  hasYihuo,
  diyanReady,
  yihuoBonusOf,
  yihuoAll,
  bonusRate,
  gainYihuo,
  FENJUE_LEVELS,
  hasFenjue,
  fenjueLevel,
  fenjueInfo,
  fenjueNext,
  fenjueBonus,
  fireCatchBase,
  fireFinalChance,
  learnFenjue,
  EVOLVED_NAME,
  isEvolved,
  evolveWeapon,
  addPillToBag,
  addWeaponToBag,
  pillSellPrice,
  weaponSellPrice,
  weaponPower,
  qualityInfo,
  weaponTierInfo,
  refineWeapon,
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
/** 每次域外前行撞见「异火现世」的概率（集齐后不再触发） */
const YIHUO_CHANCE = 0.07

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
/** 灵魂力进度百分比（用于顶部细进度条） */
const soulPowerPct = computed(() => {
  const max = soulPowerMax()
  return max > 0 ? Math.min(100, Math.max(0, (cave.void.soulPower / max) * 100)) : 0
})

function openAlch() { alch.open = true }
function closeAlch() { alch.open = false }

/* ==================== 选火面板（炼丹 / 淬炼 / 铸器 共用） ==================== */
const firePick = reactive({ open: false, mode: 'pill', pill: null })  // mode: pill | forge | craft
/** 分组：顶级(1-5) / 中上(6-12) / 普通(13-23)，帝炎单列置顶 */
const firePickGroups = computed(() => [
  { key: 'top', label: '顶级异火 · 一至五', color: '#ffcf8a', fires: YIHUO.filter((f) => f.rank >= 2 && f.rank <= 5) },
  { key: 'upper', label: '中上异火 · 六至十二', color: '#c9a6ff', fires: YIHUO.filter((f) => f.rank >= 6 && f.rank <= 12) },
  { key: 'normal', label: '普通异火 · 十三至二十三', color: '#6fe9ff', fires: YIHUO.filter((f) => f.rank >= 13 && f.rank <= 23) }
])
const fireDiyan = computed(() => yihuoInfo(1))
const fireDiyanOwned = computed(() => diyanReady())
/** 该朵是否可选（已收录）；帝炎以凝练状态为准 */
function canSelectFire(f) { return f.rank === 1 ? diyanReady() : hasYihuo(f.rank) }
/** 打开选火面板：记录本次用途与目标丹药 */
function openFirePick(mode, pill) {
  firePick.mode = mode
  firePick.pill = pill || null
  firePick.open = true
}
function closeFirePick() { firePick.open = false }
/** 点选一朵火：未收录则提示锁定，已收录写入 select_huohuo */
function pickFire(rank) {
  const r = selectFire(rank)
  if (!r.ok) { toast(r.msg); return }
  toast(rank === 0 ? '本炉火已择【凡火】· 无额外加成' : `本炉火已择【${currentFireInfo().name}】· 丹/锻 +${Math.round(currentFireInfo().refineBonus * 100)}%`)
}
/** 当前炉火信息（面板底部确认提示用） */
const fireCur = computed(() => currentFireInfo())
const fireCurName = computed(() => fireCur.value ? fireCur.value.name : '凡火')
const fireCurColor = computed(() => fireCur.value ? fireCur.value.hex : '#d9c8ff')
/** 本次加成（含丹韵），锻造/铸器只取所选火加成 */
const fireCurBonus = computed(() => refineBonusFor(firePick.mode === 'pill' ? firePick.pill : null))
/** 最终成功率（封顶 95%）：按用途取基础率 */
const fireFinalRate = computed(() => {
  let base = 0
  if (firePick.mode === 'pill') base = firePick.pill ? firePick.pill.rate : 0
  else if (firePick.mode === 'forge') base = forgeTarget.value && forgeTarget.value.level < WEAPON_MAX_LEVEL ? FORGE_RATES[forgeTarget.value.level] : 0
  else if (firePick.mode === 'craft') base = CRAFT_RATE
  return Math.round(Math.min(SUCCESS_CAP, base + fireCurBonus.value) * 100)
})
/** 顶级火炼高品丹的丹韵提示 / 低品火炼高品丹的心火不足提示（仅炼丹） */
const fireDanyun = computed(() => firePick.mode === 'pill' && hasDanyun(firePick.pill))
const fireWeak = computed(() => firePick.mode === 'pill' && isWeakFire(firePick.pill))
/** 确认开炉：关闭面板并把选择落到各自的炼制流程 */
function confirmFirePick() {
  const { mode, pill } = firePick
  firePick.open = false
  if (mode === 'pill') refine(pill)
  else if (mode === 'forge') doRefine()
  else if (mode === 'craft') craftForge()
}

/** 丹方是否已解锁（丹道熟练度达标） */
function pillUnlocked(p) { return cave.void.danExp >= p.needExp }
/** 灵魂境界是否够炼此丹（八品灵境 / 九品天境 / 帝品帝境） */
function pillSoulUnlocked(p) { return cave.void.soulRealm >= p.needSoul }
/** 开鼎灵魂力是否足够 */
function pillSoulAfford(p) { return cave.void.soulPower >= p.soulCost }
/** 材料是否充足 */
function pillAfford(p) {
  return cave.void.herb >= (p.cost.herb || 0)
    && cave.void.benyuanSui >= (p.cost.benyuanSui || 0)
    && cave.void.tatianSui >= (p.cost.tatianSui || 0)
}
/** 消耗拆成一行短标签 */
function costParts(p) {
  const parts = []
  if (p.cost.herb) parts.push(`灵草×${p.cost.herb}`)
  if (p.cost.benyuanSui) parts.push(`本源碎料×${p.cost.benyuanSui}`)
  if (p.cost.tatianSui) parts.push(`踏天道痕×${p.cost.tatianSui}`)
  parts.push(`灵魂力×${p.soulCost}`)
  if (uplift.value) parts.push(`升灵×${p.upliftCost}`)
  return parts
}

/** 卡片状态：ready 可炼 / locked 未解锁（熟练度或境界不够）/ poor 材料或灵魂力不足 */
function pillState(p) {
  if (!pillUnlocked(p) || !pillSoulUnlocked(p)) return 'locked'
  if (!pillAfford(p) || !pillSoulAfford(p)) return 'poor'
  return 'ready'
}

/** 按钮文案：可炼显示起火，未解锁写明缺口，材料/灵魂力不足置灰提示 */
function pillBtnText(p) {
  const st = pillState(p)
  if (st === 'locked') {
    if (!pillSoulUnlocked(p)) return `未解锁·需${SOUL_REALMS[p.needSoul].name}`
    return `未解锁·需熟练度 ${p.needExp}`
  }
  if (st === 'poor') {
    if (!pillSoulAfford(p)) return '灵魂力不足'
    return '材料不足'
  }
  return uplift.value ? '升灵起火 · 炼丹' : '起火炼丹'
}

/** 品级色阶：白 → 青 → 紫 → 金 */
function gradeTone(p) {
  if (p.needExp < 50) return 'tone-white'
  if (p.needExp < 150) return 'tone-cyan'
  if (p.needExp < 330) return 'tone-violet'
  return 'tone-gold'
}
/** 七品及以上（门槛 330+）加一层淡紫光效 */
function isHighGrade(p) { return p.needExp >= 330 }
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

  // 异火现世：约 7% 概率；从未收录且非帝炎的异火中抽，高排名更低概率
  if (!yihuoAll() && Math.random() < YIHUO_CHANCE) {
    const pool = YIHUO.filter((f) => f.rank !== 1 && !hasYihuo(f.rank))
    if (pool.length) {
      const weights = pool.map((f) => 25 - f.rank)
      const total = weights.reduce((a, b) => a + b, 0)
      let r = Math.random() * total
      let pickedRank = pool[pool.length - 1].rank
      for (let i = 0; i < pool.length; i++) {
        r -= weights[i]
        if (r <= 0) { pickedRank = pool[i].rank; break }
      }
      const ev = FIRE_EVENT.build(pickedRank)
      enc.open = true
      enc.encounter = ev
      enc.kindName = `异火现世 · 异火榜第${pickedRank}`
      enc.metName = ev.name
      enc.metType = 'yihuo'
      enc.enemy = 0
      enc.text = ev.text
      enc.options = ev.options
      return
    }
  }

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

  /* 异火现世：尝试收服（耗灵魂力判定）/ 不敢强收（按 fx 结算） */
  if (o.kind === 'yihuo') {
    tryCaptureFire(o)
    return
  }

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

  // 2) 成丹率判定（本炉火加成 + 丹韵，封顶 95%）：炸炉则丹火反噬，扣灵魂力，严重时神魂受损
  const refineRate = bonusRate(p.rate, p)
  if (Math.random() >= refineRate) {
    const backlash = 3 + p.needSoul * 4 + Math.floor(Math.random() * 4)
    cave.void.soulPower = Math.max(0, cave.void.soulPower - backlash)
    const damaged = Math.random() < 0.2 + p.needSoul * 0.12
    if (damaged) hurtSoul()
    persistCave()
    openResult({
      tag: `丹炉 · ${p.name} · 炸炉`,
      text: `火性不稳，丹炉一震，丹药化为飞灰。${p.burst}`,
      hint: `灵魂力 -${needSoul} · 丹火反噬灵魂力 -${backlash}${damaged ? ' · 神魂受损，灵魂力获取减半' : ''} · 材料尽损`,
      extra: damaged ? '【神魂遭凶念侵蚀，灵魂力受损，需静养恢复】' : (isWeakFire(p) ? '【此火性尚弱，驾驭高阶丹药不稳，丹炉崩裂】' : ''),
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
  // 炼丹回火：极小概率在丹火中凝出一缕异火本源
  const rebirth = tryFireRebirth(0.05)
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
  const pillParts = [
    { text: `${p.grade}${p.name}×1 · ${qualityInfo(quality).name}` },
    { text: `丹道熟练度 +${p.expGain}` },
    { text: `灵魂经验 +${soulExpGain}` },
    { text: `灵魂力 -${needSoul}`, bad: true }
  ]
  if (rebirth && rebirth.ok) {
    pillParts.push({ text: `【丹火回火】异火榜第${rebirth.rank}・${rebirth.name}现于丹炉` })
  }
  openResult({
    tag: `丹炉 · ${p.grade}${p.name} · ${tierName}`,
    text: spirit ? `${base.text} 丹雷淬炼之下，丹中自有灵性流转，丹药已收入囊中。` : `${base.text} 丹药已收入囊中。`,
    parts: pillParts,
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
  if (Math.random() < bonusRate(CRAFT_RATE)) {
    // 随机产出 12 把主角神兵之一，默认 0 级 + 随机品质，可装备/淬炼/出售
    const god = GOD_WEAPONS[Math.floor(Math.random() * GOD_WEAPONS.length)]
    const quality = rollQuality()
    const w = addWeaponToBag({ name: god.name, from: god.from, tier: god.tier, quality, level: 0, count: 1 })
    cave.void.forgeExp += 1
    // 锻造回火：小概率凝出异火本源
    const rebirth = tryFireRebirth(0.06)
    persistCave()
    const parts = [
      { text: `神兵「${god.name}」×1 · ${qualityInfo(quality).name} · 0级` },
      { text: `${god.from} · 装备战力 +${weaponPower(w)}` },
      { text: '铸器熟练度 +1' }
    ]
    if (rebirth && rebirth.ok) {
      parts.push({ text: `【火中回火】异火榜第${rebirth.rank}・${rebirth.name}现于锻火`, bad: false })
    }
    openResult({
      tag: `锻台 · 神兵铸成`,
      text: `炉火纯青，一柄${qualityInfo(quality).name}神兵「${god.name}」成型，锋芒内敛，已收入囊中。`,
      parts,
      hint: '神兵可装备提升战力，可淬炼升级涨战力涨售价，亦可于坊市出售换取灵石。'
    })
  } else {
    persistCave()
    openResult({ tag: '锻台 · 锻毁', text: '熔炼失控，矿石尽数损毁。', bad: true })
  }
}

/* ==================== 神兵淬炼弹窗 ==================== */
const forge = reactive({ open: false, id: '', name: '', level: 0, quality: 'common', tier: 'mid', from: '' })
/** 当前淬炼目标对象（响应式取最新，避免堆叠数量变化后引用失效） */
const forgeTarget = computed(() => cave.void.bagWeapons.find((x) => x.id === forge.id) || null)
/** 当前等级的淬炼成功率（0→1 … 4→5）；满级为 100（仅展示用） */
const forgeRate = computed(() =>
  forgeTarget.value && forgeTarget.value.level < WEAPON_MAX_LEVEL
    ? bonusRate(FORGE_RATES[forgeTarget.value.level])
    : 1
)
/** 当前等级的升级消耗 */
const forgeCost = computed(() => {
  const t = forgeTarget.value
  if (!t || t.level >= WEAPON_MAX_LEVEL) return null
  const table = FORGE_COSTS[t.tier]
  return table ? table[t.level] : null
})
/** 下一级预览对象（复用售价/战力函数的口径） */
const forgeNextStub = computed(() => {
  const t = forgeTarget.value
  if (!t || t.level >= WEAPON_MAX_LEVEL) return null
  return { name: t.name, from: t.from, tier: t.tier, quality: t.quality, level: t.level + 1 }
})
/** 升至下一级后的战力预览 */
const forgeBaseNextPower = computed(() => forgeNextStub.value ? weaponPower(forgeNextStub.value) : 0)
/** 升至下一级后的售价预览 */
const forgeBaseNextPrice = computed(() => forgeNextStub.value ? weaponSellPrice(forgeNextStub.value) : 0)
/** 是否满级 */
const forgeIsPeak = computed(() => !!forgeTarget.value && forgeTarget.value.level >= WEAPON_MAX_LEVEL)
/** 材料/灵石是否充足 */
const forgeCanAfford = computed(() => {
  const c = forgeCost.value
  if (!c) return false
  return (cave.void[c.ore] || 0) >= c.count && cave.stones >= c.stones
})

function openRefine(w) {
  forge.open = true
  forge.id = w.id
  forge.name = w.name
  forge.level = w.level
  forge.quality = w.quality
  forge.tier = w.tier
  forge.from = w.from
}
function closeForge() { forge.open = false }

/** 执行淬炼：结果走通用文案弹窗 */
function doRefine() {
  const t = forgeTarget.value
  if (!t) { toast('此物不在囊中'); closeForge(); return }
  const r = refineWeapon(t.id)
  if (r.full) {
    // 满级提示（按钮通常已禁用，作兜底）
    openResult({ tag: '淬炼 · 巅峰', text: r.msg, hint: '此神兵威能已满，无需再淬。' })
    closeForge()
    return
  }
  if (!r.ok) {
    toast(r.msg)
    return
  }
  if (r.success) {
    openResult({
      tag: `淬炼成功 · ${r.name} · ${r.level}级`,
      text: r.msg,
      parts: [
        { text: `战力 +${r.powerAfter - r.powerBefore} · 现值 ${r.powerAfter}` },
        { text: `售价 ◈${r.priceBefore} → ◈${r.priceAfter}` },
        { text: `${r.oreCost.name}×${r.oreCost.count} · 灵石 -◈${r.stonesCost}`, bad: true }
      ],
      hint: `淬炼成功率 ${Math.round(r.rate * 100)}% · 品质「${qualityInfo(forge.quality).name}」保留。`
    })
  } else {
    openResult({
      tag: `淬炼失败 · ${r.name} · ${r.level}级`,
      text: r.msg,
      parts: [
        { text: `${r.oreCost.name}×${r.oreCost.count} 尽数消散`, bad: true },
        { text: `灵石 -◈${r.lost}（折半）`, bad: true },
        { text: '等级未变 · 战力与售价不变' }
      ],
      hint: `本淬炼成功率 ${Math.round(r.rate * 100)}%。再备材料，可再试一次。`,
      bad: true
    })
  }
  closeForge()
}

/* ==================== 异火系统（图鉴 / 收服 / 回火 / 进化 / 特效） ==================== */
/** 全屏异火特效：kind = diyan 帝炎凝练 / evolve 恒古尺现世 */
const fireFx = reactive({ show: false, kind: '', title: '', sub: '', lines: [] })
let fireFxTimer = null
function triggerFireFx(kind) {
  if (kind === 'diyan') {
    fireFx.kind = 'diyan'
    fireFx.title = '帝 炎 降 世'
    fireFx.sub = '二十二火归一 · 万火俯首'
    fireFx.lines = ['异火之祖', '焚天灭地']
  } else {
    fireFx.kind = 'evolve'
    fireFx.title = '异火恒古尺 · 现世'
    fireFx.sub = '二十三火归尺 · 传世至宝'
    fireFx.lines = ['尺藏万火', '杀伐相随']
  }
  fireFx.show = true
  clearTimeout(fireFxTimer)
  fireFxTimer = setTimeout(() => (fireFx.show = false), 3000)
}

/** 火中回火：成功炼制/铸器时，小概率凝出一缕异火本源；高排名概率更低 */
function tryFireRebirth(baseChance) {
  // 已集齐则不再回火
  if (yihuoAll()) return null
  if (Math.random() >= baseChance) return null
  // 未收录、非帝炎的异火中按权重抽（排名越靠后权重越高）
  const pool = YIHUO.filter((f) => f.rank !== 1 && !hasYihuo(f.rank))
  if (!pool.length) return null
  const weights = pool.map((f) => 25 - f.rank)
  const total = weights.reduce((a, b) => a + b, 0)
  let r = Math.random() * total
  let picked = pool[pool.length - 1]
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i]
    if (r <= 0) { picked = pool[i]; break }
  }
  const g = gainYihuo(picked.rank)
  if (g.diyan) triggerFireFx('diyan')
  return g
}

/** 遭遇「异火现世」：把可收服目标暂存，走 enc 事件分支 */
const FIRE_EVENT = {
  kindName: '异火现世',
  build(rank) {
    const f = yihuoInfo(rank)
    return {
      name: f.name, rank, text: `虚空深处一缕异火摇曳，天地灵气向它汇聚——正是异火榜第 ${rank} ・${f.name}（${f.color}）。可强压神魂尝试收服。`,
      options: [
        { label: '尝试收服', kind: 'yihuo', rank, soulCost: 10 + rank,
          chance: fireFinalChance(rank), chanceBase: fireCatchBase(rank), chanceBonus: fenjueBonus(),
          text: `你凝神逼出灵魂力，向那缕${f.name}探手抓去……` },
        { label: '不敢强收', kind: 'leave', text: '异火威压太过恐怖，你记下方位，暂时退去。', fx: {} }
      ]
    }
  }
}

/** 收服异火：耗灵魂力判定；成功入库（可能凝练帝炎），失败灵魂力小损 */
function tryCaptureFire(o) {
  const f = yihuoInfo(o.rank)
  const cost = o.soulCost
  const withFj = hasFenjue()
  if (cave.void.soulPower < cost) {
    openResult({ tag: '收服异火', text: `灵魂力不足（需 ${cost}），难以靠近${f.name}。`, bad: true })
    closeEnc()
    return
  }
  cave.void.soulPower -= cost
  // 收服概率 = 该朵基础概率 + 焚决加成（封顶100%）；焚决只作用于收服，不改异火丹/锻加成
  const chancePart = `收服率 ${Math.round((o.chance || 0) * 100)}%（基础 ${Math.round((o.chanceBase ?? o.chance ?? 0) * 100)}%${(o.chanceBonus || 0) > 0 ? ` + 焚决 ${Math.round(o.chanceBonus * 100)}%` : ''}）`
  if (Math.random() < o.chance) {
    const g = gainYihuo(o.rank)
    persistCave()
    // 焚决升级提示（逐级，可连升；满级另用巅峰文案）
    let upTip = ''
    if (g.fenjueUp) {
      upTip = g.fenjueUp >= 10
        ? '焚决登临巅峰，万火臣服！收服异火增幅抵达上限。'
        : `焚决再进一步，收服异火的力量更强！（第 ${g.fenjueUp} 层 · ${FENJUE_LEVELS[g.fenjueUp].grade}）`
    }
    const okText = withFj ? '焚决运转，你顺利收服此异火！' : '你耗费心力，成功收服异火！'
    if (g.diyan) {
      triggerFireFx('diyan')
      openResult({ tag: '异火收服 · 帝炎凝练', text: '二十二火归一，帝炎自火库中升腾，万火俯首！',
        hint: `灵魂力 -${cost} · ${chancePart} · 帝炎炼丹/锻造加成 +${Math.round(yihuoBonusOf(1) * 100)}%（择其为炉火时生效）`,
        extra: (upTip ? upTip + ' ' : '') + '【全屏异火特效已触发】' })
    } else {
      openResult({ tag: `异火收服 · 第${o.rank}`, text: okText,
        hint: `灵魂力 -${cost} · ${chancePart} · ${g.msg} · ${f.name}炼丹/锻造加成 +${Math.round(yihuoBonusOf(o.rank) * 100)}%（择其为炉火时生效）`,
        extra: upTip })
    }
  } else {
    const loss = Math.min(cave.void.soulPower, 3 + Math.floor(Math.random() * 4))
    cave.void.soulPower -= loss
    persistCave()
    const failText = withFj ? '焚决增幅之下，依旧没能降服异火，它遁走了。' : '异火狂暴无比，你无力收服，它消散离去。'
    openResult({ tag: '收服异火 · 失败', text: failText,
      hint: `灵魂力 -${cost + loss} · ${chancePart} · ${f.name}遁入虚空深处`, bad: true })
  }
  closeEnc()
}

/** 图鉴弹窗 */
const yihuoBook = reactive({ open: false })
function openYihuoBook() { yihuoBook.open = true }
function closeYihuoBook() { yihuoBook.open = false }
/** 习得焚决（焚决任务）：仅一次，初次习得为 1 级黄阶低级 */
function doLearnFenjue() {
  const r = learnFenjue()
  if (!r.ok) { toast(r.msg); return }
  persistCave()
  closeYihuoBook()
  openResult({ tag: '焚决 · 习得', text: r.msg,
    hint: `焚决第 ${r.level} 层 · ${FENJUE_LEVELS[r.level].grade} · 收服异火 +${Math.round(FENJUE_LEVELS[r.level].bonus * 100)}%`,
    extra: '收服异火时自动运转焚决；异火炼丹/锻造加成不受影响' })
}
/** 某朵是否已收录 */
function bookHas(rank) { return hasYihuo(rank) }
/** 图鉴进度百分比 */
const yihuoPct = computed(() => Math.round((yihuoCount() / YIHUO.length) * 100))
/** 单朵独立加成（图鉴展示用） */
function yihuoBonusOfLocal(rank) {
  return yihuoBonusOf(rank)
}

/** 玄重尺进化入口：背包里是否有可进化的玄重尺 */
const xuanzhiItems = computed(() => cave.void.bagWeapons.filter((w) => w.name === '玄重尺'))
/** 背包是否持有异火恒古尺 */
const hasEvolved = computed(() => cave.void.bagWeapons.some((w) => isEvolved(w)))
/** 打开进化确认（由图鉴页「进化」按钮触发） */
function doEvolve() {
  const target = xuanzhiItems.value[0]
  if (!target) { toast('背包中须持有玄重尺'); return }
  const r = evolveWeapon(target.id)
  if (!r.ok) {
    openResult({ tag: '玄重尺 · 蜕变未成', text: r.msg, bad: true })
    return
  }
  triggerFireFx('evolve')
  openResult({
    tag: '异火恒古尺 · 现世',
    text: r.msg,
    parts: [
      { text: `传世至宝「${r.name}」· 战力 ${r.power}` },
      { text: `基础售价 ◈${r.price}（5×结算）` },
      { text: '恒古尺成，尺藏万火，杀伐之时异火相随。' }
    ],
    hint: '进化后标记为传世至宝，不再受普通淬炼规则限制；可继续出售。',
    extra: '【全屏异火特效已触发】'
  })
  closeYihuoBook()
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

.vd-side,
.vd-main {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 主区变宽后，工坊按钮保持四列铺开，视觉与左侧面板区分 */
.vd-main .work-grid {
  grid-template-columns: repeat(4, 1fr);
}

@media (max-width: 900px) {
  .vd-main .work-grid {
    grid-template-columns: 1fr 1fr;
  }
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
.bl-name i { font-style: normal; color: #5f6b8c; font-size: 10px; margin-left: 3px; }
.bl-lv {
  font-style: normal;
  display: inline-block;
  margin-left: 5px;
  padding: 0 6px;
  border: 1px solid rgba(111, 233, 255, 0.45);
  border-radius: 999px;
  font-size: 9px;
  color: #6fe9ff;
  letter-spacing: 0.5px;
}
.bl-lv.peak { border-color: rgba(232, 198, 107, 0.7); color: var(--gold, #e8c66b); }
.bl-sub { font-size: 10px; letter-spacing: 0.5px; color: #7d89ad; }
.bl-acts { display: flex; flex-direction: column; gap: 5px; flex-shrink: 0; }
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
.bl-btn.refine { border-color: rgba(184, 166, 255, 0.55); color: #c9a6ff; background: rgba(184, 166, 255, 0.1); }
.bl-btn.refine:hover { background: rgba(184, 166, 255, 0.26); }
.bl-btn.refine.peak { border-color: rgba(232, 198, 107, 0.4); color: rgba(232, 198, 107, 0.6); background: transparent; cursor: default; }
.bl-btn.evolve { border-color: rgba(255, 140, 90, 0.7); color: #ffb08a; background: linear-gradient(100deg, rgba(255, 120, 60, 0.18), rgba(232, 198, 107, 0.14)); }
.bl-btn.evolve:hover { background: linear-gradient(100deg, rgba(255, 120, 60, 0.34), rgba(232, 198, 107, 0.26)); }
.bl-lv.evolved { border-color: rgba(255, 140, 90, 0.7); color: #ffb08a; background: rgba(255, 120, 60, 0.12); }

/* ---------- 异火图鉴入口 ---------- */
.yihuo-entry {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  margin-top: 12px;
  padding: 12px 16px;
  border: 1px solid rgba(255, 140, 90, 0.4);
  border-radius: 12px;
  background: linear-gradient(100deg, rgba(255, 110, 60, 0.12), rgba(232, 198, 107, 0.06));
  color: #f0e4c4;
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.2s, transform 0.2s, background 0.2s;
}
.yihuo-entry:hover { border-color: rgba(255, 140, 90, 0.8); transform: translateY(-2px); }
.yihuo-entry.full { border-color: rgba(232, 198, 107, 0.85); background: linear-gradient(100deg, rgba(255, 140, 60, 0.22), rgba(232, 198, 107, 0.16)); }
.ye-flame { font-size: 24px; filter: drop-shadow(0 0 8px rgba(255, 120, 40, 0.6)); }
.ye-main { flex: 1; display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.ye-name { font-family: var(--font-display, inherit); font-size: 15px; letter-spacing: 2px; color: #ffd7a8; }
.ye-progress { font-size: 11px; color: #cbb89c; letter-spacing: 0.5px; }
.ye-bar { display: block; height: 5px; border-radius: 999px; background: rgba(8, 9, 22, 0.6); overflow: hidden; margin-top: 2px; }
.ye-bar i { display: block; height: 100%; border-radius: 999px; background: linear-gradient(90deg, #ff7846, #ffd06b); transition: width 0.3s; }
.ye-go { font-size: 13px; color: #ffb08a; letter-spacing: 1px; flex-shrink: 0; }

/* ---------- 淬炼矿石格 ---------- */
.ore-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  margin-top: 9px;
}
.ore-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 6px 2px;
  border-radius: 8px;
  background: rgba(184, 166, 255, 0.07);
  border: 1px solid rgba(184, 166, 255, 0.18);
  transition: 0.2s;
}
.ore-item.none { opacity: 0.45; }
.oi-ico { font-size: 13px; color: #c9a6ff; }
.oi-name { font-size: 9px; letter-spacing: 0.3px; color: rgba(233, 238, 251, 0.66); }
.oi-val { font-size: 12px; font-weight: 600; color: #c9a6ff; }
.ore-tip { margin-top: 6px; font-size: 9px; letter-spacing: 0.5px; color: rgba(233, 238, 251, 0.32); }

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
.enc-btn.fire-btn {
  border-color: rgba(255, 140, 90, 0.6);
  color: #ffb08a;
  flex-direction: column;
  gap: 4px;
  min-height: 48px;
  justify-content: center;
}
.enc-btn.fire-btn:hover {
  border-color: #ff8c5a;
  box-shadow: 0 0 18px rgba(255, 120, 60, 0.25);
  background: rgba(255, 120, 60, 0.12);
}
.enc-btn-sub { font-style: normal; font-size: 10px; letter-spacing: 0.5px; color: #d89b7a; }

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
  width: min(600px, calc(100vw - 40px));
  max-height: min(88vh, 900px);
  overflow-y: auto;
  background:
    radial-gradient(120% 55% at 50% -8%, rgba(184, 166, 255, 0.12), transparent 62%),
    repeating-linear-gradient(135deg, rgba(233, 238, 251, 0.012) 0 2px, transparent 2px 9px),
    linear-gradient(160deg, rgba(19, 23, 48, 0.98), rgba(7, 8, 20, 0.99));
  border-color: rgba(232, 198, 107, 0.42);
}

/* 细暗滚动条，替代原生白色条 */
.alch-modal::-webkit-scrollbar { width: 6px; }
.alch-modal::-webkit-scrollbar-track { background: rgba(0, 0, 0, 0.2); border-radius: 6px; }
.alch-modal::-webkit-scrollbar-thumb { background: rgba(184, 166, 255, 0.3); border-radius: 6px; }
.alch-modal::-webkit-scrollbar-thumb:hover { background: rgba(184, 166, 255, 0.55); }

.alch-title {
  margin: 0;
  font-family: var(--font-display, inherit);
  font-size: 21px;
  letter-spacing: 5px;
  color: var(--gold, #e8c66b);
  text-shadow: 0 0 18px rgba(232, 198, 107, 0.45);
}
.alch-title .at-dot { color: rgba(232, 198, 107, 0.55); }

/* 顶部三指标 */
.alch-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-top: 16px;
}
.as-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 68px;
  padding: 9px 6px 10px;
  border-radius: 11px;
  background: rgba(8, 9, 22, 0.55);
  border: 1px solid rgba(184, 166, 255, 0.18);
}
.as-label {
  font-size: 11px;
  letter-spacing: 1px;
  color: rgba(233, 238, 251, 0.5);
}
.as-value {
  margin-top: 5px;
  font-size: 19px;
  font-weight: 700;
  line-height: 1.1;
  color: #8affc4;
}
.as-value.violet { color: #c9a6ff; }
.as-bar {
  display: block;
  width: 78%;
  height: 4px;
  margin-top: 7px;
  border-radius: 4px;
  background: rgba(184, 166, 255, 0.2);
  overflow: hidden;
}
.as-bar i {
  display: block;
  height: 100%;
  border-radius: 4px;
  background: linear-gradient(90deg, #6fe9ff, #8affc4);
  box-shadow: 0 0 8px rgba(111, 233, 255, 0.5);
  transition: width 0.35s ease;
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
  gap: 13px;
  margin-top: 15px;
  text-align: left;
}

/* 按状态上色，不按品级：ready 可炼 / locked 未解锁 / poor 资源不足 */
.alch-row {
  position: relative;
  padding: 12px 16px;
  border-radius: 12px;
  background: rgba(9, 11, 26, 0.62);
  border: 1px solid rgba(111, 233, 255, 0.32);
  opacity: 1;
  transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
}
.alch-row.ready {
  border-color: rgba(111, 233, 255, 0.38);
  box-shadow: inset 0 0 0 1px rgba(232, 198, 107, 0.1);
}
.alch-row.locked {
  border-color: rgba(120, 140, 180, 0.28);
  opacity: 0.55;
}
.alch-row.poor {
  border-color: rgba(255, 138, 92, 0.42);
}
.alch-row.high {
  box-shadow: 0 0 22px rgba(184, 166, 255, 0.2), inset 0 0 18px rgba(184, 166, 255, 0.06);
}
.alch-row.high .ar-name { text-shadow: 0 0 12px rgba(201, 166, 255, 0.6); }
.alch-row:hover {
  transform: translateY(-2px);
  border-color: rgba(232, 198, 107, 0.62);
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.4);
}

.ar-line1 {
  display: flex;
  align-items: center;
  gap: 10px;
}

/* 品级小色块：白 → 青 → 紫 → 金 */
.ar-grade {
  flex-shrink: 0;
  font-family: var(--font-display, inherit);
  font-size: 11px;
  letter-spacing: 1px;
  padding: 2px 7px;
  border-radius: 5px;
  line-height: 1.5;
  border: 1px solid transparent;
}
.tone-white .ar-grade { color: #eef2ff; background: rgba(233, 238, 251, 0.1); border-color: rgba(233, 238, 251, 0.28); }
.tone-cyan .ar-grade { color: #8ff3ff; background: rgba(111, 233, 255, 0.1); border-color: rgba(111, 233, 255, 0.32); }
.tone-violet .ar-grade { color: #c9a6ff; background: rgba(184, 166, 255, 0.12); border-color: rgba(184, 166, 255, 0.36); }
.tone-gold .ar-grade { color: #f2d488; background: rgba(232, 198, 107, 0.12); border-color: rgba(232, 198, 107, 0.42); }

.ar-name {
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 2px;
  color: #f2f5ff;
}
.alch-row.locked .ar-name { color: rgba(233, 238, 251, 0.6); }

.ar-rate {
  margin-left: auto;
  flex-shrink: 0;
  font-size: 12px;
  color: #8affc4;
}
.ar-firebonus { font-style: normal; margin-left: 3px; color: #ff9a5a; font-size: 10px; }
.alch-row.locked .ar-rate { color: rgba(138, 255, 196, 0.4); }

.ar-line2 {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 8px;
  margin-top: 9px;
}
.ar-cost {
  font-size: 12px;
  letter-spacing: 0.5px;
  padding: 2px 8px;
  border-radius: 6px;
  background: rgba(233, 238, 251, 0.05);
  border: 1px solid rgba(233, 238, 251, 0.1);
  color: rgba(233, 238, 251, 0.55);
}

.ar-line3 {
  display: flex;
  justify-content: flex-end;
  margin-top: 11px;
}

.ar-btn {
  min-width: 132px;
  padding: 7px 14px;
  border-radius: 9px;
  border: 1px solid rgba(232, 198, 107, 0.55);
  background: linear-gradient(100deg, rgba(232, 198, 107, 0.18), rgba(58, 42, 107, 0.4));
  color: var(--gold, #e8c66b);
  font-family: inherit;
  font-size: 13px;
  letter-spacing: 2px;
  cursor: pointer;
  transition: 0.2s;
}
.ar-btn.locked {
  border-color: rgba(120, 140, 180, 0.32);
  background: rgba(120, 140, 180, 0.08);
  color: rgba(233, 238, 251, 0.42);
}
.ar-btn.poor {
  border-color: rgba(255, 138, 92, 0.35);
  background: rgba(255, 138, 92, 0.07);
  color: #ff9fb4;
}
.ar-btn:hover:not(:disabled) {
  color: #1a1023;
  background: linear-gradient(100deg, var(--gold, #e8c66b), #ffe9a8 55%, var(--cyan, #6fe9ff));
  border-color: transparent;
  box-shadow: 0 0 18px rgba(232, 198, 107, 0.4);
}
.ar-btn:disabled { cursor: not-allowed; }

.alch-soul-tip {
  margin-top: 16px;
  font-size: 11px;
  letter-spacing: 1px;
  line-height: 1.7;
  color: rgba(201, 166, 255, 0.55);
  text-align: center;
}

.alch-tip {
  margin-top: 6px;
  font-size: 11px;
  letter-spacing: 1px;
  line-height: 1.8;
  color: rgba(255, 106, 138, 0.55);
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

/* ---------- 神兵淬炼弹窗 ---------- */
.forge-modal {
  width: min(480px, calc(100vw - 40px));
  max-height: min(88vh, 820px);
  overflow-y: auto;
  background:
    radial-gradient(120% 55% at 50% -8%, rgba(232, 198, 107, 0.12), transparent 62%),
    repeating-linear-gradient(135deg, rgba(233, 238, 251, 0.012) 0 2px, transparent 2px 9px),
    linear-gradient(160deg, rgba(20, 22, 47, 0.98), rgba(7, 8, 20, 0.99));
  border-color: rgba(232, 198, 107, 0.42);
}
.forge-modal::-webkit-scrollbar { width: 6px; }
.forge-modal::-webkit-scrollbar-track { background: rgba(0, 0, 0, 0.2); border-radius: 6px; }
.forge-modal::-webkit-scrollbar-thumb { background: rgba(232, 198, 107, 0.3); border-radius: 6px; }
.forge-head { text-align: center; }
.forge-title {
  margin: 0;
  font-family: var(--font-display, inherit);
  font-size: 20px;
  letter-spacing: 5px;
  color: var(--gold, #e8c66b);
  text-shadow: 0 0 18px rgba(232, 198, 107, 0.4);
}
.forge-title .at-dot { color: rgba(232, 198, 107, 0.55); }
.forge-sub { margin-top: 8px; font-size: 11px; letter-spacing: 1px; color: rgba(233, 238, 251, 0.5); }

.forge-weapon {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 18px;
  padding: 12px 16px;
  border-radius: 12px;
  background: rgba(8, 9, 22, 0.6);
  border: 1px solid rgba(232, 198, 107, 0.22);
}
.fw-badge {
  flex-shrink: 0;
  padding: 3px 10px;
  border: 1px solid;
  border-radius: 999px;
  font-size: 12px;
  letter-spacing: 1px;
}
.fw-main { display: flex; flex-direction: column; gap: 3px; }
.fw-name { font-family: var(--font-display, inherit); font-size: 19px; letter-spacing: 3px; color: #e8d9b0; }
.fw-from { font-size: 11px; letter-spacing: 1px; color: #8f9bc0; }

.forge-compare {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 10px;
  margin-top: 16px;
}
.fc-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 12px 8px;
  border-radius: 11px;
  background: rgba(8, 9, 22, 0.55);
  border: 1px solid rgba(111, 233, 255, 0.14);
}
.fc-col.next { border-color: rgba(232, 198, 107, 0.4); background: rgba(232, 198, 107, 0.08); }
.fc-label { font-size: 11px; letter-spacing: 1px; color: #8f9bc0; }
.fc-power { font-size: 14px; color: #9fe8ff; }
.fc-price { font-size: 13px; color: var(--gold, #e8c66b); }
.fc-arrow { font-size: 22px; color: rgba(232, 198, 107, 0.7); }

.forge-rate {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 14px;
}
.fr-label { font-size: 12px; letter-spacing: 1px; color: #aeb8d8; }
.fr-val { font-size: 16px; font-weight: 600; color: #7fe0a6; }
.fr-bar {
  flex: 1;
  height: 7px;
  border-radius: 999px;
  background: rgba(8, 9, 22, 0.7);
  overflow: hidden;
}
.fr-bar i {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #7fe0a6, #6fe9ff);
  transition: width 0.3s;
}

.forge-cost {
  margin-top: 16px;
  padding: 12px 14px;
  border-radius: 11px;
  background: rgba(8, 9, 22, 0.5);
  border: 1px solid rgba(184, 166, 255, 0.2);
}
.fcost-title { font-size: 12px; letter-spacing: 2px; color: #c9a6ff; }
.fcost-row { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 9px; }
.fcost-item { font-size: 13px; color: #d8dfef; }
.fcost-item em { font-style: normal; font-size: 11px; color: #7d89ad; }
.fcost-item.lack { color: #ff9fb4; }
.fcost-item.lack em { color: #e07a8a; }
.fcost-note { margin-top: 9px; font-size: 10px; letter-spacing: 0.5px; line-height: 1.7; color: rgba(255, 159, 180, 0.6); }

.forge-peak { text-align: center; margin-top: 20px; }
.fp-mark {
  margin: 0;
  font-family: var(--font-display, inherit);
  font-size: 30px;
  letter-spacing: 12px;
  color: var(--gold, #e8c66b);
  text-shadow: 0 0 22px rgba(232, 198, 107, 0.5);
}
.fp-text { margin-top: 12px; font-size: 13px; line-height: 1.8; color: #d8dfef; }

.forge-btn {
  display: block;
  width: 100%;
  margin-top: 20px;
  padding: 12px 0;
  border: 1px solid var(--gold, #e8c66b);
  border-radius: 999px;
  background: linear-gradient(100deg, rgba(232, 198, 107, 0.2), rgba(184, 166, 255, 0.18));
  color: var(--gold, #e8c66b);
  font-family: var(--font-display, inherit);
  font-size: 15px;
  letter-spacing: 4px;
  cursor: pointer;
  transition: 0.2s;
}
.forge-btn:hover:not(:disabled) {
  color: #1a1023;
  background: linear-gradient(100deg, var(--gold, #e8c66b), #ffe9a8 55%, var(--cyan, #6fe9ff));
  border-color: transparent;
}
.forge-btn.disabled, .forge-btn:disabled { opacity: 0.45; cursor: not-allowed; }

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

/* ==================== 异火图鉴弹窗 ==================== */
.yihuo-modal {
  width: min(860px, calc(100vw - 40px));
  max-height: min(90vh, 940px);
  overflow-y: auto;
  background:
    radial-gradient(120% 60% at 50% -10%, rgba(255, 130, 60, 0.14), transparent 60%),
    repeating-linear-gradient(135deg, rgba(233, 238, 251, 0.012) 0 2px, transparent 2px 9px),
    linear-gradient(160deg, rgba(24, 18, 30, 0.98), rgba(8, 8, 18, 0.99));
  border-color: rgba(255, 140, 90, 0.42);
  text-align: left;
}
.yihuo-modal::-webkit-scrollbar { width: 7px; }
.yihuo-modal::-webkit-scrollbar-track { background: rgba(0, 0, 0, 0.2); border-radius: 6px; }
.yihuo-modal::-webkit-scrollbar-thumb { background: rgba(255, 140, 90, 0.35); border-radius: 6px; }
.yh-head { text-align: center; }
.yh-title {
  margin: 0;
  font-family: var(--font-display, inherit);
  font-size: 22px;
  letter-spacing: 4px;
  color: #ffcf8a;
  text-shadow: 0 0 18px rgba(255, 130, 60, 0.45);
}
.yh-fire { filter: drop-shadow(0 0 8px rgba(255, 120, 40, 0.6)); }
.yh-sub { font-size: 13px; color: rgba(255, 207, 138, 0.55); letter-spacing: 2px; }
.yh-count { margin-top: 12px; font-size: 14px; color: #e8d9b0; letter-spacing: 1px; }
.yh-count b { font-size: 20px; color: #ff9a5a; }
.yh-pct { margin-left: 8px; font-size: 12px; color: #ffcf8a; }
.yh-bar { display: block; width: min(360px, 80%); height: 8px; margin: 8px auto 0; border-radius: 999px; background: rgba(8, 9, 22, 0.7); overflow: hidden; }
.yh-bar i { display: block; height: 100%; border-radius: 999px; background: linear-gradient(90deg, #ff5f36, #ffcf6b); transition: width 0.4s; }
.yh-bonus { margin-top: 10px; font-size: 12px; color: #cbb89c; letter-spacing: 0.5px; }
.yh-bonus b { color: #8affc4; }
.yh-bonus em { font-style: normal; color: rgba(233, 238, 251, 0.4); margin-left: 6px; font-size: 10px; }

.yh-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 10px;
  margin-top: 20px;
}
.yh-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  min-height: 150px;
  padding: 12px 10px;
  border-radius: 12px;
  border: 1px solid rgba(233, 238, 251, 0.12);
  background: linear-gradient(160deg, rgba(30, 26, 48, 0.7), rgba(10, 10, 22, 0.85));
  text-align: center;
  overflow: hidden;
}
.yh-card.tier-top.owned { border-color: rgba(255, 207, 138, 0.7); box-shadow: inset 0 0 24px rgba(255, 180, 80, 0.12); }
.yh-card.tier-upper.owned { border-color: rgba(184, 166, 255, 0.55); }
.yh-card.tier-normal.owned { border-color: rgba(111, 233, 255, 0.4); }
.yh-card.locked { border-color: rgba(232, 198, 107, 0.5); background: linear-gradient(160deg, rgba(40, 32, 20, 0.7), rgba(12, 10, 18, 0.9)); }
.yhc-rank { position: absolute; top: 7px; left: 9px; font-size: 10px; color: rgba(233, 238, 251, 0.45); letter-spacing: 1px; }
.yhc-ico { font-size: 26px; line-height: 1.2; filter: drop-shadow(0 0 8px rgba(255, 120, 60, 0.5)); margin-top: 6px; }
.yhc-ico.lock { filter: grayscale(0.6); color: var(--gold, #e8c66b); font-size: 22px; }
.yhc-ico.unknown { color: rgba(233, 238, 251, 0.3); filter: none; }
.yhc-name { font-family: var(--font-display, inherit); font-size: 15px; letter-spacing: 1px; color: #f0e4c4; }
.yhc-name.unknown { color: rgba(233, 238, 251, 0.35); }
.yhc-color { font-size: 10px; color: rgba(233, 238, 251, 0.5); }
.yhc-desc { font-size: 10px; line-height: 1.5; color: rgba(233, 238, 251, 0.45); margin-top: 2px; }
.yhc-bonus { font-size: 10px; color: #8affc4; margin-top: auto; }
.yhc-ok { font-size: 9px; color: #ffcf8a; }
.yhc-locked-tip { font-size: 10px; line-height: 1.5; color: var(--gold, #e8c66b); margin-top: 8px; }

.yh-evolve {
  margin-top: 20px;
  padding: 16px;
  border-radius: 12px;
  border: 1px solid rgba(255, 140, 90, 0.3);
  background: rgba(255, 110, 60, 0.06);
  text-align: center;
}
.yhe-ready { margin: 0 0 12px; font-size: 13px; color: #ffcf8a; letter-spacing: 1px; }
.yhe-lack { margin: 0; font-size: 12px; color: rgba(233, 238, 251, 0.55); }
.yhe-btn {
  padding: 10px 28px;
  border: 1px solid #ff8c5a;
  border-radius: 999px;
  background: linear-gradient(100deg, rgba(255, 120, 60, 0.3), rgba(232, 198, 107, 0.2));
  color: #ffd7a8;
  font-family: var(--font-display, inherit);
  font-size: 14px;
  letter-spacing: 2px;
  cursor: pointer;
  transition: 0.2s;
}
.yhe-btn:hover:not(:disabled) { background: linear-gradient(100deg, #ff7846, #ffcf6b); color: #1a1023; }
.yhe-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.yh-modal .res-btn, .yihuo-modal > .res-btn { display: block; margin: 16px auto 0; }

/* ==================== 全屏异火特效 ==================== */
.yh-fx {
  position: fixed;
  inset: 0;
  z-index: 2000;
  overflow: hidden;
  pointer-events: none;
  background: radial-gradient(80% 70% at 50% 60%, rgba(120, 30, 10, 0.55), rgba(4, 5, 12, 0.94) 75%);
}
.yhfx-flames {
  position: absolute;
  inset: -10%;
  background:
    radial-gradient(closest-side at 20% 100%, rgba(255, 90, 30, 0.7), transparent 70%),
    radial-gradient(closest-side at 45% 105%, rgba(255, 160, 40, 0.6), transparent 70%),
    radial-gradient(closest-side at 70% 100%, rgba(255, 70, 20, 0.7), transparent 70%),
    radial-gradient(closest-side at 88% 100%, rgba(255, 200, 80, 0.5), transparent 70%);
  filter: blur(6px);
  animation: flameRise 1.2s ease-in-out infinite alternate;
}
.yhfx-glow {
  position: absolute;
  inset: 0;
  background: radial-gradient(60% 50% at 50% 45%, rgba(255, 150, 60, 0.25), transparent 70%);
  mix-blend-mode: screen;
  animation: flamePulse 1.6s ease-in-out infinite alternate;
}
.yh-fx.fx-evolve .yhfx-flames { filter: blur(6px) hue-rotate(-8deg) saturate(1.3); }
.yhfx-content {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  animation: fxTitleIn 0.7s cubic-bezier(0.22, 0.7, 0.25, 1) both;
}
.yhfx-title {
  margin: 0;
  font-family: var(--font-display, inherit);
  font-size: clamp(30px, 6vw, 62px);
  letter-spacing: 12px;
  color: #ffe6a8;
  text-shadow: 0 0 30px rgba(255, 120, 40, 0.9), 0 0 60px rgba(255, 80, 20, 0.6);
}
.yhfx-sub { margin: 0; font-size: clamp(13px, 2vw, 18px); letter-spacing: 6px; color: #ffcf8a; text-shadow: 0 0 16px rgba(255, 120, 40, 0.6); }
.yhfx-seal { font-family: var(--font-display, inherit); font-size: 16px; letter-spacing: 8px; color: rgba(255, 207, 138, 0.8); }
.fxfade-enter-active, .fxfade-leave-active { transition: opacity 0.45s; }
.fxfade-enter-from, .fxfade-leave-to { opacity: 0; }
@keyframes flameRise {
  from { transform: translateY(3%) scale(1); opacity: 0.85; }
  to { transform: translateY(-3%) scale(1.06); opacity: 1; }
}
@keyframes flamePulse { from { opacity: 0.6; } to { opacity: 1; } }
@keyframes fxTitleIn {
  from { opacity: 0; transform: translateY(24px) scale(0.94); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

/* ==================== 本炉火火标（炼丹卡片 / 锻台） ==================== */
.ar-firemark {
  font-size: 15px;
  line-height: 1;
  margin-left: 2px;
  animation: fireBreath 2.2s ease-in-out infinite;
}
.ar-danyun { font-style: normal; margin-left: 3px; color: #ffe08a; font-size: 10px; }
@keyframes fireBreath { 0%, 100% { opacity: 0.75; transform: scale(1); } 50% { opacity: 1; transform: scale(1.12); } }

.forge-fire {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 14px 0 4px;
}
.ff-label { font-size: 12px; letter-spacing: 1px; color: #aeb8d8; }
.ff-pick {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border: 1px solid rgba(232, 198, 107, 0.45);
  border-radius: 999px;
  background: rgba(232, 198, 107, 0.08);
  color: #f0e4c4;
  font-size: 13px;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
}
.ff-pick:hover { border-color: rgba(232, 198, 107, 0.85); background: rgba(232, 198, 107, 0.16); }
.ff-ico { font-size: 16px; animation: fireBreath 2.2s ease-in-out infinite; }
.ff-pick em { font-style: normal; color: #8affc4; font-size: 11px; }
.ff-change { font-size: 10px; color: rgba(233, 238, 251, 0.45); margin-left: 2px; }

/* ==================== 选火面板 ==================== */
.fp-mask { z-index: 90; }
.fp-modal {
  width: min(760px, calc(100vw - 32px));
  max-height: 88vh;
  display: flex;
  flex-direction: column;
  padding: 22px 22px 18px;
  text-align: left;
}
.fp-head { text-align: center; flex: none; }
.fp-title { margin: 0; font-family: var(--font-display, inherit); font-size: 20px; letter-spacing: 4px; color: var(--gold, #e8c66b); }
.fp-title .at-dot { opacity: 0.5; margin: 0 6px; }
.fp-sub { margin: 6px 0 0; font-size: 11px; color: rgba(233, 238, 251, 0.5); }

.fp-body { overflow-y: auto; margin-top: 14px; padding-right: 4px; flex: 1; }
.fp-body::-webkit-scrollbar { width: 6px; }
.fp-body::-webkit-scrollbar-track { background: rgba(0, 0, 0, 0.2); border-radius: 6px; }
.fp-body::-webkit-scrollbar-thumb { background: rgba(232, 198, 107, 0.3); border-radius: 6px; }

/* 帝炎置顶金框 */
.fp-featured {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 16px;
  border-radius: 14px;
  border: 1px solid rgba(255, 207, 106, 0.55);
  background: linear-gradient(100deg, rgba(120, 78, 20, 0.35), rgba(40, 26, 12, 0.6));
  box-shadow: inset 0 0 30px rgba(255, 180, 70, 0.14), 0 0 20px rgba(255, 190, 80, 0.14);
  cursor: pointer;
  transition: transform 0.18s, border-color 0.18s, box-shadow 0.18s;
}
.fp-featured::after {
  content: '';
  position: absolute;
  inset: -1px;
  border-radius: 14px;
  border: 1px solid rgba(255, 231, 160, 0.5);
  opacity: 0.35;
  pointer-events: none;
}
.fp-featured:hover { transform: translateY(-2px); }
.fp-featured.sel { border-color: #ffe6a0; box-shadow: inset 0 0 40px rgba(255, 200, 90, 0.3), 0 0 26px rgba(255, 210, 110, 0.4); }
.fp-featured.locked { filter: grayscale(0.55); opacity: 0.6; cursor: not-allowed; }
.fp-featured.locked:hover { transform: none; }
.fpf-crown {
  position: absolute; top: -10px; left: 14px;
  width: 22px; height: 22px; line-height: 22px; text-align: center;
  font-size: 12px; color: #3a2410; font-weight: 700;
  background: linear-gradient(135deg, #ffe9a8, #e8b24b);
  border-radius: 50%;
  box-shadow: 0 0 12px rgba(255, 210, 110, 0.6);
}
.fpf-ico { font-size: 32px; line-height: 1; animation: flamePulse 1.6s ease-in-out infinite; }
.fpf-info { display: flex; flex-direction: column; gap: 3px; flex: 1; }
.fpf-name { font-size: 16px; color: #ffe6b0; letter-spacing: 1px; }
.fpf-name em { font-style: normal; font-size: 10px; color: rgba(255, 230, 176, 0.6); margin-left: 6px; }
.fpf-tip { font-size: 11px; color: rgba(255, 235, 200, 0.6); }
.fpf-bonus { font-size: 18px; font-weight: 700; color: #8affc4; }
.fpf-status { font-size: 10px; color: #ffcf8a; margin-left: 4px; }
.fp-featured.locked .fpf-ico, .fp-card.locked .fpc-ico { filter: grayscale(0.9); }
.fp-featured.locked .fpf-bonus { color: rgba(138, 255, 196, 0.35); }

/* 分组 */
.fp-group { margin-top: 16px; }
.fp-group-title {
  display: flex; align-items: center; gap: 7px;
  font-size: 12px; letter-spacing: 1px; color: #c9d2ee;
  margin-bottom: 9px; padding-bottom: 5px;
  border-bottom: 1px solid rgba(233, 238, 251, 0.08);
}
.fp-group-title i { width: 6px; height: 6px; border-radius: 50%; box-shadow: 0 0 8px currentColor; }
.fp-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(128px, 1fr)); gap: 8px; }
.fp-card {
  position: relative;
  display: flex; flex-direction: column; align-items: center; gap: 3px;
  min-height: 104px; padding: 9px 6px;
  border-radius: 11px;
  border: 1px solid rgba(233, 238, 251, 0.12);
  background: linear-gradient(160deg, rgba(30, 26, 48, 0.7), rgba(10, 10, 22, 0.85));
  cursor: pointer;
  transition: transform 0.16s, border-color 0.16s, box-shadow 0.16s;
}
.fp-card:hover { transform: translateY(-2px); }
.fp-card.tier-top.owned { border-color: rgba(255, 207, 138, 0.6); }
.fp-card.tier-upper.owned { border-color: rgba(184, 166, 255, 0.5); }
.fp-card.tier-normal.owned { border-color: rgba(111, 233, 255, 0.4); }
.fp-card.sel { border-color: #8affc4; box-shadow: 0 0 0 1px rgba(138, 255, 196, 0.4), inset 0 0 18px rgba(138, 255, 196, 0.16); }
.fp-card.locked { filter: grayscale(0.8); opacity: 0.42; cursor: not-allowed; background: rgba(8, 9, 18, 0.7); }
.fp-card.locked:hover { transform: none; }
.fpc-ico { font-size: 22px; line-height: 1.1; }
.fpc-name { font-size: 13px; color: #f0e4c4; letter-spacing: 0.5px; }
.fpc-bonus { font-size: 14px; font-weight: 700; color: #8affc4; }
.fpc-status { font-size: 9px; color: rgba(233, 238, 251, 0.45); }
.fp-card.sel .fpc-status { color: #8affc4; }
.fpc-tip { font-size: 9px; line-height: 1.4; color: rgba(233, 238, 251, 0.38); text-align: center; margin-top: 2px; }
.fp-card.fp-common { grid-column: 1 / -1; min-height: 74px; flex-direction: row; flex-wrap: wrap; justify-content: center; gap: 6px 14px; }
.fp-card.fp-common .fpc-tip { width: 100%; margin-top: 0; }

/* 底部确认 */
.fp-footer { flex: none; margin-top: 14px; padding-top: 12px; border-top: 1px solid rgba(232, 198, 107, 0.2); text-align: center; }
.fp-confirm { margin: 0; font-size: 13px; line-height: 1.6; color: #d9d2ee; }
.fp-confirm b.green { color: #8affc4; font-weight: 700; }
.fp-danyun { margin: 7px 0 0; font-size: 11px; color: #ffe08a; }
.fp-weak { margin: 7px 0 0; font-size: 11px; color: #d96b6b; }
.fp-actions { display: flex; gap: 12px; justify-content: center; margin-top: 14px; }
.fp-cancel, .fp-ok {
  padding: 9px 26px; border-radius: 999px; font-size: 13px; letter-spacing: 1px; cursor: pointer;
  transition: filter 0.2s, transform 0.16s;
}
.fp-cancel { border: 1px solid rgba(233, 238, 251, 0.25); background: rgba(233, 238, 251, 0.05); color: #aeb8d8; }
.fp-ok {
  border: 1px solid #ffcf8a;
  background: linear-gradient(100deg, #b9862f, #e8c66b 55%, #ffe9a8);
  color: #2a1c08; font-weight: 700;
  box-shadow: 0 0 18px rgba(232, 198, 107, 0.25);
}
.fp-cancel:hover, .fp-ok:hover { filter: brightness(1.1); transform: translateY(-1px); }

/* ==================== 焚决面板（斗帝功法 · 只增幅收服异火） ==================== */
.fj-panel {
  margin: 14px 0 4px; padding: 12px 14px; border-radius: 12px;
  border: 1px solid rgba(255, 150, 80, 0.28);
  background: linear-gradient(135deg, rgba(60, 22, 12, 0.55), rgba(24, 18, 36, 0.55));
  box-shadow: inset 0 0 20px rgba(255, 110, 50, 0.06);
}
.fj-top { display: flex; align-items: center; gap: 12px; }
.fj-sigil {
  flex: 0 0 auto; width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center;
  font-size: 22px; font-weight: 800; color: #ffe9a8;
  background: radial-gradient(circle at 35% 30%, #ff8a3d, #a82a12 70%);
  box-shadow: 0 0 14px rgba(255, 120, 60, 0.5), inset 0 0 6px rgba(255, 235, 180, 0.4);
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
}
.fj-meta { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.fj-name { font-size: 15px; font-weight: 700; color: #ffd9a0; letter-spacing: 1px; }
.fj-desc { font-size: 11px; color: rgba(233, 238, 251, 0.55); }
.fj-learn {
  flex: 0 0 auto; padding: 8px 16px; border-radius: 999px; cursor: pointer;
  border: 1px solid #ffcf8a; color: #2a1c08; font-weight: 700; font-size: 12px;
  background: linear-gradient(100deg, #b9862f, #e8c66b 55%, #ffe9a8);
  box-shadow: 0 0 14px rgba(232, 198, 107, 0.3); transition: filter 0.2s, transform 0.16s;
}
.fj-learn:hover { filter: brightness(1.1); transform: translateY(-1px); }
.fj-badge {
  flex: 0 0 auto; padding: 6px 12px; border-radius: 999px; font-size: 12px; font-weight: 700;
  color: #8affc4; border: 1px solid rgba(138, 255, 196, 0.35); background: rgba(138, 255, 196, 0.08);
}
.fj-lvbar { display: flex; gap: 4px; margin: 12px 0 8px; }
.fj-seg { flex: 1; height: 6px; border-radius: 3px; background: rgba(8, 9, 22, 0.7); }
.fj-seg.on { background: linear-gradient(90deg, #ff5f36, #ffcf6b); box-shadow: 0 0 6px rgba(255, 140, 60, 0.5); }
.fj-state { margin: 0; font-size: 12px; color: #cbb89c; }
.fj-state b { color: #8affc4; }
.fj-next { margin: 6px 0 0; font-size: 11px; color: #d9b98a; line-height: 1.5; }
.fj-max { margin: 6px 0 0; font-size: 11px; color: #ffe08a; font-weight: 700; }
</style>
