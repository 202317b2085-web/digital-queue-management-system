package com.bits.digital.queue.management.controller;

import com.bits.digital.queue.management.entity.TokenEntry;
import com.bits.digital.queue.management.entity.User;
import com.bits.digital.queue.management.service.QueueService;
import com.bits.digital.queue.management.service.RebalanceService;
import com.bits.digital.queue.management.dto.TokenResponseDto;
import com.bits.digital.queue.management.repository.UserRepository;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/employee")
@CrossOrigin(origins = "http://localhost:3000")
public class EmployeeController {
    @Autowired QueueService queueService;
    @Autowired RebalanceService rebalanceService;
    @Autowired UserRepository userRepository;

    @PostMapping("/callNext")
    public ResponseEntity<?> callNext(@RequestBody Map<String,Object> body){
        System.out.println("============ CALL NEXT INVOKED ============");
        try {
            // Validate required fields
            if (body == null || body.isEmpty()) {
                System.out.println("ERROR: Request body is empty or null");
                System.out.println("=========================================");
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Request body cannot be empty. Required fields: branchId, counter"));
            }
            
            Object branchIdObj = body.get("branchId");
            Object counterObj = body.get("counter");
            
            if (branchIdObj == null) {
                System.out.println("ERROR: Missing required field 'branchId'");
                System.out.println("=========================================");
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Missing required field: branchId"));
            }
            
            if (counterObj == null) {
                System.out.println("ERROR: Missing required field 'counter'");
                System.out.println("=========================================");
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Missing required field: counter"));
            }
            
            Long branchId = Long.valueOf(branchIdObj.toString());
            Integer counter = Integer.valueOf(counterObj.toString());
            System.out.println("Received call next request:");
            System.out.println("  Branch ID: " + branchId);
            System.out.println("  Counter: " + counter);
            System.out.println("Fetching next token for counter...");
            TokenEntry nextToken = queueService.callNext(branchId, counter);
            System.out.println("Successfully called next token: " + (nextToken != null ? nextToken.getTokenNumber() : "NULL"));
            System.out.println("=========================================");
            return ResponseEntity.ok(nextToken);
        } catch (NumberFormatException ex) {
            System.out.println("ERROR: Invalid number format - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("=========================================");
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Invalid number format for branchId or counter"));
        } catch (Exception ex) {
            System.out.println("ERROR calling next token: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("=========================================");
            return ResponseEntity.internalServerError()
                .body(Map.of("error", ex.getMessage()));
        }
    }

    @PostMapping("/complete")
    public ResponseEntity<?> complete(@RequestBody Map<String,Long> body){
        System.out.println("============ COMPLETE TOKEN INVOKED ============");
        try {
            if (body == null || body.isEmpty()) {
                System.out.println("ERROR: Request body is empty or null");
                System.out.println("================================================");
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Request body cannot be empty. Required field: tokenId"));
            }
            
            Long tokenId = body.get("tokenId");
            if (tokenId == null) {
                System.out.println("ERROR: Missing required field 'tokenId'");
                System.out.println("================================================");
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Missing required field: tokenId"));
            }
            
            System.out.println("Received complete request for token ID: " + tokenId);
            System.out.println("Marking token as complete...");
            queueService.completeToken(tokenId);
            System.out.println("Token " + tokenId + " marked as complete successfully");
            System.out.println("================================================");
            return ResponseEntity.ok().build();
        } catch (Exception ex) {
            System.out.println("ERROR completing token: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("================================================");
            return ResponseEntity.internalServerError()
                .body(Map.of("error", ex.getMessage()));
        }
    }

    @GetMapping("/tokens")
    public ResponseEntity<?> getPendingTokens(@RequestParam(name = "employeeId", required = false) Long employeeId) {
        System.out.println("============ GET PENDING TOKENS INVOKED ============");
        try {
            // If employeeId is provided, filter tokens by employee's assigned counter
            if (employeeId != null && employeeId > 0) {
                System.out.println("Filtering tokens for employee ID: " + employeeId);
                
                // Fetch employee details
                Optional<User> employeeOpt = userRepository.findById(employeeId);
                if (employeeOpt.isEmpty()) {
                    System.out.println("ERROR: Employee not found with ID: " + employeeId);
                    System.out.println("===================================================");
                    return ResponseEntity.badRequest()
                        .body(Map.of("error", "Employee not found"));
                }
                
                User employee = employeeOpt.get();
                Integer assignedCounter = employee.getAssignedCounter();
                
                if (assignedCounter == null) {
                    System.out.println("ERROR: Employee " + employeeId + " has no assigned counter");
                    System.out.println("===================================================");
                    return ResponseEntity.badRequest()
                        .body(Map.of("error", "Employee has no assigned counter"));
                }
                
                System.out.println("Employee " + employee.getUsername() + " is assigned to counter: " + assignedCounter);
                
                // Get all pending tokens and filter by employee's counter
                List<TokenResponseDto> allPendingTokens = queueService.getPendingTokens();
                List<TokenResponseDto> filteredTokens = allPendingTokens.stream()
                    .filter(token -> token.getAssignedCounter() != null && 
                            token.getAssignedCounter().equals(assignedCounter))
                    .collect(Collectors.toList());
                
                System.out.println("Successfully retrieved " + filteredTokens.size() + " pending tokens for counter " + assignedCounter);
                for (TokenResponseDto token : filteredTokens) {
                    System.out.println("  - Token: " + token.getTokenNumber() + ", Counter: " + token.getCounter() + ", Status: " + token.getStatus());
                }
                System.out.println("===================================================");
                return ResponseEntity.ok(filteredTokens);
            } else {
                // No employeeId provided - return all pending tokens (backward compatibility)
                System.out.println("No employeeId provided - returning all pending tokens");
                List<TokenResponseDto> pendingTokens = queueService.getPendingTokens();
                System.out.println("Successfully retrieved " + pendingTokens.size() + " pending tokens");
                for (TokenResponseDto token : pendingTokens) {
                    System.out.println("  - Token: " + token.getTokenNumber() + ", Status: " + token.getStatus());
                }
                System.out.println("===================================================");
                return ResponseEntity.ok(pendingTokens);
            }
        } catch (Exception ex) {
            System.out.println("ERROR retrieving pending tokens: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("===================================================");
            return ResponseEntity.internalServerError()
                .body(Map.of("error", ex.getMessage()));
        }
    }

    @PostMapping("/next")
    public ResponseEntity<?> serveNextCustomer(@RequestParam(name = "counterId") Long counterId) {
        System.out.println("============ SERVE NEXT CUSTOMER INVOKED ============");
        try {
            System.out.println("Received serve next request for counter ID: " + counterId);
            System.out.println("Assigning next token to counter...");
            TokenResponseDto nextToken = queueService.assignNextToken(counterId);
            if (nextToken == null) {
                System.out.println("No tokens available in queue");
                System.out.println("====================================================");
                return ResponseEntity.ok().build(); // Return 200 with empty body
            }
            System.out.println("Successfully assigned token: " + nextToken.getTokenNumber());
            System.out.println("====================================================");
            return ResponseEntity.ok(nextToken);
        } catch (Exception ex) {
            System.out.println("ERROR serving next customer: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("====================================================");
            return ResponseEntity.internalServerError()
                .body(Map.of("error", ex.getMessage()));
        }
    }

    @PostMapping("/hold/{tokenId}")
    public ResponseEntity<?> holdToken(@PathVariable("tokenId") Long tokenId) {
        System.out.println("============ HOLD TOKEN INVOKED ============");
        try {
            System.out.println("Received hold request for token ID: " + tokenId);
            TokenResponseDto updated = queueService.holdToken(tokenId);
            System.out.println("Token " + tokenId + " put on hold successfully");
            System.out.println("==========================================");
            return ResponseEntity.ok(updated);
        } catch (Exception ex) {
            System.out.println("ERROR holding token: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("==========================================");
            return ResponseEntity.status(500).body(Map.of("error", ex.getMessage()));
        }
    }

    @PostMapping("/transfer")
    public ResponseEntity<?> transferToken(@RequestBody Map<String,Object> body) {
        System.out.println("============ TRANSFER TOKEN INVOKED ============");
        try {
            if (body == null || body.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Request body cannot be empty. Required fields: tokenId, targetCounter"));
            }
            Object tokenIdObj = body.get("tokenId");
            Object targetObj = body.get("targetCounter");
            if (tokenIdObj == null) return ResponseEntity.badRequest().body(Map.of("error","Missing required field: tokenId"));
            if (targetObj == null) return ResponseEntity.badRequest().body(Map.of("error","Missing required field: targetCounter"));

            Long tokenId = Long.valueOf(tokenIdObj.toString());
            Integer targetCounter = Integer.valueOf(targetObj.toString());

            System.out.println("Transfer request: tokenId=" + tokenId + ", targetCounter=" + targetCounter);
            TokenResponseDto updated = queueService.transferToken(tokenId, targetCounter);
            System.out.println("Successfully transferred token: " + (updated != null ? updated.getTokenNumber() : "NULL"));
            System.out.println("=========================================");
            return ResponseEntity.ok(updated);
        } catch (NumberFormatException ex) {
            System.out.println("ERROR: Invalid number format - " + ex.getMessage());
            ex.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of("error","Invalid number format for tokenId or targetCounter"));
        } catch (Exception ex) {
            System.out.println("ERROR transferring token: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("error", ex.getMessage()));
        }
    }

    @PostMapping("/complete/{tokenId}")
    public ResponseEntity<?> completeToken(@PathVariable("tokenId") Long tokenId) {
        System.out.println("============ COMPLETE TOKEN BY ID INVOKED ============");
        try {
            System.out.println("Received complete request for token ID: " + tokenId);
            if (tokenId == null || tokenId <= 0) {
                System.out.println("ERROR: Invalid token ID: " + tokenId);
                System.out.println("=====================================================");
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Invalid token ID"));
            }
            queueService.completeToken(tokenId);
            System.out.println("Token " + tokenId + " marked as complete successfully");
            System.out.println("=====================================================");
            return ResponseEntity.ok().body(Map.of("message", "Token marked as complete"));
        } catch (Exception ex) {
            System.out.println("ERROR completing token: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("=====================================================");
            return ResponseEntity.internalServerError()
                .body(Map.of("error", ex.getMessage()));
        }
    }

    /**
     * Endpoint to trigger no-show timeout check across all counters.
     * This should be called periodically (e.g., every 30 seconds) by a scheduler
     * or manually by an employee to check if any customers haven't arrived.
     */
    @PostMapping("/check-no-shows")
    public ResponseEntity<?> checkNoShows() {
        System.out.println("============ CHECK NO-SHOWS INVOKED ============");
        try {
            System.out.println("Checking for no-show timeouts...");
            rebalanceService.checkAndHandleNoShows();
            System.out.println("No-show check completed successfully");
            System.out.println("==============================================");
            return ResponseEntity.ok(Map.of("message", "No-show check completed"));
        } catch (Exception ex) {
            System.out.println("ERROR checking no-shows: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("==============================================");
            return ResponseEntity.status(500).body(Map.of("error", ex.getMessage()));
        }
    }

    /**
     * Endpoint to reinstate a customer who was on no-show hold but has now arrived.
     * This is called by an employee to confirm that a previously absent customer
     * has arrived and should be reinserted into the queue.
     * 
     * Request body: {"tokenId": <id>, "counterIndex": <counter_number>}
     */
    @PostMapping("/customer-arrived")
    public ResponseEntity<?> customerArrived(@RequestBody Map<String, Object> body) {
        System.out.println("============ CUSTOMER ARRIVED INVOKED ============");
        try {
            // Validate request body
            if (body == null || body.isEmpty()) {
                System.out.println("ERROR: Request body is empty or null");
                System.out.println("==================================================");
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Request body cannot be empty. Required field: tokenId"));
            }
            
            // Check if tokenId exists
            Object tokenIdObj = body.get("tokenId");
            if (tokenIdObj == null) {
                System.out.println("ERROR: Missing required field 'tokenId'");
                System.out.println("==================================================");
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Missing required field: tokenId"));
            }
            
            Long tokenId = Long.valueOf(tokenIdObj.toString());
            
            System.out.println("Received customer arrival confirmation:");
            System.out.println("  Token ID: " + tokenId);
            
            System.out.println("Reinsetting customer into queue...");
            rebalanceService.reinstateCustomerArrival(tokenId);
            
            System.out.println("Customer " + tokenId + " reinserted successfully");
            System.out.println("==================================================");
            return ResponseEntity.ok(Map.of("message", "Customer reinserted into queue successfully"));
        } catch (NumberFormatException ex) {
            System.out.println("ERROR: Invalid number format - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("==================================================");
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Invalid number format for tokenId"));
        } catch (Exception ex) {
            System.out.println("ERROR reinserting customer: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("==================================================");
            return ResponseEntity.status(500).body(Map.of("error", ex.getMessage()));
        }
    }

    /**
     * Alternative endpoint for manually reinstating a no-show customer.
     * Simpler endpoint that only requires token ID.
     */
    @PostMapping("/reinstate-customer/{tokenId}")
    public ResponseEntity<?> reinstateCustomer(@PathVariable("tokenId") Long tokenId) {
        System.out.println("============ REINSTATE CUSTOMER INVOKED ============");
        try {
            System.out.println("Reinsetting customer " + tokenId + " into queue...");
            rebalanceService.reinstateCustomerArrival(tokenId);
            System.out.println("Customer " + tokenId + " reinstated successfully");
            System.out.println("==================================================");
            return ResponseEntity.ok(Map.of("message", "Customer reinstated into queue successfully"));
        } catch (Exception ex) {
            System.out.println("ERROR reinstating customer: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("==================================================");
            return ResponseEntity.status(500).body(Map.of("error", ex.getMessage()));
        }
    }

    @GetMapping("/held-tokens")
    public ResponseEntity<?> getHeldTokens(@RequestParam(name = "employeeId", required = false) Long employeeId) {
        System.out.println("============ GET HELD TOKENS INVOKED ============");
        try {
            // If employeeId is provided, filter tokens by employee's assigned counter
            if (employeeId != null && employeeId > 0) {
                System.out.println("Filtering held tokens for employee ID: " + employeeId);
                
                // Fetch employee details
                Optional<User> employeeOpt = userRepository.findById(employeeId);
                if (employeeOpt.isEmpty()) {
                    System.out.println("ERROR: Employee not found with ID: " + employeeId);
                    System.out.println("==================================================");
                    return ResponseEntity.badRequest()
                        .body(Map.of("error", "Employee not found"));
                }
                
                User employee = employeeOpt.get();
                Integer assignedCounter = employee.getAssignedCounter();
                
                if (assignedCounter == null) {
                    System.out.println("ERROR: Employee " + employeeId + " has no assigned counter");
                    System.out.println("==================================================");
                    return ResponseEntity.ok(List.of()); // Return empty list
                }
                
                System.out.println("Employee " + employee.getUsername() + " is assigned to counter: " + assignedCounter);
                
                // Get all held tokens and filter by employee's counter
                List<TokenResponseDto> allHeldTokens = queueService.getHeldTokens();
                List<TokenResponseDto> filteredTokens = allHeldTokens.stream()
                    .filter(token -> token.getAssignedCounter() != null && 
                            token.getAssignedCounter().equals(assignedCounter))
                    .collect(Collectors.toList());
                
                System.out.println("Successfully retrieved " + filteredTokens.size() + " held tokens for counter " + assignedCounter);
                for (TokenResponseDto token : filteredTokens) {
                    System.out.println("  - Token: " + token.getTokenNumber() + ", Counter: " + token.getCounter() + ", Status: " + token.getStatus());
                }
                System.out.println("==================================================");
                return ResponseEntity.ok(filteredTokens);
            } else {
                // No employeeId provided - return all held tokens
                List<TokenResponseDto> heldTokens = queueService.getHeldTokens();
                System.out.println("Successfully retrieved " + heldTokens.size() + " held tokens");
                for (TokenResponseDto token : heldTokens) {
                    System.out.println("  - Token: " + token.getTokenNumber() + ", Counter: " + token.getCounter() + ", Status: " + token.getStatus());
                }
                System.out.println("==================================================");
                return ResponseEntity.ok(heldTokens);
            }
        } catch (Exception ex) {
            System.out.println("ERROR retrieving held tokens: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("==================================================");
            return ResponseEntity.internalServerError()
                .body(Map.of("error", ex.getMessage()));
        }
    }

    @GetMapping("/completed-tokens")
    public ResponseEntity<?> getCompletedTokens(@RequestParam(name = "employeeId", required = false) Long employeeId) {
        System.out.println("============ GET COMPLETED TOKENS INVOKED ============");
        try {
            // If employeeId is provided, filter tokens by employee's assigned counter
            if (employeeId != null && employeeId > 0) {
                System.out.println("Filtering completed tokens for employee ID: " + employeeId);
                
                // Fetch employee details
                Optional<User> employeeOpt = userRepository.findById(employeeId);
                if (employeeOpt.isEmpty()) {
                    System.out.println("ERROR: Employee not found with ID: " + employeeId);
                    System.out.println("=====================================================");
                    return ResponseEntity.badRequest()
                        .body(Map.of("error", "Employee not found"));
                }
                
                User employee = employeeOpt.get();
                Integer assignedCounter = employee.getAssignedCounter();
                
                if (assignedCounter == null) {
                    System.out.println("ERROR: Employee " + employeeId + " has no assigned counter");
                    System.out.println("=====================================================");
                    return ResponseEntity.ok(List.of()); // Return empty list
                }
                
                System.out.println("Employee " + employee.getUsername() + " is assigned to counter: " + assignedCounter);
                
                // Get all completed tokens and filter by employee's counter
                List<TokenResponseDto> allCompletedTokens = queueService.getCompletedTokens();
                List<TokenResponseDto> filteredTokens = allCompletedTokens.stream()
                    .filter(token -> token.getAssignedCounter() != null && 
                            token.getAssignedCounter().equals(assignedCounter))
                    .collect(Collectors.toList());
                
                System.out.println("Successfully retrieved " + filteredTokens.size() + " completed tokens for counter " + assignedCounter);
                for (TokenResponseDto token : filteredTokens) {
                    System.out.println("  - Token: " + token.getTokenNumber() + ", Counter: " + token.getCounter() + ", Status: " + token.getStatus());
                }
                System.out.println("=====================================================");
                return ResponseEntity.ok(filteredTokens);
            } else {
                // No employeeId provided - return all completed tokens
                List<TokenResponseDto> completedTokens = queueService.getCompletedTokens();
                System.out.println("Successfully retrieved " + completedTokens.size() + " completed/cancelled tokens");
                for (TokenResponseDto token : completedTokens) {
                    System.out.println("  - Token: " + token.getTokenNumber() + ", Counter: " + token.getCounter() + ", Status: " + token.getStatus());
                }
                System.out.println("=====================================================");
                return ResponseEntity.ok(completedTokens);
            }
        } catch (Exception ex) {
            System.out.println("ERROR retrieving completed tokens: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("=====================================================");
            return ResponseEntity.internalServerError()
                .body(Map.of("error", ex.getMessage()));
        }
    }

    @GetMapping("/cancelled-tokens")
    public ResponseEntity<?> getCancelledTokens(@RequestParam(name = "employeeId", required = false) Long employeeId) {
        System.out.println("============ GET CANCELLED TOKENS INVOKED ============");
        try {
            // If employeeId is provided, filter tokens by employee's assigned counter
            if (employeeId != null && employeeId > 0) {
                System.out.println("Filtering cancelled tokens for employee ID: " + employeeId);
                
                // Fetch employee details
                Optional<User> employeeOpt = userRepository.findById(employeeId);
                if (employeeOpt.isEmpty()) {
                    System.out.println("ERROR: Employee not found with ID: " + employeeId);
                    System.out.println("====================================================");
                    return ResponseEntity.badRequest()
                        .body(Map.of("error", "Employee not found"));
                }
                
                User employee = employeeOpt.get();
                Integer assignedCounter = employee.getAssignedCounter();
                
                if (assignedCounter == null) {
                    System.out.println("ERROR: Employee " + employeeId + " has no assigned counter");
                    System.out.println("====================================================");
                    return ResponseEntity.ok(List.of()); // Return empty list
                }
                
                System.out.println("Employee " + employee.getUsername() + " is assigned to counter: " + assignedCounter);
                
                // Get all cancelled tokens and filter by employee's counter
                List<TokenResponseDto> allCancelledTokens = queueService.getCancelledTokens();
                List<TokenResponseDto> filteredTokens = allCancelledTokens.stream()
                    .filter(token -> token.getAssignedCounter() != null && 
                            token.getAssignedCounter().equals(assignedCounter))
                    .collect(Collectors.toList());
                
                System.out.println("Successfully retrieved " + filteredTokens.size() + " cancelled tokens for counter " + assignedCounter);
                for (TokenResponseDto token : filteredTokens) {
                    System.out.println("  - Token: " + token.getTokenNumber() + ", Counter: " + token.getCounter() + ", Status: " + token.getStatus());
                }
                System.out.println("====================================================");
                return ResponseEntity.ok(filteredTokens);
            } else {
                // No employeeId provided - return all cancelled tokens
                List<TokenResponseDto> cancelledTokens = queueService.getCancelledTokens();
                System.out.println("Successfully retrieved " + cancelledTokens.size() + " cancelled tokens");
                for (TokenResponseDto token : cancelledTokens) {
                    System.out.println("  - Token: " + token.getTokenNumber() + ", Counter: " + token.getCounter() + ", Status: " + token.getStatus());
                }
                System.out.println("====================================================");
                return ResponseEntity.ok(cancelledTokens);
            }
        } catch (Exception ex) {
            System.out.println("ERROR retrieving cancelled tokens: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("====================================================");
            return ResponseEntity.internalServerError()
                .body(Map.of("error", ex.getMessage()));
        }
    }
}