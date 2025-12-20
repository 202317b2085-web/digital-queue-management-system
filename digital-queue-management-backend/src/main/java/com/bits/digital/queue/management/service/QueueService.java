package com.bits.digital.queue.management.service;

import com.bits.digital.queue.management.entity.TokenEntry;
import com.bits.digital.queue.management.dto.TokenResponseDto;
import com.bits.digital.queue.management.repository.TokenRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.stream.Collectors;

@Service
public class QueueService {

    @Autowired
    private TokenRepository tokenRepo;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired(required = false)
    private RebalanceService rebalanceService;

    @Autowired
    private com.bits.digital.queue.management.repository.BranchRepository branchRepository;

    @Autowired
    private com.bits.digital.queue.management.repository.ServiceRepository serviceRepository;

    // Simulated in-memory per-branch per-counter queue for fast ops (keeps in sync with DB).
    // key: branchId -> map(counterIndex -> Queue<TokenEntry id>)
    private final Map<Long, Map<Integer, Queue<Long>>> inMemoryQueues = new HashMap<>();

    // initialize counters per branch elsewhere (Admin sets counters count). For simplicity assume 3 counters each branch.
    private final int DEFAULT_COUNTERS = 3;

    // Create token and assign minimally loaded counter
    @Transactional
    public TokenEntry createToken(Long userId, Long branchId, String serviceCode) {
        // generate token number simple: BRANCHID-SERVICECODE-TIMESTAMP
        String tokenNumber = "T" + System.currentTimeMillis();
        TokenEntry token = new TokenEntry();
        token.setTokenNumber(tokenNumber);
        token.setServiceCode(serviceCode);  // Store the service code (DEPOSIT, WITHDRAWAL, SAVINGS, BALANCE)
        token.setBranchId(branchId);
        token.setUserId(userId);
        token.setStatus("WAITING");
        token.setQueuePosition(null); // Will be assigned by ensureQueuePositionsAssigned
        token.setNoShowTimeoutAt(null); // Will be set when token is called for service
        token.setHoldReason(null); // Initially no hold reason

        // choose counter with smallest queue
        Map<Integer, Queue<Long>> counters = inMemoryQueues.computeIfAbsent(branchId, b -> initCounters(DEFAULT_COUNTERS));
        int chosen = counters.entrySet().stream()
                .min(Comparator.comparingInt(e -> e.getValue().size()))
                .map(Map.Entry::getKey).orElse(1);
        token.setAssignedCounter(chosen);
        token.setCounter(chosen);
        token = tokenRepo.save(token);

        // push to in-memory queue
        counters.get(chosen).add(token.getId());

        // notify subscribers about queue update - topic per branch
        messagingTemplate.convertAndSend("/topic/branch." + branchId + ".queue", Map.of("action","NEW_TOKEN","token", token));

        return token;
    }

    private Map<Integer, Queue<Long>> initCounters(int n) {
        Map<Integer, Queue<Long>> m = new HashMap<>();
        for (int i = 1; i <= n; i++) m.put(i, new ConcurrentLinkedQueue<>());
        return m;
    }

    // Employee calls NEXT on a counter
    @Transactional
    public TokenEntry callNext(Long branchId, Integer counterIndex) {
        Map<Integer, Queue<Long>> counters = inMemoryQueues.computeIfAbsent(branchId, b -> initCounters(DEFAULT_COUNTERS));
        Queue<Long> q = counters.get(counterIndex);
        if (q == null) {
            System.out.println("ERROR: Invalid counter index requested: " + counterIndex + " for branch: " + branchId);
            return null;
        }
        Long nextId = q.poll();
        if (nextId == null) return null;
        TokenEntry token = tokenRepo.findById(nextId).orElse(null);
        if (token == null) return null;
        token.setStatus("ACTIVE");
        token.setUpdatedAt(java.time.Instant.now());
        tokenRepo.save(token);

        messagingTemplate.convertAndSend("/topic/branch." + branchId + ".queue", Map.of("action","CALL_NEXT","token", token));
        messagingTemplate.convertAndSend("/topic/user." + token.getUserId(), Map.of("action","YOUR_TURN", "token", token));
        return token;
    }

