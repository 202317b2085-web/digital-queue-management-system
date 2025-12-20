package com.bits.digital.queue.management.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class TokenDto {
    private String tokenNumber;
    private String serviceType;
    private String status;
}
