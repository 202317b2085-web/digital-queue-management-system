package com.bits.digital.queue.management.repository;

import com.bits.digital.queue.management.entity.RebalancingHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;

@Repository
public interface RebalancingHistoryRepository extends JpaRepository<RebalancingHistory, Long> {
    
    // Get recent rebalancing history (last N records)
    List<RebalancingHistory> findByOrderByRebalancedAtDesc();
    
    // Get rebalancing history for a specific branch
    List<RebalancingHistory> findByBranchIdOrderByRebalancedAtDesc(Long branchId);
    
    // Get rebalancing history for a specific token
    List<RebalancingHistory> findByTokenIdOrderByRebalancedAtDesc(Long tokenId);
    
    // Get rebalancing history for a specific counter
    List<RebalancingHistory> findByFromCounterOrToCounterOrderByRebalancedAtDesc(Integer fromCounter, Integer toCounter);
    
    // Get rebalancing history within a time range
    List<RebalancingHistory> findByRebalancedAtBetweenOrderByRebalancedAtDesc(Instant startTime, Instant endTime);
    
    // Count rebalancing operations
    long countByRebalancedAtAfter(Instant time);
}
