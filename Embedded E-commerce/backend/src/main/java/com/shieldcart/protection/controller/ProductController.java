package com.shieldcart.protection.controller;

import com.shieldcart.protection.dto.ProductDto;
import com.shieldcart.protection.service.ProductService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Public storefront product catalogue REST endpoints (PRD Page 52).
 */
@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public ResponseEntity<List<ProductDto>> listActiveProducts(@RequestParam(required = false) String q) {
        return ResponseEntity.ok(productService.listActiveProducts(q));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductDto> getProduct(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getActiveProductById(id));
    }
}
