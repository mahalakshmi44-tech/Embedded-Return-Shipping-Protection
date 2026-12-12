package com.shieldcart.protection.exception;

/**
 * Exception thrown when a requested resource is not found or not visible to the caller.
 */
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}
