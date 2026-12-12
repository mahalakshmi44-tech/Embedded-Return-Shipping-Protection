package com.shieldcart.protection.dto;

import com.shieldcart.protection.entity.enums.UserRole;

/**
 * Public user summary DTO (never includes passwordHash).
 */
public record UserSummaryDto(
    Long userId,
    String name,
    String email,
    UserRole role
) {
}
