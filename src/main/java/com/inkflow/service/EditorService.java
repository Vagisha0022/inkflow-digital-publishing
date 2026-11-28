
package com.inkflow.service;

import com.inkflow.dto.ArticleResponse;
import com.inkflow.entity.Article;
import com.inkflow.enums.ArticleStatus;
import com.inkflow.repository.ArticleRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EditorService {

    private final ArticleRepository articleRepository;

    public EditorService(ArticleRepository articleRepository) {
        this.articleRepository = articleRepository;
    }

    // View all submitted articles
    @Transactional(readOnly = true)
    public List<ArticleResponse> getSubmittedArticles() {

        return articleRepository.findByStatus(ArticleStatus.SUBMITTED)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // View a particular article
    @Transactional(readOnly = true)
    public ArticleResponse getArticle(Long id) {

        Article article = articleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Article not found"));

        return mapToResponse(article);
    }

    // Start reviewing an article
    @Transactional
    public ArticleResponse startReview(Long id) {

        Article article = articleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Article not found"));

        if (article.getStatus() != ArticleStatus.SUBMITTED) {
            throw new RuntimeException("Only submitted articles can be reviewed");
        }

        article.setStatus(ArticleStatus.UNDER_REVIEW);

        return mapToResponse(articleRepository.save(article));
    }

    // Request revisions from the author
    @Transactional
    public ArticleResponse requestRevision(Long id) {

        Article article = articleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Article not found"));

        if (article.getStatus() != ArticleStatus.UNDER_REVIEW) {
            throw new RuntimeException("Article must be under review");
        }

        article.setStatus(ArticleStatus.REVISION_REQUESTED);

        return mapToResponse(articleRepository.save(article));
    }

    // Approve article for publisher review
    @Transactional
    public ArticleResponse approveArticle(Long id) {

        Article article = articleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Article not found"));

        if (article.getStatus() != ArticleStatus.UNDER_REVIEW) {
            throw new RuntimeException("Article must be under review");
        }

        article.setStatus(ArticleStatus.APPROVED);

        return mapToResponse(articleRepository.save(article));
    }

    // Reject article
    @Transactional
    public ArticleResponse rejectArticle(Long id) {

        Article article = articleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Article not found"));

        if (article.getStatus() != ArticleStatus.UNDER_REVIEW) {
            throw new RuntimeException("Article must be under review");
        }

        article.setStatus(ArticleStatus.REJECTED);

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
        response.setAuthorEmail(article.getAuthor().getEmail());
        response.setCreatedAt(article.getCreatedAt());
        response.setUpdatedAt(article.getUpdatedAt());
        response.setSubmittedAt(article.getSubmittedAt());

        return response;
    }
}
