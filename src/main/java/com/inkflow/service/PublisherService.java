
package com.inkflow.service;

import com.inkflow.dto.ArticleResponse;
import com.inkflow.entity.Article;
import com.inkflow.enums.ArticleStatus;
import com.inkflow.exception.ArticlePublishConflictException;
import com.inkflow.repository.ArticleRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;

@Service
public class PublisherService {

    private final ArticleRepository articleRepository;

    public PublisherService(ArticleRepository articleRepository) {
        this.articleRepository = articleRepository;
    }

    // View all articles approved by the editor
    @Transactional(readOnly = true)
    public List<ArticleResponse> getApprovedArticles() {

        return articleRepository.findByStatus(ArticleStatus.APPROVED)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ArticleResponse> getArticlesByStatus(ArticleStatus status) {
        return articleRepository.findEditorialArticlesByStatus(status)
                .stream()
                .filter(article -> status != ArticleStatus.REJECTED || "PUBLISHER".equals(article.getRejectionStage()))
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public ArticleResponse rejectArticle(Long id, String reason, String reviewerEmail) {
        Article article = articleRepository.findEditorialArticleById(id)
                .orElseThrow(() -> new RuntimeException("Article not found"));
        if (article.getStatus() != ArticleStatus.APPROVED) {
            throw new RuntimeException("Only approved articles can be rejected by a publisher");
        }
        article.setStatus(ArticleStatus.REJECTED);
        article.setRejectionStage("PUBLISHER");
        article.setRejectedByEmail(reviewerEmail);
        article.setRejectedAt(LocalDateTime.now());
        article.setRejectionReason(reason.trim());
        return mapToResponse(articleRepository.save(article));
    }

    @Transactional(readOnly = true)
    public ArticleResponse getArticle(Long id) {
        Article article = articleRepository.findEditorialArticleById(id)
                .orElseThrow(() -> new RuntimeException("Article not found"));
        return mapToResponse(article);
    }

    // Schedule an approved article
    @Transactional
    public ArticleResponse scheduleArticle(
            Long id, LocalDateTime scheduledAt) {

        Article article = articleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Article not found"));

        if (article.getStatus() != ArticleStatus.APPROVED && article.getStatus() != ArticleStatus.SCHEDULED) {
            throw new RuntimeException(
                    "Only approved or scheduled articles can be scheduled");
        }

        if (scheduledAt == null || !scheduledAt.isAfter(LocalDateTime.now(ZoneOffset.UTC))) {
            throw new RuntimeException(
                    "Scheduled date and time must be in the future");
        }

        article.setScheduledAt(scheduledAt);
        article.setStatus(ArticleStatus.SCHEDULED);

        return mapToResponse(articleRepository.save(article));
    }

    // Publish an approved or scheduled article
    @Transactional
    public ArticleResponse publishArticle(Long id) {

        Article article = articleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Article not found"));

        if (article.getStatus() != ArticleStatus.APPROVED &&
                article.getStatus() != ArticleStatus.SCHEDULED) {
            throw new RuntimeException(
                    "Only approved or scheduled articles can be published");
        }

        // Prevent publishing before the scheduled time
        if (article.getStatus() == ArticleStatus.SCHEDULED &&
                article.getScheduledAt().isAfter(LocalDateTime.now(ZoneOffset.UTC))) {
            throw new ArticlePublishConflictException(
                    "This article is scheduled for a future date and cannot be published yet");
        }

        article.setStatus(ArticleStatus.PUBLISHED);
        article.setPublishedAt(LocalDateTime.now(ZoneOffset.UTC));

        return mapToResponse(articleRepository.save(article));
    }

    // Convert Article entity into ArticleResponse DTO
    private ArticleResponse mapToResponse(Article article) {

        ArticleResponse response = new ArticleResponse();

        response.setId(article.getId());
        response.setTitle(article.getTitle());
        response.setSubtitle(article.getSubtitle());
        response.setContent(article.getContent());
        response.setStatus(article.getStatus());
        response.setRejectionStage(article.getRejectionStage());
        response.setRejectedByEmail(article.getRejectedByEmail());
        response.setRejectedAt(article.getRejectedAt());
        response.setRejectionReason(article.getRejectionReason());

        response.setAuthorEmail(article.getAuthor().getEmail());

        if (article.getEditor() != null) {
            response.setEditorEmail(article.getEditor().getEmail());
        }

        response.setRevisionFeedback(article.getRevisionFeedback());

        response.setCreatedAt(article.getCreatedAt());
        response.setUpdatedAt(article.getUpdatedAt());
        response.setSubmittedAt(article.getSubmittedAt());
        response.setReviewedAt(article.getReviewedAt());

        response.setScheduledAt(article.getScheduledAt());
        response.setPublishedAt(article.getPublishedAt());

        return response;
    }
}
