
package com.inkflow.dto;

import java.time.LocalDateTime;

public class ArticleCommentResponse {

    private Long id;
    private String content;
    private String userEmail;
    private LocalDateTime createdAt;

    public ArticleCommentResponse() {
    }

    public ArticleCommentResponse(
            Long id,
            String content,
            String userEmail,
            LocalDateTime createdAt) {
        this.id = id;
        this.content = content;
        this.userEmail = userEmail;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public String getUserEmail() {
        return userEmail;
    }

    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