    @Transactional
    public void completeToken(Long tokenId) {
        TokenEntry token = tokenRepo.findById(tokenId)
            .orElseThrow(() -> new RuntimeException("Token not found with ID: " + tokenId));
        token.setStatus("COMPLETED");
        token.setUpdatedAt(java.time.Instant.now());
        tokenRepo.save(token);
        messagingTemplate.convertAndSend("/topic/branch." + token.getBranchId() + ".queue", Map.of("action","COMPLETED","token", token));
    }

    // QUEUE REBALANCER: scheduled every 10 seconds (adjust)
    @Scheduled(fixedDelay = 10000)
    @Transactional
    public void rebalanceQueues() {
        for (Long branchId : new HashSet<>(inMemoryQueues.keySet())) {
            Map<Integer, Queue<Long>> counters = inMemoryQueues.get(branchId);
            // find counters that are empty
            List<Integer> emptyCounters = counters.entrySet().stream()
                    .filter(e -> e.getValue().isEmpty())
                    .map(Map.Entry::getKey)
                    .collect(Collectors.toList());

            if (emptyCounters.isEmpty()) continue;

            // find counters with length > 1 (overloaded)
            List<Integer> overloaded = counters.entrySet().stream()
                    .filter(e -> e.getValue().size() > 1)
                    .sorted((a,b) -> Integer.compare(b.getValue().size(), a.getValue().size()))
                    .map(Map.Entry::getKey)
                    .collect(Collectors.toList());

            Iterator<Integer> emptyIt = emptyCounters.iterator();
            for (Integer sourceCounter : overloaded) {
                if (!emptyIt.hasNext()) break;
                Queue<Long> sourceQ = counters.get(sourceCounter);
                // move second element (index 1) — we want to keep the first in place, move the second to the empty counter
                if (sourceQ.size() >= 2) {
                    // pop first into temp, pop second to move, then push back first and remaining
                    Long first = sourceQ.poll();
                    Long second = sourceQ.poll();
                    // push back first so it remains at head
                    sourceQ.add(first);
                    // assign second to empty counter
                    Integer targetCounter = emptyIt.next();
                    counters.get(targetCounter).add(second);

                    // update DB assignedCounter for moved token
                    TokenEntry moved = tokenRepo.findById(second).orElse(null);
                    if (moved != null) {
                        moved.setAssignedCounter(targetCounter);
                        tokenRepo.save(moved);
                    }

                    // notify change
                    messagingTemplate.convertAndSend("/topic/branch." + branchId + ".queue",
                         Map.of("action","REBALANCE_MOVE", "from", sourceCounter, "to", targetCounter, "tokenId", second));
                }
            }
        }
    }

    /**
     * NO-SHOW CHECK: Scheduled every 30 seconds to detect customers who haven't arrived
     * and put them on hold. This triggers the reinsertion logic when they arrive.
     */
    @Scheduled(fixedDelay = 30000)
    @Transactional
    public void checkForNoShows() {
        if (rebalanceService != null) {
            try {
                rebalanceService.checkAndHandleNoShows();
            } catch (Exception ex) {
                System.out.println("ERROR during scheduled no-show check: " + ex.getClass().getName() + " - " + ex.getMessage());
            }
        }
    }

    // For startup: load existing waiting tokens into inMemoryQueues (call at app start)
    @Transactional
    public void loadWaitingTokensIntoMemory() {
        // load tokens with status WAITING
        List<TokenEntry> waiting = tokenRepo.findByBranchIdAndStatusOrderByCreatedAt(null, "WAITING"); // can't pass null; below we implement per branch
        // simplified: fetch all WAITING
        waiting = tokenRepo.findByBranchIdAndStatusOrderByCreatedAt(0L, "WAITING"); // placeholder, use custom repo method if needed
    }

