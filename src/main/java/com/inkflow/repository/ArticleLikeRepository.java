
package com.inkflow.repository;

import com.inkflow.entity.ArticleLike;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ArticleLikeRepository extends JpaRepository<ArticleLike, Long> {

    Optional<ArticleLike> findByArticleIdAndUserId(Long articleId, Long userId);

    long countByArticleId(Long articleId);

    boolean existsByArticleIdAndUserId(Long articleId, Long userId);

    List<ArticleLike> findByUserIdOrderByCreatedAtDesc(Long userId);
}
