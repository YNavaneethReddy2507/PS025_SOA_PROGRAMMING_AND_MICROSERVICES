package com.auction.auth.service;

import com.auction.auth.dto.*;

import java.util.List;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    ValidateTokenResponse validateToken(String token);
    UserResponse getUserById(Long userId);
    List<UserResponse> getAllUsers();
    UserResponse updateUserRole(Long userId, com.auction.auth.entity.Role role);
}
