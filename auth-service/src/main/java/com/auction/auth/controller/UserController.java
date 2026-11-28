package com.auction.auth.controller;

import com.auction.auth.dto.UpdateRoleRequest;
import com.auction.auth.dto.UserResponse;
import com.auction.auth.exception.InvalidCredentialsException;
import com.auction.auth.security.JwtTokenProvider;
import com.auction.auth.service.AuthService;
import io.jsonwebtoken.Claims;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping({"/api/users", "/api/v1/users"})
public class UserController {

    private static final Logger log = LoggerFactory.getLogger(UserController.class);

    private final AuthService authService;
    private final JwtTokenProvider jwtTokenProvider;

    @Autowired
    public UserController(AuthService authService, @Autowired(required = false) JwtTokenProvider jwtTokenProvider) {
        this.authService = authService;
        this.jwtTokenProvider = jwtTokenProvider;
    }

    public UserController(AuthService authService) {
        this(authService, null);
    }

    @GetMapping
    public ResponseEntity<List<UserResponse>> getAllUsers(
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader) {
        String role = resolveUserRole(headerRole, authHeader);
        if (!"ADMIN".equalsIgnoreCase(role) && !"ROLE_ADMIN".equalsIgnoreCase(role)) {
            throw new InvalidCredentialsException("Administrator access required");
        }
        return ResponseEntity.ok(authService.getAllUsers());
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> getCurrentUser(
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader) {
        Long userId = resolveUserId(headerUserId, authHeader);
        log.info("Fetching profile for authenticated user ID: {}", userId);
        UserResponse response = authService.getUserById(userId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> getUserById(@PathVariable("id") Long id) {
        log.info("Fetching profile for user ID: {}", id);
        UserResponse response = authService.getUserById(id);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/role")
    public ResponseEntity<UserResponse> updateUserRole(
            @PathVariable("id") Long id,
            @Valid @RequestBody UpdateRoleRequest request) {
        log.info("Updating role for user ID {} to {}", id, request.getRole());
        UserResponse response = authService.updateUserRole(id, request.getRole());
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserResponse> updateUser(
            @PathVariable("id") Long id,
            @Valid @RequestBody UpdateRoleRequest request) {
        return updateUserRole(id, request);
    }

    private Long resolveUserId(Long headerUserId, String authHeader) {
        if (headerUserId != null) {
            return headerUserId;
        }
        if (authHeader != null && authHeader.startsWith("Bearer ") && jwtTokenProvider != null) {
            String token = authHeader.substring(7);
            if (jwtTokenProvider.validateToken(token)) {
                Claims claims = jwtTokenProvider.extractAllClaims(token);
                Object claimId = claims.get("userId");
                if (claimId != null) {
                    try {
                        return Long.valueOf(claimId.toString());
                    } catch (NumberFormatException ignored) {
                    }
                }
            }
        }
        throw new InvalidCredentialsException("User identity missing or invalid in request");
    }

    private String resolveUserRole(String headerRole, String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ") && jwtTokenProvider != null) {
            String token = authHeader.substring(7);
            if (jwtTokenProvider.validateToken(token)) {
                Claims claims = jwtTokenProvider.extractAllClaims(token);
                Object roleClaim = claims.get("role");
                if (roleClaim != null) {
                    return roleClaim.toString();
                }
            }
        }
        return headerRole != null ? headerRole : "";
    }
}
