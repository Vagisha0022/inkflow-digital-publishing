
package com.inkflow.repository;

import com.inkflow.entity.ArticleBookmark;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ArticleBookmarkRepository
        extends JpaRepository<ArticleBookmark, Long> {

    Optional<ArticleBookmark> findByArticleIdAndUserId(
            Long articleId, Long userId);

    List<ArticleBookmark> findByUserIdOrderByCreatedAtDesc(
            Long userId);

    boolean existsByArticleIdAndUserId(
            Long articleId, Long userId);
}
