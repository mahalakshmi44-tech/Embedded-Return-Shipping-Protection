package com.shieldcart.protection.exception;

/**
 * Exception thrown when an uploaded file exceeds the configured maximum size.
 */
public class PayloadTooLargeException extends RuntimeException {
    public PayloadTooLargeException(String message) {
        super(message);
    }
}