    /**
     * Retrieve token status by token number and map to TokenResponseDto
     */
    @Transactional(readOnly = true)
    public TokenResponseDto getTokenStatus(String tokenNumber) {
        System.out.println("============ GET TOKEN STATUS DETAILED INVOKED ============");
        TokenEntry token = tokenRepo.findAll().stream()
            .filter(t -> t.getTokenNumber().equals(tokenNumber))
            .findFirst()
            .orElseThrow(() -> new RuntimeException("Token not found: " + tokenNumber));

        System.out.println("Token found: " + token.getTokenNumber() + " | Status: " + token.getStatus() + " | BranchId: " + token.getBranchId() + " | ServiceCode: " + token.getServiceCode());
        System.out.println("branchRepository is null: " + (branchRepository == null));
        System.out.println("serviceRepository is null: " + (serviceRepository == null));

        TokenResponseDto dto = new TokenResponseDto();
        dto.setId(token.getId());
        dto.setTokenNumber(token.getTokenNumber());
        dto.setStatus(token.getStatus());
        dto.setCounter(token.getCounter() != null ? String.valueOf(token.getCounter()) : "Counter-" + (token.getAssignedCounter() != null ? token.getAssignedCounter() : 1));
        dto.setUserId(token.getUserId());
        dto.setServiceCode(token.getServiceCode());  // Set serviceCode for fallback
        dto.setAssignedCounter(token.getAssignedCounter());  // Set assignedCounter for fallback

        // Fetch branch name
        String branchName = null;
        if (token.getBranchId() != null) {
            try {
                System.out.println("Attempting to fetch branch with ID: " + token.getBranchId());
                branchName = branchRepository.findById(token.getBranchId())
                    .map(branch -> {
                        System.out.println("Branch found: " + branch.getName());
                        return branch.getName();
                    })
                    .orElse(null);
                System.out.println("Final branch name: " + branchName);
            } catch (Exception e) {
                System.out.println("Error fetching branch: " + e.getMessage());
                e.printStackTrace();
            }
        } else {
            System.out.println("Branch ID is null for token: " + token.getTokenNumber());
        }
        dto.setBranchName(branchName != null ? branchName : "");

        // Fetch service name from service code
        String serviceType = null;
        if (token.getServiceCode() != null) {
            try {
                System.out.println("Attempting to fetch service with code: " + token.getServiceCode());
                serviceType = serviceRepository.findByCode(token.getServiceCode())
                    .map(service -> {
                        System.out.println("Service found: " + service.getName());
                        return service.getName();
                    })
                    .orElse(null);
                System.out.println("Final service type: " + serviceType);
                if (serviceType == null) {
                    serviceType = token.getServiceCode();
                    System.out.println("Service not found, using code as fallback: " + serviceType);
                }
            } catch (Exception e) {
                System.out.println("Error fetching service: " + e.getMessage());
                e.printStackTrace();
                serviceType = token.getServiceCode();
            }
        } else {
            System.out.println("Service code is null for token: " + token.getTokenNumber());
        }
        dto.setServiceType(serviceType != null ? serviceType : "");

        // Calculate queue position and length
        Integer queuePosition = token.getQueuePosition();
        if (queuePosition == null) {
            // Calculate position based on all WAITING tokens for this counter
            if (token.getBranchId() != null && token.getAssignedCounter() != null) {
                List<TokenEntry> waitingTokens = tokenRepo.findAll().stream()
                        .filter(t -> t.getBranchId().equals(token.getBranchId()) 
                                && t.getAssignedCounter().equals(token.getAssignedCounter()) 
                                && "WAITING".equals(t.getStatus()))
                        .sorted(Comparator.comparingLong(t -> t.getCreatedAt().toEpochMilli()))
                        .collect(Collectors.toList());
                queuePosition = waitingTokens.indexOf(token) + 1;
                if (queuePosition <= 0) queuePosition = 1;
                System.out.println("Queue position calculated: " + queuePosition + " out of " + waitingTokens.size());
            } else {
                queuePosition = 1;
            }
        }
        dto.setQueuePosition(queuePosition > 0 ? queuePosition : 1);

        // Calculate queue length
        int queueLength = 1;
        if (token.getBranchId() != null && token.getAssignedCounter() != null) {
            queueLength = (int) tokenRepo.findAll().stream()
                    .filter(t -> t.getBranchId().equals(token.getBranchId()) 
                            && t.getAssignedCounter().equals(token.getAssignedCounter()) 
                            && "WAITING".equals(t.getStatus()))
                    .count();
        }
        queueLength = queueLength > 0 ? queueLength : 1;
        dto.setQueueLength(queueLength);
        System.out.println("Queue length: " + queueLength);

        // Estimated wait time (5 minutes per position)
        int estimatedWaitTime = (dto.getQueuePosition() != null ? dto.getQueuePosition() : 1) * 5;
        dto.setEstimatedWaitTime(estimatedWaitTime > 0 ? estimatedWaitTime : 5);
        System.out.println("Estimated wait time: " + estimatedWaitTime + " minutes");

        // Updated at timestamp
        String updatedAt = token.getUpdatedAt() != null ? token.getUpdatedAt().toString() : java.time.Instant.now().toString();
        dto.setUpdatedAt(updatedAt);
        System.out.println("Updated at: " + updatedAt);
        System.out.println("=========================================================");

        return dto;
    }

