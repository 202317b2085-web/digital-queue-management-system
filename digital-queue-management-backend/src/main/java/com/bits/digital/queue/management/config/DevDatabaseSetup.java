package com.bits.digital.queue.management.config;

import org.flywaydb.core.Flyway;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

import javax.sql.DataSource;

@Configuration
public class DevDatabaseSetup {

    @Bean
    public CommandLineRunner resetAndMigrate(DataSource dataSource) {
        return args -> {
            // Disabled: This bean was causing destructive drops on startup.
            // The Flyway migration is already handled by Spring Boot auto-configuration.
            // Tables are now preserved; migrations run only if not already applied.
            System.out.println("DevDatabaseSetup: skipping reset (schema preserved)");
        };
    }
}
