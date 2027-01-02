
package com.inkflow.service;

import com.inkflow.dto.ArticleResponse;
import com.inkflow.entity.Article;
import com.inkflow.entity.ArticleLike;
import com.inkflow.entity.ArticleRead;
import com.inkflow.entity.User;
import com.inkflow.enums.ArticleStatus;
import com.inkflow.exception.FreeArticleLimitException;
import com.inkflow.repository.ArticleLikeRepository;
import com.inkflow.repository.ArticleReadRepository;
import com.inkflow.repository.ArticleRepository;
import com.inkflow.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ReaderService {

    private static final Logger logger = LoggerFactory.getLogger(ReaderService.class);
    private static final int FREE_ARTICLE_LIMIT = 5;

    private final ArticleRepository articleRepository;
    private final ArticleReadRepository articleReadRepository;
    private final ArticleLikeRepository articleLikeRepository;
    private final UserRepository userRepository;

    public ReaderService(
            ArticleRepository articleRepository,
            ArticleReadRepository articleReadRepository,
            ArticleLikeRepository articleLikeRepository,
            UserRepository userRepository) {

        this.articleRepository = articleRepository;
        this.articleReadRepository = articleReadRepository;
        this.articleLikeRepository = articleLikeRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<ArticleResponse> getPublishedArticles() {
        return articleRepository.findByStatus(ArticleStatus.PUBLISHED)
                .stream()
                .map(article -> mapToResponse(article, false))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ArticleResponse> getLikedArticles(
            Authentication authentication) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        return articleLikeRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(ArticleLike::getArticle)
                .filter(article -> article.getStatus() == ArticleStatus.PUBLISHED)
                .map(article -> mapToResponse(article, false))
                .toList();
    }

    @Transactional
    public ArticleResponse getPublishedArticle(
            Long id, Authentication authentication) {

        Article article = articleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Article not found"));

        if (article.getStatus() != ArticleStatus.PUBLISHED) {
            throw new RuntimeException("Article is not published yet");
        }

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Allow readers who have already read this article.
        if (articleReadRepository.existsByUserIdAndArticleId(
                user.getId(), article.getId())) {
            return mapToResponse(article, true);
        }

        // Check whether the reader has an active yearly subscription.
        LocalDateTime expiry = user.getSubscriptionExpiresAt();

        if (expiry != null && expiry.isAfter(LocalDateTime.now())) {
            return mapToResponse(article, true);
        }

        // Check the number of unique free articles already read.
        long readCount = articleReadRepository.countByUserId(user.getId());
        logger.info("Free-read check for article {}: readerId={}, reads={}, limit={}",
                article.getId(), user.getId(), readCount, FREE_ARTICLE_LIMIT);

        if (readCount >= FREE_ARTICLE_LIMIT) {
            logger.info("Free article limit reached for readerId={} on article {}",
                    user.getId(), article.getId());
            throw new FreeArticleLimitException(
                    "Free article limit reached. Please subscribe for ₹99/year."
            );
        }

        // Record this unique article read.
        ArticleRead articleRead = new ArticleRead();
        articleRead.setUser(user);
        articleRead.setArticle(article);
        articleReadRepository.save(articleRead);

        return mapToResponse(article, true);
    }

    @Transactional(readOnly = true)
    public List<ArticleResponse> searchArticles(String keyword) {

        if (keyword == null || keyword.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Search keyword cannot be empty");
        }

        return articleRepository.searchPublishedArticles(
                        ArticleStatus.PUBLISHED,
                        keyword.trim()
                )
                .stream()
                .map(article -> mapToResponse(article, false))
                .toList();
    }

    private ArticleResponse mapToResponse(
            Article article, boolean includeContent) {

        ArticleResponse response = new ArticleResponse();

        response.setId(article.getId());
        response.setTitle(article.getTitle());
        response.setSubtitle(article.getSubtitle());

        if (includeContent) {
            response.setContent(article.getContent());
        }

        response.setStatus(article.getStatus());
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
