package com.shieldcart.protection.service;

import com.shieldcart.protection.dto.ProductDto;
import com.shieldcart.protection.entity.Product;
import com.shieldcart.protection.exception.ResourceNotFoundException;
import com.shieldcart.protection.mapper.DtoMapper;
import com.shieldcart.protection.repository.ProductRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Provides active storefront catalogue queries (PRD Pages 18-19 & 52).
 */
@Service
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public List<ProductDto> listActiveProducts(String query) {
        List<Product> products = (query == null || query.isBlank())
            ? productRepository.findByActiveTrueOrderByProductIdAsc()
            : productRepository.findByActiveTrueAndProductNameContainingIgnoreCaseOrderByProductIdAsc(query.trim());

        return products.stream()
            .map(DtoMapper::toProductDto)
            .toList();
    }

    public ProductDto getActiveProductById(Long productId) {
        Product product = productRepository.findByProductIdAndActiveTrue(productId)
            .orElseThrow(() -> new ResourceNotFoundException("Product not found or unavailable."));
        return DtoMapper.toProductDto(product);
    }
}
