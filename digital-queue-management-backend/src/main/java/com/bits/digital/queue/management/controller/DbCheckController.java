package com.bits.digital.queue.management.controller;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/db")
@CrossOrigin(origins = "http://localhost:3000")
public class DbCheckController {

    private final JdbcTemplate jdbc;

    public DbCheckController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping("/tables")
    public Map<String, Object> checkTables() {
        String[] tables = {"BRANCHES", "USERS", "TOKENS", "SERVICES"};
        Map<String, Object> result = new HashMap<>();
        for (String t : tables) {
            try {
                Integer cnt = jdbc.queryForObject("SELECT COUNT(*) FROM " + t, Integer.class);
                result.put(t, Map.of("exists", true, "count", cnt));
            } catch (Exception ex) {
                result.put(t, Map.of("exists", false, "error", ex.getMessage()));
            }
        }
        return result;
    }
}