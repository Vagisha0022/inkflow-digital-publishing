
package com.inkflow.controller;

import com.inkflow.dto.ArticleRequest;
import com.inkflow.dto.ArticleResponse;
import com.inkflow.dto.AuthorProfileResponse;
import com.inkflow.service.ArticleService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/author")
public class AuthorController {

    private final ArticleService articleService;

    public AuthorController(ArticleService articleService) {
        this.articleService = articleService;
    }

    @GetMapping("/dashboard")
    public String getAuthorDashboard(Authentication authentication) {
        return "Welcome to the Author Dashboard! " + authentication.getName();
    }

    @PostMapping("/articles")
    @ResponseStatus(HttpStatus.CREATED)
    public ArticleResponse createArticle(
            @Valid @RequestBody ArticleRequest request,
            Authentication authentication) {

        return articleService.createArticle(
                request,
                authentication.getName()
        );
    }

    @GetMapping("/articles")
    public List<ArticleResponse> getMyArticles(Authentication authentication) {

        return articleService.getMyArticles(authentication.getName());
    }

    @PutMapping("/articles/{id}")
    public ArticleResponse updateArticle(
            @PathVariable Long id,
            @Valid @RequestBody ArticleRequest request,
            Authentication authentication) {

        return articleService.updateArticle(
                id,
                request,
                authentication.getName()
        );
    }

    @DeleteMapping("/articles/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteArticle(
            @PathVariable Long id,
            Authentication authentication) {

        articleService.deleteArticle(id, authentication.getName());
    }

    @PostMapping("/articles/{id}/submit")
    public ArticleResponse submitArticle(
            @PathVariable Long id,
            Authentication authentication) {

        return articleService.submitArticle(
                id,
                authentication.getName()
        );
    }

    @GetMapping("/profile")
    public AuthorProfileResponse getAuthorProfile(Authentication authentication) {
        return articleService.getAuthorProfile(authentication.getName());
    }



}
