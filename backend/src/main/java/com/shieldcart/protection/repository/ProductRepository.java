package com.shieldcart.protection.repository;

import com.shieldcart.protection.entity.Product;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByActiveTrueOrderByProductIdAsc();
    Optional<Product> findByProductIdAndActiveTrue(Long productId);
    List<Product> findByActiveTrueAndProductNameContainingIgnoreCaseOrderByProductIdAsc(String query);
    List<Product> findAllByOrderByProductIdDesc();
    long countByActiveTrue();
}
