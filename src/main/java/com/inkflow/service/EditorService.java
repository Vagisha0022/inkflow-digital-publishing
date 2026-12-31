
package com.inkflow.service;

import com.inkflow.dto.ArticleResponse;
import com.inkflow.entity.Article;
import com.inkflow.entity.User;
import com.inkflow.enums.ArticleStatus;
import com.inkflow.repository.ArticleRepository;
import com.inkflow.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class EditorService {

    private final ArticleRepository articleRepository;
    private final UserRepository userRepository;

    public EditorService(
            ArticleRepository articleRepository,
            UserRepository userRepository) {

        this.articleRepository = articleRepository;
        this.userRepository = userRepository;
    }

    // View all submitted articles
    @Transactional(readOnly = true)
    public List<ArticleResponse> getSubmittedArticles() {

        return articleRepository.findEditorialArticlesByStatus(ArticleStatus.SUBMITTED)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ArticleResponse> getArticlesByStatus(ArticleStatus status) {
        return articleRepository.findEditorialArticlesByStatus(status)
                .stream()
                .filter(article -> status != ArticleStatus.REJECTED || !"PUBLISHER".equals(article.getRejectionStage()))
                .map(this::mapToResponse)
                .toList();
    }

    // View a particular article
    @Transactional(readOnly = true)
    public ArticleResponse getArticle(Long id) {

        Article article = articleRepository.findEditorialArticleById(id)
                .orElseThrow(() -> new RuntimeException("Article not found"));

        return mapToResponse(article);
    }

    // Start reviewing an article
    @Transactional
    public ArticleResponse startReview(Long id, String editorEmail) {

        Article article = articleRepository.findEditorialArticleById(id)
                .orElseThrow(() -> new RuntimeException("Article not found"));

        if (article.getStatus() != ArticleStatus.SUBMITTED) {
            throw new RuntimeException(
                    "Only submitted articles can be reviewed");
        }

        User editor = userRepository.findByEmail(editorEmail)
                .orElseThrow(() -> new RuntimeException("Editor not found"));

        article.setEditor(editor);
        article.setReviewedAt(LocalDateTime.now());
        article.setStatus(ArticleStatus.UNDER_REVIEW);

        return mapToResponse(articleRepository.save(article));
    }

    // Request revisions with feedback
    @Transactional
    public ArticleResponse requestRevision(Long id, String feedback) {

        Article article = articleRepository.findEditorialArticleById(id)
                .orElseThrow(() -> new RuntimeException("Article not found"));

        if (article.getStatus() != ArticleStatus.UNDER_REVIEW) {
            throw new RuntimeException("Article must be under review");
        }

        if (feedback == null || feedback.isBlank()) {
            throw new RuntimeException("Revision feedback cannot be empty");
        }

        article.setRevisionFeedback(feedback);
        article.setStatus(ArticleStatus.REVISION_REQUESTED);

        return mapToResponse(articleRepository.save(article));
    }

    // Approve article for publisher review
    @Transactional
    public ArticleResponse approveArticle(Long id) {

        Article article = articleRepository.findEditorialArticleById(id)
                .orElseThrow(() -> new RuntimeException("Article not found"));

        if (article.getStatus() != ArticleStatus.UNDER_REVIEW) {
            throw new RuntimeException("Article must be under review");
        }

        article.setStatus(ArticleStatus.APPROVED);

        return mapToResponse(articleRepository.save(article));
    }

    // Reject article
    @Transactional
    public ArticleResponse rejectArticle(Long id, String reason, String reviewerEmail) {

        Article article = articleRepository.findEditorialArticleById(id)
                .orElseThrow(() -> new RuntimeException("Article not found"));

        if (article.getStatus() != ArticleStatus.UNDER_REVIEW) {
            throw new RuntimeException("Article must be under review");
        }

        article.setStatus(ArticleStatus.REJECTED);
        article.setRejectionStage("EDITOR");
        article.setRejectedByEmail(reviewerEmail);
        article.setRejectedAt(LocalDateTime.now());
        article.setRejectionReason(reason.trim());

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
