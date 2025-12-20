package com.bits.digital.queue.management.service;

import com.bits.digital.queue.management.entity.TokenEntry;
import com.bits.digital.queue.management.entity.RebalancingHistory;
import com.bits.digital.queue.management.repository.TokenRepository;
import com.bits.digital.queue.management.repository.RebalancingHistoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.LinkedList;
import java.util.stream.Collectors;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

@Service
public class RebalanceService {

    private final TokenRepository tokenRepository;
    private final RebalancingHistoryRepository rebalancingHistoryRepository;

    // No-show timeout in seconds (configurable via application.yml)
    // Default: 5 minutes = 300 seconds
    @Value("${queue.no-show.timeout-seconds:300}")
    private long noShowTimeoutSeconds;

    // Reinsertion target position (1-based). Default 7 as per business rule.
    @Value("${queue.reinsertion.position:7}")
    private int reinsertionTargetPosition;

    // Rebalancing configuration
    @Value("${queue.rebalance.enabled:true}")
    private boolean rebalanceEnabled;

    @Value("${queue.rebalance.interval-seconds:10}")
    private int rebalanceIntervalSeconds;

    // Track rebalancing state
    private boolean autoRebalanceEnabled = true;
    private int autoRebalanceInterval = 10;
    private Instant lastRebalanceTime;
    private long totalTokensMoved = 0;

    public RebalanceService(TokenRepository tokenRepository, RebalancingHistoryRepository rebalancingHistoryRepository) {
        this.tokenRepository = tokenRepository;
        this.rebalancingHistoryRepository = rebalancingHistoryRepository;
        this.lastRebalanceTime = Instant.now();
    }

    /**
     * Ensure every waiting token at the given counter has a non-null, sequential `queuePosition`.
     * If positions are missing or inconsistent, reassign positions based on `createdAt` ordering.
     */
    private void ensureQueuePositionsAssigned(Integer counterIdx) {
        List<TokenEntry> byPos = tokenRepository.findByAssignedCounterAndStatusOrderByQueuePosition(counterIdx, "WAITING");

        boolean needAssign = false;
        if (byPos == null || byPos.isEmpty()) {
            needAssign = true;
        } else {
            int expected = 1;
            for (TokenEntry t : byPos) {
                Integer p = t.getQueuePosition();
                if (p == null || p != expected) { // null or gap/mismatch
                    needAssign = true;
                    break;
                }
                expected++;
            }
        }

        if (needAssign) {
            List<TokenEntry> waitingByCreated = tokenRepository.findByAssignedCounterAndStatusOrderByCreatedAt(counterIdx, "WAITING");
            int pos = 1;
            for (TokenEntry t : waitingByCreated) {
                t.setQueuePosition(pos++);
            }
            tokenRepository.saveAll(waitingByCreated);
            System.out.println("Assigned queuePosition for counter " + counterIdx + " to " + (pos-1) + " tokens.");
        }
    }

