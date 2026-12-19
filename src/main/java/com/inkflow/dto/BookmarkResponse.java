
package com.inkflow.dto;

import java.time.LocalDateTime;

public class BookmarkResponse {

    private Long articleId;
    private String title;
    private String subtitle;
    private String authorEmail;
    private LocalDateTime publishedAt;
    private LocalDateTime bookmarkedAt;

    public BookmarkResponse() {
    }

    public BookmarkResponse(
            Long articleId,
            String title,
            String subtitle,
            String authorEmail,
            LocalDateTime publishedAt,
            LocalDateTime bookmarkedAt) {

        this.articleId = articleId;
        this.title = title;
        this.subtitle = subtitle;
        this.authorEmail = authorEmail;
        this.publishedAt = publishedAt;
        this.bookmarkedAt = bookmarkedAt;
    }

    public Long getArticleId() {
        return articleId;
    }

    public String getTitle() {
        return title;
    }

    public String getSubtitle() {
        return subtitle;
    }

    public String getAuthorEmail() {
        return authorEmail;
    }

    public LocalDateTime getPublishedAt() {
        return publishedAt;
    }

    public LocalDateTime getBookmarkedAt() {
        return bookmarkedAt;
    }
}
