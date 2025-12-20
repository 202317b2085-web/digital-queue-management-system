package com.bits.digital.queue.management.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class TableValidator implements CommandLineRunner {

    private final JdbcTemplate jdbc;

    public TableValidator(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public void run(String... args) throws Exception {
        checkTable("BRANCHES");
        checkTable("USERS");
        checkTable("TOKENS");
        checkTable("SERVICES");
        // add other tables you created
    }

    private void checkTable(String tableName) {
        try {
            Integer count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM " + tableName,
                Integer.class
            );
            System.out.printf("Table %s exists, rows=%d%n", tableName, count);
        } catch (Exception ex) {
            System.out.printf("Table %s NOT found or not accessible: %s%n", tableName, ex.getMessage());
        }
    }
}