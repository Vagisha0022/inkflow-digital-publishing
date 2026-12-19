
package com.inkflow.repository;

import com.inkflow.entity.ArticleRead;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ArticleReadRepository extends JpaRepository<ArticleRead, Long> {

    long countByUserId(Long userId);

    boolean existsByUserIdAndArticleId(Long userId, Long articleId);
}
