
package com.inkflow.controller;

import com.inkflow.dto.ArticleResponse;
import com.inkflow.dto.RevisionRequest;
import com.inkflow.dto.RejectionRequest;
import com.inkflow.service.EditorService;
import com.inkflow.enums.ArticleStatus;

import jakarta.validation.Valid;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/editor")
public class EditorController {

    private final EditorService editorService;

    public EditorController(EditorService editorService) {
        this.editorService = editorService;
    }

    // View all submitted articles
    @GetMapping("/articles")
    public List<ArticleResponse> getSubmittedArticles() {
        return editorService.getSubmittedArticles();
    }

    @GetMapping("/pending-review")
    public List<ArticleResponse> getPendingArticles() {
        return editorService.getArticlesByStatus(ArticleStatus.UNDER_REVIEW);
    }

    @GetMapping("/revision-requested")
    public List<ArticleResponse> getRevisionArticles() {
        return editorService.getArticlesByStatus(ArticleStatus.REVISION_REQUESTED);
    }

    @GetMapping("/approved")
    public List<ArticleResponse> getApprovedArticles() {
        return editorService.getArticlesByStatus(ArticleStatus.APPROVED);
    }

    @GetMapping("/rejected")
    public List<ArticleResponse> getRejectedArticles() {
        return editorService.getArticlesByStatus(ArticleStatus.REJECTED);
    }

    // View a particular article
    @GetMapping("/articles/{id}")
    public ArticleResponse getArticle(@PathVariable Long id) {
        return editorService.getArticle(id);
    }

    // Start reviewing an article
    @PostMapping("/articles/{id}/review")
    public ArticleResponse startReview(
            @PathVariable Long id,
            Authentication authentication) {

        return editorService.startReview(id, authentication.getName());
    }

    // Request revisions with feedback
    @PostMapping("/articles/{id}/request-revision")
    public ArticleResponse requestRevision(
            @PathVariable Long id,
            @Valid @RequestBody RevisionRequest request) {

        return editorService.requestRevision(id, request.getFeedback());
    }

    // Approve article for publisher review
    @PostMapping("/articles/{id}/approve")
    public ArticleResponse approveArticle(@PathVariable Long id) {
        return editorService.approveArticle(id);
    }

    // Reject article
    @PostMapping("/articles/{id}/reject")
    public ArticleResponse rejectArticle(@PathVariable Long id,
            @Valid @RequestBody RejectionRequest request, Authentication authentication) {
        return editorService.rejectArticle(id, request.reason(), authentication.getName());
    }
}
