package com.shieldcart.protection.exception;

/**
 * Exception thrown when a unique constraint or state conflict occurs (e.g., duplicate email).
 */
public class ConflictException extends RuntimeException {
    public ConflictException(String message) {
        super(message);
    }
}
