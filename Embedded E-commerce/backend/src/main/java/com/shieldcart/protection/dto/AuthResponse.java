package com.shieldcart.protection.dto;

/**
 * Response payload for register/login containing bearer token and user summary (PRD Page 56).
 */
public record AuthResponse(
    String token,
    String tokenType,
    UserSummaryDto user
) {
}
