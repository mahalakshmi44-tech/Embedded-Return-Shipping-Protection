package com.shieldcart.protection.dto.admin;

import java.util.List;

/**
 * Standard paginated response wrapper for admin list views.
 */
public record PagedResponse<T>(
    List<T> items,
    int page,
    int size,
    long totalElements,
    int totalPages
) {
}
