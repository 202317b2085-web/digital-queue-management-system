package com.bits.digital.queue.management.controller;

import com.bits.digital.queue.management.entity.TokenEntry;
import com.bits.digital.queue.management.dto.TokenResponseDto;
import com.bits.digital.queue.management.service.QueueService;
import com.bits.digital.queue.management.repository.TokenRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/customer")
@CrossOrigin(origins = "http://localhost:3000")
public class CustomerController {
    @Autowired QueueService queueService;
    @Autowired TokenRepository tokenRepo;
    
    @PostMapping("/join")
    public TokenEntry joinQueue(@RequestBody Map<String,Object> body) {
        System.out.println("============ JOIN QUEUE INVOKED ============");
        Long userId = ((Number) body.get("userId")).longValue();
        Long branchId = ((Number) body.get("branchId")).longValue();
        String serviceCode = (String) body.get("serviceCode");  // Now receiving service code instead of ID
        System.out.println("Received queue join request:");
        System.out.println("  User ID: " + userId);
        System.out.println("  Branch ID: " + branchId);
        System.out.println("  Service Code: " + serviceCode);
        try {
            System.out.println("Creating token for queue...");
            TokenEntry token = queueService.createToken(userId, branchId, serviceCode);
            System.out.println("Token created successfully: " + token.getTokenNumber());
            System.out.println("========================================");
            return token;
        } catch (Exception ex) {
            System.out.println("ERROR joining queue: " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("========================================");
            throw ex;
        }
    }

    @GetMapping("/mytokens/{userId}")
    public ResponseEntity<?> myTokens(@PathVariable("userId") Long userId) {
        System.out.println("============ GET MY TOKENS INVOKED ============");
        System.out.println("Fetching tokens for userId: " + userId);
        if (userId == null || userId <= 0) {
            System.out.println("ERROR: Invalid userId provided: " + userId);
            System.out.println("===============================================");
            return ResponseEntity.badRequest().body(Map.of("error", "User ID must be a positive number"));
        }
        try {
            System.out.println("Querying database for tokens with userId: " + userId);
            List<TokenEntry> userTokens = tokenRepo.findByUserId(userId);
            System.out.println("Successfully retrieved " + userTokens.size() + " tokens for user " + userId);
            for (TokenEntry token : userTokens) {
                if (token != null) {
                    System.out.println("  - Token ID: " + token.getId() + ", Token Number: " + token.getTokenNumber() + ", Status: " + token.getStatus() + ", Service Code: " + token.getServiceCode());
                } else {
                    System.out.println("  - WARNING: Null token entry found in results");
                }
            }
            System.out.println("===============================================");
            return ResponseEntity.ok(userTokens);
        } catch (NullPointerException npe) {
            System.out.println("ERROR: NullPointerException while fetching tokens for user " + userId);
            npe.printStackTrace();
            System.out.println("===============================================");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", "Null value encountered: " + npe.getMessage()));
        } catch (Exception ex) {
            System.out.println("ERROR fetching tokens for user " + userId + ": " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("===============================================");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", ex.getMessage(), "type", ex.getClass().getSimpleName()));
        }
    }

    @GetMapping("/status/{tokenNumber}")
    public TokenResponseDto getTokenStatus(@PathVariable("tokenNumber") String tokenNumber) {
        System.out.println("============ GET TOKEN STATUS INVOKED ============");
        System.out.println("Fetching status for token number: " + tokenNumber);
        try {
            TokenResponseDto status = queueService.getTokenStatus(tokenNumber);
            System.out.println("Successfully retrieved status for token: " + tokenNumber);
            System.out.println("  Token Status: " + status);
            System.out.println("==================================================");
            return status;
        } catch (Exception ex) {
            System.out.println("ERROR fetching token status for " + tokenNumber + ": " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("==================================================");
            throw ex;
        }
    }

    @PostMapping("/cancel/{tokenNumber}")
    public ResponseEntity<?> cancelToken(@PathVariable("tokenNumber") String tokenNumber) {
        System.out.println("============ CANCEL TOKEN INVOKED ============");
        System.out.println("Attempting to cancel token: " + tokenNumber);
        try {
            TokenEntry token = tokenRepo.findByTokenNumber(tokenNumber)
                    .orElseThrow(() -> new RuntimeException("Token not found: " + tokenNumber));
            
            // Only allow cancellation if token is in WAITING status
            if (!"WAITING".equals(token.getStatus())) {
                System.out.println("ERROR: Cannot cancel token with status: " + token.getStatus());
                System.out.println("============================================");
                return ResponseEntity.badRequest().body(Map.of(
                    "error", "Cannot cancel token. Current status: " + token.getStatus(),
                    "tokenNumber", tokenNumber
                ));
            }
            
            token.setStatus("CANCELLED");
            token.setUpdatedAt(Instant.now());
            tokenRepo.save(token);
            
            System.out.println("Token cancelled successfully: " + tokenNumber);
            System.out.println("============================================");
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Token cancelled successfully",
                "tokenNumber", tokenNumber
            ));
        } catch (Exception ex) {
            System.out.println("ERROR cancelling token " + tokenNumber + ": " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("============================================");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                "error", ex.getMessage()
            ));
        }
    }
}