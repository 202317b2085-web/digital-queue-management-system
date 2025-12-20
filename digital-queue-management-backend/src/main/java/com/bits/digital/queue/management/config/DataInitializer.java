package com.bits.digital.queue.management.config;

import com.bits.digital.queue.management.entity.Branch;
import com.bits.digital.queue.management.entity.ServiceEntity;
import com.bits.digital.queue.management.entity.User;
import com.bits.digital.queue.management.repository.BranchRepository;
import com.bits.digital.queue.management.repository.ServiceRepository;
import com.bits.digital.queue.management.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean(name = "dataInitializerRunner")
    public CommandLineRunner initializeData(BranchRepository branchRepository, ServiceRepository serviceRepository, UserRepository userRepository, PasswordEncoder passwordEncoder, JdbcTemplate jdbcTemplate) {
        return args -> {
            // Check that required tables exist before attempting repository operations
            try {
                jdbcTemplate.queryForObject("SELECT 1 FROM BRANCHES", Integer.class);
            } catch (Exception ex) {
                System.out.println("Required tables not present yet; skipping data initialization: " + ex.getMessage());
                return; // skip initialization to avoid startup failure
            }

            // Create branches if they don't exist
            if (branchRepository.count() == 0) {
                Branch branch1 = new Branch();
                branch1.setName("Main Branch");
                branch1.setAddress("123 Main St, Downtown");
                branch1.setCapacity(100);
                branchRepository.save(branch1);

                Branch branch2 = new Branch();
                branch2.setName("North Branch");
                branch2.setAddress("456 North Ave, Uptown");
                branch2.setCapacity(80);
                branchRepository.save(branch2);

                Branch branch3 = new Branch();
                branch3.setName("South Branch");
                branch3.setAddress("789 South Blvd, Southside");
                branch3.setCapacity(60);
                branchRepository.save(branch3);

                System.out.println("Branches initialized: Main Branch, North Branch, South Branch");
            }

            // Create services if they don't exist
            if (serviceRepository.count() == 0) {
                // Frontend service codes
                ServiceEntity service1 = new ServiceEntity();
                service1.setCode("DEPOSIT");
                service1.setName("Deposit");
                service1.setDescription("Deposit funds into account");
                serviceRepository.save(service1);

                ServiceEntity service2 = new ServiceEntity();
                service2.setCode("WITHDRAWAL");
                service2.setName("Withdrawal");
                service2.setDescription("Withdraw funds from account");
                serviceRepository.save(service2);

                ServiceEntity service3 = new ServiceEntity();
                service3.setCode("SAVINGS");
                service3.setName("Savings");
                service3.setDescription("Savings account service");
                serviceRepository.save(service3);

                ServiceEntity service4 = new ServiceEntity();
                service4.setCode("BALANCE");
                service4.setName("Balance Enquiry");
                service4.setDescription("Check account balance");
                serviceRepository.save(service4);

                // Additional service codes for flexibility
                ServiceEntity service5 = new ServiceEntity();
                service5.setCode("GEN");
                service5.setName("General Inquiry");
                service5.setDescription("General inquiries and information");
                serviceRepository.save(service5);

                ServiceEntity service6 = new ServiceEntity();
                service6.setCode("PAY");
                service6.setName("Payment");
                service6.setDescription("Payment processing and billing");
                serviceRepository.save(service6);

                ServiceEntity service7 = new ServiceEntity();
                service7.setCode("SUP");
                service7.setName("Support");
                service7.setDescription("Customer support and complaints");
                serviceRepository.save(service7);

                System.out.println("Services initialized: DEPOSIT, WITHDRAWAL, SAVINGS, BALANCE, GEN, PAY, SUP");
            }

            // Create test users if they don't exist
            if (userRepository.count() == 0) {
                // Admin user
                User admin = new User();
                admin.setUsername("admin");
                admin.setPassword(passwordEncoder.encode("admin123"));
                admin.setFullname("Admin User");
                admin.setEmail("admin@dqms.com");
                admin.setRole("ADMIN");
                admin.setBranchId(1L);
                userRepository.save(admin);

                // Employee user
                User employee = new User();
                employee.setUsername("employee");
                employee.setPassword(passwordEncoder.encode("emp123"));
                employee.setFullname("Employee User");
                employee.setEmail("employee@dqms.com");
                employee.setRole("EMPLOYEE");
                employee.setBranchId(1L);
                userRepository.save(employee);

                // Customer user
                User customer = new User();
                customer.setUsername("customer");
                customer.setPassword(passwordEncoder.encode("cust123"));
                customer.setFullname("Customer User");
                customer.setEmail("customer@dqms.com");
                customer.setRole("CUSTOMER");
                customer.setBranchId(1L);
                userRepository.save(customer);
            }
        };
    }
}
