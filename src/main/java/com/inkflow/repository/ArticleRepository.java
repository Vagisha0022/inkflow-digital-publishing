
package com.inkflow.repository;

import com.inkflow.entity.Article;
import com.inkflow.enums.ArticleStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.List;
import java.time.LocalDateTime;

public interface ArticleRepository extends JpaRepository<Article, Long> {

    @Query("""
            SELECT a.title FROM Article a
            WHERE a.status = :status
            ORDER BY a.publishedAt DESC, a.id DESC
            """)
    List<String> findRecentTitlesByStatus(@Param("status") ArticleStatus status, Pageable pageable);

    List<Article> findByAuthorId(Long authorId);

    Optional<Article> findByIdAndAuthorId(Long id, Long authorId);

    List<Article> findByStatus(ArticleStatus status);

    @Query("""
            SELECT a FROM Article a
            JOIN FETCH a.author
            LEFT JOIN FETCH a.editor
            WHERE a.status = :status
            """)
    List<Article> findEditorialArticlesByStatus(@Param("status") ArticleStatus status);

    @Query("""
            SELECT a FROM Article a
            JOIN FETCH a.author
            LEFT JOIN FETCH a.editor
            WHERE a.id = :id
            """)
    Optional<Article> findEditorialArticleById(@Param("id") Long id);

    List<Article> findByStatusAndScheduledAtLessThanEqual(
            ArticleStatus status,
            LocalDateTime scheduledAt
    );

    @Query("""
            SELECT a FROM Article a
            WHERE a.status = :status
            AND (
                LOWER(a.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(a.subtitle) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(a.content) LIKE LOWER(CONCAT('%', :keyword, '%'))
            )
            """)
    List<Article> searchPublishedArticles(
            @Param("status") ArticleStatus status,
            @Param("keyword") String keyword
    );
}
