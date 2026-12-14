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
          <!-- 虚空古舟遗骸：奇遇专属所得 -->
          <div class="ship-bag">
            <div class="sb-head">古舟遗藏 <span>虚空古舟奇遇所得</span></div>
            <div class="sb-grid">
              <div class="sb-item" :class="{ none: !cave.void.gongfaPage }">
                <span class="sbi-ico">📜</span>
                <span class="sbi-name">功法残页</span>
                <span class="sbi-val">{{ cave.void.gongfaPage }}</span>
              </div>
              <div class="sb-item" :class="{ none: !cave.void.chartPiece }">
                <span class="sbi-ico">🧭</span>
                <span class="sbi-name">航图碎片</span>
                <span class="sbi-val">{{ cave.void.chartPiece }}</span>
              </div>
              <div class="sb-item" :class="{ none: !cave.void.zhouTong }">
                <span class="sbi-ico">🛡</span>
                <span class="sbi-name">舟船古铜</span>
                <span class="sbi-val">{{ cave.void.zhouTong }}</span>
              </div>
              <div class="sb-item" :class="{ none: !cave.void.zhouHeSui }">
                <span class="sbi-ico">💠</span>
                <span class="sbi-name">舟核碎片</span>
                <span class="sbi-val">{{ cave.void.zhouHeSui }}</span>
              </div>
              <div class="sb-item" :class="{ none: !cave.void.zhuQiPei }">
                <span class="sbi-ico">⚒</span>
                <span class="sbi-name">铸器胚材</span>
                <span class="sbi-val">{{ cave.void.zhuQiPei }}</span>
              </div>
            </div>
            <div class="sb-chart" :class="{ on: cave.void.hasStarChart }">
              <span>{{ cave.void.hasStarChart ? '✦ 古星图已成 · 新域外路线已解锁' : '✧ 古星图未集齐' }}</span>
              <span v-if="cave.void.mergedGongfa.length" class="sb-gf">已习：{{ cave.void.mergedGongfa.join('、') }}</span>
            </div>
          </div>
          <!-- 虚空远疆专属产出 -->
          <div class="ship-bag far-bag">
            <div class="sb-head">远疆遗珍 <span>虚空远疆奇遇所得 · 探索 {{ cave.void.yuanjiangCount }} 次</span></div>
            <div class="sb-grid">
              <div class="sb-item" :class="{ none: !cave.void.daoJade }" title="铸器时铭刻，成品武器额外加战力">
                <span class="sbi-ico">💠</span>
                <span class="sbi-name">道纹玉屑</span>
                <span class="sbi-val">{{ cave.void.daoJade }}</span>
              </div>
              <div class="sb-item" :class="{ none: !cave.void.beastBone }" title="高阶铸器材料">
                <span class="sbi-ico">🦴</span>
                <span class="sbi-name">兽骨</span>
                <span class="sbi-val">{{ cave.void.beastBone }}</span>
              </div>
              <div class="sb-item" :class="{ none: !cave.void.beastCore }" title="高阶铸器材料">
                <span class="sbi-ico">🔮</span>
                <span class="sbi-name">兽核</span>
                <span class="sbi-val">{{ cave.void.beastCore }}</span>
              </div>
              <div class="sb-item" :class="{ none: !cave.void.danfangUnlock }" title="高阶丹方已录入炼丹系统">
                <span class="sbi-ico">📖</span>
                <span class="sbi-name">高阶丹方</span>
                <span class="sbi-val">{{ cave.void.danfangUnlock }}</span>
              </div>
            </div>
            <p class="ore-tip">道纹玉屑可于下方兵器囊铭刻武器 · 兽骨兽核为高阶铸器材料 · 高阶丹方已提升丹道熟练度</p>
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
                <button
                  class="bl-btn engrave"
                  :disabled="cave.void.daoJade < 1"
                  :title="cave.void.daoJade < 1 ? '道纹玉屑不足（远疆奇遇可得）' : '消耗 1 道纹玉屑，成品武器额外加战力'"
                  @click="doEngrave(w)"
                >铭刻{{ w.daoBonus ? '+' + w.daoBonus : '' }}</button>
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
          <div class="vp-head"><h3>域外虚空</h3><span>两条航路 · 各立入口</span></div>

          <!-- 两个分开的路线入口 -->
          <div class="route-tabs">
            <button class="route-tab" :class="{ on: routeMode === 'normal' }" @click="switchRoute('normal')">
              <span class="rt-ico">🌌</span>
              <span class="rt-name">域外虚空漫游</span>
              <span class="rt-sub">每行一步 {{ ROAM_COST }} 灵蕴</span>
            </button>
            <button
              class="route-tab far"
              :class="{ on: routeMode === 'far', locked: !farUnlocked() }"
              @click="switchRoute('far')"
            >
              <span class="rt-ico">✦</span>
              <span class="rt-name">虚空远疆</span>
              <span class="rt-sub">{{ !farUnlocked() ? '需古星图解锁' : farCdLeft() > 0 ? '航路冷却中' : `每行 ${FAR_COST} 灵蕴` }}</span>
            </button>
          </div>

          <!-- 斗法面板：属性全部动态读取，无需手填 -->
          <div class="duel-attr">
            <span class="da-title">斗法面板</span>
            <span>攻 <b>{{ playerStats.atk }}</b></span>
            <span>防 <b>{{ playerStats.def }}</b></span>
            <span>气血 <b>{{ playerStats.hp }}</b></span>
            <span>身法 <b>{{ playerStats.spd }}</b></span>
            <span>暴击 <b>{{ playerStats.crit }}%</b></span>
            <span class="da-dim">战力 <b>{{ playerStats.power }}</b></span>
          </div>

          <!-- 普通域外 -->
          <template v-if="routeMode === 'normal'">
            <p class="roam-desc">
              虚空无岸，星海无涯。此间漂泊，遇修士可论道，遇妖兽可搏杀，遇灵泉星矿可采撷；
              境界碾压则材料翻倍，境界悬殊则强战重创。
            </p>
            <p v-if="auraHint" class="aura-hint" :class="{ kill: auraKill }">{{ auraHint }}</p>
            <button class="roam-btn" @click="roam">域外前行 · 消耗虚空灵蕴 {{ ROAM_COST }}</button>
            <p class="roam-tip">
              眼前星海寂静 · 境序 {{ selfIdx }}（{{ selfRealmText }}）· 传说级存在「踏天境」极少现身
            </p>
          </template>

          <!-- 虚空远疆 -->
          <template v-else>
            <div v-if="!farUnlocked()" class="far-locked">
              <p class="roam-desc">古星图所指的辽阔航路，需集齐航图碎片、在工坊合成古星图后方可踏入。</p>
              <button class="roam-btn" disabled>✦ 虚空远疆 · 未解锁（需古星图）</button>
            </div>
            <template v-else>
              <p class="roam-desc far-desc">
                古星图指引，你踏入辽阔的虚空远疆。此处灵蕴耗费更巨，敌人境界偏高，
                机缘与产出也远胜寻常虚空；专属奇遇（约 {{ Math.round(FAR_EVENT_CHANCE * 100) }}%）与
                虚空古舟皆可于此现身，且收获更丰。
              </p>
              <div class="far-stats">
                <span>远疆探索 <b>{{ cave.void.yuanjiangCount }}</b> 次</span>
                <span v-if="farCdLeft() > 0" class="cd">航路冷却 {{ farCdLeft() }} 秒</span>
                <span v-else class="ok">航路畅通 · 可踏入</span>
              </div>
              <button
                class="roam-btn far"
                :disabled="farCdLeft() > 0"
                @click="roamFar"
              >{{ farCdLeft() > 0 ? '航路动荡 · 冷却中' : `踏入虚空远疆 · 消耗灵蕴 ${FAR_COST}` }}</button>
              <p class="roam-tip">古星图指引方向，你踏入辽阔的虚空远疆！ · 每次进入后需待航路平复</p>
            </template>
          </template>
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
            <button class="work-btn ship" :disabled="cave.void.gongfaPage < GONGGA_NEED" @click="mergeGongfa">
              <span class="wb-name">拼凑残页 · 合成功法</span>
              <span class="wb-cost">消耗功法残页 ×{{ GONGGA_NEED }}（现有 {{ cave.void.gongfaPage }}）</span>
              <span class="wb-gain">随机习得新功法 · 战力大涨 · 已有则化感悟</span>
            </button>
            <button class="work-btn ship" :disabled="cave.void.chartPiece < CHART_NEED" @click="mergeChart">
              <span class="wb-name">拼接航图 · 合成古星图</span>
              <span class="wb-cost">消耗航图碎片 ×{{ CHART_NEED }}（现有 {{ cave.void.chartPiece }}）</span>
              <span class="wb-gain">解锁新域外路线 · 已有则化虚空感悟</span>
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

    <!-- ================= 虚空古舟遗骸弹窗（多层探索，自含结算） ================= -->
    <transition name="fade">
      <div v-if="ship.open" class="vd-mask" @click.self="closeShip">
        <div class="vd-modal ship-modal">
          <p class="sm-kicker">虚空古舟遗骸 · {{ ship.title }}</p>
          <p class="sm-tag" :class="{ bad: ship.bad && ship.scene === 'result' }">【{{ ship.tag }}】</p>
          <p v-if="ship.enemy > 0 && ship.scene !== 'result'" class="sm-realm">
            <template v-if="selfIdx >= ship.enemy + 2"><b class="tag-crush">境界碾压 · 材料翻倍</b></template>
            <template v-else-if="selfIdx < ship.enemy"><b class="tag-risk">境界悬殊 · 强战恐重创</b></template>
          </p>
          <p class="sm-text">{{ ship.text }}</p>

          <!-- result 场景：展示本次结算所得 -->
          <template v-if="ship.scene === 'result'">
            <p v-if="ship.resultParts.length" class="sm-parts">
              <span v-for="(p, i) in ship.resultParts" :key="i" class="sm-part" :class="{ bad: p.bad }">{{ p.text }}</span>
            </p>
            <p v-if="ship.msg" class="sm-msg">{{ ship.msg }}</p>
            <button class="res-btn" @click="shipContinue">
              {{ ship.next === 'close' ? '收束心神 · 离去' : '继续深入 →' }}
            </button>
          </template>

          <!-- 其它场景：展示选项 -->
          <template v-else>
            <div class="enc-opts">
              <button
                v-for="(o, i) in ship.options"
                :key="i"
                class="enc-btn"
                @click="shipChoose(i)"
              >{{ o.label }}</button>
            </div>
            <p v-if="ship.msg" class="sm-msg">{{ ship.msg }}</p>
            <p v-if="ship.scene === 'intro'" class="sm-tip">每次刷出的古舟为独立奇遇 · 探索完毕后可再次于域外遇见</p>
          </template>
        </div>
      </div>
    </transition>

    <!-- ================= 虚空远疆专属奇遇弹窗（自含结算） ================= -->
    <transition name="fade">
      <div v-if="farEv.open" class="vd-mask" @click.self="closeFar">
        <div class="vd-modal ship-modal far-modal">
          <p class="sm-kicker">虚空远疆 · 专属奇遇</p>
          <p class="sm-tag" :class="{ bad: farEv.bad && farEv.scene === 'result' }">【{{ farEv.tag }}】</p>
          <p class="sm-text">{{ farEv.text }}</p>

          <template v-if="farEv.scene === 'result'">
            <p v-if="farEv.resultParts.length" class="sm-parts">
              <span v-for="(p, i) in farEv.resultParts" :key="i" class="sm-part" :class="{ bad: p.bad || (p.text && p.text.startsWith('你拾取')) }">{{ p.text }}</span>
            </p>
            <p v-if="farEv.msg" class="sm-msg">{{ farEv.msg }}</p>
            <button class="res-btn" @click="closeFar">收束心神 · 离去</button>
          </template>

          <template v-else>
            <div class="enc-opts">
              <button
                v-for="(o, i) in farEv.options"
                :key="i"
                class="enc-btn"
                @click="farChoose(i)"
              >{{ o.label }}</button>
            </div>
            <p v-if="farEv.msg" class="sm-msg">{{ farEv.msg }}</p>
          </template>
        </div>
      </div>
    </transition>

    <!-- ================= 仙逆回合斗法（洛克式轮换） ================= -->
    <transition name="fade">
      <div v-if="duel.open" class="vd-mask duel-mask">
        <div class="vd-modal duel-modal">
          <div class="du-head">
            <span class="du-field">场地 · {{ duel.fieldName }}</span>
            <span class="du-round">第 {{ duel.round }} 回合</span>
          </div>
          <p class="du-field-tip">{{ duel.fieldDesc }}</p>

          <!-- 敌方 -->
          <div class="du-side foe">
            <div class="du-row">
              <span class="du-name">{{ duel.enemy.name }}</span>
              <span class="du-realm">{{ duel.enemy.realmName }} · 境序 {{ duel.enemy.realmIdx }}</span>
            </div>
            <div class="du-bar">
              <i class="fill foe" :style="{ width: duelHpPct(duel.enemy) + '%' }"></i>
              <span class="du-bar-txt">{{ duel.enemy.hp }} / {{ duel.enemy.maxHp }}</span>
            </div>
            <div class="du-sts">
              <em v-if="duel.enemy.shield > 0" class="du-chip shield">护盾 {{ duel.enemy.shield }}</em>
              <em v-for="(t, k) in duelStChips(duel.enemy)" :key="k" class="du-chip" :class="k">{{ t }}</em>
              <em class="du-chip dim">攻 {{ duel.enemy.atk }} · 防 {{ duel.enemy.def }} · 身法 {{ duel.enemy.spd }}</em>
            </div>
          </div>

          <!-- 战报 -->
          <div class="du-log">
            <p v-for="(l, i) in duel.log.slice(-7)" :key="i" :class="l.cls">{{ l.text }}</p>
          </div>

          <!-- 我方 -->
          <div class="du-side mine">
            <div class="du-row">
              <span class="du-name">{{ duel.members[duel.active] ? duel.members[duel.active].name : '' }}</span>
              <span class="du-realm">
                魔力
                <i v-for="n in 3" :key="n" class="du-magic" :class="{ off: n > duel.magic }">◆</i>
              </span>
            </div>
            <div class="du-bar">
              <i class="fill mine" :style="{ width: duelHpPct(duel.members[duel.active] || {}) + '%' }"></i>
              <span class="du-bar-txt">
                {{ duel.members[duel.active] ? duel.members[duel.active].hp : 0 }} /
                {{ duel.members[duel.active] ? duel.members[duel.active].maxHp : 0 }}
              </span>
            </div>
            <div class="du-energy">
              <span class="de-label">斗法能量</span>
              <i v-for="n in duel.maxEnergy" :key="n" class="du-pip" :class="{ on: n <= duel.energy }"></i>
              <span class="de-num">{{ duel.energy }}/{{ duel.maxEnergy }}</span>
            </div>
            <div class="du-sts">
              <em
                v-if="duel.members[duel.active] && duel.members[duel.active].shield > 0"
                class="du-chip shield"
              >护盾 {{ duel.members[duel.active].shield }}</em>
              <em
                v-for="(t, k) in duelStChips(duel.members[duel.active] || {})"
                :key="k"
                class="du-chip"
                :class="k"
              >{{ t }}</em>
            </div>
          </div>

          <!-- 面板属性（全动态读取） -->
          <div class="du-attrs">
            <span>攻 <b>{{ duel.stats.atk }}</b></span>
            <span>防 <b>{{ duel.stats.def }}</b></span>
            <span>气血 <b>{{ duel.stats.hp }}</b></span>
            <span>身法 <b>{{ duel.stats.spd }}</b></span>
            <span>暴击 <b>{{ duel.stats.crit }}%</b></span>
            <span class="dim">战力 <b>{{ duel.stats.power }}</b>（观赏）</span>
          </div>

          <!-- 操作区 -->
          <template v-if="!duel.over">
            <div class="du-skills">
              <button
                v-for="sk in duelSkills"
                :key="sk.key"
                class="du-skill"
                :disabled="!duelCan(sk)"
                @click="duelAct(sk.key)"
              >
                <span class="ds-top"><i class="ds-ico">{{ sk.ico }}</i>{{ sk.name }}</span>
                <span class="ds-meta">{{ sk.type }} · 能量 {{ sk.cost }} · 先制 {{ sk.prio >= 0 ? '+' + sk.prio : sk.prio }}</span>
              </button>
            </div>

            <div class="du-utils">
              <button :disabled="!duelHasBench()" @click="duel.sub = duel.sub === 'switch' ? '' : 'switch'">
                轮换修士{{ duelHasBench() ? '' : '（无后备）' }}
              </button>
              <button @click="duelMeditate()">凝神调息 +5</button>
              <button :disabled="!cave.void.bagPills.length" @click="duel.sub = duel.sub === 'pill' ? '' : 'pill'">
                使用丹药
              </button>
              <button class="flee" @click="duelFlee()">尝试遁走</button>
            </div>

            <!-- 轮换列表 -->
            <div v-if="duel.sub === 'switch'" class="du-sub">
              <p class="du-sub-tip">轮换上场会消耗本回合出手机会，登场触发被动。</p>
              <button
                v-for="(m, i) in duel.members"
                :key="m.id"
                class="du-sub-btn"
                :disabled="i === duel.active || !m.alive"
                @click="duelSwitch(i)"
              >
                <span>{{ m.name }}</span>
                <span class="ds-x">{{ m.alive ? `气血 ${m.hp}/${m.maxHp}` : '已倒下' }}
                  <template v-if="m.entryName"> · {{ m.entryName }}</template>
                </span>
              </button>
            </div>

            <!-- 丹药列表 -->
            <div v-if="duel.sub === 'pill'" class="du-sub">
              <p class="du-sub-tip">丹药品级越高，回复越多，可清除的负面状态也越多。</p>
              <button
                v-for="p in cave.void.bagPills"
                :key="p.id"
                class="du-sub-btn"
                @click="duelPill(p.id)"
              >
                <span>{{ p.grade }}{{ p.name }} ×{{ p.count }}</span>
                <span class="ds-x">回气血 · 高品可解控</span>
              </button>
            </div>
          </template>

          <!-- 结算 -->
          <template v-else>
            <p class="du-result" :class="duel.result">{{ duel.resultText }}</p>
            <button class="res-btn" @click="closeDuel">收 束</button>
          </template>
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
  unequipWeapon,
  // 虚空远疆专属产出接入
  engraveDaoJade,
  useDanfang
} from '../composables/useCave.js'
import { useDuel } from '../composables/useDuel.js'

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

