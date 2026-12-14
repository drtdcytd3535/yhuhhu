-- ============================================================
-- 仙逆 · 探险存档一键恢复  道号：wanglin
-- 备份时间：2026-12-14 10:52
-- 用法：双击同目录的 [一键恢复探险存档.bat]
-- 说明：只覆盖 void_json（探险数据），不动修为/灵石/藏书阁
-- ============================================================
UPDATE t_cave
SET void_json = '{"lingyun":8560,"herb":11,"stone":23,"oreTie":0,"oreTieJing":0,"oreXuanJing":0,"oreTianWai":0,"yujianSui":0,"benyuanSui":36,"tatianSui":0,"danExp":0,"forgeExp":3,"bagPills":[],"bagWeapons":[{"id":"初一_high_common_L0","name":"初一","from":"剑来・陈平安","tier":"high","quality":"common","level":0,"power":232,"count":1,"equipped":false},{"id":"霸王绝刀_high_fine_L0","name":"霸王绝刀","from":"一世之尊・孟奇","tier":"high","quality":"fine","level":0,"power":420,"count":1,"equipped":false},{"id":"万物母气鼎_high_fine_L0","name":"万物母气鼎","from":"遮天・叶凡","tier":"high","quality":"fine","level":0,"power":396,"count":1,"equipped":false}],"equippedWeaponId":"","yihuo":[8],"soulRealm":1,"soulPower":120,"soulExp":346,"soulHurtUntil":1797217030872,"soulMats":{"matYuling":0,"matDanling":2,"matFamen":0,"matHunying":1,"matYanghun":2,"matPutixin":1,"matDixin":0,"matBenyuan":3,"matTianmu":0},"daoxin":599,"zhanli":198,"killActions":2,"daoActions":39,"lastVisit":1797216574068}'
WHERE username = 'wanglin';
SELECT '探险存档已恢复到 2026-12-14 10:52 的备份' AS result;
