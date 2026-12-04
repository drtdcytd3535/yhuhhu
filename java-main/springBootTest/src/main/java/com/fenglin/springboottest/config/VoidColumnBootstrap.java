package com.fenglin.springboottest.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * t_cave 域外虚空漫游列迁移（幂等）。
 *
 * 背景：老库里 t_cave 已经存在，schema.sql 的 CREATE TABLE IF NOT EXISTS 不会补列，
 * 故启动时按 information_schema 判断缺列再 ALTER，保证新旧库都能用。
 *
 * void_json：域外虚空漫游专属数据（虚空灵蕴 / 虚空灵草 / 星陨矿石 / 玉简碎片 /
 * 本源碎片 / 踏天道痕碎片 / 道心 / 战力 / 杀伐守心计数 等），
 * 结构由前端玩法演进决定，后端只存取不解释。
 */
@Component
@Order(7)
public class VoidColumnBootstrap implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(VoidColumnBootstrap.class);

    private final JdbcTemplate jdbc;

    public VoidColumnBootstrap(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public void run(ApplicationArguments args) {
        try {
            Integer n = jdbc.queryForObject(
                    "SELECT COUNT(*) FROM information_schema.COLUMNS "
                            + "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 't_cave' AND COLUMN_NAME = 'void_json'",
                    Integer.class);
            if (n == null || n == 0) {
                jdbc.execute("ALTER TABLE t_cave ADD COLUMN `void_json` LONGTEXT NULL "
                        + "COMMENT '域外虚空漫游数据（JSON，前端解释）'");
                log.info("[虚空] 已补列 t_cave.void_json");
            }
            log.info("[虚空] t_cave 虚空漫游列已就绪");
        } catch (Exception e) {
            log.warn("[虚空] void_json 列迁移失败：{}", e.getMessage());
        }
    }
}
