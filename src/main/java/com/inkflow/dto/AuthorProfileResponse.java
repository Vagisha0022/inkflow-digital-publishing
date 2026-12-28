package com.inkflow.dto;

import java.time.LocalDateTime;

public class AuthorProfileResponse {

    private final String fullName;
    private final String email;
    private final String role;
    private final LocalDateTime createdAt;
    private final boolean active;

    public AuthorProfileResponse(
            String fullName,
            String email,
            String role,
            LocalDateTime createdAt,
            boolean active) {
        this.fullName = fullName;
        this.email = email;
        this.role = role;
        this.createdAt = createdAt;
        this.active = active;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public boolean isActive() {
        return active;
    }
}
