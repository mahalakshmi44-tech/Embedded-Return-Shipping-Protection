package com.shieldcart.protection.service;

import com.shieldcart.protection.dto.AuthResponse;
import com.shieldcart.protection.dto.LoginRequest;
import com.shieldcart.protection.dto.RegisterRequest;
import com.shieldcart.protection.dto.UserSummaryDto;
import com.shieldcart.protection.entity.User;
import com.shieldcart.protection.entity.enums.UserRole;
import com.shieldcart.protection.exception.ConflictException;
import com.shieldcart.protection.mapper.DtoMapper;
import com.shieldcart.protection.repository.UserRepository;
import com.shieldcart.protection.security.AuthenticatedUserPrincipal;
import com.shieldcart.protection.security.JwtService;
import com.shieldcart.protection.security.TokenRevocationService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Handles customer registration, user login, token issuance, and logout invalidation (PRD Page 14 & 51).
 */
@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final TokenRevocationService tokenRevocationService;

    public AuthService(
        UserRepository userRepository,
        PasswordEncoder passwordEncoder,
        AuthenticationManager authenticationManager,
        JwtService jwtService,
        TokenRevocationService tokenRevocationService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.tokenRevocationService = tokenRevocationService;
    }

    @Transactional
    public AuthResponse registerCustomer(RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException("An account with this email already exists.");
        }

        User user = new User();
        user.setName(request.name().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(UserRole.CUSTOMER);
        user.setActive(true);

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(saved);
        return new AuthResponse(token, "Bearer", DtoMapper.toUserSummary(saved));
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(normalizedEmail, request.password())
        );

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
            .orElseThrow(() -> new IllegalStateException("Authenticated user not found."));
        String token = jwtService.generateToken(user);
        return new AuthResponse(token, "Bearer", DtoMapper.toUserSummary(user));
    }

    public void logout(String bearerHeader) {
        if (bearerHeader != null && bearerHeader.startsWith("Bearer ")) {
            String token = bearerHeader.substring(7).trim();
            JwtService.JwtClaims claims = jwtService.parseAndValidate(token);
            if (claims != null) {
                tokenRevocationService.revoke(claims.jti(), claims.expiresAtEpochSec());
            }
        }
    }

    public UserSummaryDto getCurrentUser(AuthenticatedUserPrincipal principal) {
        return new UserSummaryDto(
            principal.getUserId(),
            principal.getName(),
            principal.getEmail(),
            principal.getRole()
        );
    }
}
