package com.fenglin.springboottest.dto;

import com.fasterxml.jackson.annotation.JsonAlias;

import java.util.List;
import java.util.Map;

/**
 * 洞府存档传输对象（请求 / 响应共用）
 *
 * savedAt：客户端最后一次修改的毫秒时间戳，服务端据此判断谁的数据更新
 * equips：已购装备 id 列表；equipped：当前佩戴的装备 id（空串为未佩戴）
 */
public record CaveState(
        String username,
        Long exp,
        Long stones,
        List<Map<String, Object>> favs,
        List<Map<String, Object>> history,
        List<String> equips,
        String equipped,
        String signDate,
        String trainDate,
        Integer trainExp,
        /** 探险（域外虚空漫游）存档；兼容旧前端提交的 void 键名 */
        @JsonAlias("void") Map<String, Object> voidData,
        Long savedAt
) {
}