/* ==================== 虚空古舟遗骸奇遇 ====================
 * 独立奇遇：每次刷出即开启一段多层探索，探索完毕后本次结束。
 * 全程不产异火 / 火系材料，与焚决互不干扰；战斗敌人境界沿用 rollEnemy（仙逆体系）。
 * 中途战败：已拾取的材料 / 残页全部保留，只是不能继续深入。
 * ========================================================= */
/** 每次域外前行撞见「虚空古舟遗骸」的基础概率 */
const SHIP_CHANCE = 0.07
/** 虚空远疆：每次探索消耗灵蕴（比普通域外 ROAM_COST=30 略多） */
const FAR_COST = 42
/** 虚空远疆：专属奇遇池基础总概率 12% */
const FAR_EVENT_CHANCE = 0.12
/** 虚空远疆：刷出古舟的概率（远疆内更高） */
const FAR_SHIP_CHANCE = 0.1
/** 虚空远疆：进入后冷却时长（毫秒，防止反复刷） */
const FAR_CD_MS = 2 * 60 * 1000
/** 登舟探索：消耗虚空灵蕴（中等） */
const SHIP_BOARD_COST = 40
/** 合成功法：需要的功法残页数 */
const GONGGA_NEED = 6
/** 合成古星图：需要的航图碎片数 */
const CHART_NEED = 5
/** 可合成功法池（仙逆风格）：name 功法名 / power 战力加成 */
const GONGGA_POOL = [
  { name: '青元剑诀', power: 120 },
  { name: '引气诀', power: 60 },
  { name: '天逆神诀', power: 200 },
  { name: '大衍诀', power: 150 },
  { name: '太上忘情诀', power: 180 },
  { name: '血影遁', power: 90 },
  { name: '寂灭指', power: 160 },
  { name: '古神诀', power: 220 }
]

