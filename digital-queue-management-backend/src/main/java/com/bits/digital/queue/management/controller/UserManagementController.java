package com.bits.digital.queue.management.controller;

import com.bits.digital.queue.management.dto.UserProfileDto;
import com.bits.digital.queue.management.entity.User;
import com.bits.digital.queue.management.repository.UserRepository;
import com.bits.digital.queue.management.repository.TokenRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Admin User Management Controller
 * Handles admin CRUD operations for users via /api/users (plural)
 */
@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:3000", maxAge = 3600)
public class UserManagementController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TokenRepository tokenRepository;

    /**
     * Get all users - Admin endpoint
     * GET /api/users
     */
    @GetMapping
    public ResponseEntity<?> getAllUsers() {
        System.out.println("============ GET ALL USERS (ADMIN) INVOKED ============");
        
        try {
            List<User> users = userRepository.findAll();
            System.out.println("✓ Retrieved " + users.size() + " users");
            System.out.println("======================================================");
            return ResponseEntity.ok(users);
            
        } catch (Exception ex) {
            System.out.println("ERROR fetching all users: " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("======================================================");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to fetch users"));
        }
    }

    /**
     * Get user by ID - Admin endpoint
     * GET /api/users/{userId}
     */
    @GetMapping("/{userId}")
    public ResponseEntity<?> getUserById(@PathVariable("userId") Long userId) {
        System.out.println("============ GET USER BY ID (ADMIN) INVOKED ============");
        System.out.println("Fetching user with ID: " + userId);
        
        if (userId == null || userId <= 0) {
            System.out.println("ERROR: Invalid userId: " + userId);
            System.out.println("========================================================");
            return ResponseEntity.badRequest()
                .body(Map.of("error", "User ID must be a positive number"));
        }

        try {
            Optional<User> userOpt = userRepository.findById(userId);
            
            if (userOpt.isEmpty()) {
                System.out.println("ERROR: User not found with ID: " + userId);
                System.out.println("========================================================");
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "User not found"));
            }

            User user = userOpt.get();
            System.out.println("✓ Found user: " + user.getUsername());
            System.out.println("========================================================");
            return ResponseEntity.ok(user);
            
        } catch (Exception ex) {
            System.out.println("ERROR fetching user by ID: " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("========================================================");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to fetch user"));
        }
    }

    /**
     * Update user by ID - Admin endpoint
     * PUT /api/users/{userId}
     */
    @PutMapping("/{userId}")
    public ResponseEntity<?> updateUserById(@PathVariable("userId") Long userId, @RequestBody UserProfileDto updateDto) {
        System.out.println("============ UPDATE USER (ADMIN) INVOKED ============");
        System.out.println("Updating user with ID: " + userId);
        
        if (userId == null || userId <= 0) {
            System.out.println("ERROR: Invalid userId: " + userId);
            System.out.println("=====================================================");
            return ResponseEntity.badRequest()
                .body(Map.of("error", "User ID must be a positive number"));
        }

        try {
            Optional<User> userOpt = userRepository.findById(userId);
            
            if (userOpt.isEmpty()) {
                System.out.println("ERROR: User not found with ID: " + userId);
                System.out.println("=====================================================");
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "User not found"));
            }

            User user = userOpt.get();
            
            // Update allowed fields
            if (updateDto.getFullname() != null && !updateDto.getFullname().trim().isEmpty()) {
                user.setFullname(updateDto.getFullname());
                System.out.println("Updated fullname to: " + updateDto.getFullname());
            }
            
            if (updateDto.getEmail() != null && !updateDto.getEmail().trim().isEmpty()) {
                user.setEmail(updateDto.getEmail());
                System.out.println("Updated email to: " + updateDto.getEmail());
            }
            
            if (updateDto.getRole() != null && !updateDto.getRole().trim().isEmpty()) {
                user.setRole(updateDto.getRole());
                System.out.println("Updated role to: " + updateDto.getRole());
            }
            
            if (updateDto.getBranchId() != null && updateDto.getBranchId() > 0) {
                user.setBranchId(updateDto.getBranchId());
                System.out.println("Updated branchId to: " + updateDto.getBranchId());
            }
            
            User updatedUser = userRepository.save(user);
            System.out.println("✓ Successfully updated user: " + user.getUsername());
            System.out.println("=====================================================");
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "User updated successfully",
                "user", updatedUser
            ));
            
        } catch (Exception ex) {
            System.out.println("ERROR updating user: " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("=====================================================");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to update user"));
        }
    }

    /**
     * Delete user by ID - Admin endpoint
     * DELETE /api/users/{userId}
     */
    @DeleteMapping("/{userId}")
    public ResponseEntity<?> deleteUserById(@PathVariable("userId") Long userId) {
        System.out.println("============ DELETE USER (ADMIN) INVOKED ============");
        System.out.println("Deleting user with ID: " + userId);
        
        if (userId == null || userId <= 0) {
            System.out.println("ERROR: Invalid userId: " + userId);
            System.out.println("=====================================================");
            return ResponseEntity.badRequest()
                .body(Map.of("error", "User ID must be a positive number"));
        }

        try {
            Optional<User> userOpt = userRepository.findById(userId);
            
            if (userOpt.isEmpty()) {
                System.out.println("ERROR: User not found with ID: " + userId);
                System.out.println("=====================================================");
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "User not found"));
            }

            User user = userOpt.get();
            
            // Check if user has associated tokens
            List<?> userTokens = tokenRepository.findByUserId(userId);
            if (userTokens != null && !userTokens.isEmpty()) {
                System.out.println("ERROR: Cannot delete user - has " + userTokens.size() + " associated tokens");
                System.out.println("=====================================================");
                return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of(
                        "error", "Cannot delete this user",
                        "message", "This user has " + userTokens.size() + " associated tokens. Delete those first.",
                        "status", 409
                    ));
            }
            
            String username = user.getUsername();
            userRepository.deleteById(userId);
            System.out.println("✓ Successfully deleted user: " + username);
            System.out.println("=====================================================");
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "User deleted successfully",
                "deletedUsername", username
            ));
            
        } catch (Exception ex) {
            System.out.println("ERROR deleting user: " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("=====================================================");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to delete user"));
        }
    }
}