    /**
     * Get all pending (WAITING) tokens mapped to TokenResponseDto
     */
    @Transactional(readOnly = true)
    public List<TokenResponseDto> getPendingTokens() {
        return tokenRepo.findAll().stream()
                .filter(t -> "WAITING".equals(t.getStatus()))
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    /**
     * Get all held (HOLD) tokens only mapped to TokenResponseDto
     */
    @Transactional(readOnly = true)
    public List<TokenResponseDto> getHeldTokens() {
        return tokenRepo.findAll().stream()
            .filter(t -> "HOLD".equals(t.getStatus()))
            .map(this::mapToDto)
            .collect(Collectors.toList());
    }

    /**
     * Get all completed and cancelled tokens (for completed tokens page)
     */
    @Transactional(readOnly = true)
    public List<TokenResponseDto> getCompletedTokens() {
        return tokenRepo.findAll().stream()
                .filter(t -> "COMPLETED".equals(t.getStatus()))
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    /**
     * Get all cancelled tokens only
     */
    @Transactional(readOnly = true)
    public List<TokenResponseDto> getCancelledTokens() {
        return tokenRepo.findAll().stream()
                .filter(t -> "CANCELLED".equals(t.getStatus()))
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    /**
     * Serve the next customer on a given counter (call next token from queue)
     */
    @Transactional
    public TokenResponseDto assignNextToken(Long counterId) {
        // Find all WAITING tokens and serve the first one
        TokenEntry token = tokenRepo.findAll().stream()
                .filter(t -> "WAITING".equals(t.getStatus()))
                .findFirst()
                .orElse(null);

        if (token == null) {
            System.out.println("⚠️  No waiting tokens found in queue");
            return null;
        }

        token.setStatus("ACTIVE");
        // convert Long counterId to Integer counter field
        token.setCounter(counterId != null ? Integer.valueOf(counterId.intValue()) : null);
        token.setUpdatedAt(java.time.Instant.now());
        tokenRepo.save(token);

        messagingTemplate.convertAndSend("/topic/branch." + token.getBranchId() + ".queue",
                Map.of("action", "CALL_NEXT", "token", token));
        messagingTemplate.convertAndSend("/topic/user." + token.getUserId(),
                Map.of("action", "YOUR_TURN", "token", token));

        return mapToDto(token);
    }

    /**
     * Transfer a token to a different counter.
     * The token will become WAITING for the target counter and be appended to its queue.
     */
    @Transactional
    public TokenResponseDto transferToken(Long tokenId, Integer targetCounter) {
        try {
            TokenEntry token = tokenRepo.findById(tokenId).orElseThrow(() -> new RuntimeException("Token not found: " + tokenId));

            // Remove token from any in-memory queue it may be present in
            for (Map<Integer, Queue<Long>> counters : inMemoryQueues.values()) {
                for (Queue<Long> q : counters.values()) {
                    q.remove(tokenId);
                }
            }

            // Append to target in-memory queue for the token's branch
            Long branchId = token.getBranchId();
            Map<Integer, Queue<Long>> counters = inMemoryQueues.computeIfAbsent(branchId, b -> initCounters(DEFAULT_COUNTERS));
            Queue<Long> targetQ = counters.get(targetCounter);
            if (targetQ == null) {
                // If target counter not present, initialize more counters if needed
                counters.putIfAbsent(targetCounter, new ConcurrentLinkedQueue<>());
                targetQ = counters.get(targetCounter);
            }
            targetQ.add(tokenId);

            // Assign token to target counter and set status to WAITING and queuePosition appended
            token.setAssignedCounter(targetCounter);
            // counter is stored as Integer in TokenEntry
            token.setCounter(targetCounter);
            token.setStatus("WAITING");
            token.setHoldReason(null);
            token.setNoShowTimeoutAt(null);
            token.setUpdatedAt(java.time.Instant.now());

            // Determine queue position (append to end)
            List<TokenEntry> waiting = tokenRepo.findByAssignedCounterAndStatusOrderByQueuePosition(targetCounter, "WAITING");
            int pos = (waiting != null ? waiting.size() : 0) + 1;
            token.setQueuePosition(pos);

            tokenRepo.save(token);

            // Notify subscribers about transfer
            messagingTemplate.convertAndSend("/topic/branch." + token.getBranchId() + ".queue",
                    Map.of("action", "TRANSFER", "token", token, "to", targetCounter));

            return mapToDto(token);
        } catch (Exception ex) {
            System.out.println("ERROR in transferToken: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            throw ex;
        }
    }

    /**
     * Put a token on hold
     */
        @Transactional
        public TokenResponseDto holdToken(Long tokenId) {
        System.out.println("QueueService.holdToken invoked for tokenId: " + tokenId);
        TokenEntry token = tokenRepo.findById(tokenId)
            .orElseThrow(() -> new RuntimeException("Token not found: " + tokenId));

        System.out.println("Found token before hold -> id: " + token.getId() + ", tokenNumber: " + token.getTokenNumber() + ", status: " + token.getStatus());

        token.setStatus("HOLD");
        token.setUpdatedAt(java.time.Instant.now());
        token = tokenRepo.save(token);

        System.out.println("Token saved after hold -> id: " + token.getId() + ", tokenNumber: " + token.getTokenNumber() + ", status: " + token.getStatus());

        messagingTemplate.convertAndSend("/topic/branch." + token.getBranchId() + ".queue",
            Map.of("action", "HOLD", "token", token));
        messagingTemplate.convertAndSend("/topic/user." + token.getUserId(),
            Map.of("action", "TOKEN_HOLD", "token", token));

        // Return DTO for immediate frontend consumption
        return mapToDto(token);
        }

    /**
     * Helper method to map TokenEntry to TokenResponseDto
     */
    private TokenResponseDto mapToDto(TokenEntry token) {
        TokenResponseDto dto = new TokenResponseDto();
        dto.setId(token.getId());
        dto.setTokenNumber(token.getTokenNumber());
        dto.setStatus(token.getStatus());
        dto.setCounter(token.getCounter() != null ? String.valueOf(token.getCounter()) : null);
        dto.setUserId(token.getUserId());
        dto.setServiceCode(token.getServiceCode());
        dto.setAssignedCounter(token.getAssignedCounter());
        
        // Set updatedAt as ISO string
        if (token.getUpdatedAt() != null) {
            dto.setUpdatedAt(token.getUpdatedAt().toString());
        }
        
        // Fetch and set branch name
        if (token.getBranchId() != null) {
            try {
                var branch = branchRepository.findById(token.getBranchId());
                if (branch.isPresent()) {
                    dto.setBranchName(branch.get().getName());
                }
            } catch (Exception e) {
                // If branch lookup fails, leave branchName as null
            }
        }
        
        // Fetch and set service type (name) based on serviceCode
        if (token.getServiceCode() != null && !token.getServiceCode().isEmpty()) {
            try {
                var service = serviceRepository.findByCode(token.getServiceCode());
                if (service.isPresent()) {
                    dto.setServiceType(service.get().getName());
                } else {
                    // Fallback: use serviceCode as serviceType if service not found
                    dto.setServiceType(token.getServiceCode());
                }
            } catch (Exception e) {
                // Fallback: use serviceCode as serviceType
                dto.setServiceType(token.getServiceCode());
            }
        } else {
            // If no serviceCode, set a default value
            dto.setServiceType("General Service");
        }
        
        // Set queue position and calculate queue length
        if (token.getQueuePosition() != null) {
            dto.setQueuePosition(token.getQueuePosition());
        }
        
        // Calculate queue length and estimated wait time for WAITING tokens
        if ("WAITING".equals(token.getStatus()) && token.getAssignedCounter() != null && token.getBranchId() != null) {
            try {
                // Get all WAITING tokens for this counter to calculate queue length
                List<TokenEntry> queueForCounter = tokenRepo.findByBranchIdAndAssignedCounterAndStatus(
                    token.getBranchId(), 
                    token.getAssignedCounter(), 
                    "WAITING"
                );
                dto.setQueueLength(queueForCounter.size());
                
                // Estimate wait time: assume 2 minutes per customer
                int estimatedTime = queueForCounter.size() * 2;
                dto.setEstimatedWaitTime(estimatedTime);
            } catch (Exception e) {
                // If calculation fails, leave as null
            }
        }
        
        return dto;
    }
}