/* ==================== 回合斗法（洛克式轮换） ====================
 * 面板属性全部动态读取：境界 + 装备 + 功法/丹药 + 已装备武器 + 残页合成功法。
 * 战斗只判胜负，战利品仍由各玩法自行结算（战败不没收已得材料）。
 * 异火 / 焚决与斗法完全独立，不参与任何战斗数值。
 * ============================================================= */
const {
  duel,
  playerStats,
  openDuel,
  closeDuel,
  duelAct,
  duelMeditate,
  duelSwitch,
  duelPill,
  duelFlee,
  duelCan,
  duelHasBench,
  duelHpPct,
  duelStChips,
  duelSkills
} = useDuel({
  // 残页合成功法的战力 → 斗法攻击/气血加成（与工坊同一份功法池，避免两处维护）
  gongfaPowerOf: (name) => (GONGGA_POOL.find((g) => g.name === name) || {}).power || 0
})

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
/** 以道纹玉屑铭刻武器，额外增加战力（远疆专属产出） */
function doEngrave(w) {
  const r = engraveDaoJade(w.id)
  toast(r.msg)
}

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
let cdTimer = null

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
  // 冷却倒计时心跳（每秒）
  cdTimer = setInterval(() => { nowTick.value = Date.now() }, 1000)
})

