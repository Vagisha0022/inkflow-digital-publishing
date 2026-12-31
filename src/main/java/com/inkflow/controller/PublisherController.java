
package com.inkflow.controller;

import com.inkflow.dto.ArticleResponse;
import com.inkflow.dto.RejectionRequest;
import com.inkflow.enums.ArticleStatus;
import com.inkflow.service.PublisherService;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;

@RestController
@RequestMapping("/api/publisher")
public class PublisherController {

    private final PublisherService publisherService;

    public PublisherController(PublisherService publisherService) {
        this.publisherService = publisherService;
    }

    // View all editor-approved articles
    @GetMapping("/articles")
    public List<ArticleResponse> getApprovedArticles() {
        return publisherService.getApprovedArticles();
    }

    @GetMapping("/scheduled")
    public List<ArticleResponse> getScheduledArticles() {
        return publisherService.getArticlesByStatus(ArticleStatus.SCHEDULED);
    }

    @GetMapping("/published")
    public List<ArticleResponse> getPublishedArticles() {
        return publisherService.getArticlesByStatus(ArticleStatus.PUBLISHED);
    }

    @GetMapping("/rejected")
    public List<ArticleResponse> getRejectedArticles() {
        return publisherService.getArticlesByStatus(ArticleStatus.REJECTED);
    }

    @GetMapping("/articles/{id}")
    public ArticleResponse getArticle(@PathVariable Long id) {
        return publisherService.getArticle(id);
    }

    @PostMapping("/articles/{id}/reject")
    public ArticleResponse rejectArticle(@PathVariable Long id,
            @Valid @RequestBody RejectionRequest request, Authentication authentication) {
        return publisherService.rejectArticle(id, request.reason(), authentication.getName());
    }

    // Schedule an article
    @PostMapping("/articles/{id}/schedule")
    public ArticleResponse scheduleArticle(
            @PathVariable Long id,
            @RequestParam Instant scheduledAt) {

        return publisherService.scheduleArticle(id, LocalDateTime.ofInstant(scheduledAt, ZoneOffset.UTC));
    }

    // Publish an article
    @PostMapping("/articles/{id}/publish")
    public ArticleResponse publishArticle(@PathVariable Long id) {
        return publisherService.publishArticle(id);
    }
}
