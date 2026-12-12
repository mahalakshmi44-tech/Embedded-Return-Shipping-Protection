package com.shieldcart.protection.security;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Service;

/**
 * Tracks logged-out JWT identifiers until their natural expiration so logout invalidates tokens server-side.
 */
@Service
public class TokenRevocationService {

    private final Map<String, Long> revokedTokens = new ConcurrentHashMap<>();

    public void revoke(String jti, long expiresAtEpochSec) {
        if (jti != null && !jti.isBlank()) {
            cleanupExpired();
            revokedTokens.put(jti, expiresAtEpochSec);
        }
    }

    public boolean isRevoked(String jti) {
        if (jti == null || jti.isBlank()) {
            return false;
        }
        Long exp = revokedTokens.get(jti);
        if (exp == null) {
            return false;
        }
        if (Instant.now().getEpochSecond() >= exp) {
            revokedTokens.remove(jti);
            return false;
        }
        return true;
    }

    private void cleanupExpired() {
        long now = Instant.now().getEpochSecond();
        revokedTokens.entrySet().removeIf(entry -> now >= entry.getValue());
    }
}
