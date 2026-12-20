package com.shieldcart.protection.service.admin;

import com.shieldcart.protection.dto.ProductDto;
import com.shieldcart.protection.dto.admin.AdminProductRequest;
import com.shieldcart.protection.entity.Product;
import com.shieldcart.protection.exception.ResourceNotFoundException;
import com.shieldcart.protection.mapper.DtoMapper;
import com.shieldcart.protection.repository.ProductRepository;
import java.net.URI;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Admin product catalogue management service (PRD Page 28).
 * Price updates affect future orders only; historical OrderItem unit_price snapshots stay immutable.
 */
@Service
public class AdminProductService {

    private final ProductRepository productRepository;

    public AdminProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductDto> listAllProducts(String query, Boolean active) {
        String normalizedQuery = query == null ? "" : query.trim().toLowerCase();
        return productRepository.findAllByOrderByProductIdDesc().stream()
            .filter(p -> active == null || p.isActive() == active)
            .filter(p -> normalizedQuery.isEmpty()
                || p.getProductName().toLowerCase().contains(normalizedQuery)
                || (p.getDescription() != null && p.getDescription().toLowerCase().contains(normalizedQuery)))
            .map(DtoMapper::toProductDto)
            .toList();
    }

    @Transactional
    public ProductDto createProduct(AdminProductRequest request) {
        validateImageReference(request.imageUrl());

        Product product = new Product();
        product.setProductName(request.productName().trim());
        product.setDescription(request.description() == null ? "" : request.description().trim());
        product.setPrice(request.price());
        product.setImageUrl(normalizeImageUrl(request.imageUrl()));
        product.setActive(request.active() == null || request.active());

        return DtoMapper.toProductDto(productRepository.save(product));
    }

    @Transactional
    public ProductDto updateProduct(Long productId, AdminProductRequest request) {
        validateImageReference(request.imageUrl());

        Product product = productRepository.findById(productId)
            .orElseThrow(() -> new ResourceNotFoundException("Product not found."));

        product.setProductName(request.productName().trim());
        product.setDescription(request.description() == null ? "" : request.description().trim());
        product.setPrice(request.price());
        product.setImageUrl(normalizeImageUrl(request.imageUrl()));
        if (request.active() != null) {
            product.setActive(request.active());
        }

        return DtoMapper.toProductDto(productRepository.save(product));
    }

    @Transactional
    public ProductDto updateProductStatus(Long productId, boolean active) {
        Product product = productRepository.findById(productId)
            .orElseThrow(() -> new ResourceNotFoundException("Product not found."));
        product.setActive(active);
        return DtoMapper.toProductDto(productRepository.save(product));
    }

    private String normalizeImageUrl(String imageUrl) {
        return imageUrl == null ? "" : imageUrl.trim();
    }

    private void validateImageReference(String imageUrl) {
        if (imageUrl == null || imageUrl.isBlank()) {
            return;
        }
        String trimmed = imageUrl.trim();
        if (trimmed.startsWith("/")) {
            return;
        }
        try {
            URI uri = URI.create(trimmed);
            String scheme = uri.getScheme();
            if (!"http".equalsIgnoreCase(scheme) && !"https".equalsIgnoreCase(scheme)) {
                throw new IllegalArgumentException("Image URL must use http, https, or a relative path.");
            }
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Please enter a valid image URL.");
        }
    }
}
