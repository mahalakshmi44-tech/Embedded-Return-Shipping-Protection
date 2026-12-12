package com.shieldcart.protection.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Request payload for customer registration (PRD Page 56 & Appendix B).
 */
public record RegisterRequest(
    @NotBlank(message = "Name is required.")
    @Size(min = 2, max = 120, message = "Name must be between 2 and 120 characters.")
    String name,

    @NotBlank(message = "Email is required.")
    @Email(message = "Please provide a valid email address.")
    @Size(max = 190, message = "Email must not exceed 190 characters.")
    String email,

    @NotBlank(message = "Password is required.")
    @Size(min = 8, max = 100, message = "Password must be at least 8 characters long.")
    @Pattern(
        regexp = "^(?=.*[A-Za-z])(?=.*\\d).+$",
        message = "Password must contain at least one letter and one number."
    )
    String password
) {
}
