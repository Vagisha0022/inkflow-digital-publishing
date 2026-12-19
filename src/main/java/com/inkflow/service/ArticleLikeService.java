
package com.inkflow.service;

import com.inkflow.entity.Article;
import com.inkflow.entity.ArticleLike;
import com.inkflow.entity.User;
import com.inkflow.enums.ArticleStatus;
import com.inkflow.repository.ArticleLikeRepository;
import com.inkflow.repository.ArticleRepository;
import com.inkflow.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ArticleLikeService {

    private final ArticleLikeRepository articleLikeRepository;
    private final ArticleRepository articleRepository;
    private final UserRepository userRepository;

    public ArticleLikeService(
            ArticleLikeRepository articleLikeRepository,
            ArticleRepository articleRepository,
            UserRepository userRepository) {
        this.articleLikeRepository = articleLikeRepository;
        this.articleRepository = articleRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public String likeArticle(Long articleId, String email) {

        Article article = articleRepository.findById(articleId)
                .orElseThrow(() -> new RuntimeException("Article not found"));

        if (article.getStatus() != ArticleStatus.PUBLISHED) {
            throw new RuntimeException("Cannot like an unpublished article");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (articleLikeRepository.existsByArticleIdAndUserId(
                articleId, user.getId())) {
            throw new RuntimeException("You have already liked this article");
        }

        ArticleLike articleLike = new ArticleLike();
        articleLike.setArticle(article);
        articleLike.setUser(user);

        articleLikeRepository.save(articleLike);

        return "Article liked successfully";
    }

    @Transactional
    public String unlikeArticle(Long articleId, String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        ArticleLike articleLike = articleLikeRepository
                .findByArticleIdAndUserId(articleId, user.getId())
                .orElseThrow(() -> new RuntimeException("Like not found"));

        articleLikeRepository.delete(articleLike);

        return "Article unliked successfully";
    }

    @Transactional(readOnly = true)
    public long getLikeCount(Long articleId) {

        Article article = articleRepository.findById(articleId)
                .orElseThrow(() -> new RuntimeException("Article not found"));

        if (article.getStatus() != ArticleStatus.PUBLISHED) {
            throw new RuntimeException("Article is not published");
        }

        return articleLikeRepository.countByArticleId(articleId);
    }
}
