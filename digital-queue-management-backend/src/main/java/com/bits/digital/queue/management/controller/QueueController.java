package com.bits.digital.queue.management.controller;

import com.bits.digital.queue.management.entity.TokenEntry;
import com.bits.digital.queue.management.repository.TokenRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Queue Management Controller
 * Handles queue-related endpoints for viewing tokens by branch or counter
 */
@RestController
@RequestMapping("/api/queue")
@CrossOrigin(origins = "http://localhost:3000")
public class QueueController {

    @Autowired
    private TokenRepository tokenRepository;

    /**
     * Get all tokens in queue for a specific branch
     * GET /api/queue/branch/{branchId}
     */
    @GetMapping("/branch/{branchId}")
    public ResponseEntity<?> getQueueByBranch(@PathVariable("branchId") Long branchId) {
        System.out.println("============ GET QUEUE BY BRANCH INVOKED ============");
        System.out.println("Fetching queue for Branch ID: " + branchId);
        
        if (branchId == null || branchId <= 0) {
            System.out.println("ERROR: Invalid branch ID: " + branchId);
            System.out.println("=====================================================");
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Branch ID must be a positive number"));
        }

        try {
            List<TokenEntry> tokens = tokenRepository.findByBranchId(branchId);
            System.out.println("✓ Retrieved " + tokens.size() + " tokens for branch " + branchId);
            for (TokenEntry token : tokens) {
                System.out.println("  - Token: " + token.getTokenNumber() + ", Status: " + token.getStatus() + ", Counter: " + token.getCounter());
            }
            System.out.println("=====================================================");
            
            Map<String, Object> response = new HashMap<>();
            response.put("branchId", branchId);
            response.put("totalTokens", tokens.size());
            response.put("tokens", tokens);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception ex) {
            System.out.println("ERROR fetching queue for branch: " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("=====================================================");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to fetch queue for branch"));
        }
    }

    /**
     * Get all tokens assigned to a specific counter
     * GET /api/queue/counter/{counterId}
     */
    @GetMapping("/counter/{counterId}")
    public ResponseEntity<?> getQueueByCounter(@PathVariable("counterId") Integer counterId) {
        System.out.println("============ GET QUEUE BY COUNTER INVOKED ============");
        System.out.println("Fetching queue for Counter ID: " + counterId);
        
        if (counterId == null || counterId <= 0) {
            System.out.println("ERROR: Invalid counter ID: " + counterId);
            System.out.println("=====================================================");
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Counter ID must be a positive number"));
        }

        try {
            List<TokenEntry> tokens = tokenRepository.findByCounter(counterId);
            System.out.println("✓ Retrieved " + tokens.size() + " tokens for counter " + counterId);
            for (TokenEntry token : tokens) {
                System.out.println("  - Token: " + token.getTokenNumber() + ", Status: " + token.getStatus() + ", Branch: " + token.getBranchId());
            }
            System.out.println("=====================================================");
            
            Map<String, Object> response = new HashMap<>();
            response.put("counterId", counterId);
            response.put("counterName", "Counter " + counterId); // display label
            response.put("totalTokens", tokens.size());
            response.put("tokens", tokens);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception ex) {
            System.out.println("ERROR fetching queue for counter: " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("=====================================================");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to fetch queue for counter"));
        }
    }

    /**
     * Get queue status summary for a branch
     * GET /api/queue/branch/{branchId}/status
     */
    @GetMapping("/branch/{branchId}/status")
    public ResponseEntity<?> getBranchQueueStatus(@PathVariable("branchId") Long branchId) {
        System.out.println("============ GET BRANCH QUEUE STATUS INVOKED ============");
        System.out.println("Fetching queue status for Branch ID: " + branchId);
        
        if (branchId == null || branchId <= 0) {
            System.out.println("ERROR: Invalid branch ID: " + branchId);
            System.out.println("========================================================");
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Branch ID must be a positive number"));
        }

        try {
            List<TokenEntry> allTokens = tokenRepository.findByBranchId(branchId);
            
            long pending = allTokens.stream().filter(t -> "PENDING".equals(t.getStatus())).count();
            long active = allTokens.stream().filter(t -> "ACTIVE".equals(t.getStatus())).count();
            long completed = allTokens.stream().filter(t -> "COMPLETED".equals(t.getStatus())).count();
            long noShow = allTokens.stream().filter(t -> "NO_SHOW".equals(t.getStatus())).count();
            
            System.out.println("✓ Queue Status for Branch " + branchId);
            System.out.println("  - Pending: " + pending);
            System.out.println("  - Active: " + active);
            System.out.println("  - Completed: " + completed);
            System.out.println("  - No Show: " + noShow);
            System.out.println("========================================================");
            
            Map<String, Object> response = new HashMap<>();
            response.put("branchId", branchId);
            response.put("totalTokens", allTokens.size());
            response.put("status", Map.of(
                "pending", pending,
                "active", active,
                "completed", completed,
                "noShow", noShow
            ));
            
            return ResponseEntity.ok(response);
            
        } catch (Exception ex) {
            System.out.println("ERROR fetching branch queue status: " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("========================================================");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to fetch branch queue status"));
        }
    }

    /**
     * Get queue status summary for a counter
     * GET /api/queue/counter/{counterId}/status
     */
    @GetMapping("/counter/{counterId}/status")
    public ResponseEntity<?> getCounterQueueStatus(@PathVariable("counterId") Integer counterId) {
        System.out.println("============ GET COUNTER QUEUE STATUS INVOKED ============");
        System.out.println("Fetching queue status for Counter ID: " + counterId);
        
        if (counterId == null || counterId <= 0) {
            System.out.println("ERROR: Invalid counter ID: " + counterId);
            System.out.println("=========================================================");
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Counter ID must be a positive number"));
        }

        try {
            List<TokenEntry> allTokens = tokenRepository.findByCounter(counterId);
            
            long pending = allTokens.stream().filter(t -> "PENDING".equals(t.getStatus())).count();
            long active = allTokens.stream().filter(t -> "ACTIVE".equals(t.getStatus())).count();
            long completed = allTokens.stream().filter(t -> "COMPLETED".equals(t.getStatus())).count();
            long noShow = allTokens.stream().filter(t -> "NO_SHOW".equals(t.getStatus())).count();
            
            System.out.println("✓ Queue Status for Counter " + counterId);
            System.out.println("  - Pending: " + pending);
            System.out.println("  - Active: " + active);
            System.out.println("  - Completed: " + completed);
            System.out.println("  - No Show: " + noShow);
            System.out.println("=========================================================");
            
            Map<String, Object> response = new HashMap<>();
            response.put("counterId", counterId);
            response.put("counterName", "Counter " + counterId); // display label
            response.put("totalTokens", allTokens.size());
            response.put("status", Map.of(
                "pending", pending,
                "active", active,
                "completed", completed,
                "noShow", noShow
            ));
            
            return ResponseEntity.ok(response);
            
        } catch (Exception ex) {
            System.out.println("ERROR fetching counter queue status: " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("=========================================================");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to fetch counter queue status"));
        }
    }
}
