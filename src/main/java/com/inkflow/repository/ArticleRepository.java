
package com.inkflow.repository;

import com.inkflow.entity.Article;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;
import com.inkflow.enums.ArticleStatus;

public interface ArticleRepository extends JpaRepository<Article, Long> {

    List<Article> findByAuthorId(Long authorId);
    Optional<Article> findByIdAndAuthorId(Long id, Long authorId);
    List<Article> findByStatus(ArticleStatus status);

}
