
package com.inkflow.service;

import com.inkflow.dto.ArticleRequest;
import com.inkflow.dto.ArticleResponse;
import com.inkflow.entity.Article;
import com.inkflow.entity.User;
import com.inkflow.enums.ArticleStatus;
import com.inkflow.repository.ArticleRepository;
import com.inkflow.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

    @Transactional
    public ArticleResponse updateArticle(
            Long articleId, ArticleRequest request, String email) {

        User author = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Author not found"));

        Article article = articleRepository
                .findByIdAndAuthorId(articleId, author.getId())
                .orElseThrow(() -> new RuntimeException("Article not found"));

        if (article.getStatus() != ArticleStatus.DRAFT) {
            throw new RuntimeException("Only draft articles can be edited");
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

        if (article.getStatus() != ArticleStatus.DRAFT) {
            throw new RuntimeException("Only draft articles can be submitted");
        }

        article.setStatus(ArticleStatus.SUBMITTED);
        article.setSubmittedAt(java.time.LocalDateTime.now());

        Article savedArticle = articleRepository.save(article);

        return mapToResponse(savedArticle);
    }



}
