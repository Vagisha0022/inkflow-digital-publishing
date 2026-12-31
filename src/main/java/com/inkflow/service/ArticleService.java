
package com.inkflow.service;

import com.inkflow.dto.ArticleRequest;
import com.inkflow.dto.ArticleResponse;
import com.inkflow.dto.AuthorProfileResponse;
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
public class ArticleService {

    private final ArticleRepository articleRepository;
    private final UserRepository userRepository;

    public ArticleService(
            ArticleRepository articleRepository,
            UserRepository userRepository) {
        this.articleRepository = articleRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ArticleResponse createArticle(
            ArticleRequest request, String email) {

        User author = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Author not found"));

        Article article = new Article();
        article.setTitle(request.getTitle());
        article.setSubtitle(request.getSubtitle());
        article.setContent(request.getContent());
        article.setStatus(ArticleStatus.DRAFT);
        article.setAuthor(author);

        Article savedArticle = articleRepository.save(article);

        return mapToResponse(savedArticle);
    }

    @Transactional(readOnly = true)
    public List<ArticleResponse> getMyArticles(String email) {

        User author = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Author not found"));

        return articleRepository.findByAuthorId(author.getId())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public ArticleResponse updateArticle(
            Long articleId, ArticleRequest request, String email) {

        User author = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Author not found"));

        Article article = articleRepository
                .findByIdAndAuthorId(articleId, author.getId())
                .orElseThrow(() -> new RuntimeException("Article not found"));

        if (article.getStatus() != ArticleStatus.DRAFT &&
                article.getStatus() != ArticleStatus.REVISION_REQUESTED &&
                article.getStatus() != ArticleStatus.REJECTED) {
            throw new RuntimeException(
                    "Only draft, rejected or revision-requested articles can be edited");
        }

        article.setTitle(request.getTitle());
        article.setSubtitle(request.getSubtitle());
        article.setContent(request.getContent());

        Article updatedArticle = articleRepository.save(article);

        return mapToResponse(updatedArticle);
    }

    @Transactional
    public void deleteArticle(Long articleId, String email) {

        User author = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Author not found"));

        Article article = articleRepository
                .findByIdAndAuthorId(articleId, author.getId())
                .orElseThrow(() -> new RuntimeException("Article not found"));

        if (article.getStatus() != ArticleStatus.DRAFT) {
            throw new RuntimeException("Only draft articles can be deleted");
        }

        articleRepository.delete(article);
    }

    @Transactional
    public ArticleResponse submitArticle(Long articleId, String email) {

        User author = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Author not found"));

        Article article = articleRepository
                .findByIdAndAuthorId(articleId, author.getId())
                .orElseThrow(() -> new RuntimeException("Article not found"));

        if (article.getStatus() != ArticleStatus.DRAFT &&
                article.getStatus() != ArticleStatus.REVISION_REQUESTED &&
                article.getStatus() != ArticleStatus.REJECTED) {
            throw new RuntimeException(
                    "Only draft, rejected or revision-requested articles can be submitted");
        }

        article.setStatus(ArticleStatus.SUBMITTED);
        article.setRejectionStage(null);
        article.setRejectedByEmail(null);
        article.setRejectedAt(null);
        article.setRejectionReason(null);
        article.setSubmittedAt(LocalDateTime.now());
        article.setRevisionFeedback(null);

        Article savedArticle = articleRepository.save(article);

        return mapToResponse(savedArticle);
    }

    @Transactional(readOnly = true)
    public AuthorProfileResponse getAuthorProfile(String email) {
        User author = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Author not found"));

        return new AuthorProfileResponse(
                author.getFullName(),
                author.getEmail(),
                author.getRole().name(),
                author.getCreatedAt(),
                author.isActive()
        );
    }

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

        response.setEditorEmail(
                article.getEditor() != null
                        ? article.getEditor().getEmail()
                        : null
        );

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
