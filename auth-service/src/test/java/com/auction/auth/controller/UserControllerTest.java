package com.auction.auth.controller;

import com.auction.auth.dto.UpdateRoleRequest;
import com.auction.auth.dto.UserResponse;
import com.auction.auth.entity.Role;
import com.auction.auth.security.JwtTokenProvider;
import com.auction.auth.service.AuthService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class UserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private AuthService authService;

    @Test
    @DisplayName("GET /api/users/{id} returns user profile when authenticated")
    void testGetUserByIdSuccess() throws Exception {
        String token = jwtTokenProvider.generateToken(1L, "john@example.com", "john_doe", Role.BUYER);

        UserResponse response = UserResponse.builder()
                .id(1L)
                .username("john_doe")
                .email("john@example.com")
                .role(Role.BUYER)
                .createdAt(LocalDateTime.now())
                .build();

        when(authService.getUserById(1L)).thenReturn(response);

        mockMvc.perform(get("/api/users/1")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.username").value("john_doe"))
                .andExpect(jsonPath("$.email").value("john@example.com"))
                .andExpect(jsonPath("$.role").value("BUYER"));
    }

    @Test
    @DisplayName("GET /api/users/me returns authenticated user profile via X-User-Id header and token")
    void testGetCurrentUserViaHeader() throws Exception {
        String token = jwtTokenProvider.generateToken(2L, "alice@example.com", "alice_seller", Role.SELLER);

        UserResponse response = UserResponse.builder()
                .id(2L)
                .username("alice_seller")
                .email("alice@example.com")
                .role(Role.SELLER)
                .createdAt(LocalDateTime.now())
                .build();

        when(authService.getUserById(2L)).thenReturn(response);

        mockMvc.perform(get("/api/users/me")
                        .header("X-User-Id", "2")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(2))
                .andExpect(jsonPath("$.username").value("alice_seller"))
                .andExpect(jsonPath("$.role").value("SELLER"));
    }

    @Test
    @DisplayName("GET /api/users/me returns authenticated user profile via JWT token")
    void testGetCurrentUserViaToken() throws Exception {
        String token = jwtTokenProvider.generateToken(3L, "tokenuser@example.com", "tokenuser", Role.BUYER);

        UserResponse response = UserResponse.builder()
                .id(3L)
                .username("tokenuser")
                .email("tokenuser@example.com")
                .role(Role.BUYER)
                .createdAt(LocalDateTime.now())
                .build();

        when(authService.getUserById(3L)).thenReturn(response);

        mockMvc.perform(get("/api/users/me")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(3))
                .andExpect(jsonPath("$.username").value("tokenuser"));
    }

    @Test
    @DisplayName("PUT /api/users/{id}/role allows ADMIN to update user role and blocks non-admin with 403")
    void testUpdateUserRole() throws Exception {
        String buyerToken = jwtTokenProvider.generateToken(1L, "john@example.com", "john_doe", Role.BUYER);
        String adminToken = jwtTokenProvider.generateToken(99L, "admin@example.com", "sysadmin", Role.ADMIN);

        UpdateRoleRequest request = UpdateRoleRequest.builder()
                .role(Role.SELLER)
                .build();

        UserResponse updated = UserResponse.builder()
                .id(1L)
                .username("john_doe")
                .email("john@example.com")
                .role(Role.SELLER)
                .createdAt(LocalDateTime.now())
                .build();

        when(authService.updateUserRole(eq(1L), eq(Role.SELLER))).thenReturn(updated);

        // Non-admin cannot promote or change roles
        mockMvc.perform(put("/api/users/1/role")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + buyerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());

        // Admin succeeds
        mockMvc.perform(put("/api/users/1/role")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("SELLER"));
    }

    @Test
    @DisplayName("GET /api/users/{id} blocks IDOR across users and ignores spoofed X-User-Id headers")
    void testGetUserByIdPreventsIdorAndSpoofing() throws Exception {
        String buyerToken = jwtTokenProvider.generateToken(2L, "alice@example.com", "alice_seller", Role.BUYER);
        UserResponse aliceProfile = UserResponse.builder()
                .id(2L)
                .username("alice_seller")
                .email("alice@example.com")
                .role(Role.BUYER)
                .createdAt(LocalDateTime.now())
                .build();
        when(authService.getUserById(2L)).thenReturn(aliceProfile);

        // User 2 cannot read User 1's profile
        mockMvc.perform(get("/api/users/1")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + buyerToken))
                .andExpect(status().isForbidden());

        // Spoofed X-User-Id: 1 must be ignored in favor of JWT claim userId=2
        mockMvc.perform(get("/api/users/me")
                        .header("X-User-Id", "1")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + buyerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(2));
    }

    @Test
    @DisplayName("GET /api/users/{id} without token is rejected with 401")
    void testGetUserWithoutTokenUnauthorized() throws Exception {
        mockMvc.perform(get("/api/users/1"))
                .andExpect(status().isUnauthorized());
    }
}
