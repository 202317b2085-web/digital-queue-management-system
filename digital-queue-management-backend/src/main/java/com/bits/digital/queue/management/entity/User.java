package com.bits.digital.queue.management.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import java.time.Instant;

@Entity
@Table(name="USERS")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name="USERNAME", unique=true, nullable=false)
    private String username;
    @Column(name="PASSWORD", nullable=false)
    private String password; // store hashed
    @Column(name="FULLNAME")
    private String fullname;
    @Column(name="EMAIL")
    private String email;
    @Column(name="ROLE")
    private String role; // "CUSTOMER", "EMPLOYEE", "ADMIN"
    @Column(name="BRANCH_ID")
    private Long branchId;
    @Column(name="ASSIGNED_COUNTER")
    private Integer assignedCounter; // counter number (1, 2, 3, etc.) - only for EMPLOYEE role
    @Column(name="CREATED_AT")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss'Z'", timezone = "UTC")
    private Instant createdAt;
    @Column(name="LAST_LOGIN")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss'Z'", timezone = "UTC")
    private Instant lastLogin;
    
    @Column(name="RESET_TOKEN")
    private String resetToken; // Token for password reset
    
    @Column(name="RESET_TOKEN_EXPIRY")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss'Z'", timezone = "UTC")
    private Instant resetTokenExpiry; // Expiry time for reset token
    
    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }
}