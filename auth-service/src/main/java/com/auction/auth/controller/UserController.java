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
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping({"/api/users", "/api/v1/users"})
public class UserController {

    private static final Logger log = LoggerFactory.getLogger(UserController.class);

    private final AuthService authService;
    private final JwtTokenProvider jwtTokenProvider;
    private final boolean allowHeaderAuth;

    @Autowired
    public UserController(
            AuthService authService,
            @Autowired(required = false) JwtTokenProvider jwtTokenProvider,
            @Value("${app.security.allow-header-auth:false}") boolean allowHeaderAuth) {
        this.authService = authService;
        this.jwtTokenProvider = jwtTokenProvider;
        this.allowHeaderAuth = allowHeaderAuth;
    }

    public UserController(AuthService authService) {
        this(authService, null, false);
    }

    @GetMapping
    public ResponseEntity<List<UserResponse>> getAllUsers(
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader) {
        String role = resolveUserRole(headerRole, authHeader);
        if (!isAdmin(role)) {
            throw new AccessDeniedException("Administrator access required");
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
    public ResponseEntity<UserResponse> getUserById(
            @PathVariable("id") Long id,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader) {
        Long callerId = resolveUserId(headerUserId, authHeader);
        String role = resolveUserRole(headerRole, authHeader);
        if (!isAdmin(role) && !callerId.equals(id)) {
            throw new AccessDeniedException("You are not authorized to access another user's profile");
        }
        log.info("Fetching profile for user ID: {}", id);
        UserResponse response = authService.getUserById(id);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/role")
    public ResponseEntity<UserResponse> updateUserRole(
            @PathVariable("id") Long id,
            @Valid @RequestBody UpdateRoleRequest request,
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader) {
        String role = resolveUserRole(headerRole, authHeader);
        if (!isAdmin(role)) {
            throw new AccessDeniedException("Administrator privileges required to modify user roles");
        }
        log.info("Admin updating role for user ID {} to {}", id, request.getRole());
        UserResponse response = authService.updateUserRole(id, request.getRole());
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserResponse> updateUser(
            @PathVariable("id") Long id,
            @Valid @RequestBody UpdateRoleRequest request,
            @RequestHeader(value = "X-User-Role", required = false) String headerRole,
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authHeader) {
        return updateUserRole(id, request, headerRole, authHeader);
    }

    private Long resolveUserId(Long headerUserId, String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ") && jwtTokenProvider != null) {
            String token = authHeader.substring(7);
            if (!jwtTokenProvider.validateToken(token)) {
                throw new InvalidCredentialsException("Invalid or expired JWT token");
            }
            Claims claims = jwtTokenProvider.extractAllClaims(token);
            Object claimId = claims.get("userId");
            if (claimId != null) {
                try {
                    return Long.valueOf(claimId.toString());
                } catch (NumberFormatException ignored) {
                }
            }
        }
        if (allowHeaderAuth && headerUserId != null) {
            return headerUserId;
        }
        throw new InvalidCredentialsException("User identity missing or invalid in request");
    }

    private String resolveUserRole(String headerRole, String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ") && jwtTokenProvider != null) {
            String token = authHeader.substring(7);
            if (!jwtTokenProvider.validateToken(token)) {
                throw new InvalidCredentialsException("Invalid or expired JWT token");
            }
            Claims claims = jwtTokenProvider.extractAllClaims(token);
            Object roleClaim = claims.get("role");
            if (roleClaim != null) {
                return roleClaim.toString();
            }
            return "";
        }
        return allowHeaderAuth && headerRole != null ? headerRole : "";
    }

    private boolean isAdmin(String role) {
        return "ADMIN".equalsIgnoreCase(role) || "ROLE_ADMIN".equalsIgnoreCase(role);
    }
}
