package com.shieldcart.protection.dto.customer;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

/**
 * Order creation request payload (PRD Page 54 & 56).
 * Client prices/totals are intentionally excluded; server calculates totals authoritatively.
 */
public record CreateOrderRequest(
    @NotEmpty(message = "Cart must contain at least one item.")
    @Valid
    List<OrderItemRequest> items,

    boolean protectionSelected
) {
}
