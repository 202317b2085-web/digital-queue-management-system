package com.bits.digital.queue.management.repository;

import com.bits.digital.queue.management.entity.TokenEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

public interface TokenRepository extends JpaRepository<TokenEntry, Long> {
  List<TokenEntry> findByBranchIdAndAssignedCounterAndStatus(Long branchId, Integer assignedCounter, String status);
  List<TokenEntry> findByBranchIdAndStatusOrderByCreatedAt(Long branchId, String status);
  List<TokenEntry> findByAssignedCounterAndStatusOrderByCreatedAt(Integer assignedCounter, String status);
  List<TokenEntry> findByAssignedCounterAndStatus(Integer assignedCounter, String status);
  List<TokenEntry> findByBranchIdAndStatus(Long branchId, String status);
  List<TokenEntry> findByUserId(Long userId);

  // Return distinct numeric counter IDs present in tokens (e.g. 1,2,3)
  // Return distinct numeric counter IDs present in tokens (only counters 1,2,3 are supported)
  @Query("SELECT DISTINCT t.counter FROM TokenEntry t WHERE t.counter IS NOT NULL AND t.counter IN (1,2,3)")
  List<Integer> findDistinctCounters();

  // Return distinct assignedCounter indices present in tokens (e.g. 1,2,3)
  @Query("SELECT DISTINCT t.assignedCounter FROM TokenEntry t WHERE t.assignedCounter IS NOT NULL")
  List<Integer> findDistinctAssignedCounters();

  // Derived count queries used by RebalanceService
  long countByCounterAndStatus(Integer counter, String status);
  long countByAssignedCounterAndStatus(Integer assignedCounter, String status);

  // Find waiting tokens for a numeric counter ID with pagination
  List<TokenEntry> findByCounterAndStatusOrderByCreatedAt(Integer counter, String status, org.springframework.data.domain.Pageable pageable);

  // Find waiting tokens for an assigned counter index with pagination
  List<TokenEntry> findByAssignedCounterAndStatusOrderByCreatedAt(Integer assignedCounter, String status, org.springframework.data.domain.Pageable pageable);

  // New: order by explicit queue position (when available)
  List<TokenEntry> findByAssignedCounterAndStatusOrderByQueuePosition(Integer assignedCounter, String status);
  List<TokenEntry> findByAssignedCounterAndStatusOrderByQueuePosition(Integer assignedCounter, String status, org.springframework.data.domain.Pageable pageable);

  // Find on-hold tokens (for no-show scenario)
  List<TokenEntry> findByAssignedCounterAndStatusAndHoldReason(Integer assignedCounter, String status, String holdReason);

  // Count tokens on hold due to no-show
  long countByStatusAndHoldReason(String status, String holdReason);

  // Find all tokens for a branch
  List<TokenEntry> findByBranchId(Long branchId);

  // Find all tokens for a counter (by numeric counter ID)
  List<TokenEntry> findByCounter(Integer counter);

  // Find token by token number
  java.util.Optional<TokenEntry> findByTokenNumber(String tokenNumber);

    /**
     * Shift (increment) queue positions for all waiting tokens at a counter from a given position.
     * This is used to make room when inserting a token at a specific queue position.
     */
    @Modifying
    @Transactional
    @Query("UPDATE TokenEntry t SET t.queuePosition = t.queuePosition + 1 " +
      "WHERE t.assignedCounter = :counter AND t.status = 'WAITING' AND t.queuePosition >= :pos")
    int incrementQueuePositionsFrom(@Param("counter") Integer counter, @Param("pos") Integer pos);

    /**
     * Compact queue positions (re-assign sequential positions) for a counter.
     * Useful when positions are missing (null) or after bulk changes.
     * Note: This is not a JPQL bulk op; service will use entity updates for compacting.
     */
}