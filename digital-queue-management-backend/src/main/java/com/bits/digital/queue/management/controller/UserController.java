package com.bits.digital.queue.management.controller;

import com.bits.digital.queue.management.dto.UserProfileDto;
import com.bits.digital.queue.management.entity.User;
import com.bits.digital.queue.management.repository.UserRepository;
import com.bits.digital.queue.management.repository.BranchRepository;
import com.bits.digital.queue.management.service.AuthService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/user")
@CrossOrigin(origins = "http://localhost:3000", maxAge = 3600)
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BranchRepository branchRepository;

    @Autowired
    private AuthService authService;

    /**
     * Extract JWT token from Authorization header
     */
    private String extractTokenFromRequest(HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            return header.substring(7);
        }
        return null;
    }

    /**
     * Get current user profile
     * GET /api/user/profile
     * Requires: Authorization: Bearer {jwt_token}
     */
    @GetMapping("/profile")
    public ResponseEntity<?> getUserProfile(HttpServletRequest request) {
        System.out.println("============ GET USER PROFILE INVOKED ============");
        
        // Extract JWT token from Authorization header
        String token = extractTokenFromRequest(request);
        
        if (token == null || token.isEmpty()) {
            System.out.println("ERROR: No JWT token provided in Authorization header");
            System.out.println("================================================");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "No JWT token provided"));
        }

        try {
            // Extract username from token
            String username = authService.extractUsername(token);
            System.out.println("Extracted username from token: " + username);
            
            if (username == null || username.isEmpty()) {
                System.out.println("ERROR: Could not extract username from token");
                System.out.println("================================================");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Invalid JWT token"));
            }
            
            // Load user details to validate token
            var userDetails = authService.loadUserByUsername(username);
            
            // Validate token
            if (!authService.isTokenValid(token, userDetails)) {
                System.out.println("ERROR: JWT token is invalid or expired");
                System.out.println("================================================");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "JWT token is invalid or expired"));
            }

            // Fetch user profile
            Optional<User> userOpt = userRepository.findByUsername(username);
            
            if (userOpt.isEmpty()) {
                System.out.println("ERROR: User not found: " + username);
                System.out.println("================================================");
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "User not found"));
            }

            User user = userOpt.get();
            UserProfileDto profileDto = new UserProfileDto();
            profileDto.setId(user.getId());
            profileDto.setUsername(user.getUsername());
            profileDto.setFullname(user.getFullname());
            profileDto.setEmail(user.getEmail());
            profileDto.setRole(user.getRole());
            profileDto.setBranchId(user.getBranchId());
            // Populate branch details if available
            if (user.getBranchId() != null) {
                var branchOpt = branchRepository.findById(user.getBranchId());
                if (branchOpt.isPresent()) {
                    var branch = branchOpt.get();
                    profileDto.setBranchName(branch.getName());
                    profileDto.setBranchAddress(branch.getAddress());
                    // branch capacity intentionally omitted from user profile
                }
            }
            profileDto.setAssignedCounter(user.getAssignedCounter()); // Include assigned counter for employees
            
            // Set createdAt and lastLogin as ISO strings. If lastLogin is null,
            // fall back to createdAt so the UI shows a meaningful value.
            if (user.getCreatedAt() != null) {
                profileDto.setCreatedAt(user.getCreatedAt().toString());
            }
            if (user.getLastLogin() != null) {
                profileDto.setLastLogin(user.getLastLogin().toString());
            } else if (user.getCreatedAt() != null) {
                profileDto.setLastLogin(user.getCreatedAt().toString());
            }

            System.out.println("✓ Successfully retrieved profile for: " + username);
            System.out.println("================================================");
            
            return ResponseEntity.ok(profileDto);
            
        } catch (Exception ex) {
            System.out.println("ERROR fetching user profile: " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("================================================");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "Invalid or expired JWT token"));
        }
    }

    /**
     * Get user profile by ID
     * GET /api/user/{userId}
     */
    @GetMapping("/{userId}")
    public ResponseEntity<?> getUserProfileById(@PathVariable("userId") Long userId) {
        System.out.println("============ GET USER PROFILE BY ID INVOKED ============");
        System.out.println("Fetching profile for userId: " + userId);
        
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
            UserProfileDto profileDto = new UserProfileDto();
            profileDto.setId(user.getId());
            profileDto.setUsername(user.getUsername());
            profileDto.setFullname(user.getFullname());
            profileDto.setEmail(user.getEmail());
            profileDto.setRole(user.getRole());
            profileDto.setBranchId(user.getBranchId());
            // Populate branch details if available
            if (user.getBranchId() != null) {
                var branchOpt = branchRepository.findById(user.getBranchId());
                if (branchOpt.isPresent()) {
                    var branch = branchOpt.get();
                    profileDto.setBranchName(branch.getName());
                    profileDto.setBranchAddress(branch.getAddress());
                    // branch capacity intentionally omitted from user profile
                }
            }
            profileDto.setAssignedCounter(user.getAssignedCounter()); // Include assigned counter for employees
            
            // Set createdAt and lastLogin as ISO strings. If lastLogin is null,
            // fall back to createdAt so the UI shows a meaningful value.
            if (user.getCreatedAt() != null) {
                profileDto.setCreatedAt(user.getCreatedAt().toString());
            }
            if (user.getLastLogin() != null) {
                profileDto.setLastLogin(user.getLastLogin().toString());
            } else if (user.getCreatedAt() != null) {
                profileDto.setLastLogin(user.getCreatedAt().toString());
            }

            System.out.println("Successfully retrieved profile for userId: " + userId);
            System.out.println("========================================================");
            
            return ResponseEntity.ok(profileDto);
            
        } catch (Exception ex) {
            System.out.println("ERROR fetching user profile: " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("========================================================");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", ex.getMessage()));
        }
    }

    /**
     * Update user profile
     * PUT /api/user/profile
     * Requires: Authorization: Bearer {jwt_token}
     */
    @PutMapping("/profile")
    public ResponseEntity<?> updateUserProfile(HttpServletRequest request, @RequestBody UserProfileDto profileDto) {
        System.out.println("============ UPDATE USER PROFILE INVOKED ============");
        
        // Extract JWT token from Authorization header
        String token = extractTokenFromRequest(request);
        
        if (token == null || token.isEmpty()) {
            System.out.println("ERROR: No JWT token provided in Authorization header");
            System.out.println("===================================================");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "No JWT token provided"));
        }

        try {
            // Extract username from token
            String username = authService.extractUsername(token);
            System.out.println("Extracted username from token: " + username);
            
            if (username == null || username.isEmpty()) {
                System.out.println("ERROR: Could not extract username from token");
                System.out.println("===================================================");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Invalid JWT token"));
            }
            
            // Load user details to validate token
            var userDetails = authService.loadUserByUsername(username);
            
            // Validate token
            if (!authService.isTokenValid(token, userDetails)) {
                System.out.println("ERROR: JWT token is invalid or expired");
                System.out.println("===================================================");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "JWT token is invalid or expired"));
            }
            
            Optional<User> userOpt = userRepository.findByUsername(username);
            
            if (userOpt.isEmpty()) {
                System.out.println("ERROR: User not found: " + username);
                System.out.println("===================================================");
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "User not found"));
            }

            User user = userOpt.get();
            
            // Update allowed fields
            if (profileDto.getFullname() != null && !profileDto.getFullname().isEmpty()) {
                user.setFullname(profileDto.getFullname());
                System.out.println("Updated fullname to: " + profileDto.getFullname());
            }
            if (profileDto.getEmail() != null && !profileDto.getEmail().isEmpty()) {
                user.setEmail(profileDto.getEmail());
                System.out.println("Updated email to: " + profileDto.getEmail());
            }

            User updatedUser = userRepository.save(user);
            System.out.println("✓ Successfully updated profile for: " + username);
            System.out.println("===================================================");
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Profile updated successfully",
                "user", updatedUser
            ));
            
        } catch (Exception ex) {
            System.out.println("ERROR updating user profile: " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("===================================================");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "Invalid or expired JWT token"));
        }
    }

    /**
     * Check if user exists
     * GET /api/user/exists/{username}
     */
    @GetMapping("/exists/{username}")
    public ResponseEntity<?> userExists(@PathVariable String username) {
        System.out.println("============ CHECK USER EXISTS INVOKED ============");
        System.out.println("Checking if user exists: " + username);
        
        try {
            Optional<User> userOpt = userRepository.findByUsername(username);
            boolean exists = userOpt.isPresent();
            
            System.out.println("User exists: " + exists);
            System.out.println("==================================================");
            
            return ResponseEntity.ok(Map.of("exists", exists));
            
        } catch (Exception ex) {
            System.out.println("ERROR checking user existence: " + ex.getMessage());
            System.out.println("==================================================");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", ex.getMessage()));
        }
    }

}
