package com.auction.auth.dto;

import com.auction.auth.entity.Role;
import jakarta.validation.constraints.NotNull;

public class UpdateRoleRequest {

    @NotNull(message = "Role must not be null")
    private Role role;

    public UpdateRoleRequest() {
    }

    public UpdateRoleRequest(Role role) {
        this.role = role;
    }

    public static UpdateRoleRequestBuilder builder() {
        return new UpdateRoleRequestBuilder();
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public static class UpdateRoleRequestBuilder {
        private Role role;

        UpdateRoleRequestBuilder() {
        }

        public UpdateRoleRequestBuilder role(Role role) {
            this.role = role;
            return this;
        }

        public UpdateRoleRequest build() {
            return new UpdateRoleRequest(this.role);
        }
    }
}