onBeforeUnmount(() => {
  clearInterval(regenTimer)
  clearInterval(cdTimer)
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
  tatianSui: '踏天道痕碎片',
  gongfaPage: '功法残页',
  chartPiece: '航图碎片',
  zhouTong: '舟船古铜',
  zhouHeSui: '舟核碎片',
  zhuQiPei: '铸器胚材'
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
const enc = reactive({ open: false, encounter: null, kindName: '', metName: '', metType: '', enemy: 0, text: '', options: [], lootMul: 1, farMode: false })
const res = reactive({ open: false, tag: '', text: '', parts: [], hint: '', extra: '' })
/** 虚空古舟遗骸奇遇弹窗（多层探索共用一套事件弹窗） */
const ship = reactive({
  open: false,          // 弹窗是否打开
  scene: '',            // 当前场景：intro / deck / cabin / control / egg / result
  title: '',            // 场景标题（甲板 / 内舱 / 主控室）
  tag: '',              // 顶部【标签】
  text: '',             // 场景叙述文字
  enemy: 0,             // 当前敌人境界序（战斗事件用，0 表示无）
  enemyName: '',        // 敌人称呼
  options: [],          // 当前选项 [{ label, act, ... }]
  msg: '',              // 场景附加说明（如碾压 / 重创 / 消耗提示）
  gained: [],           // 本次探索累计所得 [{ text, bad }]
  resultParts: [],      // result 场景展示的本次结算所得
  bad: false,           // result 场景是否为负面结果
  next: ''              // result 场景"继续"按钮的去向：toCabin / toControl / close
})

/* ==================== 虚空远疆 · 状态 ==================== */
/** 当前域外路线：'normal' 普通域外漫游 / 'far' 虚空远疆（古星图解锁） */
const routeMode = ref('normal')
/** 远疆专属奇遇弹窗（自含结算，单场景事件 + result） */
const farEv = reactive({
  open: false,
  scene: '',            // jade / stranger / nest / stream / result
  title: '',
  tag: '',
  text: '',
  enemy: 0,
  enemyName: '',
  options: [],
  msg: '',
  resultParts: [],
  bad: false
})
/** 标记本次古舟是否在远疆刷出（远疆敌人更强、奖励更好） */
let shipInFar = false

/** 远疆是否已解锁（拥有古星图） */
function farUnlocked() { return cave.void.hasStarChart === true }
/** 每秒心跳，用于冷却倒计时显示 */
const nowTick = ref(Date.now())
/** 远疆冷却剩余秒数 */
function farCdLeft() {
  const cd = Number(cave.void.yuanjiangCd) || 0
  return Math.max(0, Math.ceil((cd - nowTick.value) / 1000))
}
/** 切换路线：远疆需古星图且不在冷却中 */
function switchRoute(mode) {
  if (mode === 'far' && !farUnlocked()) {
    toast('虚空远疆需先合成古星图 · 于下方工坊拼接航图碎片')
    return
  }
  routeMode.value = mode
}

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
  enc.lootMul = 1 // 普通域外产出倍率复位
  enc.farMode = false
  shipInFar = false // 普通域外古舟不继承远疆增强
  persistCave()

  // 虚空古舟遗骸：约 7% 概率刷出独立奇遇（每次刷出都是全新一段，结束后可再刷）
  if (!ship.open && Math.random() < SHIP_CHANCE) {
    shipIntro()
    return
  }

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
  const enemy = enc.enemy
  const isFight = o.kind === 'fight'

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

  /* 出手：进入仙逆回合斗法（场地由路线决定），胜负回来后按原规则结算 */
  if (isFight && enemy > 0) {
    openDuel({
      field: enc.farMode ? 'far' : 'void',
      enemyIdx: enemy,
      kind: enc.metType === '妖兽' ? 'yaoshou' : 'xiushi',
      name: enc.metName,
      onWin: () => encFightResult(o, 'win'),
      onLose: () => encFightResult(o, 'lose'),
      onFlee: () => encFightResult(o, 'flee')
    })
    return
  }

  encFightResult(o, 'none')
}

/**
 * 域外遭遇结算
 * mode：win 斗法得胜 / lose 斗法告负 / flee 遁走脱离 / none 非战斗选项（论道 · 资源 · 离去）
 * 战败只折损修为与道心，本次已拾取的资源一律保留
 */
function encFightResult(o, mode) {
  const enemy = enc.enemy
  const isFight = o.kind === 'fight'
  const crushed = isFight && enemy > 0 && selfIdx.value >= enemy + 2
  let hint = ''
  let parts = []

  if (mode === 'flee') {
    persistCave()
    openResult({ tag: `${enc.metName} · 遁走`, text: '你寻隙脱身，未取分毫，亦未折损。' })
    closeEnc()
    return
  }

  /* 域外所得灵魂力：击杀妖兽概率较高、论道 / 资源概率较低；战败则一无所获 */
  const soulParts = []
  const soulExtra = ''
  if (mode !== 'lose') {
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

  if (mode === 'lose') {
    // 斗法告负：修为折损、道心动摇，已得材料保留
    const loss = Math.max(20, Math.round(cave.exp * 0.1))
    addVoidExp(-loss)
    cave.void.daoxin = Math.max(0, cave.void.daoxin - 1)
    hint = '【斗法告负】魔力耗尽，你被击退。此行已拾取的资源尽数保留。'
    openResult({
      tag: `${enc.metName} · 战败`,
      text: `一番斗法终究不敌，你负伤退出战圈。修为 -${loss} · 道心 -1`,
      parts: [{ text: `修为 -${loss}`, bad: true }, { text: '道心 -1', bad: true }],
      hint, bad: true
    })
  } else if (crushed) {
    // 境界碾压：材料掉落翻倍（远疆再叠加产出倍率）
    parts = applyFx(o.fx, 2 * (enc.lootMul || 1))
    hint = '【境界碾压】你修为高于对方，对手难以抵挡，材料尽数落入你手。'
    openResult({
      tag: `${enc.metName} · 境界碾压`,
      text: '你境高一层如渊压顶，对方几无还手之力。' + o.text,
      parts: [...parts, ...soulParts], hint, extra: soulExtra, bad: false
    })
  } else {
    // 交锋 / 论道 / 资源 / 离去（远疆产出倍率叠加）
    parts = applyFx(o.fx, enc.lootMul || 1)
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

/* ==================== 虚空古舟遗骸 · 多层探索状态机 ====================
 * 状态：shipState 0 未遇见 → 1 甲板 → 2 内舱 → 3 主控室 → 4 探索完毕
 * 全程在 ship 单一弹窗内结算与推进，不与共享 res 弹窗冲突。
 * 中途战败：applyFx 已入账的材料 / 残页保留，直接结束，不再深入。
 * 战斗敌人境界沿用 rollEnemy（仙逆体系）；不产异火 / 火系材料。
 * ========================================================= */

/** 开局：标记新的一段奇遇，弹出开场三选一 */
function shipIntro() {
  cave.void.shipState = 0
  cave.void.shipDone = false
  ship.gained = []
  ship.enemy = 0
  ship.enemyName = ''
  ship.msg = ''
  ship.resultParts = []
  ship.bad = false
  ship.scene = 'intro'
  ship.tag = '远古遗迹 · 虚空古舟'
  ship.title = '虚空古舟遗骸'
  ship.text = '虚空之中，一艘巨大破碎古舟静静漂浮，伤痕累累，曾是远古修士的虚空航船。'
  ship.options = [
    { label: '登舟探索', act: 'board' },
    { label: '在外探查', act: 'outside' },
    { label: '直接离去', act: 'leave' }
  ]
  ship.open = true
  persistCave()
}

function closeShip() {
  // 兜底：若弹窗被中途关闭（点遮罩），也标记本次奇遇结束，避免状态悬空
  if (cave.void.shipState < 4) {
    cave.void.shipState = 4
    cave.void.shipDone = true
    persistCave()
  }
  ship.open = false
}

/** 统一结算：在古舟弹窗内展示结果，并用"继续"按钮推进 */
function shipShowResult({ tag, title, text, parts = [], bad = false, next = 'close', extra = '' }) {
  ship.scene = 'result'
  ship.title = title || tag
  ship.tag = tag
  ship.text = text
  ship.resultParts = parts
  ship.bad = bad
  ship.next = next
  ship.msg = extra
  ship.options = []
  persistCave()
}

/** result 弹窗的"继续 / 收束"按钮：按 next 推进到下一层或结束本次奇遇 */
function shipContinue() {
  if (ship.next === 'toCabin') shipCabin()
  else if (ship.next === 'toControl') shipControl()
  else shipEnd()
}

/** 本次奇遇彻底结束：标记探索完毕，防止重复刷 */
function shipEnd() {
  cave.void.shipState = 4
  cave.void.shipDone = true
  persistCave()
  closeShip()
}

/** 直接离去：无事发生，继续域外探险 */
function shipLeave() {
  cave.void.shipState = 4
  cave.void.shipDone = true
  persistCave()
  shipShowResult({
    tag: '虚空古舟', title: '就此离去',
    text: '你放弃古舟，向着虚空深处前行。',
    parts: [], next: 'close'
  })
}

/** 在外探查：稳妥路线，少量普通灵草 + 普通矿石，结束 */
function shipOutside() {
  const parts = [
    ...applyFx({ herb: 3, stone: 3 }),
    { text: '拾得储物古戒 · 灵石 +8' }
  ]
  cave.void.stones += 8
  shipShowResult({
    tag: '虚空古舟 · 在外探查', title: '在外探查',
    text: '你在外部远远观望，拾取飘散在外的零碎资源，不愿深入险境。',
    parts, next: 'close'
  })
}

/** 登舟探索：扣中等灵蕴，进入甲板，随机抽一条甲板事件 */
function shipBoard() {
  if (cave.void.lingyun < SHIP_BOARD_COST) {
    ship.msg = `虚空灵蕴不足（需 ${SHIP_BOARD_COST}），无法登舟。你只能在舟外徘徊。`
    return
  }
  cave.void.lingyun -= SHIP_BOARD_COST
  cave.void.shipState = 1
  persistCave()
  shipDeck()
}

function shipLog(parts) {
  if (Array.isArray(parts)) ship.gained.push(...parts)
}

/** 设置场景敌人信息（远疆古舟敌人境界更高） */
function shipSetEnemy(name) {
  ship.enemy = shipInFar ? rollFarEnemy() : rollEnemy()
  ship.enemyName = name + (shipInFar ? '（远疆强化）' : '')
}

/** 敌人境界提示文案 */
function shipEnemyHint() {
  const e = ship.enemy
  return `来敌境序 ${e} · ${enemyRealmText(e)}` +
    (selfIdx.value >= e + 2 ? '　【境界碾压 · 材料翻倍】'
      : selfIdx.value < e ? '　【境界悬殊 · 强战恐重创】' : '')
}

/** 甲板：随机抽一条事件 */
function shipDeck() {
  const events = [
    {
      tag: '甲板 · 残破遗骸',
      text: '甲板躺着一具早已寂灭的远古修士遗骸，衣袍朽尽，唯余一枚古戒仍在指间幽幽生光。',
      options: [
        { label: '搜寻遗物', act: 'deckRelic' },
        { label: '默哀离去', act: 'deckMourn' }
      ]
    },
    {
      tag: '甲板 · 游荡虚空虚影',
      text: '一道残魂自甲板阴影中凝聚，嘶吼着向你袭来！',
      battle: true, enemyName: '残魂虚影',
      options: [
        { label: '拔剑迎战', act: 'deckFight' },
        { label: '避其锋芒 · 前往内舱', act: 'toCabin' }
      ]
    },
    {
      tag: '甲板 · 破损禁制阵基',
      text: '甲板角落残存一处快要崩碎的禁制，阵纹明灭，似还锁着什么。',
      options: [
        { label: '尝试破解（耗灵蕴 15）', act: 'deckArray' },
        { label: '绕开禁制 · 前往内舱', act: 'toCabin' }
      ]
    }
  ]
  const ev = events[Math.floor(Math.random() * events.length)]
  ship.scene = 'deck'
  ship.title = '第一层 · 甲板'
  ship.tag = ev.tag
  ship.text = ev.text
  ship.options = ev.options
  ship.enemy = 0
  ship.enemyName = ''
  if (ev.battle) {
    shipSetEnemy(ev.enemyName)
    ship.msg = shipEnemyHint()
  } else {
    ship.msg = '甲板处理完毕即可进入内舱。'
  }
}

/** 内舱：随机抽一条事件 */
function shipCabin() {
  cave.void.shipState = 2
  persistCave()
  const events = [
    {
      tag: '内舱 · 储物密室',
      text: '你发现一间被封印的储物密室，封印上灵光流转，内里隐有宝气。',
      options: [
        { label: '强行破开（有陷阱风险）', act: 'cabinForce' },
        { label: '静心推演封印（耗灵蕴 20 · 稳妥）', act: 'cabinSeal' }
      ]
    },
    {
      tag: '内舱 · 传承留影玉璧',
      text: '一面玉璧亮起，远古修士的留影缓缓浮现，似在传道。',
      options: [
        { label: '观看留影', act: 'cabinWatch' },
        { label: '不观看 · 前往主控室', act: 'toControl' }
      ]
    },
    {
      tag: '内舱 · 虚空异兽残念',
      text: '舱内黑暗之中，蛰伏着一头虚空异兽残念，双目幽绿，蓄势待发！',
      battle: true, enemyName: '虚空异兽残念',
      options: [
        { label: '迎战残念', act: 'cabinFight' },
        { label: '退避 · 前往主控室', act: 'toControl' }
      ]
    }
  ]
  const ev = events[Math.floor(Math.random() * events.length)]
  ship.scene = 'cabin'
  ship.title = '第二层 · 内舱'
  ship.tag = ev.tag
  ship.text = ev.text
  ship.options = ev.options
  ship.enemy = 0
  ship.enemyName = ''
  if (ev.battle) {
    shipSetEnemy(ev.enemyName)
    ship.msg = shipEnemyHint()
  } else {
    ship.msg = '内舱处理完毕即可前往主控室。'
  }
}

/** 主控室：随机抽一条事件（含小概率彩蛋先辈遗信） */
function shipControl() {
  cave.void.shipState = 3
  persistCave()
  // 小概率彩蛋：先辈遗信（约 12%）
  if (Math.random() < 0.12) {
    ship.scene = 'egg'
    ship.title = '主控室 · 彩蛋'
    ship.tag = '先辈遗信'
    ship.text = '你在角落找到一枚玉简，里面是这位舟主最后的遗言：「大道三千，吾独逆天。后来者，勿失本心。」字字泣血，你的神魂为之大震。'
    ship.enemy = 0
    ship.enemyName = ''
    ship.options = [{ label: '读罢遗信 · 收束此行', act: 'eggRead' }]
    ship.msg = '小概率彩蛋 · 大量灵魂感悟，无材料奖励。'
    return
  }
  const events = [
    {
      tag: '主控室 · 古舟残存器灵',
      text: '主控虚空之中，漂浮着古舟残存的器灵，无数道虚影汇成一具朦胧人形，审视着你。',
      options: [
        { label: '与其沟通（境界越高越易成）', act: 'controlTalk' },
        { label: '强行出手（难度高 · 奖励丰厚）', act: 'controlForce' }
      ]
    },
    {
      tag: '主控室 · 星图石台',
      text: '一座巨大星图石台静静矗立，星点流转，记载着古老虚空航路。',
      options: [
        { label: '仔细推演（耗灵蕴 60 · 必得古星图）', act: 'controlChart' },
        { label: '粗略扫视', act: 'controlGlance' }
      ]
    }
  ]
  const ev = events[Math.floor(Math.random() * events.length)]
  ship.scene = 'control'
  ship.title = '第三层 · 主控室'
  ship.tag = ev.tag
  ship.text = ev.text
  ship.options = ev.options
  ship.enemy = 0
  ship.enemyName = ''
  ship.msg = '主控室为最终层，高风险高收益。'
  if (ev.tag.includes('器灵')) shipSetEnemy('古舟器灵')
}

/**
 * 古舟战斗：进入回合斗法（场地【古舟内部】，光影盾护盾更高）
 * 胜则结算材料并推进；败则保留已得、结束本次探索
 */
function shipBattle(winFx, winText, nextOnWin) {
  const enemy = ship.enemy || (shipInFar ? rollFarEnemy() : rollEnemy())
  const isQiling = (ship.enemyName || '').includes('器灵')
  // 远疆古舟：奖励材料整体更丰厚
  if (shipInFar) {
    for (const k of Object.keys(winFx || {})) {
      winFx[k] = Math.ceil(Number(winFx[k]) * 1.6)
    }
  }
  openDuel({
    field: 'ship',
    enemyIdx: enemy,
    kind: shipInFar ? 'boss' : isQiling ? 'qiling' : 'canhun',
    name: ship.enemyName || '古舟残魂',
    onWin: () => {
      const crushed = selfIdx.value >= enemy + 2
      const parts = applyFx(winFx, crushed ? 2 : 1)
      shipLog(parts)
      shipShowResult({
        tag: '虚空古舟 · 战胜', title: '战胜',
        text: winText + (crushed ? '　【境界碾压 · 材料翻倍】' : ''),
        parts, next: nextOnWin
      })
    },
    onLose: () => {
      const loss = Math.min(cave.void.lingyun, 20 + Math.floor(Math.random() * 15))
      cave.void.lingyun -= loss
      const parts = [{ text: `灵蕴 -${loss}`, bad: true }, ...ship.gained.slice()]
      shipShowResult({
        tag: '虚空古舟 · 战败', title: '退出古舟',
        text: `${ship.enemyName || '强敌'}力量压过了你，你被迫退出古舟，本次探索到此为止。已拾取的收获全部保留。`,
        parts, bad: true, next: 'close'
      })
    },
    onFlee: () => {
      shipShowResult({
        tag: '虚空古舟 · 遁走', title: '抽身而退',
        text: '你借着舟体断壁的遮挡抽身而退，此行到此为止。已拾取的收获全部保留。',
        parts: ship.gained.slice(), bad: true, next: 'close'
      })
    }
  })
}

/** 古舟选项分发：每个 act 对应一段结算，结算后进入 result 场景由"继续"推进 */
function shipChoose(i) {
  const o = ship.options[i]
  if (!o) return
  let parts = []
  switch (o.act) {
    case 'board': shipBoard(); return
    case 'outside': shipOutside(); return
    case 'leave': shipLeave(); return
    case 'toCabin': shipCabin(); return
    case 'toControl': shipControl(); return

    /* ---------- 甲板事件 ---------- */
    case 'deckRelic': {
      const pei = 1 + Math.floor(Math.random() * 2)
      const stones = 3 + Math.floor(Math.random() * 6)
      parts = applyFx({ zhuQiPei: pei })
      cave.void.stones += stones
      parts.push({ text: `储物古戒 · 灵石 +${stones}` })
      shipLog(parts)
      shipShowResult({ tag: '甲板 · 残破遗骸', title: '搜寻遗物',
        text: '你在遗骸指间摸到一枚储物古戒，其内藏有些许灵石与铸器胚材。', parts, next: 'toCabin' })
      break
    }
    case 'deckMourn': {
      const got = gainSoul(3, 6)
      parts = [{ text: `灵魂力 +${got.power}` }, { text: `灵魂经验 +${got.exp}` }]
      shipLog(parts)
      shipShowResult({ tag: '甲板 · 残破遗骸', title: '默哀离去',
        text: '你合掌默哀，不取其物。一丝灵魂感悟自遗骸残念中渡来。', parts, next: 'toCabin' })
      break
    }
    case 'deckFight': {
      const winFx = { zhouTong: 1 }
      if (Math.random() < 0.5) winFx.gongfaPage = 1
      shipBattle(winFx, '残魂溃散，你从舟体上敲下一块舟船古铜' + (winFx.gongfaPage ? '，并拾得一张功法残页' : '') + '。', 'toCabin')
      break
    }
    case 'deckArray': {
      if (cave.void.lingyun < 15) { ship.msg = '虚空灵蕴不足（需 15），无法破解禁制。'; return }
      cave.void.lingyun -= 15
      if (Math.random() < 0.6) {
        const got = gainSoul(4, 8)
        parts = [{ text: '灵蕴 -15', bad: true }, { text: `阵道感悟 · 灵魂力 +${got.power}` }, { text: `灵魂经验 +${got.exp}` }]
        shipLog(parts)
        shipShowResult({ tag: '甲板 · 破损禁制', title: '破解成功',
          text: '阵纹应手而解，一缕阵道感悟涌入识海，灵魂为之一振。', parts, next: 'toCabin' })
      } else {
        cave.void.lingyun = Math.max(0, cave.void.lingyun - 10)
        parts = [{ text: '灵蕴 -15', bad: true }, { text: '禁制爆发 · 灵蕴 -10', bad: true }]
        shipLog(parts)
        shipShowResult({ tag: '甲板 · 破损禁制', title: '破解失败',
          text: '禁制骤然爆发，反震之力令你灵蕴大损。你强忍伤势绕开禁制，向内舱而去。', parts, bad: true, next: 'toCabin' })
      }
      break
    }

    /* ---------- 内舱事件 ---------- */
    case 'cabinForce': {
      if (Math.random() < 0.22) {
        const loss = 12
        cave.void.lingyun = Math.max(0, cave.void.lingyun - loss)
        parts = applyFx({ herb: 2, stone: 2 })
        parts.push({ text: `陷阱触发 · 灵蕴 -${loss}`, bad: true })
        shipLog(parts)
        shipShowResult({ tag: '内舱 · 储物密室', title: '强行破开',
          text: '你强行破开封印，虽有机关暗算，终是取走了密室所藏。', parts, next: 'toControl' })
      } else {
        parts = applyFx({ herb: 5, stone: 5 })
        const gotPage = Math.random() < 0.4
        if (gotPage) parts.push(...applyFx({ gongfaPage: 1 }))
        shipLog(parts)
        shipShowResult({ tag: '内舱 · 储物密室', title: '强行破开',
          text: '封印应声而碎，稀有灵草与高阶矿石尽入囊中' + (gotPage ? '，你还拾得一张功法残页' : '') + '。', parts, next: 'toControl' })
      }
      break
    }
    case 'cabinSeal': {
      if (cave.void.lingyun < 20) { ship.msg = '虚空灵蕴不足（需 20），无法推演封印。'; return }
      cave.void.lingyun -= 20
      parts = applyFx({ herb: 6, stone: 6, gongfaPage: 1 })
      parts.push({ text: '灵蕴 -20', bad: true })
      shipLog(parts)
      shipShowResult({ tag: '内舱 · 储物密室', title: '静心推演',
        text: '你静心推演，封印自行洞开，宝物安然取出，你还拾得一张功法残页。', parts, next: 'toControl' })
      break
    }
    case 'cabinWatch': {
      const got = gainSoul(6, 12)
      parts = [{ text: `灵魂力 +${got.power}` }, { text: `灵魂经验 +${got.exp}` }]
      const gotPiece = Math.random() < 0.55
      if (gotPiece) parts.push(...applyFx({ chartPiece: 1 }))
      shipLog(parts)
      shipShowResult({ tag: '内舱 · 传承留影', title: '观看留影',
        text: '留影中远古修士讲道之声萦绕识海，你若有所悟' + (gotPiece ? '，并记下一块航图碎片的位置' : '') + '。', parts, next: 'toControl' })
      break
    }
    case 'cabinFight': {
      shipBattle({ stone: 6, herb: 4, benyuanSui: 1, gongfaPage: 1 }, '虚空异兽残念被你击溃，散作漫天材料。', 'toControl')
      break
    }

    /* ---------- 主控室事件 ---------- */
    case 'eggRead': {
      const got = gainSoul(18, 40)
      parts = [{ text: `灵魂力 +${got.power}` }, { text: `灵魂经验 +${got.exp}` }]
      shipLog(parts)
      shipShowResult({ tag: '古舟 · 先辈遗信', title: '先辈遗信',
        text: '先辈遗言字字泣血，你默立良久，神魂受其洗涤，一身通透。此行至此圆满。', parts, next: 'close' })
      break
    }
    case 'controlTalk': {
      const enemy = ship.enemy || rollEnemy()
      const chance = Math.min(0.9, 0.35 + Math.max(0, selfIdx.value - enemy + 2) * 0.15)
      if (Math.random() < chance) {
        parts = applyFx({ zhouHeSui: 1 })
        cave.void.hasStarChart = true
        parts.push({ text: '完整古星图 · 解锁新域外路线' })
        shipLog(parts)
        shipShowResult({ tag: '古舟 · 器灵认可', title: '沟通成功',
          text: '器灵认可了你的道心，将一枚舟核碎片与完整古星图相赠。虚空新路，自此向你敞开。', parts, next: 'close' })
      } else {
        ship.msg = '沟通失败，器灵躁动暴起！你被迫应战。'
        ship.enemyName = '暴走器灵'
        ship.options = [{ label: '应战器灵', act: 'controlForce' }]
      }
      break
    }
    case 'controlForce': {
      shipBattle({ zhouHeSui: 2, zhouTong: 2, gongfaPage: 2, benyuanSui: 2 },
        '你强势镇压器灵，夺取了舟核与大量高阶铸器材料。', 'close')
      break
    }
    case 'controlChart': {
      if (cave.void.lingyun < 60) { ship.msg = '虚空灵蕴不足（需 60），无法仔细推演。'; return }
      cave.void.lingyun -= 60
      cave.void.hasStarChart = true
      const got = gainSoul(12, 25)
      parts = [
        { text: '灵蕴 -60', bad: true },
        { text: '完整古星图 · 解锁新域外路线' },
        { text: `灵魂力 +${got.power}` },
        { text: `灵魂经验 +${got.exp}` }
      ]
      shipLog(parts)
      shipShowResult({ tag: '古舟 · 星图石台', title: '仔细推演',
        text: '你凝神推演星图石台，万千航路尽印识海，古星图终成，灵魂亦随之升华。', parts, next: 'close' })
      break
    }
    case 'controlGlance': {
      const got = gainSoul(2, 5)
      parts = [{ text: `灵魂力 +${got.power}` }, { text: `灵魂经验 +${got.exp}` }]
      shipLog(parts)
      shipShowResult({ tag: '古舟 · 粗略扫视', title: '粗略扫视',
        text: '你只匆匆扫视石台，得些许星道感悟，终究未能参透完整航路。', parts, next: 'close' })
      break
    }
    default: break
  }
}

/* ==================== 古舟 · 两套合成系统（独立入口） ==================== */

/** ① 拼凑残页 · 合成功法 */
function mergeGongfa() {
  if (cave.void.gongfaPage < GONGGA_NEED) return
  cave.void.gongfaPage -= GONGGA_NEED
  const pool = GONGGA_POOL.filter((g) => !cave.void.mergedGongfa.includes(g.name))
  if (pool.length) {
    const g = pool[Math.floor(Math.random() * pool.length)]
    cave.void.mergedGongfa.push(g.name)
    cave.void.zhanli += g.power
    persistCave()
    openResult({
      tag: '合成 · 功法残页',
      text: `残页拼接完整，你习得一门新功法【${g.name}】，战力大涨！`,
      parts: [{ text: `功法残页 -${GONGGA_NEED}`, bad: true }, { text: `战力 +${g.power}` }],
      extra: `已习得功法：${cave.void.mergedGongfa.join('、')}`
    })
  } else {
    const got = gainSoul(8, 15)
    const stones = 20
    cave.void.stones += stones
    persistCave()
    openResult({
      tag: '合成 · 功法残页',
      text: '残页所指功法你早已尽数掌握，残页化作一缕感悟融入识海。',
      parts: [{ text: `功法残页 -${GONGGA_NEED}`, bad: true }, { text: `灵魂力 +${got.power}` }, { text: `灵魂经验 +${got.exp}` }, { text: `灵石 +${stones}` }]
    })
  }
}

/** ② 拼接航图 · 合成古星图 */
function mergeChart() {
  if (cave.void.chartPiece < CHART_NEED) return
  cave.void.chartPiece -= CHART_NEED
  if (!cave.void.hasStarChart) {
    cave.void.hasStarChart = true
    persistCave()
    openResult({
      tag: '合成 · 航图碎片',
      text: '碎片合一，古星图成型！虚空新路向你敞开。',
      parts: [{ text: `航图碎片 -${CHART_NEED}`, bad: true }, { text: '完整古星图 · 已解锁新域外路线' }]
    })
  } else {
    const got = gainSoul(6, 12)
    persistCave()
    openResult({
      tag: '合成 · 航图碎片',
      text: '星图信息你已熟知，碎片消散，化作一片虚空感悟。',
      parts: [{ text: `航图碎片 -${CHART_NEED}`, bad: true }, { text: `灵魂力 +${got.power}` }, { text: `灵魂经验 +${got.exp}` }]
    })
  }
}

/* ==================== 虚空远疆 · 新域外路线 ====================
 * 古星图解锁后方可进入，与普通域外为两个分开入口。
 * 消耗灵蕴略多（FAR_COST）、敌人整体境界偏高、产出更好（lootMul）。
 * 普通随机池沿用修士/妖兽/资源（仙逆境界）；专属奇遇池基础总概率 12%。
 * 全程无异火 / 火系材料。远疆内亦可能刷出古舟（敌人更强、奖励更好）。
 * ========================================================= */

/** 掷远疆敌方境界：以自身境界为基线向上偏移，整体偏高（+1 ~ +5），极小概率踏天 */
function rollFarEnemy() {
  if (Math.random() < 0.05) return TATIAN_IDX
  const delta = Math.floor(Math.random() * 5) + 1 // +1 ~ +5
  return Math.min(TATIAN_IDX, Math.max(1, selfIdx.value + delta))
}

/**
 * 远疆战斗：进入回合斗法（场地【虚空远疆】，定身术有概率落空）
 * 胜给奖励（碾压翻倍），败则扣灵蕴；onResult 决定后续推进
 */
function farBattle(enemy, winFx, winText, onResult, kind = 'xiushi', name = '') {
  openDuel({
    field: 'far',
    enemyIdx: enemy,
    kind,
    name,
    onWin: () => {
      const crushed = selfIdx.value >= enemy + 2
      const parts = applyFx(winFx, crushed ? 2 : 1)
      persistCave()
      farShowResult({
        tag: '远疆 · 战胜', title: crushed ? '境界碾压' : '战胜',
        text: winText + (crushed ? '　【境界碾压 · 材料翻倍】' : ''), parts
      })
      if (onResult) onResult(true)
    },
    onLose: () => {
      const loss = Math.min(cave.void.lingyun, 25 + Math.floor(Math.random() * 20))
      cave.void.lingyun -= loss
      persistCave()
      farShowResult({
        tag: '远疆 · 战败', title: '力有不逮',
        text: `对方境界（境序 ${enemy} · ${enemyRealmText(enemy)}）远胜于你，你被一击震退，损失灵蕴 -${loss}。已得收获保留。`,
        parts: [{ text: `灵蕴 -${loss}`, bad: true }], bad: true
      })
      if (onResult) onResult(false)
    },
    onFlee: () => {
      persistCave()
      farShowResult({
        tag: '远疆 · 遁走', title: '抽身远遁',
        text: '你借着虚空流速的紊乱抽身远遁，此行到此为止。已得收获保留。'
      })
      if (onResult) onResult(false)
    }
  })
}

/** 远疆探索主入口：扣消耗 / 计冷却 / 累计次数，然后掷遭遇 */
function roamFar() {
  if (!farUnlocked()) {
    toast('虚空远疆需先合成古星图')
    return
  }
  if (farCdLeft() > 0) {
    openResult({ tag: '虚空远疆', text: '虚空远疆航路动荡，暂时无法通行，稍等片刻再来。' })
    return
  }
  if (cave.void.lingyun < FAR_COST) {
    openResult({ tag: '虚空远疆', text: '虚空灵蕴不足，无法踏入远疆。' })
    return
  }
  cave.void.lingyun -= FAR_COST
  cave.void.yuanjiangCount = Math.max(0, Math.floor(Number(cave.void.yuanjiangCount) || 0)) + 1
  cave.void.yuanjiangCd = Date.now() + FAR_CD_MS
  persistCave()

  // 专属奇遇池：基础总概率 12%
  if (Math.random() < FAR_EVENT_CHANCE) {
    farSpecial()
    return
  }

  // 远疆也会刷出古舟（敌人境界更高、奖励更好）
  if (!ship.open && Math.random() < FAR_SHIP_CHANCE) {
    shipInFar = true
    shipIntro()
    return
  }
  shipInFar = false

  // 普通随机池：修士 / 妖兽 / 资源，敌人境界偏高，产出更好
  enc.lootMul = 2
  enc.farMode = true
  if (Math.random() < 0.72) {
    const enemy = rollFarEnemy()
    const data = ENCOUNTERS[enemy - 1]
    const metType = Math.random() < 0.5 ? '修士' : '妖兽'
    enc.open = true
    enc.encounter = data
    enc.kindName = `远疆遭遇 · ${enemyRealmText(enemy)}`
    enc.metName = metType === '修士' ? data.xiushi : data.yaoshou
    enc.metType = metType
    enc.enemy = enemy
    enc.text = data.text
    enc.options = data.options
  } else {
    const ev = RESOURCE_EVENTS[Math.floor(Math.random() * RESOURCE_EVENTS.length)]
    enc.open = true
    enc.encounter = ev
    enc.kindName = `远疆资源 · ${ev.kindName}`
    enc.metName = ev.name
    enc.metType = ''
    enc.enemy = 0
    enc.text = ev.text
    enc.options = ev.options
  }
}

/** 远疆专属奇遇弹窗：结算展示（result 场景） */
function farShowResult({ tag, title, text, parts = [], bad = false, extra = '' }) {
  farEv.scene = 'result'
  farEv.title = title || tag
  farEv.tag = tag
  farEv.text = text
  farEv.resultParts = parts
  farEv.bad = bad
  farEv.msg = extra
  farEv.options = []
  persistCave()
}
function closeFar() {
  farEv.open = false
}

/** 抽取一个远疆专属奇遇（4 种随机） */
function farSpecial() {
  const kinds = ['jade', 'stranger', 'nest', 'stream']
  const kind = kinds[Math.floor(Math.random() * kinds.length)]
  const defs = {
    jade: {
      title: '奇遇 · 虚空碎玉台', tag: '虚空碎玉台',
      text: '虚空深处，一座断裂的玉台悬浮，上面布满古老道纹。',
      tip: '道纹玉屑可作铸器辅料，令成品武器额外增加战力',
      options: [
        { label: '静心参悟道纹（耗灵蕴 20）', act: 'jadeMeditate' },
        { label: '搜刮玉台缝隙', act: 'jadeLoot' },
        { label: '直接离开', act: 'leave' }
      ]
    },
    stranger: {
      title: '奇遇 · 流亡散修', tag: '流亡散修',
      text: '一名满身伤痕的散修在此漂泊，警惕地望着你。',
      tip: '交谈或赠丹方，或反目开战；高阶丹方可解锁更高品级丹药',
      options: [
        { label: '上前交谈', act: 'strangerTalk' },
        { label: '默默绕行', act: 'strangerPass' },
        { label: '主动出手夺宝', act: 'strangerRob' }
      ]
    },
    nest: {
      title: '奇遇 · 虚空兽巢残穴', tag: '虚空兽巢残穴',
      text: '一处已经废弃大半的虚空兽巢穴，还残留着淡淡的兽息。',
      tip: '兽骨、兽核皆为高阶铸器材料',
      options: [
        { label: '入内搜寻', act: 'nestSearch' },
        { label: '在洞口观望', act: 'nestWatch' },
        { label: '转身离开', act: 'leave' }
      ]
    },
    stream: {
      title: '奇遇 · 虚空静流', tag: '虚空静流',
      text: '这片区域虚空流速放缓，四周一片安宁。',
      tip: '打坐修行可增修为与灵魂力，并令本次远疆消耗降低',
      options: [
        { label: '就地打坐修行（耗灵蕴 10）', act: 'streamMeditate' },
        { label: '不停留，继续赶路', act: 'leave' }
      ]
    }
  }
  const d = defs[kind]
  farEv.scene = kind
  farEv.open = true
  farEv.title = d.title
  farEv.tag = d.tag
  farEv.text = d.text
  farEv.msg = d.tip
  farEv.options = d.options
  farEv.resultParts = []
  farEv.bad = false
  farEv.enemy = 0
  farEv.enemyName = ''
}

/** 远疆专属奇遇选项分发 */
function farChoose(i) {
  const o = farEv.options[i]
  if (!o) return
  let parts = []
  switch (o.act) {
    case 'leave':
      farShowResult({ tag: '虚空远疆', title: '继续前行', text: '你不愿久留，继续向虚空深处前行。' })
      return

    /* ---------- 奇遇1：虚空碎玉台 ---------- */
    case 'jadeMeditate': {
      if (cave.void.lingyun < 20) { farEv.msg = '虚空灵蕴不足（需 20），无法参悟。'; return }
      cave.void.lingyun -= 20
      if (Math.random() < 0.65) {
        const got = gainSoul(8, 14)
        parts = [{ text: '灵蕴 -20', bad: true }, { text: `灵魂力 +${got.power}` }, { text: `灵魂经验 +${got.exp}` }]
        if (Math.random() < 0.4) {
          parts.push(...applyFx({ daoJade: 1 }))
          parts.push({ text: '你拾取一块泛着微光的道纹玉屑。' })
        }
        persistCave()
        farShowResult({
          tag: '虚空碎玉台 · 参悟', title: '参悟道纹',
          text: '道纹流转，玄妙感悟涌入脑海。', parts
        })
      } else {
        const got = gainSoul(2, 4)
        parts = [{ text: '灵蕴 -20', bad: true }, { text: `微弱感悟 · 灵魂经验 +${got.exp}` }]
        persistCave()
        farShowResult({ tag: '虚空碎玉台 · 参悟', title: '参悟未成', text: '道纹玄奥难解，你只得一丝微弱感悟。', parts, bad: true })
      }
      return
    }
    case 'jadeLoot': {
      parts = applyFx({ stone: 8, zhouTong: 1 })
      persistCave()
      farShowResult({ tag: '虚空碎玉台 · 搜刮', title: '搜刮玉台', text: '你在玉台缝隙翻找，收获一些高阶矿石与古铜。', parts })
      return
    }

    /* ---------- 奇遇2：流亡散修 ---------- */
    case 'strangerTalk': {
      if (Math.random() < 0.55) {
        // 友好：赠高阶丹方 + 少量灵草
        const r = useDanfang()
        parts = [...applyFx({ herb: 3 }), { text: `高阶丹方 ×1 · ${r.grade}（丹道熟练度 +${r.added}）` }]
        persistCave()
        farShowResult({
          tag: '流亡散修 · 交谈', title: '以诚相交',
          text: '散修见你无意夺宝，心生感激，赠你一张高阶丹方后飘然而去。', parts,
          extra: '高阶丹方已录入炼丹系统 · 可解锁更高品级丹药'
        })
      } else {
        // 敌对：疑心夺宝，开战
        farBattle(rollFarEnemy(), { herb: 6, stone: 5, daoJade: 1 }, '散修疑心你要夺宝，率先发难。你被迫应战并将其击退。', null, 'xiushi', '流亡散修')
      }
      return
    }
    case 'strangerPass':
      farShowResult({ tag: '流亡散修 · 绕行', title: '默默绕行', text: '你与散修擦肩而过，各行其道，相安无事。' })
      return
    case 'strangerRob': {
      // 必定开战，奖励更丰厚
      farBattle(rollFarEnemy(), { herb: 10, stone: 9, daoJade: 2, zhouHeSui: 1 }, '你悍然出手，将散修击溃，夺其储物之物，收获颇丰。', null, 'xiushi', '流亡散修')
      return
    }

    /* ---------- 奇遇3：虚空兽巢残穴 ---------- */
    case 'nestSearch': {
      if (Math.random() < 0.32) {
        // 小概率：残存异兽，触发战斗
        farBattle(rollFarEnemy(), { beastCore: 1, beastBone: 3, herb: 4 }, '巢中残存的虚空异兽被你斩杀，兽骸之中藏有兽核。', null, 'yishou', '虚空异兽')
      } else {
        // 大概率：高阶灵草 + 兽骨
        parts = applyFx({ herb: 7, beastBone: 2 })
        persistCave()
        farShowResult({ tag: '兽巢残穴 · 搜寻', title: '入内搜寻', text: '巢穴废弃已久，你寻得高阶灵草与几根坚硬兽骨。', parts })
      }
      return
    }
    case 'nestWatch': {
      parts = applyFx({ herb: 2, stone: 2 })
      persistCave()
      farShowResult({ tag: '兽巢残穴 · 观望', title: '洞口观望', text: '你在洞口观望，拾得些许普通材料，未曾惊动巢中凶物。', parts })
      return
    }

    /* ---------- 奇遇4：虚空静流 ---------- */
    case 'streamMeditate': {
      if (cave.void.lingyun < 10) { farEv.msg = '虚空灵蕴不足（需 10），无法打坐。'; return }
      cave.void.lingyun -= 10
      const got = gainSoul(5, 10)
      addVoidExp(40)
      // 本次远疆消耗降低：直接返还部分灵蕴
      const refund = 15
      cave.void.lingyun = Math.min(VOID_MAX, cave.void.lingyun + refund)
      parts = [
        { text: '灵蕴 -10', bad: true },
        { text: '修为感悟 +40' },
        { text: `灵魂力 +${got.power}` },
        { text: `灵魂经验 +${got.exp}` },
        { text: `静流增益 · 灵蕴 +${refund}（本次消耗降低）` }
      ]
      persistCave()
      farShowResult({ tag: '虚空静流 · 打坐', title: '静心修行', text: '借虚空静流之势，你静心修行。', parts })
      return
    }
    default:
      break
  }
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
.bl-btn.engrave { border-color: rgba(201, 166, 255, 0.55); color: #d9c8ff; background: linear-gradient(100deg, rgba(201, 166, 255, 0.14), rgba(8, 9, 22, 0.4)); }
.bl-btn.engrave:hover:not(:disabled) { border-color: #c9a6ff; background: rgba(201, 166, 255, 0.24); }
.bl-btn.engrave:disabled { opacity: 0.35; cursor: not-allowed; }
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

/* ---------- 古舟遗藏 ---------- */
.ship-bag {
  margin-top: 10px;
  padding-top: 9px;
  border-top: 1px dashed rgba(184, 166, 255, 0.2);
}
.sb-head {
  display: flex; align-items: baseline; gap: 8px;
  font-size: 11px; font-weight: 600; letter-spacing: 0.6px; color: #e8c66b;
}
.sb-head span { font-size: 9px; font-weight: 400; color: rgba(233, 238, 251, 0.34); letter-spacing: 0.3px; }
.sb-grid {
  display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; margin-top: 7px;
}
.sb-item {
  display: flex; flex-direction: column; align-items: center; gap: 2px;
  padding: 6px 1px; border-radius: 8px;
  background: linear-gradient(160deg, rgba(232, 198, 107, 0.1), rgba(8, 9, 22, 0.5));
  border: 1px solid rgba(232, 198, 107, 0.24); transition: 0.2s;
}
.sb-item.none { opacity: 0.42; }
.sbi-ico { font-size: 13px; }
.sbi-name { font-size: 8px; letter-spacing: 0.2px; color: rgba(233, 238, 251, 0.62); text-align: center; }
.sbi-val { font-size: 12px; font-weight: 600; color: #f2d98a; }
.sb-chart {
  display: flex; flex-direction: column; gap: 3px; margin-top: 8px;
  font-size: 9px; letter-spacing: 0.3px; color: rgba(233, 238, 251, 0.4);
}
.sb-chart.on { color: #e8c66b; }
.sb-gf { color: #c9a6ff; font-size: 9px; line-height: 1.4; }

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

/* 古舟合成按钮（跨整行，紫金色） */
.work-btn.ship {
  grid-column: 1 / -1;
  border-color: rgba(201, 166, 255, 0.42);
  background: linear-gradient(160deg, rgba(201, 166, 255, 0.12), rgba(232, 198, 107, 0.08), rgba(8, 9, 22, 0.6));
}
.work-btn.ship:hover:not(:disabled) {
  border-color: rgba(232, 198, 107, 0.85);
  box-shadow: 0 0 18px rgba(201, 166, 255, 0.28);
}
.work-btn.ship .wb-cost { color: rgba(242, 217, 138, 0.82); }
.work-btn.ship .wb-gain { color: #c9a6ff; }

/* ---------- 虚空古舟弹窗 ---------- */
.ship-modal {
  border-color: rgba(232, 198, 107, 0.5) !important;
  background: linear-gradient(165deg, rgba(24, 20, 42, 0.98), rgba(8, 9, 22, 0.98)) !important;
  box-shadow: 0 0 40px rgba(232, 198, 107, 0.18), inset 0 0 30px rgba(201, 166, 255, 0.06);
}
.sm-kicker {
  margin: 0 0 4px; text-align: center;
  font-size: 10px; letter-spacing: 2px; color: rgba(232, 198, 107, 0.7);
}
.sm-tag {
  margin: 0 0 10px; text-align: center;
  font-size: 13px; font-weight: 600; letter-spacing: 1px; color: #e8c66b;
}
.sm-tag.bad { color: #ff8a8a; }
.sm-realm { margin: 0 0 8px; text-align: center; font-size: 11px; }
.sm-text {
  margin: 0 0 14px; font-size: 13px; line-height: 1.8;
  color: rgba(233, 238, 251, 0.86); text-align: justify;
}
.sm-parts {
  display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 0 0 12px;
}
.sm-part {
  padding: 4px 9px; border-radius: 12px; font-size: 11px;
  color: #e8c66b; background: rgba(232, 198, 107, 0.1);
  border: 1px solid rgba(232, 198, 107, 0.28);
}
.sm-part.bad { color: #ff9a9a; background: rgba(255, 90, 90, 0.1); border-color: rgba(255, 90, 90, 0.3); }
.sm-msg {
  margin: 10px 0 0; text-align: center; font-size: 10px;
  letter-spacing: 0.4px; color: rgba(201, 166, 255, 0.7);
}
.sm-tip {
  margin: 12px 0 0; text-align: center; font-size: 9px;
  letter-spacing: 0.3px; color: rgba(233, 238, 251, 0.3);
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

/* ---------- 两条域外路线入口 ---------- */
.route-tabs { display: flex; gap: 8px; margin: 8px 0 12px; }
.route-tab {
  flex: 1; display: flex; flex-direction: column; align-items: center; gap: 3px;
  padding: 10px 6px; border-radius: 10px; cursor: pointer; transition: 0.2s;
  border: 1px solid rgba(184, 166, 255, 0.25);
  background: rgba(184, 166, 255, 0.06); color: rgba(233, 238, 251, 0.7);
}
.route-tab:hover:not(.locked) { border-color: rgba(184, 166, 255, 0.6); transform: translateY(-1px); }
.route-tab.on {
  border-color: rgba(184, 166, 255, 0.85);
  background: linear-gradient(160deg, rgba(184, 166, 255, 0.18), rgba(8, 9, 22, 0.5));
  box-shadow: 0 0 16px rgba(184, 166, 255, 0.22);
}
.route-tab.far { border-color: rgba(232, 198, 107, 0.3); background: rgba(232, 198, 107, 0.05); }
.route-tab.far:hover:not(.locked) { border-color: rgba(232, 198, 107, 0.7); }
.route-tab.far.on {
  border-color: rgba(232, 198, 107, 0.9);
  background: linear-gradient(160deg, rgba(232, 198, 107, 0.2), rgba(8, 9, 22, 0.5));
  box-shadow: 0 0 16px rgba(232, 198, 107, 0.25);
}
.route-tab.locked { opacity: 0.5; cursor: not-allowed; }
.rt-ico { font-size: 18px; line-height: 1; }
.route-tab.far .rt-ico { color: #e8c66b; }
.rt-name { font-size: 13px; font-weight: 600; letter-spacing: 0.5px; }
.rt-sub { font-size: 9px; letter-spacing: 0.3px; color: rgba(233, 238, 251, 0.4); }
.far-desc { font-size: 12px; }
.far-locked { display: flex; flex-direction: column; }
.far-stats {
  display: flex; gap: 14px; flex-wrap: wrap; margin: 8px 0;
  font-size: 11px; letter-spacing: 0.4px; color: rgba(233, 238, 251, 0.55);
}
.far-stats b { color: #e8c66b; }
.far-stats .cd { color: #ff9a9a; }
.far-stats .ok { color: #8fe0c0; }
.roam-btn.far {
  border-color: rgba(232, 198, 107, 0.6);
  background: linear-gradient(100deg, rgba(232, 198, 107, 0.28), rgba(184, 166, 255, 0.16));
  color: #f6e4a8;
}
.roam-btn.far:hover:not(:disabled) { border-color: #e8c66b; box-shadow: 0 0 20px rgba(232, 198, 107, 0.35); }
.roam-btn.far:disabled { opacity: 0.55; cursor: not-allowed; }
.far-modal .sm-kicker { color: #e8c66b; }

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


/* 斗法面板（域外前行区展示） */
.duel-attr {
  display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px;
  margin: 0 0 10px; padding: 8px 11px; border-radius: 10px;
  font-size: 10px; color: rgba(233, 238, 251, 0.45);
  background: rgba(10, 12, 26, 0.55); border: 1px solid rgba(255, 255, 255, 0.06);
}
.duel-attr .da-title { font-size: 10px; letter-spacing: 2px; color: #6fe9ff; margin-right: 2px; }
.duel-attr b { color: #f2e6c8; font-size: 11px; }
.duel-attr .da-dim b { color: rgba(233, 238, 251, 0.5); }

/* ==================== 仙逆回合斗法 ==================== */
.duel-mask { z-index: 70; }
.duel-modal {
  width: min(560px, calc(100vw - 28px));
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  text-align: left;
  padding: 22px 20px 18px;
}
.du-head { display: flex; align-items: center; justify-content: space-between; }
.du-field {
  font-size: 12px; letter-spacing: 2px; color: #6fe9ff;
  border: 1px solid rgba(111, 233, 255, 0.4); border-radius: 999px; padding: 3px 12px;
  background: rgba(111, 233, 255, 0.08);
}
.du-round { font-size: 12px; letter-spacing: 1px; color: rgba(232, 198, 107, 0.85); }
.du-field-tip { margin: 6px 0 12px; font-size: 11px; color: rgba(233, 238, 251, 0.42); }

.du-side {
  border-radius: 12px; padding: 10px 12px; margin-bottom: 10px;
  background: rgba(10, 12, 26, 0.6); border: 1px solid rgba(255, 255, 255, 0.07);
}
.du-side.foe { border-color: rgba(255, 110, 110, 0.22); background: rgba(40, 12, 18, 0.42); }
.du-side.mine { border-color: rgba(111, 233, 255, 0.22); background: rgba(10, 26, 34, 0.42); }
.du-row { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.du-name { font-size: 14px; font-weight: 700; color: #f2e6c8; }
.du-realm { font-size: 11px; color: rgba(233, 238, 251, 0.5); }
.du-magic { font-style: normal; color: #ff8f5f; margin-left: 2px; }
.du-magic.off { color: rgba(255, 255, 255, 0.16); }

.du-bar {
  position: relative; height: 14px; margin: 8px 0 6px;
  border-radius: 7px; overflow: hidden; background: rgba(8, 9, 22, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.07);
}
.du-bar .fill { display: block; height: 100%; transition: width 0.28s ease; }
.du-bar .fill.foe { background: linear-gradient(90deg, #ff5b5b, #ff9b6b); }
.du-bar .fill.mine { background: linear-gradient(90deg, #35d1c0, #8affc4); }
.du-bar-txt {
  position: absolute; inset: 0; display: grid; place-items: center;
  font-size: 10px; letter-spacing: 0.5px; color: #fff; text-shadow: 0 1px 3px rgba(0, 0, 0, 0.85);
}

.du-energy { display: flex; align-items: center; gap: 4px; margin-bottom: 6px; }
.de-label { font-size: 10px; color: rgba(233, 238, 251, 0.42); margin-right: 2px; }
.du-pip {
  width: 7px; height: 12px; border-radius: 2px;
  background: rgba(255, 255, 255, 0.1); display: inline-block;
}
.du-pip.on { background: linear-gradient(180deg, #ffd98a, #e8a13f); box-shadow: 0 0 5px rgba(232, 176, 70, 0.6); }
.de-num { margin-left: 4px; font-size: 10px; color: #e8c66b; }

.du-sts { display: flex; flex-wrap: wrap; gap: 5px; }
.du-chip {
  font-style: normal; font-size: 10px; padding: 2px 7px; border-radius: 999px;
  color: rgba(233, 238, 251, 0.62); border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.04);
}
.du-chip.shield { color: #8fd8ff; border-color: rgba(143, 216, 255, 0.4); background: rgba(143, 216, 255, 0.09); }
.du-chip.dim { color: rgba(233, 238, 251, 0.34); }
.du-chip.dot, .du-chip.armor { color: #ff9b9b; border-color: rgba(255, 155, 155, 0.35); }
.du-chip.seal, .du-chip.bind { color: #d9a6ff; border-color: rgba(217, 166, 255, 0.35); }
.du-chip.confuse, .du-chip.slow { color: #ffd98a; border-color: rgba(255, 217, 138, 0.35); }
.du-chip.amp { color: #8affc4; border-color: rgba(138, 255, 196, 0.35); }

.du-log {
  height: 104px; overflow-y: auto; margin-bottom: 10px; padding: 8px 10px;
  border-radius: 10px; background: rgba(4, 5, 14, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.06);
  font-size: 11px; line-height: 1.65;
}
.du-log p { margin: 0; color: rgba(233, 238, 251, 0.66); }
.du-log p.good { color: #8affc4; }
.du-log p.bad { color: #ff9b9b; }
.du-log p.sys { color: rgba(232, 198, 107, 0.75); }

.du-attrs {
  display: flex; flex-wrap: wrap; gap: 8px 12px; margin-bottom: 10px;
  font-size: 10px; color: rgba(233, 238, 251, 0.45);
}
.du-attrs b { color: #f2e6c8; font-size: 11px; }
.du-attrs .dim b { color: rgba(233, 238, 251, 0.5); }

.du-skills { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-bottom: 8px; }
.du-skill {
  display: flex; flex-direction: column; gap: 3px; align-items: flex-start;
  padding: 9px 11px; border-radius: 10px; cursor: pointer;
  color: #f2e6c8; border: 1px solid rgba(232, 198, 107, 0.34);
  background: linear-gradient(140deg, rgba(52, 44, 22, 0.6), rgba(16, 16, 30, 0.7));
  transition: all 0.16s ease;
}
.du-skill:hover:not(:disabled) { border-color: rgba(255, 217, 138, 0.8); transform: translateY(-1px); }
.du-skill:disabled { opacity: 0.34; cursor: not-allowed; }
.ds-top { display: flex; align-items: center; gap: 5px; font-size: 13px; font-weight: 700; }
.ds-ico { font-style: normal; color: #e8c66b; }
.ds-meta { font-size: 9px; color: rgba(233, 238, 251, 0.42); }

.du-utils { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
.du-utils button {
  padding: 8px 4px; border-radius: 8px; cursor: pointer; font-size: 11px;
  color: #cfe3ff; border: 1px solid rgba(111, 233, 255, 0.26);
  background: rgba(20, 30, 46, 0.6); transition: all 0.16s ease;
}
.du-utils button:hover:not(:disabled) { border-color: rgba(111, 233, 255, 0.7); color: #fff; }
.du-utils button:disabled { opacity: 0.32; cursor: not-allowed; }
.du-utils button.flee { color: #ffb08a; border-color: rgba(255, 140, 90, 0.34); }

.du-sub {
  margin-top: 8px; padding: 8px; border-radius: 10px;
  background: rgba(6, 8, 18, 0.72); border: 1px solid rgba(255, 255, 255, 0.07);
  display: flex; flex-direction: column; gap: 6px;
}
.du-sub-tip { margin: 0 0 2px; font-size: 10px; color: rgba(233, 238, 251, 0.4); }
.du-sub-btn {
  display: flex; justify-content: space-between; align-items: center; gap: 10px;
  padding: 8px 10px; border-radius: 8px; cursor: pointer; font-size: 12px;
  color: #f2e6c8; border: 1px solid rgba(232, 198, 107, 0.22);
  background: rgba(28, 26, 44, 0.7); text-align: left;
}
.du-sub-btn:hover:not(:disabled) { border-color: rgba(232, 198, 107, 0.7); }
.du-sub-btn:disabled { opacity: 0.34; cursor: not-allowed; }
.ds-x { font-size: 10px; color: rgba(233, 238, 251, 0.42); }

.du-result {
  margin: 10px 0 12px; text-align: center; font-size: 13px; line-height: 1.7;
  color: #f2e6c8;
}
.du-result.win { color: #8affc4; }
.du-result.lose { color: #ff9b9b; }
</style>
