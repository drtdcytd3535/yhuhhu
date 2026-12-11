<template>
  <section class="sellpanel">
    <!-- ================= 灵石条 ================= -->
    <div class="sp-wallet">
      <span class="spw-label">囊中灵石</span>
      <span class="spw-num">◈ {{ cave.stones }}</span>
      <span v-if="mode === 'pill'" class="spw-note">丹药可服用增益，亦可出售换灵石</span>
      <span v-else-if="mode === 'weapon'" class="spw-note">武器可装备提升战力，卸下后方可出售</span>
      <span v-else class="spw-note">灵石可购灵草矿石、养魂灵材，亦可静修养魂</span>
    </div>

    <!-- ================= 出售丹药 ================= -->
    <template v-if="mode === 'pill'">
      <div v-if="!cave.void.bagPills.length" class="sp-empty">囊中无丹 · 去「探险 · 丹炉」炼制可得</div>
      <div v-else class="sp-grid">
        <article
          v-for="p in cave.void.bagPills"
          :key="p.id"
          class="sp-card"
          :class="'q-' + p.quality"
        >
          <div class="spc-head">
            <span class="spc-grade">{{ p.grade }}</span>
            <span class="spc-quality" :style="{ color: qualityInfo(p.quality).color, borderColor: qualityInfo(p.quality).color }">
              {{ qualityInfo(p.quality).name }}
            </span>
          </div>
          <h3 class="spc-name">{{ p.name }}</h3>
          <p class="spc-meta">持有 ×{{ p.count }}</p>
          <div class="spc-foot">
            <span class="spc-price">◈ {{ pillSellPrice(p.gradeIdx, p.quality) }}</span>
            <div class="spc-acts">
              <button class="spc-btn use" @click="onUsePill(p)">服用</button>
              <button class="spc-btn sell" @click="onSellPill(p)">出售</button>
            </div>
          </div>
        </article>
      </div>
    </template>

    <!-- ================= 出售武器 ================= -->
    <template v-else-if="mode === 'weapon'">
      <div v-if="!cave.void.bagWeapons.length" class="sp-empty">囊中无兵器 · 去「探险 · 锻台」铸器可得</div>
      <div v-else class="sp-grid">
        <article
          v-for="w in cave.void.bagWeapons"
          :key="w.id"
          class="sp-card"
          :class="'q-' + w.quality"
        >
          <div class="spc-head">
            <span class="spc-grade" :class="{ legendary: isEvolved(w) }">{{ isEvolved(w) ? '传世至宝' : isGodWeapon(w) ? '神兵' : weaponTierInfo(w.tier).name }}</span>
            <span class="spc-quality" :style="{ color: qualityInfo(w.quality).color, borderColor: qualityInfo(w.quality).color }">
              {{ qualityInfo(w.quality).name }}
            </span>
          </div>
          <h3 class="spc-name">
            {{ w.name }}
            <em v-if="isGodWeapon(w)" class="spc-lv" :class="{ peak: w.level >= WEAPON_MAX_LEVEL }">{{ w.level >= WEAPON_MAX_LEVEL ? '巅峰' : w.level + '级' }}</em>
            <em v-if="isEvolved(w)" class="spc-lv evolved">万火</em>
          </h3>
          <p class="spc-meta">{{ w.from ? w.from + ' · ' : '' }}战力 +{{ weaponPower(w) }} · 持有 ×{{ w.count }}</p>
          <div class="spc-foot">
            <span class="spc-price">◈ {{ weaponSellPrice(w) }}</span>
            <div class="spc-acts">
              <button
                v-if="!w.equipped"
                class="spc-btn use"
                @click="onEquip(w)"
              >装备</button>
              <button
                v-else
                class="spc-btn unequip"
                @click="onUnequip"
              >卸下</button>
              <button
                class="spc-btn sell"
                :class="{ locked: w.equipped }"
                @click="onSellWeapon(w)"
              >{{ w.equipped ? '需卸下' : '出售' }}</button>
            </div>
          </div>
        </article>
      </div>
    </template>

    <!-- ================= 材料铺 ================= -->
    <template v-else>
      <!-- 灵石静修 -->
      <div class="sp-meditate">
        <div class="spm-info">
          <span class="spm-name">灵石静修</span>
          <span class="spm-note">静心敛神，滋养识海，魂力缓缓增长</span>
        </div>
        <button class="spm-btn" @click="onMeditate">◈ {{ STONE_MEDITATE_COST }} · 养魂</button>
      </div>

      <div class="sp-grid store-grid">
        <article
          v-for="m in STORE_MATERIALS"
          :key="m.key"
          class="sp-card store-card"
        >
          <div class="spc-head">
            <span class="spc-grade">{{ m.ico }} {{ m.name }}</span>
          </div>
          <p class="spc-meta store-note">{{ m.note }}</p>
          <div class="spc-foot">
            <span class="spc-price">◈ {{ m.price }}</span>
            <div class="spc-acts">
              <button class="spc-btn buy" @click="onBuy(m)">购入</button>
            </div>
          </div>
        </article>
      </div>
    </template>

    <!-- ================= 稀有物品出售确认弹窗 ================= -->
    <transition name="spfade">
      <div v-if="confirm.show" class="sp-mask" @click.self="closeConfirm">
        <div class="sp-dialog">
          <p class="spd-title">【此物过于珍贵，是否确认出售？】</p>
          <p class="spd-text">{{ confirm.preview }}</p>
          <p class="spd-warn">售出后物品消失，不可找回。</p>
          <div class="spd-acts">
            <button class="spd-btn cancel" @click="closeConfirm">再想想</button>
            <button class="spd-btn ok" @click="doConfirm">确认出售</button>
          </div>
        </div>
      </div>
    </transition>
  </section>
