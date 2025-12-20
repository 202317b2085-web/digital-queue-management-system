package com.bits.digital.queue.management.dto;

public class ManualRebalanceRequest {
    private Long tokenId;
    private Integer fromCounter;
    private Integer toCounter;
    private String reason;

    // Constructors
    public ManualRebalanceRequest() {}

    public ManualRebalanceRequest(Long tokenId, Integer fromCounter, Integer toCounter, String reason) {
        this.tokenId = tokenId;
        this.fromCounter = fromCounter;
        this.toCounter = toCounter;
        this.reason = reason;
    }

    // Getters and Setters
    public Long getTokenId() {
        return tokenId;
    }

    public void setTokenId(Long tokenId) {
        this.tokenId = tokenId;
    }

    public Integer getFromCounter() {
        return fromCounter;
    }

    public void setFromCounter(Integer fromCounter) {
        this.fromCounter = fromCounter;
    }

    public Integer getToCounter() {
        return toCounter;
    }

    public void setToCounter(Integer toCounter) {
        this.toCounter = toCounter;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    @Override
    public String toString() {
        return "ManualRebalanceRequest{" +
                "tokenId=" + tokenId +
                ", fromCounter=" + fromCounter +
                ", toCounter=" + toCounter +
                ", reason='" + reason + '\'' +
                '}';
    }
}
