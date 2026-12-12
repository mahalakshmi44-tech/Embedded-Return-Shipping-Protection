package com.shieldcart.protection.security;

import com.shieldcart.protection.entity.User;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.UUID;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.json.JsonParser;
import org.springframework.boot.json.JsonParserFactory;
import org.springframework.stereotype.Service;

/**
 * Stateless HMAC-SHA256 JWT token generator and validator.
 */
@Service
public class JwtService {

    private static final String HEADER_B64 = Base64.getUrlEncoder().withoutPadding()
        .encodeToString("{\"alg\":\"HS256\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8));
    private static final JsonParser JSON_PARSER = JsonParserFactory.getJsonParser();

    private final byte[] secretBytes;
    private final long expirationMs;

    public JwtService(
        @Value("${app.jwt.secret}") String secret,
        @Value("${app.jwt.expiration-ms:86400000}") long expirationMs
    ) {
        this.secretBytes = secret.getBytes(StandardCharsets.UTF_8);
        this.expirationMs = expirationMs;
    }

    public String generateToken(User user) {
        long nowSec = Instant.now().getEpochSecond();
        long expSec = nowSec + Math.max(60L, expirationMs / 1000L);
        String jti = UUID.randomUUID().toString();

        String payloadJson = String.format(
            "{\"sub\":\"%s\",\"userId\":%d,\"role\":\"%s\",\"jti\":\"%s\",\"iat\":%d,\"exp\":%d}",
            escapeJson(user.getEmail()),
            user.getUserId(),
            user.getRole().name(),
            jti,
            nowSec,
            expSec
        );
        String payloadB64 = Base64.getUrlEncoder().withoutPadding()
            .encodeToString(payloadJson.getBytes(StandardCharsets.UTF_8));

        String signingInput = HEADER_B64 + "." + payloadB64;
        String signatureB64 = sign(signingInput);
        return signingInput + "." + signatureB64;
    }

    public JwtClaims parseAndValidate(String token) {
        if (token == null || token.isBlank()) {
            return null;
        }
        String[] parts = token.split("\\.");
        if (parts.length != 3) {
            return null;
        }
        String signingInput = parts[0] + "." + parts[1];
        String expectedSig = sign(signingInput);
        if (!MessageDigest.isEqual(
            expectedSig.getBytes(StandardCharsets.UTF_8),
            parts[2].getBytes(StandardCharsets.UTF_8)
        )) {
            return null;
        }

        try {
            byte[] decoded = Base64.getUrlDecoder().decode(parts[1]);
            Map<String, Object> claims = JSON_PARSER.parseMap(new String(decoded, StandardCharsets.UTF_8));
            String sub = (String) claims.get("sub");
            String role = (String) claims.get("role");
            String jti = (String) claims.get("jti");
            Number userIdNum = (Number) claims.get("userId");
            Number expNum = (Number) claims.get("exp");

            if (sub == null || role == null || jti == null || userIdNum == null || expNum == null) {
                return null;
            }
            long expSec = expNum.longValue();
            if (Instant.now().getEpochSecond() >= expSec) {
                return null;
            }
            return new JwtClaims(sub, userIdNum.longValue(), role, jti, expSec);
        } catch (Exception ex) {
            return null;
        }
    }

    private String sign(String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secretBytes, "HmacSHA256"));
            byte[] raw = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(raw);
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to sign JWT token.", ex);
        }
    }

    private String escapeJson(String value) {
        return value.replace("\\", "\\\\").replace("\"", "\\\"");
    }

    public record JwtClaims(String email, Long userId, String role, String jti, long expiresAtEpochSec) {
    }
}