</template>

<script setup>
import { reactive } from 'vue'
import {
  cave,
  QUALITIES,
  WEAPON_TIERS,
  WEAPON_MAX_LEVEL,
  STORE_MATERIALS,
  RARE_SELL_THRESHOLD,
  STONE_MEDITATE_COST,
  qualityInfo,
  weaponTierInfo,
  isGodWeapon,
  isEvolved,
  weaponPower,
  pillSellPrice,
  weaponSellPrice,
  sellPill,
  sellWeapon,
  usePill,
  equipWeapon,
  unequipWeapon,
  buyMaterial,
  meditateWithStones
} from '../composables/useCave.js'

const props = defineProps({
  /** pill 出售丹药 / weapon 出售武器 / store 材料铺 */
  mode: { type: String, default: 'pill' }
})
const emit = defineEmits(['toast'])

function toast(msg) { emit('toast', msg) }

/* ---------- 确认弹窗 ---------- */
const confirm = reactive({ show: false, preview: '', action: null })
function askConfirm(preview, action) {
  confirm.preview = preview
  confirm.action = action
  confirm.show = true
}
function closeConfirm() { confirm.show = false; confirm.action = null }
function doConfirm() {
  const act = confirm.action
  closeConfirm()
  if (typeof act === 'function') act()
}

/** 统一出售：先算售价判稀有，稀有弹确认后执行 */
function sellWithCheck(preview, price, action) {
  if (price >= RARE_SELL_THRESHOLD) {
    askConfirm(preview, action)
  } else {
    action()
  }
}

/* ---------- 丹药 ---------- */
function onUsePill(p) {
  const r = usePill(p.id)
  toast(r.msg)
}
function onSellPill(p) {
  const price = pillSellPrice(p.gradeIdx, p.quality)
  const preview = `${p.grade}${p.name}（${qualityInfo(p.quality).name}）· 售价 ◈ ${price}`
  sellWithCheck(preview, price, () => {
    const r = sellPill(p.id)
    toast(r.msg)
  })
}

