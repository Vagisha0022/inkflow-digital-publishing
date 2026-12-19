
package com.inkflow.repository;

import com.inkflow.entity.ArticleComment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ArticleCommentRepository
        extends JpaRepository<ArticleComment, Long> {

    List<ArticleComment> findByArticleIdOrderByCreatedAtDesc(Long articleId);

    Optional<ArticleComment> findByIdAndUserId(Long id, Long userId);
}
