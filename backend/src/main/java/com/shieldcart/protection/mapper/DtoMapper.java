package com.shieldcart.protection.mapper;

import com.shieldcart.protection.dto.ProductDto;
import com.shieldcart.protection.dto.UserSummaryDto;
import com.shieldcart.protection.entity.Product;
import com.shieldcart.protection.entity.User;

/**
 * Entity-to-DTO mapper utilities (PRD Page 59).
 */
public final class DtoMapper {

    private DtoMapper() {
    }

    public static UserSummaryDto toUserSummary(User user) {
        return new UserSummaryDto(
            user.getUserId(),
            user.getName(),
            user.getEmail(),
            user.getRole()
        );
    }

    public static ProductDto toProductDto(Product product) {
        return new ProductDto(
            product.getProductId(),
            product.getProductName(),
            product.getDescription(),
            product.getPrice(),
            product.getImageUrl(),
            product.isActive()
        );
    }
}
