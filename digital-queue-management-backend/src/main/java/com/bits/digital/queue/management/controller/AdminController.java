package com.bits.digital.queue.management.controller;

import com.bits.digital.queue.management.dto.QueueStatusDto;
import com.bits.digital.queue.management.dto.ManualRebalanceRequest;
import com.bits.digital.queue.management.entity.TokenEntry;
import com.bits.digital.queue.management.entity.RebalancingHistory;
import com.bits.digital.queue.management.repository.TokenRepository;
import com.bits.digital.queue.management.service.RebalanceService;
import com.fasterxml.jackson.core.JsonProcessingException;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.Instant;
import java.util.Comparator;
import com.bits.digital.queue.management.repository.BranchRepository;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = { "http://localhost:3000", "http://localhost:4200" })
public class AdminController {

    private final TokenRepository tokenRepository;
    private final RebalanceService rebalanceService;
    private final BranchRepository branchRepository;

    public AdminController(TokenRepository tokenRepository, RebalanceService rebalanceService,
            BranchRepository branchRepository) {
        this.tokenRepository = tokenRepository;
        this.rebalanceService = rebalanceService;
        this.branchRepository = branchRepository;
    }

    @GetMapping("/queues")
    public List<QueueStatusDto> getAllQueues() {
        System.out.println("============ GET ALL QUEUES INVOKED ============");
        try {
            List<TokenEntry> allTokens = tokenRepository.findAll();
            System.out.println("Retrieved " + allTokens.size() + " total tokens from database");

            // Group tokens by counter and create queue status with queue length
            var queuesByCounter = allTokens.stream()
                    .collect(Collectors.groupingBy(t -> t.getCounter() != null ? t.getCounter() : 0));

            List<QueueStatusDto> queues = allTokens.stream()
                    .map(t -> {
                        Integer counter = t.getCounter() != null ? t.getCounter() : 0;
                        int queueLength = (int) queuesByCounter.get(counter).stream()
                                .filter(token -> !token.getStatus().equalsIgnoreCase("COMPLETED") &&
                                        !token.getStatus().equalsIgnoreCase("CANCELLED"))
                                .count();
                        return new QueueStatusDto(t.getTokenNumber(), counter, t.getStatus(), queueLength);
                    })
                    .collect(Collectors.toList());

            System.out.println("Successfully converted " + queues.size() + " tokens to queue status DTOs");
            for (QueueStatusDto queue : queues) {
                System.out.println("  - Token: " + queue.getTokenNumber() + ", Counter: " + queue.getCounter() +
                        ", Status: " + queue.getStatus() + ", QueueLength: " + queue.getQueueLength());
            }
            System.out.println("==============================================");
            return queues;
        } catch (Exception ex) {
            System.out.println("ERROR retrieving all queues: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("==============================================");
            throw ex;
        }
    }

    @PostMapping("/rebalance")
    public String triggerRebalance() {
        System.out.println("============ TRIGGER REBALANCE INVOKED ============");
        try {
            System.out.println("Starting queue rebalancing process...");
            rebalanceService.rebalanceQueues();
            System.out.println("Queue rebalancing completed successfully");
            System.out.println("==================================================");
            return "Rebalancing triggered successfully!";
        } catch (Exception ex) {
            System.out.println("ERROR during rebalance: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("==================================================");
            throw ex;
        }
    }

    @PostMapping("/rebalancing")
    public ResponseEntity<Map<String, Object>> createManualRebalance(@RequestBody ManualRebalanceRequest request) {
        System.out.println("============ CREATE MANUAL REBALANCE INVOKED ============");
        try {
            if (request == null) {
                System.out.println("ERROR: Request body is null");
                return ResponseEntity.badRequest().body(Map.of(
                        "error", "Request body cannot be empty",
                        "required_fields",
                        "tokenId (Long), fromCounter (Integer), toCounter (Integer), reason (String)"));
            }

            System.out.println("Manual rebalance request: " + request);

            // Validate request
            if (request.getTokenId() == null) {
                System.out.println("ERROR: tokenId is required");
                return ResponseEntity.badRequest().body(Map.of(
                        "error", "Field 'tokenId' is required and cannot be null"));
            }
            if (request.getFromCounter() == null) {
                System.out.println("ERROR: fromCounter is required");
                return ResponseEntity.badRequest().body(Map.of(
                        "error", "Field 'fromCounter' is required and cannot be null"));
            }
            if (request.getToCounter() == null) {
                System.out.println("ERROR: toCounter is required");
                return ResponseEntity.badRequest().body(Map.of(
                        "error", "Field 'toCounter' is required and cannot be null"));
            }

            // Get token from database
            TokenEntry token = tokenRepository.findById(request.getTokenId())
                    .orElse(null);

            if (token == null) {
                System.out.println("ERROR: Token not found with ID: " + request.getTokenId());
                return ResponseEntity.notFound().build();
            }

            // Create RebalancingHistory record
            RebalancingHistory history = new RebalancingHistory();
            history.setTokenId(request.getTokenId());
            history.setTokenNumber(token.getTokenNumber());
            history.setFromCounter(request.getFromCounter());
            history.setToCounter(request.getToCounter());
            history.setReason(request.getReason() != null ? request.getReason() : "MANUAL_REBALANCE");
            history.setBranchId(token.getBranchId());

            // Save history
            rebalanceService.saveRebalancingHistory(history);

            // Update token counter assignment
            token.setCounter(request.getToCounter());
            tokenRepository.save(token);

            System.out.println("Successfully created manual rebalance record for token: " + token.getTokenNumber());
            System.out.println("========================================================");

            return ResponseEntity.ok(Map.of(
                    "id", history.getId(),
                    "tokenId", history.getTokenId(),
                    "tokenNumber", history.getTokenNumber(),
                    "fromCounter", history.getFromCounter(),
                    "toCounter", history.getToCounter(),
                    "reason", history.getReason(),
                    "rebalancedAt", history.getRebalancedAt(),
                    "message", "Manual rebalance created successfully"));
        } catch (IllegalArgumentException ex) {
            System.out.println("ERROR: Invalid argument - " + ex.getMessage());
            return ResponseEntity.badRequest().body(Map.of(
                    "error", "Invalid argument",
                    "details", ex.getMessage()));
        } catch (Exception ex) {
            System.out.println("ERROR creating manual rebalance: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("========================================================");
            return ResponseEntity.internalServerError().body(Map.of(
                    "error", ex.getMessage()));
        }
    }

    @PostMapping("/rebalancing/trigger")
    public ResponseEntity<Map<String, Object>> triggerManualRebalance() {
        System.out.println("============ TRIGGER MANUAL REBALANCE INVOKED ============");
        try {
            System.out.println("Starting manual queue rebalancing process...");
            rebalanceService.rebalanceQueues();
            System.out.println("Queue rebalancing completed successfully");
            System.out.println("=========================================================");

            // Get updated status
            Map<String, Object> status = rebalanceService.getRebalancingStatus();

            // Get the latest rebalancing record ID
            Long latestRebalancingId = rebalanceService.getLatestRebalancingId();

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Rebalancing triggered successfully!",
                    "rebalancingId", latestRebalancingId,
                    "status", status,
                    "timestamp", System.currentTimeMillis()));
        } catch (Exception ex) {
            System.out.println(
                    "ERROR during manual rebalance trigger: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("=========================================================");
            return ResponseEntity.internalServerError().body(Map.of(
                    "success", false,
                    "error", ex.getMessage(),
                    "timestamp", System.currentTimeMillis()));
        }
    }

    @GetMapping("/rebalancing/{rebalancingId}")
    public ResponseEntity<?> getRebalancingById(@PathVariable("rebalancingId") Long rebalancingId) {
        System.out.println("============ GET REBALANCING BY ID INVOKED ============");
        System.out.println("Rebalancing ID: " + rebalancingId);
        try {
            if (rebalancingId == null || rebalancingId <= 0) {
                System.out.println("ERROR: Invalid rebalancing ID");
                return ResponseEntity.badRequest().body(Map.of(
                        "success", false,
                        "error", "Invalid rebalancing ID"));
            }

            RebalancingHistory rebalancing = rebalanceService.getRebalancingHistoryById(rebalancingId);

            if (rebalancing == null) {
                System.out.println("ERROR: Rebalancing not found with ID: " + rebalancingId);
                return ResponseEntity.notFound().build();
            }

            System.out.println("Successfully retrieved rebalancing: " + rebalancingId);
            System.out.println("===================================================");
            return ResponseEntity.ok(rebalancing);
        } catch (Exception ex) {
            System.out.println("ERROR retrieving rebalancing: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("===================================================");
            return ResponseEntity.internalServerError().body(Map.of(
                    "success", false,
                    "error", "Failed to retrieve rebalancing record",
                    "details", ex.getMessage(),
                    "timestamp", System.currentTimeMillis()));
        }
    }

    @DeleteMapping("/rebalancing/{rebalancingId}")
    public ResponseEntity<Map<String, Object>> deleteRebalancing(@PathVariable("rebalancingId") Long rebalancingId) {
        System.out.println("============ DELETE REBALANCING INVOKED ============");
        System.out.println("Rebalancing ID: " + rebalancingId);
        try {
            if (rebalancingId == null || rebalancingId <= 0) {
                System.out.println("ERROR: Invalid rebalancing ID");
                return ResponseEntity.badRequest().body(Map.of(
                        "success", false,
                        "error", "Invalid rebalancing ID"));
            }

            RebalancingHistory rebalancing = rebalanceService.getRebalancingHistoryById(rebalancingId);

            if (rebalancing == null) {
                System.out.println("ERROR: Rebalancing not found with ID: " + rebalancingId);
                return ResponseEntity.notFound().build();
            }

            rebalanceService.deleteRebalancingHistory(rebalancingId);
            System.out.println("Successfully deleted rebalancing: " + rebalancingId);
            System.out.println("====================================================");

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Rebalancing record deleted successfully",
                    "rebalancingId", rebalancingId,
                    "timestamp", System.currentTimeMillis()));
        } catch (Exception ex) {
            System.out.println("ERROR deleting rebalancing: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("====================================================");
            return ResponseEntity.internalServerError().body(Map.of(
                    "success", false,
                    "error", ex.getMessage()));
        }
    }

    @GetMapping("/tokens")
    public List<TokenEntry> getAllTokens() {
        System.out.println("============ GET ALL TOKENS INVOKED ============");
        try {
            List<TokenEntry> allTokens = tokenRepository.findAll();
            System.out.println("Successfully retrieved " + allTokens.size() + " tokens from database");
            for (TokenEntry token : allTokens) {
                if (token != null) {
                    System.out.println("  - Token ID: " + token.getId() + ", Number: " + token.getTokenNumber() +
                            ", User: " + token.getUserId() + ", Status: " + token.getStatus() +
                            ", Counter: " + token.getCounter());
                }
            }
            System.out.println("==============================================");
            return allTokens;
        } catch (Exception ex) {
            System.out.println("ERROR retrieving all tokens: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("==============================================");
            throw ex;
        }
    }

    @GetMapping("/token-history")
    public ResponseEntity<List<TokenEntry>> getTokenHistory(
            @RequestParam(name = "status", required = false) String status,
            @RequestParam(name = "tokenNumber", required = false) String tokenNumber,
            @RequestParam(name = "from", required = false) String from,
            @RequestParam(name = "to", required = false) String to,
            @RequestParam(name = "page", required = false, defaultValue = "0") Integer page,
            @RequestParam(name = "size", required = false, defaultValue = "50") Integer size) {
        System.out.println("============ GET TOKEN HISTORY INVOKED ===========");
        try {
            // If tokenNumber provided, return exact match
            if (tokenNumber != null && !tokenNumber.isBlank()) {
                var opt = tokenRepository.findByTokenNumber(tokenNumber);
                if (opt.isPresent()) {
                    return ResponseEntity.ok(List.of(opt.get()));
                } else {
                    return ResponseEntity.ok(List.of());
                }
            }

            boolean hasFilters = (status != null && !status.isBlank()) || (from != null && !from.isBlank())
                    || (to != null && !to.isBlank());

            List<TokenEntry> results;
            if (!hasFilters) {
                // No filters: use pageable to avoid returning massive datasets
                var pageable = org.springframework.data.domain.PageRequest.of(Math.max(0, page), Math.max(1, size),
                        org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC,
                                "createdAt"));
                var p = tokenRepository.findAll(pageable);
                results = p.getContent();
            } else {
                // With filters: load all and filter in-memory (acceptable for moderate
                // datasets)
                List<TokenEntry> all = tokenRepository.findAll();

                Instant fromInstant = null;
                Instant toInstant = null;
                try {
                    if (from != null && !from.isBlank()) {
                        LocalDate ld = LocalDate.parse(from);
                        fromInstant = ld.atStartOfDay().toInstant(ZoneOffset.UTC);
                    }
                    if (to != null && !to.isBlank()) {
                        LocalDate ld2 = LocalDate.parse(to);
                        // end of day inclusive (approximate to one second before next day)
                        toInstant = ld2.plusDays(1).atStartOfDay().toInstant(ZoneOffset.UTC).minusSeconds(1);
                    }
                } catch (Exception ex) {
                    System.out.println("WARNING: Failed to parse from/to dates: " + ex.getMessage());
                }

                // copy to effectively-final locals for use inside lambda
                final Instant fFromInstant = fromInstant;
                final Instant fToInstant = toInstant;

                results = all.stream()
                        .filter(t -> {
                            if (status != null && !status.isBlank()) {
                                if (t.getStatus() == null || !t.getStatus().equalsIgnoreCase(status))
                                    return false;
                            }
                            if (fFromInstant != null) {
                                if (t.getCreatedAt() == null || t.getCreatedAt().isBefore(fFromInstant))
                                    return false;
                            }
                            if (fToInstant != null) {
                                if (t.getCreatedAt() == null || t.getCreatedAt().isAfter(fToInstant))
                                    return false;
                            }
                            return true;
                        })
                        .sorted(Comparator
                                .comparing(TokenEntry::getCreatedAt, Comparator.nullsLast(Comparator.naturalOrder()))
                                .reversed())
                        .collect(Collectors.toList());

                // apply simple pagination on filtered results
                int fromIndex = Math.max(0, Math.min(results.size(), page * size));
                int toIndex = Math.max(0, Math.min(results.size(), fromIndex + size));
                results = results.subList(fromIndex, toIndex);
            }

            // Populate branchName on TokenEntry objects when available
            if (results != null) {
                for (TokenEntry t : results) {
                    try {
                        if (t != null && t.getBranchId() != null) {
                            branchRepository.findById(t.getBranchId()).ifPresent(b -> t.setBranchName(b.getName()));
                        }
                    } catch (Exception e) {
                        // don't fail entire request for branch lookup errors
                        System.out.println("Warning: failed to resolve branch for token "
                                + (t != null ? t.getTokenNumber() : "unknown") + ": " + e.getMessage());
                    }
                }
            }

            System.out.println("Retrieved token history records: " + results.size());
            System.out.println("====================================================");
            return ResponseEntity.ok(results);
        } catch (Exception ex) {
            System.out.println("ERROR retrieving token history: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("====================================================");
            return ResponseEntity.internalServerError().body(List.of());
        }
    }

    @GetMapping("/rebalancing/status")
    public ResponseEntity<Map<String, Object>> getRebalancingStatus() {
        System.out.println("============ GET REBALANCING STATUS INVOKED ============");
        try {
            Map<String, Object> status = rebalanceService.getRebalancingStatus();
            System.out.println("Successfully retrieved rebalancing status");
            System.out.println("=======================================================");
            return ResponseEntity.ok(status);
        } catch (Exception ex) {
            System.out.println(
                    "ERROR retrieving rebalancing status: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("=======================================================");
            throw ex;
        }
    }

    @GetMapping("/rebalancing/history")
    public ResponseEntity<List<RebalancingHistory>> getRebalancingHistory() {
        System.out.println("============ GET REBALANCING HISTORY INVOKED ============");
        try {
            List<RebalancingHistory> history = rebalanceService.getRebalancingHistory();
            System.out.println("Successfully retrieved " + history.size() + " rebalancing history records");
            System.out.println("========================================================");
            return ResponseEntity.ok(history);
        } catch (Exception ex) {
            System.out.println(
                    "ERROR retrieving rebalancing history: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("========================================================");
            throw ex;
        }
    }

    @PostMapping("/rebalancing/auto-rebalance")
    public ResponseEntity<String> setAutoRebalance(@RequestParam(name = "enabled", required = true) boolean enabled) {
        System.out.println("============ SET AUTO REBALANCE INVOKED ============");
        System.out.println("Enabled parameter: " + enabled);
        try {
            if (rebalanceService == null) {
                System.out.println("ERROR: RebalanceService is null");
                return ResponseEntity.status(500).body("RebalanceService not initialized");
            }

            System.out.println("Calling rebalanceService.setAutoRebalanceEnabled(" + enabled + ")");
            rebalanceService.setAutoRebalanceEnabled(enabled);

            String message = "Auto rebalance " + (enabled ? "enabled" : "disabled") + " successfully";
            System.out.println(message);
            System.out.println("===================================================");
            return ResponseEntity.ok(message);
        } catch (Exception ex) {
            System.out.println("ERROR setting auto rebalance: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("===================================================");
            return ResponseEntity.status(500).body("Error: " + ex.getMessage());
        }
    }

    @PostMapping("/rebalancing/frequency")
    public ResponseEntity<String> setRebalanceFrequency(
            @RequestParam(name = "intervalSeconds", required = true) int intervalSeconds) {
        System.out.println("============ SET REBALANCE FREQUENCY INVOKED ============");
        System.out.println("Interval parameter: " + intervalSeconds);
        try {
            if (rebalanceService == null) {
                System.out.println("ERROR: RebalanceService is null");
                return ResponseEntity.status(500).body("RebalanceService not initialized");
            }

            System.out.println("Calling rebalanceService.setAutoRebalanceInterval(" + intervalSeconds + ")");
            rebalanceService.setAutoRebalanceInterval(intervalSeconds);

            String message = "Rebalance frequency set to " + intervalSeconds + " seconds successfully";
            System.out.println(message);
            System.out.println("======================================================");
            return ResponseEntity.ok(message);
        } catch (Exception ex) {
            System.out
                    .println("ERROR setting rebalance frequency: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            System.out.println("======================================================");
            return ResponseEntity.status(500).body("Error: " + ex.getMessage());
        }
    }
}