    /**
     * When one counter becomes empty, pull a customer from another counter.
     */
    public void rebalanceQueues() {
        try {
            // Prefer rebalancing by numeric assignedCounter index (more robust than string names)
            List<Integer> counters = tokenRepository.findDistinctAssignedCounters();
            System.out.println("=== REBALANCE START === foundCounters=" + (counters == null ? 0 : counters.size()) + " -> " + counters);

            // compute waiting counts per counter
            Map<Integer, Long> counts = new HashMap<>();
            long totalWaiting = 0L;
            for (Integer c : counters) {
                long cnt = tokenRepository.countByAssignedCounterAndStatus(c, "WAITING");
                counts.put(c, cnt);
                totalWaiting += cnt;
            }

            if (totalWaiting == 0) {
                System.out.println("No waiting tokens to rebalance");
                return;
            }

            int n = counters.size();
            int base = (int) (totalWaiting / n);
            int rem = (int) (totalWaiting % n);

            // desired tokens per counter: distribute remainder (+1) to first `rem` counters
            Map<Integer, Integer> desired = new HashMap<>();
            for (Integer c : counters) {
                int want = base + (rem > 0 ? 1 : 0);
                if (rem > 0) rem--;
                desired.put(c, want);
            }

            System.out.println("Total waiting=" + totalWaiting + ", desired distribution=" + desired);

            // build list of underloaded targets (each entry represents one slot to fill)
            LinkedList<Integer> underloaded = new LinkedList<>();
            for (Integer c : counters) {
                int have = counts.getOrDefault(c, 0L).intValue();
                int want = desired.getOrDefault(c, 0);
                int need = want - have;
                if (need > 0) {
                    for (int i = 0; i < need; i++) underloaded.add(c);
                }
            }

            // Move tokens from overloaded counters to underloaded slots
            for (Integer src : counters) {
                int have = counts.getOrDefault(src, 0L).intValue();
                int want = desired.getOrDefault(src, 0);
                int toMove = have - want;
                if (toMove <= 0) continue;

                System.out.println("Source counter " + src + " overloaded: have=" + have + ", want=" + want + ", toMove=" + toMove);
                // Ensure explicit queue positions exist for source counter
                ensureQueuePositionsAssigned(src);

                Pageable page = PageRequest.of(0, toMove);
                List<TokenEntry> tokens = tokenRepository.findByAssignedCounterAndStatusOrderByQueuePosition(src, "WAITING", page);
                for (TokenEntry t : tokens) {
                    if (underloaded.isEmpty()) break;
                    Integer target = underloaded.removeFirst();
                    Integer oldAssigned = t.getAssignedCounter();

                    // Ensure positions for target counter so we can append at end
                    ensureQueuePositionsAssigned(target);
                    // Compute new position: append to end
                    List<TokenEntry> targetWaiting = tokenRepository.findByAssignedCounterAndStatusOrderByQueuePosition(target, "WAITING");
                    int newPos = targetWaiting.size() + 1;

                    t.setAssignedCounter(target);
                    t.setCounter(target); // now an Integer
                    t.setQueuePosition(newPos);
                    t.setUpdatedAt(Instant.now());
                    tokenRepository.save(t);
                    
                    // Record in rebalancing history
                    RebalancingHistory history = new RebalancingHistory();
                    history.setTokenId(t.getId());
                    history.setTokenNumber(t.getTokenNumber());
                    history.setFromCounter(oldAssigned);
                    history.setToCounter(target);
                    history.setRebalancedAt(Instant.now());
                    history.setBranchId(t.getBranchId());
                    history.setReason("LOAD_BALANCING");
                    rebalancingHistoryRepository.save(history);
                    
                    totalTokensMoved++;
                    System.out.println("Moved token " + t.getTokenNumber() + " id=" + t.getId() + " from " + oldAssigned + " -> " + target);
                }
            }

            lastRebalanceTime = Instant.now();
            System.out.println("=== REBALANCE COMPLETE === (moved " + totalTokensMoved + " tokens total)");
        } catch (Exception ex) {
            System.out.println("ERROR during rebalanceQueues: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            throw ex;
        }
    }

    /**
     * Check for no-show timeouts. If a token hasn't been called for service
     * within the configured timeout period while an ACTIVE token exists on that counter,
     * put the token on HOLD and continue service with the next token.
     */
    @Transactional
    public void checkAndHandleNoShows() {
        try {
            List<Integer> counters = tokenRepository.findDistinctAssignedCounters();
            Instant now = Instant.now();

            for (Integer counterIdx : counters) {
                // Get ACTIVE token on this counter (currently being served)
                List<TokenEntry> activeTokens = tokenRepository
                        .findByAssignedCounterAndStatus(counterIdx, "ACTIVE");

                if (activeTokens.isEmpty()) {
                    continue; // no one being served
                }

                TokenEntry activeToken = activeTokens.get(0);

                // Get first WAITING token on this counter
                List<TokenEntry> waitingTokens = tokenRepository
                        .findByAssignedCounterAndStatusOrderByCreatedAt(counterIdx, "WAITING");

                if (waitingTokens.isEmpty()) {
                    continue; // no one waiting
                }

                TokenEntry firstWaiting = waitingTokens.get(0);

                // Check if the waiting token has exceeded no-show timeout
                // The timeout starts when the ACTIVE token was set (i.e., called for service)
                if (firstWaiting.getNoShowTimeoutAt() == null) {
                    // Set the timeout for this token (first time being checked)
                    firstWaiting.setNoShowTimeoutAt(now.plus(Duration.ofSeconds(noShowTimeoutSeconds)));
                    tokenRepository.save(firstWaiting);
                    System.out.println("Set no-show timeout for token " + firstWaiting.getTokenNumber()
                            + " at counter " + counterIdx + ", timeout at: " + firstWaiting.getNoShowTimeoutAt());
                    continue;
                }

                // Check if timeout has expired
                if (now.isAfter(firstWaiting.getNoShowTimeoutAt())) {
                    // NO-SHOW: Put this token on hold
                    firstWaiting.setStatus("HOLD");
                    firstWaiting.setHoldReason("NO_SHOW_TIMEOUT");
                    firstWaiting.setUpdatedAt(now);
                    tokenRepository.save(firstWaiting);

                    System.out.println("NO-SHOW DETECTED: Token " + firstWaiting.getTokenNumber()
                            + " (id=" + firstWaiting.getId() + ") at counter " + counterIdx
                            + " has not arrived. Moved to HOLD status.");

                    // The active token continues being served, next call will pull the 2nd waiting token
                }
            }

        } catch (Exception ex) {
            System.out.println("ERROR during checkAndHandleNoShows: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
        }
    }

    /**
     * Reinsertion logic: When a no-show customer (in HOLD status with NO_SHOW_TIMEOUT reason)
     * arrives back, reinsert them into the queue at the calculated position.
     * 
     * Logic:
     * - Find the current position in the queue (accounting for all WAITING + ACTIVE tokens at that counter)
     * - Calculate insertion position based on current service index
     * - Shift other tokens' queue positions accordingly
     * 
     * Example:
     * - Token 3 was at position 3, goes on HOLD
     * - Token 5 is now ACTIVE at counter 1
     * - When token 3 returns, it gets reinserted at position 7 (calculated as: current_position_count + offset)
     * - Token that was at position 7 shifts to position 8
     */
    @Transactional
    public void reinserLateArrivingToken(Long tokenId, Integer counterIdx) {
        try {
            TokenEntry token = tokenRepository.findById(tokenId)
                    .orElseThrow(() -> new RuntimeException("Token not found: " + tokenId));

            // Only reinser if token is HOLD. Accept any hold reason.
            if (!"HOLD".equals(token.getStatus())) {
                System.out.println("Token " + tokenId + " is not in HOLD status (current: " + token.getStatus() + "). Ignoring reinsertion.");
                return;
            }

                // Ensure explicit queue positions exist
                ensureQueuePositionsAssigned(counterIdx);

                // Fetch current waiting tokens ordered by queuePosition
                List<TokenEntry> waitingTokens = tokenRepository.findByAssignedCounterAndStatusOrderByQueuePosition(counterIdx, "WAITING");

                // Determine insertion position (business default: reinsertionTargetPosition)
                int insertionPosition = reinsertionTargetPosition;
                if (insertionPosition < 1) insertionPosition = 1;

                int currentWaitingCount = waitingTokens.size();
                // If queue shorter than target, append to end
                if (insertionPosition > currentWaitingCount + 1) {
                insertionPosition = currentWaitingCount + 1;
                }

                // Shift existing tokens at or after insertionPosition by +1
                tokenRepository.incrementQueuePositionsFrom(counterIdx, insertionPosition);

                // Re-attach token to counter and assign its queuePosition
                token.setAssignedCounter(counterIdx);
                token.setCounter(counterIdx); // now an Integer
                token.setQueuePosition(insertionPosition);
                token.setStatus("WAITING");
                token.setHoldReason(null);
                token.setNoShowTimeoutAt(null);
                token.setUpdatedAt(Instant.now());
                tokenRepository.save(token);

                System.out.println("REINSERTION: Token " + token.getTokenNumber()
                    + " (id=" + tokenId + ") reinserted at counter " + counterIdx
                    + " at position " + insertionPosition
                    + " with " + currentWaitingCount + " other waiting tokens.");

        } catch (Exception ex) {
            System.out.println("ERROR during reinserLateArrivingToken: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            throw ex;
        }
    }

    /**
     * Manual override: When an employee confirms a customer has arrived despite
     * being on hold (no-show or other reason), immediately reinstate them to the queue.
     */
    @Transactional
    public void reinstateCustomerArrival(Long tokenId) {
        try {
            System.out.println("reinstateCustomerArrival called for token ID: " + tokenId);
            TokenEntry token = tokenRepository.findById(tokenId)
                    .orElseThrow(() -> new RuntimeException("Token not found: " + tokenId));

            System.out.println("Token found - Status: " + token.getStatus() + ", HoldReason: " + token.getHoldReason() + ", Counter: " + token.getAssignedCounter());
            
            if ("HOLD".equals(token.getStatus())) {
                // Token is on hold, reinstate it regardless of hold reason
                Integer counterIdx = token.getAssignedCounter();
                if (counterIdx == null) {
                    throw new RuntimeException("Token on hold but has no assigned counter: " + tokenId);
                }
                System.out.println("Token is on hold, reinsetting to counter " + counterIdx);
                reinserLateArrivingToken(tokenId, counterIdx);
                System.out.println("Token " + tokenId + " successfully reinstated");
            } else {
                System.out.println("WARNING: Token " + tokenId + " is not on HOLD status (status: " + token.getStatus() + "), no reinstatement needed");
                // If token is already WAITING or SERVING, just return success
                if ("WAITING".equals(token.getStatus()) || "SERVING".equals(token.getStatus())) {
                    System.out.println("Token is already in queue, no action needed");
                } else {
                    throw new RuntimeException("Token " + tokenId + " has unexpected status: " + token.getStatus());
                }
            }
        } catch (Exception ex) {
            System.out.println("ERROR during reinstateCustomerArrival: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            throw ex;
        }
    }

    /**
     * Get rebalancing status
     */
    public Map<String, Object> getRebalancingStatus() {
        Map<String, Object> status = new HashMap<>();
        status.put("currentMode", autoRebalanceEnabled ? "AUTO" : "MANUAL");
        status.put("autoInterval", autoRebalanceInterval);
        status.put("lastRebalance", lastRebalanceTime);
        status.put("tokensMoved", totalTokensMoved);
        status.put("isAutoEnabled", autoRebalanceEnabled);
        
        // Calculate system efficiency
        List<TokenEntry> allTokens = tokenRepository.findAll();
        long activeTokens = allTokens.stream().filter(t -> "ACTIVE".equals(t.getStatus())).count();
        double efficiency = allTokens.size() > 0 ? (double) activeTokens / allTokens.size() * 100 : 0;
        status.put("systemEfficiency", Math.round(efficiency * 100.0) / 100.0);
        
        return status;
    }

    /**
     * Get rebalancing history (last 50 records)
     */
    public List<RebalancingHistory> getRebalancingHistory() {
        return rebalancingHistoryRepository.findByOrderByRebalancedAtDesc().stream()
                .limit(50)
                .collect(Collectors.toList());
    }

    /**
     * Set auto rebalance state
     */
    public void setAutoRebalanceEnabled(boolean enabled) {
        this.autoRebalanceEnabled = enabled;
        System.out.println("Auto rebalance " + (enabled ? "enabled" : "disabled"));
    }

    /**
     * Set auto rebalance interval (in seconds)
     */
    public void setAutoRebalanceInterval(int intervalSeconds) {
        if (intervalSeconds > 0) {
            this.autoRebalanceInterval = intervalSeconds;
            System.out.println("Auto rebalance interval set to " + intervalSeconds + " seconds");
        }
    }

    /**
     * Get auto rebalance state
     */
    public boolean isAutoRebalanceEnabled() {
        return autoRebalanceEnabled;
    }

    /**
     * Get auto rebalance interval
     */
    public int getAutoRebalanceInterval() {
        return autoRebalanceInterval;
    }

    /**
     * Reset total tokens moved counter
     */
    public void resetTokensMoved() {
        totalTokensMoved = 0;
    }

    /**
     * Save rebalancing history record (for manual rebalancing requests)
     */
    public void saveRebalancingHistory(RebalancingHistory history) {
        if (history != null) {
            rebalancingHistoryRepository.save(history);
            System.out.println("Rebalancing history saved: Token " + history.getTokenNumber() + 
                    " moved from counter " + history.getFromCounter() + 
                    " to counter " + history.getToCounter());
        }
    }

    /**
     * Get rebalancing history by ID
     */
    public RebalancingHistory getRebalancingHistoryById(Long id) {
        System.out.println("RebalanceService.getRebalancingHistoryById() called with id: " + id);
        if (id == null || id <= 0) {
            System.out.println("Invalid ID - returning null");
            return null;
        }
        try {
            RebalancingHistory result = rebalancingHistoryRepository.findById(id).orElse(null);
            System.out.println("Query result: " + (result != null ? "Found" : "Not found"));
            if (result != null) {
                System.out.println("Result ID: " + result.getId() + ", TokenNumber: " + result.getTokenNumber());
            }
            return result;
        } catch (Exception ex) {
            System.out.println("ERROR in getRebalancingHistoryById: " + ex.getClass().getName() + " - " + ex.getMessage());
            ex.printStackTrace();
            throw ex;
        }
    }

    /**
     * Delete rebalancing history record
     */
    public void deleteRebalancingHistory(Long id) {
        if (id != null && id > 0) {
            rebalancingHistoryRepository.deleteById(id);
            System.out.println("Rebalancing history deleted: ID " + id);
        }
    }

    /**
     * Get the latest rebalancing ID from the history
     */
    public Long getLatestRebalancingId() {
        try {
            List<RebalancingHistory> history = rebalancingHistoryRepository.findAll();
            if (!history.isEmpty()) {
                return history.stream()
                    .max((a, b) -> Long.compare(a.getId(), b.getId()))
                    .map(RebalancingHistory::getId)
                    .orElse(null);
            }
        } catch (Exception ex) {
            System.out.println("Error getting latest rebalancing ID: " + ex.getMessage());
        }
        return null;
    }
}

