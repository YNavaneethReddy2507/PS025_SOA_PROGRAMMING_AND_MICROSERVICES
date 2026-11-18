package com.auction.auth.entity;

import com.fasterxml.jackson.annotation.JsonCreator;

public enum Role {
    BUYER,
    SELLER,
    ADMIN;

    @JsonCreator
    public static Role fromString(String value) {
        if (value == null || value.trim().isEmpty()) {
            return BUYER;
        }
        String clean = value.trim().toUpperCase();
        if (clean.startsWith("ROLE_")) {
            clean = clean.substring(5);
        }
        for (Role r : Role.values()) {
            if (r.name().equalsIgnoreCase(clean)) {
                return r;
            }
        }
        throw new IllegalArgumentException("Invalid role: " + value);
    }
}