/* ---------- 武器 ---------- */
function onEquip(w) { toast(equipWeapon(w.id).msg) }
function onUnequip() { toast(unequipWeapon().msg) }
function onSellWeapon(w) {
  if (w.equipped) {
    toast('此物已装备，请先卸下再出售')
    return
  }
  const price = weaponSellPrice(w)
  const lv = isEvolved(w) ? '' : isGodWeapon(w) ? ` · ${w.level}级` : ''
  const grade = isEvolved(w) ? '传世至宝' : isGodWeapon(w) ? '神兵' : weaponTierInfo(w.tier).name
  const preview = `${grade}「${w.name}」${lv}（${qualityInfo(w.quality).name}）· 售价 ◈ ${price}`
  sellWithCheck(preview, price, () => {
    const r = sellWeapon(w.id)
    toast(r.msg)
  })
}

/* ---------- 材料铺 ---------- */
function onBuy(m) { toast(buyMaterial(m.key, 1).msg) }
function onMeditate() { toast(meditateWithStones().msg) }
</script>

<style scoped>
.sellpanel {
  width: 100%;
}

/* ---------- 灵石条 ---------- */
.sp-wallet {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 18px;
  margin-bottom: 20px;
  border: 1px solid var(--mist);
  border-radius: 12px;
  background: rgba(14, 16, 38, 0.6);
  font-size: 14px;
}
.spw-label { color: #93a0c4; letter-spacing: 2px; }
.spw-num {
  font-size: 20px;
  color: var(--cyan);
  text-shadow: 0 0 12px rgba(111, 233, 255, 0.45);
}
.spw-note { margin-left: auto; font-size: 12px; color: #7d89ad; }

/* ---------- 网格 ---------- */
.sp-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
}
.sp-empty {
  padding: 48px 0;
  text-align: center;
  font-size: 14px;
  letter-spacing: 2px;
  color: #6f7a9c;
}

/* ---------- 卡片 ---------- */
.sp-card {
  position: relative;
  padding: 16px 18px 14px;
  border: 1px solid var(--mist);
  border-left: 3px solid #b6c0d8;
  border-radius: 12px;
  background: linear-gradient(160deg, rgba(24, 20, 56, 0.72), rgba(9, 10, 26, 0.85));
  transition: border-color 0.22s, transform 0.22s;
}
.sp-card:hover { transform: translateY(-3px); }
.sp-card.q-common { border-left-color: #b6c0d8; }
.sp-card.q-good { border-left-color: #7fe0a6; }
.sp-card.q-fine { border-left-color: #6fb8ff; }
.sp-card.q-best { border-left-color: #ffcf6b; }

.spc-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.spc-grade {
  font-size: 12px;
  letter-spacing: 2px;
  color: #f2e6c8;
  font-family: var(--font-display);
}
.spc-quality {
  padding: 2px 9px;
  border: 1px solid;
  border-radius: 999px;
  font-size: 11px;
  letter-spacing: 1px;
}
.spc-name {
  margin-top: 8px;
  font-family: var(--font-display);
  font-size: 19px;
  letter-spacing: 2px;
  color: #e8d9b0;
  font-weight: 400;
}
.spc-lv {
  display: inline-block;
  margin-left: 6px;
  padding: 1px 7px;
  border: 1px solid rgba(111, 233, 255, 0.45);
  border-radius: 999px;
  font-family: inherit;
  font-size: 10px;
  font-style: normal;
  letter-spacing: 0.5px;
  color: #6fe9ff;
  vertical-align: middle;
}
.spc-lv.peak { border-color: rgba(232, 198, 107, 0.7); color: var(--gold); }
.spc-lv.evolved { border-color: rgba(255, 140, 90, 0.75); color: #ffb08a; background: rgba(255, 120, 60, 0.12); }
.spc-grade.legendary { color: #ffb08a; text-shadow: 0 0 10px rgba(255, 120, 60, 0.45); }
.spc-meta { margin-top: 6px; font-size: 12px; color: #8f9bc0; }

.spc-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 14px;
  padding-top: 10px;
  border-top: 1px dashed rgba(160, 190, 230, 0.16);
}
.spc-price { color: var(--cyan); font-size: 15px; }
.spc-acts { display: flex; gap: 8px; }
.spc-btn {
  padding: 5px 14px;
  border: 1px solid var(--mist);
  border-radius: 999px;
  background: transparent;
  color: #cfd8f2;
  font-family: inherit;
  font-size: 12px;
  letter-spacing: 1px;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s, background 0.2s;
}
.spc-btn.use:hover, .spc-btn.buy:hover { border-color: var(--cyan); color: var(--cyan); background: rgba(111, 233, 255, 0.1); }
.spc-btn.sell:hover { border-color: var(--gold); color: var(--gold); background: rgba(232, 198, 107, 0.1); }
.spc-btn.unequip { border-color: rgba(224, 140, 140, 0.5); color: #e0a0a0; }
.spc-btn.unequip:hover { border-color: #e08c8c; color: #e08c8c; }
.spc-btn.locked { opacity: 0.4; cursor: not-allowed; }

/* ---------- 材料铺 ---------- */
.sp-meditate {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 20px;
  margin-bottom: 20px;
  border: 1px solid rgba(201, 166, 255, 0.35);
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(120, 80, 200, 0.16), rgba(9, 10, 26, 0.7));
}
.spm-info { display: flex; flex-direction: column; gap: 4px; }
.spm-name { font-family: var(--font-display); font-size: 17px; color: #c9a6ff; letter-spacing: 2px; }
.spm-note { font-size: 12px; color: #9b8fc4; }
.spm-btn {
  margin-left: auto;
  padding: 8px 20px;
  border: 1px solid rgba(201, 166, 255, 0.6);
  border-radius: 999px;
  background: rgba(201, 166, 255, 0.12);
  color: #c9a6ff;
  font-family: inherit;
  font-size: 13px;
  letter-spacing: 1px;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}
.spm-btn:hover { background: rgba(201, 166, 255, 0.28); }
.store-note { min-height: 16px; }

/* ---------- 确认弹窗 ---------- */
.sp-mask {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: grid;
  place-items: center;
  background: rgba(4, 6, 18, 0.72);
  backdrop-filter: blur(3px);
}
.sp-dialog {
  width: min(420px, 88vw);
  padding: 28px 30px 24px;
  border: 1px solid rgba(232, 198, 107, 0.5);
  border-radius: 16px;
  background: linear-gradient(160deg, rgba(32, 26, 64, 0.98), rgba(10, 11, 28, 0.98));
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6);
  text-align: center;
}
.spd-title {
  font-family: var(--font-display);
  font-size: 18px;
  letter-spacing: 2px;
  color: var(--gold);
}
.spd-text { margin-top: 16px; font-size: 14px; line-height: 1.7; color: #d8dfef; }
.spd-warn { margin-top: 8px; font-size: 12px; color: #e0a0a0; }
.spd-acts {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 24px;
}
.spd-btn {
  padding: 9px 26px;
  border: 1px solid var(--mist);
  border-radius: 999px;
  background: transparent;
  color: #cfd8f2;
  font-family: inherit;
  font-size: 14px;
  letter-spacing: 2px;
  cursor: pointer;
  transition: border-color 0.2s, color 0.2s, background 0.2s;
}
.spd-btn.cancel:hover { border-color: #9aa6c8; color: #fff; }
.spd-btn.ok { border-color: rgba(232, 198, 107, 0.7); color: var(--gold); background: rgba(232, 198, 107, 0.12); }
.spd-btn.ok:hover { background: rgba(232, 198, 107, 0.26); }

.spfade-enter-active, .spfade-leave-active { transition: opacity 0.2s; }
.spfade-enter-from, .spfade-leave-to { opacity: 0; }
</style>
