package com.bits.digital.queue.management.controller;

import com.bits.digital.queue.management.entity.User;
import com.bits.digital.queue.management.repository.UserRepository;
import com.bits.digital.queue.management.service.AuthService;
import com.bits.digital.queue.management.dto.ForgotPasswordRequest;
import com.bits.digital.queue.management.dto.ResetPasswordRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;
import java.time.Instant;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000")
public class AuthController {
    @Autowired
    private UserRepository userRepo;

    @Autowired
    private AuthService authService;

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    @PostMapping("/signup")
    public Map<String, Object> signup(@RequestBody User u) {
        System.out.println("============ SIGNUP CONTROLLER INVOKED ============");
        System.out.println("Received signup request for username: " + u.getUsername());
        System.out.println("Full Name: " + u.getFullname());
        System.out.println("Email: " + u.getEmail());
        System.out.println("Role: " + u.getRole());
        System.out.println("Branch ID: " + u.getBranchId());
        
        // Check if user already exists
        System.out.println("Checking if username already exists: " + u.getUsername());
        if (userRepo.findByUsername(u.getUsername()).isPresent()) {
            System.out.println("ERROR: Username already exists: " + u.getUsername());
            throw new RuntimeException("Username already exists");
        }
        System.out.println("Username is unique, proceeding with signup");
        
        System.out.println("Encoding password with BCrypt");
        u.setPassword(encoder.encode(u.getPassword()));
        System.out.println("Password encoded successfully");
        
        System.out.println("Saving user to database");
        User savedUser = userRepo.save(u);
        System.out.println("User saved successfully with ID: " + savedUser.getId());
        
        Map<String, Object> response = new HashMap<>();
        response.put("id", savedUser.getId());
        response.put("username", savedUser.getUsername());
        response.put("fullname", savedUser.getFullname());
        response.put("email", savedUser.getEmail());
        response.put("role", savedUser.getRole());
        response.put("branchId", savedUser.getBranchId());
        response.put("message", "Account created successfully");
        
        System.out.println("Signup completed successfully for user: " + savedUser.getUsername());
        System.out.println("Response: " + response);
        System.out.println("================================================");
        
        return response;
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String,String> m) {
        System.out.println("============ LOGIN CONTROLLER INVOKED ============");
        String username = m.get("username");
        String password = m.get("password");
        System.out.println("Login attempt for user: " + username);
        System.out.println("Password provided (length): " + (password != null ? password.length() : "null"));
        
        System.out.println("Querying database for user: " + username);
        User user = userRepo.findByUsername(username)
                .orElseThrow(() -> {
                    System.out.println("ERROR: User not found: " + username);
                    return new RuntimeException("Invalid credentials");
                });
        System.out.println("User found in database: " + user.getUsername());
        System.out.println("User ID: " + user.getId());
        System.out.println("User Role: " + user.getRole());
        System.out.println("User Branch ID: " + user.getBranchId());
        
        System.out.println("Validating password with BCrypt");
        if (!encoder.matches(password, user.getPassword())) {
            System.out.println("ERROR: Password validation failed for user: " + username);
            throw new RuntimeException("Invalid credentials");
        }
        System.out.println("Password validation successful");
        
        System.out.println("Updating last login timestamp");
        user.setLastLogin(java.time.Instant.now());
        userRepo.save(user);
        
        System.out.println("Generating JWT token for user: " + username);
        String token = authService.generateToken(user);
        System.out.println("JWT token generated successfully");
        System.out.println("Token length: " + token.length());
        
        Map<String, Object> response = new HashMap<>();
        response.put("id", user.getId());
        response.put("username", user.getUsername());
        response.put("fullname", user.getFullname());
        response.put("email", user.getEmail());
        response.put("role", user.getRole());
        response.put("branchId", user.getBranchId());
        response.put("token", token);
        
        System.out.println("Login successful for user: " + username);
        System.out.println("Response: " + response);
        System.out.println("================================================");
        
        return response;
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, Object>> forgotPassword(@RequestBody ForgotPasswordRequest request) {
        try {
            System.out.println("============ FORGOT PASSWORD INVOKED ============");
            String email = request.getEmail();
            System.out.println("Forgot password request for email: " + email);
            
            if (email == null || email.trim().isEmpty()) {
                System.out.println("ERROR: Email is empty");
                Map<String, Object> error = new HashMap<>();
                error.put("success", false);
                error.put("message", "Email is required");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
            }
            
            User user = userRepo.findByEmail(email)
                    .orElseThrow(() -> {
                        System.out.println("ERROR: User not found with email: " + email);
                        return new RuntimeException("User not found");
                    });
            
            System.out.println("User found: " + user.getUsername());
            
            // Generate reset token
            String resetToken = UUID.randomUUID().toString();
            Instant expiryTime = Instant.now().plusSeconds(3600); // 1 hour expiry
            
            user.setResetToken(resetToken);
            user.setResetTokenExpiry(expiryTime);
            userRepo.save(user);
            
            System.out.println("Reset token generated and saved for user: " + user.getUsername());
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Password reset link sent to your email");
            response.put("resetToken", resetToken); // In real app, send via email
            response.put("userId", user.getId());
            
            System.out.println("Forgot password response: " + response);
            System.out.println("================================================");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.out.println("ERROR in forgotPassword: " + e.getMessage());
            e.printStackTrace();
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, Object>> resetPassword(@RequestBody ResetPasswordRequest request) {
        try {
            System.out.println("============ RESET PASSWORD INVOKED ============");
            String resetToken = request.getResetToken();
            String newPassword = request.getNewPassword();
            String confirmPassword = request.getConfirmPassword();
            
            System.out.println("Reset password request with token: " + (resetToken != null ? resetToken.substring(0, 10) + "..." : "null"));
            
            // Validate passwords match
            if (!newPassword.equals(confirmPassword)) {
                System.out.println("ERROR: Passwords do not match");
                Map<String, Object> error = new HashMap<>();
                error.put("success", false);
                error.put("message", "Passwords do not match");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
            }
            
            // Find user by reset token
            User user = userRepo.findByResetToken(resetToken)
                    .orElseThrow(() -> {
                        System.out.println("ERROR: Invalid reset token");
                        return new RuntimeException("Invalid reset token");
                    });
            
            System.out.println("User found for reset: " + user.getUsername());
            
            // Check token expiry
            if (user.getResetTokenExpiry() == null || Instant.now().isAfter(user.getResetTokenExpiry())) {
                System.out.println("ERROR: Reset token has expired for user: " + user.getUsername());
                Map<String, Object> error = new HashMap<>();
                error.put("success", false);
                error.put("message", "Reset token has expired");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
            }
            
            System.out.println("Token is valid, updating password for user: " + user.getUsername());
            
            // Update password
            user.setPassword(encoder.encode(newPassword));
            user.setResetToken(null); // Clear reset token
            user.setResetTokenExpiry(null);
            userRepo.save(user);
            
            System.out.println("Password updated successfully for user: " + user.getUsername());
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Password reset successfully");
            
            System.out.println("Reset password response: " + response);
            System.out.println("================================================");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.out.println("ERROR in resetPassword: " + e.getMessage());
            e.printStackTrace();
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
}