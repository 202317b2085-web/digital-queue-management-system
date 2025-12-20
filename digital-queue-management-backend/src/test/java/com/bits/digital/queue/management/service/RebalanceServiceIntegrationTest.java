package com.bits.digital.queue.management.service;

import com.bits.digital.queue.management.entity.TokenEntry;
import com.bits.digital.queue.management.repository.TokenRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
public class RebalanceServiceIntegrationTest {

    @Autowired
    private RebalanceService rebalanceService;

    @Autowired
    private TokenRepository tokenRepository;

    @Test
    @Transactional
    public void reinsertionShiftsPositions_and_assigns_queuePosition() {
        // Clean up tokens table for test (assumes test DB isolated)
        tokenRepository.deleteAll();

        // Create tokens assigned to counter 1, statuses: some waiting
        for (int i = 1; i <= 8; i++) {
            TokenEntry t = new TokenEntry();
            t.setTokenNumber("T" + i);
            t.setAssignedCounter(1);
            t.setCounter(1);
            t.setStatus("WAITING");
            t.setCreatedAt(Instant.now().plusSeconds(i));
            t.setQueuePosition(i); // Sequential position
            t.setNoShowTimeoutAt(null); // No timeout yet
            t.setHoldReason(null); // No hold reason initially
            tokenRepository.save(t);
        }

        // Simulate token 3 was moved to HOLD earlier
        List<TokenEntry> all = tokenRepository.findByAssignedCounterAndStatusOrderByCreatedAt(1, "WAITING");
        TokenEntry token3 = all.get(2); // 0-based -> 3rd
        token3.setStatus("HOLD");
        token3.setHoldReason("NO_SHOW_TIMEOUT");
        tokenRepository.save(token3);

        // Ensure positions are assigned
        rebalanceService.reinserLateArrivingToken(token3.getId(), 1);

        // Fetch waiting tokens ordered by queue position
        List<TokenEntry> waitingByPos = tokenRepository.findByAssignedCounterAndStatusOrderByQueuePosition(1, "WAITING");

        // After reinsertion, token3 should be WAITING and occupy position 7 (or appended accordingly)
        TokenEntry reinserted = tokenRepository.findById(token3.getId()).orElse(null);
        assertThat(reinserted).isNotNull();
        assertThat(reinserted.getStatus()).isEqualTo("WAITING");
        assertThat(reinserted.getQueuePosition()).isBetween(1, 9);

        // Check that positions are unique and sequential starting at 1
        int expected = 1;
        for (TokenEntry t : waitingByPos) {
            assertThat(t.getQueuePosition()).isEqualTo(expected++);
        }
    }
}
